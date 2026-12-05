/**
 * One-time bake: real OpenStreetMap geometry for central Arad → src/data/arad-osm.json
 * (buildings, roads, Mureș water, Cetatea Aradului). Zero runtime API calls.
 *   node scripts/fetch-arad-osm.mjs            (uses scripts/.cache if present)
 *   node scripts/fetch-arad-osm.mjs --refresh  (re-download from Overpass)
 * Data © OpenStreetMap contributors, ODbL.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { bake } from './osm-bake.mjs';

const BBOX = [46.1585, 21.307, 46.1835, 21.341]; // south, west, north, east
const ORIGIN = { lat: 46.1725, lon: 21.324 };
const FORT = { lat: 46.171, lon: 21.3319 };
const PALAT = { lat: 46.1754, lon: 21.3193 };
const MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];
const CACHE = new URL('./.cache/arad-osm-raw.json', import.meta.url);
const OUT = new URL('../src/data/arad-osm.json', import.meta.url);

const near = `(around:800,${FORT.lat},${FORT.lon})`;
const QUERY = `[out:json][timeout:120][bbox:${BBOX.join(',')}];
(
  way["building"];
  relation["building"];
  way["highway"~"^(primary|secondary|tertiary|residential|unclassified|trunk)(_link)?$"];
  way["natural"="water"];
  relation["natural"="water"];
  way["waterway"="riverbank"];
  relation["waterway"="riverbank"];
  way["waterway"="river"];
  way["historic"="fort"];
  relation["historic"="fort"];
  way["barrier"="city_wall"];
  way["man_made"="embankment"];
  way["fortification_type"];
  way${near}["historic"];
  relation${near}["historic"];
  way${near}["barrier"~"wall"];
  way${near}["natural"~"^(scarp|cliff|earth_bank)$"];
  way${near}["man_made"~"^(dyke|embankment)$"];
  way${near}["landuse"="military"];
);
out geom;`; // body + geometry: relation members must carry their own way geometry

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const BACKOFF = [0, 8000, 20000, 40000]; // public Overpass asks for exponential backoff when busy

async function download() {
  let lastError;
  for (const [round, wait] of BACKOFF.entries()) {
    if (wait) {
      console.log(`  all mirrors busy — retrying in ${wait / 1000}s (round ${round + 1}/${BACKOFF.length})`);
      await sleep(wait);
    }
    const hit = await tryMirrors((err) => (lastError = err));
    if (hit) return hit;
  }
  throw new Error(`All Overpass mirrors failed: ${lastError?.message}`);
}

async function tryMirrors(onError) {
  for (const url of MIRRORS) {
    try {
      console.log(`→ Overpass: ${url}`);
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'PunctualVideo-site-bake/1.0 (punctual.video)',
        },
        body: `data=${encodeURIComponent(QUERY)}`,
        signal: AbortSignal.timeout(100000),
      });
      const body = await res.text();
      if (!res.ok || !body.trimStart().startsWith('{')) {
        // Overpass reports query/runtime errors as HTML/XML — surface the readable part
        const msg = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 400);
        throw new Error(`HTTP ${res.status} — ${msg}`);
      }
      const json = JSON.parse(body);
      if (!Array.isArray(json.elements) || json.elements.length < 100) {
        throw new Error(`suspiciously small response (${json.elements?.length ?? 0} elements)`);
      }
      // relations must arrive with member geometry, otherwise the river / courtyards are lost
      const rels = json.elements.filter((e) => e.type === 'relation');
      if (rels.length && !rels.some((e) => (e.members || []).some((m) => m.geometry))) {
        throw new Error('relations returned without member geometry');
      }
      return { json, url };
    } catch (err) {
      onError(err);
      console.warn(`  failed: ${String(err.message).slice(0, 160)}`);
    }
  }
  return null;
}

async function loadRaw() {
  if (!process.argv.includes('--refresh')) {
    try {
      const cached = JSON.parse(await readFile(CACHE, 'utf8'));
      console.log(`✓ using cached Overpass response (${cached.elements.length} elements)`);
      return cached;
    } catch {
      /* no cache yet */
    }
  }
  const { json, url } = await download();
  json.__source = url;
  await mkdir(new URL('./.cache/', import.meta.url), { recursive: true });
  await writeFile(CACHE, JSON.stringify(json));
  console.log(`✓ downloaded ${json.elements.length} elements from ${url}`);
  return json;
}

const raw = await loadRaw();
const data = bake(raw, { BBOX, ORIGIN, FORT, PALAT });
const text = JSON.stringify(data);
await mkdir(new URL('../src/data/', import.meta.url), { recursive: true });
await writeFile(OUT, text);

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
console.log(`\n✓ wrote src/data/arad-osm.json — ${kb(text.length)} (gzip ${kb(gzipSync(text).length)})`);
console.log(JSON.stringify(data.meta.counts));
console.log('landmarks:', JSON.stringify(data.landmarks));
