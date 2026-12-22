// Line Tracer 1.6.0: writes a .metro save without ever holding the whole save as one string.
// Same file layout and bytes as the old writer (Metro Savefile Doctor's serializeMetroSave):
// a 4096-byte header, the autosave index, the thumbnail, then the gzipped game data.
// The game data is turned into JSON a piece at a time and fed straight into gzip.
import fs from 'node:fs';
import zlib from 'node:zlib';
import pako from 'pako';

const HEADER = 4096, MAGIC = 'METR';
const enc = new TextEncoder();

function putString(buf, off, s, max) {
  const b = enc.encode(s), n = Math.min(b.length, max - 1);
  for (let i = 0; i < n; i++) buf[off + i] = b[i];
  buf[off + n] = 0;
}

/** JSON.stringify, but handing out the text in pieces. Matches JSON.stringify(value) exactly. */
export function stringifyInPieces(value, emit) {
  let out = '';
  const flush = () => { if (out.length) { emit(out); out = ''; } };
  const put = (s) => { out += s; if (out.length > (1 << 20)) flush(); };
  const isBoxed = (v) => v instanceof Number || v instanceof String || v instanceof Boolean || (typeof BigInt !== 'undefined' && v instanceof Object && Object.prototype.toString.call(v) === '[object BigInt]');
  const resolve = (key, v) => {
    if (v !== null && (typeof v === 'object' || typeof v === 'bigint') && typeof v.toJSON === 'function') v = v.toJSON(key);
    return v;
  };
  const skip = (v) => v === undefined || typeof v === 'function' || typeof v === 'symbol';
  const emitValue = (v) => {
    if (v === null || typeof v !== 'object' || isBoxed(v)) { put(JSON.stringify(v)); return; }
    if (Array.isArray(v)) {
      put('[');
      for (let i = 0; i < v.length; i++) {
        if (i) put(',');
        const y = resolve(String(i), v[i]);
        if (skip(y)) put('null'); else emitValue(y);
      }
      put(']');
      return;
    }
    put('{');
    let first = true;
    for (const k of Object.keys(v)) {
      const y = resolve(k, v[k]);
      if (skip(y)) continue;
      put((first ? '' : ',') + JSON.stringify(k) + ':');
      first = false;
      emitValue(y);
    }
    put('}');
  };
  const write = (key, v) => { const y = resolve(key, v); if (!skip(y)) emitValue(y); };
  write('', value);
  flush();
}

/** Builds the save bundle exactly as the old writer did, then streams it to `outPath`. */
export async function writeMetroSave(t, outPath, statsOf) {
  const n = statsOf(t.data);
  let e;
  if (t._bundle && t._isBundle && t._bundle.mainSave) {
    e = t._bundle;
    e.mainSave.data = t.data;
    e.mainSave.metadata && typeof e.mainSave.metadata == 'object' ? Object.assign(e.mainSave.metadata, n) : (e.mainSave.stats = n);
    const M = t.data?.timeConfig;
    M && typeof M == 'object' && typeof t.data.elapsedSeconds == 'number' && (M.elapsedSeconds = t.data.elapsedSeconds);
    e.mainSave.name = t.name;
    e.mainSave.timestamp = t.timestamp;
    e.mainSave.cityCode = t.cityCode;
    t.gameSessionId && (e.mainSave.gameSessionId = t.gameSessionId);
  } else if (t._bundle) {
    e = t._bundle;
    e.data ? (e.data = t.data) : (e = t.data);
  } else {
    e = { mainSave: { id: t.gameSessionId, name: t.name, timestamp: t.timestamp, cityCode: t.cityCode, gameSessionId: t.gameSessionId, stats: n, data: t.data }, autosaves: [] };
  }
  const autosaveIndex = enc.encode(JSON.stringify(t._autosaveIndex || []));
  const thumb = t._thumbnail && t._thumbnail.length > 0 ? t._thumbnail : new Uint8Array(0);
  const tmp = outPath + '.writing';
  const fd = fs.openSync(tmp, 'w');
  try {
    fs.writeSync(fd, new Uint8Array(HEADER), 0, HEADER, 0);
    let pos = HEADER;
    const w = (b) => { let o = 0; while (o < b.length) { const k = fs.writeSync(fd, b, o, b.length - o, pos); o += k; pos += k; } };
    w(autosaveIndex);
    if (thumb.length) w(thumb);
    let gzLen = 0, crc = 0;
    const d = new pako.Deflate({ gzip: true });
    d.onData = (chunk) => { gzLen += chunk.length; crc = zlib.crc32(chunk, crc); w(chunk); };
    stringifyInPieces(e, (s) => { if (!d.push(enc.encode(s), false)) throw new Error('Compressing the save failed: ' + d.msg); });
    if (!d.push(new Uint8Array(0), true)) throw new Error('Compressing the save failed: ' + d.msg);

    const f = t._headerBuffer ? new Uint8Array(t._headerBuffer) : new Uint8Array(HEADER);
    const fresh = !t._headerBuffer;
    const v = new DataView(f.buffer, f.byteOffset, f.byteLength);
    const r = autosaveIndex.length, c = HEADER + r, k = thumb.length, u = c + k;
    f.set(enc.encode(MAGIC), 0);
    v.setUint32(8, HEADER, true); v.setUint32(12, r, true); v.setUint32(16, c, true); v.setUint32(20, k, true);
    v.setUint32(24, u, true); v.setUint32(28, gzLen, true);
    const m = t.timestamp;
    v.setUint32(32, m & 4294967295, true); v.setInt32(36, Math.floor(m / 4294967296), true);
    putString(f, 40, t.name, 256); putString(f, 296, t.cityCode, 32); putString(f, 328, t.gameSessionId, 64);
    putString(f, 392, JSON.stringify(n), 512);
    v.setUint32(904, (t._autosaveIndex || []).length, true);
    fresh && v.setUint32(908, 10, true);
    v.setUint32(912, crc >>> 0, true);
    fs.writeSync(fd, f, 0, HEADER, 0);
  } catch (err) {
    fs.closeSync(fd);
    try { fs.unlinkSync(tmp); } catch {}
    throw err;
  }
  fs.closeSync(fd);
  fs.renameSync(tmp, outPath);
  return { path: outPath, size: fs.statSync(outPath).size };
}
