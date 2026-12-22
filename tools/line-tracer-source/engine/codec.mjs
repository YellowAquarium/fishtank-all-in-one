// Line Tracer 1.6.0: messages between the window and the engine travel as one JSON line each.
// Plain JSON loses things the old in-page worker kept (NaN and Infinity markers in outlines,
// Maps, Sets, undefined), so they are tagged on the way out and restored on the way in.
// The same two functions are copied into the window's script (frontend/assets/index-*.js).
export function encodeMessage(msg) {
  return JSON.stringify(msg, function (k, v) {
    if (typeof v === 'number') return Number.isFinite(v) ? v : { __lt: 'num', v: String(v) };
    if (v === undefined) return { __lt: 'undef' };
    if (v instanceof Map) return { __lt: 'map', v: [...v] };
    if (v instanceof Set) return { __lt: 'set', v: [...v] };
    if (ArrayBuffer.isView(v) && !(v instanceof DataView)) return { __lt: 'ta', t: v.constructor.name, v: Array.from(v) };
    return v;
  });
}
export function decodeMessage(line) {
  return JSON.parse(line, function (k, v) {
    if (v && typeof v === 'object' && typeof v.__lt === 'string') {
      switch (v.__lt) {
        case 'num': return Number(v.v);
        case 'undef': return undefined;
        case 'map': return new Map(v.v);
        case 'set': return new Set(v.v);
        case 'ta': return new globalThis[v.t](v.v);
      }
    }
    return v;
  });
}
