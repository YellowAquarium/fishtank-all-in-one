/**
 * One-click save tools:
 *  - resetSave:      remove running trains, zero the game clock / play time, clear the track-edit session
 *  - removeRoutes:   strip every route out of a save into a sidecar object (JSON) for later restore
 *  - restoreRoutes:  put sidecar routes back, repairing split tracks and stale signals
 *
 * All functions mutate save.data (and the preserved bundle metadata) in place.
 */

import type { MetroSaveData } from './types.js';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function mainSave(save: MetroSaveData): any | null {
  return save._bundle?.mainSave ?? null;
}

/** Keep mainSave.metadata (read by the game's load menu) in step with the data. */
export function syncMetadata(save: MetroSaveData): void {
  const d: any = save.data;
  const meta = mainSave(save)?.metadata;
  const stations = Array.isArray(d.stations) ? d.stations.length : 0;
  const routes = Array.isArray(d.routes) ? d.routes.length : 0;
  const trains = Array.isArray(d.trains) ? d.trains.length : 0;
  const money = typeof d.money === 'number' ? d.money : 0;
  const elapsedSeconds = typeof d.elapsedSeconds === 'number' ? d.elapsedSeconds : 0;
  if (meta && typeof meta === 'object') {
    Object.assign(meta, { stations, routes, trains, money, elapsedSeconds });
  }
  save.stats = { ...save.stats, stations, routes, trains, money, elapsedSeconds };
}

/** Set the game clock everywhere the save stores it. */
export function setGameTime(save: MetroSaveData, seconds: number): void {
  const d: any = save.data;
  d.elapsedSeconds = seconds;
  if (d.timeConfig && typeof d.timeConfig === 'object') d.timeConfig.elapsedSeconds = seconds;
  syncMetadata(save);
}

// ---------------------------------------------------------------------------
// Reset
// ---------------------------------------------------------------------------

export interface ResetOptions {
  removeTrains?: boolean;
  resetTime?: boolean;
  clearTrackEditSession?: boolean;
}

export interface ResetResult {
  trainsRemoved: number;
  occupationsCleared: number;
  reservationsCleared: number;
  gameTimeBefore: number;
  playTimeBefore: number;
  timeReset: boolean;
  trackEditSessionCleared: boolean;
}

export function removeRunningTrains(save: MetroSaveData): Pick<ResetResult, 'trainsRemoved' | 'occupationsCleared' | 'reservationsCleared'> {
  const d: any = save.data;
  const trains: any[] = Array.isArray(d.trains) ? d.trains : [];
  const ids = new Set<string>(trains.map(t => t.id));
  const refersToTrain = (x: any): boolean => {
    if (!x) return false;
    if (typeof x === 'string') return ids.has(x);
    if (typeof x === 'object') {
      if (typeof x.trainId === 'string') return ids.has(x.trainId);
      if (typeof x.id === 'string' && ids.has(x.id)) return true;
      const j = JSON.stringify(x);
      for (const id of ids) if (j.includes(id)) return true;
    }
    return false;
  };

  let occupationsCleared = 0;
  let reservationsCleared = 0;
  if (ids.size && Array.isArray(d.signals)) {
    for (const sg of d.signals) {
      const st = sg?.status;
      if (!st) continue;
      if (Array.isArray(st.occupations) && st.occupations.length) {
        const before = st.occupations.length;
        st.occupations = st.occupations.filter((o: any) => !refersToTrain(o));
        occupationsCleared += before - st.occupations.length;
      }
      if (st.reservedBy && refersToTrain(st.reservedBy)) {
        st.reservedBy = null;
        reservationsCleared++;
      }
    }
  }
  d.trains = [];
  syncMetadata(save);
  return { trainsRemoved: trains.length, occupationsCleared, reservationsCleared };
}

