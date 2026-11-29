# TAHEN — Premium Mobile Redesign, Demo Booking & Trip Planner

**Status:** design for approval — no implementation yet
**Approach selected:** A — local demo store + curated accessible libraries (approved 2026-11-27)

## 1. Intent and why

TAHEN already has a working editorial site: a homepage, destination and stay indexes, detail pages, GSAP/Motion animations, and live Supabase content. The goal is to elevate it into a premium, art-directed travel experience and add a **fully functional demo** booking and trip-planning system — without replacing what works or presenting invented prices as real hotel rates.

Success looks like: a distinctive mobile hero with the whole headline visible, a booking flow that feels curated rather than like a checkout form, a personal trip archive, an editable trip planner with day-by-day itinerary, and verified responsive/functional quality at 320–1440px.

## 2. Goals, non-goals, anti-goals

**Goals**

- Re-art-direct the mobile homepage from the reference: chalk header, moss ground, Amalfi hero, overlapping inset image, floating editorial card, and the complete “The long way around.” headline.
- Add a demo booking flow integrated into property detail pages, plus dedicated review and confirmation screens.
- Add `/my-trips` and `/plan` / `/plan/:tripId` with itinerary editing and local persistence.
- Use the existing brand tokens, typography, imagery, real Supabase records and animation system.
- Make every new interaction accessible, responsive, and clearly labelled as demo where applicable.

**Non-goals**

- Real payments, real availability, real confirmations, real prices, or hotel integrations.
- Authentication, database schema changes, or Supabase writes of any kind.
- A geographic map: the live schema has no `latitude`/`longitude` values, so no coordinates exist to plot honestly.
- Rewriting existing desktop pages or the existing component architecture.

**Anti-goals**

- Generic card grids, default library appearance, rounded-everything SaaS UI, decorative buttons that do nothing.
- Presenting demo prices or demo availability as real data.
- Fake map routes or invented destination coordinates.

## 3. Constraints and audit facts

- Stack: React 19, Vite 8, Tailwind CSS 4, GSAP 3, Motion 14, Lucide, React Router 7, Supabase JS 2. No test runner or browser tooling in the repo; Chrome and Edge are installed on this machine.
- Design tokens live in `src/index.css` (`@theme`): moss `#20251F`, chalk `#EAE8E0`, stone `#C9C8BB`, lichen `#777F6C`, clay `#A17C62`, porcelain `#F5F3ED`, lichen-deep `#4A5144`, clay-deep `#7A4A32`; Newsreader display / Inter sans. Preserve wordmark, tokens, fonts.
- Supabase is **read-only**: 6 destinations, 12 stays. Every `price` and `image_url` is `null`. Images are resolved by the static ID map in `src/lib/imageSources.js`; Kyoto, Swiss Alps and Marrakech have no image and render the existing typographic placeholder.
- Migration 2 columns (`slug`, `latitude`, `longitude`, `stays.image_url`) are **not** in the live schema. Treat the database as fixed for this work.
- `body { min-width: 320px }` already exists; 320px is the floor.
- Reduced motion is already respected through `usePrefersReducedMotion` and CSS; new work must follow it.
- Known unrelated issue, **out of scope**: `supabase/migrations/20261121000001_initial_schema.sql` is wrapped in Markdown fences (lines 1 and 311), which would break raw SQL application. Do not touch it during this work.

## 4. Approaches considered

| Approach | Decision |
| --- | --- |
| **A. Local demo store + curated libraries** — Supabase read-only; versioned `localStorage` store of ID/date references only; Radix Dialog/Popover, React Day Picker + date-fns, all restyled; Puppeteer Core (dev) for screenshot QA. | **Chosen.** Honest demo/real separation, accessible primitives, full art direction, no schema/auth work. Tradeoff: demo data is per-browser. |
| **B. Supabase-backed demo tables** | Rejected: requires auth UI and migrations, far larger surface, conflicts with the brief's preference for local persistence. |
| **C. Zero new runtime dependencies** (hand-rolled dialogs/calendar/popovers) | Rejected: accessibility and keyboard behaviour become custom code, and it works against the request for library-quality interactive components. |

