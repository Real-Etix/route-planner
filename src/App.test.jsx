import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.jsx';

// Pin the config so these tests don't depend on whatever is in the local
// .env — in particular, assert the "no key" state with an empty key.
vi.mock('./config.js', () => ({
  GOOGLE_MAPS_API_KEY: '',
  API_BASE_URL: 'https://example.test',
  POLL_INTERVAL_MS: 1000,
  MAX_POLL_ATTEMPTS: 20,
}));

// Stub the maps library so the app tree renders in jsdom without trying to
// load Google Maps over the network.
vi.mock('@vis.gl/react-google-maps', () => ({
  APIProvider: ({ children }) => <div>{children}</div>,
  Map: () => <div data-testid="map" />,
  Marker: () => null,
  useMap: () => null,
  useMapsLibrary: () => null,
}));

describe('App', () => {
  it('renders the planner shell and the address form', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: /route planner/i })
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/pickup/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/drop-off/i)).toBeInTheDocument();
    expect(screen.getByTestId('map')).toBeInTheDocument();
  });

  it('warns when no Google Maps API key is configured', () => {
    // No VITE_GOOGLE_MAPS_API_KEY is set in the test environment.
    render(<App />);
    expect(screen.getByText(/no google maps api key/i)).toBeInTheDocument();
  });
});