export function resetSave(save: MetroSaveData, opts: ResetOptions = {}): ResetResult {
  const { removeTrains = true, resetTime = true, clearTrackEditSession = true } = opts;
  const d: any = save.data;
  const result: ResetResult = {
    trainsRemoved: 0,
    occupationsCleared: 0,
    reservationsCleared: 0,
    gameTimeBefore: typeof d.elapsedSeconds === 'number' ? d.elapsedSeconds : 0,
    playTimeBefore: typeof d.playTimeSeconds === 'number' ? d.playTimeSeconds : 0,
    timeReset: false,
    trackEditSessionCleared: false,
  };

  if (removeTrains) Object.assign(result, removeRunningTrains(save));

  if (resetTime) {
    setGameTime(save, 0);
    if ('playTimeSeconds' in d) d.playTimeSeconds = 0;
    // Hourly bookkeeping markers must not sit ahead of the clock
    for (const k of ['financialHistory', 'routeFinancials', 'reliabilityHistory']) {
      if (d[k] && typeof d[k] === 'object' && 'lastHourTimestamp' in d[k]) d[k].lastHourTimestamp = 0;
    }
    result.timeReset = true;
  }

  if (clearTrackEditSession && d.trackEditSession) {
    if (d.timeConfig && typeof d.trackEditSession.previousPauseState === 'boolean') {
      d.timeConfig.paused = d.trackEditSession.previousPauseState;
    }
    d.trackEditSession = null;
    result.trackEditSessionCleared = true;
  }

  syncMetadata(save);
  return result;
}

// ---------------------------------------------------------------------------
// Route removal / restore
// ---------------------------------------------------------------------------

export interface RouteSidecar {
  format: 'route-sidecar/2';
  sourceSave: string;
  cityCode: string;
  gameSessionId: string;
  cutAt: string;
  routes: any[];
  stationRouteIds: Record<string, string[]>;
  fareGroups: { id: string; name: string; routeIds: string[]; routeFares: Record<string, any> }[];
  routeFinancials: { byRoute: Record<string, any>; currentHour: Record<string, any> };
  reliabilityHistory: { byRoute: Record<string, any>; currentHour: Record<string, any> };
  routeThumbnail?: any;
  trackGeometry: Record<string, { start: number[]; end: number[]; length: number }>;
}

function pathsOfRoute(r: any): any[][] {
  const out: any[][] = [];
  for (const c of r.stCombos ?? []) if (Array.isArray(c.path)) out.push(c.path);
  for (const a of r.terminusPlatformAlternates ?? [])
    for (const p of a.platforms ?? [])
      for (const leg of [p.arrival, p.departure]) if (leg && Array.isArray(leg.path)) out.push(leg.path);
  return out;
}

