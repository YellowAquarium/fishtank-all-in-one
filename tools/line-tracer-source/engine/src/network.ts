// Network planner (Line Tracer 1.7.0): turns every chosen route into double-track corridors.
//
// 1. Shared track is found by identity: two routes share a line only where they run over the same mapped track
//    (or its up/down partner). Earlier versions guessed from distance, which merged neighbouring lines.
// 2. Each corridor runs down the middle of its real up and down tracks.
// 3. The sideways position of every corridor is worked out for all lines together (see solveLayout), so a wide
//    multi-track corridor keeps its real left-to-right order and spreads evenly to the game's track spacing.
// 4. Station platforms take their share of the room, and junctions are eased out from the line they leave.
import {
  osmIndex, buildChain, reframeChain, listStops, projectOnChain, planFromChain, makeFrame, chainPointLL, toXY, toLL, dist,
  VANILLA_TRACKS, RAIL_KINDS, CONNECTABLE,
} from './engine';
import type { OsmData, Options, Chain, Stop, Plan, CorridorPlan, NetworkPlan, Progress, LngLat } from './engine';

type XY = [number, number];
const D2R = Math.PI / 180;
/** From a track's centre to the far edge of a 4 m side platform, and from a track's centre to the side of a train. */
const PLATFORM_REACH = 5.8, TRAIN_HALF = 1.8;
const STEP = 10;            // layout samples (m)
const EASE = 140;           // length over which a line leaving a junction reaches full spacing (m)
const smooth01 = (u: number) => { const v = Math.max(0, Math.min(1, u)); return v * v * (3 - 2 * v); };

const at = (ch: Chain, s: number): { p: XY; i: number; t: number } => {
  let lo = 0, hi = ch.cum.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ch.cum[m] <= s) lo = m; else hi = m; }
  const L = ch.cum[hi] - ch.cum[lo]; const t = L ? Math.max(0, Math.min(1, (s - ch.cum[lo]) / L)) : 0;
  return { p: [ch.pts[lo][0] + t * (ch.pts[hi][0] - ch.pts[lo][0]), ch.pts[lo][1] + t * (ch.pts[hi][1] - ch.pts[lo][1])], i: lo, t };
};
/** Direction of travel at s, averaged over a short length so single vertices do not matter. */
const dirAt = (ch: Chain, s: number, w = 12): XY => {
  const a = at(ch, Math.max(0, s - w)).p, b = at(ch, Math.min(ch.total, s + w)).p; const L = dist(a, b) || 1;
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
};
const cumOf = (pts: XY[]) => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i], pts[i - 1])); return c; };
const subChain = (ch: Chain, i0: number, i1: number): Chain => {
  const pts = ch.pts.slice(i0, i1 + 1), cum = cumOf(pts), o = ch.cum[i0];
  return { frame: ch.frame, pts, cum, tags: [ch.tags[i0 + 1] ?? {}, ...ch.tags.slice(i0 + 1, i1 + 1)], wayIds: [ch.wayIds[i0 + 1] ?? -1, ...ch.wayIds.slice(i0 + 1, i1 + 1)],
    verts: ch.verts!.slice(i0, i1 + 1), total: cum[cum.length - 1], gaps: ch.gaps.filter(g => g >= o && g < ch.cum[i1]).map(g => g - o) };
};
function gauss(v: number[], sigma: number): number[] {
  const K = Math.ceil(3 * sigma), w = Array.from({ length: 2 * K + 1 }, (_, k) => Math.exp(-0.5 * ((k - K) / sigma) ** 2));
  return v.map((_, i) => { let a = 0, n = 0; for (let k = -K; k <= K; k++) { const x = v[i + k]; if (x === undefined) continue; a += w[k + K] * x; n += w[k + K]; } return a / n; });
}
function median(v: number[], r: number): number[] { return v.map((_, i) => { const w = v.slice(Math.max(0, i - r), i + r + 1).sort((a, b) => a - b); return w[w.length >> 1]; }); }

interface Seg { a: XY; b: XY; key: number; way: number; va: number; vb: number }
class SegGrid<T extends { a: XY; b: XY }> {
  m = new Map<number, T[]>();
  constructor(private c: number) {}
  private k(x: number, y: number) { return (x + 200000) * 400001 + (y + 200000); }
  add(s: T) {
    const c = this.c, x0 = Math.floor(Math.min(s.a[0], s.b[0]) / c), x1 = Math.floor(Math.max(s.a[0], s.b[0]) / c), y0 = Math.floor(Math.min(s.a[1], s.b[1]) / c), y1 = Math.floor(Math.max(s.a[1], s.b[1]) / c);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      if ((x1 > x0 && y1 > y0)) {   // long diagonal pieces: only the cells they pass near
        const px = (x + 0.5) * c, py = (y + 0.5) * c; const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy) || 1;
        if (Math.abs(dx * (py - s.a[1]) - dy * (px - s.a[0])) / L > c) continue;
      }
      const k = this.k(x, y); const l = this.m.get(k); if (l) l.push(s); else this.m.set(k, [s]);
    }
  }
  *near(p: XY, r: number): Generator<T> {
    const c = this.c; for (let x = Math.floor((p[0] - r) / c); x <= Math.floor((p[0] + r) / c); x++) for (let y = Math.floor((p[1] - r) / c); y <= Math.floor((p[1] + r) / c); y++) { const l = this.m.get(this.k(x, y)); if (l) yield* l; }
  }
}
/** Closest point of a segment to p, with the signed sideways distance measured along normal n. */
const foot = (s: { a: XY; b: XY }, p: XY) => {
  const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L2 = dx * dx + dy * dy; if (!L2) return null;
  const t = Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / L2)); const L = Math.sqrt(L2);
  const q: XY = [s.a[0] + t * dx, s.a[1] + t * dy]; return { t, q, d: dist(p, q), dir: [dx / L, dy / L] as XY };
};

interface Trace { route: number; name: string; ch: Chain; stops: Stop[]; full: number }
interface Junction { parent: number; s: number }
interface Corridor {
  id: number; name: string; route: number; cls: string; type: string;
  mid: Chain;                       // middle of the real up and down tracks, global frame
  half: number[];                   // half the real distance between the two tracks, per point of mid
  start?: Junction; end?: Junction; openStart: boolean; openEnd: boolean; stops: Stop[];
}

