import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed, MapPin, RotateCcw, Search } from 'lucide-react';
import {
  DELIVERY_FEES,
  FALLBACK_BAKERY_LOCATION,
  FALLBACK_DELIVERY_ZONES,
  deliveryAreaPresets,
  distanceInKm,
  isCoordinate,
  nearestDeliveryZone,
  toLeafletLatLng
} from '../deliveryLocation';

let lastGeocoderRequestAt = 0;

async function requestGeocoder(url, signal) {
  const wait = Math.max(0, 1000 - (Date.now() - lastGeocoderRequestAt));
  if (wait) {
    await new Promise((resolve, reject) => {
      const timer = setTimeout(resolve, wait);
      signal?.addEventListener('abort', () => {
        clearTimeout(timer);
        reject(new DOMException('Geocoding request was cancelled.', 'AbortError'));
      }, { once: true });
    });
  }
  if (signal?.aborted) throw new DOMException('Geocoding request was cancelled.', 'AbortError');

  lastGeocoderRequestAt = Date.now();
  const response = await fetch(url, {
    signal,
    headers: { 'Accept-Language': 'en' }
  });
  if (!response.ok) {
    const error = new Error(`Address lookup returned HTTP ${response.status}.`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

function getAreaFromAddress(address, fallback) {
  return address?.suburb ||
    address?.neighbourhood ||
    address?.village ||
    address?.town ||
    address?.city ||
    address?.county ||
    fallback;
}

function getGeolocationError(error) {
  if (error.code === 1) return 'Location permission was denied. Allow location access in your browser, or move the pin manually.';
  if (error.code === 2) return 'Your current location could not be determined. Check device location services, or move the pin manually.';
  if (error.code === 3) return 'Getting your location timed out. Try again, or move the pin manually.';
  return error.message || 'Could not read this device location. You can move the pin manually.';
}

function estimateDurationMinutes(distanceKm) {
  return Math.max(1, Math.ceil((distanceKm / 25) * 60));
}

export default function DeliveryLocationPicker({
  locations,
  locationsError,
  onRetryLocations,
  zone,
  manualZoneOverride = false,
  onManualZoneOverrideChange,
  onZoneChange,
  value,
  onChange,
  streetDetails = '',
  onStreetDetailsChange
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const shopMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const onZoneChangeRef = useRef(onZoneChange);
  const manualZoneOverrideRef = useRef(manualZoneOverride);
  const searchControllerRef = useRef(null);
  const lastReverseGeocodeKeyRef = useRef('');
  const [gpsError, setGpsError] = useState('');
  const [searchText, setSearchText] = useState(value?.area || zone || '');
  const searchTextRef = useRef(searchText);
  const [searchError, setSearchError] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [geocodeMessage, setGeocodeMessage] = useState('');
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeError, setRouteError] = useState('');
  const [routeRetryCount, setRouteRetryCount] = useState(0);

  valueRef.current = value;
  searchTextRef.current = searchText;
  onChangeRef.current = onChange;
  onZoneChangeRef.current = onZoneChange;
  manualZoneOverrideRef.current = manualZoneOverride;

  const bakery = isCoordinate(locations?.bakery)
    ? locations.bakery
    : FALLBACK_BAKERY_LOCATION;
  const zones = locations?.zones && Object.keys(locations.zones).length
    ? locations.zones
    : FALLBACK_DELIVERY_ZONES;
  const presets = deliveryAreaPresets(zones);
  const zoneCoordinates = zones[zone] || FALLBACK_DELIVERY_ZONES[zone] || FALLBACK_DELIVERY_ZONES['Kegalle Town'];
  const selectedLocation = isCoordinate(value)
    ? value
    : {
        lat: zoneCoordinates.lat,
        lng: zoneCoordinates.lng,
        area: zone || 'Kegalle Town',
        address: zone || 'Kegalle Town',
        source: 'preset'
      };

  const publishLocation = nextLocation => {
    valueRef.current = nextLocation;
    onChangeRef.current?.(nextLocation);
  };

  const placePin = (coordinates, source = 'map') => {
    const nearestZone = nearestDeliveryZone(coordinates, zones);
    const current = valueRef.current || selectedLocation;
    const nextLocation = {
      ...current,
      lat: coordinates.lat,
      lng: coordinates.lng,
      area: current.area || nearestZone,
      address: `${coordinates.lat.toFixed(5)}, ${coordinates.lng.toFixed(5)}`,
      source,
      distanceKm: distanceInKm(bakery, coordinates),
      routeDurationMinutes: estimateDurationMinutes(distanceInKm(bakery, coordinates)),
      routeSource: 'straight-line',
      deliveryFee: DELIVERY_FEES[manualZoneOverrideRef.current ? zone : nearestZone] || DELIVERY_FEES['Kegalle Town']
    };

    publishLocation(nextLocation);
    setGeocodeMessage('Finding a nearby address…');
    if (!manualZoneOverrideRef.current) onZoneChangeRef.current?.(nearestZone);
    return nextLocation;
  };

  useEffect(() => {
    if (!containerRef.current || !isCoordinate(bakery) || mapRef.current) return undefined;

    const initial = isCoordinate(valueRef.current) ? valueRef.current : selectedLocation;
    const map = L.map(containerRef.current, { scrollWheelZoom: false })
      .setView(toLeafletLatLng(initial), 14);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const shopIcon = L.divIcon({
      className: 'custom-bakery-icon',
      html: '<div style="background:#F66E24;color:white;padding:4px 7px;border-radius:16px;border:2px solid white;box-shadow:0 3px 8px #0005;font-size:10px;font-weight:bold;white-space:nowrap">Shop</div>',
      iconSize: [52, 24],
      iconAnchor: [26, 12]
    });
    shopMarkerRef.current = L.marker(toLeafletLatLng(bakery), {
      icon: shopIcon,
      title: 'Atukorala Bakers & Restaurant'
    }).addTo(map).bindPopup('Atukorala Bakers & Restaurant · Kegalle Main Branch');

    const icon = L.divIcon({
      className: 'delivery-pin-icon',
      html: '<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#16a34a;border:3px solid white;box-shadow:0 2px 6px #0006"></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    });
    const marker = L.marker(toLeafletLatLng(initial), {
      icon,
      draggable: true,
      title: 'Customer delivery pin'
    }).addTo(map).bindPopup('Customer delivery pin');

    map.on('click', event => placePin({
      lat: event.latlng.lat,
      lng: event.latlng.lng
    }));
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      placePin({ lat: position.lat, lng: position.lng });
    });
    markerRef.current = marker;
    mapRef.current = map;

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => map.invalidateSize());
    const handleResize = () => requestAnimationFrame(() => map.invalidateSize());
    resizeObserver?.observe(containerRef.current);
    window.addEventListener('resize', handleResize);
    requestAnimationFrame(() => map.invalidateSize());

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleResize);
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      shopMarkerRef.current = null;
      routeLineRef.current = null;
    };
  }, [bakery.lat, bakery.lng]);

  useEffect(() => () => searchControllerRef.current?.abort(), []);

  useEffect(() => {
    if (!isCoordinate(value)) return;
    const marker = markerRef.current;
    if (marker) marker.setLatLng(toLeafletLatLng(value));
  }, [value?.lat, value?.lng]);

  useEffect(() => {
    if (!isCoordinate(selectedLocation) || !isCoordinate(bakery)) return undefined;

    const start = bakery;
    const end = selectedLocation;
    const straightLineDistance = distanceInKm(start, end);
    const fallbackRoute = [start, end];
    setRouteInfo({
      distanceKm: straightLineDistance,
      durationMinutes: estimateDurationMinutes(straightLineDistance),
      source: 'straight-line'
    });
    setRouteError('');

    const current = valueRef.current || selectedLocation;
    const fallbackDuration = estimateDurationMinutes(straightLineDistance);
    publishLocation({
      ...current,
      distanceKm: straightLineDistance,
      routeDurationMinutes: fallbackDuration,
      routeSource: 'straight-line',
      deliveryFee: DELIVERY_FEES[zone] || DELIVERY_FEES['Kegalle Town']
    });

    const map = mapRef.current;
    if (map) {
      if (routeLineRef.current) map.removeLayer(routeLineRef.current);
      routeLineRef.current = L.polyline(fallbackRoute.map(toLeafletLatLng), {
        color: '#1D4ED8',
        weight: 4,
        dashArray: '7, 7',
        opacity: 0.8
      }).addTo(map);
      map.invalidateSize();
      const bounds = L.latLngBounds(fallbackRoute.map(toLeafletLatLng));
      if (bounds.isValid() && map.getSize().x && map.getSize().y) {
        map.fitBounds(bounds, { padding: [28, 28], maxZoom: 15 });
      }
    }

    const controller = new AbortController();
    let cancelled = false;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 10000);
    const routeUrl = `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${end.lng},${end.lat}?overview=full&geometries=geojson&steps=false`;

    fetch(routeUrl, { signal: controller.signal })
      .then(async response => {
        const body = await response.text();
        let data;
        try {
          data = JSON.parse(body);
        } catch {
          const error = new Error(body.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) || 'OSRM returned an invalid response.');
          error.status = response.status;
          throw error;
        }
        if (!response.ok) {
          const error = new Error(data?.message || data?.error || 'OSRM road routing request failed.');
          error.status = response.status;
          throw error;
        }
        return data;
      })
      .then(data => {
        const route = data.routes?.[0];
        const points = route?.geometry?.coordinates?.map(([lng, lat]) => ({ lat, lng }));
        if (data.code !== 'Ok' || !route || !Array.isArray(points) ||
            points.length < 2 || !points.every(isCoordinate)) {
          throw new Error(data.message || `OSRM did not return a route (${data.code || 'unknown response'}).`);
        }
        if (cancelled) return;

        const durationMinutes = Math.max(1, Math.ceil(route.duration / 60));
        const distanceKm = route.distance / 1000;
        setRouteInfo({ distanceKm, durationMinutes, source: 'road' });
        if (mapRef.current) {
          if (routeLineRef.current) mapRef.current.removeLayer(routeLineRef.current);
          routeLineRef.current = L.polyline(points.map(toLeafletLatLng), {
            color: '#1D4ED8',
            weight: 5,
            opacity: 0.9
          }).addTo(mapRef.current);
          mapRef.current.invalidateSize();
          const bounds = L.latLngBounds(points.map(toLeafletLatLng));
          if (bounds.isValid() && mapRef.current.getSize().x && mapRef.current.getSize().y) {
            mapRef.current.fitBounds(bounds, { padding: [28, 28], maxZoom: 15 });
          }
        }
        const latest = valueRef.current || selectedLocation;
        publishLocation({
          ...latest,
          distanceKm,
          routeDurationMinutes: durationMinutes,
          routeSource: 'road',
          deliveryFee: DELIVERY_FEES[zone] || DELIVERY_FEES['Kegalle Town']
        });
      })
      .catch(error => {
        if (cancelled || error.name === 'AbortError' && !timedOut) return;
        setRouteError(timedOut
          ? 'OSRM routing timed out. The straight-line estimate is shown.'
          : `${error.message || 'OSRM road routing failed.'} The straight-line estimate is shown.`);
      })
      .finally(() => clearTimeout(timeoutId));

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [bakery.lat, bakery.lng, selectedLocation.lat, selectedLocation.lng, zone, routeRetryCount]);

  useEffect(() => {
    if (!isCoordinate(value)) return undefined;
    const key = `${value.lat.toFixed(5)},${value.lng.toFixed(5)}`;
    if (lastReverseGeocodeKeyRef.current === key) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${value.lat}&lon=${value.lng}&zoom=18`;
        const result = await requestGeocoder(url, controller.signal);
        if (controller.signal.aborted) return;
        if (!result?.display_name) throw new Error('No nearby address was found for this pin.');

        lastReverseGeocodeKeyRef.current = key;
        const latest = valueRef.current || value;
        const area = getAreaFromAddress(result.address, latest.area);
        publishLocation({ ...latest, address: result.display_name, area });
        if (!searchTextRef.current || searchTextRef.current === latest.area) {
          setSearchText(area);
        }
        setGeocodeMessage('');
      } catch (error) {
        if (error.name === 'AbortError') return;
        const status = error.status ? ` (HTTP ${error.status})` : '';
        setGeocodeMessage(`Address lookup${status} unavailable. Using ${valueRef.current?.area || 'the selected map pin'} instead.`);
      }
    }, 900);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [value?.lat, value?.lng]);

  const choosePreset = preset => {
    const coordinates = { lat: preset.lat, lng: preset.lng };
    const nearestZone = nearestDeliveryZone(coordinates, zones);
    const nextLocation = {
      ...(valueRef.current || {}),
      ...coordinates,
      area: preset.area,
      address: preset.area,
      source: 'preset',
      distanceKm: distanceInKm(bakery, coordinates),
      routeDurationMinutes: estimateDurationMinutes(distanceInKm(bakery, coordinates)),
      routeSource: 'straight-line',
      deliveryFee: DELIVERY_FEES[manualZoneOverride ? zone : nearestZone] || DELIVERY_FEES['Kegalle Town']
    };
    publishLocation(nextLocation);
    setSearchText(preset.name);
    setSearchError('');
    setSearchResults([]);
    setGeocodeMessage('Finding a nearby address…');
    if (!manualZoneOverride) onZoneChange?.(nearestZone);
    mapRef.current?.setView(toLeafletLatLng(coordinates), 15);
  };

  const chooseSearchResult = result => {
    const coordinates = { lat: Number(result.lat), lng: Number(result.lon) };
    if (!isCoordinate(coordinates)) return;
    const nearestZone = nearestDeliveryZone(coordinates, zones);
    const area = getAreaFromAddress(result.address, result.name || searchText);
    const key = `${coordinates.lat.toFixed(5)},${coordinates.lng.toFixed(5)}`;
    lastReverseGeocodeKeyRef.current = key;
    const nextLocation = {
      ...(valueRef.current || {}),
      ...coordinates,
      area,
      address: result.display_name || area,
      source: 'search',
      distanceKm: distanceInKm(bakery, coordinates),
      routeDurationMinutes: estimateDurationMinutes(distanceInKm(bakery, coordinates)),
      routeSource: 'straight-line',
      deliveryFee: DELIVERY_FEES[manualZoneOverride ? zone : nearestZone] || DELIVERY_FEES['Kegalle Town']
    };
    publishLocation(nextLocation);
    setSearchText(area);
    setSearchResults([]);
    setSearchError('');
    setGeocodeMessage('');
    if (!manualZoneOverride) onZoneChange?.(nearestZone);
    mapRef.current?.setView(toLeafletLatLng(coordinates), 15);
  };

  const searchArea = async event => {
    event.preventDefault();
    const query = searchText.trim();
    if (!query) {
      setSearchError('Enter an area, landmark, or street to search.');
      return;
    }

    const matchingPreset = presets.find(preset => preset.name.toLowerCase() === query.toLowerCase());
    if (matchingPreset) {
      choosePreset(matchingPreset);
      return;
    }
    if (query.length < 3) {
      setSearchError('Enter at least 3 characters to search for an area.');
      return;
    }

    searchControllerRef.current?.abort();
    const controller = new AbortController();
    searchControllerRef.current = controller;
    setSearching(true);
    setSearchError('');
    setSearchResults([]);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&countrycodes=lk&viewbox=80.10,7.45,80.55,6.95&bounded=1&limit=5&q=${encodeURIComponent(`${query}, Kegalle, Sri Lanka`)}`;
      const results = await requestGeocoder(url, controller.signal);
      const validResults = Array.isArray(results) ? results.filter(item =>
        isCoordinate({ lat: Number(item.lat), lng: Number(item.lon) })
      ).slice(0, 5) : [];
      if (validResults.length === 0) {
        setSearchError('No matching Kegalle area was found. Try a nearby landmark or move the pin on the map.');
        return;
      }
      setSearchResults(validResults);
    } catch (error) {
      if (error.name !== 'AbortError') {
        setSearchError(error.message || 'Area search failed. Choose a preset or move the pin manually.');
      }
    } finally {
      if (!controller.signal.aborted) setSearching(false);
    }
  };

  const useMyLocation = () => {
    setGpsError('');
    if (!window.isSecureContext &&
        !['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      setGpsError('GPS requires a secure HTTPS connection. Open the secure site, or move the pin manually.');
      return;
    }
    if (!navigator.geolocation) {
      setGpsError('Location services are not available in this browser. You can move the pin manually.');
      return;
    }

    navigator.geolocation.getCurrentPosition(position => {
      const coordinates = {
        lat: position.coords.latitude,
        lng: position.coords.longitude
      };
      const nextLocation = placePin(coordinates, 'gps');
      setSearchText(nextLocation.area);
      mapRef.current?.setView(toLeafletLatLng(coordinates), 16);
      setGpsError('');
    }, error => {
      setGpsError(getGeolocationError(error));
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };

  const fitRoute = () => {
    const map = mapRef.current;
    if (!map || !isCoordinate(bakery) || !isCoordinate(selectedLocation)) return;
    map.invalidateSize();
    const bounds = L.latLngBounds([toLeafletLatLng(bakery), toLeafletLatLng(selectedLocation)]);
    if (bounds.isValid() && map.getSize().x && map.getSize().y) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 15 });
    }
  };

  const toggleManualZone = enabled => {
    onManualZoneOverrideChange?.(enabled);
    if (!enabled) onZoneChange?.(nearestDeliveryZone(selectedLocation, zones));
  };

  return (
    <div className="space-y-2.5">
      {locationsError && (
        <div role="status" className="flex items-start justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[10px] text-amber-900">
          <span className="min-w-0 break-words">
            {locationsError.status ? `HTTP ${locationsError.status}: ` : ''}
            {locationsError.message || 'Using saved Kegalle map locations.'}
          </span>
          {onRetryLocations && (
            <button type="button" onClick={onRetryLocations} className="shrink-0 font-bold underline">
              Retry
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold text-gray-700">Choose your exact delivery spot</p>
        <button
          type="button"
          onClick={useMyLocation}
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-green-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-green-700 hover:bg-green-50"
        >
          <LocateFixed className="h-3 w-3" />
          Use My Current GPS Location
        </button>
      </div>

      <form onSubmit={searchArea} className="flex gap-2">
        <div className="relative min-w-0 flex-1">
          <MapPin className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-400" />
          <input
            type="search"
            list="kegalle-delivery-presets"
            value={searchText}
            onChange={event => {
              const next = event.target.value;
              setSearchText(next);
              setSearchResults([]);
              const preset = presets.find(item => item.name.toLowerCase() === next.toLowerCase());
              if (preset) choosePreset(preset);
            }}
            placeholder="Search or choose a Kegalle area"
            aria-label="Search delivery area or landmark"
            className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-8 pr-2 text-xs text-gray-900"
          />
          <datalist id="kegalle-delivery-presets">
            {presets.map(preset => <option key={preset.name} value={preset.name} />)}
          </datalist>
        </div>
        <button
          type="submit"
          disabled={searching}
          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#1A1412] px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
        >
          <Search className="h-3.5 w-3.5" />
          {searching ? 'Searching…' : 'Search'}
        </button>
      </form>
      {searchError && <p role="status" className="text-[10px] text-red-700">{searchError}</p>}
      {searchResults.length > 0 && (
        <div className="max-h-28 space-y-1 overflow-y-auto rounded-lg border border-gray-200 bg-white p-1.5">
          {searchResults.map((result, index) => (
            <button
              key={result.place_id || `${result.lat},${result.lon}`}
              type="button"
              onClick={() => chooseSearchResult(result)}
              className="block w-full rounded-md px-2 py-1.5 text-left text-[10px] leading-relaxed text-gray-700 hover:bg-orange-50"
            >
              {result.display_name || result.name || `Search result ${index + 1}`}
            </button>
          ))}
        </div>
      )}

      <div
        ref={containerRef}
        className="relative h-56 w-full rounded-lg border border-gray-200 bg-gray-100 sm:h-64"
        aria-label="Select delivery location on the map"
      />
      <button
        type="button"
        onClick={fitRoute}
        className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1 text-[10px] font-semibold text-gray-700 hover:bg-gray-50"
      >
        <RotateCcw className="h-3 w-3" />
        Fit shop-to-pin route
      </button>
      <p className="text-[10px] leading-relaxed text-gray-500">
        Tap the map or drag the green customer pin to adjust your spot. Map tiles © OpenStreetMap contributors.
      </p>

      <div className="space-y-1 rounded-lg border border-blue-100 bg-blue-50/70 p-2.5 text-[11px]">
        <p className="break-words font-semibold text-gray-800">
          {selectedLocation.area || zone}: {value?.address || selectedLocation.area || `${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`}
        </p>
        {routeInfo && (
          <p className="font-medium text-gray-700">
            {routeInfo.distanceKm.toFixed(1)} km · about {routeInfo.durationMinutes} min ·{' '}
            {routeInfo.source === 'road' ? 'road route' : 'straight-line estimate'}
          </p>
        )}
        <p className="text-gray-600">
          Pin: {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
        </p>
        {geocodeMessage && <p role="status" className="text-amber-800">{geocodeMessage}</p>}
        {routeError && (
          <div className="flex items-start justify-between gap-2 text-amber-800">
            <p role="status">{routeError}</p>
            <button type="button" onClick={() => setRouteRetryCount(count => count + 1)} className="shrink-0 font-bold underline">
              Retry route
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-2 sm:grid-cols-2 sm:items-end">
        <label htmlFor="delivery-street-details" className="block text-[11px] font-semibold text-gray-700">
          House number and street details
          <input
            id="delivery-street-details"
            type="text"
            value={streetDetails}
            onChange={event => onStreetDetailsChange?.(event.target.value)}
            placeholder="e.g. No. 12, Main Street, near the temple"
            className="mt-1 w-full rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs font-normal text-gray-900"
          />
        </label>
        <div className="space-y-1">
          <label htmlFor="delivery-pricing-zone" className="block text-[11px] font-semibold text-gray-700">
            Delivery pricing zone
          </label>
          <select
            id="delivery-pricing-zone"
            value={zone}
            onChange={event => {
              onManualZoneOverrideChange?.(true);
              onZoneChange?.(event.target.value);
            }}
            className="w-full rounded-lg border border-gray-200 bg-white px-2.5 py-2 text-xs text-gray-900"
          >
            {Object.entries(DELIVERY_FEES).map(([name, fee]) => (
              <option key={name} value={name}>{name} — Rs. {fee}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-start gap-2 text-[10px] leading-relaxed text-gray-600">
        <input
          type="checkbox"
          checked={manualZoneOverride}
          onChange={event => toggleManualZone(event.target.checked)}
          className="mt-0.5 accent-[#F66E24]"
        />
        <span>
          Manually override the nearest pricing zone (use this when your area is outside standard delivery bounds).
          Current fee: <strong>Rs. {DELIVERY_FEES[zone] || DELIVERY_FEES['Kegalle Town']}</strong>.
        </span>
      </label>

      {gpsError && <p role="alert" className="text-[11px] text-red-700">{gpsError}</p>}
    </div>
  );
}
