// Local demo account for reviewing the admin workspace. This is not a production auth system.
export const initialData = {
  users: [
    {
      id: 'admin-demo',
      name: 'DROP Admin',
      email: 'admin@drop.local',
      password: 'DropAdmin2026!',
      role: 'admin',
      phone: '',
      address: '',
      active: true,
    },
  ],
  tanks: [],
  suppliers: [],
  requests: [],
  complaints: [],
};

export function prioritizeRequests(requests, tanks) {
  const percent = (request) => {
    const tank = tanks.find((item) => item.id === request.tankId);
    if (
      !tank ||
      tank.capacity == null ||
      tank.level == null ||
      !Number.isFinite(Number(tank.capacity)) ||
      Number(tank.capacity) <= 0 ||
      !Number.isFinite(Number(tank.level))
    )
      return 101;
    return Math.max(0, Math.min(100, (Number(tank.level) / Number(tank.capacity)) * 100));
  };
  const urgency = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
  const time = (value) => {
    const parsed = Date.parse(value);
    return Number.isFinite(parsed) ? parsed : Number.MAX_SAFE_INTEGER;
  };
  return [...requests].sort(
    (a, b) =>
      percent(a) - percent(b) ||
      urgency(b.urgency) - urgency(a.urgency) ||
      time(a.createdAt) - time(b.createdAt),
  );
}

export function isInCurrentMonth(value, now = new Date()) {
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) &&
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

export function setRequestStatus(request, status, timestamp = new Date().toISOString()) {
  return {
    ...request,
    status,
    deliveredAt:
      status === 'Delivered'
        ? (request.status === 'Delivered' ? request.deliveredAt || timestamp : timestamp)
        : null,
  };
}

export function distanceInMiles(from, to) {
  const coordinates = [from?.latitude, from?.longitude, to?.latitude, to?.longitude];
  if (coordinates.some((value) => value == null || value === '')) return null;
  const [latitude, longitude, targetLatitude, targetLongitude] = coordinates.map(Number);
  if (
    ![latitude, longitude, targetLatitude, targetLongitude].every(Number.isFinite) ||
    Math.abs(latitude) > 90 ||
    Math.abs(targetLatitude) > 90 ||
    Math.abs(longitude) > 180 ||
    Math.abs(targetLongitude) > 180
  )
    return null;

  const radians = (degrees) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(targetLatitude - latitude);
  const longitudeDelta = radians(targetLongitude - longitude);
  const arc = Math.min(
    1,
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(latitude)) *
      Math.cos(radians(targetLatitude)) *
      Math.sin(longitudeDelta / 2) ** 2,
  );
  return 3958.8 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
}

export function matchSuppliers(suppliers, gallons, location) {
  const amount = Number(gallons);
  if (!Number.isFinite(amount) || amount <= 0) return [];
  const rankValue = (value) =>
    value == null || value === '' || !Number.isFinite(Number(value)) ? Infinity : Number(value);
  return suppliers
    .filter(
      (supplier) =>
        supplier.available &&
        Number.isFinite(Number(supplier.capacity)) &&
        Number(supplier.capacity) >= amount,
    )
    .map((supplier) => ({
      ...supplier,
      distanceMiles: distanceInMiles(location, supplier),
    }))
    .sort(
      (a, b) =>
        (a.distanceMiles ?? Infinity) - (b.distanceMiles ?? Infinity) ||
        rankValue(a.price) - rankValue(b.price),
    );
}
