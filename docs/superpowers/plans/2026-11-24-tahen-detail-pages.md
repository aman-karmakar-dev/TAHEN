# TAHEN Destination & Property Detail Pages — Implementation Plan

> **Status: BLOCKED — plan only.** A concurrent mobile-layout task is actively
> modifying shared files (`src/components/layout/Header.jsx` at 14:48,
> `src/components/home/Hero.jsx` at 14:50) and running mobile-breakpoint tests
> (shell activity at 14:58). Detail routes require editing the shared
> `src/App.jsx`, so no implementation files have been touched.

**Goal:** Two reusable, data-driven detail templates (Destination, Property) with a
working dynamic route for each of the 6 destinations and 12 properties, using only
existing Supabase data and mapped images.

## 1. Discovered data structure (verified live)

**`destinations` — 6 rows**
| Field | Value / state |
|---|---|
| `id` | UUID (e.g. `10000000-0000-4000-8000-000000000001`) |
| `name` | e.g. `"Kyoto, Japan"`, `"Iceland"` — location lives inside `name` |
| `description` | one real editorial sentence per destination |
| `image_url` | `null` in every row (images come from `imageSources.js`) |
| `created_at`, `updated_at` | timestamps |

**`stays` — 12 rows**
| Field | Value / state |
|---|---|
| `id` | UUID (`20000000-0000-4000-8000-000000000…`) |
| `destination_id` | FK → `destinations.id`; exactly 2 stays per destination |
| `title` | e.g. `"The Kyoto Machiya"` |
| `description` | one real editorial sentence per stay |
| `price` | `null` in every row |
| `image_url` | `null` in every row |
| `created_at`, `updated_at` | timestamps |

**Columns that do NOT exist in the live database:** `country`, `slug`, `latitude`,
`longitude`, `amenities`, `specifications`, `gallery`, `highlights`, `travel_info`.
The migration `20261121000002_add_media_geo_slugs.sql` adds `slug`/coords but is
**not applied remotely** (verified by querying `*`).

**Images:** `src/lib/imageSources.js` maps all 6 destination IDs and 9 of 12 stay IDs
to existing WebP files in `public/images/`. Unmapped stay IDs: `…003`, `…004`, `…005`
(`…004` has a file on disk but no mapping). `getImageUrl()` returns `null` otherwise.

## 2. Existing routes (verified)

`src/App.jsx` currently registers only:
- `/` → `HomePage`
- `/destinations` → `DestinationsPage`
- `/stays` → `StaysPage`
- `*` → `NotFoundPage`

No detail routes exist. No listing card currently links to a detail page (both
`DestinationCard` and `StayCard` are non-interactive `<article>` elements).

## 3. Reusable assets already available

- `src/lib/queries.js` — `fetchDestinations()`, `fetchStays()`, `groupStaysByDestination()`
- `src/lib/imageSources.js` — `getImageUrl(id)` (read-only)
- `src/hooks/useRetryableData.js`, `useAsyncData.js`, `usePrefersReducedMotion.js`, `useDiscoveryMotion.js`
- `src/components/discovery/primitives.jsx` — `Icon` (Lucide), `ImageFrame`, `ScrollReveal`, `RollingNumber`, `SectionLabel`, `LoadingState`, `ErrorState`, `EmptyState`
- `src/components/discovery/InfiniteRail.jsx` — GSAP marquee
- Design tokens: moss/chalk/stone/lichen/clay/porcelain, Newsreader + Inter
- Dependencies: GSAP + ScrollTrigger, Motion, lucide-react, React Router 7

## 4. Proposed file changes (nothing done yet)

### Create — page templates
- `src/pages/DestinationDetailPage.jsx` — one template driven by `useParams()` id
- `src/pages/PropertyDetailPage.jsx` — one template driven by `useParams()` id

### Create — page-specific supporting components
- `src/components/detail/DetailHero.jsx` — cinematic image hero + identity
- `src/components/detail/DetailGallery.jsx` — renders only images that exist
- `src/components/detail/DetailSection.jsx` — shared editorial section shell
- `src/components/detail/RelatedStrip.jsx` — related stays / related destinations
- `src/components/detail/DetailStates.jsx` — loading, error, not-found states

