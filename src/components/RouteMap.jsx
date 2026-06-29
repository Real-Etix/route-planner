import { useEffect } from 'react';
import { Map, Marker, useMap } from '@vis.gl/react-google-maps';
import { useDrivingRoute } from '../hooks/useDrivingRoute.js';

// Hong Kong, used as the initial view before a route is calculated.
const DEFAULT_CENTER = { lat: 22.3193, lng: 114.1694 };
const DEFAULT_ZOOM = 11;

// Draws the route as a polyline. The library has no Polyline component, so we
// manage one google.maps.Polyline imperatively and keep it in sync with the
// given points (either the road-following path or the raw waypoints).
function RoutePolyline({ path }) {
  const map = useMap();

  useEffect(() => {
    if (!map || path.length < 2) return undefined;

    const polyline = new google.maps.Polyline({
      path,
      map,
      strokeColor: '#ff6b00',
      strokeOpacity: 0.9,
      strokeWeight: 4,
    });

    return () => polyline.setMap(null);
  }, [map, path]);

  return null;
}

// Keeps every waypoint in view by fitting the map to the route's bounds.
function FitToRoute({ path }) {
  const map = useMap();

  useEffect(() => {
    if (!map || path.length === 0) return;

    if (path.length === 1) {
      map.setCenter(path[0]);
      map.setZoom(14);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    path.forEach((point) => bounds.extend(point));
    map.fitBounds(bounds, 64);
  }, [map, path]);

  return null;
}

// Renders the interactive map with a numbered marker at each waypoint and the
// connecting route line. `path` is an ordered list of { lat, lng }.
//
// When the Directions API can produce a road-following route through the
// waypoints we draw that; otherwise we fall back to straight segments so the
// route is always visualised.
export default function RouteMap({ path }) {
  const roadPath = useDrivingRoute(path);
  const linePath = roadPath ?? path;

  return (
    <Map
      defaultCenter={DEFAULT_CENTER}
      defaultZoom={DEFAULT_ZOOM}
      gestureHandling="greedy"
      disableDefaultUI={false}
      className="h-full w-full"
    >
      {path.map((point, index) => (
        <Marker
          key={`${point.lat},${point.lng}-${index}`}
          position={point}
          label={{
            text: String(index + 1),
            color: '#ffffff',
            fontWeight: '600',
          }}
          title={
            index === 0
              ? 'Pickup'
              : index === path.length - 1
                ? 'Drop-off'
                : `Waypoint ${index + 1}`
          }
        />
      ))}
      <RoutePolyline path={linePath} />
      <FitToRoute path={linePath} />
    </Map>
  );
}
