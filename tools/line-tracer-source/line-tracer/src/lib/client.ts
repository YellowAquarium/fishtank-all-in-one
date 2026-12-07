// Talks to the background worker; one request at a time, with progress and cancel.
import Engine from './worker?worker';
import { writable } from 'svelte/store';

export interface ProgressState { stage: string; done: number; total: number; startedAt: number; percent: number; etaS: number | null }
export const progress = writable<ProgressState | null>(null);

// rough share of each request's time per stage (measured on a 605-route export)
const WEIGHTS: Record<string, [string, number][]> = {
  planAll: [['Indexing the data', 0.03], ['Tracing routes', 0.12], ['Finding shared track', 0.5], ['Planning stations and stretches', 0.35]],
  generateAll: [['Building track', 0.9], ['Finding level crossings', 0.08], ['Grouping interchange stations', 0.02]],
  write: [['Building track', 0.75], ['Finding level crossings', 0.06], ['Grouping interchange stations', 0.01], ['Writing the save', 0.18]],
};

let worker: Worker = new Engine();
let next = 1;
const pending = new Map<number, { resolve: (v: any) => void; reject: (e: any) => void; startedAt: number; network: boolean; kind: string }>();
let lastOsm: { text?: string; json?: any } | null = null;
let lastBase: Uint8Array | null = null;

function wire(w: Worker) {
  w.onmessage = (ev: MessageEvent) => {
    const m = ev.data; const p = pending.get(m.id); if (!p) return;
    if (m.type === 'progress') {
      let percent: number;
      const W = WEIGHTS[p.kind];
      if (p.network && W) {
        let before = 0, share = 0;
        for (const [name, wt] of W) { if (name === m.stage) { share = wt; break; } before += wt; }
        const known = W.some(([n]) => n === m.stage);
        percent = known ? Math.min(0.99, before + share * (m.total ? m.done / m.total : 0)) : 0;
      } else percent = m.total ? m.done / m.total : 0;
      const el = (Date.now() - p.startedAt) / 1000;
      progress.set({ stage: m.stage, done: m.done, total: m.total, startedAt: p.startedAt, percent, etaS: percent > 0.05 && el > 3 ? el * (1 - percent) / percent : null });
      return;
    }
    pending.delete(m.id);
    progress.set(null);
    if (m.type === 'error') p.reject(new Error(m.message)); else p.resolve(m.result);
  };
}
wire(worker);

export function call<T = any>(type: string, payload: any = {}, opts: { network?: boolean } = {}): Promise<T> {
  const id = next++;
  if (type === 'loadOsm') lastOsm = { text: payload.text, json: payload.json };
  if (type === 'loadBase') lastBase = payload.bytes;
  return new Promise<T>((resolve, reject) => {
    pending.set(id, { resolve, reject, startedAt: Date.now(), network: !!opts.network, kind: type });
    if (opts.network) progress.set({ stage: 'Starting', done: 0, total: 1, startedAt: Date.now(), percent: 0, etaS: null });
    const transfer: Transferable[] = [];
    worker.postMessage({ id, type, ...payload }, transfer);
  });
}

/** Stops whatever the worker is doing; the loaded data is sent to a fresh worker. */
export async function cancel(): Promise<void> {
  worker.terminate();
  for (const p of pending.values()) p.reject(new Error('Cancelled.'));
  pending.clear();
  worker = new Engine(); wire(worker);
  progress.set({ stage: 'Cancelled, reloading the data', done: 0, total: 1, startedAt: Date.now(), percent: 0, etaS: null });
  const reloads: Promise<any>[] = [];
  if (lastBase) reloads.push(call('loadBase', { bytes: lastBase }));
  if (lastOsm) reloads.push(call('loadOsm', lastOsm));
  await Promise.allSettled(reloads);
  progress.set(null);
}
