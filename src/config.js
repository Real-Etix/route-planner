// Centralised runtime configuration, read from Vite env variables.
// Keeping these in one place makes it easy to point the app at a locally
// running mock server or to swap the Maps key without touching feature code.

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'https://sg-mock-api.lalamove.com';

export const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

// How long to wait between polls while the backend reports "in progress",
// and how many times to poll before giving up. These bounds stop the app from
// hammering the API forever if a route never resolves.
export const POLL_INTERVAL_MS = 1000;
export const MAX_POLL_ATTEMPTS = 20;