The reference image was described in the brief but is not available in the implementer's context. The composition below follows that description; the headline improvement is explicit and non-negotiable.

## 5. Page and route structure

Existing routes stay unchanged: `/`, `/destinations`, `/destinations/:destinationId`, `/stays`, `/stays/:stayId`, `*`.

New routes, all inside the existing `Layout` (`App.jsx`):

| Route | Purpose |
| --- | --- |
| `/booking/review` | Review and edit the draft booking, then confirm. |
| `/booking/confirmation/:reference` | Demo confirmation receipt, looked up by reference. |
| `/my-trips` | Editorial archive: upcoming/past trips, demo bookings, saved places. |
| `/plan` | Multi-step trip creation. |
| `/plan/:tripId` | Trip overview, selected stays, budget estimate, itinerary by day. |

Navigation: add “Plan a trip” and “My trips” to `Header.jsx` desktop nav and animated mobile drawer, and to `Footer.jsx` navigation group. Keep the wordmark and existing link styling.

## 6. Mobile homepage composition

### 6.1 Reference-driven structure

Chalk/cream header with TAHEN wordmark left and elegant hamburger right; dark moss hero ground; editorial metadata row; Amalfi hero image with a smaller overlapping inset image; floating editorial card; supporting copy; two CTAs (“Discover destinations”, “Browse stays”).

### 6.2 The headline fix (primary improvement)

- Render “The long” / “way around.” as two deliberate `<span>` lines in **normal flow** with intentional line breaks, fluid `clamp()` sizing, and controlled leading. No arbitrary absolute positioning and no `overflow: hidden` ancestor on the headline at mobile widths.
- Compose the hero on a small CSS grid with explicit rows: metadata → headline → image plate → editorial card → copy/CTAs. Use controlled negative margins/overlap only for the inset image and the card, never for the headline.
- Keep the headline fully inside the viewport and clear of the floating card at 320/375/390/430px; verify geometrically in QA (bounding rect inside viewport, no clipping by an ancestor).
- Reuse the existing `data-hero-*` GSAP hooks and `usePrefersReducedMotion`; adjust the timeline only where the mobile DOM order changes. Keep motion restrained (reveal of rule, plate, inset, lines, card, copy).
- Desktop (`lg+`) keeps the existing absolute, layered composition. Use `lg:` overrides so desktop does not visibly regress; only apply the headline fix where clipping actually occurs.

### 6.3 Image handling

Reuse `/images/destinations/amalfi-coast-italy.webp` for the plate (3840×2551 source, no upscaling) and the same image with a different crop for the inset — matching the current art direction. Inset stays a deliberate editorial detail (border, small offset, shadow), not a floating thumbnail.

## 7. Booking experience

### 7.1 Entry points

- `/stays/:stayId`: an integrated booking panel, additive to all existing detail content. Desktop is an **asymmetrical editorial spread** — a large property image on the left, a narrow sticky booking rail on the right built from hairline rules, tracked labels and Newsreader figures, not a card floating on a generic form background.
- Mobile is a **compact sticky summary bar** (stay title, illustrative nightly estimate, one “Reserve — demo” action). It opens a **sequence of focused Radix Dialog sheets**, never one crowded bottom sheet.

### 7.2 Progressive flow

Desktop panel and mobile sheets share the same steps and logic; only the container changes.

1. **Dates** — `DateRangeField` wraps React Day Picker in range mode: check-in/check-out fields, two-month navigation on desktop, one month on mobile, past dates disabled, minimum one night, clear range states, keyboard navigation and focus from the library.
2. **Guests & rooms** — `GuestRoomsStep` with accessible stepper buttons (adults 1–8, rooms 1–4). Desktop uses a Radix Popover; mobile uses its own focused sheet. No free-text inputs.
3. **Live estimate** — `PriceBreakdown` updates as selections change, with a prominent “DEMO ESTIMATE” marker.
4. **Review** — writes a validated draft (inputs **and frozen quote**) to `sessionStorage` and navigates to `/booking/review`.

