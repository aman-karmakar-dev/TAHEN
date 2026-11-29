# TAHEN

A Mediterranean travel journal and stay planner.

**Live site:** [tahen.vercel.app](https://tahen.vercel.app)

![TAHEN home](docs/screenshots/01-home.png)

## Overview

TAHEN is an editorial travel concept built as a React single-page application. It presents a curated index of destinations and stays, a booking review flow and a personal trip planner. Destination and stay content is read from Supabase; bookings, saved places and trips are kept locally in the browser.

## Features

- Editorial homepage with the "Collection 01" feature (`src/pages/HomePage.jsx`)
- Destinations index and detail pages — `/destinations`, `/destinations/:destinationId`
- Stays index and property detail pages — `/stays`, `/stays/:stayId`
- Booking review and confirmation flow with a date picker — `/booking/review`, `/booking/confirmation/:reference`
- Trip planner and trip detail pages — `/plan`, `/plan/:tripId`
- "My trips" page for local bookings, trips and saved places — `/my-trips`
- Destination and stay records fetched from Supabase (`src/lib/queries.js`)
- Responsive layouts, visible focus styles and reduced-motion rules (`src/index.css`)

### Destinations

![Destinations index](docs/screenshots/02-destinations.png)

### Stays

![Stays index](docs/screenshots/03-stays.png)

### Stay detail

![Alpine Timber Lodge detail](docs/screenshots/04-stay-detail.png)

## Technology stack

React 19 · Vite 8 · React Router 7 · Tailwind CSS 4 · Supabase JS · GSAP · Motion · Radix UI (dialog and popover) · react-day-picker · date-fns · lucide-react · Fontsource (Newsreader Variable, Inter Variable) · sharp (image pipeline) · ESLint.

## Design system

A muted, editorial palette with a serif display face and a neutral sans for UI text. Tokens are defined in `src/index.css` under `@theme`:

| Token | Value |
| --- | --- |
| Moss (primary dark / text) | `#20251f` |
| Porcelain (page background) | `#f5f3ed` |
| Chalk | `#eae8e0` |
| Stone (borders) | `#c9c8bb` |
| Lichen | `#777f6c` |
| Clay (accent) | `#a17c62` |
| Lichen deep / Clay deep (small text) | `#4a5144` / `#7a4a32` |
| Clay on dark | `#c49a7d` |
| Display font | Newsreader Variable |
| UI font | Inter Variable |

Spacing, tracking and radius tokens are also declared in the same `@theme` block.

## Getting started

Requires Node.js, npm and a Supabase project containing the `destinations` and `stays` tables. The SQL migrations are in `supabase/migrations/`.

Create a `.env` file in the repository root (it is gitignored — never commit it):

```dotenv
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

Both variables are read by `createClient` in `src/lib/supabase.js`, so they must be present for development and builds. No `.env.example` is tracked in this repository.

```bash
npm install
npm run dev
```

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run ESLint across the project |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

## Data and backend architecture

- `src/lib/supabase.js` creates the Supabase client from the two `VITE_` variables above.
- `src/lib/queries.js` reads `destinations` and `stays` (ordered by name and title) and attaches local image URLs from `src/lib/imageSources.js`.
- `supabase/migrations/` defines the schema — `profiles`, `destinations`, `stays`, `trips`, `trip_destinations`, `bookings` and `wishlists` — with row-level security policies. These files are the source of truth for the table shape.
- Destination and stay imagery lives in `public/images/` as WebP files with attribution metadata alongside it. `scripts/image-pipeline.mjs` is the image preparation script.
- No Supabase authentication calls or payment-provider integration were found in `src/`. Bookings, trips and saved items are local demo state in `src/lib/demoStore.js` (key `tahen.demo.v1`); the booking draft uses `sessionStorage` (`tahen.booking.draft.v1`).
- Illustrative nightly rates and quote calculations are in `src/lib/demoPricing.js`. Quotes carry `isDemo: true` and are never read from or written to Supabase.

## Project structure

```text
src/
  App.jsx                  route table
  index.css                design tokens, component classes and calendar styles
  components/              layout, cards, booking and trip UI
  hooks/                   shared UI hooks
  lib/                     Supabase client, queries, demo store and pricing
  pages/                   Home, Destinations, Stays, detail, booking,
                           trips and planner pages
supabase/migrations/       SQL schema and row-level security policies
scripts/image-pipeline.mjs image preparation script
public/images/             destination and stay photography
docs/screenshots/          curated interface screenshots used above
```

## Demo limitations

- Bookings and confirmation references are generated locally and are not real reservations. No payment is collected.
- Rates, fees and taxes shown in the booking flow are illustrative demo values (`src/lib/demoPricing.js`), not live prices.
- Trips and saved places are stored only in the current browser's `localStorage`.
- Destination and stay listings require the configured Supabase project; without the environment variables the Supabase client cannot be initialised.
