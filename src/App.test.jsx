import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App.jsx';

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
