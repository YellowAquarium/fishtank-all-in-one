// 2D to 3D World conversion for Subway Builder saves (Metro Savefile Doctor 1.9.0).
// In a 2D save a track's height is measured from the street; in a 3D World save it is metres above sea level.
// Every track gets a knot about every 50 m. All knots are solved together: each stays as close as it can to
// "ground + 2D height" while
//   - no track is steeper than its type allows,
//   - platforms keep the slope they had (normally level),
//   - tunnels stay below the street and viaducts above it,
//   - tracks that cross keep their order and clearance, and same-level crossings stay level.

export const TILE = 512, ZOOM = 12, WORLD = TILE * 2 ** ZOOM;
const TRENCHED = -4, ELEVATED = 5, MARGIN = 0.5, KNOT_M = 50, SAMPLE_M = 10;
export const WORLD_TERRAIN = { source: 'mapterhorn', encoding: 'terrarium', tileSize: 512, zoom: 12, sampling: 'maplibre-corner' };
/** Steepest grade (%) of the game's own track types; other types use 3.5, or what the save already has. */
const GRADES = { 'heavy-metro': 5.5, 'light-metro': 5.5, 'light-rail': 7, tram: 7, 'commuter-rail': 3.5, 'commuter-rail-diesel': 3.5 };

const px = lng => ((lng + 180) / 360) * WORLD;
const py = lat => { const r = (Math.max(-85.05112878, Math.min(85.05112878, lat)) * Math.PI) / 180; return ((1 - Math.log(Math.tan(Math.PI / 4 + r / 2)) / Math.PI) / 2) * WORLD; };
function metres(a, b) {
  const d = Math.PI / 180, dl = (b[1] - a[1]) * d, dn = (b[0] - a[0]) * d;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * d) * Math.cos(b[1] * d) * Math.sin(dn / 2) ** 2;
  return 2 * 6371008.8 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}
const round2 = v => Math.round(v * 100) / 100;
const tick = () => new Promise(r => setTimeout(r));

/** Every terrain tile ("x/y") the save's track and stations need. */
export function tilesNeeded(data) {
  const out = new Set();
  const at = (lng, lat) => { const x = Math.floor(px(lng)), y = Math.floor(py(lat)); for (const i of [x, x + 1]) for (const j of [y, y + 1]) out.add(`${Math.floor(i / TILE)}/${Math.floor(j / TILE)}`); };
  for (const t of data.tracks) for (let i = 0; i < t.coords.length; i++) {
    const c = t.coords[i]; at(c[0], c[1]); if (!i) continue; const p = t.coords[i - 1], n = Math.ceil(metres(p, c) / 100);
    for (let k = 1; k < n; k++) at(p[0] + ((c[0] - p[0]) * k) / n, p[1] + ((c[1] - p[1]) * k) / n);
  }
  return [...out];
}
/** Ground height, sampled the way the game does. getTile("x/y") gives 512 x 512 heights, or nothing. */
export function makeGround(getTile) {
  const g = { missing: 0 };
  const px1 = (i, j) => { const t = getTile(`${Math.floor(i / TILE)}/${Math.floor(j / TILE)}`); return t ? t[(((j % TILE) + TILE) % TILE) * TILE + (((i % TILE) + TILE) % TILE)] : NaN; };
  g.at = (lng, lat) => {
    const x = px(lng), y = py(lat), i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const z = (px1(i, j) * (1 - u) + px1(i + 1, j) * u) * (1 - v) + (px1(i, j + 1) * (1 - u) + px1(i + 1, j + 1) * u) * v;
    if (Number.isNaN(z)) { g.missing++; return 0; } return z;
  };
  return g;
}
const windowFor = d => (d <= -10 ? 300 : d < -1 ? 60 : d < 5 ? 0 : 250);   // the game's own smoothing
function smooth(z, s, w) {
  if (!w) return z; const h = w / 2, out = new Float64Array(z.length); let lo = 0, hi = 0, acc = 0;
  for (let i = 0; i < z.length; i++) { while (hi < z.length && s[hi] <= s[i] + h) acc += z[hi++]; while (s[lo] < s[i] - h) acc -= z[lo++]; out[i] = acc / (hi - lo); }
  return out;
}
const tunnelLimit = d => Math.max(d, Math.min(d / 2, TRENCHED - MARGIN)) - 0.05;
const viaductLimit = d => Math.min(d, Math.max(d / 2, ELEVATED + MARGIN)) + 0.05;