**Mobile sheet sequence:** “Dates” → “Guests & rooms” → “Review”. Each sheet contains one concern, a compact running summary line, and exactly one primary action to advance, plus a clear back affordance. Sheets are content-sized with generous touch targets (minimum 44px), no nested scrolling through a long form, and an elegant ruled header with title and close. The sticky summary bar stays behind the sheet so context is never lost.

### 7.3 Review and confirmation

- `/booking/review`: property image and links, destination, dates, nights, guests, rooms, full price breakdown, edit controls that return to the property with the draft intact, and a “Confirm demo reservation” button.
- On confirm: generate a reference `TAH-<YYMMDD>-<6 uppercase alphanumeric>` via `crypto.randomUUID()`-derived randomness, persist the booking in the demo store, clear the draft, navigate to `/booking/confirmation/:reference`.
- Confirmation page: polished receipt, unmistakable “This is a DEMO reservation — no hotel booking was made” notice, all details, actions “View in my trips” and “Continue exploring”. Unknown references render a dedicated not-found state via the same primitives.
- Availability is explicitly simulated: no live availability claims anywhere.

### 7.4 One centralized pricing source

`src/lib/demoPricing.js` is the **only** place any rate, fee or total is calculated. It exports `getDemoQuote({ stayId, checkIn, checkOut, guests, rooms })`, returning one immutable quote object: illustrative nightly rate × nights, demo service fee (8%), estimated taxes (6%), estimated total. It never reads Supabase `price` (always `null`), and guests/rooms affect displayed context only.

- The property page and mobile summary call `getDemoQuote()` with current selections.
- On “Review booking” the returned quote is **frozen into the draft** together with its inputs; the review page and confirmation page render that snapshot. No other file contains a rate, percentage or total calculation.
- Every price surface carries a visible “DEMO”/“ESTIMATE” label and a short note that figures are illustrative.

### 7.5 Booking art direction (not generic checkout)

- **Panel / drawer:** porcelain or chalk ground, moss typography, hairline stone dividers, a single clay rule and the tracked label “RESERVATION — DEMO”. Desktop places a tall property image band beside the ruled form area — immersive imagery, not a thumbnail. Mobile sheets open with a full-width property image fragment, then the focused step. Selected values use moss fills or clay underlines, never default focus rings or blue selections.
- **Calendar:** React Day Picker is fully restyled through `classNames` — Newsreader month/year heading, Inter tabular numerals, tracked uppercase weekday labels, clay range band, moss-filled endpoints with porcelain numerals, stone underline on hover, faded disabled days, thin arrow-rule navigation, and an `aria-live` “n nights” line. Two months desktop, one mobile. No default DayPicker skin.
- **Guest / room selector:** a ruled ledger rather than a dropdown menu — label left, hairline circular steppers right, values in tabular Newsreader, and a small “Demo only” footnote.
- **Review page:** asymmetric editorial spread. Left: large property image and stay narrative. Right: a “reservation docket” of hairline rules, date stamp, pending reference and the frozen price breakdown. Edit links are clay underlines; there is no card-inside-card checkout layout.
- **Confirmation:** restrained celebration — oversized Newsreader reference with letterpress spacing, a clay “DEMO RESERVATION” stamp, a property image band, and journey details laid out like a journal page. GSAP/Motion staggers the stamp, reference and details; reduced motion shows them immediately.
- **Motion:** sheets and popovers animate via Radix state-driven classes with Motion, 200–300ms ease-out; calendar month changes use a short fade; selection feedback is immediate. No bouncy or decorative motion.

## 8. My Trips — travel journal / archive

**Art direction:** a paper-like porcelain/chalk ground with a moss editorial masthead — large Newsreader title, small tracked issue metadata, and one clay rule. The featured upcoming trip is a **full-width photo spread** with an overlaid journal caption, never a thumbnail grid. Below it, a ruled chronology uses a hairline vertical rail with clay date stamps; each trip or demo reservation reads as a journal entry (Newsreader title, Inter tracked metadata, status as a small stamped mark: “UPCOMING / EN ROUTE / ARCHIVED / CANCELLED”). Saved places appear as an editorial strip of image fragments with hand-numbered indices. The empty state is a blank journal page with a single clay rule and an invitation to begin. No dashboard metrics, stat tiles or paginated table.

