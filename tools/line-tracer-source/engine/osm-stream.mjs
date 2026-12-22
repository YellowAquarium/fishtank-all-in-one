// Line Tracer 1.6.0: reads an Overpass JSON export piece by piece.
// The old version decoded the whole file into one string and ran JSON.parse on it, so a big
// export sat in memory two or three times over. Here only one element is ever held as text,
// and data the engine never reads is dropped as each element arrives:
//  - "bounds" boxes and the node id lists of ways that already carry their geometry;
//  - the copy of each way's geometry that Overpass repeats inside every route relation using it
//    (the relation member now points at the way's own geometry, which is identical);
//  - repeated tag values and roles share one string.
import fs from 'node:fs';

const BAD = 'This file is not Overpass JSON (no "elements" list).';

export async function readOverpassFile(path, onProgress = () => {}) {
  const total = fs.statSync(path).size;
  const stream = fs.createReadStream(path, { highWaterMark: 1 << 20 });
  const elements = [];
  const waysById = new Map();
  const relations = [];
  const intern = new Map();
  const I = (s) => { if (typeof s !== 'string') return s; const h = intern.get(s); if (h !== undefined) return h; intern.set(s, s); return s; };
  const slimTags = (t) => { if (t && typeof t === 'object') for (const k in t) t[k] = I(t[k]); };
  const addElement = (e) => {
    if (!e || typeof e !== 'object') { elements.push(e); return; }
    if (e.type === 'way') {
      delete e.bounds;
      if (Array.isArray(e.geometry) && e.geometry.length && Array.isArray(e.nodes)) delete e.nodes;
      slimTags(e.tags);
      if (Array.isArray(e.geometry)) waysById.set(e.id, e.geometry);
    } else if (e.type === 'relation') {
      delete e.bounds;
      slimTags(e.tags);
      if (Array.isArray(e.members)) for (const m of e.members) { m.role = I(m.role); m.type = I(m.type); }
      relations.push(e);
    } else {
      slimTags(e.tags);
    }
    elements.push(e);
  };

  // byte scanner state
  let depth = 0, inStr = false, esc = false;
  let keyStart = -1, keyParts = null, lastKey = null; // depth-1 keys
  let phase = 0; // 0: before "elements" value, 1: inside elements array, 2: after it
  let sawTopObject = false, sawElements = false;
  let elParts = null, elStart = -1; // current element bytes
  let read = 0, lastReport = 0;

  for await (const chunk of stream) {
    const buf = chunk;
    const n = buf.length;
    if (elParts) elStart = 0;
    if (keyParts) keyStart = 0;
    for (let i = 0; i < n; i++) {
      const c = buf[i];
      if (inStr) {
        if (esc) esc = false;
        else if (c === 0x5c) esc = true;
        else if (c === 0x22) {
          inStr = false;
          if (keyParts) { keyParts.push(buf.subarray(keyStart, i)); lastKey = Buffer.concat(keyParts).toString('utf8'); keyParts = null; keyStart = -1; }
        }
        continue;
      }
      switch (c) {
        case 0x22: // "
          inStr = true;
          if (depth === 1 && phase === 0 && !elParts) { keyParts = []; keyStart = i + 1; }
          break;
        case 0x7b: // {
          if (depth === 0) sawTopObject = true;
          if (phase === 1 && depth === 2 && !elParts) { elParts = []; elStart = i; }
          depth++;
          break;
        case 0x5b: // [
          if (depth === 1 && phase === 0 && lastKey === 'elements') { phase = 1; sawElements = true; }
          depth++;
          break;
        case 0x7d: // }
        case 0x5d: // ]
          depth--;
          if (phase === 1 && elParts && depth === 2 && c === 0x7d) {
            elParts.push(buf.subarray(elStart, i + 1));
            const text = elParts.length === 1 ? elParts[0].toString('utf8') : Buffer.concat(elParts).toString('utf8');
            elParts = null; elStart = -1;
            addElement(JSON.parse(text));
          } else if (phase === 1 && depth === 1 && c === 0x5d) phase = 2;
          break;
        case 0x2c: // ,
          if (depth === 1) lastKey = null;
          break;
      }
    }
    if (elParts) elParts.push(buf.subarray(elStart, n));
    if (keyParts) keyParts.push(buf.subarray(keyStart, n));
    read += n;
    if (read - lastReport > (8 << 20)) { lastReport = read; onProgress(read, total); }
  }
  if (!sawTopObject || !sawElements || depth !== 0 || inStr) {
    if (!sawTopObject || !sawElements) throw new Error(BAD);
    throw new Error('The railway data file is cut short or damaged (it does not end where it should).');
  }
  // point route members at their way's own geometry instead of keeping a second copy
  for (const r of relations) {
    if (!Array.isArray(r.members)) continue;
    for (const m of r.members) {
      if (m.type !== 'way' || !Array.isArray(m.geometry)) continue;
      const g = waysById.get(m.ref);
      if (g && g !== m.geometry && sameGeometry(g, m.geometry)) m.geometry = g;
    }
  }
  intern.clear();
  return { elements };
}

function sameGeometry(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const p = a[i], q = b[i];
    if (!p || !q || p.lat !== q.lat || p.lon !== q.lon) return false;
    for (const k in q) if (k !== 'lat' && k !== 'lon') return false;
  }
  return true;
}
