import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Navigation, Phone, CheckCircle2, Clock, ShieldCheck, ChevronRight } from 'lucide-react';

const ZONE_COORDS = {
  "Kegalle Town": { lat: 7.2535, lng: 80.3465, eta: "15 mins" },
  "Mawanella": { lat: 7.2520, lng: 80.4460, eta: "30 mins" },
  "Rambukkana": { lat: 7.3225, lng: 80.3950, eta: "25 mins" },
  "Warakapola": { lat: 7.2250, lng: 80.2010, eta: "40 mins" },
  "Kegalle Suburbs": { lat: 7.2650, lng: 80.3620, eta: "20 mins" }
};

const BAKERY_COORDS = [7.2525, 80.3423]; // Main Street, Kegalle

export default function LiveTrackingMap({ orders = [], activeOrderId, onSelectOrder }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const riderMarkerRef = useRef(null);
  const routeLineRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Selected order to track
  const selectedOrder = orders.find(o => o.id === activeOrderId) || orders[0] || null;
  const [riderProgress, setRiderProgress] = useState(0.45); // 0 to 1

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current).setView(BAKERY_COORDS, 13);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(map);

      // Bakery Flagship Marker
      const bakeryIcon = L.divIcon({
        className: 'custom-bakery-icon',
        html: `
          <div style="background-color:#F06225; color:white; width:36px; height:36px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:3px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.3); font-size:16px;">
            🥖
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      });

      L.marker(BAKERY_COORDS, { icon: bakeryIcon })
        .addTo(map)
        .bindPopup(`
          <div style="font-size:12px; font-family:sans-serif;">
            <b style="color:#F06225;">Atukorala Bakery & Restaurant</b><br>
            Main Branch (Est. 1926)<br>
            <span style="color:#666;">Main St, Kegalle</span>
          </div>
        `)
        .openPopup();

      mapInstanceRef.current = map;
    }

    setTimeout(() => {
      mapInstanceRef.current?.invalidateSize();
    }, 250);
  }, []);

  // Update Route, Customer Marker & Live Animated Rider
  useEffect(() => {
    if (!mapInstanceRef.current || !selectedOrder) return;
    const map = mapInstanceRef.current;

    const zoneData = ZONE_COORDS[selectedOrder.zone] || ZONE_COORDS["Kegalle Town"];
    const destCoords = [zoneData.lat, zoneData.lng];

    // Remove existing layers if any
    if (customerMarkerRef.current) map.removeLayer(customerMarkerRef.current);
    if (routeLineRef.current) map.removeLayer(routeLineRef.current);
    if (riderMarkerRef.current) map.removeLayer(riderMarkerRef.current);

    // Customer Destination Marker
    const customerIcon = L.divIcon({
      className: 'custom-dest-icon',
      html: `
        <div style="background-color:#16A34A; color:white; width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; border:3px solid white; box-shadow:0 3px 8px rgba(0,0,0,0.3); font-size:14px;">
          🏠
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16]
    });

    customerMarkerRef.current = L.marker(destCoords, { icon: customerIcon })
      .addTo(map)
      .bindPopup(`
        <div style="font-size:12px;">
          <b>${selectedOrder.name}</b><br>
          ${selectedOrder.address}<br>
          <span style="color:#F06225; font-weight:bold;">${selectedOrder.zone}</span>
        </div>
      `);

    // Route Polyline
    const routePoints = [
      BAKERY_COORDS,
      // Intermediate highway coordinates along Kegalle roads
      [
        BAKERY_COORDS[0] + (destCoords[0] - BAKERY_COORDS[0]) * 0.35 + 0.002,
        BAKERY_COORDS[1] + (destCoords[1] - BAKERY_COORDS[1]) * 0.35 - 0.001
      ],
      [
        BAKERY_COORDS[0] + (destCoords[0] - BAKERY_COORDS[0]) * 0.7 - 0.001,
        BAKERY_COORDS[1] + (destCoords[1] - BAKERY_COORDS[1]) * 0.7 + 0.002
      ],
      destCoords
    ];

    routeLineRef.current = L.polyline(routePoints, {
      color: '#1D4ED8',
      weight: 4,
      dashArray: '8, 8',
      opacity: 0.8
    }).addTo(map);

    // Fit bounds to show both points nicely
    const bounds = L.latLngBounds([BAKERY_COORDS, destCoords]);
    map.fitBounds(bounds, { padding: [50, 50] });

    // Animated Rider GPS Marker
    const riderIcon = L.divIcon({
      className: 'custom-rider-icon',
      html: `
        <div style="background:#1D4ED8; color:white; padding:4px 8px; border-radius:16px; font-weight:bold; font-size:11px; display:flex; align-items:center; gap:4px; box-shadow:0 4px 10px rgba(0,0,0,0.35); border:2px solid white; white-space:nowrap;">
          <span>🛵</span>
          <span>Rider Nuwan</span>
        </div>
      `,
      iconSize: [100, 30],
      iconAnchor: [50, 15]
    });

    let currentStep = selectedOrder.status === 'Delivered' ? 1.0 : selectedOrder.status === 'Pending' ? 0.05 : 0.5;

    const computeRiderPos = (t) => {
      // Linear interpolation along route
      const lat = BAKERY_COORDS[0] + (destCoords[0] - BAKERY_COORDS[0]) * t;
      const lng = BAKERY_COORDS[1] + (destCoords[1] - BAKERY_COORDS[1]) * t;
      return [lat, lng];
    };

    riderMarkerRef.current = L.marker(computeRiderPos(currentStep), { icon: riderIcon })
      .addTo(map)
      .bindPopup(`
        <div style="font-size:12px;">
          <b>Kegalle Express Rider</b><br>
          Delivering: <b>${selectedOrder.id}</b><br>
          Status: <span style="color:#1D4ED8; font-weight:bold;">${selectedOrder.status}</span>
        </div>
      `);

    // Subtle continuous simulation loop if Out for Delivery
    if (selectedOrder.status === 'Out for Delivery') {
      let forward = true;
      const interval = setInterval(() => {
        if (forward) {
          currentStep += 0.02;
          if (currentStep >= 0.88) forward = false;
        } else {
          currentStep -= 0.02;
          if (currentStep <= 0.35) forward = true;
        }
        setRiderProgress(currentStep);
        if (riderMarkerRef.current) {
          riderMarkerRef.current.setLatLng(computeRiderPos(currentStep));
        }
      }, 1500);

      return () => clearInterval(interval);
    }
  }, [selectedOrder]);

  const zoneInfo = selectedOrder ? (ZONE_COORDS[selectedOrder.zone] || ZONE_COORDS["Kegalle Town"]) : null;

  return (
    <div className="space-y-4">
      {/* Top Controller Bar */}
      <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Navigation className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              Kegalle District Live GPS Rider Tracking
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
            </h2>
            <p className="text-xs text-gray-500">Real-time simulation connected to Atukorala dispatch fleet.</p>
          </div>
        </div>

        {/* Order Selector */}
        <div className="flex items-center space-x-2 w-full md:w-auto">
          <span className="text-xs font-semibold text-gray-500 whitespace-nowrap">Track Order:</span>
          <select
            value={selectedOrder?.id || ''}
            onChange={(e) => onSelectOrder && onSelectOrder(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-xl px-3 py-1.5 text-xs font-bold text-gray-800 focus:outline-none focus:ring-1 focus:ring-[#F06225] cursor-pointer"
          >
            {orders.map(o => (
              <option key={o.id} value={o.id}>
                {o.id} - {o.name} ({o.zone})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Map & Delivery Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Leaflet Map Window */}
        <div className="lg:col-span-2 bg-white p-2 rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div
            ref={mapContainerRef}
            className="w-full h-[440px] rounded-xl z-0"
            style={{ background: '#e5e7eb' }}
          />
        </div>

        {/* Order Detail & Rider Telemetry Card */}
        <div className="space-y-4">
          {selectedOrder ? (
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Order Reference</span>
                  <h3 className="text-lg font-black text-[#F06225]">{selectedOrder.id}</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                  selectedOrder.status === 'Delivered'
                    ? 'bg-green-100 text-green-800'
                    : selectedOrder.status === 'Out for Delivery'
                    ? 'bg-blue-100 text-blue-800 animate-pulse'
                    : 'bg-orange-100 text-orange-800'
                }`}>
                  {selectedOrder.status}
                </span>
              </div>

              {/* Status Stepper */}
              <div className="space-y-2 py-1">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block">Delivery Progress</span>
                <div className="grid grid-cols-4 gap-1 text-center">
                  {[
                    { label: 'Confirmed', done: true },
                    { label: 'Preparing', done: selectedOrder.status !== 'Pending' },
                    { label: 'Dispatched', done: selectedOrder.status === 'Out for Delivery' || selectedOrder.status === 'Delivered' },
                    { label: 'Delivered', done: selectedOrder.status === 'Delivered' }
                  ].map((step, idx) => (
                    <div key={idx} className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold mb-1 ${
                        step.done ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-400'
                      }`}>
                        {step.done ? '✓' : idx + 1}
                      </div>
                      <span className={`text-[9px] font-semibold ${step.done ? 'text-gray-900' : 'text-gray-400'}`}>
                        {step.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Delivery Zone & ETA */}
              <div className="bg-orange-50/70 p-3.5 rounded-xl border border-orange-100 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Destination:</span>
                  <span className="font-bold text-gray-900">{selectedOrder.zone}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Address:</span>
                  <span className="font-medium text-gray-800 text-right max-w-[180px] truncate">{selectedOrder.address}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Estimated Arrival (ETA):</span>
                  <span className="font-bold text-[#F06225] flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {zoneInfo?.eta || '20 mins'}
                  </span>
                </div>
              </div>

              {/* Assigned Courier Rider Card */}
              <div className="bg-gray-50 p-3 rounded-xl border border-gray-200 flex items-center justify-between">
                <div className="flex items-center space-x-2.5">
                  <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-bold">
                    NB
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-900">Nuwan Bandara</h4>
                    <span className="text-[10px] text-gray-500">Kegalle Express Fleet (Honda CB125)</span>
                  </div>
                </div>
                <a
                  href="tel:0779876543"
                  className="w-8 h-8 rounded-lg bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 flex items-center justify-center transition-colors"
                  title="Call Rider"
                >
                  <Phone className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Order Items Preview */}
              <div className="pt-2">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Order Contents</span>
                <div className="space-y-1 max-h-32 overflow-y-auto divide-y divide-gray-100 text-xs">
                  {selectedOrder.items?.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-1 text-gray-700">
                      <span>• {item.name} × {item.qty}</span>
                      <span className="font-semibold text-gray-900">Rs. {(item.price * item.qty).toLocaleString()}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1.5 font-bold text-xs">
                    <span>Total Amount:</span>
                    <span className="text-[#F06225]">Rs. {selectedOrder.total?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-6 rounded-2xl border border-gray-200 text-center text-gray-400">
              No order selected. Select an order to view GPS tracking.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
