import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';

// A stable mock of the Directions "routes" library. useMapsLibrary must return
// the same object across renders (as the real one does), otherwise the hook's
// effect would re-run on every render.
const { routeMock, fakeRoutesLib } = vi.hoisted(() => {
  const routeMock = vi.fn();
  return {
    routeMock,
    fakeRoutesLib: {
      DirectionsService: class {
        route(...args) {
          return routeMock(...args);
        }
      },
      TravelMode: { DRIVING: 'DRIVING' },
    },
  };
});

vi.mock('@vis.gl/react-google-maps', () => ({
  useMapsLibrary: () => fakeRoutesLib,
}));

import { useDrivingRoute } from './useDrivingRoute.js';

beforeEach(() => {
  routeMock.mockReset();
});

describe('useDrivingRoute', () => {
  it('returns null when there are fewer than two waypoints', () => {
    const { result } = renderHook(() => useDrivingRoute([{ lat: 1, lng: 1 }]));
    expect(result.current).toBeNull();
    expect(routeMock).not.toHaveBeenCalled();
  });

  it('requests a driving route and returns the road-following path', async () => {
    const overviewPath = [
      { lat: 1, lng: 1 },
      { lat: 1.2, lng: 1.3 },
      { lat: 2, lng: 2 },
    ];
    routeMock.mockResolvedValueOnce({ routes: [{ overview_path: overviewPath }] });

    const waypoints = [
      { lat: 1, lng: 1 },
      { lat: 1.5, lng: 1.5 },
      { lat: 2, lng: 2 },
    ];
    const { result } = renderHook(() => useDrivingRoute(waypoints));

    await waitFor(() => expect(result.current).toBe(overviewPath));

    const request = routeMock.mock.calls[0][0];
    expect(request.origin).toEqual(waypoints[0]);
    expect(request.destination).toEqual(waypoints[2]);
    expect(request.waypoints).toEqual([
      { location: waypoints[1], stopover: true },
    ]);
    expect(request.travelMode).toBe('DRIVING');
  });

  it('falls back to null when Directions cannot route the points', async () => {
    routeMock.mockRejectedValueOnce(new Error('ZERO_RESULTS'));

    const { result } = renderHook(() =>
      useDrivingRoute([
        { lat: 1, lng: 1 },
        { lat: 2, lng: 2 },
      ])
    );

    await waitFor(() => expect(routeMock).toHaveBeenCalled());
    expect(result.current).toBeNull();
  });
});
