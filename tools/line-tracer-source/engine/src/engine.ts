// Line Tracer engine: builds a double-track Subway Builder line from OpenStreetMap route data.
// Pure functions only (no file or UI access) so it runs the same in the app and in Node tests.

export type LngLat = [number, number];
export type FeatureKind = 'bridge' | 'tunnel' | 'crossing';

export interface OsmData {
  elements: any[];
  ways: Map<number, any>;
  nodes: Map<number, any>;
  routes: RouteInfo[];
}
export interface RouteInfo { id: number; name: string; ref: string; from: string; to: string; stopCount: number; wayCount: number; }
export interface Stop { key: string; name: string; nameJa: string; source: string; pos: number; lngLat: LngLat; off?: number; }
export interface Feature {
  id: string; kind: FeatureKind; start: number; end: number; length: number; label: string;
  osmLevel: number; level: number;             // level is what the user chose (metres)
  existingElevation?: number;                  // crossings only
}
export interface StationPlan {
  name: string; nameJa: string; key?: string; centre: number; length: number; a: number; b: number;
  lateral: number; platformSource: string; level: number;
}
export interface Options {
  /** Which track trains run on, seen in their direction of travel. Left when missing (plans from before 1.8.0). */
  drivingSide?: 'left' | 'right';
  routeId: number; fromStop: number; toStop: number;
  trackType: string;          // 'auto' or a vanilla track type id
  spacing: number;            // centre to centre (m), set from the track type
  maxGrade: number;           // percent
  bridgeLevel: number;        // default level for bridges (m)
  tunnelLevel: number;        // default level for tunnels (m)
  crossingClearance: number;  // m above/below existing track at a crossing
  defaultStationLength: number;
  minStationLength: number;
  maxStationLength: number;
  carLength: number;
  centreOnPlatforms: boolean;
  scissorsAtEnds: boolean;
  smoothing: number;          // gaussian sigma (m)
  maxTrackLength: number;
}
export const DEFAULT_OPTIONS: Omit<Options, 'routeId' | 'fromStop' | 'toStop'> = {
  trackType: 'auto', spacing: 0, maxGrade: 2.4, bridgeLevel: 5, tunnelLevel: -5, crossingClearance: 5,
  defaultStationLength: 100, minStationLength: 60, maxStationLength: 400, carLength: 20,
  centreOnPlatforms: true, scissorsAtEnds: true, smoothing: 8, maxTrackLength: 300,
};

// ---------- vanilla track types (game 1.8.4) ----------
// Centre-to-centre spacing is the game's TRACK_WIDTH (1.435 m) plus the train type's parallelTrackSpacing.
export const VANILLA_TRACKS: Record<string, { label: string; spacing: number; minTurnRadius: number; maxSlope: number }> = {
  'heavy-metro': { label: 'Heavy metro', spacing: 1.435 + 3.81, minTurnRadius: 29, maxSlope: 5.5 },
  'light-rail': { label: 'Light rail', spacing: 1.435 + 3.22, minTurnRadius: 25, maxSlope: 7 },
  'commuter-rail': { label: 'Commuter rail (electrified)', spacing: 1.435 + 4.27, minTurnRadius: 88, maxSlope: 3.5 },
  'commuter-rail-diesel': { label: 'Commuter rail (not electrified)', spacing: 1.435 + 4.27, minTurnRadius: 88, maxSlope: 3.5 },
};

/** Metros use heavy metro; trams, people movers and light rail use light rail; trains use commuter rail,
 *  electrified or not by the ways' electrified tags (electrified when the tags are missing). */
export function chooseTrackType(osm: OsmData, routeId: number, ch: Chain, S0: number, S1: number): { id: string; reason: string } {
  const rel = osm.elements.find(e => e.type === 'relation' && e.id === routeId);
  const route = rel?.tags?.route ?? '';
  if (route === 'subway') return { id: 'heavy-metro', reason: 'route is a metro (route=subway)' };
  if (['light_rail', 'tram', 'monorail'].includes(route)) return { id: 'light-rail', reason: `route=${route}` };
  let yes = 0, no = 0;
  for (let i = 1; i < ch.pts.length; i++) {
    const a = ch.cum[i - 1], b = ch.cum[i];
    if (b <= S0 || a >= S1) continue;
    const e = ch.tags[i]?.electrified;
    if (!e) continue;
    if (e === 'no') no += b - a; else yes += b - a;
  }
  if (!yes && !no) return { id: 'commuter-rail', reason: `route=${route || 'train'}, no electrification tags (assumed electrified)` };
  return no > yes
    ? { id: 'commuter-rail-diesel', reason: `route=${route || 'train'}, OSM marks it not electrified` }
    : { id: 'commuter-rail', reason: `route=${route || 'train'}, OSM marks it electrified` };
}

