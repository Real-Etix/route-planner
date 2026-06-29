import { useEffect, useRef } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';

// A text input enhanced with Google Places autocomplete.
//
// Autocomplete is a progressive enhancement: if the Places library is
// unavailable (e.g. no API key), the field still works as a plain text input,
// so the core flow never depends on it.
export default function AddressAutocompleteInput({
  id,
  label,
  value,
  onChange,
  placeholder,
}) {
  const places = useMapsLibrary('places');
  const inputRef = useRef(null);
  const onChangeRef = useRef(onChange);

  // Keep the latest onChange without re-running the attach effect, which must
  // run only once per Places-library load.
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    if (!places || !inputRef.current) return undefined;

    const autocomplete = new places.Autocomplete(inputRef.current, {
      fields: ['formatted_address', 'name'],
    });

    const listener = autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      const address = place.formatted_address || place.name;
      if (address) onChangeRef.current(address);
    });

    return () => listener.remove();
  }, [places]);

  return (
    <label htmlFor={id} className="block">
      <span className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </span>
      <input
        id={id}
        ref={inputRef}
        type="text"
        value={value}
        placeholder={placeholder}
        autoComplete="off"
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/30"
      />
    </label>
  );
}
