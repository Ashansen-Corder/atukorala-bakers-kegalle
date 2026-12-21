import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Clock, LocateFixed, MapPin, Navigation, Phone, RotateCcw } from 'lucide-react';
import {
  FALLBACK_LOCATIONS,
  distanceInKm,
  isCoordinate,
  toLeafletLatLng
} from '../deliveryLocation';

function createPopup(title, details = []) {
  const content = document.createElement('div');
  content.style.fontSize = '12px';
  const heading = document.createElement('strong');
  heading.textContent = title;
  content.appendChild(heading);
  details.forEach(detail => {
    const row = document.createElement('div');
    row.textContent = detail;
    content.appendChild(row);
  });
  return content;
}

function routeSummary(distanceKm, durationSeconds) {
  return {
    distanceKm,
    durationMinutes: Math.max(1, Math.ceil(durationSeconds / 60))
  };
}

function fitMapToRoute(map, points) {
  const validPoints = points.filter(isCoordinate);
  if (!map || !validPoints.length) return;

  map.invalidateSize();
  if (!map.getSize().x || !map.getSize().y) return;
  const bounds = L.latLngBounds(validPoints.map(toLeafletLatLng));
  if (bounds.isValid()) {
    map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }
}

export default function LiveTrackingMap({
  orders = [],
  ordersError,
  activeOrderId,
  locations,
  locationsError,
  onRetryOrders,
  onRetryLocations,
  onSelectOrder,
  onUpdateRiderLocation
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const bakeryMarkerRef = useRef(null);
  const routeCoordinatesRef = useRef([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [routeError, setRouteError] = useState(null);
  const [routeRetryCount, setRouteRetryCount] = useState(0);
  const [gpsUpdating, setGpsUpdating] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const mapLocations = locations || FALLBACK_LOCATIONS;
  const selectedOrder = orders.find(order => order.id === activeOrderId) || orders[0] || null;

  useEffect(() => {
    if (!mapContainerRef.current || !isCoordinate(mapLocations.bakery) || mapInstanceRef.current) {
      return undefined;
    }

    const map = L.map(mapContainerRef.current).setView(toLeafletLatLng(mapLocations.bakery), 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const bakeryIcon = L.divIcon({
      className: 'custom-bakery-icon',
      html: '<div style="background:#F66E24;color:white;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 3px 8px #0005;font-size:16px">🥖</div>',
      iconSize: [36, 36],
      iconAnchor: [18, 18]
    });
    bakeryMarkerRef.current = L.marker(toLeafletLatLng(mapLocations.bakery), { icon: bakeryIcon })
      .addTo(map)
      .bindPopup(createPopup(mapLocations.bakery.name || 'Atukorala Bakers & Restaurant', [
        mapLocations.bakery.branch || 'Main Branch - Kegalle Town',
        mapLocations.bakery.address || ''
      ]));
    mapInstanceRef.current = map;

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => map.invalidateSize());
    const handleWindowResize = () => requestAnimationFrame(() => map.invalidateSize());
    resizeObserver?.observe(mapContainerRef.current);
    window.addEventListener('resize', handleWindowResize);
    requestAnimationFrame(() => map.invalidateSize());

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', handleWindowResize);
      map.remove();
      mapInstanceRef.current = null;
      bakeryMarkerRef.current = null;
      customerMarkerRef.current = null;
      riderMarkerRef.current = null;
      routeLineRef.current = null;
    };
  }, [mapLocations]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !isCoordinate(mapLocations.bakery)) return undefined;

    const zoneLocation = mapLocations.zones?.[selectedOrder?.zone];
    const hasDeliveryLocation = isCoordinate(selectedOrder?.deliveryLocation);
    const hasLegacyDestination = isCoordinate(selectedOrder?.destinationLocation);
    const hasExactDestination = hasDeliveryLocation || hasLegacyDestination;
    const destination = hasDeliveryLocation
      ? selectedOrder.deliveryLocation
      : hasLegacyDestination
        ? selectedOrder.destinationLocation
        : zoneLocation;
    const hasRiderLocation = ['Out for Delivery', 'Delivered'].includes(selectedOrder?.status) &&
      isCoordinate(selectedOrder?.riderLocation);

    [customerMarkerRef, riderMarkerRef, routeLineRef].forEach(markerRef => {
      if (markerRef.current) map.removeLayer(markerRef.current);
      markerRef.current = null;
    });
    setRouteInfo(null);
    setRouteError(null);

    if (!selectedOrder || !isCoordinate(destination)) {
      routeCoordinatesRef.current = [mapLocations.bakery];
      fitMapToRoute(map, routeCoordinatesRef.current);
      return undefined;
    }

    const customerIcon = L.divIcon({
      className: 'custom-dest-icon',
      html: '<div style="background:#16A34A;color:white;width:32px;height:32px;border-radius:50%;display:flex;align-items:center;justify-content:center;border:3px solid white;box-shadow:0 3px 8px #0005;font-size:14px">🏠</div>',
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });
    customerMarkerRef.current = L.marker(toLeafletLatLng(destination), { icon: customerIcon })
      .addTo(map)
      .bindPopup(createPopup('Customer delivery pin', [
        selectedOrder.name || '',
        selectedOrder.deliveryLocation?.area || selectedOrder.zone || '',
        selectedOrder.deliveryLocation?.address || selectedOrder.address || '',
        hasExactDestination ? 'Pinned delivery location' : `${selectedOrder.zone} zone center (approximate)`
      ]));

    const routeStops = [mapLocations.bakery];
    const riderIsAwayFromShop = hasRiderLocation &&
      distanceInKm(mapLocations.bakery, selectedOrder.riderLocation) > 0.001;
    if (riderIsAwayFromShop) routeStops.push(selectedOrder.riderLocation);
    routeStops.push(destination);
    routeCoordinatesRef.current = routeStops;
    fitMapToRoute(map, routeStops);

    if (hasRiderLocation) {
      const riderIcon = L.divIcon({
        className: 'custom-rider-icon',
        html: '<div style="background:#1D4ED8;color:white;padding:4px 8px;border-radius:16px;font-weight:bold;font-size:11px;box-shadow:0 4px 10px #0006;border:2px solid white;white-space:nowrap">🛵 Rider GPS</div>',
        iconSize: [100, 30],
        iconAnchor: [50, 15]
      });
      riderMarkerRef.current = L.marker(toLeafletLatLng(selectedOrder.riderLocation), { icon: riderIcon })
        .addTo(map)
        .bindPopup(createPopup('Rider GPS position', [
          `Order ${selectedOrder.id}`,
          `Status: ${selectedOrder.status}`
        ]));
    }

    const renderRoute = (points, source, distanceKm, durationSeconds) => {
      if (routeLineRef.current) map.removeLayer(routeLineRef.current);
      routeCoordinatesRef.current = points;
      routeLineRef.current = L.polyline(points.map(toLeafletLatLng), {
        color: '#1D4ED8',
        weight: 5,
        dashArray: source === 'road' ? undefined : '8, 8',
        opacity: 0.85
      }).addTo(map);
      setRouteInfo({ ...routeSummary(distanceKm, durationSeconds), source, approximate: !hasExactDestination });
      fitMapToRoute(map, points);
    };

    const controller = new AbortController();
    let isCancelled = false;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, 10000);
    const routeUrl = `https://router.project-osrm.org/route/v1/driving/${routeStops
      .map(location => `${location.lng},${location.lat}`)
      .join(';')}?overview=full&geometries=geojson&steps=false`;

    fetch(routeUrl, { signal: controller.signal })
      .then(async response => {
        const responseBody = await response.text();
        let data;
        try {
          data = JSON.parse(responseBody);
        } catch {
          const detail = responseBody
            .replace(/<[^>]*>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 240);
          const error = new Error(detail || 'OSRM returned an invalid response.');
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
          throw new Error(data.message || `OSRM did not return a road route (${data.code || 'unknown response'}).`);
        }
        renderRoute(points, 'road', route.distance / 1000, route.duration);
      })
      .catch(error => {
        if (isCancelled) return;
        const distanceKm = routeStops.slice(1).reduce(
          (distance, stop, index) => distance + distanceInKm(routeStops[index], stop),
          0
        );
        const durationSeconds = distanceKm / 25 * 3600;
        renderRoute(routeStops, 'straight-line', distanceKm, durationSeconds);
        setRouteError({
          status: timedOut ? null : error.status ?? null,
          message: timedOut
            ? 'OSRM routing timed out after 10 seconds.'
            : `${error.message || 'OSRM road routing failed.'} Showing a straight-line estimate.`
        });
      })
      .finally(() => clearTimeout(timeoutId));

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [
    mapLocations,
    routeRetryCount,
    selectedOrder?.id,
    selectedOrder?.status,
    selectedOrder?.zone,
    selectedOrder?.name,
    selectedOrder?.address,
    selectedOrder?.deliveryLocation?.area,
    selectedOrder?.deliveryLocation?.address,
    selectedOrder?.deliveryLocation?.lat,
    selectedOrder?.deliveryLocation?.lng,
    selectedOrder?.destinationLocation?.lat,
    selectedOrder?.destinationLocation?.lng,
    selectedOrder?.riderLocation?.lat,
    selectedOrder?.riderLocation?.lng
  ]);

  const useMyLocationForRider = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Location services are not available in this browser.');
      return;
    }
    setGpsUpdating(true);
    navigator.geolocation.getCurrentPosition(async position => {
      try {
        await onUpdateRiderLocation(selectedOrder.id, {
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
      } catch (error) {
        setGpsError(error.message || 'Could not save rider GPS.');
      } finally {
        setGpsUpdating(false);
      }
    }, error => {
      setGpsError(error.message || 'Could not read this device location.');
      setGpsUpdating(false);
    }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };

  const zoneInfo = selectedOrder && mapLocations.zones?.[selectedOrder.zone];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-600">
            <Navigation className="h-5 w-5" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-gray-900">
              Kegalle Delivery Route
              <span className="h-2 w-2 rounded-full bg-green-500" />
            </h2>
            <p className="text-xs text-gray-500">Road route: Atukorala Bakers → Rider GPS → customer pin.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="track-order" className="text-xs font-semibold text-gray-500">Track order:</label>
          <select
            id="track-order"
            value={selectedOrder?.id || ''}
            onChange={event => onSelectOrder?.(event.target.value)}
            className="min-w-0 rounded-xl border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-bold text-gray-800"
          >
            {orders.length === 0 && <option value="">No orders available</option>}
            {orders.map(order => (
              <option key={order.id} value={order.id}>
                {order.id} - {order.name} ({order.zone})
              </option>
            ))}
          </select>
          {selectedOrder?.status === 'Out for Delivery' && (
            <button
              type="button"
              onClick={useMyLocationForRider}
              disabled={gpsUpdating}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:cursor-wait disabled:opacity-60"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              {gpsUpdating ? 'Saving GPS…' : 'Update rider GPS'}
            </button>
          )}
        </div>
      </div>

      {locationsError && (
        <div role="alert" className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 break-words">
            <strong>{locationsError.status ? `HTTP ${locationsError.status}` : 'Connection error'}:</strong>{' '}
            {locationsError.message}
          </p>
          <button type="button" onClick={onRetryLocations} className="shrink-0 self-start rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-bold hover:bg-amber-100 sm:self-auto">
            Retry locations
          </button>
        </div>
      )}
      {ordersError && (
        <div role="alert" className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 break-words">
            <strong>{ordersError.status ? `HTTP ${ordersError.status}` : 'Connection error'}:</strong>{' '}
            {ordersError.message}
          </p>
          <button type="button" onClick={onRetryOrders} className="shrink-0 self-start rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-bold hover:bg-amber-100 sm:self-auto">
            Retry orders
          </button>
        </div>
      )}
      {routeError && (
        <div role="alert" className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 break-words">
            <strong>{routeError.status ? `HTTP ${routeError.status}` : 'Routing issue'}:</strong>{' '}
            {routeError.message}
          </p>
          <button type="button" onClick={() => setRouteRetryCount(count => count + 1)} className="shrink-0 self-start rounded-lg border border-amber-300 bg-white px-3 py-1.5 font-bold hover:bg-amber-100 sm:self-auto">
            Retry route
          </button>
        </div>
      )}
      {gpsError && <p role="status" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{gpsError}</p>}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white p-2 shadow-xs lg:col-span-2">
          <div className="relative">
            <div
              ref={mapContainerRef}
              className="z-0 h-[440px] w-full rounded-xl bg-gray-200"
              aria-label="Live delivery route map"
            />
            <button
              type="button"
              onClick={() => fitMapToRoute(mapInstanceRef.current, routeCoordinatesRef.current)}
              className="absolute right-3 top-3 z-[1000] inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white/95 px-3 py-2 text-xs font-bold text-gray-800 shadow-md hover:bg-white"
            >
              <RotateCcw className="h-3.5 w-3.5 text-blue-700" />
              Recenter / Fit Route
            </button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-2 py-2 text-[11px] text-gray-600">
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-orange-600" /> Shop</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-blue-600" /> Rider GPS</span>
            <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3 text-green-600" /> Customer pin</span>
            <span>Map tiles &copy; OpenStreetMap contributors</span>
          </div>
        </div>

        <div className="min-w-0 space-y-4">
          {selectedOrder ? (
            <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                <div>
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-400">Order Reference</span>
                  <h3 className="text-lg font-black text-[#F66E24]">{selectedOrder.id}</h3>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  selectedOrder.status === 'Delivered'
                    ? 'bg-green-100 text-green-800'
                    : selectedOrder.status === 'Out for Delivery'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-orange-100 text-orange-800'
                }`}>{selectedOrder.status}</span>
              </div>

              <div className="space-y-2 py-1">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">Delivery Progress</span>
                <div className="grid grid-cols-4 gap-1 text-center">
                  {[
                    { label: 'Confirmed', done: true },
                    { label: 'Preparing', done: selectedOrder.status !== 'Pending' },
                    { label: 'Dispatched', done: ['Out for Delivery', 'Delivered'].includes(selectedOrder.status) },
                    { label: 'Delivered', done: selectedOrder.status === 'Delivered' }
                  ].map((step, index) => (
                    <div key={step.label} className="flex flex-col items-center">
                      <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold ${
                        step.done ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'
                      }`}>{step.done ? '✓' : index + 1}</div>
                      <span className={`text-[9px] font-semibold ${step.done ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-orange-100 bg-orange-50/70 p-3.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-gray-600">Delivery zone:</span>
                  <span className="font-bold text-gray-900">{selectedOrder.zone}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-600">Address:</span>
                  <span className="max-w-[180px] break-words text-right font-medium text-gray-800">
                    {selectedOrder.deliveryLocation?.address || selectedOrder.address}
                  </span>
                </div>
                {isCoordinate(selectedOrder.deliveryLocation) && (
                  <div className="flex justify-between gap-2">
                    <span className="shrink-0 text-gray-600">Customer pin:</span>
                    <span className="break-all text-right font-medium text-gray-800">
                      {selectedOrder.deliveryLocation.lat.toFixed(5)}, {selectedOrder.deliveryLocation.lng.toFixed(5)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <span className="text-gray-600">Route distance:</span>
                  <span className="font-bold text-gray-900">
                    {routeInfo ? `${routeInfo.distanceKm.toFixed(1)} km` : 'Calculating…'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-gray-600"><Clock className="mr-1 inline h-3.5 w-3.5" />Estimated travel:</span>
                  <span className="font-bold text-[#F66E24]">
                    {routeInfo ? `${routeInfo.durationMinutes} min` : 'Calculating…'}
                  </span>
                </div>
                {routeInfo && (
                  <p className="border-t border-orange-100 pt-2 text-[10px] text-gray-600">
                    {routeInfo.source === 'road' ? 'OSRM road directions' : 'Straight-line estimate'}.
                    {routeInfo.approximate && ` Destination uses approximate ${zoneInfo ? selectedOrder.zone : 'zone'} center.`}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-gray-50 p-3">
                <div>
                  <h4 className="text-xs font-bold text-gray-900">Rider location</h4>
                  <span className="text-[10px] text-gray-500">
                    {isCoordinate(selectedOrder.riderLocation)
                      ? `${selectedOrder.riderLocation.lat.toFixed(5)}, ${selectedOrder.riderLocation.lng.toFixed(5)}`
                      : 'No GPS position saved'}
                  </span>
                </div>
                <a
                  href="tel:0779876543"
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-green-200 bg-green-50 text-green-700 hover:bg-green-100"
                  title="Call Rider"
                >
                  <Phone className="h-3.5 w-3.5" />
                </a>
              </div>

              <div className="pt-1">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-gray-500">Order Contents</span>
                <div className="max-h-32 divide-y divide-gray-100 overflow-y-auto text-xs">
                  {selectedOrder.items?.map((item, index) => (
                    <div key={`${item.id || item.name}-${index}`} className="flex justify-between py-1 text-gray-700">
                      <span>{item.name} × {item.qty}</span>
                      <span className="font-semibold text-gray-900">Rs. {(item.price * item.qty).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1.5 text-xs font-bold">
                    <span>Total Amount:</span>
                    <span className="text-[#F66E24]">Rs. {selectedOrder.total?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-6 text-center text-sm leading-relaxed text-gray-500 [overflow-wrap:anywhere]">
              No orders to track yet. The shop location remains visible while you wait for an order.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