**Structure (builder call):** demo bookings are **independent records**, not children of trips. `/my-trips` presents three parallel sections — featured trip, reservations chronology, saved places — and the confirmation action “View in my trips” opens the reservations section. This avoids a trip-selection step in booking and a foreign-key/cascade rule in the store.

**Functionality:** open a trip; view demo reservations; cancel a demo reservation through a Radix Dialog confirmation; edit trip name/notes/dates; delete a trip through a confirmation dialog; open saved destinations/stays. Statuses derive from dates (`upcoming`, `ongoing`, `completed`) plus `cancelled`. No destructive action without explicit confirmation.

**Save control (builder call):** a single shared bookmark toggle appears on destination and property **detail pages only** (additive, no card rewrites). It writes `{ type, id }` references to `saved`. “Saved” means bookmarked for later and is distinct from “added to a trip”.

## 9. Trip planner

### 9.1 `/plan` — creation

Multi-step, art-directed flow with a progress rail: **name → destination (real Supabase records, image-led selection) → dates (same range calendar) → travelers → notes → create**. Each step is a focused composition, not a long form. Validation before advancing; back navigation preserves inputs. Creating a trip stores only destination ID, dates, traveler count and notes.

### 9.2 `/plan/:tripId` — overview and itinerary

**Art direction:** day sections read as **journal spreads** — a heavy Newsreader day number in the margin, a date stamp, a small destination image fragment, and a hairline that anchors the timeline. Items are journal entries on that line: time in tracked Inter in the left margin, Newsreader title, Inter notes, type indicated by a small label or Lucide icon. Planned = hollow inked circle; done = clay-filled circle with a hairline strike. This is deliberately **not** a checkbox list or a card-per-item grid; rhythm, margin notes and whitespace carry the hierarchy. Selected stays sit in a marginal “places to stay” column with real property imagery.

- Header: trip title, destination image/name from real data, date range, travelers, derived status, edit/delete controls.
- Selected stays: stays added from property pages; remove action.
- Budget: if trip dates and selected stays exist, show `sum(demo nightly rate × nights)` from `getDemoQuote()` labelled “Estimated demo budget”; otherwise prompt for dates or stays. Never imply real rates.
- Itinerary: day sections generated from the trip date range. Each item has type (note / place / activity / stay), title, optional time, notes, and `planned`/`done` state. Add/edit via Radix Dialog; remove with inline confirmation; reorder with accessible up/down buttons (no drag-and-drop dependency); mark planned/completed with a single control.
- “Add stay to trip” lives on property detail pages via a Radix Popover. The picker lists all 12 real stays, each tagged with its destination; the trip header names the primary destination and lists any additional destinations represented. The “Create a new trip” link goes to `/plan?stay=<id>`, which stages the stay and auto-adds it when the trip is created.
- **Date-edit policy (builder call):** editing trip dates never deletes content. Items outside the new range move to an “Unscheduled” section at the end; the budget simply recalculates from the new nights. No extra confirmation and no data loss.

## 10. Persistence model

- Single module `src/lib/demoStore.js`, one localStorage key `tahen.demo.v1`:
  `{ version: 1, bookings: [], trips: [], saved: [] }`. `bookings` are standalone records (no `tripId`); trips hold `destinationId`, `stayIds` and itinerary items; `saved` holds `{ type, id }` pairs.
