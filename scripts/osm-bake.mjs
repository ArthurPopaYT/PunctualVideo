/** Raw Overpass JSON → compact scene data (see fetch-arad-osm.mjs). 1 unit = 10 m. */
import { area, centroid, clean, clipRing, flat, inside, makeProjector, r2, rdp, stitch } from './osm-utils.mjs';

const ROAD_CLASS = { trunk: 0, primary: 0, secondary: 1, tertiary: 2, residential: 3, unclassified: 3 };
const LOW = /^(garage|garages|shed|hut|roof|carport|kiosk|greenhouse|service)$/;

function buildingHeight(t, id) {
  const h = parseFloat(t.height);
  if (Number.isFinite(h) && h > 0) return Math.min(60, Math.max(3, h));
  const lv = parseFloat(t['building:levels']);
  if (Number.isFinite(lv) && lv > 0) return Math.min(60, lv * 3.4);
  if (LOW.test(t.building)) return 3;
  return 9 + ((id % 71) / 70) * 7; // 9–16 m historic urban default, stable per OSM id
}

export function bake(raw, { BBOX, ORIGIN, FORT, PALAT }) {
  const project = makeProjector(ORIGIN, 10);
  const P = (ll) => project(ll[0], ll[1]);
  const ll = (g) => (g ? g.map((n) => [n.lat, n.lon]) : []);
  const [minX, maxZ] = project(BBOX[0], BBOX[1]);
  const [maxX, minZ] = project(BBOX[2], BBOX[3]);
  const M = 25; // clip margin (units) so water/roads run slightly past the frame
  const box = [minX - M, minZ - M, maxX + M, maxZ + M];
  const fortC = project(FORT.lat, FORT.lon);
  const palatC = project(PALAT.lat, PALAT.lon);

  const b = [];
  const r = [];
  const w = [];
  const f = [];
  const names = [];
  const bridges = [];
  const boulevard = [];
  const tagStats = {};

  const addBuilding = (t, id, outerLL, innersLL) => {
    const outer = clean(outerLL.map(P), true);
    if (outer.length < 3 || area(outer) < 0.12) return; // < 12 m² (sheds, kiosks)
    const c = centroid(outer);
    if (c[0] < box[0] || c[0] > box[2] || c[1] < box[1] || c[1] > box[3]) return;
    const holes = innersLL
      .map((h) => clean(h.map(P), true))
      .filter((h) => h.length >= 3 && area(h) > 0.2 && inside(h[0], outer));
    names.push(t.name || '');
    b.push([r2(buildingHeight(t, id) / 10), flat(outer), ...holes.map(flat)]);
  };
  const addWater = (outerLL, innersLL) => {
    const outer = clipRing(clean(outerLL.map(P), true, 0.04), box);
    if (outer.length < 3 || area(outer) < 2) return;
    const holes = innersLL
      .map((h) => clipRing(clean(h.map(P), true, 0.04), box))
      .filter((h) => h.length >= 3 && area(h) > 1);
    w.push([flat(outer), ...holes.map(flat)]);
  };
  const addFort = (t, lineLL) => {
    const pts = rdp(clean(lineLL.map(P), false), 0.03);
    if (pts.length < 2) return;
    const c = centroid(pts);
    if (Math.hypot(c[0] - fortC[0], c[1] - fortC[1]) > 85) return; // keep the fortress, not river dykes
    const key = ['historic', 'barrier', 'man_made', 'natural', 'landuse', 'fortification_type']
      .filter((k) => t[k])
      .map((k) => `${k}=${t[k]}`)
      .join(',');
    tagStats[key] = (tagStats[key] || 0) + 1;
    f.push(flat(pts));
  };

  for (const el of raw.elements) {
    const t = el.tags || {};
    if (el.type === 'way') {
      const pts = ll(el.geometry);
      if (pts.length < 2) continue;
      if (t.building) addBuilding(t, el.id, pts, []);
      else if (t.highway) {
        let cls = ROAD_CLASS[t.highway.replace('_link', '')];
        if (cls === undefined) continue;
        const line = rdp(clean(pts.map(P), false), 0.06);
        if (line.length < 2) continue;
        const name = t.name || '';
        // the city's signature arteries always render as primary veins
        if (/Revolu[țt]iei|Podul Traian|Podul Decebal/i.test(name)) cls = 0;
        if (/Bulevardul Revolu[țt]iei/i.test(name)) boulevard.push(...line);
        const bridge = t.bridge && t.bridge !== 'no' ? 1 : 0;
        r.push([cls, bridge, flat(line)]);
        if (bridge && cls <= 1) {
          const m = line[Math.floor(line.length / 2)];
          bridges.push({ x: r2(m[0]), z: r2(m[1]), n: t.name || t['bridge:name'] || '' });
        }
      } else if (t.natural === 'water' || t.waterway === 'riverbank') addWater(pts, []);
      else if (t.waterway === 'river') continue; // centre-line only — polygons carry the shape
      else addFort(t, pts);
    } else if (el.type === 'relation') {
      const members = (el.members || []).filter((m) => m.type === 'way' && m.geometry);
      const outers = stitch(members.filter((m) => m.role !== 'inner').map((m) => ll(m.geometry)));
      const inners = stitch(members.filter((m) => m.role === 'inner').map((m) => ll(m.geometry)));
      for (const o of outers) {
        if (t.building) addBuilding(t, el.id, o, inners);
        else if (t.natural === 'water' || t.waterway === 'riverbank') addWater(o, inners);
        else addFort(t, o);
      }
    }
  }

  // Landmark: Palatul Administrativ = named building, else nearest footprint to the given coordinate
  let palatIdx = names.findIndex((n) => /Palatul Administrativ|Prim[ăa]ria/i.test(n));
  if (palatIdx < 0) {
    let best = Infinity;
    b.forEach((bl, i) => {
      const d = Math.hypot(bl[1][0] - palatC[0], bl[1][1] - palatC[1]);
      if (d < best) {
        best = d;
        palatIdx = i;
      }
    });
  }
  const pr = b[palatIdx][1];
  const ring = [];
  for (let i = 0; i < pr.length; i += 2) ring.push([pr[i], pr[i + 1]]);
  const pc = centroid(ring);

  // Bulevardul Revoluției centre-line, north → south (points binned along z, x averaged)
  const axis = [];
  if (boulevard.length) {
    const zs = boulevard.map((p) => p[1]);
    const z0 = Math.min(...zs);
    const z1 = Math.max(...zs);
    const bins = 9;
    for (let k = 0; k < bins; k++) {
      const lo = z0 + ((z1 - z0) * k) / bins;
      const hi = z0 + ((z1 - z0) * (k + 1)) / bins;
      const inBin = boulevard.filter((p) => p[1] >= lo && p[1] <= hi);
      if (inBin.length) axis.push([r2(inBin.reduce((s, p) => s + p[0], 0) / inBin.length), r2((lo + hi) / 2)]);
    }
  }

  return {
    meta: {
      source: 'OpenStreetMap contributors (ODbL) via Overpass API',
      endpoint: raw.__source || 'cache',
      fetched: raw.osm3s?.timestamp_osm_base || new Date().toISOString(),
      origin: ORIGIN,
      bbox: BBOX,
      metresPerUnit: 10,
      bounds: [r2(minX), r2(minZ), r2(maxX), r2(maxZ)],
      counts: { buildings: b.length, roads: r.length, water: w.length, fort: f.length, fortTags: tagStats },
    },
    landmarks: {
      palat: { x: r2(pc[0]), z: r2(pc[1]), i: palatIdx, name: names[palatIdx] },
      fort: { x: r2(fortC[0]), z: r2(fortC[1]) },
      bridges,
      revolutiei: axis,
    },
    b,
    r,
    w,
    f,
  };
}
