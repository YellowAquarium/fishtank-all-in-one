// Background worker: holds the railway data and the base save, and does all heavy work,
// so the window stays responsive and can show progress.
import { parseMetroBuffer, saveStats } from './metro-loader';
import { simplifyTracks } from './simplify.js';
import {
  parseOsm, buildChain, listStops, planLine, generate, applyToSave, addCrossings, planNetwork, generateNetwork, levelCrossings,
} from './engine';
import type { OsmData, NetworkPlan, Generated, Plan, Options } from './engine';

let osm: OsmData | null = null;
let baseBytes: Uint8Array | null = null;
let baseTracks: any[] | null = null;
let net: NetworkPlan | null = null;
let netGen: Generated | null = null;

const post = (m: any, transfer: Transferable[] = []) => (self as any).postMessage(m, transfer);
let lastProgress = 0;
const progress = (id: number) => (stage: string, done: number, total: number) => {
  const now = Date.now();
  if (now - lastProgress < 120 && done < total) return;
  lastProgress = now;
  post({ type: 'progress', id, stage, done, total });
};
const parseBase = () => {
  if (!baseBytes) throw new Error('Open a base save first.');
  return parseMetroBuffer(baseBytes.slice().buffer);
};
const existing = (mode: string) => {
  if (mode !== 'add') return [];
  if (!baseTracks) baseTracks = parseBase().data.tracks ?? [];
  return baseTracks!;
};
/** Which side trains run on in a save: from its double track, or else the direction it last built with. */
function sideOf(data: any): 'left' | 'right' | null {
  let left = 0, right = 0;
  const count = (lanes: any) => { if (lanes?.length !== 2 || lanes[0] === lanes[1]) return; if (lanes[0] === 'forward') right++; else left++; };
  // station track is stored the same way whichever side trains run on
  for (const g of data.trackGroups ?? []) if (g.trackLanesType === 'parallel' && g.type !== 'station') count(g.lanes);
  if (left === right) count(data.lastLaneDirections?.parallel);
  return left === right ? null : left > right ? 'left' : 'right';
}
/** The side can change after planning: nothing but the direction of the built track depends on it. */
function setSide(plans: Plan[], side: Options['drivingSide']) {
  let changed = false;
  if (side) for (const p of plans) if ((p.options.drivingSide ?? 'left') !== side) { p.options.drivingSide = side; changed = true; }
  return changed;
}
/** Bridge and tunnel levels for every stretch: at grade, or from the OSM tags above a minimum length. */
function applyLevels(plans: Plan[], lv: { mode: 'grade' | 'tags'; minLength: number; bridge: number; tunnel: number }) {
  for (const p of plans) for (const f of p.features) {
    if (f.kind === 'crossing') continue;
    f.level = lv.mode === 'tags' && f.length >= lv.minLength ? (f.kind === 'bridge' ? lv.bridge : lv.tunnel) : 0;
  }
}
const light = (g: Generated) => ({
  outline: g.outline.length > 60000 ? g.outline.filter((p, i) => !isFinite(p[0]) || i % Math.ceil(g.outline.length / 60000) === 0) : g.outline, report: g.report, viewport: g.viewport,
  stations: g.stations.map(s => ({ name: s.name, coords: s.coords })),
  stationGroups: g.stationGroups.length, diamonds: g.signals.filter(s => s.type === 'diamond').length,
  profile: g.profile,
});

// the host drops its copy of the railway data before loading the next file
(self as any).__ltDropOsm = () => { osm = null; net = null; netGen = null; };

self.onmessage = async (ev: MessageEvent) => {
  const { id, type, ...m } = ev.data;
  try {
    let result: any = null;
    switch (type) {
      case 'loadOsm': {
        progress(id)('Reading the railway data', 0, 1);
        osm = parseOsm(typeof m.text === 'string' ? JSON.parse(m.text) : m.json);
        net = null; netGen = null;
        result = { routes: osm.routes };
        break;
      }
      case 'loadBase': {
        baseBytes = new Uint8Array(m.bytes); baseTracks = null;
        const s = parseBase(); const d = s.data;
        result = { name: s.name, city: s.cityCode, stations: d.stations?.length ?? 0, tracks: d.tracks?.length ?? 0, routes: d.routes?.length ?? 0, viewport: s._bundle?.mainSave?.viewport ?? null, drivingSide: sideOf(d) };
        break;
      }
      case 'stops': {
        if (!osm) throw new Error('Load railway data first.');
        const ch = buildChain(osm, m.routeId);
        result = listStops(osm, m.routeId, ch);
        break;
      }
      case 'planLine': {
        if (!osm) throw new Error('Load railway data first.');
        const plan = planLine(osm, m.opts as Options);
        applyLevels([plan], m.levels);
        if (m.mode === 'add') addCrossings(plan, existing('add'));
        result = plan;
        break;
      }
      case 'generateLine': {
        result = light(generate(m.plan as Plan));
        break;
      }
      case 'planAll': {
        if (!osm) throw new Error('Load railway data first.');
        net = planNetwork(osm, m.ids, m.opts, progress(id));
        applyLevels(net.corridors.map(c => c.plan), m.levels);
        netGen = null;
        result = summary(net);
        break;
      }
      case 'levels': {
        if (net) { applyLevels(net.corridors.map(c => c.plan), m.levels); netGen = null; result = summary(net); }
        break;
      }
      case 'generateAll': {
        if (!net) throw new Error('Plan every line first.');
        setSide(net.corridors.map(c => c.plan), m.drivingSide);
        const np = structuredClone(net);
        netGen = generateNetwork(np, existing(m.mode), progress(id));
        result = { ...light(netGen), warnings: np.warnings };
        break;
      }
      case 'write': {
        progress(id)('Building track', 0, 1);
        if (m.plan) setSide([m.plan as Plan], m.drivingSide);
        else if (net && setSide(net.corridors.map(c => c.plan), m.drivingSide)) netGen = null;
        let g: Generated;
        if (m.plan) {
          g = generate(m.plan as Plan);
          // crossings with track already in the save need their crossing signals
          if (m.mode === 'add') for (const s of levelCrossings(g.tracks, (m.plan as Plan).chain.frame, existing('add')).signals) g.signals.push(s);
        } else g = netGen ?? generateNetwork(structuredClone(net!), existing(m.mode), progress(id));
        progress(id)('Writing the save', 0, 1);
        const save = parseBase();
        applyToSave(save, g, m.mode, m.name);
        progress(id)('Simplifying track', 0, 1);
        const r = simplifyTracks(save, { tolerance: 0.5, only: new Set(g.tracks.map((t: any) => t.id)) });
        if (!r.ok) console.warn('[Line Tracer] Track not simplified:', r.error);
        // the host streams the save straight to disk (no giant string or buffer)
        post({ type: 'result', id, result: await (self as any).__ltWriteSave(save, m.outPath, saveStats) });
        return;
      }
      default: throw new Error(`Unknown request ${type}`);
    }
    post({ type: 'result', id, result });
  } catch (e: any) {
    post({ type: 'error', id, message: e?.message ?? String(e) });
  }
};

function summary(n: NetworkPlan) {
  return {
    warnings: n.warnings, routesUsed: n.routesUsed,
    corridors: n.corridors.map(c => ({
      id: c.id, name: c.name, trackType: c.plan.options.trackType, length: c.plan.S1 - c.plan.S0,
      stations: c.plan.stations.length, junctions: (c.start ? 1 : 0) + (c.end ? 1 : 0),
      features: c.plan.features.filter(f => f.kind !== 'crossing').length,
    })),
  };
}