- Records hold **references only** — stay/destination IDs, ISO date strings, counts, notes, item text and generated references. Bookings also hold the frozen pricing snapshot from §7.4. No duplicated Supabase content.
- `readState()` wraps `JSON.parse` in try/catch, validates shape and filters malformed records; corrupt JSON resets to the empty state. `writeState()` persists after every mutation. `subscribe()` uses a custom event plus the browser `storage` event for cross-tab updates.
- Mutations: `createBooking`, `cancelBooking`, `createTrip`, `updateTrip`, `deleteTrip`, `addStayToTrip`, `removeStayFromTrip`, `toggleSaved`, and itinerary `add`/`update`/`remove`/`move`/`toggle`. Keep them plain functions; no generic CRUD abstraction.
- IDs from `crypto.randomUUID()`. No secrets, no user data, no payment data stored.
- React binding: `src/hooks/useDemoStore.js` with `useSyncExternalStore` (React 19 built-in) — no external state library.
- Draft booking uses a separate, validated `sessionStorage` key `tahen.booking.draft.v1`; it is transient and cleared on confirm.

## 11. Libraries and component architecture

**Add only:** `@radix-ui/react-dialog`, `@radix-ui/react-popover`, `react-day-picker`, `date-fns`, and `puppeteer-core` as a dev dependency for screenshot/functional QA. Nothing else.

**Reuse, don't replace:** GSAP (hero, reveals, page transitions), Motion (footer/interaction micro-motion), Lucide (`Icon` wrapper), React Router, existing primitives (`ImageFrame`, `ScrollReveal`, `SectionLabel`, `EmptyState`, `LoadingState`, `ErrorState`, `Icon`), hooks and `queries.js`.

All Radix surfaces are heavily restyled via `className`/`classNames` with TAHEN tokens: chalk/moss surfaces, hairline stone borders, Newsreader headings, uppercase tracked labels, clay accents, square-ish radii, no shadows or gradients beyond the existing restrained hero treatment.

**Component rule:** extract a component only when **two real consumers** need identical behaviour. Everything else stays local to its page. No generic `ui/` shelf, no wrapper that merely re-exports Radix, no theme/provider abstraction.

**Shared components (current expectation, not a quota):** extract only when a component has at least two genuine consumers. If a candidate ends up with one consumer, keep it page-local instead. Expected shared pieces:

- `src/components/booking/DateRangeField.jsx` — booking steps and trip creation.
- `src/components/booking/GuestRoomsStep.jsx` — desktop popover and mobile sheet.
- `src/components/booking/PriceBreakdown.jsx` — property panel, review and confirmation (renders the frozen quote).
- `src/components/ui/DemoBadge.jsx` — every demo/estimate surface.
- `src/components/ui/ConfirmDialog.jsx` — cancel reservation, delete trip.
- `src/components/ui/SaveButton.jsx` — destination and stay detail pages.

**Page-local:** the booking panel and mobile sheet composition, review/confirmation layouts, trip creation steps, itinerary timeline and items, archive sections and saved strip. Radix Dialog/Popover are styled at their call sites. Page-local components live in the page file, or one sibling file per page only if the file becomes hard to read.

**Other new files:** `src/lib/demoStore.js`, `src/lib/demoPricing.js`, `src/lib/dates.js`, `src/hooks/useDemoStore.js`; `src/pages/BookingReviewPage.jsx`, `BookingConfirmationPage.jsx`, `MyTripsPage.jsx`, `TripPlannerPage.jsx`, `TripDetailPage.jsx`; `scripts/visual-qa.mjs` and `scripts/smoke-qa.mjs` (dev-only QA utilities).

## 12. Interaction design

- Every control has hover, focus-visible, selected/pressed, disabled, loading, empty, error and confirmation states as applicable.
- Radix supplies focus trapping, Escape handling and keyboard semantics for dialogs/popovers; React Day Picker supplies keyboard date navigation. No decorative buttons.
- Use `aria-live` for price/filter updates, real labels for all inputs, and explicit demo labelling in headings and badges.
- Respect reduced motion: GSAP/Motion animations are skipped or shortened, calendar/drawer transitions become instant.
- Page transitions stay subtle (short fade/translate) and must not delay content.

## 13. Visual QA strategy (mandatory)

