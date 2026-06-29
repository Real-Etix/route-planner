import { useState } from 'react';
import AddressAutocompleteInput from './AddressAutocompleteInput.jsx';

// Collects the pickup and drop-off addresses. The parent owns the request
// lifecycle; this component only validates that both fields are filled and
// hands the trimmed values up via onSubmit.
export default function AddressForm({ onSubmit, isLoading }) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');

  const canSubmit = origin.trim() && destination.trim() && !isLoading;

  function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit) return;
    onSubmit(origin.trim(), destination.trim());
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <AddressAutocompleteInput
        id="origin"
        label="Pickup"
        value={origin}
        onChange={setOrigin}
        placeholder="e.g. Innocentre, Hong Kong"
      />
      <AddressAutocompleteInput
        id="destination"
        label="Drop-off"
        value={destination}
        onChange={setDestination}
        placeholder="e.g. Hong Kong International Airport"
      />
      <button
        type="submit"
        disabled={!canSubmit}
        className="w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isLoading ? 'Finding route…' : 'Find route'}
      </button>
    </form>
  );
}