export function removeRoutes(save: MetroSaveData): RouteSidecar {
  const d: any = save.data;
  const routes: any[] = Array.isArray(d.routes) ? d.routes : [];
  const ids = new Set<string>(routes.map(r => r.id));
  const pick = (o: any) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => ids.has(k)));
  const omit = (o: any) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => !ids.has(k)));

  // Original geometry of every track the routes use, so restore can verify split pieces
  const trackById = new Map<string, any>((d.tracks ?? []).map((t: any) => [t.id, t]));
  const used = new Set<string>();
  for (const r of routes) {
    for (const n of r.stNodes ?? []) for (const t of n.trackIds ?? []) used.add(t);
    for (const p of pathsOfRoute(r)) for (const e of p) used.add(e.trackId);
  }
  const trackGeometry: RouteSidecar['trackGeometry'] = {};
  for (const id of used) {
    const t = trackById.get(id);
    if (t?.coords?.length) trackGeometry[id] = { start: t.coords[0], end: t.coords[t.coords.length - 1], length: t.length };
  }

  const sidecar: RouteSidecar = {
    format: 'route-sidecar/2',
    sourceSave: save.name,
    cityCode: save.cityCode,
    gameSessionId: save.gameSessionId,
    cutAt: new Date().toISOString(),
    routes,
    stationRouteIds: Object.fromEntries(
      (d.stations ?? [])
        .filter((s: any) => s.routeIds?.some((r: string) => ids.has(r)))
        .map((s: any) => [s.id, s.routeIds.filter((r: string) => ids.has(r))])
    ),
    fareGroups: (d.fareGroups ?? []).map((f: any) => ({
      id: f.id, name: f.name,
      routeIds: (f.routeIds ?? []).filter((r: string) => ids.has(r)),
      routeFares: pick(f.routeFares),
    })),
    routeFinancials: { byRoute: pick(d.routeFinancials?.byRoute), currentHour: pick(d.routeFinancials?.currentHour) },
    reliabilityHistory: { byRoute: pick(d.reliabilityHistory?.byRoute), currentHour: pick(d.reliabilityHistory?.currentHour) },
    routeThumbnail: mainSave(save)?.routeThumbnail,
    trackGeometry,
  };

  // Running trains belong to routes; they cannot survive without them
  if (Array.isArray(d.trains) && d.trains.length) removeRunningTrains(save);

  d.routes = [];
  for (const s of d.stations ?? []) if (Array.isArray(s.routeIds)) s.routeIds = s.routeIds.filter((r: string) => !ids.has(r));
  for (const f of d.fareGroups ?? []) {
    if (Array.isArray(f.routeIds)) f.routeIds = f.routeIds.filter((r: string) => !ids.has(r));
    if (f.routeFares) f.routeFares = omit(f.routeFares);
  }
  if (d.routeFinancials) { d.routeFinancials.byRoute = omit(d.routeFinancials.byRoute); d.routeFinancials.currentHour = omit(d.routeFinancials.currentHour); }
  if (d.reliabilityHistory) { d.reliabilityHistory.byRoute = omit(d.reliabilityHistory.byRoute); d.reliabilityHistory.currentHour = omit(d.reliabilityHistory.currentHour); }
  syncMetadata(save);
  return sidecar;
}

export interface RestoreOptions {
  /** Drop route-path references to signals that no longer exist (track itself still exists). Default true. */
  dropStaleSignals?: boolean;
  /** Write even when unresolved problems remain. Default false. */
  force?: boolean;
}

export interface RestoreRouteReport { route: string; messages: string[] }

export interface RestoreResult {
  applied: boolean;
  routesTotal: number;
  repaired: RestoreRouteReport[];
  problems: RestoreRouteReport[];
  missingStations: number;
  missingFareGroups: string[];
}

const TOL = 2e-5; // ~2 m in degrees
const near = (a: number[], b: number[]) => !!a && !!b && Math.abs(a[0] - b[0]) < TOL && Math.abs(a[1] - b[1]) < TOL;

