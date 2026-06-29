import { formatDistance, formatDuration } from '../utils/format.js';

// Compact read-out of the route totals returned by the API.
export default function RouteSummary({ totalDistance, totalTime, stops }) {
  return (
    <dl className="grid grid-cols-3 gap-3 text-center">
      <div className="rounded-lg bg-gray-50 py-3">
        <dt className="text-xs uppercase tracking-wide text-gray-500">Distance</dt>
        <dd className="mt-1 text-base font-semibold text-gray-900">
          {formatDistance(totalDistance)}
        </dd>
      </div>
      <div className="rounded-lg bg-gray-50 py-3">
        <dt className="text-xs uppercase tracking-wide text-gray-500">Time</dt>
        <dd className="mt-1 text-base font-semibold text-gray-900">
          {formatDuration(totalTime)}
        </dd>
      </div>
      <div className="rounded-lg bg-gray-50 py-3">
        <dt className="text-xs uppercase tracking-wide text-gray-500">Stops</dt>
        <dd className="mt-1 text-base font-semibold text-gray-900">{stops}</dd>
      </div>
    </dl>
  );
}
