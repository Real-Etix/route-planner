import { useEffect, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';

// Turns the ordered waypoints from the Mock API into a real driving route by
// asking the Google Directions API for the road-following path between them.
//
// Returns the snapped path (an array of google.maps.LatLng) on success, or
// null when a route can't be produced — e.g. the Directions library isn't
// loaded yet, there are fewer than two points, or the points aren't reachable
// by car. Callers fall back to drawing the raw waypoints in that case.
export function useDrivingRoute(waypoints) {
  const routesLib = useMapsLibrary('routes');
  const [roadPath, setRoadPath] = useState(null);

  useEffect(() => {
    if (!routesLib || waypoints.length < 2) {
      setRoadPath(null);
      return undefined;
    }

    let cancelled = false;
    const service = new routesLib.DirectionsService();

    service
      .route({
        origin: waypoints[0],
        destination: waypoints[waypoints.length - 1],
        waypoints: waypoints
          .slice(1, -1)
          .map((location) => ({ location, stopover: true })),
        travelMode: routesLib.TravelMode.DRIVING,
      })
      .then((result) => {
        if (!cancelled) setRoadPath(result.routes[0].overview_path);
      })
      .catch((error) => {
        // Directions can fail because the points aren't reachable by road, or
        // because the key isn't authorised for the Directions API, or quota.
        // Log the reason and fall back to drawing the straight waypoints.
        if (!cancelled) {
          console.warn('Directions request failed; drawing straight line instead:', error);
          setRoadPath(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, waypoints]);

  return roadPath;
}
