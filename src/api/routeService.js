import { API_BASE_URL, POLL_INTERVAL_MS, MAX_POLL_ATTEMPTS } from '../config.js';
import { delay } from '../utils/delay.js';

// Thrown for any problem the user should see (HTTP errors, backend "failure",
// giving up after too many polls). Keeping a single error type makes the UI
// layer simple: anything that rejects carries a human-readable message.
export class RouteError extends Error {
  constructor(message) {
    super(message);
    this.name = 'RouteError';
  }
}

// POST /route — submit the pickup/drop-off pair and get back a token used to
// poll for the result.
export async function submitRoute(origin, destination, signal) {
  const response = await fetch(`${API_BASE_URL}/route`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ origin, destination }),
    signal,
  });

  if (!response.ok) {
    throw new RouteError(`Could not start the route request (${response.status}).`);
  }

  const { token } = await response.json();
  if (!token) {
    throw new RouteError('The server did not return a token.');
  }
  return token;
}

// GET /route/:token — fetch the current state of a submitted route once.
export async function fetchRoute(token, signal) {
  const response = await fetch(`${API_BASE_URL}/route/${token}`, { signal });

  if (!response.ok) {
    throw new RouteError(`Could not fetch the route (${response.status}).`);
  }

  return response.json();
}

// Orchestrates the full flow: submit, then poll until the backend reports
// "success" or "failure". While it reports "in progress" we wait and retry,
// up to MAX_POLL_ATTEMPTS. Any network/HTTP error stops the process
// immediately (the request is not retried), as required by the brief.
export async function requestRoute(origin, destination, { signal } = {}) {
  const token = await submitRoute(origin, destination, signal);

  for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt += 1) {
    const result = await fetchRoute(token, signal);

    if (result.status === 'success') {
      return result;
    }

    if (result.status === 'failure') {
      throw new RouteError(result.error || 'The route could not be calculated.');
    }

    // status === 'in progress' (or anything unexpected): wait and try again.
    await delay(POLL_INTERVAL_MS, signal);
  }

  throw new RouteError('Timed out waiting for the route to be calculated.');
}
