# Phase 1 — Mobile Homepage Hero Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-compose the mobile homepage hero so the full “The long way around.” headline is visible and deliberately placed over the Amalfi image, while leaving the desktop hero untouched.

**Architecture:** One existing component, `src/components/home/Hero.jsx`, is edited in place. Mobile gets a flow-based grid composition (metadata → headline → image plate with inset → floating card → copy/CTAs); all existing `lg:` absolute-positioning classes remain byte-for-byte unchanged. A dependency-free Chrome DevTools Protocol script in the approved temp directory captures screenshots and objective geometry checks at seven widths.

**Tech Stack:** React 19, Tailwind CSS 4, GSAP 3, existing `usePrefersReducedMotion`; Node 26 built-in `WebSocket` + installed Chrome for QA. No new dependencies.

**Spec:** `docs/superpowers/specs/2026-11-27-tahen-premium-booking-trips-design.md` (sections 3, 6, 13, 15 Phase 1).

## Global Constraints

- Modify only `src/components/home/Hero.jsx`. No other application file, no new dependency, no booking/trip/store/planner code.
- Preserve the desktop (`lg+`) hero completely: every existing `lg:` class and the GSAP timeline remain unchanged.
- Palette and typography from the spec are fixed: moss `#20251F`, chalk `#EAE8E0`, stone `#C9C8BB`, lichen `#777F6C`, clay `#A17C62`, porcelain `#F5F3ED`; Newsreader display, Inter sans.
- Mobile acceptance widths: 320, 375, 390, 430px. Regression widths: 768, 1024, 1440px.
- Hero image is `/images/destinations/amalfi-coast-italy.webp`; destination link id is `10000000-0000-4000-8000-000000000002`.
- Keep `data-hero-rule`, `data-hero-plate`, `data-hero-detail`, `data-hero-line`, `data-hero-card`, `data-hero-copy` attributes so the existing GSAP selectors continue to work.
- Respect `prefers-reduced-motion` exactly as the current component does.
- Preserve all pre-existing uncommitted work; stage only the exact file named in a commit step.

## Review Focus

- **320px headline clipping:** both `[data-hero-line]` rects must be non-zero, inside the viewport, and not clipped by any overflow-hidden ancestor → Task 2 Step 4 geometry assertion.
- **Collision with the inset or floating card:** `[data-hero-card]` rect must not intersect either `[data-hero-line]` rect or any CTA link rect at mobile widths → Task 2 Step 4 intersection assertion.
- **Horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth` at every width → Task 2 Step 4 assertion.
- **Desktop regression:** the 768/1024/1440 screenshots must still show the layered absolute composition and `git diff` must show no changed `lg:` class → Task 2 Step 5 inspection and diff check.
- **Broken hero image / motion-off failure:** every `img` must have `naturalWidth > 0`, and the hero must render with reduced motion emulated → Task 2 Step 4 image assertion and Task 3 Step 1 reduced-motion capture.

---

### Task 1: Dependency-free visual QA harness and baseline

**Files:**
- Create (outside repo): `C:\Users\Akash\AppData\Local\Temp\opencode\phase1-visual-qa.mjs`
- Create (outside repo): `C:\Users\Akash\AppData\Local\Temp\opencode\screenshots\phase1\`
- Modify: none

**Interfaces:**
- Consumes: installed Chrome at `C:\Program Files\Google\Chrome\Application\chrome.exe`; Node 26 global `WebSocket`; `vite preview` at `http://127.0.0.1:4173/`.
- Produces: one PNG per width named `home-<width>.png`, plus a JSON summary printed to stdout with `width`, `scrollWidth`, `innerWidth`, headline rects, clipping flags, collision flags, image widths and console errors.

- [ ] **Step 1: Write the QA script**

Write `phase1-visual-qa.mjs` with this interface: spawn headless Chrome (`--headless=new`, `--remote-debugging-port=9222`, isolated `--user-data-dir`), open a target over the DevTools HTTP endpoint, connect with global `WebSocket`, and for each width in `[320, 375, 390, 430, 768, 1024, 1440]`: call `Emulation.setDeviceMetricsOverride` (height 1600 for mobile widths, 900 otherwise; `deviceScaleFactor: 1`), `Page.navigate` to the preview URL, wait for load plus 1200ms of GSAP settling, `Runtime.evaluate` the checks below, then `Page.captureScreenshot` to the PNG path. Close the browser at the end. Capture `Runtime.exceptionThrown` and `Log.entryAdded` as console errors.

Evaluate and return exactly:
```
{ width, innerWidth, scrollWidth,
  lines: [{ text, left, right, top, bottom, clipped }],  // [data-hero-line]
  cardRect, ctaRects, insetRect, plateRect,              // {left,right,top,bottom}
  images: [{ src, naturalWidth }],
  errors: [] }
```
`clipped` is true when any ancestor with computed `overflow` of `hidden` or `clip` has a rect that does not contain the line rect.

