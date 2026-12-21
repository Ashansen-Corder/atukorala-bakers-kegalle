export const DELIVERY_FEES = {
  'Kegalle Town': 200,
  Mawanella: 350,
  Rambukkana: 300,
  Warakapola: 400,
  'Kegalle Suburbs': 250
};

export const FALLBACK_BAKERY_LOCATION = {
  name: 'Atukorala Bakery & Restaurant',
  branch: 'Main Branch - Kegalle Town',
  address: 'Main Street, Kegalle, Sabaragamuwa Province, Sri Lanka',
  lat: 7.25327,
  lng: 80.34393
};

export const FALLBACK_DELIVERY_ZONES = {
  'Kegalle Town': { lat: 7.2535, lng: 80.3465 },
  Mawanella: { lat: 7.252, lng: 80.446 },
  Rambukkana: { lat: 7.3225, lng: 80.395 },
  Warakapola: { lat: 7.225, lng: 80.201 },
  'Kegalle Suburbs': { lat: 7.265, lng: 80.362 }
};

export const FALLBACK_LOCATIONS = {
  bakery: FALLBACK_BAKERY_LOCATION,
  zones: FALLBACK_DELIVERY_ZONES
};

export const EXTRA_DELIVERY_LANDMARKS = [
  { name: 'Nelundeniya', lat: 7.2267, lng: 80.2728 }
];

export function isCoordinate(location) {
  return location &&
    Number.isFinite(location.lat) && location.lat >= -90 && location.lat <= 90 &&
    Number.isFinite(location.lng) && location.lng >= -180 && location.lng <= 180;
}

export function toLeafletLatLng(location) {
  return [location.lat, location.lng];
}

export function distanceInKm(start, end) {
  const radians = degrees => degrees * Math.PI / 180;
  const latDelta = radians(end.lat - start.lat);
  const lngDelta = radians(end.lng - start.lng);
  const value = Math.sin(latDelta / 2) ** 2 +
    Math.cos(radians(start.lat)) * Math.cos(radians(end.lat)) *
    Math.sin(lngDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

export function nearestDeliveryZone(location, zones = FALLBACK_DELIVERY_ZONES) {
  if (!isCoordinate(location)) return 'Kegalle Town';

  return Object.entries(zones).reduce((nearest, [name, coordinates]) => {
    if (!isCoordinate(coordinates)) return nearest;
    const distance = distanceInKm(location, coordinates);
    return distance < nearest.distance ? { name, distance } : nearest;
  }, { name: 'Kegalle Town', distance: Infinity }).name;
}

export function deliveryAreaPresets(zones = FALLBACK_DELIVERY_ZONES) {
  const zonePresets = Object.entries(zones).map(([name, coordinates]) => ({
    name,
    area: name,
    lat: coordinates.lat,
    lng: coordinates.lng
  }));
  const additionalPresets = EXTRA_DELIVERY_LANDMARKS.map(landmark => ({
    ...landmark,
    area: landmark.name
  }));

  return [...zonePresets, ...additionalPresets];
}
