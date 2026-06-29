# Route Planner

A small web app that takes a pickup and a drop-off address, submits them to a
routing backend, and draws the resulting route and its waypoints on a Google
Map.

The backend is asynchronous: a `POST` returns a token, and the route is then
polled with that token until it is ready. The app retries while the route is
still being calculated and stops as soon as it either succeeds or fails.

## Features

- Pickup / drop-off address form with **Google Places autocomplete**.
- Submit to the routing API, **poll with retry** while the status is
  `in progress`, and surface a clear message on failure.
- Map with a **numbered marker per waypoint** (1, 2, 3 …) in order, plus a
  **driving route** drawn through the waypoints with the Directions API (it
  falls back to a straight polyline if a road route can't be calculated).
- Route **distance, time and stop count** summary.
- **Responsive** layout (side panel on desktop, stacked on mobile).
- Unit tests for the API/polling logic, the request hook, the formatters and
  the form.

## Tech stack

React 18 (Vite) · `@vis.gl/react-google-maps` · Tailwind CSS · Vitest +
React Testing Library.

## Getting started

### Prerequisites

- Node.js 18+ and npm.
- A Google Maps API key with **Maps JavaScript API**, **Places API** and
  **Directions API** enabled. Create one in the
  [Google Cloud Console](https://console.cloud.google.com/google/maps-apis).

### Setup

```bash
npm install
cp .env.example .env
# then open .env and paste your Google Maps key
```

`.env`:

```
VITE_GOOGLE_MAPS_API_KEY=your_key_here
# Optional – defaults to the hosted mock API
VITE_API_BASE_URL=https://sg-mock-api.lalamove.com
```

### Run in development

```bash
npm run dev
```

Open the printed URL (default http://localhost:5173).

> Without an API key the app still runs and the form still works, but the map
> and autocomplete are disabled — an in-app notice explains this.

### Run the tests

```bash
npm test          # single run
npm run test:watch
```

## Production build

```bash
npm run build     # outputs static assets to ./dist
npm run preview   # serve the built app locally to verify
```

The `dist/` folder is a static bundle that can be served by any static host.

### Deploying to Vercel

The repo includes a `vercel.json` preset.

1. Push the repo to GitHub and import it in Vercel (or run `vercel` with the
   CLI).
2. Add the environment variable `VITE_GOOGLE_MAPS_API_KEY` in the Vercel
   project settings.
3. Deploy. Vercel runs `npm run build` and serves `dist/`.

## How it talks to the API

| Step | Request | Outcome |
| ---- | ------- | ------- |
| Submit | `POST /route` with `{ origin, destination }` | returns `{ token }` |
| Poll | `GET /route/:token` | `in progress` → retry · `failure` → stop & show error · `success` → render route |

Polling cadence and the retry ceiling live in [`src/config.js`](src/config.js)
(`POLL_INTERVAL_MS`, `MAX_POLL_ATTEMPTS`).

## Project structure

```
src/
  api/routeService.js     POST + polling/retry, single RouteError type
  hooks/
    useRouteRequest.js      idle → loading → success | error state machine
    useDrivingRoute.js      Directions API road route through the waypoints
  components/
    AddressForm.jsx          pickup/drop-off form + validation
    AddressAutocompleteInput.jsx  input with Places autocomplete (progressive)
    RouteMap.jsx             map, numbered markers, driving route, fit-bounds
    RouteSummary.jsx         distance / time / stops
    StatusMessage.jsx        loading and error banners
  utils/
    delay.js                cancellable sleep for the poll loop
    format.js               distance / duration / coordinate formatting
  config.js                 env-driven configuration
  App.jsx                   composition
```

## Browser support

Tested against the current releases of Chrome, Firefox and Safari.