export function restoreRoutes(save: MetroSaveData, sidecar: RouteSidecar, opts: RestoreOptions = {}): RestoreResult {
  const { dropStaleSignals = true, force = false } = opts;
  if (!sidecar || !Array.isArray(sidecar.routes)) throw new Error('Not a route sidecar file');
  const d: any = save.data;
  const tracks = new Map<string, any>((d.tracks ?? []).map((t: any) => [t.id, t]));
  const stNodeIds = new Set<string>((d.stNodes ?? []).map((n: any) => n.id));
  const signalIds = new Set<string>((d.signals ?? []).map((x: any) => x.id));
  const stationIds = new Set<string>((d.stations ?? []).map((x: any) => x.id));
  const fareIds = new Set<string>((d.fareGroups ?? []).map((x: any) => x.id));
  const existingRouteIds = new Set<string>((d.routes ?? []).map((x: any) => x.id));
  const geom = sidecar.trackGeometry ?? {};

  // A split track X becomes X@@1 + X@@2 (forward order), possibly recursively.
  const cache = new Map<string, string[] | null>();
  const expand = (id: string, depth = 0): string[] | null => {
    if (tracks.has(id)) return [id];
    if (depth > 6) return null;
    if (cache.has(id)) return cache.get(id)!;
    const a = expand(id + '@@1', depth + 1);
    const b = expand(id + '@@2', depth + 1);
    let res: string[] | null = a && b ? [...a, ...b] : null;
    if (res) {
      for (let i = 0; i + 1 < res.length; i++) {
        const c1 = tracks.get(res[i]).coords, c2 = tracks.get(res[i + 1]).coords;
        if (!near(c1[c1.length - 1], c2[0])) { res = null; break; }
      }
    }
    const g = geom[id];
    if (res && g) {
      const first = tracks.get(res[0]).coords, last = tracks.get(res[res.length - 1]).coords;
      const len = res.reduce((x, k) => x + (tracks.get(k).length ?? 0), 0);
      if (!near(first[0], g.start) || !near(last[last.length - 1], g.end) || Math.abs(len - g.length) > Math.max(1, g.length * 0.005)) res = null;
    }
    cache.set(id, res);
    return res;
  };

  const problems = new Map<string, Set<string>>();
  const repairs = new Map<string, Set<string>>();
  const label = (r: any) => `${r.bullet ?? ''} ${r.fullName ?? r.name ?? r.id}`.trim();
  const flag = (r: any, m: string) => { const k = label(r); if (!problems.has(k)) problems.set(k, new Set()); problems.get(k)!.add(m); };
  const note = (r: any, m: string) => { const k = label(r); if (!repairs.has(k)) repairs.set(k, new Set()); repairs.get(k)!.add(m); };

  const fixPath = (r: any, path: any[]): any[] => {
    const out: any[] = [];
    for (let e of path ?? []) {
      if (e.signals?.length) {
        const stale = e.signals.filter((sg: any) => sg.signalId && !signalIds.has(sg.signalId));
        if (stale.length && dropStaleSignals && tracks.has(e.trackId)) {
          e = { ...e, signals: e.signals.filter((sg: any) => !stale.includes(sg)) };
          stale.forEach((sg: any) => note(r, `dropped stale signal ${sg.signalId}`));
        } else stale.forEach((sg: any) => flag(r, `missing signal ${sg.signalId}`));
      }
      if (tracks.has(e.trackId)) { out.push(e); continue; }
      const pieces = expand(e.trackId);
      if (!pieces) { flag(r, `missing track ${e.trackId}`); out.push(e); continue; }
      if (e.signals?.length) flag(r, `split track ${e.trackId} carried signals`);
      const ordered = e.reversed ? [...pieces].reverse() : pieces;
      ordered.forEach((id, i) => out.push({ ...e, trackId: id, length: tracks.get(id).length, signals: i === 0 ? (e.signals ?? []) : [] }));
      note(r, `track ${e.trackId} split into ${pieces.length}`);
    }
    return out;
  };

  const routes = JSON.parse(JSON.stringify(sidecar.routes));
  for (const r of routes) {
    if (existingRouteIds.has(r.id)) flag(r, 'route already exists in this save');
    for (const n of r.stNodes ?? []) {
      if (!stNodeIds.has(n.id)) flag(r, `missing platform ${n.id}`);
      n.trackIds = (n.trackIds ?? []).flatMap((t: string) => {
        if (tracks.has(t)) return [t];
        const p = expand(t);
        if (!p) { flag(r, `missing platform track ${t}`); return [t]; }
        note(r, `platform track ${t} split into ${p.length}`);
        return p;
      });
    }
    for (const c of r.stCombos ?? []) c.path = fixPath(r, c.path);
    for (const a of r.terminusPlatformAlternates ?? []) {
      if (a.stationId && !stationIds.has(a.stationId)) flag(r, `missing station ${a.stationId}`);
      for (const p of a.platforms ?? []) for (const leg of [p.arrival, p.departure]) if (leg?.path) leg.path = fixPath(r, leg.path);
    }
  }
  const missingStations = Object.keys(sidecar.stationRouteIds ?? {}).filter(id => !stationIds.has(id)).length;
  const missingFareGroups = (sidecar.fareGroups ?? []).filter(f => f.routeIds.length && !fareIds.has(f.id)).map(f => f.name);

  const toList = (m: Map<string, Set<string>>) => [...m].map(([route, s]) => ({ route, messages: [...s] }));
  const result: RestoreResult = {
    applied: false,
    routesTotal: routes.length,
    repaired: toList(repairs),
    problems: toList(problems),
    missingStations,
    missingFareGroups,
  };
  if ((result.problems.length || missingStations) && !force) return result;

  d.routes = [...(d.routes ?? []), ...routes];
  for (const s of d.stations ?? []) {
    const add = sidecar.stationRouteIds?.[s.id];
    if (add) s.routeIds = [...new Set([...(s.routeIds ?? []), ...add])];
  }
  for (const f of sidecar.fareGroups ?? []) {
    const g = (d.fareGroups ?? []).find((x: any) => x.id === f.id);
    if (!g) continue;
    g.routeIds = [...new Set([...(g.routeIds ?? []), ...f.routeIds])];
    g.routeFares = Object.assign(g.routeFares ?? {}, f.routeFares);
  }
  d.routeFinancials ??= { byRoute: {}, lastHourTimestamp: 0, currentHour: {} };
  Object.assign(d.routeFinancials.byRoute ??= {}, sidecar.routeFinancials?.byRoute);
  Object.assign(d.routeFinancials.currentHour ??= {}, sidecar.routeFinancials?.currentHour);
  // The game deletes reliabilityHistory when a save has no routes; recreate it
  d.reliabilityHistory ??= { v: 1, lastHourTimestamp: d.routeFinancials.lastHourTimestamp ?? 0, currentHour: {}, byRoute: {} };
  Object.assign(d.reliabilityHistory.byRoute ??= {}, sidecar.reliabilityHistory?.byRoute);
  Object.assign(d.reliabilityHistory.currentHour ??= {}, sidecar.reliabilityHistory?.currentHour);
  syncMetadata(save);
  result.applied = true;
  return result;
}

