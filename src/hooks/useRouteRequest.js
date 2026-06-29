import { useCallback, useEffect, useRef, useState } from 'react';
import { requestRoute } from '../api/routeService.js';

// Drives a single route request as a small state machine:
//   idle -> loading -> (success | error)
// It owns the async lifecycle so components stay declarative, and it cancels
// any in-flight request when a new one starts or when the component unmounts.
export function useRouteRequest() {
  const [status, setStatus] = useState('idle');
  const [route, setRoute] = useState(null);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const cancelPending = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const submit = useCallback(
    async (origin, destination) => {
      cancelPending();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus('loading');
      setRoute(null);
      setError(null);

      try {
        const result = await requestRoute(origin, destination, {
          signal: controller.signal,
        });
        setRoute(result);
        setStatus('success');
      } catch (err) {
        // A cancelled request is not a user-facing error; just leave the
        // previous state alone.
        if (err.name === 'AbortError') return;
        setError(err.message || 'Something went wrong.');
        setStatus('error');
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
      }
    },
    [cancelPending]
  );

  const reset = useCallback(() => {
    cancelPending();
    setStatus('idle');
    setRoute(null);
    setError(null);
  }, [cancelPending]);

  // Abort an in-flight request if the component using the hook unmounts.
  useEffect(() => cancelPending, [cancelPending]);

  return { status, route, error, submit, reset };
}
