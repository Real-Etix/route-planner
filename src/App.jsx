import { useMemo } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import { GOOGLE_MAPS_API_KEY } from './config.js';
import { useRouteRequest } from './hooks/useRouteRequest.js';
import { toLatLng } from './utils/format.js';
import AddressForm from './components/AddressForm.jsx';
import RouteMap from './components/RouteMap.jsx';
import RouteSummary from './components/RouteSummary.jsx';
import StatusMessage from './components/StatusMessage.jsx';

export default function App() {
  const { status, route, error, submit } = useRouteRequest();

  // Normalise the API's [lat, lng] string pairs into the numeric points the
  // map needs, only when the route changes.
  const path = useMemo(
    () => (route?.path ?? []).map(toLatLng),
    [route]
  );

  return (
    <APIProvider apiKey={GOOGLE_MAPS_API_KEY} libraries={['places']}>
      <div className="flex h-full flex-col bg-slate-50 lg:flex-row">
        {/* Control panel */}
        <aside className="z-10 w-full shrink-0 space-y-5 bg-white p-5 shadow-md lg:w-96 lg:overflow-y-auto">
          <header>
            <h1 className="text-xl font-bold text-gray-900">Route Planner</h1>
            <p className="mt-1 text-sm text-gray-500">
              Enter a pickup and a drop-off address to see the route and its
              waypoints on the map.
            </p>
          </header>

          {!GOOGLE_MAPS_API_KEY && (
            <div className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
              No Google Maps API key found. Add{' '}
              <code className="font-mono">VITE_GOOGLE_MAPS_API_KEY</code> to a{' '}
              <code className="font-mono">.env</code> file to enable the map and
              autocomplete.
            </div>
          )}

          <AddressForm onSubmit={submit} isLoading={status === 'loading'} />

          <StatusMessage status={status} error={error} />

          {status === 'success' && route && (
            <RouteSummary
              totalDistance={route.total_distance}
              totalTime={route.total_time}
              stops={path.length}
            />
          )}
        </aside>

        {/* Map */}
        <main className="relative h-[60vh] flex-1 lg:h-auto">
          <RouteMap path={path} />
        </main>
      </div>
    </APIProvider>
  );
}