export function planNetwork(osm: OsmData, routeIds: number[], base: Omit<Options, 'routeId' | 'fromStop' | 'toStop'>, onProgress: Progress = () => {}): NetworkPlan {
  onProgress('Indexing the data', 0, 1);
  const ix = osmIndex(osm), net = ix.net, nv = net.lng.length;
  if (!nv) throw new Error('No railway track in the data.');
  let lng0 = 0, lat0 = 0; for (let i = 0; i < nv; i++) { lng0 += net.lng[i]; lat0 += net.lat[i]; }
  const frame = makeFrame(lng0 / nv, lat0 / nv);
  const warnings: string[] = [], routesUsed: NetworkPlan['routesUsed'] = [];
  const where = (p: XY) => { const q = toLL(frame, p); return `${q[1].toFixed(5)}, ${q[0].toFixed(5)}`; };
  // only build inside the exported area: route relations also carry the geometry of their parts outside it
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const w of osm.ways.values()) if (w.geometry && RAIL_KINDS.has(w.tags?.railway)) for (const g of w.geometry) { if (g.lon < x0) x0 = g.lon; if (g.lon > x1) x1 = g.lon; if (g.lat < y0) y0 = g.lat; if (g.lat > y1) y1 = g.lat; }
  const inArea = (v: number) => net.lng[v] >= x0 && net.lng[v] <= x1 && net.lat[v] >= y0 && net.lat[v] <= y1;
  const VXY = (v: number): XY => toXY(frame, [net.lng[v], net.lat[v]]);
  const ek = (a: number, b: number) => (a < b ? a * nv + b : b * nv + a);

  // ---------- trace every route; a train that reverses gives two pieces, a loop line is opened at two places ----------
  const traces: Trace[] = []; const whole = new Map<number, { ch: Chain; stops: Stop[]; tags: any }>();
  for (const [k, id] of routeIds.entries()) {
    const name = osm.routes.find(x => x.id === id)?.name ?? String(id);
    if (k % 5 === 0) onProgress('Tracing routes', k, routeIds.length);
    let ch: Chain; try { ch = buildChain(osm, id, frame, true); } catch (e: any) { routesUsed.push({ id, name, status: `skipped: ${e.message}` }); continue; }
    const stops = listStops(osm, id, ch).filter(s => !s.name.startsWith('Unnamed') && (s.off ?? 0) < 100)   /* stops the trace never reaches */;
    whole.set(id, { ch, stops, tags: ix.relations.get(id)?.tags ?? {} });
    const cuts = [0]; const n = ch.pts.length;
    for (let i = 1; i < n - 1; i++) {
      const a = ch.pts[i - 1], b = ch.pts[i], c = ch.pts[i + 1]; const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
      if ((ux * vx + uy * vy) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1)) < 0.6) cuts.push(i);
    }
    cuts.push(n - 1);
    if (cuts.length === 2 && ch.total > 5000 && dist(ch.pts[0], ch.pts[n - 1]) < 800) cuts.splice(1, 0, at(ch, ch.total / 2).i);
    for (let i = 1; i < cuts.length; i++) {
      if (cuts[i] <= cuts[i - 1]) continue;
      const sub = subChain(ch, cuts[i - 1], cuts[i]), a = ch.cum[cuts[i - 1]], b = ch.cum[cuts[i]];
      if (sub.total > 1) traces.push({ route: id, name, ch: sub, stops: stops.filter(s => s.pos >= a - 1 && s.pos <= b + 1).map(s => ({ ...s, pos: s.pos - a })), full: ch.total });
    }
  }
  traces.sort((a, b) => b.ch.total - a.ch.total);

  // ---------- the route running the other way: most of the same stations, in the opposite order ----------
  onProgress('Pairing up and down tracks', 0, 1);
  const partnerOf = new Map<number, number>();
  {
    const ids = [...whole.keys()], pos = new Map(ids.map(id => [id, new Map(whole.get(id)!.stops.map((s, i) => [s.key, i]))]));
    const byStop = new Map<string, number[]>(); for (const id of ids) for (const k of pos.get(id)!.keys()) (byStop.get(k) ?? byStop.set(k, []).get(k)!).push(id);
    for (const id of ids) {
      const A = pos.get(id)!, W = whole.get(id)!; const cand = new Map<number, number>(); for (const k of A.keys()) for (const o of byStop.get(k)!) if (o !== id) cand.set(o, (cand.get(o) ?? 0) + 1);
      let best = 0.45, bo = -1;
      for (const [o, n] of cand) {
        if (n < 2) continue; const B = pos.get(o)!, O = whole.get(o)!; if (O.tags.route !== W.tags.route) continue;
        let up = 0, dn = 0, prev = -1; for (const k of A.keys()) { const j = B.get(k); if (j === undefined) continue; if (prev >= 0) (j > prev ? up++ : dn++); prev = j; }
        if (dn <= up) continue;
        const sc = n / (A.size + B.size - n) + (W.tags.ref && W.tags.ref === O.tags.ref ? 0.15 : 0) + (W.tags.colour && W.tags.colour === O.tags.colour ? 0.05 : 0);
        if (sc > best) { best = sc; bo = o; }
      }
      if (bo >= 0) partnerOf.set(id, bo);
    }
  }
  // every track piece used by a route, with the ways trains run over it, for finding partners without a reverse route
  const use = new Map<number, number>();   // bit 1: low to high vertex, bit 2: high to low
  for (const w of whole.values()) { const v = w.ch.verts!; for (let i = 1; i < v.length; i++) if (w.ch.wayIds[i] !== -1) { const k = ek(v[i - 1], v[i]); use.set(k, (use.get(k) ?? 0) | (v[i - 1] < v[i] ? 1 : 2)); } }
  const railGrid = new SegGrid<Seg>(60);
  for (const [way, vs] of net.wayVerts) {
    const t = net.wayTags.get(way) ?? {}; if (t.service) { let u = false; for (let i = 1; i < vs.length && !u; i++) u = use.has(ek(vs[i - 1], vs[i])); if (!u) continue; }
    for (let i = 1; i < vs.length; i++) railGrid.add({ a: VXY(vs[i - 1]), b: VXY(vs[i]), key: ek(vs[i - 1], vs[i]), way, va: vs[i - 1], vb: vs[i] });
  }

  // ---------- corridors ----------
  const own = new Map<number, { c: number; s: number }>();          // track piece -> corridor and position
  const vown = new Map<number, { c: number; s: number }>();         // same for the points between them
  const claim = (va: number, vb: number, c: number, s: number) => { const k = ek(va, vb); if (own.has(k)) return; own.set(k, { c, s }); for (const v of [va, vb]) if (!vown.has(v)) vown.set(v, { c, s }); };
  const cors: Corridor[] = []; const links: { a: number; b: number; p: XY }[] = [];
  const classOf = (tg: any) => tg?.railway === 'subway' ? 'heavy-metro' : ['light_rail', 'tram', 'monorail', 'funicular'].includes(tg?.railway) ? 'light-rail' : 'commuter';
  const typeFor = (cls: string, sub: Chain) => {
    if (base.trackType !== 'auto' && VANILLA_TRACKS[base.trackType]) return base.trackType;
    if (cls !== 'commuter') return cls;
    let yes = 0, no = 0; for (let i = 1; i < sub.pts.length; i++) { const e = sub.tags[i]?.electrified; const L = sub.cum[i] - sub.cum[i - 1]; if (e === 'no') no += L; else if (e) yes += L; }
    return no > yes ? 'commuter-rail-diesel' : 'commuter-rail';
  };
  const near = (c: number, p: XY, s: number, w = 1500) => projectOnChain(cors[c].mid, p, Math.max(0, Math.min(cors[c].mid.total, s)), w);

  /** Middle of the double line for a stretch of one track: halfway to its up/down partner. */
  const makeMid = (tr: Trace, i0: number, i1: number): { mid: Chain; half: number[]; mates: Seg[] } => {
    const sub = subChain(tr.ch, i0, i1); const pid = partnerOf.get(tr.route); const pch = pid !== undefined ? whole.get(pid)!.ch : null;
    const pset = pch ? new Set(pch.verts!.slice(1).map((v, i) => ek(pch.verts![i], v))) : null;
    const n = Math.max(2, Math.ceil(sub.total / STEP) + 1), ss = Array.from({ length: n }, (_, i) => sub.total * i / (n - 1));
    const lat: number[] = [], mates: (Seg | null)[] = [];
    for (const s of ss) {
      const { p, i } = at(sub, s), d = dirAt(sub, s), nrm: XY = [-d[1], d[0]]; const myKey = ek(sub.verts![i], sub.verts![i + 1] ?? sub.verts![i]);
      if (pset?.has(myKey)) { lat.push(0); mates.push(null); continue; }        // both directions use this track: single line
      let best = Infinity, bl = 0, bs: Seg | null = null;
      for (const g of railGrid.near(p, 32)) {
        if (g.key === myKey) continue; const f = foot(g, p); if (!f || f.d > 32 || f.d < 2.4 || (f.t <= 0 || f.t >= 1) && f.d > 0 && Math.abs((f.q[0] - p[0]) * d[0] + (f.q[1] - p[1]) * d[1]) > 1.5) continue;
        const cos = f.dir[0] * d[0] + f.dir[1] * d[1]; if (Math.abs(cos) < 0.95) continue;
        const l = (f.q[0] - p[0]) * nrm[0] + (f.q[1] - p[1]) * nrm[1]; const o = own.get(g.key);
        let sc: number;
        if (pset?.has(g.key)) sc = f.d - 100;
        else {
          if (o) continue; if (f.d > 16) continue;
          const u = use.get(g.key) ?? 0, along = (g.va < g.vb) === (cos > 0) ? 1 : 2; const t = net.wayTags.get(g.way) ?? {};
          const against = (u && !(u & along)) || (!u && t.oneway === 'yes' && cos < 0); if (!against && (u || t.oneway === 'yes')) continue;
          if (classOf(t) !== classOf(sub.tags[i + 1] ?? {})) continue; sc = f.d + (against ? 0 : 6);
        }
        if (sc < best) { best = sc; bl = l; bs = g; }
      }
      lat.push(bl); mates.push(bs);
    }
    const sm = gauss(median(lat, 6), 5);
    const pts: XY[] = [], half: number[] = [], tags: any[] = [], wayIds: number[] = [];
    ss.forEach((s, k) => { const { p, i } = at(sub, s), d = dirAt(sub, s, 20); pts.push([p[0] - d[1] * sm[k] / 2, p[1] + d[0] * sm[k] / 2]); half.push(Math.abs(sm[k]) / 2); tags.push(sub.tags[Math.min(i + 1, sub.tags.length - 1)]); wayIds.push(sub.wayIds[Math.min(i + 1, sub.wayIds.length - 1)]); });
    const cum = cumOf(pts), sc = cum[cum.length - 1] / (sub.total || 1);
    return { mid: { frame, pts, cum, tags, wayIds, total: cum[cum.length - 1], gaps: sub.gaps.map(g => g * sc) }, half, mates: mates.filter(Boolean) as Seg[] };
  };
  const heading = (c: number, s: number) => dirAt(cors[c].mid, s, 15);

  const builtKm = new Map<number, number>(), pendingStops: { tr: Trace; own: ({ c: number; s: number } | null)[] }[] = [];
  let dropped = 0;
  for (const [k, tr] of traces.entries()) {
    if (k % 5 === 0) onProgress('Finding shared track', k, traces.length);
    const ch = tr.ch, v = ch.verts!, M = ch.pts.length - 1;           // pieces 1..M
    const len = (i: number) => ch.cum[i] - ch.cum[i - 1], mids = (i: number): XY => [(ch.pts[i][0] + ch.pts[i - 1][0]) / 2, (ch.pts[i][1] + ch.pts[i - 1][1]) / 2];
    const cls: string[] = ['']; for (let i = 1; i <= M; i++) cls.push(base.trackType !== 'auto' ? 'any' : classOf(ch.tags[i]));
    for (let i = 1; i <= M;) { let j = i; while (j < M && cls[j + 1] === cls[i]) j++; if (i > 1 && ch.cum[j] - ch.cum[i - 1] < 300) for (let q = i; q <= j; q++) cls[q] = cls[i - 1]; i = j + 1; }
    const cov: ({ c: number; s: number } | null)[] = [null]; for (let i = 1; i <= M; i++) cov.push(ch.wayIds[i] === -1 ? null : own.get(ek(v[i - 1], v[i])) ?? null);
    const out = (i: number) => !inArea(v[i - 1]) || !inArea(v[i]);
    const runs = () => { const r: [number, number][] = []; for (let i = 1; i <= M;) { if (cov[i]) { i++; continue; } let j = i; while (j < M && !cov[j + 1]) j++; r.push([i, j]); i = j + 1; } return r; };
    /** Does this run stay beside corridor c the whole way? Then it is a platform loop or passing track of that line. */
    const beside = (a: number, b: number, c: number, s: number, R: number) => {
      const res: { c: number; s: number }[] = []; for (let i = a; i <= b; i++) { const q = near(c, mids(i), s, 1500); if (q.off > R) return null; res.push({ c, s: q.pos }); s = q.pos; } return res;
    };
    for (const [a, b] of runs()) {
      const L = ch.cum[b] - ch.cum[a - 1], p = a > 1 ? cov[a - 1] : null, q = b < M ? cov[b + 1] : null;
      let r: { c: number; s: number }[] | null = null;
      if (p && q && p.c === q.c && L < 2500) r = beside(a, b, p.c, p.s, 45) ?? (L < 500 ? Array.from({ length: b - a + 1 }, () => p) : null);
      else if (p && q && p.c !== q.c && L < 600) {                       // from one line to the next: one link per pair of lines per place
        const m = mids((a + b) >> 1); if (links.some(l => ((l.a === p.c && l.b === q.c) || (l.a === q.c && l.b === p.c)) && dist(l.p, m) < 1200)) r = Array.from({ length: b - a + 1 }, (_, i) => (i * 2 < b - a ? p : q));
      } else if ((!p || !q) && (p || q) && L < 700) r = beside(a, b, (p ?? q)!.c, (p ?? q)!.s, 30);
      if (r) for (let i = a; i <= b; i++) { cov[i] = r[i - a]; if (ch.wayIds[i] !== -1) claim(v[i - 1], v[i], r[i - a].c, r[i - a].s); }
    }
    for (const [a0, b0] of runs()) {
      // cut at the edge of the area and where the kind of track changes
      const parts: [number, number][] = []; let s0 = -1;
      for (let i = a0; i <= b0 + 1; i++) { const off = i > b0 || out(i); if (s0 > 0 && (off || cls[i] !== cls[s0])) { parts.push([s0, i - 1]); s0 = -1; } if (!off && s0 < 0) s0 = i; }
      for (let [a, b] of parts) {
        let L = ch.cum[b] - ch.cum[a - 1];
        const P = a > 1 && a === a0 ? cov[a - 1] : null, Q = b < M && b === b0 ? cov[b + 1] : null;
        const sj: Junction | undefined = P ? { parent: P.c, s: P.s } : a === 1 && vown.has(v[0]) ? { parent: vown.get(v[0])!.c, s: vown.get(v[0])!.s } : undefined;
        const ej: Junction | undefined = Q ? { parent: Q.c, s: Q.s } : b === M && vown.has(v[M]) ? { parent: vown.get(v[M])!.c, s: vown.get(v[M])!.s } : undefined;
        if (L < 80 && !(sj && ej && sj.parent !== ej.parent)) { dropped++; continue; }
        const kindStart = a > 1 && !P && !out(a - 1), kindEnd = b < M && !Q && !out(b + 1);
        // a short link between two lines needs length to swing across: start earlier and end later along the lines it joins
        const want = sj && ej ? 170 : 0;
        if (L < want) { while (L < want && (a > 1 || b < M)) { const l = L; if (a > 1 && cov[a - 1]?.c === sj!.parent) { a--; L += len(a); } if (b < M && cov[b + 1]?.c === ej!.parent && L < want + 60) { b++; L += len(b); } if (L === l) break; } }
        const { mid, half, mates } = makeMid(tr, a - 1, b); const id = cors.length;
        const c: Corridor = { id, name: tr.name, route: tr.route, cls: cls[Math.min(a + ((b - a) >> 1), b)], type: '', mid, half, start: sj, end: ej, openStart: !!sj || kindStart, openEnd: !!ej || kindEnd, stops: [] };
        c.type = typeFor(c.cls, mid);
        for (const e of ['start', 'end'] as const) {
          const j = c[e]; if (!j) continue; const p = e === 'start' ? mid.pts[0] : mid.pts[mid.pts.length - 1]; const pr = near(j.parent, p, j.s, 3000); j.s = pr.pos;
          const h = heading(j.parent, j.s), d = dirAt(mid, e === 'start' ? 0 : mid.total, 25);
          if (pr.off > 60 || Math.abs(h[0] * d[0] + h[1] * d[1]) < Math.cos(35 * D2R)) c[e] = undefined;
          else if (!CONNECTABLE(cors[j.parent].type, c.type)) { warnings.push(`${c.name} meets ${cors[j.parent].name} but their track types cannot be joined; that end is left open.`); c[e] = undefined; }
        }
        cors.push(c); if (sj && ej && L < 1200) links.push({ a: sj.parent, b: ej.parent, p: at(mid, mid.total / 2).p });
        const scale = mid.total / (ch.cum[b] - ch.cum[a - 1] || 1);
        for (let i = a; i <= b; i++) { const s = (((ch.cum[i] + ch.cum[i - 1]) / 2) - ch.cum[a - 1]) * scale; if (!cov[i]) cov[i] = { c: id, s }; if (ch.wayIds[i] !== -1) claim(v[i - 1], v[i], id, s); }
        for (const g of mates) if (!own.has(g.key)) claim(g.va, g.vb, id, near(id, [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2], mid.total / 2, mid.total).pos);
        builtKm.set(tr.route, (builtKm.get(tr.route) ?? 0) + mid.total / 1000);
      }
    }
    // the opposite direction's track beside this one belongs to the same line
    const pid = partnerOf.get(tr.route);
    if (pid !== undefined && k < traces.length) {
      const pc = whole.get(pid)!.ch, pv = pc.verts!; const g = new SegGrid<{ a: XY; b: XY; i: number }>(60); for (let i = 1; i <= M; i++) g.add({ a: ch.pts[i - 1], b: ch.pts[i], i });
      for (let i = 1; i < pv.length; i++) {
        if (pc.wayIds[i] === -1 || own.has(ek(pv[i - 1], pv[i]))) continue; const a = pc.pts[i - 1], b = pc.pts[i], m: XY = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = dist(a, b) || 1;
        let bd = 45, bi = -1; for (const s of g.near(m, 45)) { const f = foot(s, m); if (f && f.d < bd && Math.abs(f.dir[0] * (b[0] - a[0]) + f.dir[1] * (b[1] - a[1])) / L > 0.85) { bd = f.d; bi = s.i; } }
        if (bi > 0 && cov[bi]) claim(pv[i - 1], pv[i], cov[bi]!.c, near(cov[bi]!.c, m, cov[bi]!.s).pos);
      }
    }
    pendingStops.push({ tr, own: cov });
  }
  // ---------- stops go on the line whose track they are on ----------
  for (const { tr, own: cov } of pendingStops) for (const s of tr.stops) {
    const i = Math.min(tr.ch.pts.length - 1, at(tr.ch, s.pos).i + 1); let o = cov[i]; for (let d = 1; !o && d < 6; d++) o = cov[i - d] ?? cov[i + d] ?? null; if (!o) continue;
    const pr = near(o.c, at(tr.ch, s.pos).p, o.s, 400); if (pr.off > 60) continue;
    cors[o.c].stops.push({ ...s, pos: pr.pos });
  }

  // ---------- stations, then the junctions that must keep clear of them ----------
  const plans: (Plan | null)[] = [];
  const localOf = (c: Corridor) => { const m = toLL(frame, at(c.mid, c.mid.total / 2).p); return reframeChain(c.mid, makeFrame(m[0], m[1])); };
  const kids: { c: number; e: 'start' | 'end' }[][] = cors.map(() => []);
  for (const c of cors) for (const e of ['start', 'end'] as const) if (c[e]) kids[c[e]!.parent].push({ c: c.id, e });
  for (const c of cors) {
    if (c.id % 5 === 0) onProgress('Planning stations and stretches', c.id, cors.length);
    const loc = localOf(c), k = loc.total / (c.mid.total || 1); loc.half = c.half;
    const stops = c.stops.map(s => ({ ...s, pos: s.pos * k })).sort((a, b) => a.pos - b.pos).filter((s, i, arr) => !arr.slice(0, i).some(o => o.key === s.key || Math.abs(o.pos - s.pos) < 60 || (o.name === s.name && Math.abs(o.pos - s.pos) < 400)));
    try {
      const pl = planFromChain(osm, loc, stops, { ...base, trackType: c.type, routeId: c.route, fromStop: 0, toStop: 0 }, { terminusStart: !c.openStart, terminusEnd: !c.openEnd });
      pl.trackReason = base.trackType !== 'auto' ? 'chosen by you' : `from the track (${c.cls === 'commuter' ? 'main-line track' : c.cls === 'heavy-metro' ? 'subway track' : 'light rail, tram or monorail track'})`;
      for (const s of pl.stations) s.lateral = 0;       // the corridor already runs down the middle of its own two tracks
      // two stops too close together for both platforms: shorten the longer one
      for (let i = 1; i < pl.stations.length; i++) { const a = pl.stations[i - 1], b = pl.stations[i]; let over = a.b + 30 - b.a; for (const [q, sd] of [[a, 1], [b, -1]] as const) { const cut = Math.max(0, Math.min(over, q.length - base.minStationLength)); if (!cut) continue; if (sd > 0) q.b -= cut; else q.a += cut; q.length -= cut; q.centre = (q.a + q.b) / 2; over -= cut; } }
      plans.push(pl);
    } catch (e: any) { warnings.push(`${c.name}: ${e.message}`); plans.push(null); }
  }
  const trimmed = cors.map(() => ({ a: 0, b: Infinity }));
  for (const p of cors) {
    const pl = plans[p.id]; if (!pl) { for (const q of kids[p.id]) cors[q.c][q.e] = undefined; continue; }
    const k = pl.chain.total / (p.mid.total || 1);
    for (const q of kids[p.id]) {
      const child = cors[q.c], j = child[q.e]!; let s = j.s * k;
      const cd = dirAt(child.mid, q.e === 'start' ? 0 : child.mid.total, 25), pd = heading(p.id, j.s); const away = (q.e === 'start' ? 1 : -1) * Math.sign(cd[0] * pd[0] + cd[1] * pd[1]) || 1;   // which way along the parent the child leaves
      // straight on from the end of the parent: joined end to end
      if (away > 0 ? s > pl.chain.total - 45 : s < 45) { s = away > 0 ? pl.chain.total : 0; if (away > 0) pl.S1 = s; else pl.S0 = s; pl.scissors = pl.scissors.filter(x => away > 0 ? x.b < s - 400 : x.a > 400); j.s = s / k; continue; }
      if (s > pl.S1 - 25) pl.S1 = Math.min(pl.chain.total, s + 25); if (s < pl.S0 + 25) pl.S0 = Math.max(0, s - 25);
      s = Math.max(pl.S0 + 20, Math.min(pl.S1 - 20, s));
      pl.scissors = pl.scissors.filter(x => s < x.a - 10 || s > x.b + 10);
      const hit = pl.stations.find(e => s > e.a - 12 && s < e.b + 12);
      if (hit) {
        // shorten or slide the platforms off the switch if enough is left, else start the junction beyond the platforms
        const left = s - 12 - hit.a, right = hit.b - (s + 12), keep = Math.max(base.minStationLength, hit.length * 0.55);
        if (Math.max(left, right) >= keep) { if (left >= right) hit.b = s - 12; else hit.a = s + 12; hit.length = hit.b - hit.a; hit.centre = (hit.a + hit.b) / 2; }
        else {
          const ns = away > 0 ? hit.b + 12 : hit.a - 12, cut = Math.abs(ns - s) / k; const cs = q.e === 'start' ? cut : child.mid.total - cut;
          const off = child.mid.total > cut + 150 ? projectOnChain(p.mid, at(child.mid, cs).p, ns / k, 600).off : Infinity;
          if (off < 25 && ns > pl.S0 + 15 && ns < pl.S1 - 15) { s = ns; if (q.e === 'start') trimmed[q.c].a = Math.max(trimmed[q.c].a, cut); else trimmed[q.c].b = Math.min(trimmed[q.c].b, child.mid.total - cut); }
          else { const os = away > 0 ? hit.a - 12 : hit.b + 12; if (Math.abs(os - s) < 60 && os > pl.S0 + 15 && os < pl.S1 - 15) s = os; else if (Math.max(left, right) >= 40) { if (left >= right) hit.b = s - 12; else hit.a = s + 12; hit.length = hit.b - hit.a; hit.centre = (hit.a + hit.b) / 2; } else s = os; }
        }
      }
      j.s = Math.max(pl.S0, Math.min(pl.S1, s)) / k;
    }
  }
  // cut the trimmed ends: the plan's own S0/S1 mark where the track starts and ends
  for (const c of cors) { const pl = plans[c.id]; if (!pl) continue; const k = pl.chain.total / (c.mid.total || 1), t = trimmed[c.id];
    if (t.a > 0) pl.S0 = Math.max(pl.S0, t.a * k); if (isFinite(t.b)) pl.S1 = Math.min(pl.S1, t.b * k);
    pl.stations = pl.stations.filter(s => s.a >= pl.S0 + (c.start ? 15 : -1) && s.b <= pl.S1 - (c.end ? 15 : -1)); pl.scissors = pl.scissors.filter(s => s.a >= pl.S0 + 10 && s.b <= pl.S1 - 10); pl.features = pl.features.filter(f => f.end > pl.S0 && f.start < pl.S1); }

  // the same station on a line and on a short link beside it, or on both sides of an end-to-end join, is built once
  for (const c of cors) { const pl = plans[c.id]; if (!pl) continue;
    for (const e of ['start', 'end'] as const) { const j = c[e], pp = j && plans[j.parent]; if (!j || !pp) continue; const k = pp.chain.total / (cors[j.parent].mid.total || 1), s = j.s * k;
      const endToEnd = Math.abs(s - pp.S0) < 1 || Math.abs(s - pp.S1) < 1, link = !!c.start && !!c.end && pl.S1 - pl.S0 < 700;
      pl.stations = pl.stations.filter(q => !((link || (endToEnd && Math.abs(q.centre - (e === 'start' ? pl.S0 : pl.S1)) < 450)) && pp.stations.some(o => o.name === q.name && Math.abs(o.centre - s) < 900))); } }
  // small leftovers with no stations and no connection
  let changed = true; while (changed) { changed = false;
    for (const c of cors) { const pl = plans[c.id]; if (!pl) continue; const kid = cors.some(o => plans[o.id] && (o.start?.parent === c.id || o.end?.parent === c.id)); const L = pl.S1 - pl.S0;
      if (L < 60 || (!pl.stations.length && !kid && L < 3000 && !(c.start && c.end))) { plans[c.id] = null; changed = true; for (const o of cors) for (const e of ['start', 'end'] as const) if (o[e]?.parent === c.id) o[e] = undefined; } } }

  onProgress('Spacing parallel lines', 0, 1);
  const shifts = solveLayout(cors, plans, warnings, where, f => onProgress('Spacing parallel lines', f, 1));

  const breaks: number[][] = cors.map(() => []);
  for (const c of cors) if (plans[c.id]) for (const e of ['start', 'end'] as const) { const j = c[e]; if (j && plans[j.parent]) { j.s *= plans[j.parent]!.chain.total / (cors[j.parent].mid.total || 1); breaks[j.parent].push(j.s); } }
  const corridors: CorridorPlan[] = [];
  for (const c of cors) { const pl = plans[c.id]; if (!pl) continue; pl.breaks = breaks[c.id]; pl.shift = shifts[c.id]; corridors.push({ id: c.id, name: c.name, routeId: c.route, plan: pl, start: c.start, end: c.end }); }
  for (const id of whole.keys()) { const km = corridors.filter(c => c.routeId === id).reduce((a, c) => a + c.plan.S1 - c.plan.S0, 0) / 1000; routesUsed.push({ id, name: osm.routes.find(x => x.id === id)?.name ?? String(id), status: km > 0.05 ? `${km.toFixed(1)} km of new track` : 'shares track already planned' }); }
  for (const c of corridors) warnings.push(...c.plan.warnings.map(w => `${c.name}: ${w}`));
  return { frame, corridors, warnings, routesUsed };
}

