import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { LocateFixed } from 'lucide-react';

function toLeafletLatLng(location) {
  return [location.lat, location.lng];
}

export default function DeliveryLocationPicker({ locations, locationsError, zone, value, onChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const [gpsError, setGpsError] = useState('');

  const zoneLocation = locations?.zones?.[zone];

  useEffect(() => {
    if (!containerRef.current || !zoneLocation || mapRef.current) return undefined;

    const map = L.map(containerRef.current, { scrollWheelZoom: false })
      .setView(toLeafletLatLng(value || zoneLocation), 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    const icon = L.divIcon({
      className: 'delivery-pin-icon',
      html: '<div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#16a34a;border:3px solid white;box-shadow:0 2px 6px #0006"></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 30]
    });
    const marker = L.marker(toLeafletLatLng(value || zoneLocation), {
      icon,
      draggable: true
    }).addTo(map).bindPopup('Delivery pin');

    map.on('click', event => onChange({ lat: event.latlng.lat, lng: event.latlng.lng }));
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      onChange({ lat: position.lat, lng: position.lng });
    });
    markerRef.current = marker;
    mapRef.current = map;

    const resizeObserver = typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => map.invalidateSize());
    resizeObserver?.observe(containerRef.current);
    requestAnimationFrame(() => map.invalidateSize());

    return () => {
      resizeObserver?.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, [locations]);

  useEffect(() => {
    if (!mapRef.current || !zoneLocation) return;
    mapRef.current.setView(toLeafletLatLng(zoneLocation), 13);
  }, [zone, locations]);

  useEffect(() => {
    if (markerRef.current && value) {
      markerRef.current.setLatLng(toLeafletLatLng(value));
      mapRef.current?.panTo(toLeafletLatLng(value));
    }
  }, [value]);

  const useMyLocation = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('Location services are not available in this browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      position => onChange({
        lat: position.coords.latitude,
        lng: position.coords.longitude
      }),
      error => setGpsError(error.message || 'Could not read this device location.'),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  if (!locations) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
        {locationsError?.message || 'Loading delivery map locations…'}
      </div>
    );
  }

  if (!zoneLocation) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
        Delivery locations are unavailable. Please refresh and try again.
      </div>
    );
  }

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold text-gray-700">Pin your delivery location</p>
        <button
          type="button"
          onClick={useMyLocation}
          className="inline-flex items-center gap-1 rounded-lg border border-green-200 bg-white px-2 py-1 text-[11px] font-semibold text-green-700 hover:bg-green-50"
        >
          <LocateFixed className="h-3 w-3" />
          Use my location
        </button>
      </div>
      <div
        ref={containerRef}
        className="h-44 w-full rounded-lg border border-gray-200 bg-gray-100"
        aria-label="Select delivery location on the map"
      />
      <p className="text-[10px] leading-relaxed text-gray-500">
        Tap the map or drag the green pin. The initial position is the approximate {zone} center.
        OpenStreetMap contributors.
      </p>
      {gpsError && <p role="status" className="text-[11px] text-red-600">{gpsError}</p>}
      {value && (
        <p className="text-[10px] font-medium text-gray-600">
          Pin: {value.lat.toFixed(5)}, {value.lng.toFixed(5)}
        </p>
      )}
    </div>
  );
}