### Modify (only after the mobile task finishes)
- `src/App.jsx` — add `destinations/:destinationId` and `stays/:stayId` routes
- `src/pages/DestinationsPage.jsx` — make destination cards link to detail route
- `src/pages/StaysPage.jsx` — make property cards link to detail route

### Do NOT touch
`src/index.css`, `Header.jsx`, `Footer.jsx`, `HomePage.jsx`, any `src/components/home/*`,
`package.json`, `queries.js`, `imageSources.js`, Supabase schema.

## 5. Route & data strategy

- Use the **real UUID as the route parameter** (no `slug` column exists; deriving
  slugs from `name` would be inconsistent for `"Iceland"` and risky to keep stable).
  Routes: `/destinations/:destinationId`, `/stays/:stayId`.
- On mount, fetch via the existing `fetchDestinations()` / `fetchStays()` using
  `useRetryableData`; find the record by `id`.
- Unknown or malformed id → render a dedicated not-found state with links back to
  the relevant listing page (no blank section, no crash).
- Reuse `groupStaysByDestination()` for a destination's 2 real stays and a
  property's 1 sibling stay.
- Derive location from `name` after the comma (e.g. `"Amalfi Coast" / "Italy"`);
  for `"Iceland"` use the whole name and omit the region line. No invented countries.

## 6. Section-by-section content policy (no fabricated data)

### Destination template
1. **Cinematic hero** — mapped image + name + derived region; GSAP reveal.
2. **Editorial overview** — the existing `description` only.
3. **Signature highlights / experiences** — no highlight field exists. Render only
   real derived facts (stay count in this destination) and the destination
   description. Omit invented highlight lists; leave a clear TODO for structured data.
4. **Relevant stays** — the 2 real stays from `groupStaysByDestination`, each linking
   to its property route.
5. **Practical travel information** — no fields exist; omit the section entirely.
6. **Nearby destinations** — no coordinates exist; show the other real destinations
   in the collection under an honest heading such as "Elsewhere in the collection"
   (do not claim geographic proximity).

### Property template
1. **Architectural hero** — the single mapped image; contained, rounded, no crop inflation.
2. **Image gallery** — only one image exists per property. Render a single-image
   editorial gallery; support multiple images later without inventing crops.
3. **Name, location, key specifications** — real `title`, destination name, and
   `price` only when non-null (all are currently null → omit).
4. **Editorial description** — existing `description` only.
5. **Amenities / accommodation details** — no fields exist; omit rather than invent.
6. **Location & nearby experiences** — destination name + its real description.
7. **Related properties & destination link** — the 1 sibling stay (real) and a link
   to the parent destination detail route.

## 7. Motion & accessibility

- GSAP/ScrollTrigger: hero image reveal, section rules, related-strip entrances.
- Motion: link/button hover and tap micro-interactions.
- No element controlled by both libraries.
- Reduced motion: static content, no marquee, final states immediately.
- Keyboard: all cards/links are real `<Link>` elements with visible focus; galleries
  use native scroll/tab behaviour; not-found state offers a primary link back.

## 8. Verification plan (to run after implementation)

1. `npm run lint` and `npm run build`.
2. Real browser (Chrome CDP) screenshots at 1440 / 768 / 375 for both templates.
3. Open all 6 destination routes and all 12 property routes; assert correct
   title, image load, no console errors, no horizontal overflow, no blank sections.
4. Unknown id → not-found state; verify back links work.
5. Related-property and destination links resolve to correct detail pages.
6. Filter and URL sync on `/stays` still work after link changes.
7. Reduced-motion emulation: no hidden content, no console warnings.
8. Keyboard tab-through and focus-visible checks.

## 9. Why implementation is paused

The mobile-layout task is still writing files (verified shell timestamps at
14:57–14:58) and owns shared layout files. Adding detail routes requires editing
shared `src/App.jsx`; listing-page link changes would also touch pages that task is
currently testing. Per the explicit instruction, implementation stops here until
that task is finished.