interface Contact { i: number; d: number; j: number; t: number; l: number; dot: number; side: number; need: number }
/** Works out the sideways position of every corridor at once. Each line wants to stay on its real position, bends
 *  gently, and must keep the game's spacing (plus platforms) from its neighbours on the side they are really on. */
function solveLayout(cors: Corridor[], plans: (Plan | null)[], warnings: string[], where: (p: XY) => string, tick: (f: number) => void) {
  const live = cors.filter(c => plans[c.id]);
  interface Line { P: XY[]; N: XY[]; n: number; h: number; i0: number; i1: number; x: Float64Array; sp: number; plat: Uint8Array }
  const LN: Line[] = [];
  const isLink = (c: Corridor) => !!c.start && !!c.end && plans[c.id]!.S1 - plans[c.id]!.S0 < 700 && !plans[c.id]!.stations.length;   // a crossover between two lines: it may cut across what lies between
  for (const c of live) {
    const pl = plans[c.id]!, k = pl.chain.total / (c.mid.total || 1); const n = Math.max(3, Math.round(c.mid.total / STEP) + 1), h = c.mid.total / (n - 1);
    const P: XY[] = [], N: XY[] = []; for (let i = 0; i < n; i++) { P.push(at(c.mid, i * h).p); const d = dirAt(c.mid, i * h, 15); N.push([-d[1], d[0]]); }
    const plat = new Uint8Array(n); for (const s of pl.stations) for (let i = Math.max(0, Math.floor((s.a / k - 8) / h)); i <= Math.min(n - 1, Math.ceil((s.b / k + 8) / h)); i++) plat[i] = 1;
    LN[c.id] = { P, N, n, h, i0: Math.max(0, Math.floor(pl.S0 / k / h)), i1: Math.min(n - 1, Math.ceil(pl.S1 / k / h)), x: new Float64Array(n), sp: VANILLA_TRACKS[pl.options.trackType].spacing, plat };
  }
  // junction points on each corridor, used to ease the spacing out from a junction
  const nodes: { id: number; s: number }[][] = cors.map(() => []); let nid = 0;
  for (const c of live) { const l = LN[c.id]; for (const e of ['start', 'end'] as const) { const j = c[e]; if (!j || !LN[j.parent]) continue; const id = nid++; nodes[c.id].push({ id, s: (e === 'start' ? l.i0 : l.i1) * l.h }); nodes[j.parent].push({ id, s: j.s }); } }
  const linkOf = (a: number, sa: number, b: number, sb: number) => {     // distance from the nearest place where a and b are joined
    let best = Infinity;
    for (const p of nodes[a]) { const da = Math.abs(p.s - sa); if (da > 400) continue; for (const q of nodes[b]) { const db = Math.abs(q.s - sb); if (db > 400) continue; if (p.id === q.id) best = Math.min(best, (da + db) / 2); else for (const m of nodes) { if (m.length < 2) continue; } } }
    return best;
  };
  // two lines leaving a third at nearly the same place count as joined there
  const sib = new Map<number, { id: number; gap: number }[]>();
  for (const m of nodes) for (const p of m) for (const q of m) if (p.id !== q.id && Math.abs(p.s - q.s) < 250) (sib.get(p.id) ?? sib.set(p.id, []).get(p.id)!).push({ id: q.id, gap: Math.abs(p.s - q.s) });
  const linkDist = (a: number, sa: number, b: number, sb: number) => {
    let best = linkOf(a, sa, b, sb);
    for (const p of nodes[a]) { const da = Math.abs(p.s - sa); if (da > 400) continue; for (const o of sib.get(p.id) ?? []) { const q = nodes[b].find(z => z.id === o.id); if (q) best = Math.min(best, (da + Math.abs(q.s - sb) + o.gap) / 2); } }
    return best;
  };
  const grid = new SegGrid<{ a: XY; b: XY; c: number; i: number }>(60);
  for (const c of live) if (!isLink(c)) { const l = LN[c.id]; for (let i = l.i0; i < l.i1; i++) grid.add({ a: l.P[i], b: l.P[i + 1], c: c.id, i }); }
  const R = 75, contacts: Contact[][] = cors.map(() => []), mirror: { c: number; k: Contact }[][] = cors.map(() => []);
  for (const c of live) {
    if (isLink(c)) continue;
    const l = LN[c.id]; const by = new Map<number, Contact[]>();
    for (let i = l.i0; i <= l.i1; i++) {
      const best = new Map<number, { d: number; k: Contact }>(); const dir: XY = [l.N[i][1], -l.N[i][0]];
      for (const g of grid.near(l.P[i], R)) {
        if (g.c <= c.id) continue; const f = foot(g, l.P[i]); if (!f || f.d > R) continue; const cs = Math.abs(f.dir[0] * dir[0] + f.dir[1] * dir[1]); if (cs < 0.866) continue;
        const v: XY = [f.q[0] - l.P[i][0], f.q[1] - l.P[i][1]]; if (Math.abs(v[0] * dir[0] + v[1] * dir[1]) > 8) continue;
        const cur = best.get(g.c); if (cur && cur.d <= f.d) continue; const N = LN[g.c].N[g.i];
        best.set(g.c, { d: f.d, k: { i, d: g.c, j: g.i, t: f.t, l: v[0] * l.N[i][0] + v[1] * l.N[i][1], dot: N[0] * l.N[i][0] + N[1] * l.N[i][1], side: 0, need: smooth01((cs - 0.866) / 0.1) } });
      }
      for (const [d, b] of best) (by.get(d) ?? by.set(d, []).get(d)!).push(b.k);
    }
    for (const [d, list] of by) {
      const o = LN[d]; let r0 = 0;
      for (let q = 1; q <= list.length; q++) {
        if (q < list.length && list[q].i - list[q - 1].i <= 4 && Math.abs(list[q].j - list[q - 1].j) <= 12) continue;
        const run = list.slice(r0, q); r0 = q;
        // which side is the neighbour on? it only counts as changed once it is clearly across
        const sg = run.map(k => (Math.abs(k.l) > 7 ? Math.sign(k.l) : 0)); let cur = sg.find(x => x) ?? 0;
        if (!cur) { const m = run.reduce((a, k) => a + k.l, 0) / run.length; cur = Math.abs(m) > 0.7 ? Math.sign(m) : -1; }
        const flips: number[] = [];
        for (let z = 0; z < run.length; z++) { if (sg[z] && sg[z] !== cur) { let w = z; while (w > 0 && !sg[w - 1]) w--; let bz = z; for (let y = w; y <= z; y++) if (Math.abs(run[y].l) < Math.abs(run[bz].l)) bz = y; for (let y = bz; y < z; y++) run[y].side = sg[z]; flips.push(run[bz].i * l.h); cur = sg[z]; } run[z].side = cur; }
        for (const k of run) {
          const pa = l.plat[k.i], pb = o.plat[k.j]; const plain = l.sp / 2 + o.sp / 2 + Math.max(l.sp, o.sp);
          let need = pa && pb ? l.sp / 2 + o.sp / 2 + 2 * PLATFORM_REACH + 0.2 : pa || pb ? l.sp / 2 + o.sp / 2 + PLATFORM_REACH + TRAIN_HALF : plain; need = Math.max(need, plain);
          let e = smooth01(linkDist(c.id, k.i * l.h, d, (k.j + k.t) * o.h) / EASE); for (const f of flips) e = Math.min(e, smooth01(Math.abs(k.i * l.h - f) / EASE));
          k.need *= need * e; if (k.need > 0.05 && Math.abs(k.l) < 60) { contacts[c.id].push(k); mirror[d].push({ c: c.id, k }); }
        }
      }
    }
  }
  // junction ends follow the line they join, wherever that line ends up
  const anchors: { i: number; p: number; j: number; t: number; l: number; dot: number }[][] = cors.map(() => []);
  for (const c of live) for (const e of ['start', 'end'] as const) {
    const j = c[e]; if (!j || !LN[j.parent]) continue; const l = LN[c.id], o = LN[j.parent]; const i0 = e === 'start' ? l.i0 : l.i1, st = e === 'start' ? 1 : -1;
    for (const q of [0, 1]) {
      const i = i0 + st * q; if (i < 0 || i >= l.n) continue; const pr = q ? projectOnChain(cors[j.parent].mid, l.P[i], j.s, 60).pos : j.s;
      const f = Math.max(0, Math.min(o.n - 1.0001, pr / o.h)), a = Math.floor(f), t = f - a; const Q: XY = [o.P[a][0] + t * (o.P[a + 1][0] - o.P[a][0]), o.P[a][1] + t * (o.P[a + 1][1] - o.P[a][1])];
      anchors[c.id].push({ i, p: j.parent, j: a, t, l: (Q[0] - l.P[i][0]) * l.N[i][0] + (Q[1] - l.P[i][1]) * l.N[i][1], dot: o.N[a][0] * l.N[i][0] + o.N[a][1] * l.N[i][1] });
    }
  }
  const relaxed: { c: number; d: number; p: XY; by: number }[] = [];
  const K0 = 1.5e-4, K2 = 1, SWEEPS = 220, LIMIT = 16; let maxN = 0; for (const c of live) maxN = Math.max(maxN, LN[c.id].n);
  const A0 = new Float64Array(maxN), A1 = new Float64Array(maxN), A2 = new Float64Array(maxN), B = new Float64Array(maxN);
  const ROUNDS = 4;
  const sepOf = (c: number, k: Contact) => { const o = LN[k.d]; return k.side * (k.l + k.dot * (o.x[k.j] * (1 - k.t) + o.x[k.j + 1] * k.t) - LN[c].x[k.i]); };
  for (let round = 0; round < ROUNDS; round++) {
  if (round) {
    // rules that contradict each other (a line that must end up on the other side) give way around that spot, then solve afresh
    let any = false;
    for (const c of live) {
      const at = new Map<number, number[]>(); for (const k of contacts[c.id]) if (k.need - sepOf(c.id, k) > 2.5) (at.get(k.d) ?? at.set(k.d, []).get(k.d)!).push(k.i);
      if (!at.size) continue; any = true; const h = LN[c.id].h;
      for (const k of contacts[c.id]) { const v = at.get(k.d); if (!v) continue; let m = Infinity; for (const i of v) m = Math.min(m, Math.abs(i - k.i)); (k as any).ease = smooth01(m * h / EASE); }
    }
    if (!any) break;
    for (const c of live) { LN[c.id].x.fill(0); for (const k of contacts[c.id]) if ((k as any).ease !== undefined) { if ((k as any).ease < 1) relaxed.push({ c: c.id, d: k.d, p: LN[c.id].P[k.i], by: k.need * (1 - (k as any).ease) }); k.need *= (k as any).ease; delete (k as any).ease; } }
  }
  for (let sw = 0; sw < SWEEPS; sw++) {
    if (sw % 10 === 0) tick((round + sw / SWEEPS) / ROUNDS);
    const w = Math.min(0.6, 0.0015 * Math.pow(1.045, sw)); const seq = sw % 2 ? live : [...live].reverse();
    for (const c of seq) {
      const l = LN[c.id], n = l.n, x = l.x; if (isLink(c) && sw < SWEEPS - 3) continue; if (!contacts[c.id].length && !mirror[c.id].length && !anchors[c.id].length) continue;
      for (let i = 0; i < n; i++) { const v = x[i], far = Math.abs(v) > LIMIT; A0[i] = K0 + (far ? 0.05 : 0); A1[i] = 0; A2[i] = 0; B[i] = far ? 0.05 * Math.sign(v) * LIMIT : 0; }
      for (let i = 1; i < n - 1; i++) { A0[i - 1] += K2; A0[i] += 4 * K2; A0[i + 1] += K2; A1[i - 1] -= 2 * K2; A1[i] -= 2 * K2; A2[i - 1] += K2; }
      for (const k of contacts[c.id]) { const o = LN[k.d].x; const q = k.l + k.dot * (o[k.j] * (1 - k.t) + o[k.j + 1] * k.t); if (k.side * (q - x[k.i]) < k.need) { A0[k.i] += w; B[k.i] += w * (q - k.side * k.need); } }
      for (const { c: oc, k } of mirror[c.id]) {
        const xo = LN[oc].x[k.i], me = x[k.j] * (1 - k.t) + x[k.j + 1] * k.t; if (k.side * (k.l + k.dot * me - xo) >= k.need) continue;
        const tg = (xo + k.side * k.need - k.l) * k.dot, a = 1 - k.t, b = k.t; A0[k.j] += w * a * a; A0[k.j + 1] += w * b * b; A1[k.j] += w * a * b; B[k.j] += w * a * tg; B[k.j + 1] += w * b * tg;
      }
      for (const a of anchors[c.id]) { const o = LN[a.p].x; A0[a.i] += 200; B[a.i] += 200 * (a.l + a.dot * (o[a.j] * (1 - a.t) + o[a.j + 1] * a.t)); }
      // banded Cholesky (LDL') solve
      for (let i = 0; i < n; i++) {
        let d0 = A0[i], d1 = A1[i], b = B[i];
        if (i > 0) { const m = A1[i - 1] / A0[i - 1]; d0 -= m * A1[i - 1]; d1 -= m * A2[i - 1]; b -= m * B[i - 1]; }
        if (i > 1) { const m = A2[i - 2] / A0[i - 2]; d0 -= m * A2[i - 2]; b -= m * B[i - 2]; }
        A0[i] = d0; A1[i] = d1; B[i] = b;
      }
      for (let i = n - 1; i >= 0; i--) { let b = B[i]; if (i + 1 < n) b -= A1[i] * x[i + 1]; if (i + 2 < n) b -= A2[i] * x[i + 2]; x[i] = b / A0[i]; }
    }
  }
  }
  // what could not be spaced properly
  const bad: { p: XY; by: number; c: number; d: number }[] = [];
  const note = (p: XY, by: number, c: number, d: number) => { const q = bad.find(b => dist(b.p, p) < 500); if (!q) bad.push({ p, by, c, d }); else if (by > q.by) { q.by = by; q.c = c; q.d = d; } };
  for (const c of live) for (const k of contacts[c.id]) { const v = k.need - sepOf(c.id, k); if (v > 1.5) note(LN[c.id].P[k.i], v, c.id, k.d); }
  // eased spots only matter where the two lines really end up on top of each other for a while
  const run = new Map<string, { n: number; p: XY; c: number; d: number }>();
  for (const q of relaxed) if (q.by > 6) { const k = `${q.c}|${q.d}|${Math.round(q.p[0] / 400)}|${Math.round(q.p[1] / 400)}`; const o = run.get(k); if (o) o.n++; else run.set(k, { n: 1, p: q.p, c: q.c, d: q.d }); }
  for (const o of run.values()) if (o.n > 4) note(o.p, 6, o.c, o.d);
  for (const b of bad.sort((a, b) => b.by - a.by)) warnings.push(`Check this: ${cors[b.c].name} and ${cors[b.d].name} cross or run too close together around ${where(b.p)}.`);
  const res: { step: number; values: number[] }[] = [];
  for (const c of live) { const pl = plans[c.id]!, l = LN[c.id]; res[c.id] = { step: l.h * pl.chain.total / (c.mid.total || 1), values: Array.from(l.x) }; }
  return res;
}
