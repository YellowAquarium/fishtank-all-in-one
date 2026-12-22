// Runs the 3D conversion outside the app, on a save's data as JSON.
//   node test/convert.mjs data.json            lists the terrain tiles it needs in need.json
//   python3 test/get_tiles.py                  downloads and decodes them into raw/
//   node test/convert.mjs data.json out.json   converts, and prints the result
import fs from 'node:fs';
import { tilesNeeded, makeGround, convertTo3D } from '../web/convert3d.js';
const [, , src, out] = process.argv, data = JSON.parse(fs.readFileSync(src, 'utf8'));
if (!out) { fs.writeFileSync('need.json', JSON.stringify(tilesNeeded(data))); process.exit(); }
const cache = new Map();
const ground = makeGround(k => { if (!cache.has(k)) { const f = `raw/${k.replace('/', '_')}`; cache.set(k, fs.existsSync(f) ? new Float32Array(new Uint8Array(fs.readFileSync(f)).buffer) : null); } return cache.get(k); });
const r = await convertTo3D(data, ground);
fs.writeFileSync(out, JSON.stringify(data));
for (const [k, v] of Object.entries(r)) console.log(k, Array.isArray(v) ? v.length : v);
