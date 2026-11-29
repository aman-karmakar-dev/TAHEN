# TAHEN Destinations & Stays Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Create two complete, polished discovery pages for TAHEN: `/destinations` and `/stays`, following the established design language, data models, and component patterns without modifying any existing homepage files or shared data.

**Architecture:** 
- Create new page components in isolated directories under `src/pages/`
- Reuse existing data fetching (`fetchDestinations`, `fetchStays` from `src/lib/queries`)
- Reuse existing image mapping (`getImageUrl` from `src/lib/imageSources`)
- Reuse existing UI components (`SectionHeading`, `SectionState`, `Reveal`)
- Add route entries in `src/App.jsx` for the new pages
- Keep the existing HomePage completely unchanged

**Tech Stack:**
- React 19 with React Router DOM 7
- Tailwind CSS v4 (configured in `src/index.css`)
- Newsreader Variable, Inter Variable, Fraunces Variable fonts
- Supabase for data
- GSAP for optional animations (not pre-installed, use CSS transitions)

**Spec:** 
- Destinations page: editorial discovery experience with featured asymmetric layout and curated collection
- Stays page: accommodation discovery experience with featured stay and property collection

**Review Focus:**
1. Image loading and crops - ensure all images have proper alt text and fallbacks
2. Responsive behavior at 375px, 768px, 1440px
3. Loading and empty states
4. Accessibility: focus states, heading hierarchy, aria labels
5. No horizontal overflow
6. Consistent design token usage

## Files to Create
- `src/pages/DestinationsPage.jsx` - Destinations discovery page
- `src/pages/StaysPage.jsx` - Stays accommodation page

## Files to Modify
- `src/App.jsx` - Add route entries for `/destinations` and `/stays`

## Tasks
### Task 1: Create DestinationsPage component
**Files:** `src/pages/DestinationsPage.jsx`
**Description:** Build the destinations discovery page with:
- Distinctive editorial page introduction and typography
- Featured destination with asymmetric photographic layout
- Curated destination collection with varied image proportions (aspect-[4/5], aspect-[4/3], aspect-[1/1])
- Clear destination name, country and available descriptions
- Refined hover states (scale transform on image hover)
- Subtle image reveals using Reveal component
- Responsive layout with intentional spacing
- Loading and empty states via SectionState

### Task 2: Create StaysPage component
**Files:** `src/pages/StaysPage.jsx`
**Description:** Build the stays discovery page with:
- Editorial page introduction
- Featured stay presentation with asymmetric crops
- Carefully composed property collection
- Show only available property details: name, destination, price information
- Distinctive image crops and refined property information
- Functional destination filtering (grouped by destination using groupStaysByDestination)
- Clear empty and loading states
- Destination filtering if existing data supports it

### Task 3: Add routes in App.jsx
**Files:** `src/App.jsx`
**Description:** Add `Route` entries for `/destinations` and `/stays` alongside the existing home route.

### Task 4: Verify and test
**Description:** Test layouts at 375px, 768px and 1440px, check image loading, console errors, and accessibility.