- [ ] **Step 2: Build and start the preview server**

Run `npm run build`, then start `npm run preview -- --port 4173 --host 127.0.0.1` in the background. Expected: build exits 0 and the server responds at `http://127.0.0.1:4173/`.

- [ ] **Step 3: Capture the baseline**

Run `node C:\Users\Akash\AppData\Local\Temp\opencode\phase1-visual-qa.mjs`. Expected: seven PNGs written and seven JSON summaries printed.

- [ ] **Step 4: Inspect the baseline**

View each PNG with the image viewer. Record, per width, whether the headline is fully visible, whether the inset/card overlap reads as intentional, whether CTAs are clear, and whether spacing feels balanced. Record objective failures from the JSON. This is the baseline, not a pass/fail gate.

### Task 2: Compose the mobile hero

**Files:**
- Modify: `src/components/home/Hero.jsx` only
- Test: `C:\Users\Akash\AppData\Local\Temp\opencode\phase1-visual-qa.mjs` (from Task 1)

**Interfaces:**
- Consumes: `HERO_IMAGE`, `HERO_DESTINATION_ID`, `usePrefersReducedMotion`, GSAP timeline and all `data-hero-*` attributes already in `Hero.jsx`.
- Produces: same component export and the same `data-hero-*` attributes; no new props, no new exports.

- [ ] **Step 1: Confirm the objective checks can fail**

Run the Task 1 script. Expected: baseline JSON available; note which mobile assertions currently fail. If all pass objectively, proceed using the recorded visual defects from Task 1 Step 4 as the failing condition.

- [ ] **Step 2: Restructure the mobile DOM order and spacing**

In `Hero.jsx`, keep every `lg:` class exactly as written. Change only the base/`sm:`/`md:` classes so the mobile composition is: metadata row (`order-0`), headline (`order-1`, `col-span-12`, two line spans in normal flow with explicit breaks “The long” / “way around.”, fluid `clamp()` font size, no `overflow-hidden` ancestor), image plate (`order-2`, `col-span-12`, `aspect-[4/5]`), inset image (`absolute` top-right of the plate, `w-20` at base), floating card (`order-3`, negative top margin so it overlaps the lower edge of the plate, `max-w-[min(20rem,80vw)]`), supporting copy and CTAs (`order-4`, clear spacing below the card). Keep the existing `md:` spans/order overrides intact for tablet. Do not add new absolute positioning to the headline.

- [ ] **Step 3: Run static checks**

Run `npm run lint` then `npm run build`. Expected: both exit 0 with no new warnings.

- [ ] **Step 4: Run objective visual assertions**

Run the Task 1 script against the rebuilt preview. Expected at widths 320/375/390/430: `scrollWidth <= innerWidth`; exactly two headline lines with `clipped === false`, non-zero rects and `left >= 0`, `right <= innerWidth`; no intersection between the card rect and any headline or CTA rect; every image `naturalWidth > 0`; `errors` empty. Expected at 768/1024/1440: no horizontal overflow, images loaded, no errors.

- [ ] **Step 5: Inspect and fix**

View all seven new screenshots. Check composition fidelity, headline hierarchy and line breaks, image crop and inset overlap, floating card placement, spacing, readability, CTA placement, visual balance and overflow. If any criterion fails, edit only `Hero.jsx`, rebuild, rerun Step 4 and re-inspect. Repeat until all pass. Also run `git diff -- src/components/home/Hero.jsx` and confirm no `lg:` class changed.

- [ ] **Step 6: Commit (optional checkpoint)**

Stage exactly one file and commit:
```
git add src/components/home/Hero.jsx
git commit -m "feat: compose mobile hero headline in flow"
```
Do not stage any other file; the working tree contains unrelated pre-existing changes.

### Task 3: Phase 1 verification and handoff

**Files:**
- Modify: none
- Test: `C:\Users\Akash\AppData\Local\Temp\opencode\screenshots\phase1\`

**Interfaces:**
- Consumes: Task 2 output and the QA script.
- Produces: final screenshot set and a short handoff report. No Phase 2 work.

- [ ] **Step 1: Reduced-motion check**

Add one run of the QA script with `Emulation.setEmulatedMedia` set to `prefers-reduced-motion: reduce` at width 390. Expected: the hero renders fully with no clipping or overflow and no console errors; save as `home-390-reduced.png`.

- [ ] **Step 2: Final full pass**

Rerun Task 2 Steps 3–5 from a clean build. Expected: all objective assertions pass and every screenshot has been inspected after the final code state.

- [ ] **Step 3: Handoff**

List the final screenshot paths by width, summarise the fixes made, state the lint/build results, and stop. Explicitly do not begin dependency installs, store, booking, trips or planner work.
