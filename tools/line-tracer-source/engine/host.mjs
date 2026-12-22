// Line Tracer engine host (since 1.6.0).
// Runs the Line Tracer engine (the code that used to run as a web worker inside the window)
// in its own Node.js process, so it is not bound by the window's ~4 GB JavaScript memory cap.
// The window talks to it through the app: one JSON message per line on stdin and stdout.
import './shim.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';
import { encodeMessage, decodeMessage } from './codec.mjs';
import { readOverpassFile } from './osm-stream.mjs';
import { writeMetroSave } from './save-writer.mjs';
import './src/worker.ts';

const send = (m) => process.stdout.write(encodeMessage(m) + '\n');
self.postMessage = (m) => send(m);
self.__ltWriteSave = (save, outPath, statsOf) => {
  if (!outPath) throw new Error('No file was chosen for the new save.');
  return writeMetroSave(save, outPath, statsOf);
};
const progress = (id, stage, done, total) => send({ type: 'progress', id, stage, done, total });
const run = (data) => self.onmessage({ data });
const tmpDir = path.join(os.tmpdir(), 'line-tracer');

async function loadOsmFromFile(id, file, extra = {}) {
  progress(id, 'Reading the railway data', 0, 1);
  self.__ltDropOsm(); // let the old data go before the new data comes in
  const json = await readOverpassFile(file, (d, t) => progress(id, 'Reading the railway data', d, t));
  // the engine posts its own result for this id; add the file it came from
  const orig = self.postMessage;
  self.postMessage = (m) => send(m.id === id && m.type === 'result' ? { ...m, result: { ...m.result, ...extra } } : m);
  try { await run({ id, type: 'loadOsm', json }); } finally { self.postMessage = orig; }
}

async function fetchOverpass(id, query) {
  progress(id, 'Downloading from Overpass', 0, 1);
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(query),
  });
  if (!res.ok) throw new Error(`Overpass answered ${res.status}. It may be busy; try again in a minute, or use overpass-turbo.eu and open the export.`);
  fs.mkdirSync(tmpDir, { recursive: true });
  for (const f of fs.readdirSync(tmpDir)) if (f.startsWith('overpass-')) try { fs.unlinkSync(path.join(tmpDir, f)); } catch {}
  const file = path.join(tmpDir, `overpass-${Date.now()}.json`);
  const fd = fs.openSync(file, 'w');
  let got = 0, shown = 0;
  try {
    for await (const chunk of res.body) {
      fs.writeSync(fd, chunk);
      got += chunk.length;
      const now = Date.now();
      if (now - shown > 250) { shown = now; progress(id, `Downloading from Overpass (${(got / 1048576).toFixed(1)} MB)`, 0, 0); }
    }
  } finally { fs.closeSync(fd); }
  return file;
}

async function handle(msg) {
  const { id, type } = msg;
  try {
    switch (type) {
      case 'loadOsmFile':
        return await loadOsmFromFile(id, msg.path, { path: msg.path });
      case 'fetchOsm': {
        const file = await fetchOverpass(id, msg.query);
        return await loadOsmFromFile(id, file, { path: file });
      }
      case 'loadBaseFile':
        return await run({ id, type: 'loadBase', bytes: new Uint8Array(fs.readFileSync(msg.path)) });
      default:
        return await run(msg);
    }
  } catch (e) {
    send({ type: 'error', id, message: e?.message ?? String(e) });
  }
}

let queue = Promise.resolve();
const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = decodeMessage(line); } catch (e) { send({ type: 'error', id: -1, message: 'Bad message: ' + e.message }); return; }
  queue = queue.then(() => handle(msg));
});
rl.on('close', () => queue.then(() => process.exit(0)));
send({ type: 'ready', heapLimitMB: Math.round((await import('node:v8')).getHeapStatistics().heap_size_limit / 1048576) });
