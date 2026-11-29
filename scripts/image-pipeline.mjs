/**
 * TAHEN Milestone 2: Automated Image Sourcing Pipeline (inspection & fixes only)
 * – Uses Wikimedia Commons Search + imageinfo APIs.
 * – License verification from extmetadata (NOT search snippets).
 * – Accepts ONLY CC0 / Public Domain / CC BY (NO CC BY‑SA, NC, ND).
 * – Idempotent reruns, SHA‑256 dedup, dry‑run mode.
 * – No images downloaded yet – this file is for inspection / test‑mode only.
 *
 * @license MIT – do not remove this header.
 */

import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';

// =========================================================================
// CONFIGURATION
// =========================================================================

const DESTINATIONS = [
  { id: '10000000-0000-4000-8000-000000000002', name: 'Amalfi Coast, Italy' },
  { id: '10000000-0000-4000-8000-000000000003', name: 'Bali, Indonesia' },
  { id: '10000000-0000-4000-8000-000000000006', name: 'Iceland' },
  { id: '10000000-0000-4000-8000-000000000001', name: 'Kyoto, Japan' },
  { id: '10000000-0000-4000-8000-000000000005', name: 'Marrakech, Morocco' },
  { id: '10000000-0000-4000-8000-000000000004', name: 'Swiss Alps, Switzerland' },
];

const STAYS = [
  // Each stay now carries its destination_id and an architectural type hint.
  { id: '20000000-0000-4000-8000-000000000007', destination_id: '10000000-0000-4000-8000-000000000004', title: 'Alpine Timber Lodge', type_hint: 'chalet' },
  { id: '20000000-0000-4000-8000-000000000003', destination_id: '10000000-0000-4000-8000-000000000002', title: 'Casa sul Mare', type_hint: 'villa' },
  { id: '20000000-0000-4000-8000-000000000010', destination_id: '10000000-0000-4000-8000-000000000005', title: 'Dar Atlas', type_hint: 'riad' },
  { id: '20000000-0000-4000-8000-000000000012', destination_id: '10000000-0000-4000-8000-000000000006', title: 'Glacier View House', type_hint: 'countryside house' },
  { id: '20000000-0000-4000-8000-000000000002', destination_id: '10000000-0000-4000-8000-000000000001', title: 'Higashiyama Retreat', type_hint: 'machiya' },
  { id: '20000000-0000-4000-8000-000000000009', destination_id: '10000000-0000-4000-8000-000000000005', title: 'Riad Jardin', type_hint: 'riad' },
  { id: '20000000-0000-4000-8000-000000000006', destination_id: '10000000-0000-4000-8000-000000000003', title: 'The Canggu Residence', type_hint: 'villa' },
  { id: '20000000-0000-4000-8000-000000000001', destination_id: '10000000-0000-4000-8000-000000000001', title: 'The Kyoto Machiya', type_hint: 'machiya' },
  { id: '20000000-0000-4000-8000-000000000011', destination_id: '10000000-0000-4000-8000-000000000006', title: 'The Northern Cabin', type_hint: 'cabin' },
  { id: '20000000-0000-4000-8000-000000000008', destination_id: '10000000-0000-4000-8000-000000000004', title: 'The Summit Chalet', type_hint: 'chalet' },
  { id: '20000000-0000-4000-8000-000000000005', destination_id: '10000000-0000-4000-8000-000000000003', title: 'Ubud Jungle House', type_hint: 'jungle house' },
  { id: '20000000-0000-4000-8000-000000000004', destination_id: '10000000-0000-4000-8000-000000000002', title: 'Villa dei Limoni', type_hint: 'villa' },
];

// =========================================================================
// LICENSE WHITELIST – ONLY THESE are acceptable.  Nothing else (no NC, no ND,
// no BY‑SA, no ambiguous/unknown).
// =========================================================================

const ACCEPTABLE_LICENSES = new Set(['cc0', 'pd', 'by']);

