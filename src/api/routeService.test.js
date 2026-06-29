import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  submitRoute,
  fetchRoute,
  requestRoute,
  RouteError,
} from './routeService.js';

// Make polling instant so the retry loop doesn't wait on real timers.
vi.mock('../utils/delay.js', () => ({ delay: () => Promise.resolve() }));

// Build a minimal Response-like object for the fetch mock.
function jsonResponse(body, { ok = true, status = 200 } = {}) {
  return { ok, status, json: () => Promise.resolve(body) };
}

beforeEach(() => {
  global.fetch = vi.fn();
});

describe('submitRoute', () => {
  it('returns the token from a successful POST', async () => {
    global.fetch.mockResolvedValueOnce(jsonResponse({ token: 'abc-123' }));

    const token = await submitRoute('A', 'B');

    expect(token).toBe('abc-123');
    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toMatch(/\/route$/);
    expect(options.method).toBe('POST');
    expect(JSON.parse(options.body)).toEqual({ origin: 'A', destination: 'B' });
  });

  it('throws on a non-OK response', async () => {
    global.fetch.mockResolvedValueOnce(jsonResponse('error', { ok: false, status: 500 }));
    await expect(submitRoute('A', 'B')).rejects.toBeInstanceOf(RouteError);
  });

  it('throws when no token is returned', async () => {
    global.fetch.mockResolvedValueOnce(jsonResponse({}));
    await expect(submitRoute('A', 'B')).rejects.toThrow(/token/i);
  });
});

describe('fetchRoute', () => {
  it('returns the parsed body for the token', async () => {
    global.fetch.mockResolvedValueOnce(jsonResponse({ status: 'in progress' }));
    await expect(fetchRoute('tok')).resolves.toEqual({ status: 'in progress' });
  });

  it('throws on a non-OK response', async () => {
    global.fetch.mockResolvedValueOnce(jsonResponse('error', { ok: false, status: 500 }));
    await expect(fetchRoute('tok')).rejects.toBeInstanceOf(RouteError);
  });
});

describe('requestRoute', () => {
  const successBody = {
    status: 'success',
    path: [['22.37', '114.10']],
    total_distance: 20000,
    total_time: 1800,
  };

  it('returns the route when the first poll already succeeds', async () => {
    global.fetch
      .mockResolvedValueOnce(jsonResponse({ token: 'tok' }))
      .mockResolvedValueOnce(jsonResponse(successBody));

    await expect(requestRoute('A', 'B')).resolves.toEqual(successBody);
  });

  it('retries while the backend reports "in progress"', async () => {
    global.fetch
      .mockResolvedValueOnce(jsonResponse({ token: 'tok' }))
      .mockResolvedValueOnce(jsonResponse({ status: 'in progress' }))
      .mockResolvedValueOnce(jsonResponse({ status: 'in progress' }))
      .mockResolvedValueOnce(jsonResponse(successBody));

    await expect(requestRoute('A', 'B')).resolves.toEqual(successBody);
    expect(global.fetch).toHaveBeenCalledTimes(4);
  });

  it('throws with the API message on a "failure" status', async () => {
    global.fetch
      .mockResolvedValueOnce(jsonResponse({ token: 'tok' }))
      .mockResolvedValueOnce(
        jsonResponse({ status: 'failure', error: 'Location not accessible by car' })
      );

    await expect(requestRoute('A', 'B')).rejects.toThrow(
      'Location not accessible by car'
    );
  });

  it('stops immediately and does not retry when a poll errors', async () => {
    global.fetch
      .mockResolvedValueOnce(jsonResponse({ token: 'tok' }))
      .mockResolvedValueOnce(jsonResponse('error', { ok: false, status: 500 }));

    await expect(requestRoute('A', 'B')).rejects.toBeInstanceOf(RouteError);
    // One POST + one failed GET, then it halts.
    expect(global.fetch).toHaveBeenCalledTimes(2);
  });

  it('gives up after the maximum number of polls', async () => {
    global.fetch.mockResolvedValue(jsonResponse({ status: 'in progress' }));
    // First call is the POST token; reset it to a token response.
    global.fetch.mockResolvedValueOnce(jsonResponse({ token: 'tok' }));

    await expect(requestRoute('A', 'B')).rejects.toThrow(/timed out/i);
  });
});
