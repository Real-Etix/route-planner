import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useRouteRequest } from './useRouteRequest.js';
import { requestRoute, RouteError } from '../api/routeService.js';

vi.mock('../api/routeService.js', async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, requestRoute: vi.fn() };
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useRouteRequest', () => {
  it('starts in the idle state', () => {
    const { result } = renderHook(() => useRouteRequest());
    expect(result.current.status).toBe('idle');
    expect(result.current.route).toBeNull();
  });

  it('moves to success and stores the route on resolve', async () => {
    const route = { status: 'success', path: [['1', '2']] };
    requestRoute.mockResolvedValueOnce(route);

    const { result } = renderHook(() => useRouteRequest());
    act(() => {
      result.current.submit('A', 'B');
    });

    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.route).toEqual(route);
  });

  it('moves to error and exposes the message on reject', async () => {
    requestRoute.mockRejectedValueOnce(new RouteError('No route'));

    const { result } = renderHook(() => useRouteRequest());
    act(() => {
      result.current.submit('A', 'B');
    });

    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error).toBe('No route');
  });

  it('reset returns the hook to idle', async () => {
    requestRoute.mockResolvedValueOnce({ status: 'success', path: [] });
    const { result } = renderHook(() => useRouteRequest());

    act(() => {
      result.current.submit('A', 'B');
    });
    await waitFor(() => expect(result.current.status).toBe('success'));

    act(() => {
      result.current.reset();
    });
    expect(result.current.status).toBe('idle');
    expect(result.current.route).toBeNull();
  });
});