1. `npm run lint` and `npm run build` must pass.
2. Start `vite preview` against the production build.
3. `scripts/visual-qa.mjs` uses Puppeteer Core with the installed Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe` (Edge fallback) to screenshot: homepage, trip planner, booking flow, review, confirmation, My Trips, itinerary detail — at 320, 375, 390, 430, 768, 1024, 1440px.
4. The script also records console errors, failed network requests, horizontal overflow (`scrollWidth > innerWidth`), broken images (`naturalWidth === 0`), and the headline bounding rect/clipping check.
5. Each screenshot is actually inspected with the image viewer; problems are fixed and screenshots retaken. No claim of visual verification without inspection.
6. `scripts/smoke-qa.mjs` drives real flows: navigation, property/booking entry, date selection, invalid dates, guests/rooms, price math, review, confirmation, reference generation, persistence after reload, cancellation, trip creation/editing, itinerary add/edit/delete, unknown route and empty states.

## 14. Final report contents

Implementation, design changes, libraries added and why, routes added, files changed, persistence method, real vs demo data, lint/build results, browser test results, screenshot verification, known limitations and remaining work — all stated honestly, with nothing reported as tested unless actually run.

## 15. Implementation phases (strict order)

1. **Phase 1 — mobile homepage only.** Touch `src/components/home/Hero.jsx` (plus a small `index.css` addition only if genuinely needed). Desktop `lg+` composition stays intact. No dependency installs, no booking/trip/store code.

   **Visual acceptance criteria — inspect at 320, 375, 390 and 430px, plus 768/1440px for desktop regression:**
   - Overall composition matches the described reference: chalk header context, moss ground, metadata row, headline, Amalfi plate, inset image, floating card, supporting copy and both CTAs.
   - Headline hierarchy and line breaks are deliberate; both lines fully visible, no clipping by any ancestor, no collision with the inset image or floating card.
   - Image crop is correct (no blur or upscaling) and the inset overlap reads as an intentional editorial detail.
   - Floating card placement is intentional and clear of the headline and CTAs.
   - Spacing and vertical rhythm are balanced — no dead zones, cramped clusters or excessive whitespace.
   - Text is readable at every width; CTAs are unobstructed and comfortably tappable.
   - No horizontal overflow (`scrollWidth <= innerWidth`).
   - Reduced-motion behaviour and the GSAP timeline still function.

   **Verify:** `npm run lint`, `npm run build`, screenshots at all seven widths, automated geometry/overflow checks, and manual inspection of every screenshot. Fix and retake any failing view. **Gate:** present the screenshots and pause for your explicit approval before Phase 2.
2. **Phase 2 — shared foundation.** Install the four runtime libraries and `puppeteer-core`; add `demoStore`, `demoPricing`, `dates`, `useDemoStore`, and only the shared components that survive the two-consumer rule. Verify: lint/build, calendar and store smoke checks, pricing consistency across three call sites.
3. **Phase 3 — booking flow.** Property-page panel + mobile sheet sequence, review, confirmation, draft persistence. Verify: full booking smoke flow, price consistency, screenshots at mobile and desktop.
4. **Phase 4 — My Trips.** Archive art direction, reservations, save toggles, cancel/delete/edit. Verify: persistence after reload, confirmation dialogs, screenshots.
5. **Phase 5 — trip planner.** Creation flow, overview, stays, budget, itinerary CRUD. Verify: creation/add-stay staging, date-edit reconciliation, itinerary flows, screenshots.
6. **Phase 6 — full QA and report.** All pages/flows at all seven widths, console/network checks, lint, production build, honest final report.

## 16. Left to the builder (sensible defaults, not needing approval)

- Exact illustrative rate numbers and short demo copy, as long as “demo/estimate” labelling is unambiguous.
- Fine spacing and micro-typography, provided the 320px floor and overlap rules hold.
- Itinerary reordering uses up/down buttons rather than a drag library.
- No map visualization; an editorial itinerary timeline is the substitute because coordinates are absent.
- The reference image is not visible in the implementer's context, so the hero follows the written description. QA verifies the stated geometry rules; pixel fidelity to the actual mockup cannot be claimed and will be listed as a limitation.