// Files verified in the dry-run. Only these may be downloaded; all other
// searches are skipped when dry-run is disabled.
const VERIFIED_CANDIDATES = new Map([
  ['10000000-0000-4000-8000-000000000002', 'File:Atrani (Costiera Amalfitana, 23-8-2011).jpg'],
  ['10000000-0000-4000-8000-000000000003', 'File:Bali, Extinct caldera slopes, Forest, East Bali, Indonesia.jpg'],
  ['10000000-0000-4000-8000-000000000006', 'File:Iceland satellite.jpg'],
  ['20000000-0000-4000-8000-000000000007', 'File:Champéry, a woman of Champéry, Valais, Alps of, Switzerland-LCCN2001703289.jpg'],
  ['20000000-0000-4000-8000-000000000010', 'File:Morocco Maroc - Marrakech - Riad Houdou - Photo Image Photography (9127830044).jpg'],
  ['20000000-0000-4000-8000-000000000012', 'File:Old-House - Flickr - lydurs.jpg'],
  ['20000000-0000-4000-8000-000000000002', 'File:Machiya of Kyoto and Osaka.jpeg'],
  ['20000000-0000-4000-8000-000000000009', 'File:Morocco Maroc - Marrakech - Riad Houdou - Photo Image Photography (9127830044).jpg'],
  ['20000000-0000-4000-8000-000000000006', 'File:Downtown Ubud Bali Indonesia - panoramio (26).jpg'],
  ['20000000-0000-4000-8000-000000000001', 'File:Machiya of Kyoto and Osaka.jpeg'],
  ['20000000-0000-4000-8000-000000000011', 'File:Hekla Aurora cabin 757.jpg'],
  ['20000000-0000-4000-8000-000000000008', 'File:Champéry, a woman of Champéry, Valais, Alps of, Switzerland-LCCN2001703289.jpg'],
  ['20000000-0000-4000-8000-000000000004', 'File:Villa Cimbrone Ravello II.jpg'],
]);

// Originals of these pinned files exceed the 10 MB download cap; use ~2000px thumbs.
const THUMBNAIL_TITLES = new Set([
  'File:Atrani (Costiera Amalfitana, 23-8-2011).jpg',
  'File:Bali, Extinct caldera slopes, Forest, East Bali, Indonesia.jpg',
  'File:Morocco Maroc - Marrakech - Riad Houdou - Photo Image Photography (9127830044).jpg',
  'File:Downtown Ubud Bali Indonesia - panoramio (26).jpg',
]);

// Wikimedia's User-Agent policy requires a reachable contact URL/email.
const CONTACT_URL = process.env.TAHEN_CONTACT || 'https://example.org/tahen';
const USER_AGENT = `TAHEN/2.0 (Mediterranean editorial; +${CONTACT_URL})`;

// =========================================================================
// RATE‑LIMITED FETCH with exponential back‑off
// =========================================================================

let lastApiCall = 0;
const API_COOLDOWN = 3000;      // base gap (ms)
const MAX_RETRIES  = 3;         // how many times to retry 429 / 500

async function apiFetch(input, init = {}) {
  let attempt = 0;
  while (attempt <= MAX_RETRIES) {
    const now = Date.now();
    if (now - lastApiCall < API_COOLDOWN) {
      await new Promise(r => setTimeout(r, API_COOLDOWN - (now - lastApiCall)));
    }
    lastApiCall = Date.now();

    const resp = await fetch(input, init);

    if (resp.status === 429 || resp.status >= 500) {
      attempt++;
      const backoff = Math.pow(2, attempt) * 500;
      console.log(`  ⊘ ${resp.status} – backing off ${backoff}ms (attempt ${attempt}/${MAX_RETRIES})`);
      if (attempt > MAX_RETRIES) throw new Error(`HTTP ${resp.status} after ${MAX_RETRIES} retries`);
      await new Promise(r => setTimeout(r, backoff));
      continue;
    }

    return resp;
  }
  throw new Error('apiFetch exhausted retries');
}

// =========================================================================
// HELPERS
// =========================================================================

