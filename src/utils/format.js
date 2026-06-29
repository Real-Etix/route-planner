// Presentation helpers for the values the API returns.

// The API reports distance in metres. Show metres under 1 km, otherwise
// kilometres with one decimal place.
export function formatDistance(metres) {
  if (typeof metres !== 'number' || Number.isNaN(metres)) return '—';
  if (metres < 1000) return `${Math.round(metres)} m`;
  return `${(metres / 1000).toFixed(1)} km`;
}

// The API reports time in seconds. Show it as e.g. "30 min" or "1 h 5 min".
export function formatDuration(seconds) {
  if (typeof seconds !== 'number' || Number.isNaN(seconds)) return '—';
  const totalMinutes = Math.round(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} h`;
  return `${hours} h ${minutes} min`;
}

// The API returns coordinates as [lat, lng] string pairs. Google Maps expects
// numeric { lat, lng } objects, so normalise once at the boundary.
export function toLatLng([lat, lng]) {
  return { lat: Number(lat), lng: Number(lng) };
}