export async function convertTo3D(data, ground, progress = () => {}) {
  if (data.worldMode === '3d') throw new Error('This save is already a 3D World save.');
  const T = data.tracks, n = T.length, near = (a, b) => Math.abs(a - b) < 0.5;
  progress('Reading the ground', 0);

  // ---- grade limits
  const limit = new Map();
  for (const t of T) { const g = t.length > 20 ? (Math.abs(t.endElevation - t.startElevation) / t.length) * 100 : 0; const k = t.trackType ?? ''; limit.set(k, Math.max(limit.get(k) ?? GRADES[k] ?? 3.5, Math.min(g, 8))); }

  // ---- shared track ends: the same point at the same 2D height
  const parent = [], off = [];                  // union-find with height offsets: height = height(root) + offset
  const add = () => { parent.push(parent.length); off.push(0); return parent.length - 1; };
  const find = i => { let r = i, o = 0; while (parent[r] !== r) { o += off[r]; r = parent[r]; } while (parent[i] !== r) { const p = parent[i], w = off[i]; parent[i] = r; off[i] = o; o -= w; i = p; } return r; };
  const offs = i => { find(i); return parent[i] === i ? 0 : off[i]; };
  const join = (a, b, d) => { const ra = find(a), oa = offs(a), rb = find(b), ob = offs(b); if (ra === rb) return; parent[rb] = ra; off[rb] = oa + d - ob; };   // height(b) = height(a) + d
  const ends = new Map(), E = new Int32Array(2 * n);
  const endOf = (c, rel) => { const k = `${c[0].toFixed(6)},${c[1].toFixed(6)}`; let l = ends.get(k); if (!l) ends.set(k, (l = [])); for (const e of l) if (near(e.rel, rel)) return e.v; const v = add(); l.push({ v, rel }); return v; };
  T.forEach((t, i) => { E[2 * i] = endOf(t.coords[0], t.startElevation); E[2 * i + 1] = endOf(t.coords[t.coords.length - 1], t.endElevation); });

  // ---- platforms move as one piece
  const idx = new Map(T.map((t, i) => [t.id, i])), inStation = new Uint8Array(n);
  for (const s of data.stations ?? []) {
    let v0 = -1, r0 = 0;
    for (const id of s.trackIds ?? []) { const i = idx.get(id); if (i === undefined) continue; inStation[i] = 1; for (const [v, r] of [[E[2 * i], T[i].startElevation], [E[2 * i + 1], T[i].endElevation]]) { if (v0 < 0) { v0 = v; r0 = r; } else join(v0, v, r - r0); } }
  }
  // the lanes of a double track stay side by side at one height
  for (const g of data.trackGroups ?? []) {
    const ids = (g.trackIds ?? []).map(x => idx.get(x)).filter(x => x !== undefined); if (ids.length < 2 || ids.length > 4) continue; const a = ids[0];
    for (const b of ids.slice(1)) {
      if (T[a].length < 30 || T[b].length < 30) continue; const A = T[a], B = T[b], a0 = A.coords[0], a1 = A.coords[A.coords.length - 1], b0 = B.coords[0], b1 = B.coords[B.coords.length - 1];
      const same = metres(a0, b0) + metres(a1, b1) <= metres(a0, b1) + metres(a1, b0); const P = same ? [[0, 0, a0, b0], [1, 1, a1, b1]] : [[0, 1, a0, b1], [1, 0, a1, b0]];
      for (const [i, j, p, q] of P) { const ra = i ? A.endElevation : A.startElevation, rb = j ? B.endElevation : B.startElevation; if (metres(p, q) < 15 && near(ra, rb)) join(E[2 * a + i], E[2 * b + j], rb - ra); }
    }
  }

  // ---- knots
  const K = new Array(n), S = new Array(n);      // knot variables and their distance along each track
  const tz = [], tw = [], lo = [], hi = [];       // per variable: wanted height, weight, limits (soft)
  const want = (v, z, w) => { while (tz.length < parent.length) { tz.push(0); tw.push(0); lo.push(-1e9); hi.push(1e9); } const r = find(v), o = offs(v); tz[r] += w * (z - o); tw[r] += w; };
  const below = (v, z) => { const r = find(v), q = z - offs(v); if (q < hi[r]) hi[r] = q; }, above = (v, z) => { const r = find(v), q = z - offs(v); if (q > lo[r]) lo[r] = q; };
  const G = new Array(n);
  for (let i = 0; i < n; i++) {
    if (i % 2000 === 0) { progress('Reading the ground', i / n); await tick(); }
    const t = T[i], pts = [t.coords[0]], s = [0];
    for (let q = 1; q < t.coords.length; q++) { const a = t.coords[q - 1], b = t.coords[q], L = metres(a, b), m = Math.max(1, Math.ceil(L / SAMPLE_M)), s0 = s[s.length - 1]; for (let k = 1; k <= m; k++) { pts.push([a[0] + ((b[0] - a[0]) * k) / m, a[1] + ((b[1] - a[1]) * k) / m]); s.push(s0 + (L * k) / m); } }
    const total = s[s.length - 1] || 0.01, gr = Float64Array.from(pts, p => ground.at(p[0], p[1])); const r0 = t.startElevation, r1 = t.endElevation, depth = (r0 + r1) / 2, ramp = Math.abs(r1 - r0) > 1;
    G[i] = { s, gr, total };
    const m = inStation[i] ? 1 : Math.max(1, Math.round(total / KNOT_M)), kn = [E[2 * i]], ks = [0]; for (let k = 1; k < m; k++) { kn.push(add()); ks.push((total * k) / m); } kn.push(E[2 * i + 1]); ks.push(total); K[i] = kn; S[i] = ks;
    const goal = smooth(gr, s, windowFor(depth)); let q = 0;
    if (inStation[i]) {
      const mean = gr.reduce((a, b) => a + b, 0) / gr.length; want(kn[0], mean + r0, 5); want(kn[1], mean + r1, 5);
      for (let p = 0; p < s.length; p++) { const f = s[p] / total, rel = r0 + (r1 - r0) * f; if (rel <= TRENCHED) below(kn[0], gr[p] + tunnelLimit(rel) - (rel - r0)); else if (rel >= ELEVATED) above(kn[0], gr[p] + viaductLimit(rel) - (rel - r0)); }
      continue;
    }
    for (let k = 0; k <= m; k++) {
      while (q < s.length - 1 && s[q + 1] <= ks[k]) q++; const f = q < s.length - 1 ? (ks[k] - s[q]) / (s[q + 1] - s[q] || 1) : 0; const rel = r0 + ((r1 - r0) * ks[k]) / total;
      want(kn[k], goal[q] + f * ((goal[Math.min(q + 1, s.length - 1)]) - goal[q]) + rel, (k && k < m ? 1 : 0.5) * Math.min(1, total / m / KNOT_M + 0.05));
    }
    // the ground between two knots counts too
    for (let p = 0, k = 0; p < s.length; p++) {
      while (k < m - 1 && s[p] > ks[k + 1]) k++; const rel = r0 + ((r1 - r0) * s[p]) / total; const t2 = ramp ? TRENCHED - 0.05 : tunnelLimit(rel), v2 = ramp ? ELEVATED + 0.05 : viaductLimit(rel);
      if (rel <= TRENCHED) { const z = gr[p] + t2; if (s[p] < ks[k + 1]) below(kn[k], z); if (s[p] > ks[k]) below(kn[k + 1], z); }
      else if (rel >= ELEVATED) { const z = gr[p] + v2; if (s[p] < ks[k + 1]) above(kn[k], z); if (s[p] > ks[k]) above(kn[k + 1], z); }
    }
  }
  const N = parent.length; while (tz.length < N) { tz.push(0); tw.push(0); lo.push(-1e9); hi.push(1e9); }

  // ---- rules between knots: a row is up to four variables with a lower bound, and how firmly it holds
  const rv = [], rc = [], rs = [0], rb = [], rk = [];
  const row = (vars, coefs, bound, firm) => { const m = new Map(); let c = bound; vars.forEach((v, i) => { const r = find(v); m.set(r, (m.get(r) ?? 0) + coefs[i]); c -= coefs[i] * offs(v); }); let any = false; for (const [v, k] of m) if (Math.abs(k) > 1e-12) { rv.push(v); rc.push(k); any = true; } if (!any) return; rs.push(rv.length); rb.push(c); rk.push(firm); };
  let count = 0;
  for (let i = 0; i < n; i++) { if (inStation[i]) continue; const g = (limit.get(T[i].trackType ?? '') / 100) * 0.95; for (let k = 1; k < K[i].length; k++) { const L = Math.max(0.05, S[i][k] - S[i][k - 1]), d = g * L; row([K[i][k], K[i][k - 1]], [1, -1], -d, 1e-6); row([K[i][k], K[i][k - 1]], [-1, 1], -d, 1e-6); } }
  for (let v = 0; v < N; v++) if (parent[v] === v) { if (hi[v] < 1e8) row([v], [-1], -hi[v], 0.0004); if (lo[v] > -1e8) row([v], [1], lo[v], 0.0004); }
  progress('Finding where lines cross', 0); await tick();
  const X = crossings(T, G);
  const near2 = (i, s) => { let k = 0; const a = S[i]; while (k < a.length - 2 && s > a[k + 1]) k++; const f = Math.max(0, Math.min(1, (s - a[k]) / (a[k + 1] - a[k] || 1))); return [K[i][k], K[i][k + 1], f]; };
  for (const [i, si, j, sj, d] of X) {
    const [a, b, f] = near2(i, si), [c, e, g] = near2(j, sj); const v = [a, b, c, e], w = [1 - f, f, g - 1, -g];
    if (Math.abs(d) < 1) { row(v, w, -Math.abs(d) - 0.02, 0.001); row(v, w.map(x => -x), -Math.abs(d) - 0.02, 0.001); } else { const sg = Math.sign(d); row(v, w.map(x => x * sg), Math.min(Math.abs(d), 5), 0.001); }
    count++;
  }

  // ---- solve (Hildreth's method: one rule at a time, until nothing moves)
  const M = rb.length, W = new Float64Array(N), z = new Float64Array(N); for (let v = 0; v < N; v++) if (parent[v] === v) { const w = Math.max(tw[v], 1e-3); W[v] = 1 / w; z[v] = tw[v] > 0 ? tz[v] / tw[v] : 0; }
  const RV = Int32Array.from(rv), RC = Float64Array.from(rc), RS = Int32Array.from(rs), RB = Float64Array.from(rb), RK = Float64Array.from(rk), lam = new Float64Array(M), den = new Float64Array(M);
  for (let r = 0; r < M; r++) { let a = RK[r]; for (let q = RS[r]; q < RS[r + 1]; q++) a += RC[q] * RC[q] * W[RV[q]]; den[r] = a; }
  // most of the network settles at once; long tunnels under hills take thousands of passes, so later passes only
  // visit the rules around track that is still moving, with a pass over everything now and then
  const VS = new Int32Array(N + 1); for (const v of RV) VS[v + 1]++; for (let v = 0; v < N; v++) VS[v + 1] += VS[v]; const VR = new Int32Array(RV.length), fill = VS.slice(); for (let r = 0; r < M; r++) for (let q = RS[r]; q < RS[r + 1]; q++) VR[fill[RV[q]]++] = r;
  const EPS = 0.0004, moved = new Float64Array(N), mark = new Uint8Array(M); let list = Int32Array.from({ length: M }, (_, r) => r), sweeps = 0, work = 0; const MAXWORK = M * 30000;
  for (let round = 0; round < 1500 && work < MAXWORK; round++) {
    const full = round % 6 === 0; if (full) list = Int32Array.from({ length: M }, (_, r) => r);
    const passes = full ? 8 : 120; let move = 0;
    for (let pass = 0; pass < passes; pass++) {
      if (pass === passes - 1) moved.fill(0); move = 0; const back = pass & 1, LN = list.length;
      for (let u = 0; u < LN; u++) {
        const r = list[back ? LN - 1 - u : u]; let v = RB[r] - RK[r] * lam[r]; const a = RS[r], b = RS[r + 1]; for (let q = a; q < b; q++) v -= RC[q] * z[RV[q]];
        let d = (1.7 * v) / den[r]; if (lam[r] + d < 0) d = -lam[r]; if (d === 0) continue; lam[r] += d;
        for (let q = a; q < b; q++) { const x = RV[q], m = Math.abs(d * RC[q] * W[x]); z[x] += d * RC[q] * W[x]; if (m > move) move = m; if (m > moved[x]) moved[x] = m; }
      }
      work += LN; sweeps++; if (move < EPS) break;
    }
    if (full && move < EPS) break;
    // next: the rules that touch track which moved in the last pass, and their neighbours
    mark.fill(0); let cnt = 0; for (let v = 0; v < N; v++) if (moved[v] > EPS) for (let q = VS[v]; q < VS[v + 1]; q++) { const r = VR[q]; if (!mark[r]) { mark[r] = 1; cnt++; } for (let e = RS[r]; e < RS[r + 1]; e++) { const x = RV[e]; if (x !== v) for (let y = VS[x]; y < VS[x + 1]; y++) if (!mark[VR[y]]) { mark[VR[y]] = 1; cnt++; } } }
    if (!cnt) { round = Math.floor(round / 6) * 6 + 5; continue; }
    list = new Int32Array(cnt); cnt = 0; for (let r = 0; r < M; r++) if (mark[r]) list[cnt++] = r;
    progress('Fitting the track to the ground', Math.min(0.99, Math.max(round / 1500, work / MAXWORK))); await tick();
  }
  const H = v => z[find(v)] + offs(v);

  // ---- write the heights back, and measure the result
  const rep = { tracks: n, sweeps, crossings: count, missingGround: ground.missing, km: { tunnel: 0, viaduct: 0 }, tunnelOut: [], viaductDown: [], steep: [], closeCrossings: [], moved: [], trainsRemoved: 0 };
  const where = (t, f) => t.coords[Math.min(t.coords.length - 1, Math.round(f * (t.coords.length - 1)))];
  const profiles = new Array(n);
  for (let i = 0; i < n; i++) {
    const t = T[i], h = K[i].map(H), s = S[i], total = G[i].total; const keep = simplify(s, h, 0.1); profiles[i] = h;
    const g = limit.get(t.trackType ?? ''); if (!inStation[i] && total > 5) for (let k = 1; k < h.length; k++) { const p = (Math.abs(h[k] - h[k - 1]) / Math.max(1, s[k] - s[k - 1])) * 100; if (p > g + 0.1) { rep.steep.push({ at: where(t, k / h.length), grade: p, limit: g }); break; } }
    const r0 = t.startElevation, r1 = t.endElevation; let k = 0, out = 0, down = 0, far = 0;
    for (let p = 0; p < G[i].s.length; p++) {
      const sp = G[i].s[p]; while (k < s.length - 2 && sp > s[k + 1]) k++; const zz = h[k] + ((h[k + 1] - h[k]) * (sp - s[k])) / (s[k + 1] - s[k] || 1), d = zz - G[i].gr[p], rel = r0 + ((r1 - r0) * sp) / total, w = total / G[i].s.length;
      if (rel <= TRENCHED) { rep.km.tunnel += w / 1000; if (d > TRENCHED + 0.05) out += w; } else if (rel >= ELEVATED) { rep.km.viaduct += w / 1000; if (d < ELEVATED - 0.05) down += w; }
      far = Math.max(far, Math.abs(d - rel));
    }
    if (out > 5) rep.tunnelOut.push({ at: where(t, 0.5), m: out }); if (down > 5) rep.viaductDown.push({ at: where(t, 0.5), m: down }); if (far > 20) rep.moved.push({ at: where(t, 0.5), m: far });
  }
  const zAt = (i, sp) => { const s = S[i], h = profiles[i]; let k = 0; while (k < s.length - 2 && sp > s[k + 1]) k++; return h[k] + ((h[k + 1] - h[k]) * (sp - s[k])) / (s[k + 1] - s[k] || 1); };
  for (const [i, si, j, sj, d] of X) { const e = zAt(i, si) - zAt(j, sj); if (Math.abs(d) < 1 ? Math.abs(e) > 1 : e * Math.sign(d) < Math.min(Math.abs(d), 5) - 0.75) rep.closeCrossings.push({ at: where(T[i], si / G[i].total), was: d, now: e }); }
  for (let i = 0; i < n; i++) { const t = T[i], h = profiles[i], s = S[i], keep = simplify(s, h, 0.1); t.startElevation = round2(h[0]); t.endElevation = round2(h[h.length - 1]); delete t.elevationProfile; if (keep.length > 2) t.elevationProfile = keep.map(k => ({ position: k === 0 ? 0 : k === s.length - 1 ? 1 : s[k] / G[i].total, height: round2(h[k]) })); }
  data.worldMode = '3d'; data.worldTerrain = { ...WORLD_TERRAIN }; data.worldRoadStructures = { source: 'solver' };
  if (typeof data.lastElevation === 'number') data.lastElevation = Math.min(data.lastElevation, 0);
  return rep;
}
function simplify(s, z, tol) {
  const keep = [0, s.length - 1], st = [[0, s.length - 1]];
  while (st.length) { const [a, b] = st.pop(); let best = -1, bd = tol; for (let i = a + 1; i < b; i++) { const d = Math.abs(z[i] - (z[a] + ((z[b] - z[a]) * (s[i] - s[a])) / (s[b] - s[a] || 1))); if (d > bd) { bd = d; best = i; } } if (best > 0) { keep.push(best); st.push([a, best], [best, b]); } }
  return keep.sort((a, b) => a - b);
}
/** Every place where two tracks cross in plan: [track, distance, other track, distance, 2D height difference]. */
function crossings(T, G) {
  const C = 60, cells = new Map(), out = []; if (!T.length) return out; const la0 = T[0].coords[0][1], kx = Math.cos((la0 * Math.PI) / 180) * 111320, ky = 110574, seg = [];
  T.forEach((t, i) => { let s = 0; for (let q = 1; q < t.coords.length; q++) { const a = t.coords[q - 1], b = t.coords[q], L = metres(a, b); const x0 = a[0] * kx, y0 = a[1] * ky, x1 = b[0] * kx, y1 = b[1] * ky, m = seg.push([i, x0, y0, x1, y1, s, L]) - 1; s += L;
    for (let x = Math.floor(Math.min(x0, x1) / C); x <= Math.floor(Math.max(x0, x1) / C); x++) for (let y = Math.floor(Math.min(y0, y1) / C); y <= Math.floor(Math.max(y0, y1) / C); y++) { const k = x * 2097152 + y; const l = cells.get(k); if (l) l.push(m); else cells.set(k, [m]); } } });
  const rel = (i, s) => T[i].startElevation + ((T[i].endElevation - T[i].startElevation) * s) / G[i].total;
  for (const [key, l] of cells) for (let a = 0; a < l.length; a++) for (let b = a + 1; b < l.length; b++) {
    const A = seg[l[a]], B = seg[l[b]]; if (A[0] === B[0]) continue; const rx = A[3] - A[1], ry = A[4] - A[2], qx = B[3] - B[1], qy = B[4] - B[2], den = rx * qy - ry * qx; if (Math.abs(den) < 1e-9) continue;
    const wx = B[1] - A[1], wy = B[2] - A[2], t = (wx * qy - wy * qx) / den, u = (wx * ry - wy * rx) / den; if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
    const X = A[1] + t * rx, Y = A[2] + t * ry; if (Math.floor(X / C) * 2097152 + Math.floor(Y / C) !== key) continue;
    const i = A[0], j = B[0], si = A[5] + t * A[6], sj = B[5] + u * B[6]; if (Math.min(si, G[i].total - si) < 0.1 && Math.min(sj, G[j].total - sj) < 0.1) continue;
    out.push([i, si, j, sj, rel(i, si) - rel(j, sj)]);
  }
  return out;
}
