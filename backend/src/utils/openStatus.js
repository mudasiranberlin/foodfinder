/**
 * Determine open/closed/opens-soon from businessHours and current time.
 * businessHours: [{ day: 'mon'|'tue'|..., open: 'HH:mm', close: 'HH:mm', closed: bool }]
 */
const DAY_MAP = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

function parseTime(t) {
  const [h, m] = (t || '00:00').split(':').map(Number);
  return h * 60 + (m || 0);
}

export function getOpenStatus(businessHours, now = new Date()) {
  if (!Array.isArray(businessHours) || businessHours.length === 0) {
    return { status: 'unknown', label: 'Hours unknown' };
  }
  const dayKey = DAY_MAP[now.getDay()];
  const today = businessHours.find((h) => h.day === dayKey);
  if (!today || today.closed) {
    return { status: 'closed', label: 'Closed' };
  }
  const mins = now.getHours() * 60 + now.getMinutes();
  const openM = parseTime(today.open);
  const closeM = parseTime(today.close);
  // handle overnight (close < open)
  let isOpen;
  if (closeM > openM) {
    isOpen = mins >= openM && mins < closeM;
  } else {
    isOpen = mins >= openM || mins < closeM;
  }
  if (isOpen) {
    // opens soon? if within 30 min of close
    if (closeM > openM && closeM - mins <= 30 && closeM - mins > 0) {
      return { status: 'open', label: 'Closes soon' };
    }
    return { status: 'open', label: 'Open now' };
  }
  // opens soon if within 30 min of open
  if (openM > mins && openM - mins <= 30) {
    return { status: 'opens_soon', label: 'Opens soon' };
  }
  return { status: 'closed', label: 'Closed' };
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  if (![lat1, lon1, lat2, lon2].every(Number.isFinite)) return null;
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