// ---------- geometry helpers (local metric frame) ----------
export interface Frame { lng0: number; lat0: number; kx: number; ky: number; }
export function makeFrame(lng0: number, lat0: number): Frame {
  return { lng0, lat0, kx: Math.cos(lat0 * Math.PI / 180) * 111320, ky: 110574 };
}
export const toXY = (f: Frame, p: LngLat): [number, number] => [(p[0] - f.lng0) * f.kx, (p[1] - f.lat0) * f.ky];
export const toLL = (f: Frame, q: [number, number]): LngLat => [q[0] / f.kx + f.lng0, q[1] / f.ky + f.lat0];
const r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const rnd = (f: Frame, q: [number, number]): LngLat => { const p = toLL(f, q); return [r6(p[0]), r6(p[1])]; };
export const dist = (a: number[], b: number[]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const uuid = (): string => {
  const b = new Uint8Array(16);
  const c: any = (globalThis as any).crypto;
  if (c?.getRandomValues) c.getRandomValues(b); else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
  const h = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

/** Station naming: Hepburn, dashes to spaces, every word capitalised, macrons removed. */
export function formatStationName(raw: string): string {
  const plain = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[‐‑–—-]/g, ' ');
  return plain.split(/\s+/).filter(Boolean).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
}
function romanName(tags: any): string {
  return tags?.['name:en'] || tags?.['name:ja-Latn'] || tags?.['name:ja_rm'] || tags?.name || '';
}

// ---------- OSM parsing ----------
export function parseOsm(json: any): OsmData {
  const elements: any[] = json?.elements;
  if (!Array.isArray(elements)) throw new Error('This file is not Overpass JSON (no "elements" list).');
  const ways = new Map<number, any>(), nodes = new Map<number, any>();
  for (const e of elements) { if (e.type === 'way') ways.set(e.id, e); if (e.type === 'node') nodes.set(e.id, e); }
  // services first; relations that only describe the infrastructure (route=railway) are listed when there is nothing else
  const rels = elements.filter(e => e.type === 'relation' && Array.isArray(e.members));
  const services = rels.filter(e => ['train', 'subway', 'light_rail', 'tram', 'monorail', 'funicular'].includes(e.tags?.route));
  const routes: RouteInfo[] = (services.length ? services : rels.filter(e => ['railway', 'tracks'].includes(e.tags?.route)))
    .map(e => ({
      id: e.id, name: e.tags['name:en'] || e.tags.name || `Relation ${e.id}`, ref: e.tags.ref || '',
      from: e.tags.from || '', to: e.tags.to || '',
      stopCount: e.members.filter((m: any) => m.role?.startsWith('stop')).length,
      wayCount: e.members.filter((m: any) => m.type === 'way' && (m.role === '' || m.role === 'main')).length,
    }));
  return { elements, ways, nodes, routes };
}

function wayRef(m: any): number { return typeof m.ref === 'number' ? m.ref : parseInt(String(m.ref).replace(/\D/g, ''), 10); }
function memberGeometry(osm: OsmData, m: any): LngLat[] | null {
  if (Array.isArray(m.geometry)) return m.geometry.map((g: any) => [g.lon, g.lat] as LngLat);
  const w = osm.ways.get(wayRef(m));
  if (w?.geometry) return w.geometry.map((g: any) => [g.lon, g.lat] as LngLat);
  if (w?.nodes) { const pts = w.nodes.map((n: number) => osm.nodes.get(n)).filter(Boolean); if (pts.length === w.nodes.length) return pts.map((n: any) => [n.lon, n.lat]); }
  return null;
}

export interface Chain { frame: Frame; pts: [number, number][]; cum: number[]; tags: any[]; total: number; gaps: number[]; wayIds: number[];
  /** track graph points along the trace */ verts?: number[];
  /** network mode: half the real distance between the up and down tracks, per point */ half?: number[]; }

export const RAIL_KINDS = new Set(['rail', 'subway', 'light_rail', 'narrow_gauge', 'monorail', 'tram', 'funicular', 'preserved']);

class Heap { a: [number, number][] = []; push(x: [number, number]) { const a = this.a; a.push(x); let i = a.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a; const top = a[0]; const last = a.pop()!; if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; }
  get size() { return this.a.length; } }

// ---------- indexes built once per data set ----------
/** Coarse lng/lat grid for "what is near here" questions. */
class Grid<T> {
  cells = new Map<string, T[]>();
  constructor(public cell: number) {}
  add(item: T, minLng: number, minLat: number, maxLng: number, maxLat: number) {
    const c = this.cell;
    for (let x = Math.floor(minLng / c); x <= Math.floor(maxLng / c); x++) for (let y = Math.floor(minLat / c); y <= Math.floor(maxLat / c); y++) {
      const k = `${x},${y}`; const l = this.cells.get(k); if (l) l.push(item); else this.cells.set(k, [item]);
    }
  }
  near(lng: number, lat: number, r: number): T[] {
    const c = this.cell, out = new Set<T>();
    for (let x = Math.floor((lng - r) / c); x <= Math.floor((lng + r) / c); x++) for (let y = Math.floor((lat - r) / c); y <= Math.floor((lat + r) / c); y++) for (const it of this.cells.get(`${x},${y}`) ?? []) out.add(it);
    return [...out];
  }
}
interface Shape { e: any; ll: LngLat[] }
interface TrackNet {
  lng: number[]; lat: number[]; vid: Map<string, number>;
  adj: { to: number; len: number; way: number }[][];
  wayVerts: Map<number, number[]>; wayTags: Map<number, any>;
}
interface OsmIndex { platforms: Grid<Shape>; rails: Grid<Shape>; stations: Grid<any>; tramStops: Grid<any>; relations: Map<number, any>; net: TrackNet }
const INDEX = new WeakMap<OsmData, OsmIndex>();
const metres = (a: LngLat, b: LngLat) => { const k = Math.cos(((a[1] + b[1]) / 2) * Math.PI / 180) * 111320; return Math.hypot((a[0] - b[0]) * k, (a[1] - b[1]) * 110574); };
const bboxOf = (ll: LngLat[]) => { let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity; for (const p of ll) { if (p[0] < a) a = p[0]; if (p[1] < b) b = p[1]; if (p[0] > c) c = p[0]; if (p[1] > d) d = p[1]; } return [a, b, c, d] as const; };

export function osmIndex(osm: OsmData): OsmIndex {
  const have = INDEX.get(osm); if (have) return have;
  const platforms = new Grid<Shape>(0.005), rails = new Grid<Shape>(0.005), stations = new Grid<any>(0.01), tramStops = new Grid<any>(0.01);
  const relations = new Map<number, any>();
  const net: TrackNet = { lng: [], lat: [], vid: new Map(), adj: [], wayVerts: new Map(), wayTags: new Map() };
  const vert = (p: LngLat) => { const k = `${Math.round(p[0] * 1e7)},${Math.round(p[1] * 1e7)}`; let i = net.vid.get(k); if (i === undefined) { i = net.lng.length; net.vid.set(k, i); net.lng.push(p[0]); net.lat.push(p[1]); net.adj.push([]); } return i; };
  const addWay = (id: number, ll: LngLat[], tags: any) => {
    if (net.wayVerts.has(id) || ll.length < 2) return;
    const vs: number[] = []; let prev = -1;
    for (const p of ll) { const v = vert(p); if (v !== prev) { if (prev >= 0) { const len = metres([net.lng[prev], net.lat[prev]], p); net.adj[prev].push({ to: v, len, way: id }); net.adj[v].push({ to: prev, len, way: id }); } vs.push(v); prev = v; } }
    net.wayVerts.set(id, vs); net.wayTags.set(id, tags ?? {});
  };
  const addStation = (e: any, ll: LngLat[]) => { const [a, b, c, d] = bboxOf(ll); const lon = (a + c) / 2, lat = (b + d) / 2; stations.add({ id: e.id, lon, lat, tags: e.tags }, lon, lat, lon, lat); };
  for (const e of osm.elements) {
    if (e.type === 'relation') {
      relations.set(e.id, e); const t = e.tags ?? {};
      const outer = (e.members ?? []).filter((m: any) => m.type === 'way' && m.role !== 'inner' && Array.isArray(m.geometry)).map((m: any) => m.geometry.filter(Boolean).map((g: any) => [g.lon, g.lat] as LngLat)).filter((g: LngLat[]) => g.length > 1);
      // platforms and station areas drawn as several outlines
      if (outer.length && (t.railway === 'platform' || (t.public_transport === 'platform' && !t.route))) for (const ll of outer) { const [a, b, c, d] = bboxOf(ll); platforms.add({ e, ll }, a, b, c, d); }
      if (outer.length && ['station', 'halt'].includes(t.railway)) addStation(e, outer.flat());
      continue;
    }
    if (e.type === 'node') { if (['station', 'halt'].includes(e.tags?.railway)) stations.add(e, e.lon, e.lat, e.lon, e.lat); if (e.tags?.railway === 'tram_stop') tramStops.add(e, e.lon, e.lat, e.lon, e.lat); continue; }
    if (e.type !== 'way' || !e.geometry) continue;
    const t = e.tags ?? {}; const ll: LngLat[] = e.geometry.map((g: any) => [g.lon, g.lat]);
    const [a, b, c, d] = bboxOf(ll);
    if (t.railway === 'platform' || t.public_transport === 'platform' || t.railway === 'platform_edge') platforms.add({ e, ll }, a, b, c, d);
    if (['station', 'halt'].includes(t.railway)) addStation(e, ll);
    if (RAIL_KINDS.has(t.railway)) { rails.add({ e, ll }, a, b, c, d); addWay(e.id, ll, t); }
  }
  // relation members outside the exported area still come with their own geometry
  for (const r of relations.values()) for (const m of r.members ?? []) if (m.type === 'way' && Array.isArray(m.geometry)) addWay(wayRef(m), m.geometry.map((g: any) => [g.lon, g.lat]), osm.ways.get(wayRef(m))?.tags ?? {});
  const idx = { platforms, rails, stations, tramStops, relations, net };
  INDEX.set(osm, idx);
  return idx;
}

/** Traces the route through the track network: the relation's own ways are cheapest, other track
 *  in the data can fill holes in the relation, and short jumps bridge gaps where no track is mapped.
 *  Turns sharper than 60 degrees are not allowed, so the path cannot double back through a junction. */
export function buildChain(osm: OsmData, routeId: number, frameIn?: Frame, viaStops = false): Chain {
  const ix = osmIndex(osm), net = ix.net;
  const rel = ix.relations.get(routeId);
  if (!rel) throw new Error('Route not found in the data.');
  const memberIds = new Set<number>(rel.members.filter((m: any) => m.type === 'way' && ['', 'main', 'forward', 'backward'].includes(m.role ?? '')).map(wayRef));
  const memberV = new Set<number>();
  for (const id of memberIds) for (const v of net.wayVerts.get(id) ?? []) memberV.add(v);
  if (!memberV.size) throw new Error('None of the route\'s track has geometry. Export with "out geom;".');
  let lng0 = 0, lat0 = 0; for (const v of memberV) { lng0 += net.lng[v]; lat0 += net.lat[v]; }
  const frame = frameIn ?? makeFrame(lng0 / memberV.size, lat0 / memberV.size);
  const xyCache = new Map<number, [number, number]>();
  const XY = (v: number) => { let p = xyCache.get(v); if (!p) { p = toXY(frame, [net.lng[v], net.lat[v]]); xyCache.set(v, p); } return p; };
  const isMember = (w: number) => memberIds.has(w);

  // dead ends of the relation's own track, bridged to the nearest other part of it within 2 km
  const extra = new Map<number, { to: number; len: number; way: number }[]>();
  const addExtra = (a: number, b: number, len: number) => { for (const [x, y] of [[a, b], [b, a]]) (extra.get(x) ?? extra.set(x, []).get(x)!).push({ to: y, len, way: -1 }); };
  const mGrid = new Map<string, number[]>(); const C = 400;
  for (const v of memberV) { const p = XY(v); const k = `${Math.floor(p[0] / C)},${Math.floor(p[1] / C)}`; (mGrid.get(k) ?? mGrid.set(k, []).get(k)!).push(v); }
  const ends = [...memberV].filter(v => net.adj[v].filter(e => isMember(e.way)).length === 1);
  for (const e of ends) {
    const reach = new Set<number>([e]); let front = [e];
    for (let s = 0; s < 60 && front.length; s++) { const nx: number[] = []; for (const f of front) for (const x of net.adj[f]) if (isMember(x.way) && !reach.has(x.to)) { reach.add(x.to); nx.push(x.to); } front = nx; }
    const p = XY(e); const cx = Math.floor(p[0] / C), cy = Math.floor(p[1] / C);
    let best = -1, bd = 2000;
    for (let gx = cx - 5; gx <= cx + 5; gx++) for (let gy = cy - 5; gy <= cy + 5; gy++) for (const j of mGrid.get(`${gx},${gy}`) ?? []) {
      if (reach.has(j)) continue; const d = dist(p, XY(j)); if (d < bd) { bd = d; best = j; }
    }
    if (best >= 0) addExtra(e, best, bd);
  }

  // start and end: first and last stop in relation order that sit on the route's track
  const snap = (ll: LngLat) => { const p = toXY(frame, ll); const cx = Math.floor(p[0] / C), cy = Math.floor(p[1] / C); let best = -1, bd = 250;
    for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) for (const j of mGrid.get(`${gx},${gy}`) ?? []) { const d = dist(p, XY(j)); if (d < bd) { bd = d; best = j; } } return best; };
  const snapped: number[] = [];
  for (const m of rel.members) {
    if (m.type !== 'node' || !m.role?.startsWith('stop')) continue;
    const nd = osm.nodes.get(m.ref); const ll: LngLat | null = nd ? [nd.lon, nd.lat] : m.lon !== undefined ? [m.lon, m.lat] : null;
    if (ll) { const v = snap(ll); if (v >= 0) snapped.push(v); }
  }
  // waypoints: the route's stops in order (consecutive repeats removed); otherwise its two farthest dead ends
  let way: number[] = snapped.filter((v, i) => i === 0 || v !== snapped[i - 1]);
  if (way.length < 2) {
    const cand = ends.length >= 2 ? ends : [...memberV];
    let bd = -1, s0 = cand[0], s1 = cand[cand.length - 1];
    if (cand.length <= 400) { for (const a of cand) for (const b of cand) { const d = dist(XY(a), XY(b)); if (d > bd) { bd = d; s0 = a; s1 = b; } } }
    else { for (const a of cand) { const d = dist(XY(a), XY(cand[0])); if (d > bd) { bd = d; s0 = a; } } bd = -1; for (const b of cand) { const d = dist(XY(b), XY(s0)); if (d > bd) { bd = d; s1 = b; } } }
    way = [s0, s1];
  }

  const costOf = (e: { len: number; way: number }) => e.len * (e.way === -1 ? 20 : isMember(e.way) ? 1 : 4);
  const edgesOf = (v: number) => { const x = extra.get(v); return x ? [...net.adj[v], ...x] : net.adj[v]; };
  // turns up to 60 degrees are free, sharper ones cost the same as 3 km of track, reversals are not allowed
  const turnCost = (p: number, v: number, w: number, strict: boolean) => {
    const P = XY(p), Q = XY(v), R = XY(w);
    const dx = Q[0] - P[0], dy = Q[1] - P[1], ex = R[0] - Q[0], ey = R[1] - Q[1];
    const c = (dx * ex + dy * ey) / ((Math.hypot(dx, dy) || 1) * (Math.hypot(ex, ey) || 1));
    if (c >= 0.5) return 0;
    if (c < -0.5) return strict ? Infinity : 5000;   // reversing (a switchback): allowed, but only when it saves real distance
    return 3000;
  };
  const leg = (src: number, dst: number, prev: number, strict: boolean) => {
    const goal = XY(dst);
    const best = new Map<string, number>();
    const h = new Heap(); const states: { v: number; p: number; e: any; g: number; prev: number }[] = [];
    const H = (v: number) => dist(XY(v), goal) * 0.95;
    for (const e of edgesOf(src)) {
      const tc = prev >= 0 ? turnCost(prev, src, e.to, strict) : 0; if (!isFinite(tc)) continue;
      const g = costOf(e) + tc; const k = `${src}>${e.to}`; if (g >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g); states.push({ v: e.to, p: src, e, g, prev: -1 }); h.push([g + H(e.to), states.length - 1]);
    }
    let pops = 0;
    while (h.size) {
      const [, si] = h.pop(); const s = states[si];
      if (s.g > (best.get(`${s.p}>${s.v}`) ?? Infinity)) continue;
      if (++pops > 2_000_000) return null;
      if (s.v === dst) {
        const path: number[] = []; const edges: any[] = [];
        for (let i = si; i >= 0; i = states[i].prev) { path.push(states[i].v); edges.push(states[i].e); }
        path.push(src);
        return { path: path.reverse(), edges: edges.reverse() };
      }
      for (const e of edgesOf(s.v)) {
        if (e.to === s.p) continue;
        const tc = turnCost(s.p, s.v, e.to, strict); if (!isFinite(tc)) continue;
        const nk = `${s.v}>${e.to}`, ng = s.g + costOf(e) + tc;
        if (ng < (best.get(nk) ?? Infinity)) { best.set(nk, ng); states.push({ v: e.to, p: s.v, e, g: ng, prev: si }); h.push([ng + H(e.to), states.length - 1]); }
      }
    }
    return null;
  };
  // one trace from the first stop to the last: stop lists are often out of order, so they are not used as waypoints
  // a loop line starts and ends at the same place: go round through stops a third and two thirds of the way along
  const first = way[0], last = way[way.length - 1];
  const loop = way.length >= 4 && dist(XY(first), XY(last)) < 800;
  const targets = loop ? [way[Math.floor(way.length / 3)], way[Math.floor(2 * way.length / 3)], last] : [last];
  const found = { path: [first] as number[], edges: [] as any[] };
  const run = (list: number[]) => {
    found.path = [first]; found.edges = [];
    for (const tg of list) {
      const cur = found.path[found.path.length - 1]; if (cur === tg) continue;
      const prev = found.path.length > 1 ? found.path[found.path.length - 2] : -1;
      const r = leg(cur, tg, prev, false) ?? leg(cur, tg, -1, false);
      if (!r) continue;
      for (let i = 1; i < r.path.length; i++) found.path.push(r.path[i]); for (const e of r.edges) found.edges.push(e);
    }
  };
  run(targets);
  // stops on the route's own track that the direct way misses (a station where the train reverses, a spur): go there too
  if (viaStops && !loop && found.path.length > 1) {
    const at = new Map<number, number>(); found.path.forEach((v, i) => at.set(v, i)); const cells = new Map<string, number[]>();
    found.path.forEach((v, i) => { const p = XY(v); const k = `${Math.floor(p[0] / 500)},${Math.floor(p[1] / 500)}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(i); });
    const missed: { v: number; i: number }[] = [];
    for (const v of new Set(way)) {
      if (at.has(v)) continue; const p = XY(v); let best = Infinity, bi = 0;
      for (let i = 1; i < found.path.length; i++) { const a = XY(found.path[i - 1]), b = XY(found.path[i]); const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); const d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); if (d < best) { best = d; bi = i; } }
      if (best > 100 && best < 4000) missed.push({ v, i: bi });
    }
    if (missed.length && missed.length <= 12) { const keep = { path: found.path, edges: found.edges }; missed.sort((a, b) => a.i - b.i); run([...missed.map(m => m.v), ...targets]); if (found.path[found.path.length - 1] !== last) { found.path = keep.path; found.edges = keep.edges; } }
  }
  if (found.path.length < 2) throw new Error('Could not trace this route through the track in the data. Part of the line may be outside the exported area.');
  const tagOf = (e: any) => (e && e.way !== -1 ? net.wayTags.get(e.way) ?? {} : {});
  const pts: [number, number][] = [XY(found.path[0])]; const tags: any[] = [tagOf(found.edges[0])]; const wayIds: number[] = [found.edges[0]?.way ?? -1];
  const cum = [0]; const gaps: number[] = [];
  for (let i = 1; i < found.path.length; i++) {
    const e = found.edges[i - 1];
    pts.push(XY(found.path[i])); tags.push(tagOf(e)); wayIds.push(e?.way ?? -1);
    cum.push(cum[i - 1] + dist(pts[i], pts[i - 1]));
    if (e?.way === -1) gaps.push(cum[i - 1]);
  }
  return { frame, pts, cum, tags, total: cum[cum.length - 1], gaps, wayIds, verts: found.path };
}

/** Re-expresses a chain in another frame (positions are recomputed). */
export function reframeChain(ch: Chain, frame: Frame): Chain {
  const pts = ch.pts.map(p => toXY(frame, toLL(ch.frame, p)));
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i], pts[i - 1]));
  const scale = ch.total ? cum[cum.length - 1] / ch.total : 1;
  return { frame, pts, cum, tags: ch.tags, total: cum[cum.length - 1], gaps: ch.gaps.map(g => g * scale), wayIds: ch.wayIds };
}
export function chainToLL(ch: Chain, p: [number, number]): LngLat { return toLL(ch.frame, p); }
export function chainPointLL(ch: Chain, s: number): LngLat {
  let lo = 0, hi = ch.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ch.cum[m] <= s) lo = m; else hi = m; }
  const L = ch.cum[hi] - ch.cum[lo]; const t = L ? Math.max(0, Math.min(1, (s - ch.cum[lo]) / L)) : 0;
  return toLL(ch.frame, [ch.pts[lo][0] + t * (ch.pts[hi][0] - ch.pts[lo][0]), ch.pts[lo][1] + t * (ch.pts[hi][1] - ch.pts[lo][1])]);
}

export function projectOnChain(ch: Chain, p: [number, number], near?: number, window = 400): { off: number; pos: number; side: number } {
  let i0 = 0, i1 = ch.pts.length - 1;
  if (near !== undefined) {
    let lo = 0, hi = ch.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ch.cum[m] <= near - window) lo = m; else hi = m; } i0 = lo;
    lo = 0; hi = ch.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ch.cum[m] <= near + window) lo = m; else hi = m; } i1 = Math.min(ch.pts.length - 1, hi);
  }
  let best = { off: Infinity, pos: 0, side: 0 };
  for (let i = i0; i < i1; i++) {
    const a = ch.pts[i], b = ch.pts[i + 1]; const dx = b[0] - a[0], dy = b[1] - a[1]; const L2 = dx * dx + dy * dy;
    const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
    const q = [a[0] + t * dx, a[1] + t * dy]; const d = dist(p, q);
    if (d < best.off) best = { off: d, pos: ch.cum[i] + t * Math.sqrt(L2), side: Math.sign(dx * (p[1] - a[1]) - dy * (p[0] - a[0])) };
  }
  return best;
}

/** Stops along the route, in route order, with positions on the chain. */
export function listStops(osm: OsmData, routeId: number, ch: Chain): Stop[] {
  const ix = osmIndex(osm);
  const rel = ix.relations.get(routeId);
  const out: Stop[] = [];
  const seen = new Set<string>();
  const street = rel.tags?.route === 'tram' || rel.tags?.route === 'funicular';
  const list: any[] = [];
  for (const m of rel.members) if (m.type === 'node' && (m.role?.startsWith('stop') || m.role === 'station')) { const n = osm.nodes.get(m.ref) ?? (m.lon !== undefined ? { id: m.ref, lon: m.lon, lat: m.lat, tags: {} } : null); if (n) list.push(n); }
  // routes mapped without their stops: use the stations or tram stops on the line itself
  if (list.length < 2) {
    const got = new Set<any>(); const grid = street ? ix.tramStops : ix.stations;
    for (let s = 0; s <= ch.total; s += 100) { const p = chainPointLL(ch, s); for (const n of grid.near(p[0], p[1], 0.002)) if (!got.has(n) && projectOnChain(ch, toXY(ch.frame, [n.lon, n.lat]), s, 300).off < (street ? 15 : 40)) { got.add(n); list.push(n); } }
  }
  for (const n of list) {
    // the station node nearby carries the best names; tram stops keep their own name, or take the nearest tram stop's
    let best: any = null, bd = street ? 120 : 400;
    if (!(street && n.tags?.name)) for (const s of (street ? ix.tramStops : ix.stations).near(n.lon, n.lat, 0.006)) { const d = metres([s.lon, s.lat], [n.lon, n.lat]); if (d < bd) { bd = d; best = s; } }
    if (street && !best && !n.tags?.name) { bd = 250; for (const s of ix.stations.near(n.lon, n.lat, 0.004)) { const d = metres([s.lon, s.lat], [n.lon, n.lat]); if (d < bd) { bd = d; best = s; } } }
    const tags = { ...(n.tags ?? {}), ...(best?.tags ?? {}) };
    const key = street && tags.name ? `tram ${tags.name}` : String(best?.id ?? n.id);
    if (seen.has(key)) continue;
    seen.add(key);
    const pr = projectOnChain(ch, toXY(ch.frame, [n.lon, n.lat]));
    const rn = romanName(tags);
    out.push({ key, name: rn ? formatStationName(rn) : `Unnamed stop ${out.length + 1}`, nameJa: tags.name ?? '', source: best ? `station ${best.id}` : `stop ${n.id}`, pos: pr.pos, lngLat: [n.lon, n.lat], off: pr.off });
  }
  return out.sort((a, b) => a.pos - b.pos);
}

// ---------- planning ----------
export interface Plan {
  options: Options; trackReason: string; chain: Chain; stops: Stop[];
  S0: number; S1: number; stations: StationPlan[]; features: Feature[]; scissors: { a: number; b: number; level: number }[];
  warnings: string[];
  /** network mode: lane points this corridor must start/end on (a junction with another corridor) */
  attachStart?: Attach; attachEnd?: Attach;
  /** network mode: positions where other corridors join this one; tracks are split there */
  breaks?: number[];
  /** network mode: sideways offset (m) every `step` metres from the start, keeping parallel lines apart */
  shift?: { step: number; values: number[] };
  /** positions of level crossings with other track: the track must be at 0 m there */
  zeroAt?: number[];
}
export interface Attach { left: LngLat; right: LngLat; level: number; }

export function platformsNear(osm: OsmData, ch: Chain, pos: number) {
  const res: { length: number; pos: number; lateral: number; width: number; id: number }[] = [];
  const at = chainPointLL(ch, pos);
  const half = ch.half ? ch.half[Math.max(0, Math.min(ch.half.length - 1, Math.round(pos / (ch.total || 1) * (ch.half.length - 1))))] : -1;
  for (const { e, ll: g } of osmIndex(osm).platforms.near(at[0], at[1], 0.003)) {
    const P = g.map(q => toXY(ch.frame, q));
    let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i], P[i - 1]);
    const closed = g[0][0] === g[g.length - 1][0] && g[0][1] === g[g.length - 1][1];
    let width = 0;
    if (closed) {
      L /= 2;
      let A = 0; for (let i = 0; i < P.length - 1; i++) A += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1];
      width = Math.abs(A / 2) / Math.max(L, 1);
    }
    // project every vertex: a curved platform's plain centroid can fall on the wrong side of the track
    const prs = (closed ? P.slice(0, -1) : P).map(q => projectOnChain(ch, q, pos, 500));
    const lat = prs.map(q => q.side * q.off).sort((a, b) => a - b);
    const ppos = prs.reduce((s, q) => s + q.pos, 0) / prs.length;
    const mid = lat.length % 2 ? lat[(lat.length - 1) / 2] : (lat[lat.length / 2 - 1] + lat[lat.length / 2]) / 2;
    if (half >= 0 && Math.abs(Math.abs(mid) - half) > width / 2 + 6 && Math.abs(mid) > half) continue;
    if (Math.abs(ppos - pos) < 150 && Math.min(...prs.map(q => q.off)) < 40) res.push({ length: L, pos: ppos, lateral: mid, width, id: e.id });
  }
  return res;
}

/** Lateral positions (relative to the route line) of every real track passing a point on the route. */
export function tracksAcross(osm: OsmData, ch: Chain, pos: number): number[] {
  const lats: number[] = [];
  const at = chainPointLL(ch, pos);
  for (const { e, ll } of osmIndex(osm).rails.near(at[0], at[1], 0.0015)) {
    if (e.tags?.railway !== 'rail' && e.tags?.railway !== 'subway' && e.tags?.railway !== 'light_rail' && e.tags?.railway !== 'narrow_gauge') continue;
    // where does this way cross the route's normal at `pos`? interpolate between vertices
    const pr = ll.map(q => projectOnChain(ch, toXY(ch.frame, q), pos, 300));
    for (let i = 0; i < pr.length - 1; i++) {
      const a = pr[i], b = pr[i + 1];
      if ((a.pos - pos) * (b.pos - pos) > 0 || a.pos === b.pos) continue;
      const f = (pos - a.pos) / (b.pos - a.pos);
      const la = a.side * a.off, lb = b.side * b.off;
      const v = la + f * (lb - la);
      if (Math.abs(v) < 30) { lats.push(v); break; }
    }
  }
  lats.sort((a, b) => a - b);
  const out: number[] = [];
  for (const v of lats) if (!out.length || v - out[out.length - 1] > 1.5) out.push(v);
  return out;
}

/** Middle of the tracks the platforms serve; an island's two tracks centre on the island, a side platform on its track. */
function stationLateral(osm: OsmData, ch: Chain, pl: ReturnType<typeof platformsNear>): number {
  const served = new Set<number>();
  for (const p of pl) {
    const across = tracksAcross(osm, ch, p.pos);
    const reach = p.width > 0 ? p.width / 2 + 5 : 6.5;
    for (const tl of across) if (Math.abs(tl - p.lateral) <= reach) served.add(tl);
  }
  if (served.size) { const v = [...served]; return (Math.min(...v) + Math.max(...v)) / 2; }
  return 0;   // no track found beside the platforms: leave the line where it is
}

/** 40 m like the game, longer when the S-bend would be tighter than the track's minimum radius. */
export function scissorsLength(opts: Options): number {
  const r = VANILLA_TRACKS[opts.trackType]?.minTurnRadius ?? 0;
  return Math.max(40, Math.ceil(Math.PI * Math.sqrt(opts.spacing * r / 2)));
}

export function planLine(osm: OsmData, opts: Options): Plan {
  const ch = buildChain(osm, opts.routeId);
  const stops = listStops(osm, opts.routeId, ch);
  const [i0, i1] = [Math.min(opts.fromStop, opts.toStop), Math.max(opts.fromStop, opts.toStop)];
  const chosen = stops.slice(i0, i1 + 1);
  if (chosen.length < 2) throw new Error('Pick two different stations.');
  const plan = planFromChain(osm, ch, chosen, opts, { terminusStart: true, terminusEnd: true, requireStations: true });
  plan.stops = stops;
  return plan;
}

/** Plans one stretch of double track along `ch`. A terminus end is trimmed to its last station and gets a
 *  scissors crossover; an open end (a junction in network mode) runs to the end of the chain. */
export function planFromChain(osm: OsmData, ch: Chain, chosen: Stop[], opts: Options, ends: { terminusStart: boolean; terminusEnd: boolean; requireStations?: boolean }): Plan {
  const warnings: string[] = [];
  const stations: StationPlan[] = chosen.map(s => {
    const pl = platformsNear(osm, ch, s.pos);
    let length = opts.defaultStationLength, centre = s.pos, lateral = 0, src = 'none (default length)';
    if (pl.length) {
      length = Math.max(...pl.map(p => p.length));
      centre = pl.reduce((a, p) => a + p.pos, 0) / pl.length;
      if (opts.centreOnPlatforms) lateral = stationLateral(osm, ch, pl);
      src = `${pl.length} platform${pl.length > 1 ? 's' : ''}`;
    }
    length = Math.round(Math.max(opts.minStationLength, Math.min(opts.maxStationLength, length)));
    return { name: s.name, nameJa: s.nameJa, key: s.key, centre, length, a: centre - length / 2, b: centre + length / 2, lateral, platformSource: src, level: 0 };
  });
  // keep stations inside the chain; at an open end leave room for the junction
  const lo = ends.terminusStart ? 0 : 40, hi = ch.total - (ends.terminusEnd ? 0 : 40);
  for (const s of stations) {
    if (s.a < lo) { const d = lo - s.a; s.a += d; s.b += d; s.centre += d; }
    if (s.b > hi) { const d = s.b - hi; s.a -= d; s.b -= d; s.centre -= d; }
  }
  const kept = stations.filter(s => s.a >= lo - 1e-6 && s.b <= hi + 1e-6);
  for (let k = 1; k < kept.length; k++) {
    if (kept[k].a < kept[k - 1].b + 30) warnings.push(`${kept[k - 1].name} and ${kept[k].name} overlap or nearly touch; check their lengths.`);
  }
  if (ends.requireStations && kept.length < 2) throw new Error('The line needs at least two stations.');
  const trim = kept.length > (ends.requireStations ? 0 : 1);   // a line with one known station keeps its whole length
  const S0 = ends.terminusStart && trim ? Math.max(0, kept[0].a) : 0;
  const S1 = ends.terminusEnd && trim ? Math.min(ch.total, kept[kept.length - 1].b) : ch.total;
  for (const g of ch.gaps) if (g > S0 && g < S1) warnings.push(`No track is mapped for part of the line around ${Math.round((g - S0) / 10) / 100} km; it is bridged with a straight line.`);
  const choice = opts.trackType === 'auto' || !VANILLA_TRACKS[opts.trackType]
    ? chooseTrackType(osm, opts.routeId, ch, S0, S1)
    : { id: opts.trackType, reason: 'chosen by you' };
  const tt = VANILLA_TRACKS[choice.id];
  opts = { ...opts, trackType: choice.id, spacing: tt.spacing, maxGrade: Math.min(opts.maxGrade, tt.maxSlope) };
  // bridge and tunnel runs inside the stretch
  const features: Feature[] = [];
  let cur: Feature | null = null;
  for (let i = 1; i < ch.pts.length; i++) {
    const t = ch.tags[i];
    const kind: FeatureKind | null = t.tunnel === 'yes' || t.tunnel === 'building_passage' ? 'tunnel' : t.bridge && t.bridge !== 'no' ? 'bridge' : null;
    const a = ch.cum[i - 1], b = ch.cum[i];
    if (b <= S0 || a >= S1) { cur = null; continue; }
    if (kind && cur && cur.kind === kind && Math.abs(cur.end - a) < 1e-6) { cur.end = Math.min(b, S1); cur.length = cur.end - cur.start; continue; }
    if (kind) {
      const nm = t['tunnel:name:en'] || t['bridge:name:en'] || t['tunnel:name'] || t['bridge:name'] || '';
      cur = { id: uuid(), kind, start: Math.max(a, S0), end: Math.min(b, S1), length: 0, label: nm, osmLevel: kind === 'bridge' ? opts.bridgeLevel : opts.tunnelLevel, level: kind === 'bridge' ? opts.bridgeLevel : opts.tunnelLevel };
      cur.length = cur.end - cur.start;
      features.push(cur);
    } else cur = null;
  }
  const scissors: Plan['scissors'] = [];
  if (opts.scissorsAtEnds && kept.length) {
    const len = scissorsLength(opts);
    const f = kept[0], l = kept[kept.length - 1];
    if (ends.terminusStart && f.b + 20 + len < S1 - 20) scissors.push({ a: f.b + 20, b: f.b + 20 + len, level: 0 });
    if (ends.terminusEnd && l.a - 20 - len > S0 + 20 && (kept.length > 1 || !ends.terminusStart)) scissors.push({ a: l.a - 20 - len, b: l.a - 20, level: 0 });
  }
  return { options: opts, trackReason: choice.reason, chain: ch, stops: chosen, S0, S1, stations: kept, features, scissors, warnings };
}

/** Finds where the planned line would cross track already in the save and adds them as features. */
export function addCrossings(plan: Plan, existingTracks: any[]): void {
  const ch = plan.chain;
  const seg: [number[], number[], number, number][] = [];
  for (let i = 0; i < ch.pts.length - 1; i++) if (ch.cum[i + 1] > plan.S0 && ch.cum[i] < plan.S1) seg.push([ch.pts[i], ch.pts[i + 1], ch.cum[i], ch.cum[i + 1]]);
  if (!seg.length) return;
  const minx = Math.min(...seg.map(s => Math.min(s[0][0], s[1][0]))) - 50, maxx = Math.max(...seg.map(s => Math.max(s[0][0], s[1][0]))) + 50;
  const miny = Math.min(...seg.map(s => Math.min(s[0][1], s[1][1]))) - 50, maxy = Math.max(...seg.map(s => Math.max(s[0][1], s[1][1]))) + 50;
  // the line's own pieces by 100 m square, so each existing track is only tested against pieces near it
  const SC = 100, segAt = new Map<string, number[]>();
  seg.forEach((q, k) => { for (let x = Math.floor(Math.min(q[0][0], q[1][0]) / SC); x <= Math.floor(Math.max(q[0][0], q[1][0]) / SC); x++) for (let y = Math.floor(Math.min(q[0][1], q[1][1]) / SC); y <= Math.floor(Math.max(q[0][1], q[1][1]) / SC); y++) { const c = `${x},${y}`; const l = segAt.get(c); if (l) l.push(k); else segAt.set(c, [k]); } });
  const segsBy = (a: number[], b: number[]) => { const o = new Set<number>(); for (let x = Math.floor(Math.min(a[0], b[0]) / SC); x <= Math.floor(Math.max(a[0], b[0]) / SC); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / SC); y <= Math.floor(Math.max(a[1], b[1]) / SC); y++) for (const k of segAt.get(`${x},${y}`) ?? []) o.add(k); return o; };
  const hits: { pos: number; elev: number; half: number }[] = [];
  const shallow: number[] = [];
  for (const t of existingTracks) {
    const P = t.coords.map((c: LngLat) => toXY(ch.frame, c));
    if (!P.some((p: number[]) => p[0] > minx && p[0] < maxx && p[1] > miny && p[1] < maxy)) continue;
    let tl = 0; const tc = [0]; for (let i = 1; i < P.length; i++) { tl += dist(P[i], P[i - 1]); tc.push(tl); }
    for (let j = 0; j < P.length - 1; j++) for (const k of segsBy(P[j], P[j + 1])) { const s = seg[k];
      const x = intersect(s[0], s[1], P[j], P[j + 1]);
      if (!x) continue;
      const along = tc[j] + x.u * (tc[j + 1] - tc[j]);
      const elev = t.startElevation + (t.endElevation - t.startElevation) * (tl ? along / tl : 0);
      const a1 = Math.atan2(s[1][1] - s[0][1], s[1][0] - s[0][0]), a2 = Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]);
      let ang = Math.abs(a1 - a2) % Math.PI; if (ang > Math.PI / 2) ang = Math.PI - ang;
      const at = s[2] + x.t * (s[3] - s[2]);
      if (ang < 15 * Math.PI / 180) { shallow.push(at); continue; }   // running alongside, not crossing
      hits.push({ pos: at, elev, half: 15 + 3 * plan.options.spacing / Math.max(Math.tan(ang), 0.25) });
    }
  }
  hits.sort((a, b) => a.pos - b.pos);
  const merged: { pos: number; elev: number; half: number; n: number }[] = [];
  for (const h of hits) {
    const last = merged[merged.length - 1];
    if (last && h.pos - last.pos < 40) { last.elev = Math.max(last.elev, h.elev); last.half = Math.max(last.half, h.half + (h.pos - last.pos)); last.n++; }
    else merged.push({ ...h, n: 1 });
  }
  if (shallow.length) {
    shallow.sort((a, b) => a - b);
    let a = shallow[0], b = shallow[0];
    const flush = () => plan.warnings.push(`Existing track runs alongside the new line around ${Math.round((a - plan.S0) / 10) / 100}–${Math.round((b - plan.S0) / 10) / 100} km. It is left alone; check for overlap.`);
    for (const v of shallow.slice(1)) { if (v - b > 300) { flush(); a = v; } b = v; }
    flush();
  }
  // a crossing goes over or under only where there is room to ramp to it; otherwise it stays level
  const G = plan.options.maxGrade / 100;
  const fixed: { a: number; b: number; level: number }[] = [
    ...plan.stations.map(s => ({ a: s.a, b: s.b, level: s.level })), ...plan.scissors,
    ...(plan.attachStart ? [{ a: plan.S0, b: plan.S0, level: plan.attachStart.level }] : []),
    ...(plan.attachEnd ? [{ a: plan.S1, b: plan.S1, level: plan.attachEnd.level }] : []),
  ];
  const fits = (lo: number, hi: number, level: number) => fixed.every(e => {
    const gap = Math.max(0, e.a - hi, lo - e.b);
    return gap * G + 1e-6 >= Math.abs(level - e.level);
  });
  for (const m of merged) {
    const inEl = plan.stations.some(s => m.pos > s.a - 15 && m.pos < s.b + 15) || plan.scissors.some(s => m.pos > s.a - 15 && m.pos < s.b + 15);
    if (inEl) {
      plan.warnings.push(Math.abs(m.elev) < 0.5
        ? `Existing track crosses the new line inside a station or crossover at ${Math.round((m.pos - plan.S0) / 10) / 100} km; it is a level crossing at 0 m.`
        : `Existing track at ${Math.round(m.elev)} m crosses the new line inside a station or crossover at ${Math.round((m.pos - plan.S0) / 10) / 100} km; a level crossing needs both at 0 m, so this one cannot be built cleanly.`);
      continue;
    }
    const inF = plan.features.find(f => f.kind !== 'crossing' && m.pos >= f.start - 5 && m.pos <= f.end + 5);
    const over = inF ? inF.kind === 'bridge' : m.elev <= 0;
    const cl = plan.options.crossingClearance;
    const tries = [Math.round(m.elev + (over ? cl : -cl)), Math.round(m.elev + (over ? -cl : cl))];
    const level = tries.find(l => fits(m.pos - m.half, m.pos + m.half, l));
    if (level === undefined) {
      // no room to go over or under: a level crossing, which must be at 0 m
      if (Math.abs(m.elev) < 0.5) {
        plan.warnings.push(`No room to go over or under the track crossing at ${Math.round((m.pos - plan.S0) / 10) / 100} km; it is a level crossing at 0 m.`);
        plan.features.push({ id: uuid(), kind: 'crossing', start: m.pos - 20, end: m.pos + 20, length: 40, label: 'level crossing (0 m)', osmLevel: 0, level: 0, existingElevation: m.elev });
        fixed.push({ a: m.pos - 20, b: m.pos + 20, level: 0 });
      } else plan.warnings.push(`No room to go over or under the track crossing at ${Math.round((m.pos - plan.S0) / 10) / 100} km, and that track is at ${Math.round(m.elev)} m, so it cannot be a level crossing at 0 m either.`);
      continue;
    }
    plan.features.push({ id: uuid(), kind: 'crossing', start: m.pos - m.half, end: m.pos + m.half, length: 2 * m.half, label: `crosses existing track at ${Math.round(m.elev)} m`, osmLevel: level, level, existingElevation: m.elev });
    fixed.push({ a: m.pos - m.half, b: m.pos + m.half, level });
  }
  plan.features.sort((a, b) => a.start - b.start);
}
function intersect(a: number[], b: number[], c: number[], d: number[]) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { t, u } : null;
}

// ---------- generation ----------
export interface Generated {
  tracks: any[]; trackGroups: any[]; stations: any[]; stNodes: any[]; signals: any[]; stationGroups: any[];
  profile: { s: number; z: number; kind: string }[];
  outline: LngLat[];
  report: {
    lengthKm: number; tracks: number; maxGradePct: number; minRadiusM: number; tightCurves: number; belowMinRadius: number; trackType: string;
    featuresShort: { label: string; kind: string; at: number; wanted: number; reached: number }[];
    steepAt: number[];
  };
  viewport: LngLat;
  breakPoints: { s: number; left: LngLat; right: LngLat; z: number }[];
}

export function generate(plan: Plan): Generated {
  const o = plan.options, ch = plan.chain, F = ch.frame;
  const HALF = o.spacing / 2, STEP = 1, G = (o.maxGrade / 100) * STEP;
  const S0 = plan.S0, S1 = plan.S1;
  const N = Math.floor((S1 - S0) / STEP) + 1;
  const grid = Array.from({ length: N }, (_, i) => (i === N - 1 ? S1 : S0 + i * STEP));
  const idx = (s: number) => Math.max(0, Math.min(N - 1, Math.round((s - S0) / STEP)));

  // raw centreline and gaussian smoothing
  let seg = 0;
  const raw = grid.map(s => {
    while (seg < ch.cum.length - 2 && ch.cum[seg + 1] < s) seg++;
    const L = ch.cum[seg + 1] - ch.cum[seg]; const t = L ? (s - ch.cum[seg]) / L : 0;
    return [ch.pts[seg][0] + t * (ch.pts[seg + 1][0] - ch.pts[seg][0]), ch.pts[seg][1] + t * (ch.pts[seg + 1][1] - ch.pts[seg][1])];
  });
  const K = Math.ceil(3 * o.smoothing / STEP); const w = Array.from({ length: 2 * K + 1 }, (_, k) => Math.exp(-0.5 * (((k - K) * STEP) / Math.max(o.smoothing, 0.1)) ** 2));
  const sm = raw.map((_, i) => { let x = 0, y = 0, sw = 0; for (let k = -K; k <= K; k++) { const j = i + k; let q: number[]; if (j < 0) { const m = raw[Math.min(N - 1, -j)]; q = [2 * raw[0][0] - m[0], 2 * raw[0][1] - m[1]]; } else if (j >= N) { const m = raw[Math.max(0, 2 * (N - 1) - j)]; q = [2 * raw[N - 1][0] - m[0], 2 * raw[N - 1][1] - m[1]]; } else q = raw[j]; x += w[k + K] * q[0]; y += w[k + K] * q[1]; sw += w[k + K]; } return [x / sw, y / sw]; });
  const tan = (arr: number[][], i: number) => { const a = arr[Math.max(0, i - 3)], b = arr[Math.min(N - 1, i + 3)]; const L = dist(a, b) || 1; return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };

  // lateral shift so stations sit on their real platforms, with smooth transitions between
  const lat = new Array(N).fill(0);
  const st = plan.stations;
  const smooth = (u: number) => u * u * (3 - 2 * u);
  for (let k = 0; k < st.length; k++) {
    const s = st[k];
    const prevGap = k > 0 ? s.a - st[k - 1].b : Infinity, nextGap = k < st.length - 1 ? st[k + 1].a - s.b : Infinity;
    const Tin = Math.min(200, prevGap / 2), Tout = Math.min(200, nextGap / 2);
    for (let i = idx(s.a - Tin); i <= idx(s.b + Tout); i++) {
      const p = grid[i]; let f = 1;
      if (p < s.a) f = smooth(Math.max(0, 1 - (s.a - p) / Tin));
      else if (p > s.b) f = smooth(Math.max(0, 1 - (p - s.b) / Tout));
      lat[i] += f * s.lateral;
    }
  }
  if (plan.shift) {
    const { step, values } = plan.shift;
    if (values.length > 1) for (let i = 0; i < N; i++) { const f = grid[i] / step; const k = Math.max(0, Math.min(values.length - 2, Math.floor(f))); const u = Math.max(0, Math.min(1, f - k)); const v1 = values[k], v2 = values[k + 1], v0 = values[k - 1] ?? 2 * v1 - v2, v3 = values[k + 2] ?? 2 * v2 - v1; lat[i] += v1 + 0.5 * u * (v2 - v0 + u * (2 * v0 - 5 * v1 + 4 * v2 - v3 + u * (3 * (v1 - v2) + v3 - v0))); }
  }
  const cl = sm.map((p, i) => { const t = tan(sm, i); return [p[0] - t[1] * lat[i], p[1] + t[0] * lat[i]]; });
  const centre = (s: number) => { const f = (s - S0) / STEP; const i = Math.max(0, Math.min(N - 2, Math.floor(f))); const t = f - i; return { p: [cl[i][0] + t * (cl[i + 1][0] - cl[i][0]), cl[i][1] + t * (cl[i + 1][1] - cl[i][1])], i }; };
  const lane = (s: number, side: number, off = HALF): [number, number] => { const { p, i } = centre(s); const t = tan(cl, i); return [p[0] - side * off * t[1], p[1] + side * off * t[0]]; };

  // ---- elevation: fixed elements, then feature cones with ramps at the max grade
  const hard: (number | null)[] = new Array(N).fill(null);
  const elems: { kind: 'station' | 'scissors'; a: number; b: number; level: number; st?: StationPlan }[] = [
    ...st.map(s => ({ kind: 'station' as const, a: s.a, b: s.b, level: s.level, st: s })),
    ...plan.scissors.map(s => ({ kind: 'scissors' as const, a: s.a, b: s.b, level: s.level })),
  ].sort((a, b) => a.a - b.a);
  for (const e of elems) for (let i = idx(e.a); i <= idx(e.b); i++) hard[i] = e.level;
  // a crossing that goes over or under, too close to a level crossing (0 m) to ramp between them, becomes level too
  const zeros = plan.zeroAt ?? [];
  const tooClose = (f: Feature) => f.level !== 0 && zeros.some(s => Math.max(0, f.start - (s + 20), (s - 20) - f.end) * (G / STEP) < Math.abs(f.level));
  for (const f of plan.features) if (f.kind === 'crossing' && !tooClose(f)) for (let i = idx(f.start); i <= idx(f.end); i++) if (hard[i] === null || !elems.some(e => i >= idx(e.a) && i <= idx(e.b))) hard[i] = f.level;
  if (plan.attachStart) hard[0] = plan.attachStart.level;
  if (plan.attachEnd) hard[N - 1] = plan.attachEnd.level;
  // a level crossing with other track is always at ground level (0 m)
  for (const s of plan.zeroAt ?? []) for (let i = idx(s - 20); i <= idx(s + 20); i++) hard[i] = 0;
  const kindAt: string[] = new Array(N).fill('G');
  const want = new Array(N).fill(0);
  for (const f of plan.features) if (f.kind !== 'crossing') for (let i = idx(f.start); i <= idx(f.end); i++) { want[i] = f.level; kindAt[i] = f.kind === 'bridge' ? 'B' : 'T'; }
  const cone = (vals: number[], lower: boolean) => {
    const out = [...vals];
    for (let i = 1; i < N; i++) out[i] = lower ? Math.max(out[i], out[i - 1] - G) : Math.min(out[i], out[i - 1] + G);
    for (let i = N - 2; i >= 0; i--) out[i] = lower ? Math.max(out[i], out[i + 1] - G) : Math.min(out[i], out[i + 1] + G);
    return out;
  };
  const INF = 1e9;
  const Lh = cone(hard.map(h => (h === null ? -INF : h)), true), Uh = cone(hard.map(h => (h === null ? INF : h)), false);
  const Lf = cone(want.map((v, i) => (v > 0 && hard[i] === null ? v : -INF)), true);
  const Uf = cone(want.map((v, i) => (v < 0 && hard[i] === null ? v : INF)), false);
  const z = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    if (hard[i] !== null) { z[i] = hard[i]; continue; }
    let lo = Math.max(Lf[i], Lh[i]), hi = Math.min(Uf[i], Uh[i]);
    lo = Math.min(lo, Uh[i]); hi = Math.max(hi, Lh[i]);
    const v = lo > hi ? (lo + hi) / 2 : Math.min(Math.max(0, lo), hi);
    z[i] = Math.min(Math.max(v, Lh[i]), Uh[i]);
  }
  for (let r = 0; r < 3; r++) {
    for (let i = 1; i < N; i++) if (hard[i] === null) z[i] = Math.min(Math.max(z[i], z[i - 1] - G), z[i - 1] + G);
    for (let i = N - 2; i >= 0; i--) if (hard[i] === null) z[i] = Math.min(Math.max(z[i], z[i + 1] - G), z[i + 1] + G);
  }

  // ---- breakpoints
  const req = new Set<number>([0, N - 1]);
  for (const e of elems) { req.add(idx(e.a)); req.add(idx(e.b)); }
  for (const f of plan.features) if (f.kind === 'crossing') { req.add(Math.max(0, idx(f.start))); req.add(idx(f.end)); }
  const breakIdx = (plan.breaks ?? []).filter(s => s > S0 && s < S1).map(idx);
  for (const r of [...req]) if (elems.some(e => idx(e.a) < r && r < idx(e.b))) req.delete(r);
  for (const b of breakIdx) req.add(b);
  // the pieces through a level crossing start and end on the flat 0 m stretch, so they are exactly level
  for (const s of plan.zeroAt ?? []) for (const e of [s - 20, s + 20]) { const i = idx(e); if (i > 0 && i < N - 1 && !elems.some(x => idx(x.a) < i && i < idx(x.b))) req.add(i); }
  const opt: number[] = [];
  for (let i = 1; i < N; i++) if (Math.floor(z[i - 1] + 1e-9) !== Math.floor(z[i] + 1e-9)) { const k = Math.floor(Math.max(z[i - 1], z[i]) + 1e-9); opt.push(Math.abs(z[i] - k) <= Math.abs(z[i - 1] - k) ? i : i - 1); }
  for (let i = 1; i < N - 1; i++) if (Math.abs((z[i + 1] - z[i]) - (z[i] - z[i - 1])) > 1e-6) opt.push(i);
  const inside = (i: number) => elems.some(e => idx(e.a) < i && i < idx(e.b));
  const kept = [...req].sort((a, b) => a - b);
  for (const p of opt.sort((a, b) => a - b)) { if (inside(p)) continue; if (kept.every(k => Math.abs(p - k) >= 15)) { kept.push(p); kept.sort((a, b) => a - b); } }
  const bps: number[] = [kept[0]];
  for (const b of kept.slice(1)) { const whole = elems.some(e => idx(e.a) === bps[bps.length - 1] && idx(e.b) === b); /* a platform longer than the limit must stay in one piece */ while (!whole && (b - bps[bps.length - 1]) * STEP > o.maxTrackLength) { const n = Math.ceil((b - bps[bps.length - 1]) * STEP / o.maxTrackLength); bps.push(bps[bps.length - 1] + Math.floor((b - bps[bps.length - 1]) / n)); } bps.push(b); }
  const bp = [...new Set(bps)].sort((a, b) => a - b);
  const zr = (i: number) => { const v = z[i]; return Math.abs(v - Math.round(v)) < 0.005 ? Math.round(v) : Math.round(v * 100) / 100; };

  const now = Date.now();
  const geoLen = (c: LngLat[]) => { let L = 0; for (let k = 1; k < c.length; k++) L += dist(toXY(F, c[k]), toXY(F, c[k - 1])); return L; };
  const samples = (i0: number, i1: number, spacing: number) => { const ss = [grid[i0]]; for (let s = grid[i0] + spacing; s < grid[i1] - spacing * 0.4; s += spacing) ss.push(s); ss.push(grid[i1]); return ss; };
  const laneCoords = (i0: number, i1: number, side: number, spacing = 10) => samples(i0, i1, spacing).map(s => rnd(F, lane(s, side)));
  const centreLine = (i0: number, i1: number, spacing = 10) => samples(i0, i1, spacing).map(s => rnd(F, centre(s).p as [number, number]));
  const curveGeometry = (coords: LngLat[]) => {
    const P = coords.map(c => toXY(F, c)); const cum = [0]; for (let j = 1; j < P.length; j++) cum.push(cum[j - 1] + dist(P[j], P[j - 1]));
    const L = cum[cum.length - 1];
    const prof = P.map((_, j) => {
      let a = j, b = j; while (a > 0 && cum[j] - cum[a] < 15) a--; while (b < P.length - 1 && cum[b] - cum[j] < 15) b++;
      let k = 0;
      if (a < j && j < b) { const A = P[a], B = P[j], C = P[b]; const den = dist(A, B) * dist(B, C) * dist(C, A); const cr = (B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]); if (den > 1e-9) k = -2 * cr / den; }
      if (Math.abs(k) < 1 / 50000) k = 0;
      return { position: L ? cum[j] / L : 0, curvature: k };
    });
    if (prof.length > 2) { prof[0].curvature = prof[1].curvature; prof[prof.length - 1].curvature = prof[prof.length - 2].curvature; }
    prof[0].position = 0; prof[prof.length - 1].position = 1;
    return { startCurvature: prof[0].curvature, endCurvature: prof[prof.length - 1].curvature, length: L, profile: prof };
  };
  const track = (coords: LngLat[], z0: number, z1: number, type: string | null = null, reversable = false, id?: string) => {
    const t: any = { id: id ?? uuid(), coords, buildType: 'constructed', displayType: 'constructed', type, reversable, interactable: type !== 'scissors-crossover',
      length: geoLen(coords), startElevation: z0, endElevation: z1, trackType: o.trackType, createdAt: now };
    if (type !== 'scissors-crossover') { t.cantEnabled = true; t.curveType = 'hobby'; t.curveGeometry = curveGeometry(coords); }
    return t;
  };

  // Group order is always the right-hand lane, then the left-hand lane, seen along the centre line. With left-hand
  // running the left lane goes forward; with right-hand running both turn round, as the game stores them.
  const rightHand = o.drivingSide === 'right';
  const lanes = () => (rightHand ? ['forward', 'backward'] : ['backward', 'forward']);
  const lanePair = (R: LngLat[], L: LngLat[], z0: number, z1: number) => (rightHand
    ? [track(R, z0, z1), track([...L].reverse(), z1, z0)]
    : [track([...R].reverse(), z1, z0), track(L, z0, z1)]);
  const tracks: any[] = [], groups: any[] = [], stationsOut: any[] = [], stNodes: any[] = [], signals: any[] = [], sgroups: any[] = [];
  const byStart = new Map(elems.map(e => [idx(e.a), e]));
  const splitAt = (coords: LngLat[], mid: LngLat): [LngLat[], LngLat[]] => {
    const P = coords.map(c => toXY(F, c)), m = toXY(F, mid);
    let best = 0, bv = Infinity;
    for (let j = 0; j < P.length - 1; j++) { const v = dist(P[j], m) + dist(P[j + 1], m) - dist(P[j], P[j + 1]); if (v < bv) { bv = v; best = j; } }
    // points almost on top of the split would leave a tiny backwards step
    const pre = coords.slice(0, best + 1), post = coords.slice(best + 1);
    while (pre.length > 1 && dist(toXY(F, pre[pre.length - 1]), m) < 4) pre.pop();
    while (post.length > 1 && dist(toXY(F, post[0]), m) < 4) post.shift();
    return [[...pre, mid], [mid, ...post]];
  };
  for (let k = 0; k < bp.length - 1; k++) {
    const i0 = bp[k], i1 = bp[k + 1];
    const e = byStart.get(i0);
    if (e && idx(e.b) === i1 && e.kind === 'station') {
      const s = e.st!, lvl = e.level, gid = uuid(), im = Math.floor((i0 + i1) / 2);
      const R = laneCoords(i0, i1, -1), L = laneCoords(i0, i1, 1).reverse();
      const mR = rnd(F, lane(grid[im], -1)), mL = rnd(F, lane(grid[im], 1));
      const [r1, r2] = splitAt(R, mR), [l1, l2] = splitAt(L, mL);
      const rid = uuid(), lid = uuid();
      const tr = [track(r1, lvl, lvl, 'station', true, rid + '@@1'), track(r2, lvl, lvl, 'station', true, rid + '@@2'),
        track(l1, lvl, lvl, 'station', true, lid + '@@1'), track(l2, lvl, lvl, 'station', true, lid + '@@2')];
      tracks.push(...tr);
      groups.push({ id: gid, trackIds: tr.map(t => t.id), trackLanesType: 'parallel', lanes: ['forward', 'backward'], centerLine: centreLine(i0, i1), type: 'station', trackType: o.trackType,
        platformLayout: 'side-platforms', platformWidths: { island: 6, expressIsland: 6, side: 4 } });
      const nR = uuid(), nL = uuid();
      const nodes = [{ id: nR, center: mR, trackIds: [rid + '@@1', rid + '@@2'], buildType: 'constructed' }, { id: nL, center: mL, trackIds: [lid + '@@1', lid + '@@2'], buildType: 'constructed' }];
      stNodes.push(...nodes);
      for (const n of nodes) signals.push({ id: n.id + '-signal', signalTracks: n.trackIds.map(t => ({ trackId: t, areaCovered: 'all' })), coords: n.center, status: { occupations: [], reservedBy: null }, type: 'station', buildType: 'constructed' });
      const sc: LngLat = [r6((mR[0] + mL[0]) / 2), r6((mR[1] + mL[1]) / 2)];
      stationsOut.push({ id: gid, _key: s.key, name: s.name, coords: sc, trackIds: tr.map(t => t.id), trackGroupId: gid, buildType: 'constructed', stNodeIds: [nR, nL], routeIds: [], stationType: 'standard', createdAt: now, maxCars: Math.max(1, Math.floor(s.length / o.carLength)), nearbyStations: [] });
      sgroups.push({ id: uuid(), name: s.name, stationIds: [gid], center: sc, bounds: { minLng: sc[0], maxLng: sc[0], minLat: sc[1], maxLat: sc[1] } });
      continue;
    }
    if (e && idx(e.b) === i1 && e.kind === 'scissors') {
      const lvl = e.level, gid = uuid();
      const R = laneCoords(i0, i1, -1, 20), L = laneCoords(i0, i1, 1, 20);
      const diag = (from: number, to: number) => Array.from({ length: 7 }, (_, j) => { const f = j / 6; const s = grid[i0] + f * (grid[i1] - grid[i0]); const wgt = (1 - Math.cos(Math.PI * f)) / 2; return rnd(F, lane(s, 1, (from + (to - from) * wgt) * HALF)); });
      const d1 = diag(-1, 1), d2 = diag(1, -1);
      d1[0] = R[0]; d1[6] = L[L.length - 1]; d2[0] = L[0]; d2[6] = R[R.length - 1];
      const tr = [...lanePair(R, L, lvl, lvl), track(d1, lvl, lvl, 'scissors-crossover', true), track(d2, lvl, lvl, 'scissors-crossover', true)];
      tracks.push(...tr);
      const c = centreLine(i0, i1, 20);
      groups.push({ id: gid, trackIds: tr.map(t => t.id), trackLanesType: 'parallel', lanes: lanes(), centerLine: c, type: 'scissors-crossover', trackType: o.trackType });
      signals.push({ id: uuid(), coords: c[Math.floor(c.length / 2)], status: { occupations: [], reservedBy: null }, signalTracks: [tr[0], tr[2], tr[3]].map(t => ({ trackId: t.id, areaCovered: 'all' })), type: 'scissors-crossover', buildType: 'constructed' });
      continue;
    }
    const z0 = zr(i0), z1 = zr(i1);
    const Rc = laneCoords(i0, i1, -1), Lc = laneCoords(i0, i1, 1);
    if (i0 === 0 && plan.attachStart) { Rc[0] = plan.attachStart.right; Lc[0] = plan.attachStart.left; }
    if (i1 === N - 1 && plan.attachEnd) { Rc[Rc.length - 1] = plan.attachEnd.right; Lc[Lc.length - 1] = plan.attachEnd.left; }
    const tr = lanePair(Rc, Lc, z0, z1);
    tracks.push(...tr);
    groups.push({ id: uuid(), trackIds: tr.map(t => t.id), trackLanesType: 'parallel', lanes: lanes(), centerLine: centreLine(i0, i1), type: null, trackType: o.trackType });
  }

  // ---- report
  let maxGrade = 0, minR = Infinity, tight = 0, below = 0;
  for (const t of tracks) {
    if (t.length > 0) maxGrade = Math.max(maxGrade, Math.abs(t.endElevation - t.startElevation) / t.length * 100);
    for (const p of t.curveGeometry?.profile ?? []) if (p.curvature) { const r = 1 / Math.abs(p.curvature); minR = Math.min(minR, r); if (r < 160) tight++; if (r < (VANILLA_TRACKS[o.trackType]?.minTurnRadius ?? 0)) below++; }
  }
  const featuresShort = plan.features.filter(f => f.kind !== 'crossing' && f.level !== 0).map(f => {
    let reached = 0; for (let i = idx(f.start); i <= idx(f.end); i++) reached = f.level > 0 ? Math.max(reached, z[i]) : Math.min(reached, z[i]);
    return { label: f.label || f.kind, kind: f.kind, at: Math.round(f.start - S0), wanted: f.level, reached: Math.round(reached * 10) / 10 };
  }).filter(f => Math.abs(f.reached - f.wanted) > 0.05);
  const steep: number[] = [];
  for (let i = 1; i < N; i++) if (Math.abs(z[i] - z[i - 1]) > G * 1.05 && (!steep.length || grid[i] - S0 - steep[steep.length - 1] > 100)) steep.push(grid[i] - S0);
  const profile = []; for (let i = 0; i < N; i += 5) profile.push({ s: grid[i] - S0, z: z[i], kind: kindAt[i] });
  const outline: LngLat[] = []; for (let i = 0; i < N; i += 10) outline.push(rnd(F, cl[i] as [number, number]));
  return {
    tracks, trackGroups: groups, stations: stationsOut, stNodes, signals, stationGroups: sgroups, profile, outline,
    report: { lengthKm: (S1 - S0) / 1000, tracks: tracks.length, maxGradePct: maxGrade, minRadiusM: minR, tightCurves: tight, belowMinRadius: below, trackType: o.trackType, featuresShort, steepAt: steep },
    viewport: rnd(F, centre((S0 + S1) / 2).p as [number, number]),
    breakPoints: (plan.breaks ?? []).filter(s => s >= S0 - 1 && s <= S1 + 1).map(s => { const i = idx(s); return { s, left: rnd(F, lane(grid[i], 1)), right: rnd(F, lane(grid[i], -1)), z: zr(i) }; }),
  };
}

// ---------- save assembly ----------
/** Puts the generated line into a save. "fresh" empties the network first; "add" keeps it. */
export function applyToSave(save: any, gen: Generated, mode: 'fresh' | 'add', name: string): void {
  const d = save.data, ms = save._bundle?.mainSave;
  if (mode === 'fresh') {
    Object.assign(d, { tracks: [], trackGroups: [], signals: [], stNodes: [], stations: [], stationGroups: [], routes: [], trains: [], trackEditSession: null,
      elapsedSeconds: 0, playTimeSeconds: 0, newspaperArticles: [], annotations: [], totalLifetimeRidership: 0, stationsDemolishedAllTime: 0, routesDeletedAllTime: 0, firstTransferMadeAt: null });
    d.timeConfig = { ...(d.timeConfig ?? {}), paused: true, timeSpeed: d.timeConfig?.timeSpeed ?? 'slow', elapsedSeconds: 0 };
    if (Array.isArray(d.fareGroups)) d.fareGroups = d.fareGroups.map((f: any) => ({ ...f, routeIds: [], routeFares: {} }));
    d.routeFinancials = { byRoute: {}, lastHourTimestamp: 0, currentHour: {} };
    d.routeRidershipHistory = { startedAt: 0, currentDay: 0, days: {} };
    if (d.dailyStats) d.dailyStats = { ...d.dailyStats, currentDay: 0, trainSum: 0, trainPeak: 0, capacitySum: 0, waitingPeak: 0, waitingStationId: null, sampleCount: 0, serviceSampleCount: 0, ridershipAtDayStart: 0, lastSampleAt: 0, history: [] };
    if (d.financialHistory) d.financialHistory = { ...d.financialHistory, entries: [] };
    if (ms) {
      ms.timelapse = { frames: [], lastCapturedDay: null, nextCaptureDay: 10 };   // must stay an object
      ms.routeThumbnail = '';
    }
    if (save._bundle) save._bundle.autosaves = [];
    save._autosaveIndex = [];
  }
  for (const s of gen.stations) delete s._key;
  for (const tr of gen.tracks) delete tr._c;
  // large networks: append item by item (spreading tens of thousands of items overflows the stack)
  const append = (to: any[], from: any[]) => { for (const x of from) to.push(x); };
  append(d.tracks, gen.tracks); append(d.trackGroups, gen.trackGroups); append(d.signals, gen.signals);
  append(d.stNodes, gen.stNodes); append(d.stations, gen.stations);
  d.stationGroups = d.stationGroups ?? []; append(d.stationGroups, gen.stationGroups);
  if (ms) {
    ms.id = uuid();
    ms.gameSessionId = uuid();
    if (mode === 'fresh') ms.viewport = { longitude: gen.viewport[0], latitude: gen.viewport[1], zoom: 12.3, bearing: 0, pitch: 0 };
    ms.name = name;
    if (ms.metadata) Object.assign(ms.metadata, { stations: d.stations.length, routes: d.routes.length, trains: d.trains.length, money: d.money, elapsedSeconds: d.elapsedSeconds });
  }
  save.gameSessionId = ms?.gameSessionId ?? save.gameSessionId;
  save.name = name;
  save.timestamp = Date.now();
}

// ---------- network mode: every route in the data ----------
export const CONNECTABLE = (a: string, b: string) => a === b || (a.startsWith('commuter-rail') && b.startsWith('commuter-rail'));

export interface CorridorPlan {
  id: number; name: string; routeId: number; plan: Plan;
  start?: { parent: number; s: number }; end?: { parent: number; s: number };
}
export interface NetworkPlan {
  frame: Frame; corridors: CorridorPlan[]; warnings: string[];
  routesUsed: { id: number; name: string; status: string }[];
}

export type Progress = (stage: string, done: number, total: number) => void;
export { planNetwork } from './network';

/** Generates every corridor (parents first), joins junctions, adds crossing signals and groups interchanges. */
export function generateNetwork(np: NetworkPlan, existingTracks: any[] = [], onProgress: Progress = () => {}): Generated {
  // Build, find level crossings, pin every one that is not at 0 m to 0 m, and build again until none are left.
  const originals = np.corridors.map(c => structuredClone(c.plan));
  const baseWarnings = np.warnings.length;
  const zero = new Map<number, number[]>();
  // stations are level at 0 m: a junction too close to one to ramp is at 0 m as well
  for (const c of np.corridors) for (const [j, atStart] of [[c.start, true], [c.end, false]] as [any, boolean][]) {
    if (!j) continue;
    const pl = c.plan, G = pl.options.maxGrade / 100;
    const gap = Math.min(...[...pl.stations, ...pl.scissors].map(e => atStart ? e.a - pl.S0 : pl.S1 - e.b), Infinity);
    if (gap * G < 6) { const list = zero.get(j.parent) ?? []; list.push(j.s); zero.set(j.parent, list); }
  }
  let out: Generated = null as any;
  const PASSES = Number((globalThis as any).process?.env?.LT_PASSES) || 10;
  for (let pass = 1; pass <= PASSES; pass++) {
    np.corridors.forEach((c, k) => { c.plan = structuredClone(originals[k]); c.plan.zeroAt = zero.get(c.id) ?? []; });
    np.warnings.length = baseWarnings;
    out = buildNetworkOnce(np, existingTracks, (st, d, n) => onProgress(pass === 1 ? st : `${st} (levelling crossings, pass ${pass})`, d, n));
    onProgress(pass === 1 ? 'Finding level crossings' : `Finding level crossings (pass ${pass})`, 0, 1);
    const { signals, hits } = levelCrossings(out.tracks, np.frame, existingTracks);
    const plans = new Map(np.corridors.map(c => [c.id, c.plan]));
    let added = 0; const stuck: LngLat[] = [];
    // pin every level crossing found so far (not only those off 0 m), so later ramps cannot move them
    for (const h of hits) for (const [tr, z] of [[h.a, h.za], [h.b, h.zb]] as [any, number][]) {
      if (tr._c === undefined) { if (Math.abs(z) > 0.05) stuck.push(h.coords); continue; }   // existing track: cannot be changed
      const pl = plans.get(tr._c); if (!pl) continue;
      const s = projectOnChain(pl.chain, toXY(pl.chain.frame, h.coords)).pos;
      const list = zero.get(tr._c) ?? []; if (list.some(v => Math.abs(v - s) < 10)) continue;
      list.push(s); zero.set(tr._c, list); if (Math.abs(z) > 0.05) added++;
    }
    // a pin near a junction also pins the line it joins, so the two still meet at the same height
    for (const c of np.corridors) for (const [j, atStart] of [[c.start, true], [c.end, false]] as [any, boolean][]) {
      if (!j) continue;
      const pl = plans.get(c.id)!; const near = (zero.get(c.id) ?? []).some(s => atStart ? s - pl.S0 < 80 : pl.S1 - s < 80);
      if (!near) continue;
      const list = zero.get(j.parent) ?? []; if (list.some(v => Math.abs(v - j.s) < 10)) continue;
      list.push(j.s); zero.set(j.parent, list); added++;
    }
    if ((globalThis as any).process?.env?.LT_DEBUG) console.log('pass', pass, 'added', added, 'left', hits.filter(h => Math.abs(h.za) > 0.05 || Math.abs(h.zb) > 0.05).map(h => h.coords.map(v => v.toFixed(5)).join(',') + ' ' + h.za.toFixed(2) + '/' + h.zb.toFixed(2)).slice(0, 12));
    if (!added || pass === PASSES) {
      for (const d of signals) out.signals.push(d);
      if (stuck.length) np.warnings.push(`${stuck.length} level crossings with existing track are not at 0 m because that track is raised or lowered there; check them in game.`);
      const left = hits.filter(h => (h.a._c !== undefined && Math.abs(h.za) > 0.05) || (h.b._c !== undefined && Math.abs(h.zb) > 0.05));
      if (left.length) np.warnings.push(`${left.length} level crossings could not be brought exactly to 0 m (right beside a station, junction or switchback); check them in game at ${left.slice(0, 10).map(h => `${h.coords[1].toFixed(5)}, ${h.coords[0].toFixed(5)} (${Math.max(Math.abs(h.za), Math.abs(h.zb)).toFixed(2)} m)`).join('; ')}${left.length > 10 ? ' and others' : ''}.`);
      break;
    }
  }
  onProgress('Grouping interchange stations', 0, 1);
  out.stationGroups = groupInterchanges(out.stations, np.frame);
  return out;
}

function buildNetworkOnce(np: NetworkPlan, existingTracks: any[], onProgress: Progress): Generated {
  const out: Generated = { tracks: [], trackGroups: [], stations: [], stNodes: [], signals: [], stationGroups: [], profile: [], outline: [],
    report: { lengthKm: 0, tracks: 0, maxGradePct: 0, minRadiusM: Infinity, tightCurves: 0, belowMinRadius: 0, trackType: '', featuresShort: [], steepAt: [] },
    viewport: [0, 0], breakPoints: [] };
  const gens = new Map<number, Generated>();
  const order = [...np.corridors].sort((a, b) => a.id - b.id);
  // tracks indexed by area, so crossing checks only look at nearby track
  const trackGrid = new Grid<any>(0.01);
  const addToGrid = (tr: any) => { const [a, b, c, d] = bboxOf(tr.coords); trackGrid.add(tr, a, b, c, d); };
  existingTracks.forEach(addToGrid);
  const nearTracks = (ch: Chain, S0: number, S1: number) => {
    const out = new Set<any>();
    for (let s = S0; s <= S1 + 199; s += 200) { const p = chainPointLL(ch, Math.min(s, S1)); for (const tr of trackGrid.near(p[0], p[1], 0.006)) out.add(tr); }
    return [...out];
  };
  let done = 0;
  const attachFrom = (c: CorridorPlan, j: { parent: number; s: number }, atStart: boolean) => {
    const pg = gens.get(j.parent); if (!pg) return undefined;
    const bp = pg.breakPoints.reduce((best, p) => (Math.abs(p.s - j.s) < Math.abs(best.s - j.s) ? p : best), pg.breakPoints[0]);
    if (!bp) return undefined;
    // match the parent's two lane points to this corridor's sides by geometry
    const ch = c.plan.chain, F = ch.frame;
    const i = atStart ? 0 : ch.pts.length - 2;
    const a = ch.pts[i], b = ch.pts[i + 1]; const d = [b[0] - a[0], b[1] - a[1]];
    const ref = atStart ? a : b;
    const side = (q: LngLat) => { const x = toXY(F, q); return d[0] * (x[1] - ref[1]) - d[1] * (x[0] - ref[0]); };
    const [p1, p2] = [bp.left, bp.right];
    return side(p1) > side(p2) ? { left: p1, right: p2, level: bp.z } : { left: p2, right: p1, level: bp.z };
  };
  for (const c of order) {
    const plan = c.plan;
    plan.attachStart = c.start ? attachFrom(c, c.start, true) : undefined;
    plan.attachEnd = c.end ? attachFrom(c, c.end, false) : undefined;
    // grade-separate from track built so far (and the save), except right at this corridor's junctions
    if (done++ % 3 === 0) onProgress('Building track', done, order.length);
    const before = plan.features.length;
    addCrossings(plan, nearTracks(plan.chain, plan.S0, plan.S1));
    plan.features = plan.features.filter((f, k) => k < before || f.kind !== 'crossing' || ((!c.start || f.start - plan.S0 > 150) && (!c.end || plan.S1 - f.end > 150)));
    plan.warnings = plan.warnings.filter(w => !/runs alongside/.test(w));
    const g = generate(plan);
    g.tracks.forEach(tr => { tr._c = c.id; addToGrid(tr); });
    gens.set(c.id, g);
    for (const [to, from] of [[out.tracks, g.tracks], [out.trackGroups, g.trackGroups], [out.stations, g.stations], [out.stNodes, g.stNodes], [out.signals, g.signals], [out.outline, g.outline]] as any[][]) for (const x of from) to.push(x);
    out.outline.push([NaN, NaN]);
    out.report.lengthKm += g.report.lengthKm; out.report.tracks += g.report.tracks;
    out.report.maxGradePct = Math.max(out.report.maxGradePct, g.report.maxGradePct);
    out.report.minRadiusM = Math.min(out.report.minRadiusM, g.report.minRadiusM);
    out.report.tightCurves += g.report.tightCurves; out.report.belowMinRadius += g.report.belowMinRadius;
    out.report.featuresShort.push(...g.report.featuresShort.map(f => ({ ...f, label: `${c.name}: ${f.label}` })));
    if (g.report.steepAt.length) np.warnings.push(`${c.name}: too steep at ${g.report.steepAt.map(v => (v / 1000).toFixed(2)).join(', ')} km (a crossing or junction is too close to a station or crossover).`);
    out.report.steepAt.push(...g.report.steepAt);
  }
  const mid = out.outline.filter(p => isFinite(p[0]));
  out.viewport = mid.length ? [mid.reduce((s, p) => s + p[0], 0) / mid.length, mid.reduce((s, p) => s + p[1], 0) / mid.length] : [0, 0];
  out.report.trackType = [...new Set(np.corridors.map(c => c.plan.options.trackType))].join(', ');
  return out;
}

/** Level crossings between tracks (lanes crossing at a flat junction, or lines that could not be separated) need
 *  diamond signals, as the game builds them. `fixed` tracks (already in the save) are checked against new track only. */
export function levelCrossings(tracks: any[], F: Frame, fixed: any[] = []): { signals: any[]; hits: { a: any; b: any; za: number; zb: number; coords: LngLat }[] } {
  const CELL = 30; const index = new Map<string, number[]>();
  // only existing track near the new track matters
  let fixedNear: any[] = [];
  if (fixed.length) {
    const g = new Grid<boolean>(0.01); for (const tr of tracks) { const [a, b, c, d] = bboxOf(tr.coords); g.add(true, a, b, c, d); }
    fixedNear = fixed.filter(tr => { const [a, b, c, d] = bboxOf(tr.coords); return g.near((a + c) / 2, (b + d) / 2, Math.max(c - a, d - b) / 2 + 0.01).length > 0; });
  }
  const all = [...tracks, ...fixedNear]; const nNew = tracks.length;
  const P = all.map(t => t.coords.map((c: LngLat) => toXY(F, c)));
  const cumL = P.map((pts: number[][]) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i], pts[i - 1])); return c; });
  P.forEach((pts: number[][], ti: number) => { const seen = new Set<string>(); for (const p of pts) { const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`; if (!seen.has(k)) { seen.add(k); (index.get(k) ?? index.set(k, []).get(k)!).push(ti); } } });
  const signals: any[] = []; const hits: { a: any; b: any; za: number; zb: number; coords: LngLat }[] = []; const done = new Set<string>();
  for (const list of index.values()) for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
    const i = list[x], j = list[y]; if (i >= nNew && j >= nNew) continue;
    const key = i < j ? `${i}|${j}` : `${j}|${i}`; if (done.has(key)) continue; done.add(key);
    const A = all[i], B = all[j];
    if (A.type === 'scissors-crossover' && B.type === 'scissors-crossover') continue;
    for (let a = 0; a < P[i].length - 1; a++) for (let b = 0; b < P[j].length - 1; b++) {
      const h = intersect(P[i][a], P[i][a + 1], P[j][b], P[j][b + 1]);
      if (!h || h.t < 1e-6 || h.t > 1 - 1e-6 || h.u < 1e-6 || h.u > 1 - 1e-6) continue;   // shared end points are switches, not crossings
      const ga = cumL[i][a] + h.t * (cumL[i][a + 1] - cumL[i][a]), gb = cumL[j][b] + h.u * (cumL[j][b + 1] - cumL[j][b]);
      const pa = ga * (A.length / (cumL[i][cumL[i].length - 1] || 1)), pb = gb * (B.length / (cumL[j][cumL[j].length - 1] || 1));
      const za = A.startElevation + (A.endElevation - A.startElevation) * (pa / (A.length || 1)), zb = B.startElevation + (B.endElevation - B.startElevation) * (pb / (B.length || 1));
      if (Math.abs(za - zb) > 1) continue;   // grade separated
      const c = rnd(F, [P[i][a][0] + h.t * (P[i][a + 1][0] - P[i][a][0]), P[i][a][1] + h.t * (P[i][a + 1][1] - P[i][a][1])]);
      const w = 10 / 2;
      hits.push({ a: A, b: B, za, zb, coords: c });
      signals.push({ id: `diamond-${c[0]}-${c[1]}`, signalTracks: [
        { trackId: A.id, areaCovered: { start: Math.max(0, pa - w), end: Math.min(A.length, pa + w) } },
        { trackId: B.id, areaCovered: { start: Math.max(0, pb - w), end: Math.min(B.length, pb + w) } }],
        coords: c, type: 'diamond', buildType: 'constructed', status: { occupations: [], reservedBy: null } });
    }
  }
  const seen = new Map<string, number>();
  for (const d of signals) { const n = seen.get(d.id) ?? 0; seen.set(d.id, n + 1); if (n) d.id = `${d.id}-${n + 1}`; }
  return { signals, hits };
}

/** One station group per real station: same OSM station, or the same name within 500 m. */
function groupInterchanges(stations: any[], F: Frame): any[] {
  const groups: { name: string; ids: string[]; pts: LngLat[]; keys: Set<string> }[] = [];
  for (const s of stations) {
    const g = groups.find(g => (s._key && g.keys.has(s._key)) || (g.name === s.name && g.pts.some(p => dist(toXY(F, p), toXY(F, s.coords)) < 500)));
    if (g) { g.ids.push(s.id); g.pts.push(s.coords); if (s._key) g.keys.add(s._key); }
    else groups.push({ name: s.name, ids: [s.id], pts: [s.coords], keys: new Set(s._key ? [s._key] : []) });
  }
  for (const s of stations) delete s._key;
  return groups.map(g => {
    const lngs = g.pts.map(p => p[0]), lats = g.pts.map(p => p[1]);
    return { id: uuid(), name: g.name, stationIds: g.ids, center: [lngs.reduce((a, b) => a + b, 0) / lngs.length, lats.reduce((a, b) => a + b, 0) / lats.length],
      bounds: { minLng: Math.min(...lngs), maxLng: Math.max(...lngs), minLat: Math.min(...lats), maxLat: Math.max(...lats) } };
  });
}
