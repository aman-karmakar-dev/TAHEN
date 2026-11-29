-- Additive migration: media, geo and slug columns for TAHEN.
-- Safe to run against the existing database. Does not alter existing columns,
-- tables, policies, triggers, functions or records.

-- ============================================================================
-- 1. Destinations: slug + coordinates
-- ============================================================================

ALTER TABLE destinations
  ADD COLUMN IF NOT EXISTS slug TEXT,
  ADD COLUMN IF NOT EXISTS latitude DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS longitude DOUBLE PRECISION;

-- Backfill readable slugs from existing names.
UPDATE destinations
SET slug = NULLIF(
  trim(both '-' from lower(regexp_replace(name, '[^a-zA-Z0-9]+', '-', 'g'))),
  ''
)
WHERE slug IS NULL;

-- Disambiguate duplicate slugs so the unique index below can be created.
UPDATE destinations AS d
SET slug = d.slug || '-' || substr(d.id::text, 1, 8)
WHERE d.slug IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM destinations AS other
    WHERE other.slug = d.slug AND other.id <> d.id
  );

-- Names that cannot be slugified fall back to a stable, unique value.
UPDATE destinations
SET slug = 'destination-' || substr(id::text, 1, 8)
WHERE slug IS NULL;

ALTER TABLE destinations ALTER COLUMN slug SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_destinations_slug
  ON destinations (slug);

-- ============================================================================
-- 2. Stays: image URL for the later image pipeline
-- ============================================================================

ALTER TABLE stays
  ADD COLUMN IF NOT EXISTS image_url TEXT;