// ---------------------------------------------------------------------------
// Integrity check (used after edits)
// ---------------------------------------------------------------------------

export interface IntegrityResult {
  routes: number;
  missingTracks: number;
  pathGaps: number;
  missingSignalRefs: number;
  signalsHeldByMissingTrains: number;
}

export function checkIntegrity(save: MetroSaveData): IntegrityResult {
  const d: any = save.data;
  const T = new Map<string, any>((d.tracks ?? []).map((t: any) => [t.id, t]));
  const S = new Set<string>((d.signals ?? []).map((x: any) => x.id));
  const trainIds = new Set<string>((d.trains ?? []).map((t: any) => t.id));
  let missingTracks = 0, pathGaps = 0, missingSignalRefs = 0, held = 0;
  const ends = (e: any) => { const c = T.get(e.trackId).coords; return e.reversed ? [c[c.length - 1], c[0]] : [c[0], c[c.length - 1]]; };
  for (const r of d.routes ?? []) for (const c of r.stCombos ?? []) {
    const p = c.path ?? [];
    for (const e of p) {
      if (!T.has(e.trackId)) missingTracks++;
      for (const sg of e.signals ?? []) if (sg.signalId && !S.has(sg.signalId)) missingSignalRefs++;
    }
    for (let i = 0; i + 1 < p.length; i++) {
      if (!T.has(p[i].trackId) || !T.has(p[i + 1].trackId)) continue;
      if (!near(ends(p[i])[1], ends(p[i + 1])[0])) pathGaps++;
    }
  }
  for (const sg of d.signals ?? []) {
    const st = sg?.status; if (!st) continue;
    const ref = (x: any) => typeof x?.trainId === 'string' && !trainIds.has(x.trainId);
    if ((st.occupations ?? []).some(ref) || ref(st.reservedBy)) held++;
  }
  return { routes: (d.routes ?? []).length, missingTracks, pathGaps, missingSignalRefs, signalsHeldByMissingTrains: held };
}
