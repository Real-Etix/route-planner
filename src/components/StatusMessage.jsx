// Small inline banner for the loading and error states of a route request.
export default function StatusMessage({ status, error }) {
  if (status === 'loading') {
    return (
      <div
        role="status"
        className="flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-700"
      >
        <span className="h-2 w-2 animate-pulse rounded-full bg-blue-500" />
        Calculating the best route…
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
      >
        {error}
      </div>
    );
  }

  return null;
}
