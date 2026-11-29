// Verified static image mapping for destination and stay records.
// Keys are destination/stay IDs from scripts/image-pipeline.mjs and the manifest.
// Where both an "-import" and a canonical file exist, the canonical file is the
// higher-resolution source from the manifest, so it is used to avoid upscaling.
const IMAGE_SOURCES = {
  '10000000-0000-4000-8000-000000000002': '/images/destinations/amalfi-coast-italy.webp',
  '10000000-0000-4000-8000-000000000003': '/images/destinations/bali-indonesia.webp',
  '10000000-0000-4000-8000-000000000006': '/images/destinations/iceland.webp',
  '10000000-0000-4000-8000-000000000001': '/images/destinations/kyoto-japan.webp',
  '10000000-0000-4000-8000-000000000005': '/images/destinations/marrakech-morocco.webp',
  '10000000-0000-4000-8000-000000000004': '/images/destinations/swiss-alps-switzerland.webp',
  '20000000-0000-4000-8000-000000000001': '/images/stays/20000000-0000-4000-8000-000000000001.webp',
  '20000000-0000-4000-8000-000000000002': '/images/stays/20000000-0000-4000-8000-000000000002.webp',
  '20000000-0000-4000-8000-000000000007': '/images/stays/20000000-0000-4000-8000-000000000007.webp',
  '20000000-0000-4000-8000-000000000008': '/images/stays/20000000-0000-4000-8000-000000000008.webp',
  '20000000-0000-4000-8000-000000000010': '/images/stays/20000000-0000-4000-8000-000000000010.webp',
  '20000000-0000-4000-8000-000000000012': '/images/stays/20000000-0000-4000-8000-000000000012-import.webp',
  '20000000-0000-4000-8000-000000000009': '/images/stays/20000000-0000-4000-8000-000000000009.webp',
  '20000000-0000-4000-8000-000000000011': '/images/stays/20000000-0000-4000-8000-000000000011.webp',
  '20000000-0000-4000-8000-000000000006': '/images/stays/20000000-0000-4000-8000-000000000006.webp',
}

export function getImageUrl(id) {
  return IMAGE_SOURCES[id] || null
}