function slugify(str) {
  return str
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// extmetadata fields may be plain strings or { value } objects.
function metaValue(field) {
  if (field == null) return null;
  const v = (typeof field === 'object' && !Array.isArray(field)) ? field.value : field;
  return v == null ? null : String(v);
}

// Map a LicenseShortName to one of the whitelisted ids, or null.
// Any share-alike / non-commercial / no-derivatives variant is rejected.
function normalizeLicense(licenseStr) {
  let s = metaValue(licenseStr);
  if (!s) return null;
  s = s.toLowerCase().trim().replace(/[-_/]/g, ' ').replace(/[.\s]+/g, ' ').trim();
  if (/\b(sa|nc|nd|sharealike|noncommercial|noderivs?|derivatives)\b/.test(s)) return null;
  if (/^(cc ?0|cczero)$/.test(s)) return 'cc0';
  if (/^(public domain|pdm?)$/.test(s)) return 'pd';
  if (/^cc by(\s+\d+(\s+\d+)*(\s+(international|unported|us))?)?$/.test(s)) return 'by';
  return null;
}

// Parse the Wikimedia imageinfo extmetadata (license info + attribution).
function parseExtMetadata(ext) {
  if (!ext) return { license: null, url: null, artist: null, credit: null, attributionRequired: false };
  return {
    license: normalizeLicense(ext.LicenseShortName),
    url: metaValue(ext.LicenseUrl),
    artist: metaValue(ext.Artist),
    credit: metaValue(ext.Credit),
    attributionRequired: metaValue(ext.AttributionRequired) === 'true',
  };
}

// Build a complete attribution string from the extmetadata fields.
function buildAttribution(extMeta, filePageUrl) {
  const parts = [];

  // Wikimedia returns artist/credit as HTML; strip tags for a text attribution.
  const text = v => v ? String(v).replace(/<[^>]*>/g, '').trim() : null;

  // If the API says attribution is required, include the credit/artist.
  if (extMeta.attributionRequired) {
    if (extMeta.artist) parts.push(text(extMeta.artist));
    if (extMeta.credit) parts.push(text(extMeta.credit));
  } else if (extMeta.artist) {
    parts.push(text(extMeta.artist));
  }

  // Append the license URL if we have one.
  if (extMeta.url) parts.push(`(${extMeta.url})`);

  // Append the file‑page URL so the user can verify.
  if (filePageUrl) parts.push(`— ${filePageUrl}`);

  return parts.filter(p => p).join(' ');
}

// --- SHA‑256 dedup helper ---

function sha256Buffer(buf) {
  return createHash('sha256').update(buf).digest('hex');
}

// =========================================================================
// API HELPERS: Wikimedia Commons Search + imageinfo
// =========================================================================

/**
 * Search Wikimedia Commons for a query and return up to `limit` results
 * with full imageinfo (url, descriptionurl, width, height, extmetadata).
 * Each result object contains: title, url, descriptionurl, license,
 * licenseUrl, artist, credit, attributionRequired, width, height.
 */
async function fetchWikiImages(query, limit = 1, kind = 'destination', pinnedTitle = null) {
  let results = [];
  if (pinnedTitle) {
    results = [{ title: pinnedTitle }];
  } else {
    const searchUrl = new URL('https://commons.wikimedia.org/w/api.php');
    searchUrl.searchParams.set('action', 'query');
    searchUrl.searchParams.set('format', 'json');
    searchUrl.searchParams.set('list', 'search');
    searchUrl.searchParams.set('srsearch', query);
    searchUrl.searchParams.set('srnamespace', '6');
    searchUrl.searchParams.set('srlimit', String(limit));

    const searchResp = await apiFetch(searchUrl, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!searchResp.ok) throw new Error(`Wiki search ${searchResp.status}`);

    const searchData = await searchResp.json();
    if (searchData.error) {
      throw new Error(`Wiki search error ${searchData.error.code}: ${searchData.error.info}`);
    }
    results = searchData.query?.search || [];
  }

  const out = [];
  // We will request imageinfo for each candidate, but we stop once we have
  // `limit` acceptable results.
  for (const item of results.slice(0, limit * 2)) { // ask a few extra to filter
    // --- request imageinfo ---
    const infoUrl = new URL('https://commons.wikimedia.org/w/api.php');
    infoUrl.searchParams.set('action', 'query');
    infoUrl.searchParams.set('format', 'json');
    infoUrl.searchParams.set('titles', item.title);
    infoUrl.searchParams.set('prop', 'imageinfo');
    infoUrl.searchParams.set('iiprop', 'url|size|mime|extmetadata');
    infoUrl.searchParams.set('iilimit', '1');
    if (THUMBNAIL_TITLES.has(item.title)) infoUrl.searchParams.set('iiurlwidth', '2000');

    const infoResp = await apiFetch(infoUrl, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!infoResp.ok) continue;

    const infoData = await infoResp.json();
    const pages = infoData.query?.pages || {};
    const pageId = Object.keys(pages)[0];
    if (!pageId || pageId === '-1') continue;

    const page = pages[pageId];
    if (!page.imageinfo) continue;

    const ii = page.imageinfo[0];
    if (!ii) continue;

    // --- Extract fields from imageinfo ---
    const useThumb = THUMBNAIL_TITLES.has(item.title) && ii.thumburl;
    const url = useThumb ? ii.thumburl : (ii.url || null); // direct (or ~2000px thumb) URL
    const descriptionurl = ii.descriptionurl || null; // file‑page URL
    const w = ii.width || 0;
    const h = ii.height || 0;
    const mime = ii.mime || '';

    // Drop non-image pages and incomplete results before license validation.
    if (!url || !mime.startsWith('image/') || w <= 0 || h <= 0) continue;

    // --- extmetadata may be an array or a single object ---
    const rawMeta = ii.extmetadata || {};
    const meta = Array.isArray(rawMeta) ? rawMeta : [rawMeta];
    let extMeta = null;
    for (const m of meta) {
      // The first entry that has LicenseShortName wins
      if (m.LicenseShortName != null) {
        extMeta = m;
        break;
      }
    }

    const parsed = parseExtMetadata(extMeta || {});

    // --- License check (extmetadata only) ---
    if (!parsed.license) {
      console.log(`    ⊘ license ${metaValue(extMeta?.LicenseShortName)} not in whitelist`);
      continue;
    }

    // --- Minimum‑dimension check (re‑checked after download) ---
    const min = MIN_DIMS[kind] || MIN_DIMS.destination;
    if (w < min.width || h < min.height) {
      console.log(`    ⊘ dimensions ${w}x${h} below minimum ${min.width}x${min.height}`);
      continue;
    }

    out.push({
      title: item.title,
      url,
      descriptionurl,
      license: parsed.license,
      licenseUrl: parsed.url,
      artist: parsed.artist ? parsed.artist.replace(/<[^>]*>/g, '').trim() : null,
      credit: parsed.credit,
      attributionRequired: parsed.attributionRequired,
      attribution: buildAttribution(parsed, descriptionurl || null),
      width: w,
      height: h,
    });

    // Stop once we have enough acceptable results
    if (out.length >= limit) break;
  }

  return out;
}

// =========================================================================
// IMAGE PROCESSING (dry‑run‑aware)
// =========================================================================

const MIN_DIMS = {
  destination: { width: 800, height: 600 },
  stay:        { width: 600, height: 400 },
};

const IMAGE_SIZES = {
  destination: { width: 1200, height: 800 },
  stay:        { width: 800, height: 600 },
};

const OUTPUT_DIR = path.resolve('public', 'images');
const MANIFEST_PATH = path.resolve('public', 'image-manifest.json');

// --- Idempotent cache directory for SHA‑256 hashes ---
const DEDUP_DIR = path.join(OUTPUT_DIR, '..', '.duplicates');

// --- Download + optimize + validate + dedup ---
// dryRun: if true, skip writing files and just return metadata.
async function downloadAndOptimize(imageUrl, destDir, kind, dryRun = false, outputName = null) {
  const dimensions = IMAGE_SIZES[kind];
  const safeName = slugify(outputName || path.basename(imageUrl, path.extname(imageUrl))) || 'image';

  const cachePath = path.join(destDir, `${safeName}.webp`);
  const manifestEntryPath = path.join(destDir, `${safeName}.json`);

  // --- Idempotent rerun: if a valid cache + manifest already exist ---
  if (!dryRun && fs.existsSync(cachePath) && fs.existsSync(manifestEntryPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(manifestEntryPath, 'utf8'));
      const stats = fs.statSync(cachePath);
      if (stats.size > 0) {
        console.log(`  ↻ reusing existing download: ${safeName}.webp`);
        return { cachePath, skip: true, manifestEntry: existing };
      }
    } catch { /* fall through */ }
  }

  if (dryRun) {
    // In dry‑run mode we still validate metadata but do NOT write files.
    // We still need to fetch imageinfo to get width/height/license.
    // For now, return a synthetic result.
    return {
      cachePath: null,
      skip: true,
      manifestEntry: {
        source_url: imageUrl,
        creator: 'Unknown',
        license: 'Unknown',
        attribution: 'dry‑run – no download',
        width: 0,
        height: 0,
        file_path: null,
        file_url: `/images/${kind}s/${safeName}.webp`,
        metadata: { width: 0, height: 0, contentType: 'unknown', sha256: 'dry-run' },
      },
    };
  }

  try {
    const resp = await apiFetch(imageUrl, {
      headers: { 'User-Agent': USER_AGENT },
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status} fetching image`);

    // Validate content type
    const contentType = resp.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      console.log(`    ⊘ content type ${contentType} is not an image`);
      return { cachePath: null, skip: true, error: 'non-image content type' };
    }

    // Validate file size (hard limit 10 MB)
    const headerLen = parseInt(resp.headers.get('content-length') || '0', 10);
    if (headerLen > 10_000_000) {
      console.log(`    ⊘ file size ${headerLen} exceeds 10 MB limit`);
      return { cachePath: null, skip: true, error: 'file too large' };
    }

    const buffer = Buffer.from(await resp.arrayBuffer());
    if (buffer.length > 10_000_000) {
      console.log(`    ⊘ file size ${buffer.length} exceeds 10 MB limit`);
      return { cachePath: null, skip: true, error: 'file too large' };
    }

    // Identify image dimensions via sharp metadata
    const sharpInfo = await sharp(buffer).metadata();
    const width = sharpInfo.width || 0;
    const height = sharpInfo.height || 0;

    // Check minimum dimensions
    const min = MIN_DIMS[kind] || MIN_DIMS.destination;
    if (width < min.width || height < min.height) {
      console.log(`    ⊘ dimensions ${width}x${height} below minimum ${min.width}x${min.height}`);
      return { cachePath: null, skip: true, error: 'below minimum dimensions' };
    }

    // --- Detect duplicates via SHA‑256 ---
    const hash = sha256Buffer(buffer);
    if (!fs.existsSync(DEDUP_DIR)) fs.mkdirSync(DEDUP_DIR, { recursive: true });
    const dupFile = path.join(DEDUP_DIR, `${hash}.json`);
    if (fs.existsSync(dupFile)) {
      console.log(`    ↻ duplicate SHA‑256 detected – reusing previous download`);
      const prev = JSON.parse(fs.readFileSync(dupFile, 'utf8'));
      // Only reuse when the earlier WebP is still present.
      if (prev.cachePath && fs.existsSync(prev.cachePath)) {
        return {
          cachePath: prev.cachePath,
          skip: true,
          manifestEntry: {
            ...prev.manifestEntry,
            file_path: prev.cachePath,
          },
        };
      }
    }

    // Record this hash with full metadata for future dedup
    const manifestEntry = {
      source_url: imageUrl,
      creator: 'Unknown',                  // will be filled from extmetadata
      license: 'Unknown',
      attribution: 'Unknown',
      width,
      height,
      file_path: cachePath,
      file_url: `/images/${kind}s/${safeName}.webp`,
      metadata: { width, height, contentType: resp.headers.get('content-type'), sha256: hash },
    };

    // --- Optimize to WebP and persist cache metadata for idempotent reruns ---
    const optimized = await sharp(buffer)
      .resize(dimensions.width, dimensions.height, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 80 })
      .toBuffer();
    fs.writeFileSync(cachePath, optimized);
    fs.writeFileSync(manifestEntryPath, JSON.stringify(manifestEntry, null, 2));
    fs.writeFileSync(dupFile, JSON.stringify({ cachePath, hash, manifestEntry }));

    return { cachePath, skip: false, manifestEntry };
  } catch (err) {
    console.error(`Error processing ${imageUrl}:`, err.message);
    return { cachePath: null, skip: true, error: err.message };
  }
}

// =========================================================================
// PIPELINE STATE (shared between destinations and stays)
// =========================================================================

const assignments = {
  destinations: {},
  stays: {},
};

// =========================================================================
// MAIN PIPELINE
// =========================================================================

async function runPipeline(dryRun = true) {
  console.log(`=== TAHEN Image Pipeline (dry‑run = ${dryRun}) ===\n`);

  assignments.destinations = {};
  assignments.stays = {};

  if (!dryRun) {
    if (!fs.existsSync(OUTPUT_DIR)) fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    if (!fs.existsSync(MANIFEST_PATH)) fs.writeFileSync(MANIFEST_PATH, '{}');
    if (!fs.existsSync(DEDUP_DIR)) fs.mkdirSync(DEDUP_DIR, { recursive: true });
  }

  // ---- DESTINATIONS ----
  console.log('--- Destination Images ---');
  for (const dest of DESTINATIONS) {
    console.log(`\nSearching for: ${dest.name}`);
    const outputName = slugify(dest.name);
    const destDir = path.join(OUTPUT_DIR, 'destinations');
    if (!dryRun && !fs.existsSync(destDir)) fs.mkdirSync(destDir, { recursive: true });

    let bestImage = null;

    try {
      // Search using the destination name; we ask for 3 candidates and filter.
      console.log('  → Wikimedia Commons search…');
      const pinned = dryRun ? null : VERIFIED_CANDIDATES.get(dest.id);
      const wikiData = (dryRun || pinned)
        ? await fetchWikiImages(dest.name, 3, 'destination', pinned)
        : [];
      for (const w of wikiData) {
        if (!w.url) continue;
        console.log(`    ✓ ${w.title} – ${w.license} – ${w.width}x${w.height} – ${w.attribution?.substring(0,50)}${w.attribution.length>50?'…':' '}`);

        await new Promise(r => setTimeout(r, 2000));

        const result = await downloadAndOptimize(w.url, destDir, 'destination', dryRun, outputName);
        if (result.manifestEntry && !result.error) {
          assignments.destinations[dest.id] = {
            filePath: result.cachePath,
            fileUrl: result.manifestEntry.file_url,
            sourceUrl: w.url,
            creator: w.artist || 'Unknown',
            license: w.license,
            licenseUrl: w.licenseUrl || w.descriptionurl || null,
            attribution: w.attribution,
            width: result.manifestEntry.width || w.width,
            height: result.manifestEntry.height || w.height,
            metadata: result.manifestEntry.metadata,
          };
          console.log(`    ↳ ${dryRun ? 'Proposed' : 'Saved'}: ${outputName}.webp (${w.width}x${w.height})`);
          console.log(`    ↳ Attribution: ${assignments.destinations[dest.id].attribution}`);
          bestImage = assignments.destinations[dest.id];
          break;
        }
      }
    } catch (e) {
      console.error(`    ✗ Wikimedia error:`, e.message);
    }

    if (!bestImage) {
      console.log(`    ⊘ No acceptable image found`);
      assignments.destinations[dest.id] = {
        filePath: null,
        fileUrl: null,
        sourceUrl: null,
        creator: null,
        license: null,
        licenseUrl: null,
        attribution: `No free-license image found for ${dest.name}.`,
        width: IMAGE_SIZES.destination.width,
        height: IMAGE_SIZES.destination.height,
      };
    }
  }

  // ---- STAYS ----
  console.log('\n--- Stay Images ---');
  for (const stay of STAYS) {
    console.log(`\nSearching for: ${stay.title} (dest ${stay.destination_id})`);
    const outputName = stay.id;
    const stayDir = path.join(OUTPUT_DIR, 'stays');
    if (!dryRun && !fs.existsSync(stayDir)) fs.mkdirSync(stayDir, { recursive: true });

    let bestImage = null;

    try {
      // Search by real destination + architectural type, not the fictional stay title.
      const destName = DESTINATIONS.find(d => d.id === stay.destination_id)?.name || '';
      const query = `${destName} ${stay.type_hint}`.trim();
      console.log(`  → Wikimedia Commons search (query: "${query}")…`);
      const pinned = dryRun ? null : VERIFIED_CANDIDATES.get(stay.id);
      const wikiData = (dryRun || pinned)
        ? await fetchWikiImages(query, 3, 'stay', pinned)
        : [];
      for (const w of wikiData) {
        if (!w.url) continue;
        console.log(`    ✓ ${w.title} – ${w.license} – ${w.width}x${w.height} – ${w.attribution?.substring(0,50)}${w.attribution.length>50?'…':' '}`);

        await new Promise(r => setTimeout(r, 2000));

        const result = await downloadAndOptimize(w.url, stayDir, 'stay', dryRun, outputName);
        if (result.manifestEntry && !result.error) {
          assignments.stays[stay.id] = {
            filePath: result.cachePath,
            fileUrl: result.manifestEntry.file_url,
            sourceUrl: w.url,
            creator: w.artist || 'Unknown',
            license: w.license,
            licenseUrl: w.licenseUrl || w.descriptionurl || null,
            attribution: w.attribution,
            width: result.manifestEntry.width || w.width,
            height: result.manifestEntry.height || w.height,
            metadata: result.manifestEntry.metadata,
          };
          console.log(`    ↳ ${dryRun ? 'Proposed' : 'Saved'}: ${outputName}.webp (${w.width}x${w.height})`);
          console.log(`    ↳ Attribution: ${assignments.stays[stay.id].attribution}`);
          bestImage = assignments.stays[stay.id];
          break;
        }
      }
    } catch (e) {
      console.error(`    ✗ Wikimedia error:`, e.message);
    }

    if (!bestImage) {
      console.log(`    ⊘ No acceptable image found`);
      assignments.stays[stay.id] = {
        filePath: null,
        fileUrl: null,
        sourceUrl: null,
        creator: null,
        license: null,
        licenseUrl: null,
        attribution: `No free-license image found for ${stay.title}.`,
        width: IMAGE_SIZES.stay.width,
        height: IMAGE_SIZES.stay.height,
      };
    }
  }

  // === GENERATE COMBINED MANIFEST ===
  const manifest = {
    generated: new Date().toISOString(),
    destinations: assignments.destinations,
    stays: assignments.stays,
  };

  if (!dryRun) {
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    console.log(`\n=== Manifest written to: ${MANIFEST_PATH} ===`);
  } else {
    console.log('\n=== Dry-run: manifest not written ===');
  }

  // === SUMMARY ===
  const totalDestImg = Object.values(assignments.destinations).filter(d => d.filePath).length;
  const totalStayImg = Object.values(assignments.stays).filter(s => s.filePath).length;
  const total = totalDestImg + totalStayImg;
  const withAttribution = Object.values(assignments.destinations)
    .filter(d => d.attribution && !d.attribution.startsWith('No free'))
    .length +
    Object.values(assignments.stays)
      .filter(s => s.attribution && !s.attribution.startsWith('No free')).length;

  console.log(`\n=== Pipeline Summary ===`);
  console.log(`Destinations processed: ${DESTINATIONS.length}`);
  console.log(`Stays processed: ${STAYS.length}`);
  console.log(`Images successfully downloaded: ${total}`);
  console.log(`With attribution text: ${withAttribution}`);
  console.log(`Missing/no free image: ${DESTINATIONS.length + STAYS.length - total}`);
  console.log(`Manifest: ${MANIFEST_PATH}`);
  console.log(`Images in: ${OUTPUT_DIR}`);
}

// =========================================================================
// EXPORT for manual testing
// =========================================================================

export { runPipeline, fetchWikiImages, downloadAndOptimize, normalizeLicense, parseExtMetadata, MIN_DIMS, IMAGE_SIZES, ACCEPTABLE_LICENSES };

// =========================================================================
// IMMEDIATE TEST (small – one destination + one stay)
// =========================================================================

// Auto-run only when invoked directly; importing the module has no side effects.
const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMain) {
  (async () => {
    console.log('--- DRY RUN (no files written, no downloads) ---\n');
    await runPipeline(true /* dry-run */);
    console.log('\n--- Dry run complete ---');
  })();
}