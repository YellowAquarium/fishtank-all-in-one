import{createRequire as __cr}from'module';const require=__cr(import.meta.url);

// engine/shim.mjs
globalThis.self = globalThis;

// engine/host.mjs
import fs3 from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";

// engine/codec.mjs
function encodeMessage(msg) {
  return JSON.stringify(msg, function(k, v) {
    if (typeof v === "number") return Number.isFinite(v) ? v : { __lt: "num", v: String(v) };
    if (v === void 0) return { __lt: "undef" };
    if (v instanceof Map) return { __lt: "map", v: [...v] };
    if (v instanceof Set) return { __lt: "set", v: [...v] };
    if (ArrayBuffer.isView(v) && !(v instanceof DataView)) return { __lt: "ta", t: v.constructor.name, v: Array.from(v) };
    return v;
  });
}
function decodeMessage(line) {
  return JSON.parse(line, function(k, v) {
    if (v && typeof v === "object" && typeof v.__lt === "string") {
      switch (v.__lt) {
        case "num":
          return Number(v.v);
        case "undef":
          return void 0;
        case "map":
          return new Map(v.v);
        case "set":
          return new Set(v.v);
        case "ta":
          return new globalThis[v.t](v.v);
      }
    }
    return v;
  });
}

// engine/osm-stream.mjs
import fs from "node:fs";
var BAD = 'This file is not Overpass JSON (no "elements" list).';
async function readOverpassFile(path2, onProgress = () => {
}) {
  const total = fs.statSync(path2).size;
  const stream = fs.createReadStream(path2, { highWaterMark: 1 << 20 });
  const elements = [];
  const waysById = /* @__PURE__ */ new Map();
  const relations = [];
  const intern = /* @__PURE__ */ new Map();
  const I = (s) => {
    if (typeof s !== "string") return s;
    const h = intern.get(s);
    if (h !== void 0) return h;
    intern.set(s, s);
    return s;
  };
  const slimTags = (t) => {
    if (t && typeof t === "object") for (const k in t) t[k] = I(t[k]);
  };
  const addElement = (e) => {
    if (!e || typeof e !== "object") {
      elements.push(e);
      return;
    }
    if (e.type === "way") {
      delete e.bounds;
      if (Array.isArray(e.geometry) && e.geometry.length && Array.isArray(e.nodes)) delete e.nodes;
      slimTags(e.tags);
      if (Array.isArray(e.geometry)) waysById.set(e.id, e.geometry);
    } else if (e.type === "relation") {
      delete e.bounds;
      slimTags(e.tags);
      if (Array.isArray(e.members)) for (const m of e.members) {
        m.role = I(m.role);
        m.type = I(m.type);
      }
      relations.push(e);
    } else {
      slimTags(e.tags);
    }
    elements.push(e);
  };
  let depth = 0, inStr = false, esc = false;
  let keyStart = -1, keyParts = null, lastKey = null;
  let phase = 0;
  let sawTopObject = false, sawElements = false;
  let elParts = null, elStart = -1;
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
        else if (c === 92) esc = true;
        else if (c === 34) {
          inStr = false;
          if (keyParts) {
            keyParts.push(buf.subarray(keyStart, i));
            lastKey = Buffer.concat(keyParts).toString("utf8");
            keyParts = null;
            keyStart = -1;
          }
        }
        continue;
      }
      switch (c) {
        case 34:
          inStr = true;
          if (depth === 1 && phase === 0 && !elParts) {
            keyParts = [];
            keyStart = i + 1;
          }
          break;
        case 123:
          if (depth === 0) sawTopObject = true;
          if (phase === 1 && depth === 2 && !elParts) {
            elParts = [];
            elStart = i;
          }
          depth++;
          break;
        case 91:
          if (depth === 1 && phase === 0 && lastKey === "elements") {
            phase = 1;
            sawElements = true;
          }
          depth++;
          break;
        case 125:
        // }
        case 93:
          depth--;
          if (phase === 1 && elParts && depth === 2 && c === 125) {
            elParts.push(buf.subarray(elStart, i + 1));
            const text = elParts.length === 1 ? elParts[0].toString("utf8") : Buffer.concat(elParts).toString("utf8");
            elParts = null;
            elStart = -1;
            addElement(JSON.parse(text));
          } else if (phase === 1 && depth === 1 && c === 93) phase = 2;
          break;
        case 44:
          if (depth === 1) lastKey = null;
          break;
      }
    }
    if (elParts) elParts.push(buf.subarray(elStart, n));
    if (keyParts) keyParts.push(buf.subarray(keyStart, n));
    read += n;
    if (read - lastReport > 8 << 20) {
      lastReport = read;
      onProgress(read, total);
    }
  }
  if (!sawTopObject || !sawElements || depth !== 0 || inStr) {
    if (!sawTopObject || !sawElements) throw new Error(BAD);
    throw new Error("The railway data file is cut short or damaged (it does not end where it should).");
  }
  for (const r of relations) {
    if (!Array.isArray(r.members)) continue;
    for (const m of r.members) {
      if (m.type !== "way" || !Array.isArray(m.geometry)) continue;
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
    for (const k in q) if (k !== "lat" && k !== "lon") return false;
  }
  return true;
}

// engine/save-writer.mjs
import fs2 from "node:fs";
import zlib from "node:zlib";

// node_modules/pako/dist/pako.esm.mjs
var Z_FIXED$1 = 4;
var Z_BINARY = 0;
var Z_TEXT = 1;
var Z_UNKNOWN$1 = 2;
function zero$1(buf) {
  let len = buf.length;
  while (--len >= 0) {
    buf[len] = 0;
  }
}
var STORED_BLOCK = 0;
var STATIC_TREES = 1;
var DYN_TREES = 2;
var MIN_MATCH$1 = 3;
var MAX_MATCH$1 = 258;
var LENGTH_CODES$1 = 29;
var LITERALS$1 = 256;
var L_CODES$1 = LITERALS$1 + 1 + LENGTH_CODES$1;
var D_CODES$1 = 30;
var BL_CODES$1 = 19;
var HEAP_SIZE$1 = 2 * L_CODES$1 + 1;
var MAX_BITS$1 = 15;
var Buf_size = 16;
var MAX_BL_BITS = 7;
var END_BLOCK = 256;
var REP_3_6 = 16;
var REPZ_3_10 = 17;
var REPZ_11_138 = 18;
var extra_lbits = (
  /* extra bits for each length code */
  new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0])
);
var extra_dbits = (
  /* extra bits for each distance code */
  new Uint8Array([0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13])
);
var extra_blbits = (
  /* extra bits for each bit length code */
  new Uint8Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7])
);
var bl_order = new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15]);
var DIST_CODE_LEN = 512;
var static_ltree = new Array((L_CODES$1 + 2) * 2);
zero$1(static_ltree);
var static_dtree = new Array(D_CODES$1 * 2);
zero$1(static_dtree);
var _dist_code = new Array(DIST_CODE_LEN);
zero$1(_dist_code);
var _length_code = new Array(MAX_MATCH$1 - MIN_MATCH$1 + 1);
zero$1(_length_code);
var base_length = new Array(LENGTH_CODES$1);
zero$1(base_length);
var base_dist = new Array(D_CODES$1);
zero$1(base_dist);
function StaticTreeDesc(static_tree, extra_bits, extra_base, elems, max_length) {
  this.static_tree = static_tree;
  this.extra_bits = extra_bits;
  this.extra_base = extra_base;
  this.elems = elems;
  this.max_length = max_length;
  this.has_stree = static_tree && static_tree.length;
}
var static_l_desc;
var static_d_desc;
var static_bl_desc;
function TreeDesc(dyn_tree, stat_desc) {
  this.dyn_tree = dyn_tree;
  this.max_code = 0;
  this.stat_desc = stat_desc;
}
var d_code = (dist2) => {
  return dist2 < 256 ? _dist_code[dist2] : _dist_code[256 + (dist2 >>> 7)];
};
var put_short = (s, w) => {
  s.pending_buf[s.pending++] = w & 255;
  s.pending_buf[s.pending++] = w >>> 8 & 255;
};
var send_bits = (s, value, length) => {
  if (s.bi_valid > Buf_size - length) {
    s.bi_buf |= value << s.bi_valid & 65535;
    put_short(s, s.bi_buf);
    s.bi_buf = value >> Buf_size - s.bi_valid;
    s.bi_valid += length - Buf_size;
  } else {
    s.bi_buf |= value << s.bi_valid & 65535;
    s.bi_valid += length;
  }
};
var send_code = (s, c, tree) => {
  send_bits(
    s,
    tree[c * 2],
    tree[c * 2 + 1]
    /*.Len*/
  );
};
var bi_reverse = (code, len) => {
  let res = 0;
  do {
    res |= code & 1;
    code >>>= 1;
    res <<= 1;
  } while (--len > 0);
  return res >>> 1;
};
var bi_flush = (s) => {
  if (s.bi_valid === 16) {
    put_short(s, s.bi_buf);
    s.bi_buf = 0;
    s.bi_valid = 0;
  } else if (s.bi_valid >= 8) {
    s.pending_buf[s.pending++] = s.bi_buf & 255;
    s.bi_buf >>= 8;
    s.bi_valid -= 8;
  }
};
var gen_bitlen = (s, desc) => {
  const tree = desc.dyn_tree;
  const max_code = desc.max_code;
  const stree = desc.stat_desc.static_tree;
  const has_stree = desc.stat_desc.has_stree;
  const extra = desc.stat_desc.extra_bits;
  const base = desc.stat_desc.extra_base;
  const max_length = desc.stat_desc.max_length;
  let h;
  let n, m;
  let bits;
  let xbits;
  let f;
  let overflow = 0;
  for (bits = 0; bits <= MAX_BITS$1; bits++) {
    s.bl_count[bits] = 0;
  }
  tree[s.heap[s.heap_max] * 2 + 1] = 0;
  for (h = s.heap_max + 1; h < HEAP_SIZE$1; h++) {
    n = s.heap[h];
    bits = tree[tree[n * 2 + 1] * 2 + 1] + 1;
    if (bits > max_length) {
      bits = max_length;
      overflow++;
    }
    tree[n * 2 + 1] = bits;
    if (n > max_code) {
      continue;
    }
    s.bl_count[bits]++;
    xbits = 0;
    if (n >= base) {
      xbits = extra[n - base];
    }
    f = tree[n * 2];
    s.opt_len += f * (bits + xbits);
    if (has_stree) {
      s.static_len += f * (stree[n * 2 + 1] + xbits);
    }
  }
  if (overflow === 0) {
    return;
  }
  do {
    bits = max_length - 1;
    while (s.bl_count[bits] === 0) {
      bits--;
    }
    s.bl_count[bits]--;
    s.bl_count[bits + 1] += 2;
    s.bl_count[max_length]--;
    overflow -= 2;
  } while (overflow > 0);
  for (bits = max_length; bits !== 0; bits--) {
    n = s.bl_count[bits];
    while (n !== 0) {
      m = s.heap[--h];
      if (m > max_code) {
        continue;
      }
      if (tree[m * 2 + 1] !== bits) {
        s.opt_len += (bits - tree[m * 2 + 1]) * tree[m * 2];
        tree[m * 2 + 1] = bits;
      }
      n--;
    }
  }
};
var gen_codes = (tree, max_code, bl_count) => {
  const next_code = new Array(MAX_BITS$1 + 1);
  let code = 0;
  let bits;
  let n;
  for (bits = 1; bits <= MAX_BITS$1; bits++) {
    code = code + bl_count[bits - 1] << 1;
    next_code[bits] = code;
  }
  for (n = 0; n <= max_code; n++) {
    let len = tree[n * 2 + 1];
    if (len === 0) {
      continue;
    }
    tree[n * 2] = bi_reverse(next_code[len]++, len);
  }
};
var tr_static_init = () => {
  let n;
  let bits;
  let length;
  let code;
  let dist2;
  const bl_count = new Array(MAX_BITS$1 + 1);
  length = 0;
  for (code = 0; code < LENGTH_CODES$1 - 1; code++) {
    base_length[code] = length;
    for (n = 0; n < 1 << extra_lbits[code]; n++) {
      _length_code[length++] = code;
    }
  }
  _length_code[length - 1] = code;
  dist2 = 0;
  for (code = 0; code < 16; code++) {
    base_dist[code] = dist2;
    for (n = 0; n < 1 << extra_dbits[code]; n++) {
      _dist_code[dist2++] = code;
    }
  }
  dist2 >>= 7;
  for (; code < D_CODES$1; code++) {
    base_dist[code] = dist2 << 7;
    for (n = 0; n < 1 << extra_dbits[code] - 7; n++) {
      _dist_code[256 + dist2++] = code;
    }
  }
  for (bits = 0; bits <= MAX_BITS$1; bits++) {
    bl_count[bits] = 0;
  }
  n = 0;
  while (n <= 143) {
    static_ltree[n * 2 + 1] = 8;
    n++;
    bl_count[8]++;
  }
  while (n <= 255) {
    static_ltree[n * 2 + 1] = 9;
    n++;
    bl_count[9]++;
  }
  while (n <= 279) {
    static_ltree[n * 2 + 1] = 7;
    n++;
    bl_count[7]++;
  }
  while (n <= 287) {
    static_ltree[n * 2 + 1] = 8;
    n++;
    bl_count[8]++;
  }
  gen_codes(static_ltree, L_CODES$1 + 1, bl_count);
  for (n = 0; n < D_CODES$1; n++) {
    static_dtree[n * 2 + 1] = 5;
    static_dtree[n * 2] = bi_reverse(n, 5);
  }
  static_l_desc = new StaticTreeDesc(static_ltree, extra_lbits, LITERALS$1 + 1, L_CODES$1, MAX_BITS$1);
  static_d_desc = new StaticTreeDesc(static_dtree, extra_dbits, 0, D_CODES$1, MAX_BITS$1);
  static_bl_desc = new StaticTreeDesc(new Array(0), extra_blbits, 0, BL_CODES$1, MAX_BL_BITS);
};
var init_block = (s) => {
  let n;
  for (n = 0; n < L_CODES$1; n++) {
    s.dyn_ltree[n * 2] = 0;
  }
  for (n = 0; n < D_CODES$1; n++) {
    s.dyn_dtree[n * 2] = 0;
  }
  for (n = 0; n < BL_CODES$1; n++) {
    s.bl_tree[n * 2] = 0;
  }
  s.dyn_ltree[END_BLOCK * 2] = 1;
  s.opt_len = s.static_len = 0;
  s.sym_next = s.matches = 0;
};
var bi_windup = (s) => {
  if (s.bi_valid > 8) {
    put_short(s, s.bi_buf);
  } else if (s.bi_valid > 0) {
    s.pending_buf[s.pending++] = s.bi_buf;
  }
  s.bi_buf = 0;
  s.bi_valid = 0;
};
var smaller = (tree, n, m, depth) => {
  const _n2 = n * 2;
  const _m2 = m * 2;
  return tree[_n2] < tree[_m2] || tree[_n2] === tree[_m2] && depth[n] <= depth[m];
};
var pqdownheap = (s, tree, k) => {
  const v = s.heap[k];
  let j = k << 1;
  while (j <= s.heap_len) {
    if (j < s.heap_len && smaller(tree, s.heap[j + 1], s.heap[j], s.depth)) {
      j++;
    }
    if (smaller(tree, v, s.heap[j], s.depth)) {
      break;
    }
    s.heap[k] = s.heap[j];
    k = j;
    j <<= 1;
  }
  s.heap[k] = v;
};
var compress_block = (s, ltree, dtree) => {
  let dist2;
  let lc;
  let sx = 0;
  let code;
  let extra;
  if (s.sym_next !== 0) {
    do {
      dist2 = s.pending_buf[s.sym_buf + sx++] & 255;
      dist2 += (s.pending_buf[s.sym_buf + sx++] & 255) << 8;
      lc = s.pending_buf[s.sym_buf + sx++];
      if (dist2 === 0) {
        send_code(s, lc, ltree);
      } else {
        code = _length_code[lc];
        send_code(s, code + LITERALS$1 + 1, ltree);
        extra = extra_lbits[code];
        if (extra !== 0) {
          lc -= base_length[code];
          send_bits(s, lc, extra);
        }
        dist2--;
        code = d_code(dist2);
        send_code(s, code, dtree);
        extra = extra_dbits[code];
        if (extra !== 0) {
          dist2 -= base_dist[code];
          send_bits(s, dist2, extra);
        }
      }
    } while (sx < s.sym_next);
  }
  send_code(s, END_BLOCK, ltree);
};
var build_tree = (s, desc) => {
  const tree = desc.dyn_tree;
  const stree = desc.stat_desc.static_tree;
  const has_stree = desc.stat_desc.has_stree;
  const elems = desc.stat_desc.elems;
  let n, m;
  let max_code = -1;
  let node;
  s.heap_len = 0;
  s.heap_max = HEAP_SIZE$1;
  for (n = 0; n < elems; n++) {
    if (tree[n * 2] !== 0) {
      s.heap[++s.heap_len] = max_code = n;
      s.depth[n] = 0;
    } else {
      tree[n * 2 + 1] = 0;
    }
  }
  while (s.heap_len < 2) {
    node = s.heap[++s.heap_len] = max_code < 2 ? ++max_code : 0;
    tree[node * 2] = 1;
    s.depth[node] = 0;
    s.opt_len--;
    if (has_stree) {
      s.static_len -= stree[node * 2 + 1];
    }
  }
  desc.max_code = max_code;
  for (n = s.heap_len >> 1; n >= 1; n--) {
    pqdownheap(s, tree, n);
  }
  node = elems;
  do {
    n = s.heap[
      1
      /*SMALLEST*/
    ];
    s.heap[
      1
      /*SMALLEST*/
    ] = s.heap[s.heap_len--];
    pqdownheap(
      s,
      tree,
      1
      /*SMALLEST*/
    );
    m = s.heap[
      1
      /*SMALLEST*/
    ];
    s.heap[--s.heap_max] = n;
    s.heap[--s.heap_max] = m;
    tree[node * 2] = tree[n * 2] + tree[m * 2];
    s.depth[node] = (s.depth[n] >= s.depth[m] ? s.depth[n] : s.depth[m]) + 1;
    tree[n * 2 + 1] = tree[m * 2 + 1] = node;
    s.heap[
      1
      /*SMALLEST*/
    ] = node++;
    pqdownheap(
      s,
      tree,
      1
      /*SMALLEST*/
    );
  } while (s.heap_len >= 2);
  s.heap[--s.heap_max] = s.heap[
    1
    /*SMALLEST*/
  ];
  gen_bitlen(s, desc);
  gen_codes(tree, max_code, s.bl_count);
};
var scan_tree = (s, tree, max_code) => {
  let n;
  let prevlen = -1;
  let curlen;
  let nextlen = tree[0 * 2 + 1];
  let count = 0;
  let max_count = 7;
  let min_count = 4;
  if (nextlen === 0) {
    max_count = 138;
    min_count = 3;
  }
  tree[(max_code + 1) * 2 + 1] = 65535;
  for (n = 0; n <= max_code; n++) {
    curlen = nextlen;
    nextlen = tree[(n + 1) * 2 + 1];
    if (++count < max_count && curlen === nextlen) {
      continue;
    } else if (count < min_count) {
      s.bl_tree[curlen * 2] += count;
    } else if (curlen !== 0) {
      if (curlen !== prevlen) {
        s.bl_tree[curlen * 2]++;
      }
      s.bl_tree[REP_3_6 * 2]++;
    } else if (count <= 10) {
      s.bl_tree[REPZ_3_10 * 2]++;
    } else {
      s.bl_tree[REPZ_11_138 * 2]++;
    }
    count = 0;
    prevlen = curlen;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    } else if (curlen === nextlen) {
      max_count = 6;
      min_count = 3;
    } else {
      max_count = 7;
      min_count = 4;
    }
  }
};
var send_tree = (s, tree, max_code) => {
  let n;
  let prevlen = -1;
  let curlen;
  let nextlen = tree[0 * 2 + 1];
  let count = 0;
  let max_count = 7;
  let min_count = 4;
  if (nextlen === 0) {
    max_count = 138;
    min_count = 3;
  }
  for (n = 0; n <= max_code; n++) {
    curlen = nextlen;
    nextlen = tree[(n + 1) * 2 + 1];
    if (++count < max_count && curlen === nextlen) {
      continue;
    } else if (count < min_count) {
      do {
        send_code(s, curlen, s.bl_tree);
      } while (--count !== 0);
    } else if (curlen !== 0) {
      if (curlen !== prevlen) {
        send_code(s, curlen, s.bl_tree);
        count--;
      }
      send_code(s, REP_3_6, s.bl_tree);
      send_bits(s, count - 3, 2);
    } else if (count <= 10) {
      send_code(s, REPZ_3_10, s.bl_tree);
      send_bits(s, count - 3, 3);
    } else {
      send_code(s, REPZ_11_138, s.bl_tree);
      send_bits(s, count - 11, 7);
    }
    count = 0;
    prevlen = curlen;
    if (nextlen === 0) {
      max_count = 138;
      min_count = 3;
    } else if (curlen === nextlen) {
      max_count = 6;
      min_count = 3;
    } else {
      max_count = 7;
      min_count = 4;
    }
  }
};
var build_bl_tree = (s) => {
  let max_blindex;
  scan_tree(s, s.dyn_ltree, s.l_desc.max_code);
  scan_tree(s, s.dyn_dtree, s.d_desc.max_code);
  build_tree(s, s.bl_desc);
  for (max_blindex = BL_CODES$1 - 1; max_blindex >= 3; max_blindex--) {
    if (s.bl_tree[bl_order[max_blindex] * 2 + 1] !== 0) {
      break;
    }
  }
  s.opt_len += 3 * (max_blindex + 1) + 5 + 5 + 4;
  return max_blindex;
};
var send_all_trees = (s, lcodes, dcodes, blcodes) => {
  let rank2;
  send_bits(s, lcodes - 257, 5);
  send_bits(s, dcodes - 1, 5);
  send_bits(s, blcodes - 4, 4);
  for (rank2 = 0; rank2 < blcodes; rank2++) {
    send_bits(s, s.bl_tree[bl_order[rank2] * 2 + 1], 3);
  }
  send_tree(s, s.dyn_ltree, lcodes - 1);
  send_tree(s, s.dyn_dtree, dcodes - 1);
};
var detect_data_type = (s) => {
  let block_mask = 4093624447;
  let n;
  for (n = 0; n <= 31; n++, block_mask >>>= 1) {
    if (block_mask & 1 && s.dyn_ltree[n * 2] !== 0) {
      return Z_BINARY;
    }
  }
  if (s.dyn_ltree[9 * 2] !== 0 || s.dyn_ltree[10 * 2] !== 0 || s.dyn_ltree[13 * 2] !== 0) {
    return Z_TEXT;
  }
  for (n = 32; n < LITERALS$1; n++) {
    if (s.dyn_ltree[n * 2] !== 0) {
      return Z_TEXT;
    }
  }
  return Z_BINARY;
};
var static_init_done = false;
var _tr_init$1 = (s) => {
  if (!static_init_done) {
    tr_static_init();
    static_init_done = true;
  }
  s.l_desc = new TreeDesc(s.dyn_ltree, static_l_desc);
  s.d_desc = new TreeDesc(s.dyn_dtree, static_d_desc);
  s.bl_desc = new TreeDesc(s.bl_tree, static_bl_desc);
  s.bi_buf = 0;
  s.bi_valid = 0;
  init_block(s);
};
var _tr_stored_block$1 = (s, buf, stored_len, last) => {
  send_bits(s, (STORED_BLOCK << 1) + (last ? 1 : 0), 3);
  bi_windup(s);
  put_short(s, stored_len);
  put_short(s, ~stored_len);
  if (stored_len) {
    s.pending_buf.set(s.window.subarray(buf, buf + stored_len), s.pending);
  }
  s.pending += stored_len;
};
var _tr_align$1 = (s) => {
  send_bits(s, STATIC_TREES << 1, 3);
  send_code(s, END_BLOCK, static_ltree);
  bi_flush(s);
};
var _tr_flush_block$1 = (s, buf, stored_len, last) => {
  let opt_lenb, static_lenb;
  let max_blindex = 0;
  if (s.level > 0) {
    if (s.strm.data_type === Z_UNKNOWN$1) {
      s.strm.data_type = detect_data_type(s);
    }
    build_tree(s, s.l_desc);
    build_tree(s, s.d_desc);
    max_blindex = build_bl_tree(s);
    opt_lenb = s.opt_len + 3 + 7 >>> 3;
    static_lenb = s.static_len + 3 + 7 >>> 3;
    if (static_lenb <= opt_lenb) {
      opt_lenb = static_lenb;
    }
  } else {
    opt_lenb = static_lenb = stored_len + 5;
  }
  if (stored_len + 4 <= opt_lenb && buf !== -1) {
    _tr_stored_block$1(s, buf, stored_len, last);
  } else if (s.strategy === Z_FIXED$1 || static_lenb === opt_lenb) {
    send_bits(s, (STATIC_TREES << 1) + (last ? 1 : 0), 3);
    compress_block(s, static_ltree, static_dtree);
  } else {
    send_bits(s, (DYN_TREES << 1) + (last ? 1 : 0), 3);
    send_all_trees(s, s.l_desc.max_code + 1, s.d_desc.max_code + 1, max_blindex + 1);
    compress_block(s, s.dyn_ltree, s.dyn_dtree);
  }
  init_block(s);
  if (last) {
    bi_windup(s);
  }
};
var _tr_tally$1 = (s, dist2, lc) => {
  s.pending_buf[s.sym_buf + s.sym_next++] = dist2;
  s.pending_buf[s.sym_buf + s.sym_next++] = dist2 >> 8;
  s.pending_buf[s.sym_buf + s.sym_next++] = lc;
  if (dist2 === 0) {
    s.dyn_ltree[lc * 2]++;
  } else {
    s.matches++;
    dist2--;
    s.dyn_ltree[(_length_code[lc] + LITERALS$1 + 1) * 2]++;
    s.dyn_dtree[d_code(dist2) * 2]++;
  }
  return s.sym_next === s.sym_end;
};
var _tr_init_1 = _tr_init$1;
var _tr_stored_block_1 = _tr_stored_block$1;
var _tr_flush_block_1 = _tr_flush_block$1;
var _tr_tally_1 = _tr_tally$1;
var _tr_align_1 = _tr_align$1;
var trees = {
  _tr_init: _tr_init_1,
  _tr_stored_block: _tr_stored_block_1,
  _tr_flush_block: _tr_flush_block_1,
  _tr_tally: _tr_tally_1,
  _tr_align: _tr_align_1
};
var adler32 = (adler, buf, len, pos) => {
  let s1 = adler & 65535 | 0, s2 = adler >>> 16 & 65535 | 0, n = 0;
  while (len !== 0) {
    n = len > 2e3 ? 2e3 : len;
    len -= n;
    do {
      s1 = s1 + buf[pos++] | 0;
      s2 = s2 + s1 | 0;
    } while (--n);
    s1 %= 65521;
    s2 %= 65521;
  }
  return s1 | s2 << 16 | 0;
};
var adler32_1 = adler32;
var makeTable = () => {
  let c, table = [];
  for (var n = 0; n < 256; n++) {
    c = n;
    for (var k = 0; k < 8; k++) {
      c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    }
    table[n] = c;
  }
  return table;
};
var crcTable = new Uint32Array(makeTable());
var crc32 = (crc, buf, len, pos) => {
  const t = crcTable;
  const end = pos + len;
  crc ^= -1;
  for (let i = pos; i < end; i++) {
    crc = crc >>> 8 ^ t[(crc ^ buf[i]) & 255];
  }
  return crc ^ -1;
};
var crc32_1 = crc32;
var messages = {
  2: "need dictionary",
  /* Z_NEED_DICT       2  */
  1: "stream end",
  /* Z_STREAM_END      1  */
  0: "",
  /* Z_OK              0  */
  "-1": "file error",
  /* Z_ERRNO         (-1) */
  "-2": "stream error",
  /* Z_STREAM_ERROR  (-2) */
  "-3": "data error",
  /* Z_DATA_ERROR    (-3) */
  "-4": "insufficient memory",
  /* Z_MEM_ERROR     (-4) */
  "-5": "buffer error",
  /* Z_BUF_ERROR     (-5) */
  "-6": "incompatible version"
  /* Z_VERSION_ERROR (-6) */
};
var constants$2 = {
  /* Allowed flush values; see deflate() and inflate() below for details */
  Z_NO_FLUSH: 0,
  Z_PARTIAL_FLUSH: 1,
  Z_SYNC_FLUSH: 2,
  Z_FULL_FLUSH: 3,
  Z_FINISH: 4,
  Z_BLOCK: 5,
  Z_TREES: 6,
  /* Return codes for the compression/decompression functions. Negative values
  * are errors, positive values are used for special but normal events.
  */
  Z_OK: 0,
  Z_STREAM_END: 1,
  Z_NEED_DICT: 2,
  Z_ERRNO: -1,
  Z_STREAM_ERROR: -2,
  Z_DATA_ERROR: -3,
  Z_MEM_ERROR: -4,
  Z_BUF_ERROR: -5,
  //Z_VERSION_ERROR: -6,
  /* compression levels */
  Z_NO_COMPRESSION: 0,
  Z_BEST_SPEED: 1,
  Z_BEST_COMPRESSION: 9,
  Z_DEFAULT_COMPRESSION: -1,
  Z_FILTERED: 1,
  Z_HUFFMAN_ONLY: 2,
  Z_RLE: 3,
  Z_FIXED: 4,
  Z_DEFAULT_STRATEGY: 0,
  /* Possible values of the data_type field (though see inflate()) */
  Z_BINARY: 0,
  Z_TEXT: 1,
  //Z_ASCII:                1, // = Z_TEXT (deprecated)
  Z_UNKNOWN: 2,
  /* The deflate compression method */
  Z_DEFLATED: 8
  //Z_NULL:                 null // Use -1 or null inline, depending on var type
};
var { _tr_init, _tr_stored_block, _tr_flush_block, _tr_tally, _tr_align } = trees;
var {
  Z_NO_FLUSH: Z_NO_FLUSH$2,
  Z_PARTIAL_FLUSH,
  Z_FULL_FLUSH: Z_FULL_FLUSH$1,
  Z_FINISH: Z_FINISH$3,
  Z_BLOCK: Z_BLOCK$1,
  Z_OK: Z_OK$3,
  Z_STREAM_END: Z_STREAM_END$3,
  Z_STREAM_ERROR: Z_STREAM_ERROR$2,
  Z_DATA_ERROR: Z_DATA_ERROR$2,
  Z_BUF_ERROR: Z_BUF_ERROR$1,
  Z_DEFAULT_COMPRESSION: Z_DEFAULT_COMPRESSION$1,
  Z_FILTERED,
  Z_HUFFMAN_ONLY,
  Z_RLE,
  Z_FIXED,
  Z_DEFAULT_STRATEGY: Z_DEFAULT_STRATEGY$1,
  Z_UNKNOWN,
  Z_DEFLATED: Z_DEFLATED$2
} = constants$2;
var MAX_MEM_LEVEL = 9;
var MAX_WBITS$1 = 15;
var DEF_MEM_LEVEL = 8;
var LENGTH_CODES = 29;
var LITERALS = 256;
var L_CODES = LITERALS + 1 + LENGTH_CODES;
var D_CODES = 30;
var BL_CODES = 19;
var HEAP_SIZE = 2 * L_CODES + 1;
var MAX_BITS = 15;
var MIN_MATCH = 3;
var MAX_MATCH = 258;
var MIN_LOOKAHEAD = MAX_MATCH + MIN_MATCH + 1;
var PRESET_DICT = 32;
var INIT_STATE = 42;
var GZIP_STATE = 57;
var EXTRA_STATE = 69;
var NAME_STATE = 73;
var COMMENT_STATE = 91;
var HCRC_STATE = 103;
var BUSY_STATE = 113;
var FINISH_STATE = 666;
var BS_NEED_MORE = 1;
var BS_BLOCK_DONE = 2;
var BS_FINISH_STARTED = 3;
var BS_FINISH_DONE = 4;
var OS_CODE = 3;
var err = (strm, errorCode) => {
  strm.msg = messages[errorCode];
  return errorCode;
};
var rank = (f) => {
  return f * 2 - (f > 4 ? 9 : 0);
};
var zero = (buf) => {
  let len = buf.length;
  while (--len >= 0) {
    buf[len] = 0;
  }
};
var slide_hash = (s) => {
  let n, m;
  let p;
  let wsize = s.w_size;
  n = s.hash_size;
  p = n;
  do {
    m = s.head[--p];
    s.head[p] = m >= wsize ? m - wsize : 0;
  } while (--n);
  n = wsize;
  p = n;
  do {
    m = s.prev[--p];
    s.prev[p] = m >= wsize ? m - wsize : 0;
  } while (--n);
};
var HASH_ZLIB = (s, prev, data) => (prev << s.hash_shift ^ data) & s.hash_mask;
var HASH = HASH_ZLIB;
var flush_pending = (strm) => {
  const s = strm.state;
  let len = s.pending;
  if (len > strm.avail_out) {
    len = strm.avail_out;
  }
  if (len === 0) {
    return;
  }
  strm.output.set(s.pending_buf.subarray(s.pending_out, s.pending_out + len), strm.next_out);
  strm.next_out += len;
  s.pending_out += len;
  strm.total_out += len;
  strm.avail_out -= len;
  s.pending -= len;
  if (s.pending === 0) {
    s.pending_out = 0;
  }
};
var flush_block_only = (s, last) => {
  _tr_flush_block(s, s.block_start >= 0 ? s.block_start : -1, s.strstart - s.block_start, last);
  s.block_start = s.strstart;
  flush_pending(s.strm);
};
var put_byte = (s, b) => {
  s.pending_buf[s.pending++] = b;
};
var putShortMSB = (s, b) => {
  s.pending_buf[s.pending++] = b >>> 8 & 255;
  s.pending_buf[s.pending++] = b & 255;
};
var read_buf = (strm, buf, start, size) => {
  let len = strm.avail_in;
  if (len > size) {
    len = size;
  }
  if (len === 0) {
    return 0;
  }
  strm.avail_in -= len;
  buf.set(strm.input.subarray(strm.next_in, strm.next_in + len), start);
  if (strm.state.wrap === 1) {
    strm.adler = adler32_1(strm.adler, buf, len, start);
  } else if (strm.state.wrap === 2) {
    strm.adler = crc32_1(strm.adler, buf, len, start);
  }
  strm.next_in += len;
  strm.total_in += len;
  return len;
};
var longest_match = (s, cur_match) => {
  let chain_length = s.max_chain_length;
  let scan = s.strstart;
  let match;
  let len;
  let best_len = s.prev_length;
  let nice_match = s.nice_match;
  const limit = s.strstart > s.w_size - MIN_LOOKAHEAD ? s.strstart - (s.w_size - MIN_LOOKAHEAD) : 0;
  const _win = s.window;
  const wmask = s.w_mask;
  const prev = s.prev;
  const strend = s.strstart + MAX_MATCH;
  let scan_end1 = _win[scan + best_len - 1];
  let scan_end = _win[scan + best_len];
  if (s.prev_length >= s.good_match) {
    chain_length >>= 2;
  }
  if (nice_match > s.lookahead) {
    nice_match = s.lookahead;
  }
  do {
    match = cur_match;
    if (_win[match + best_len] !== scan_end || _win[match + best_len - 1] !== scan_end1 || _win[match] !== _win[scan] || _win[++match] !== _win[scan + 1]) {
      continue;
    }
    scan += 2;
    match++;
    do {
    } while (_win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && _win[++scan] === _win[++match] && scan < strend);
    len = MAX_MATCH - (strend - scan);
    scan = strend - MAX_MATCH;
    if (len > best_len) {
      s.match_start = cur_match;
      best_len = len;
      if (len >= nice_match) {
        break;
      }
      scan_end1 = _win[scan + best_len - 1];
      scan_end = _win[scan + best_len];
    }
  } while ((cur_match = prev[cur_match & wmask]) > limit && --chain_length !== 0);
  if (best_len <= s.lookahead) {
    return best_len;
  }
  return s.lookahead;
};
var fill_window = (s) => {
  const _w_size = s.w_size;
  let n, more, str;
  do {
    more = s.window_size - s.lookahead - s.strstart;
    if (s.strstart >= _w_size + (_w_size - MIN_LOOKAHEAD)) {
      s.window.set(s.window.subarray(_w_size, _w_size + _w_size - more), 0);
      s.match_start -= _w_size;
      s.strstart -= _w_size;
      s.block_start -= _w_size;
      if (s.insert > s.strstart) {
        s.insert = s.strstart;
      }
      slide_hash(s);
      more += _w_size;
    }
    if (s.strm.avail_in === 0) {
      break;
    }
    n = read_buf(s.strm, s.window, s.strstart + s.lookahead, more);
    s.lookahead += n;
    if (s.lookahead + s.insert >= MIN_MATCH) {
      str = s.strstart - s.insert;
      s.ins_h = s.window[str];
      s.ins_h = HASH(s, s.ins_h, s.window[str + 1]);
      while (s.insert) {
        s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
        s.prev[str & s.w_mask] = s.head[s.ins_h];
        s.head[s.ins_h] = str;
        str++;
        s.insert--;
        if (s.lookahead + s.insert < MIN_MATCH) {
          break;
        }
      }
    }
  } while (s.lookahead < MIN_LOOKAHEAD && s.strm.avail_in !== 0);
};
var deflate_stored = (s, flush) => {
  let min_block = s.pending_buf_size - 5 > s.w_size ? s.w_size : s.pending_buf_size - 5;
  let len, left, have, last = 0;
  let used = s.strm.avail_in;
  do {
    len = 65535;
    have = s.bi_valid + 42 >> 3;
    if (s.strm.avail_out < have) {
      break;
    }
    have = s.strm.avail_out - have;
    left = s.strstart - s.block_start;
    if (len > left + s.strm.avail_in) {
      len = left + s.strm.avail_in;
    }
    if (len > have) {
      len = have;
    }
    if (len < min_block && (len === 0 && flush !== Z_FINISH$3 || flush === Z_NO_FLUSH$2 || len !== left + s.strm.avail_in)) {
      break;
    }
    last = flush === Z_FINISH$3 && len === left + s.strm.avail_in ? 1 : 0;
    _tr_stored_block(s, 0, 0, last);
    s.pending_buf[s.pending - 4] = len;
    s.pending_buf[s.pending - 3] = len >> 8;
    s.pending_buf[s.pending - 2] = ~len;
    s.pending_buf[s.pending - 1] = ~len >> 8;
    flush_pending(s.strm);
    if (left) {
      if (left > len) {
        left = len;
      }
      s.strm.output.set(s.window.subarray(s.block_start, s.block_start + left), s.strm.next_out);
      s.strm.next_out += left;
      s.strm.avail_out -= left;
      s.strm.total_out += left;
      s.block_start += left;
      len -= left;
    }
    if (len) {
      read_buf(s.strm, s.strm.output, s.strm.next_out, len);
      s.strm.next_out += len;
      s.strm.avail_out -= len;
      s.strm.total_out += len;
    }
  } while (last === 0);
  used -= s.strm.avail_in;
  if (used) {
    if (used >= s.w_size) {
      s.matches = 2;
      s.window.set(s.strm.input.subarray(s.strm.next_in - s.w_size, s.strm.next_in), 0);
      s.strstart = s.w_size;
      s.insert = s.strstart;
    } else {
      if (s.window_size - s.strstart <= used) {
        s.strstart -= s.w_size;
        s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
        if (s.matches < 2) {
          s.matches++;
        }
        if (s.insert > s.strstart) {
          s.insert = s.strstart;
        }
      }
      s.window.set(s.strm.input.subarray(s.strm.next_in - used, s.strm.next_in), s.strstart);
      s.strstart += used;
      s.insert += used > s.w_size - s.insert ? s.w_size - s.insert : used;
    }
    s.block_start = s.strstart;
  }
  if (s.high_water < s.strstart) {
    s.high_water = s.strstart;
  }
  if (last) {
    return BS_FINISH_DONE;
  }
  if (flush !== Z_NO_FLUSH$2 && flush !== Z_FINISH$3 && s.strm.avail_in === 0 && s.strstart === s.block_start) {
    return BS_BLOCK_DONE;
  }
  have = s.window_size - s.strstart;
  if (s.strm.avail_in > have && s.block_start >= s.w_size) {
    s.block_start -= s.w_size;
    s.strstart -= s.w_size;
    s.window.set(s.window.subarray(s.w_size, s.w_size + s.strstart), 0);
    if (s.matches < 2) {
      s.matches++;
    }
    have += s.w_size;
    if (s.insert > s.strstart) {
      s.insert = s.strstart;
    }
  }
  if (have > s.strm.avail_in) {
    have = s.strm.avail_in;
  }
  if (have) {
    read_buf(s.strm, s.window, s.strstart, have);
    s.strstart += have;
    s.insert += have > s.w_size - s.insert ? s.w_size - s.insert : have;
  }
  if (s.high_water < s.strstart) {
    s.high_water = s.strstart;
  }
  have = s.bi_valid + 42 >> 3;
  have = s.pending_buf_size - have > 65535 ? 65535 : s.pending_buf_size - have;
  min_block = have > s.w_size ? s.w_size : have;
  left = s.strstart - s.block_start;
  if (left >= min_block || (left || flush === Z_FINISH$3) && flush !== Z_NO_FLUSH$2 && s.strm.avail_in === 0 && left <= have) {
    len = left > have ? have : left;
    last = flush === Z_FINISH$3 && s.strm.avail_in === 0 && len === left ? 1 : 0;
    _tr_stored_block(s, s.block_start, len, last);
    s.block_start += len;
    flush_pending(s.strm);
  }
  return last ? BS_FINISH_STARTED : BS_NEED_MORE;
};
var deflate_fast = (s, flush) => {
  let hash_head;
  let bflush;
  for (; ; ) {
    if (s.lookahead < MIN_LOOKAHEAD) {
      fill_window(s);
      if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
        return BS_NEED_MORE;
      }
      if (s.lookahead === 0) {
        break;
      }
    }
    hash_head = 0;
    if (s.lookahead >= MIN_MATCH) {
      s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + MIN_MATCH - 1]);
      hash_head = s.prev[s.strstart & s.w_mask] = s.head[s.ins_h];
      s.head[s.ins_h] = s.strstart;
    }
    if (hash_head !== 0 && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
      s.match_length = longest_match(s, hash_head);
    }
    if (s.match_length >= MIN_MATCH) {
      bflush = _tr_tally(s, s.strstart - s.match_start, s.match_length - MIN_MATCH);
      s.lookahead -= s.match_length;
      if (s.match_length <= s.max_lazy_match && s.lookahead >= MIN_MATCH) {
        s.match_length--;
        do {
          s.strstart++;
          s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + MIN_MATCH - 1]);
          hash_head = s.prev[s.strstart & s.w_mask] = s.head[s.ins_h];
          s.head[s.ins_h] = s.strstart;
        } while (--s.match_length !== 0);
        s.strstart++;
      } else {
        s.strstart += s.match_length;
        s.match_length = 0;
        s.ins_h = s.window[s.strstart];
        s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + 1]);
      }
    } else {
      bflush = _tr_tally(s, 0, s.window[s.strstart]);
      s.lookahead--;
      s.strstart++;
    }
    if (bflush) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
  }
  s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
  if (flush === Z_FINISH$3) {
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
  }
  return BS_BLOCK_DONE;
};
var deflate_slow = (s, flush) => {
  let hash_head;
  let bflush;
  let max_insert;
  for (; ; ) {
    if (s.lookahead < MIN_LOOKAHEAD) {
      fill_window(s);
      if (s.lookahead < MIN_LOOKAHEAD && flush === Z_NO_FLUSH$2) {
        return BS_NEED_MORE;
      }
      if (s.lookahead === 0) {
        break;
      }
    }
    hash_head = 0;
    if (s.lookahead >= MIN_MATCH) {
      s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + MIN_MATCH - 1]);
      hash_head = s.prev[s.strstart & s.w_mask] = s.head[s.ins_h];
      s.head[s.ins_h] = s.strstart;
    }
    s.prev_length = s.match_length;
    s.prev_match = s.match_start;
    s.match_length = MIN_MATCH - 1;
    if (hash_head !== 0 && s.prev_length < s.max_lazy_match && s.strstart - hash_head <= s.w_size - MIN_LOOKAHEAD) {
      s.match_length = longest_match(s, hash_head);
      if (s.match_length <= 5 && (s.strategy === Z_FILTERED || s.match_length === MIN_MATCH && s.strstart - s.match_start > 4096)) {
        s.match_length = MIN_MATCH - 1;
      }
    }
    if (s.prev_length >= MIN_MATCH && s.match_length <= s.prev_length) {
      max_insert = s.strstart + s.lookahead - MIN_MATCH;
      bflush = _tr_tally(s, s.strstart - 1 - s.prev_match, s.prev_length - MIN_MATCH);
      s.lookahead -= s.prev_length - 1;
      s.prev_length -= 2;
      do {
        if (++s.strstart <= max_insert) {
          s.ins_h = HASH(s, s.ins_h, s.window[s.strstart + MIN_MATCH - 1]);
          hash_head = s.prev[s.strstart & s.w_mask] = s.head[s.ins_h];
          s.head[s.ins_h] = s.strstart;
        }
      } while (--s.prev_length !== 0);
      s.match_available = 0;
      s.match_length = MIN_MATCH - 1;
      s.strstart++;
      if (bflush) {
        flush_block_only(s, false);
        if (s.strm.avail_out === 0) {
          return BS_NEED_MORE;
        }
      }
    } else if (s.match_available) {
      bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
      if (bflush) {
        flush_block_only(s, false);
      }
      s.strstart++;
      s.lookahead--;
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    } else {
      s.match_available = 1;
      s.strstart++;
      s.lookahead--;
    }
  }
  if (s.match_available) {
    bflush = _tr_tally(s, 0, s.window[s.strstart - 1]);
    s.match_available = 0;
  }
  s.insert = s.strstart < MIN_MATCH - 1 ? s.strstart : MIN_MATCH - 1;
  if (flush === Z_FINISH$3) {
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
  }
  return BS_BLOCK_DONE;
};
var deflate_rle = (s, flush) => {
  let bflush;
  let prev;
  let scan, strend;
  const _win = s.window;
  for (; ; ) {
    if (s.lookahead <= MAX_MATCH) {
      fill_window(s);
      if (s.lookahead <= MAX_MATCH && flush === Z_NO_FLUSH$2) {
        return BS_NEED_MORE;
      }
      if (s.lookahead === 0) {
        break;
      }
    }
    s.match_length = 0;
    if (s.lookahead >= MIN_MATCH && s.strstart > 0) {
      scan = s.strstart - 1;
      prev = _win[scan];
      if (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan]) {
        strend = s.strstart + MAX_MATCH;
        do {
        } while (prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && prev === _win[++scan] && scan < strend);
        s.match_length = MAX_MATCH - (strend - scan);
        if (s.match_length > s.lookahead) {
          s.match_length = s.lookahead;
        }
      }
    }
    if (s.match_length >= MIN_MATCH) {
      bflush = _tr_tally(s, 1, s.match_length - MIN_MATCH);
      s.lookahead -= s.match_length;
      s.strstart += s.match_length;
      s.match_length = 0;
    } else {
      bflush = _tr_tally(s, 0, s.window[s.strstart]);
      s.lookahead--;
      s.strstart++;
    }
    if (bflush) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
  }
  s.insert = 0;
  if (flush === Z_FINISH$3) {
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
  }
  return BS_BLOCK_DONE;
};
var deflate_huff = (s, flush) => {
  let bflush;
  for (; ; ) {
    if (s.lookahead === 0) {
      fill_window(s);
      if (s.lookahead === 0) {
        if (flush === Z_NO_FLUSH$2) {
          return BS_NEED_MORE;
        }
        break;
      }
    }
    s.match_length = 0;
    bflush = _tr_tally(s, 0, s.window[s.strstart]);
    s.lookahead--;
    s.strstart++;
    if (bflush) {
      flush_block_only(s, false);
      if (s.strm.avail_out === 0) {
        return BS_NEED_MORE;
      }
    }
  }
  s.insert = 0;
  if (flush === Z_FINISH$3) {
    flush_block_only(s, true);
    if (s.strm.avail_out === 0) {
      return BS_FINISH_STARTED;
    }
    return BS_FINISH_DONE;
  }
  if (s.sym_next) {
    flush_block_only(s, false);
    if (s.strm.avail_out === 0) {
      return BS_NEED_MORE;
    }
  }
  return BS_BLOCK_DONE;
};
function Config(good_length, max_lazy, nice_length, max_chain, func) {
  this.good_length = good_length;
  this.max_lazy = max_lazy;
  this.nice_length = nice_length;
  this.max_chain = max_chain;
  this.func = func;
}
var configuration_table = [
  /*      good lazy nice chain */
  new Config(0, 0, 0, 0, deflate_stored),
  /* 0 store only */
  new Config(4, 4, 8, 4, deflate_fast),
  /* 1 max speed, no lazy matches */
  new Config(4, 5, 16, 8, deflate_fast),
  /* 2 */
  new Config(4, 6, 32, 32, deflate_fast),
  /* 3 */
  new Config(4, 4, 16, 16, deflate_slow),
  /* 4 lazy matches */
  new Config(8, 16, 32, 32, deflate_slow),
  /* 5 */
  new Config(8, 16, 128, 128, deflate_slow),
  /* 6 */
  new Config(8, 32, 128, 256, deflate_slow),
  /* 7 */
  new Config(32, 128, 258, 1024, deflate_slow),
  /* 8 */
  new Config(32, 258, 258, 4096, deflate_slow)
  /* 9 max compression */
];
var lm_init = (s) => {
  s.window_size = 2 * s.w_size;
  zero(s.head);
  s.max_lazy_match = configuration_table[s.level].max_lazy;
  s.good_match = configuration_table[s.level].good_length;
  s.nice_match = configuration_table[s.level].nice_length;
  s.max_chain_length = configuration_table[s.level].max_chain;
  s.strstart = 0;
  s.block_start = 0;
  s.lookahead = 0;
  s.insert = 0;
  s.match_length = s.prev_length = MIN_MATCH - 1;
  s.match_available = 0;
  s.ins_h = 0;
};
function DeflateState() {
  this.strm = null;
  this.status = 0;
  this.pending_buf = null;
  this.pending_buf_size = 0;
  this.pending_out = 0;
  this.pending = 0;
  this.wrap = 0;
  this.gzhead = null;
  this.gzindex = 0;
  this.method = Z_DEFLATED$2;
  this.last_flush = -1;
  this.w_size = 0;
  this.w_bits = 0;
  this.w_mask = 0;
  this.window = null;
  this.window_size = 0;
  this.prev = null;
  this.head = null;
  this.ins_h = 0;
  this.hash_size = 0;
  this.hash_bits = 0;
  this.hash_mask = 0;
  this.hash_shift = 0;
  this.block_start = 0;
  this.match_length = 0;
  this.prev_match = 0;
  this.match_available = 0;
  this.strstart = 0;
  this.match_start = 0;
  this.lookahead = 0;
  this.prev_length = 0;
  this.max_chain_length = 0;
  this.max_lazy_match = 0;
  this.level = 0;
  this.strategy = 0;
  this.good_match = 0;
  this.nice_match = 0;
  this.dyn_ltree = new Uint16Array(HEAP_SIZE * 2);
  this.dyn_dtree = new Uint16Array((2 * D_CODES + 1) * 2);
  this.bl_tree = new Uint16Array((2 * BL_CODES + 1) * 2);
  zero(this.dyn_ltree);
  zero(this.dyn_dtree);
  zero(this.bl_tree);
  this.l_desc = null;
  this.d_desc = null;
  this.bl_desc = null;
  this.bl_count = new Uint16Array(MAX_BITS + 1);
  this.heap = new Uint16Array(2 * L_CODES + 1);
  zero(this.heap);
  this.heap_len = 0;
  this.heap_max = 0;
  this.depth = new Uint16Array(2 * L_CODES + 1);
  zero(this.depth);
  this.sym_buf = 0;
  this.lit_bufsize = 0;
  this.sym_next = 0;
  this.sym_end = 0;
  this.opt_len = 0;
  this.static_len = 0;
  this.matches = 0;
  this.insert = 0;
  this.bi_buf = 0;
  this.bi_valid = 0;
}
var deflateStateCheck = (strm) => {
  if (!strm) {
    return 1;
  }
  const s = strm.state;
  if (!s || s.strm !== strm || s.status !== INIT_STATE && //#ifdef GZIP
  s.status !== GZIP_STATE && //#endif
  s.status !== EXTRA_STATE && s.status !== NAME_STATE && s.status !== COMMENT_STATE && s.status !== HCRC_STATE && s.status !== BUSY_STATE && s.status !== FINISH_STATE) {
    return 1;
  }
  return 0;
};
var deflateResetKeep = (strm) => {
  if (deflateStateCheck(strm)) {
    return err(strm, Z_STREAM_ERROR$2);
  }
  strm.total_in = strm.total_out = 0;
  strm.data_type = Z_UNKNOWN;
  const s = strm.state;
  s.pending = 0;
  s.pending_out = 0;
  if (s.wrap < 0) {
    s.wrap = -s.wrap;
  }
  s.status = //#ifdef GZIP
  s.wrap === 2 ? GZIP_STATE : (
    //#endif
    s.wrap ? INIT_STATE : BUSY_STATE
  );
  strm.adler = s.wrap === 2 ? 0 : 1;
  s.last_flush = -2;
  _tr_init(s);
  return Z_OK$3;
};
var deflateReset = (strm) => {
  const ret = deflateResetKeep(strm);
  if (ret === Z_OK$3) {
    lm_init(strm.state);
  }
  return ret;
};
var deflateSetHeader = (strm, head) => {
  if (deflateStateCheck(strm) || strm.state.wrap !== 2) {
    return Z_STREAM_ERROR$2;
  }
  strm.state.gzhead = head;
  return Z_OK$3;
};
var deflateInit2 = (strm, level, method, windowBits, memLevel, strategy) => {
  if (!strm) {
    return Z_STREAM_ERROR$2;
  }
  let wrap = 1;
  if (level === Z_DEFAULT_COMPRESSION$1) {
    level = 6;
  }
  if (windowBits < 0) {
    wrap = 0;
    windowBits = -windowBits;
  } else if (windowBits > 15) {
    wrap = 2;
    windowBits -= 16;
  }
  if (memLevel < 1 || memLevel > MAX_MEM_LEVEL || method !== Z_DEFLATED$2 || windowBits < 8 || windowBits > 15 || level < 0 || level > 9 || strategy < 0 || strategy > Z_FIXED || windowBits === 8 && wrap !== 1) {
    return err(strm, Z_STREAM_ERROR$2);
  }
  if (windowBits === 8) {
    windowBits = 9;
  }
  const s = new DeflateState();
  strm.state = s;
  s.strm = strm;
  s.status = INIT_STATE;
  s.wrap = wrap;
  s.gzhead = null;
  s.w_bits = windowBits;
  s.w_size = 1 << s.w_bits;
  s.w_mask = s.w_size - 1;
  s.hash_bits = memLevel + 7;
  s.hash_size = 1 << s.hash_bits;
  s.hash_mask = s.hash_size - 1;
  s.hash_shift = ~~((s.hash_bits + MIN_MATCH - 1) / MIN_MATCH);
  s.window = new Uint8Array(s.w_size * 2);
  s.head = new Uint16Array(s.hash_size);
  s.prev = new Uint16Array(s.w_size);
  s.lit_bufsize = 1 << memLevel + 6;
  s.pending_buf_size = s.lit_bufsize * 4;
  s.pending_buf = new Uint8Array(s.pending_buf_size);
  s.sym_buf = s.lit_bufsize;
  s.sym_end = (s.lit_bufsize - 1) * 3;
  s.level = level;
  s.strategy = strategy;
  s.method = method;
  return deflateReset(strm);
};
var deflateInit = (strm, level) => {
  return deflateInit2(strm, level, Z_DEFLATED$2, MAX_WBITS$1, DEF_MEM_LEVEL, Z_DEFAULT_STRATEGY$1);
};
var deflate$2 = (strm, flush) => {
  if (deflateStateCheck(strm) || flush > Z_BLOCK$1 || flush < 0) {
    return strm ? err(strm, Z_STREAM_ERROR$2) : Z_STREAM_ERROR$2;
  }
  const s = strm.state;
  if (!strm.output || strm.avail_in !== 0 && !strm.input || s.status === FINISH_STATE && flush !== Z_FINISH$3) {
    return err(strm, strm.avail_out === 0 ? Z_BUF_ERROR$1 : Z_STREAM_ERROR$2);
  }
  const old_flush = s.last_flush;
  s.last_flush = flush;
  if (s.pending !== 0) {
    flush_pending(strm);
    if (strm.avail_out === 0) {
      s.last_flush = -1;
      return Z_OK$3;
    }
  } else if (strm.avail_in === 0 && rank(flush) <= rank(old_flush) && flush !== Z_FINISH$3) {
    return err(strm, Z_BUF_ERROR$1);
  }
  if (s.status === FINISH_STATE && strm.avail_in !== 0) {
    return err(strm, Z_BUF_ERROR$1);
  }
  if (s.status === INIT_STATE && s.wrap === 0) {
    s.status = BUSY_STATE;
  }
  if (s.status === INIT_STATE) {
    let header = Z_DEFLATED$2 + (s.w_bits - 8 << 4) << 8;
    let level_flags = -1;
    if (s.strategy >= Z_HUFFMAN_ONLY || s.level < 2) {
      level_flags = 0;
    } else if (s.level < 6) {
      level_flags = 1;
    } else if (s.level === 6) {
      level_flags = 2;
    } else {
      level_flags = 3;
    }
    header |= level_flags << 6;
    if (s.strstart !== 0) {
      header |= PRESET_DICT;
    }
    header += 31 - header % 31;
    putShortMSB(s, header);
    if (s.strstart !== 0) {
      putShortMSB(s, strm.adler >>> 16);
      putShortMSB(s, strm.adler & 65535);
    }
    strm.adler = 1;
    s.status = BUSY_STATE;
    flush_pending(strm);
    if (s.pending !== 0) {
      s.last_flush = -1;
      return Z_OK$3;
    }
  }
  if (s.status === GZIP_STATE) {
    strm.adler = 0;
    put_byte(s, 31);
    put_byte(s, 139);
    put_byte(s, 8);
    if (!s.gzhead) {
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, 0);
      put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0);
      put_byte(s, OS_CODE);
      s.status = BUSY_STATE;
      flush_pending(strm);
      if (s.pending !== 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    } else {
      put_byte(
        s,
        (s.gzhead.text ? 1 : 0) + (s.gzhead.hcrc ? 2 : 0) + (!s.gzhead.extra ? 0 : 4) + (!s.gzhead.name ? 0 : 8) + (!s.gzhead.comment ? 0 : 16)
      );
      put_byte(s, s.gzhead.time & 255);
      put_byte(s, s.gzhead.time >> 8 & 255);
      put_byte(s, s.gzhead.time >> 16 & 255);
      put_byte(s, s.gzhead.time >> 24 & 255);
      put_byte(s, s.level === 9 ? 2 : s.strategy >= Z_HUFFMAN_ONLY || s.level < 2 ? 4 : 0);
      put_byte(s, s.gzhead.os & 255);
      if (s.gzhead.extra && s.gzhead.extra.length) {
        put_byte(s, s.gzhead.extra.length & 255);
        put_byte(s, s.gzhead.extra.length >> 8 & 255);
      }
      if (s.gzhead.hcrc) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending, 0);
      }
      s.gzindex = 0;
      s.status = EXTRA_STATE;
    }
  }
  if (s.status === EXTRA_STATE) {
    if (s.gzhead.extra) {
      let beg = s.pending;
      let left = (s.gzhead.extra.length & 65535) - s.gzindex;
      while (s.pending + left > s.pending_buf_size) {
        let copy = s.pending_buf_size - s.pending;
        s.pending_buf.set(s.gzhead.extra.subarray(s.gzindex, s.gzindex + copy), s.pending);
        s.pending = s.pending_buf_size;
        if (s.gzhead.hcrc && s.pending > beg) {
          strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
        }
        s.gzindex += copy;
        flush_pending(strm);
        if (s.pending !== 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
        beg = 0;
        left -= copy;
      }
      let gzhead_extra = new Uint8Array(s.gzhead.extra);
      s.pending_buf.set(gzhead_extra.subarray(s.gzindex, s.gzindex + left), s.pending);
      s.pending += left;
      if (s.gzhead.hcrc && s.pending > beg) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
      s.gzindex = 0;
    }
    s.status = NAME_STATE;
  }
  if (s.status === NAME_STATE) {
    if (s.gzhead.name) {
      let beg = s.pending;
      let val;
      do {
        if (s.pending === s.pending_buf_size) {
          if (s.gzhead.hcrc && s.pending > beg) {
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          }
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
          beg = 0;
        }
        if (s.gzindex < s.gzhead.name.length) {
          val = s.gzhead.name.charCodeAt(s.gzindex++) & 255;
        } else {
          val = 0;
        }
        put_byte(s, val);
      } while (val !== 0);
      if (s.gzhead.hcrc && s.pending > beg) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
      s.gzindex = 0;
    }
    s.status = COMMENT_STATE;
  }
  if (s.status === COMMENT_STATE) {
    if (s.gzhead.comment) {
      let beg = s.pending;
      let val;
      do {
        if (s.pending === s.pending_buf_size) {
          if (s.gzhead.hcrc && s.pending > beg) {
            strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
          }
          flush_pending(strm);
          if (s.pending !== 0) {
            s.last_flush = -1;
            return Z_OK$3;
          }
          beg = 0;
        }
        if (s.gzindex < s.gzhead.comment.length) {
          val = s.gzhead.comment.charCodeAt(s.gzindex++) & 255;
        } else {
          val = 0;
        }
        put_byte(s, val);
      } while (val !== 0);
      if (s.gzhead.hcrc && s.pending > beg) {
        strm.adler = crc32_1(strm.adler, s.pending_buf, s.pending - beg, beg);
      }
    }
    s.status = HCRC_STATE;
  }
  if (s.status === HCRC_STATE) {
    if (s.gzhead.hcrc) {
      if (s.pending + 2 > s.pending_buf_size) {
        flush_pending(strm);
        if (s.pending !== 0) {
          s.last_flush = -1;
          return Z_OK$3;
        }
      }
      put_byte(s, strm.adler & 255);
      put_byte(s, strm.adler >> 8 & 255);
      strm.adler = 0;
    }
    s.status = BUSY_STATE;
    flush_pending(strm);
    if (s.pending !== 0) {
      s.last_flush = -1;
      return Z_OK$3;
    }
  }
  if (strm.avail_in !== 0 || s.lookahead !== 0 || flush !== Z_NO_FLUSH$2 && s.status !== FINISH_STATE) {
    let bstate = s.level === 0 ? deflate_stored(s, flush) : s.strategy === Z_HUFFMAN_ONLY ? deflate_huff(s, flush) : s.strategy === Z_RLE ? deflate_rle(s, flush) : configuration_table[s.level].func(s, flush);
    if (bstate === BS_FINISH_STARTED || bstate === BS_FINISH_DONE) {
      s.status = FINISH_STATE;
    }
    if (bstate === BS_NEED_MORE || bstate === BS_FINISH_STARTED) {
      if (strm.avail_out === 0) {
        s.last_flush = -1;
      }
      return Z_OK$3;
    }
    if (bstate === BS_BLOCK_DONE) {
      if (flush === Z_PARTIAL_FLUSH) {
        _tr_align(s);
      } else if (flush !== Z_BLOCK$1) {
        _tr_stored_block(s, 0, 0, false);
        if (flush === Z_FULL_FLUSH$1) {
          zero(s.head);
          if (s.lookahead === 0) {
            s.strstart = 0;
            s.block_start = 0;
            s.insert = 0;
          }
        }
      }
      flush_pending(strm);
      if (strm.avail_out === 0) {
        s.last_flush = -1;
        return Z_OK$3;
      }
    }
  }
  if (flush !== Z_FINISH$3) {
    return Z_OK$3;
  }
  if (s.wrap <= 0) {
    return Z_STREAM_END$3;
  }
  if (s.wrap === 2) {
    put_byte(s, strm.adler & 255);
    put_byte(s, strm.adler >> 8 & 255);
    put_byte(s, strm.adler >> 16 & 255);
    put_byte(s, strm.adler >> 24 & 255);
    put_byte(s, strm.total_in & 255);
    put_byte(s, strm.total_in >> 8 & 255);
    put_byte(s, strm.total_in >> 16 & 255);
    put_byte(s, strm.total_in >> 24 & 255);
  } else {
    putShortMSB(s, strm.adler >>> 16);
    putShortMSB(s, strm.adler & 65535);
  }
  flush_pending(strm);
  if (s.wrap > 0) {
    s.wrap = -s.wrap;
  }
  return s.pending !== 0 ? Z_OK$3 : Z_STREAM_END$3;
};
var deflateEnd = (strm) => {
  if (deflateStateCheck(strm)) {
    return Z_STREAM_ERROR$2;
  }
  const status = strm.state.status;
  strm.state = null;
  return status === BUSY_STATE ? err(strm, Z_DATA_ERROR$2) : Z_OK$3;
};
var deflateSetDictionary = (strm, dictionary) => {
  let dictLength = dictionary.length;
  if (deflateStateCheck(strm)) {
    return Z_STREAM_ERROR$2;
  }
  const s = strm.state;
  const wrap = s.wrap;
  if (wrap === 2 || wrap === 1 && s.status !== INIT_STATE || s.lookahead) {
    return Z_STREAM_ERROR$2;
  }
  if (wrap === 1) {
    strm.adler = adler32_1(strm.adler, dictionary, dictLength, 0);
  }
  s.wrap = 0;
  if (dictLength >= s.w_size) {
    if (wrap === 0) {
      zero(s.head);
      s.strstart = 0;
      s.block_start = 0;
      s.insert = 0;
    }
    let tmpDict = new Uint8Array(s.w_size);
    tmpDict.set(dictionary.subarray(dictLength - s.w_size, dictLength), 0);
    dictionary = tmpDict;
    dictLength = s.w_size;
  }
  const avail = strm.avail_in;
  const next = strm.next_in;
  const input = strm.input;
  strm.avail_in = dictLength;
  strm.next_in = 0;
  strm.input = dictionary;
  fill_window(s);
  while (s.lookahead >= MIN_MATCH) {
    let str = s.strstart;
    let n = s.lookahead - (MIN_MATCH - 1);
    do {
      s.ins_h = HASH(s, s.ins_h, s.window[str + MIN_MATCH - 1]);
      s.prev[str & s.w_mask] = s.head[s.ins_h];
      s.head[s.ins_h] = str;
      str++;
    } while (--n);
    s.strstart = str;
    s.lookahead = MIN_MATCH - 1;
    fill_window(s);
  }
  s.strstart += s.lookahead;
  s.block_start = s.strstart;
  s.insert = s.lookahead;
  s.lookahead = 0;
  s.match_length = s.prev_length = MIN_MATCH - 1;
  s.match_available = 0;
  strm.next_in = next;
  strm.input = input;
  strm.avail_in = avail;
  s.wrap = wrap;
  return Z_OK$3;
};
var deflateInit_1 = deflateInit;
var deflateInit2_1 = deflateInit2;
var deflateReset_1 = deflateReset;
var deflateResetKeep_1 = deflateResetKeep;
var deflateSetHeader_1 = deflateSetHeader;
var deflate_2$1 = deflate$2;
var deflateEnd_1 = deflateEnd;
var deflateSetDictionary_1 = deflateSetDictionary;
var deflateInfo = "pako deflate (from Nodeca project)";
var deflate_1$2 = {
  deflateInit: deflateInit_1,
  deflateInit2: deflateInit2_1,
  deflateReset: deflateReset_1,
  deflateResetKeep: deflateResetKeep_1,
  deflateSetHeader: deflateSetHeader_1,
  deflate: deflate_2$1,
  deflateEnd: deflateEnd_1,
  deflateSetDictionary: deflateSetDictionary_1,
  deflateInfo
};
var _has = (obj, key) => {
  return Object.prototype.hasOwnProperty.call(obj, key);
};
var assign = function(obj) {
  const sources = Array.prototype.slice.call(arguments, 1);
  while (sources.length) {
    const source = sources.shift();
    if (!source) {
      continue;
    }
    if (typeof source !== "object") {
      throw new TypeError(source + "must be non-object");
    }
    for (const p in source) {
      if (_has(source, p)) {
        obj[p] = source[p];
      }
    }
  }
  return obj;
};
var flattenChunks = (chunks) => {
  let len = 0;
  for (let i = 0, l = chunks.length; i < l; i++) {
    len += chunks[i].length;
  }
  const result = new Uint8Array(len);
  for (let i = 0, pos = 0, l = chunks.length; i < l; i++) {
    let chunk = chunks[i];
    result.set(chunk, pos);
    pos += chunk.length;
  }
  return result;
};
var common = {
  assign,
  flattenChunks
};
var STR_APPLY_UIA_OK = true;
try {
  String.fromCharCode.apply(null, new Uint8Array(1));
} catch (__) {
  STR_APPLY_UIA_OK = false;
}
var _utf8len = new Uint8Array(256);
for (let q = 0; q < 256; q++) {
  _utf8len[q] = q >= 252 ? 6 : q >= 248 ? 5 : q >= 240 ? 4 : q >= 224 ? 3 : q >= 192 ? 2 : 1;
}
_utf8len[254] = _utf8len[254] = 1;
var string2buf = (str) => {
  if (typeof TextEncoder === "function" && TextEncoder.prototype.encode) {
    return new TextEncoder().encode(str);
  }
  let buf, c, c2, m_pos, i, str_len = str.length, buf_len = 0;
  for (m_pos = 0; m_pos < str_len; m_pos++) {
    c = str.charCodeAt(m_pos);
    if ((c & 64512) === 55296 && m_pos + 1 < str_len) {
      c2 = str.charCodeAt(m_pos + 1);
      if ((c2 & 64512) === 56320) {
        c = 65536 + (c - 55296 << 10) + (c2 - 56320);
        m_pos++;
      }
    }
    buf_len += c < 128 ? 1 : c < 2048 ? 2 : c < 65536 ? 3 : 4;
  }
  buf = new Uint8Array(buf_len);
  for (i = 0, m_pos = 0; i < buf_len; m_pos++) {
    c = str.charCodeAt(m_pos);
    if ((c & 64512) === 55296 && m_pos + 1 < str_len) {
      c2 = str.charCodeAt(m_pos + 1);
      if ((c2 & 64512) === 56320) {
        c = 65536 + (c - 55296 << 10) + (c2 - 56320);
        m_pos++;
      }
    }
    if (c < 128) {
      buf[i++] = c;
    } else if (c < 2048) {
      buf[i++] = 192 | c >>> 6;
      buf[i++] = 128 | c & 63;
    } else if (c < 65536) {
      buf[i++] = 224 | c >>> 12;
      buf[i++] = 128 | c >>> 6 & 63;
      buf[i++] = 128 | c & 63;
    } else {
      buf[i++] = 240 | c >>> 18;
      buf[i++] = 128 | c >>> 12 & 63;
      buf[i++] = 128 | c >>> 6 & 63;
      buf[i++] = 128 | c & 63;
    }
  }
  return buf;
};
var buf2binstring = (buf, len) => {
  if (len < 65534) {
    if (buf.subarray && STR_APPLY_UIA_OK) {
      return String.fromCharCode.apply(null, buf.length === len ? buf : buf.subarray(0, len));
    }
  }
  let result = "";
  for (let i = 0; i < len; i++) {
    result += String.fromCharCode(buf[i]);
  }
  return result;
};
var buf2string = (buf, max) => {
  const len = max || buf.length;
  if (typeof TextDecoder === "function" && TextDecoder.prototype.decode) {
    return new TextDecoder().decode(buf.subarray(0, max));
  }
  let i, out;
  const utf16buf = new Array(len * 2);
  for (out = 0, i = 0; i < len; ) {
    let c = buf[i++];
    if (c < 128) {
      utf16buf[out++] = c;
      continue;
    }
    let c_len = _utf8len[c];
    if (c_len > 4) {
      utf16buf[out++] = 65533;
      i += c_len - 1;
      continue;
    }
    c &= c_len === 2 ? 31 : c_len === 3 ? 15 : 7;
    while (c_len > 1 && i < len) {
      c = c << 6 | buf[i++] & 63;
      c_len--;
    }
    if (c_len > 1) {
      utf16buf[out++] = 65533;
      continue;
    }
    if (c < 65536) {
      utf16buf[out++] = c;
    } else {
      c -= 65536;
      utf16buf[out++] = 55296 | c >> 10 & 1023;
      utf16buf[out++] = 56320 | c & 1023;
    }
  }
  return buf2binstring(utf16buf, out);
};
var utf8border = (buf, max) => {
  max = max || buf.length;
  if (max > buf.length) {
    max = buf.length;
  }
  let pos = max - 1;
  while (pos >= 0 && (buf[pos] & 192) === 128) {
    pos--;
  }
  if (pos < 0) {
    return max;
  }
  if (pos === 0) {
    return max;
  }
  return pos + _utf8len[buf[pos]] > max ? pos : max;
};
var strings = {
  string2buf,
  buf2string,
  utf8border
};
function ZStream() {
  this.input = null;
  this.next_in = 0;
  this.avail_in = 0;
  this.total_in = 0;
  this.output = null;
  this.next_out = 0;
  this.avail_out = 0;
  this.total_out = 0;
  this.msg = "";
  this.state = null;
  this.data_type = 2;
  this.adler = 0;
}
var zstream = ZStream;
var toString$1 = Object.prototype.toString;
var {
  Z_NO_FLUSH: Z_NO_FLUSH$1,
  Z_SYNC_FLUSH,
  Z_FULL_FLUSH,
  Z_FINISH: Z_FINISH$2,
  Z_OK: Z_OK$2,
  Z_STREAM_END: Z_STREAM_END$2,
  Z_DEFAULT_COMPRESSION,
  Z_DEFAULT_STRATEGY,
  Z_DEFLATED: Z_DEFLATED$1
} = constants$2;
function Deflate$1(options) {
  this.options = common.assign({
    level: Z_DEFAULT_COMPRESSION,
    method: Z_DEFLATED$1,
    chunkSize: 16384,
    windowBits: 15,
    memLevel: 8,
    strategy: Z_DEFAULT_STRATEGY
  }, options || {});
  let opt = this.options;
  if (opt.raw && opt.windowBits > 0) {
    opt.windowBits = -opt.windowBits;
  } else if (opt.gzip && opt.windowBits > 0 && opt.windowBits < 16) {
    opt.windowBits += 16;
  }
  this.err = 0;
  this.msg = "";
  this.ended = false;
  this.chunks = [];
  this.strm = new zstream();
  this.strm.avail_out = 0;
  let status = deflate_1$2.deflateInit2(
    this.strm,
    opt.level,
    opt.method,
    opt.windowBits,
    opt.memLevel,
    opt.strategy
  );
  if (status !== Z_OK$2) {
    throw new Error(messages[status]);
  }
  if (opt.header) {
    deflate_1$2.deflateSetHeader(this.strm, opt.header);
  }
  if (opt.dictionary) {
    let dict;
    if (typeof opt.dictionary === "string") {
      dict = strings.string2buf(opt.dictionary);
    } else if (toString$1.call(opt.dictionary) === "[object ArrayBuffer]") {
      dict = new Uint8Array(opt.dictionary);
    } else {
      dict = opt.dictionary;
    }
    status = deflate_1$2.deflateSetDictionary(this.strm, dict);
    if (status !== Z_OK$2) {
      throw new Error(messages[status]);
    }
    this._dict_set = true;
  }
}
Deflate$1.prototype.push = function(data, flush_mode) {
  const strm = this.strm;
  const chunkSize = this.options.chunkSize;
  let status, _flush_mode;
  if (this.ended) {
    return false;
  }
  if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
  else _flush_mode = flush_mode === true ? Z_FINISH$2 : Z_NO_FLUSH$1;
  if (typeof data === "string") {
    strm.input = strings.string2buf(data);
  } else if (toString$1.call(data) === "[object ArrayBuffer]") {
    strm.input = new Uint8Array(data);
  } else {
    strm.input = data;
  }
  strm.next_in = 0;
  strm.avail_in = strm.input.length;
  for (; ; ) {
    if (strm.avail_out === 0) {
      strm.output = new Uint8Array(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }
    if ((_flush_mode === Z_SYNC_FLUSH || _flush_mode === Z_FULL_FLUSH) && strm.avail_out <= 6) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }
    status = deflate_1$2.deflate(strm, _flush_mode);
    if (status === Z_STREAM_END$2) {
      if (strm.next_out > 0) {
        this.onData(strm.output.subarray(0, strm.next_out));
      }
      status = deflate_1$2.deflateEnd(this.strm);
      this.onEnd(status);
      this.ended = true;
      return status === Z_OK$2;
    }
    if (strm.avail_out === 0) {
      this.onData(strm.output);
      continue;
    }
    if (_flush_mode > 0 && strm.next_out > 0) {
      this.onData(strm.output.subarray(0, strm.next_out));
      strm.avail_out = 0;
      continue;
    }
    if (strm.avail_in === 0) break;
  }
  return true;
};
Deflate$1.prototype.onData = function(chunk) {
  this.chunks.push(chunk);
};
Deflate$1.prototype.onEnd = function(status) {
  if (status === Z_OK$2) {
    this.result = common.flattenChunks(this.chunks);
  }
  this.chunks = [];
  this.err = status;
  this.msg = this.strm.msg;
};
function deflate$1(input, options) {
  const deflator = new Deflate$1(options);
  deflator.push(input, true);
  if (deflator.err) {
    throw deflator.msg || messages[deflator.err];
  }
  return deflator.result;
}
function deflateRaw$1(input, options) {
  options = options || {};
  options.raw = true;
  return deflate$1(input, options);
}
function gzip$1(input, options) {
  options = options || {};
  options.gzip = true;
  return deflate$1(input, options);
}
var Deflate_1$1 = Deflate$1;
var deflate_2 = deflate$1;
var deflateRaw_1$1 = deflateRaw$1;
var gzip_1$1 = gzip$1;
var constants$1 = constants$2;
var deflate_1$1 = {
  Deflate: Deflate_1$1,
  deflate: deflate_2,
  deflateRaw: deflateRaw_1$1,
  gzip: gzip_1$1,
  constants: constants$1
};
var BAD$1 = 16209;
var TYPE$1 = 16191;
var inffast = function inflate_fast(strm, start) {
  let _in;
  let last;
  let _out;
  let beg;
  let end;
  let dmax;
  let wsize;
  let whave;
  let wnext;
  let s_window;
  let hold;
  let bits;
  let lcode;
  let dcode;
  let lmask;
  let dmask;
  let here;
  let op;
  let len;
  let dist2;
  let from;
  let from_source;
  let input, output;
  const state = strm.state;
  _in = strm.next_in;
  input = strm.input;
  last = _in + (strm.avail_in - 5);
  _out = strm.next_out;
  output = strm.output;
  beg = _out - (start - strm.avail_out);
  end = _out + (strm.avail_out - 257);
  dmax = state.dmax;
  wsize = state.wsize;
  whave = state.whave;
  wnext = state.wnext;
  s_window = state.window;
  hold = state.hold;
  bits = state.bits;
  lcode = state.lencode;
  dcode = state.distcode;
  lmask = (1 << state.lenbits) - 1;
  dmask = (1 << state.distbits) - 1;
  top:
    do {
      if (bits < 15) {
        hold += input[_in++] << bits;
        bits += 8;
        hold += input[_in++] << bits;
        bits += 8;
      }
      here = lcode[hold & lmask];
      dolen:
        for (; ; ) {
          op = here >>> 24;
          hold >>>= op;
          bits -= op;
          op = here >>> 16 & 255;
          if (op === 0) {
            output[_out++] = here & 65535;
          } else if (op & 16) {
            len = here & 65535;
            op &= 15;
            if (op) {
              if (bits < op) {
                hold += input[_in++] << bits;
                bits += 8;
              }
              len += hold & (1 << op) - 1;
              hold >>>= op;
              bits -= op;
            }
            if (bits < 15) {
              hold += input[_in++] << bits;
              bits += 8;
              hold += input[_in++] << bits;
              bits += 8;
            }
            here = dcode[hold & dmask];
            dodist:
              for (; ; ) {
                op = here >>> 24;
                hold >>>= op;
                bits -= op;
                op = here >>> 16 & 255;
                if (op & 16) {
                  dist2 = here & 65535;
                  op &= 15;
                  if (bits < op) {
                    hold += input[_in++] << bits;
                    bits += 8;
                    if (bits < op) {
                      hold += input[_in++] << bits;
                      bits += 8;
                    }
                  }
                  dist2 += hold & (1 << op) - 1;
                  if (dist2 > dmax) {
                    strm.msg = "invalid distance too far back";
                    state.mode = BAD$1;
                    break top;
                  }
                  hold >>>= op;
                  bits -= op;
                  op = _out - beg;
                  if (dist2 > op) {
                    op = dist2 - op;
                    if (op > whave) {
                      if (state.sane) {
                        strm.msg = "invalid distance too far back";
                        state.mode = BAD$1;
                        break top;
                      }
                    }
                    from = 0;
                    from_source = s_window;
                    if (wnext === 0) {
                      from += wsize - op;
                      if (op < len) {
                        len -= op;
                        do {
                          output[_out++] = s_window[from++];
                        } while (--op);
                        from = _out - dist2;
                        from_source = output;
                      }
                    } else if (wnext < op) {
                      from += wsize + wnext - op;
                      op -= wnext;
                      if (op < len) {
                        len -= op;
                        do {
                          output[_out++] = s_window[from++];
                        } while (--op);
                        from = 0;
                        if (wnext < len) {
                          op = wnext;
                          len -= op;
                          do {
                            output[_out++] = s_window[from++];
                          } while (--op);
                          from = _out - dist2;
                          from_source = output;
                        }
                      }
                    } else {
                      from += wnext - op;
                      if (op < len) {
                        len -= op;
                        do {
                          output[_out++] = s_window[from++];
                        } while (--op);
                        from = _out - dist2;
                        from_source = output;
                      }
                    }
                    while (len > 2) {
                      output[_out++] = from_source[from++];
                      output[_out++] = from_source[from++];
                      output[_out++] = from_source[from++];
                      len -= 3;
                    }
                    if (len) {
                      output[_out++] = from_source[from++];
                      if (len > 1) {
                        output[_out++] = from_source[from++];
                      }
                    }
                  } else {
                    from = _out - dist2;
                    do {
                      output[_out++] = output[from++];
                      output[_out++] = output[from++];
                      output[_out++] = output[from++];
                      len -= 3;
                    } while (len > 2);
                    if (len) {
                      output[_out++] = output[from++];
                      if (len > 1) {
                        output[_out++] = output[from++];
                      }
                    }
                  }
                } else if ((op & 64) === 0) {
                  here = dcode[(here & 65535) + (hold & (1 << op) - 1)];
                  continue dodist;
                } else {
                  strm.msg = "invalid distance code";
                  state.mode = BAD$1;
                  break top;
                }
                break;
              }
          } else if ((op & 64) === 0) {
            here = lcode[(here & 65535) + (hold & (1 << op) - 1)];
            continue dolen;
          } else if (op & 32) {
            state.mode = TYPE$1;
            break top;
          } else {
            strm.msg = "invalid literal/length code";
            state.mode = BAD$1;
            break top;
          }
          break;
        }
    } while (_in < last && _out < end);
  len = bits >> 3;
  _in -= len;
  bits -= len << 3;
  hold &= (1 << bits) - 1;
  strm.next_in = _in;
  strm.next_out = _out;
  strm.avail_in = _in < last ? 5 + (last - _in) : 5 - (_in - last);
  strm.avail_out = _out < end ? 257 + (end - _out) : 257 - (_out - end);
  state.hold = hold;
  state.bits = bits;
  return;
};
var MAXBITS = 15;
var ENOUGH_LENS$1 = 852;
var ENOUGH_DISTS$1 = 592;
var CODES$1 = 0;
var LENS$1 = 1;
var DISTS$1 = 2;
var lbase = new Uint16Array([
  /* Length codes 257..285 base */
  3,
  4,
  5,
  6,
  7,
  8,
  9,
  10,
  11,
  13,
  15,
  17,
  19,
  23,
  27,
  31,
  35,
  43,
  51,
  59,
  67,
  83,
  99,
  115,
  131,
  163,
  195,
  227,
  258,
  0,
  0
]);
var lext = new Uint8Array([
  /* Length codes 257..285 extra */
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  16,
  17,
  17,
  17,
  17,
  18,
  18,
  18,
  18,
  19,
  19,
  19,
  19,
  20,
  20,
  20,
  20,
  21,
  21,
  21,
  21,
  16,
  72,
  78
]);
var dbase = new Uint16Array([
  /* Distance codes 0..29 base */
  1,
  2,
  3,
  4,
  5,
  7,
  9,
  13,
  17,
  25,
  33,
  49,
  65,
  97,
  129,
  193,
  257,
  385,
  513,
  769,
  1025,
  1537,
  2049,
  3073,
  4097,
  6145,
  8193,
  12289,
  16385,
  24577,
  0,
  0
]);
var dext = new Uint8Array([
  /* Distance codes 0..29 extra */
  16,
  16,
  16,
  16,
  17,
  17,
  18,
  18,
  19,
  19,
  20,
  20,
  21,
  21,
  22,
  22,
  23,
  23,
  24,
  24,
  25,
  25,
  26,
  26,
  27,
  27,
  28,
  28,
  29,
  29,
  64,
  64
]);
var inflate_table = (type, lens, lens_index, codes, table, table_index, work, opts) => {
  const bits = opts.bits;
  let len = 0;
  let sym = 0;
  let min = 0, max = 0;
  let root = 0;
  let curr = 0;
  let drop = 0;
  let left = 0;
  let used = 0;
  let huff = 0;
  let incr;
  let fill;
  let low;
  let mask;
  let next;
  let base = null;
  let match;
  const count = new Uint16Array(MAXBITS + 1);
  const offs = new Uint16Array(MAXBITS + 1);
  let extra = null;
  let here_bits, here_op, here_val;
  for (len = 0; len <= MAXBITS; len++) {
    count[len] = 0;
  }
  for (sym = 0; sym < codes; sym++) {
    count[lens[lens_index + sym]]++;
  }
  root = bits;
  for (max = MAXBITS; max >= 1; max--) {
    if (count[max] !== 0) {
      break;
    }
  }
  if (root > max) {
    root = max;
  }
  if (max === 0) {
    table[table_index++] = 1 << 24 | 64 << 16 | 0;
    table[table_index++] = 1 << 24 | 64 << 16 | 0;
    opts.bits = 1;
    return 0;
  }
  for (min = 1; min < max; min++) {
    if (count[min] !== 0) {
      break;
    }
  }
  if (root < min) {
    root = min;
  }
  left = 1;
  for (len = 1; len <= MAXBITS; len++) {
    left <<= 1;
    left -= count[len];
    if (left < 0) {
      return -1;
    }
  }
  if (left > 0 && (type === CODES$1 || max !== 1)) {
    return -1;
  }
  offs[1] = 0;
  for (len = 1; len < MAXBITS; len++) {
    offs[len + 1] = offs[len] + count[len];
  }
  for (sym = 0; sym < codes; sym++) {
    if (lens[lens_index + sym] !== 0) {
      work[offs[lens[lens_index + sym]]++] = sym;
    }
  }
  if (type === CODES$1) {
    base = extra = work;
    match = 20;
  } else if (type === LENS$1) {
    base = lbase;
    extra = lext;
    match = 257;
  } else {
    base = dbase;
    extra = dext;
    match = 0;
  }
  huff = 0;
  sym = 0;
  len = min;
  next = table_index;
  curr = root;
  drop = 0;
  low = -1;
  used = 1 << root;
  mask = used - 1;
  if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) {
    return 1;
  }
  for (; ; ) {
    here_bits = len - drop;
    if (work[sym] + 1 < match) {
      here_op = 0;
      here_val = work[sym];
    } else if (work[sym] >= match) {
      here_op = extra[work[sym] - match];
      here_val = base[work[sym] - match];
    } else {
      here_op = 32 + 64;
      here_val = 0;
    }
    incr = 1 << len - drop;
    fill = 1 << curr;
    min = fill;
    do {
      fill -= incr;
      table[next + (huff >> drop) + fill] = here_bits << 24 | here_op << 16 | here_val | 0;
    } while (fill !== 0);
    incr = 1 << len - 1;
    while (huff & incr) {
      incr >>= 1;
    }
    if (incr !== 0) {
      huff &= incr - 1;
      huff += incr;
    } else {
      huff = 0;
    }
    sym++;
    if (--count[len] === 0) {
      if (len === max) {
        break;
      }
      len = lens[lens_index + work[sym]];
    }
    if (len > root && (huff & mask) !== low) {
      if (drop === 0) {
        drop = root;
      }
      next += min;
      curr = len - drop;
      left = 1 << curr;
      while (curr + drop < max) {
        left -= count[curr + drop];
        if (left <= 0) {
          break;
        }
        curr++;
        left <<= 1;
      }
      used += 1 << curr;
      if (type === LENS$1 && used > ENOUGH_LENS$1 || type === DISTS$1 && used > ENOUGH_DISTS$1) {
        return 1;
      }
      low = huff & mask;
      table[low] = root << 24 | curr << 16 | next - table_index | 0;
    }
  }
  if (huff !== 0) {
    table[next + huff] = len - drop << 24 | 64 << 16 | 0;
  }
  opts.bits = root;
  return 0;
};
var inftrees = inflate_table;
var CODES = 0;
var LENS = 1;
var DISTS = 2;
var {
  Z_FINISH: Z_FINISH$1,
  Z_BLOCK,
  Z_TREES,
  Z_OK: Z_OK$1,
  Z_STREAM_END: Z_STREAM_END$1,
  Z_NEED_DICT: Z_NEED_DICT$1,
  Z_STREAM_ERROR: Z_STREAM_ERROR$1,
  Z_DATA_ERROR: Z_DATA_ERROR$1,
  Z_MEM_ERROR: Z_MEM_ERROR$1,
  Z_BUF_ERROR,
  Z_DEFLATED
} = constants$2;
var HEAD = 16180;
var FLAGS = 16181;
var TIME = 16182;
var OS = 16183;
var EXLEN = 16184;
var EXTRA = 16185;
var NAME = 16186;
var COMMENT = 16187;
var HCRC = 16188;
var DICTID = 16189;
var DICT = 16190;
var TYPE = 16191;
var TYPEDO = 16192;
var STORED = 16193;
var COPY_ = 16194;
var COPY = 16195;
var TABLE = 16196;
var LENLENS = 16197;
var CODELENS = 16198;
var LEN_ = 16199;
var LEN = 16200;
var LENEXT = 16201;
var DIST = 16202;
var DISTEXT = 16203;
var MATCH = 16204;
var LIT = 16205;
var CHECK = 16206;
var LENGTH = 16207;
var DONE = 16208;
var BAD2 = 16209;
var MEM = 16210;
var SYNC = 16211;
var ENOUGH_LENS = 852;
var ENOUGH_DISTS = 592;
var MAX_WBITS = 15;
var DEF_WBITS = MAX_WBITS;
var zswap32 = (q) => {
  return (q >>> 24 & 255) + (q >>> 8 & 65280) + ((q & 65280) << 8) + ((q & 255) << 24);
};
function InflateState() {
  this.strm = null;
  this.mode = 0;
  this.last = false;
  this.wrap = 0;
  this.havedict = false;
  this.flags = 0;
  this.dmax = 0;
  this.check = 0;
  this.total = 0;
  this.head = null;
  this.wbits = 0;
  this.wsize = 0;
  this.whave = 0;
  this.wnext = 0;
  this.window = null;
  this.hold = 0;
  this.bits = 0;
  this.length = 0;
  this.offset = 0;
  this.extra = 0;
  this.lencode = null;
  this.distcode = null;
  this.lenbits = 0;
  this.distbits = 0;
  this.ncode = 0;
  this.nlen = 0;
  this.ndist = 0;
  this.have = 0;
  this.next = null;
  this.lens = new Uint16Array(320);
  this.work = new Uint16Array(288);
  this.lendyn = null;
  this.distdyn = null;
  this.sane = 0;
  this.back = 0;
  this.was = 0;
}
var inflateStateCheck = (strm) => {
  if (!strm) {
    return 1;
  }
  const state = strm.state;
  if (!state || state.strm !== strm || state.mode < HEAD || state.mode > SYNC) {
    return 1;
  }
  return 0;
};
var inflateResetKeep = (strm) => {
  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }
  const state = strm.state;
  strm.total_in = strm.total_out = state.total = 0;
  strm.msg = "";
  if (state.wrap) {
    strm.adler = state.wrap & 1;
  }
  state.mode = HEAD;
  state.last = 0;
  state.havedict = 0;
  state.flags = -1;
  state.dmax = 32768;
  state.head = null;
  state.hold = 0;
  state.bits = 0;
  state.lencode = state.lendyn = new Int32Array(ENOUGH_LENS);
  state.distcode = state.distdyn = new Int32Array(ENOUGH_DISTS);
  state.sane = 1;
  state.back = -1;
  return Z_OK$1;
};
var inflateReset = (strm) => {
  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }
  const state = strm.state;
  state.wsize = 0;
  state.whave = 0;
  state.wnext = 0;
  return inflateResetKeep(strm);
};
var inflateReset2 = (strm, windowBits) => {
  let wrap;
  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }
  const state = strm.state;
  if (windowBits < 0) {
    wrap = 0;
    windowBits = -windowBits;
  } else {
    wrap = (windowBits >> 4) + 5;
    if (windowBits < 48) {
      windowBits &= 15;
    }
  }
  if (windowBits && (windowBits < 8 || windowBits > 15)) {
    return Z_STREAM_ERROR$1;
  }
  if (state.window !== null && state.wbits !== windowBits) {
    state.window = null;
  }
  state.wrap = wrap;
  state.wbits = windowBits;
  return inflateReset(strm);
};
var inflateInit2 = (strm, windowBits) => {
  if (!strm) {
    return Z_STREAM_ERROR$1;
  }
  const state = new InflateState();
  strm.state = state;
  state.strm = strm;
  state.window = null;
  state.mode = HEAD;
  const ret = inflateReset2(strm, windowBits);
  if (ret !== Z_OK$1) {
    strm.state = null;
  }
  return ret;
};
var inflateInit = (strm) => {
  return inflateInit2(strm, DEF_WBITS);
};
var virgin = true;
var lenfix;
var distfix;
var fixedtables = (state) => {
  if (virgin) {
    lenfix = new Int32Array(512);
    distfix = new Int32Array(32);
    let sym = 0;
    while (sym < 144) {
      state.lens[sym++] = 8;
    }
    while (sym < 256) {
      state.lens[sym++] = 9;
    }
    while (sym < 280) {
      state.lens[sym++] = 7;
    }
    while (sym < 288) {
      state.lens[sym++] = 8;
    }
    inftrees(LENS, state.lens, 0, 288, lenfix, 0, state.work, { bits: 9 });
    sym = 0;
    while (sym < 32) {
      state.lens[sym++] = 5;
    }
    inftrees(DISTS, state.lens, 0, 32, distfix, 0, state.work, { bits: 5 });
    virgin = false;
  }
  state.lencode = lenfix;
  state.lenbits = 9;
  state.distcode = distfix;
  state.distbits = 5;
};
var updatewindow = (strm, src, end, copy) => {
  let dist2;
  const state = strm.state;
  if (state.window === null) {
    state.wsize = 1 << state.wbits;
    state.wnext = 0;
    state.whave = 0;
    state.window = new Uint8Array(state.wsize);
  }
  if (copy >= state.wsize) {
    state.window.set(src.subarray(end - state.wsize, end), 0);
    state.wnext = 0;
    state.whave = state.wsize;
  } else {
    dist2 = state.wsize - state.wnext;
    if (dist2 > copy) {
      dist2 = copy;
    }
    state.window.set(src.subarray(end - copy, end - copy + dist2), state.wnext);
    copy -= dist2;
    if (copy) {
      state.window.set(src.subarray(end - copy, end), 0);
      state.wnext = copy;
      state.whave = state.wsize;
    } else {
      state.wnext += dist2;
      if (state.wnext === state.wsize) {
        state.wnext = 0;
      }
      if (state.whave < state.wsize) {
        state.whave += dist2;
      }
    }
  }
  return 0;
};
var inflate$2 = (strm, flush) => {
  let state;
  let input, output;
  let next;
  let put;
  let have, left;
  let hold;
  let bits;
  let _in, _out;
  let copy;
  let from;
  let from_source;
  let here = 0;
  let here_bits, here_op, here_val;
  let last_bits, last_op, last_val;
  let len;
  let ret;
  const hbuf = new Uint8Array(4);
  let opts;
  let n;
  const order = (
    /* permutation of code lengths */
    new Uint8Array([16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15])
  );
  if (inflateStateCheck(strm) || !strm.output || !strm.input && strm.avail_in !== 0) {
    return Z_STREAM_ERROR$1;
  }
  state = strm.state;
  if (state.mode === TYPE) {
    state.mode = TYPEDO;
  }
  put = strm.next_out;
  output = strm.output;
  left = strm.avail_out;
  next = strm.next_in;
  input = strm.input;
  have = strm.avail_in;
  hold = state.hold;
  bits = state.bits;
  _in = have;
  _out = left;
  ret = Z_OK$1;
  inf_leave:
    for (; ; ) {
      switch (state.mode) {
        case HEAD:
          if (state.wrap === 0) {
            state.mode = TYPEDO;
            break;
          }
          while (bits < 16) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.wrap & 2 && hold === 35615) {
            if (state.wbits === 0) {
              state.wbits = 15;
            }
            state.check = 0;
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32_1(state.check, hbuf, 2, 0);
            hold = 0;
            bits = 0;
            state.mode = FLAGS;
            break;
          }
          if (state.head) {
            state.head.done = false;
          }
          if (!(state.wrap & 1) || /* check if zlib header allowed */
          (((hold & 255) << 8) + (hold >> 8)) % 31) {
            strm.msg = "incorrect header check";
            state.mode = BAD2;
            break;
          }
          if ((hold & 15) !== Z_DEFLATED) {
            strm.msg = "unknown compression method";
            state.mode = BAD2;
            break;
          }
          hold >>>= 4;
          bits -= 4;
          len = (hold & 15) + 8;
          if (state.wbits === 0) {
            state.wbits = len;
          }
          if (len > 15 || len > state.wbits) {
            strm.msg = "invalid window size";
            state.mode = BAD2;
            break;
          }
          state.dmax = 1 << state.wbits;
          state.flags = 0;
          strm.adler = state.check = 1;
          state.mode = hold & 512 ? DICTID : TYPE;
          hold = 0;
          bits = 0;
          break;
        case FLAGS:
          while (bits < 16) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.flags = hold;
          if ((state.flags & 255) !== Z_DEFLATED) {
            strm.msg = "unknown compression method";
            state.mode = BAD2;
            break;
          }
          if (state.flags & 57344) {
            strm.msg = "unknown header flags set";
            state.mode = BAD2;
            break;
          }
          if (state.head) {
            state.head.text = hold >> 8 & 1;
          }
          if (state.flags & 512 && state.wrap & 4) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32_1(state.check, hbuf, 2, 0);
          }
          hold = 0;
          bits = 0;
          state.mode = TIME;
        /* falls through */
        case TIME:
          while (bits < 32) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.head) {
            state.head.time = hold;
          }
          if (state.flags & 512 && state.wrap & 4) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            hbuf[2] = hold >>> 16 & 255;
            hbuf[3] = hold >>> 24 & 255;
            state.check = crc32_1(state.check, hbuf, 4, 0);
          }
          hold = 0;
          bits = 0;
          state.mode = OS;
        /* falls through */
        case OS:
          while (bits < 16) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (state.head) {
            state.head.xflags = hold & 255;
            state.head.os = hold >> 8;
          }
          if (state.flags & 512 && state.wrap & 4) {
            hbuf[0] = hold & 255;
            hbuf[1] = hold >>> 8 & 255;
            state.check = crc32_1(state.check, hbuf, 2, 0);
          }
          hold = 0;
          bits = 0;
          state.mode = EXLEN;
        /* falls through */
        case EXLEN:
          if (state.flags & 1024) {
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.length = hold;
            if (state.head) {
              state.head.extra_len = hold;
            }
            if (state.flags & 512 && state.wrap & 4) {
              hbuf[0] = hold & 255;
              hbuf[1] = hold >>> 8 & 255;
              state.check = crc32_1(state.check, hbuf, 2, 0);
            }
            hold = 0;
            bits = 0;
          } else if (state.head) {
            state.head.extra = null;
          }
          state.mode = EXTRA;
        /* falls through */
        case EXTRA:
          if (state.flags & 1024) {
            copy = state.length;
            if (copy > have) {
              copy = have;
            }
            if (copy) {
              if (state.head) {
                len = state.head.extra_len - state.length;
                if (!state.head.extra) {
                  state.head.extra = new Uint8Array(state.head.extra_len);
                }
                state.head.extra.set(
                  input.subarray(
                    next,
                    // extra field is limited to 65536 bytes
                    // - no need for additional size check
                    next + copy
                  ),
                  /*len + copy > state.head.extra_max - len ? state.head.extra_max : copy,*/
                  len
                );
              }
              if (state.flags & 512 && state.wrap & 4) {
                state.check = crc32_1(state.check, input, copy, next);
              }
              have -= copy;
              next += copy;
              state.length -= copy;
            }
            if (state.length) {
              break inf_leave;
            }
          }
          state.length = 0;
          state.mode = NAME;
        /* falls through */
        case NAME:
          if (state.flags & 2048) {
            if (have === 0) {
              break inf_leave;
            }
            copy = 0;
            do {
              len = input[next + copy++];
              if (state.head && len && state.length < 65536) {
                state.head.name += String.fromCharCode(len);
              }
            } while (len && copy < have);
            if (state.flags & 512 && state.wrap & 4) {
              state.check = crc32_1(state.check, input, copy, next);
            }
            have -= copy;
            next += copy;
            if (len) {
              break inf_leave;
            }
          } else if (state.head) {
            state.head.name = null;
          }
          state.length = 0;
          state.mode = COMMENT;
        /* falls through */
        case COMMENT:
          if (state.flags & 4096) {
            if (have === 0) {
              break inf_leave;
            }
            copy = 0;
            do {
              len = input[next + copy++];
              if (state.head && len && state.length < 65536) {
                state.head.comment += String.fromCharCode(len);
              }
            } while (len && copy < have);
            if (state.flags & 512 && state.wrap & 4) {
              state.check = crc32_1(state.check, input, copy, next);
            }
            have -= copy;
            next += copy;
            if (len) {
              break inf_leave;
            }
          } else if (state.head) {
            state.head.comment = null;
          }
          state.mode = HCRC;
        /* falls through */
        case HCRC:
          if (state.flags & 512) {
            while (bits < 16) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.wrap & 4 && hold !== (state.check & 65535)) {
              strm.msg = "header crc mismatch";
              state.mode = BAD2;
              break;
            }
            hold = 0;
            bits = 0;
          }
          if (state.head) {
            state.head.hcrc = state.flags >> 9 & 1;
            state.head.done = true;
          }
          strm.adler = state.check = 0;
          state.mode = TYPE;
          break;
        case DICTID:
          while (bits < 32) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          strm.adler = state.check = zswap32(hold);
          hold = 0;
          bits = 0;
          state.mode = DICT;
        /* falls through */
        case DICT:
          if (state.havedict === 0) {
            strm.next_out = put;
            strm.avail_out = left;
            strm.next_in = next;
            strm.avail_in = have;
            state.hold = hold;
            state.bits = bits;
            return Z_NEED_DICT$1;
          }
          strm.adler = state.check = 1;
          state.mode = TYPE;
        /* falls through */
        case TYPE:
          if (flush === Z_BLOCK || flush === Z_TREES) {
            break inf_leave;
          }
        /* falls through */
        case TYPEDO:
          if (state.last) {
            hold >>>= bits & 7;
            bits -= bits & 7;
            state.mode = CHECK;
            break;
          }
          while (bits < 3) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.last = hold & 1;
          hold >>>= 1;
          bits -= 1;
          switch (hold & 3) {
            case 0:
              state.mode = STORED;
              break;
            case 1:
              fixedtables(state);
              state.mode = LEN_;
              if (flush === Z_TREES) {
                hold >>>= 2;
                bits -= 2;
                break inf_leave;
              }
              break;
            case 2:
              state.mode = TABLE;
              break;
            case 3:
              strm.msg = "invalid block type";
              state.mode = BAD2;
          }
          hold >>>= 2;
          bits -= 2;
          break;
        case STORED:
          hold >>>= bits & 7;
          bits -= bits & 7;
          while (bits < 32) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if ((hold & 65535) !== (hold >>> 16 ^ 65535)) {
            strm.msg = "invalid stored block lengths";
            state.mode = BAD2;
            break;
          }
          state.length = hold & 65535;
          hold = 0;
          bits = 0;
          state.mode = COPY_;
          if (flush === Z_TREES) {
            break inf_leave;
          }
        /* falls through */
        case COPY_:
          state.mode = COPY;
        /* falls through */
        case COPY:
          copy = state.length;
          if (copy) {
            if (copy > have) {
              copy = have;
            }
            if (copy > left) {
              copy = left;
            }
            if (copy === 0) {
              break inf_leave;
            }
            output.set(input.subarray(next, next + copy), put);
            have -= copy;
            next += copy;
            left -= copy;
            put += copy;
            state.length -= copy;
            break;
          }
          state.mode = TYPE;
          break;
        case TABLE:
          while (bits < 14) {
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          state.nlen = (hold & 31) + 257;
          hold >>>= 5;
          bits -= 5;
          state.ndist = (hold & 31) + 1;
          hold >>>= 5;
          bits -= 5;
          state.ncode = (hold & 15) + 4;
          hold >>>= 4;
          bits -= 4;
          if (state.nlen > 286 || state.ndist > 30) {
            strm.msg = "too many length or distance symbols";
            state.mode = BAD2;
            break;
          }
          state.have = 0;
          state.mode = LENLENS;
        /* falls through */
        case LENLENS:
          while (state.have < state.ncode) {
            while (bits < 3) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.lens[order[state.have++]] = hold & 7;
            hold >>>= 3;
            bits -= 3;
          }
          while (state.have < 19) {
            state.lens[order[state.have++]] = 0;
          }
          state.lencode = state.lendyn;
          state.lenbits = 7;
          opts = { bits: state.lenbits };
          ret = inftrees(CODES, state.lens, 0, 19, state.lencode, 0, state.work, opts);
          state.lenbits = opts.bits;
          if (ret) {
            strm.msg = "invalid code lengths set";
            state.mode = BAD2;
            break;
          }
          state.have = 0;
          state.mode = CODELENS;
        /* falls through */
        case CODELENS:
          while (state.have < state.nlen + state.ndist) {
            for (; ; ) {
              here = state.lencode[hold & (1 << state.lenbits) - 1];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (here_val < 16) {
              hold >>>= here_bits;
              bits -= here_bits;
              state.lens[state.have++] = here_val;
            } else {
              if (here_val === 16) {
                n = here_bits + 2;
                while (bits < n) {
                  if (have === 0) {
                    break inf_leave;
                  }
                  have--;
                  hold += input[next++] << bits;
                  bits += 8;
                }
                hold >>>= here_bits;
                bits -= here_bits;
                if (state.have === 0) {
                  strm.msg = "invalid bit length repeat";
                  state.mode = BAD2;
                  break;
                }
                len = state.lens[state.have - 1];
                copy = 3 + (hold & 3);
                hold >>>= 2;
                bits -= 2;
              } else if (here_val === 17) {
                n = here_bits + 3;
                while (bits < n) {
                  if (have === 0) {
                    break inf_leave;
                  }
                  have--;
                  hold += input[next++] << bits;
                  bits += 8;
                }
                hold >>>= here_bits;
                bits -= here_bits;
                len = 0;
                copy = 3 + (hold & 7);
                hold >>>= 3;
                bits -= 3;
              } else {
                n = here_bits + 7;
                while (bits < n) {
                  if (have === 0) {
                    break inf_leave;
                  }
                  have--;
                  hold += input[next++] << bits;
                  bits += 8;
                }
                hold >>>= here_bits;
                bits -= here_bits;
                len = 0;
                copy = 11 + (hold & 127);
                hold >>>= 7;
                bits -= 7;
              }
              if (state.have + copy > state.nlen + state.ndist) {
                strm.msg = "invalid bit length repeat";
                state.mode = BAD2;
                break;
              }
              while (copy--) {
                state.lens[state.have++] = len;
              }
            }
          }
          if (state.mode === BAD2) {
            break;
          }
          if (state.lens[256] === 0) {
            strm.msg = "invalid code -- missing end-of-block";
            state.mode = BAD2;
            break;
          }
          state.lenbits = 9;
          opts = { bits: state.lenbits };
          ret = inftrees(LENS, state.lens, 0, state.nlen, state.lencode, 0, state.work, opts);
          state.lenbits = opts.bits;
          if (ret) {
            strm.msg = "invalid literal/lengths set";
            state.mode = BAD2;
            break;
          }
          state.distbits = 6;
          state.distcode = state.distdyn;
          opts = { bits: state.distbits };
          ret = inftrees(DISTS, state.lens, state.nlen, state.ndist, state.distcode, 0, state.work, opts);
          state.distbits = opts.bits;
          if (ret) {
            strm.msg = "invalid distances set";
            state.mode = BAD2;
            break;
          }
          state.mode = LEN_;
          if (flush === Z_TREES) {
            break inf_leave;
          }
        /* falls through */
        case LEN_:
          state.mode = LEN;
        /* falls through */
        case LEN:
          if (have >= 6 && left >= 258) {
            strm.next_out = put;
            strm.avail_out = left;
            strm.next_in = next;
            strm.avail_in = have;
            state.hold = hold;
            state.bits = bits;
            inffast(strm, _out);
            put = strm.next_out;
            output = strm.output;
            left = strm.avail_out;
            next = strm.next_in;
            input = strm.input;
            have = strm.avail_in;
            hold = state.hold;
            bits = state.bits;
            if (state.mode === TYPE) {
              state.back = -1;
            }
            break;
          }
          state.back = 0;
          for (; ; ) {
            here = state.lencode[hold & (1 << state.lenbits) - 1];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (here_bits <= bits) {
              break;
            }
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if (here_op && (here_op & 240) === 0) {
            last_bits = here_bits;
            last_op = here_op;
            last_val = here_val;
            for (; ; ) {
              here = state.lencode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (last_bits + here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            hold >>>= last_bits;
            bits -= last_bits;
            state.back += last_bits;
          }
          hold >>>= here_bits;
          bits -= here_bits;
          state.back += here_bits;
          state.length = here_val;
          if (here_op === 0) {
            state.mode = LIT;
            break;
          }
          if (here_op & 32) {
            state.back = -1;
            state.mode = TYPE;
            break;
          }
          if (here_op & 64) {
            strm.msg = "invalid literal/length code";
            state.mode = BAD2;
            break;
          }
          state.extra = here_op & 15;
          state.mode = LENEXT;
        /* falls through */
        case LENEXT:
          if (state.extra) {
            n = state.extra;
            while (bits < n) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.length += hold & (1 << state.extra) - 1;
            hold >>>= state.extra;
            bits -= state.extra;
            state.back += state.extra;
          }
          state.was = state.length;
          state.mode = DIST;
        /* falls through */
        case DIST:
          for (; ; ) {
            here = state.distcode[hold & (1 << state.distbits) - 1];
            here_bits = here >>> 24;
            here_op = here >>> 16 & 255;
            here_val = here & 65535;
            if (here_bits <= bits) {
              break;
            }
            if (have === 0) {
              break inf_leave;
            }
            have--;
            hold += input[next++] << bits;
            bits += 8;
          }
          if ((here_op & 240) === 0) {
            last_bits = here_bits;
            last_op = here_op;
            last_val = here_val;
            for (; ; ) {
              here = state.distcode[last_val + ((hold & (1 << last_bits + last_op) - 1) >> last_bits)];
              here_bits = here >>> 24;
              here_op = here >>> 16 & 255;
              here_val = here & 65535;
              if (last_bits + here_bits <= bits) {
                break;
              }
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            hold >>>= last_bits;
            bits -= last_bits;
            state.back += last_bits;
          }
          hold >>>= here_bits;
          bits -= here_bits;
          state.back += here_bits;
          if (here_op & 64) {
            strm.msg = "invalid distance code";
            state.mode = BAD2;
            break;
          }
          state.offset = here_val;
          state.extra = here_op & 15;
          state.mode = DISTEXT;
        /* falls through */
        case DISTEXT:
          if (state.extra) {
            n = state.extra;
            while (bits < n) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            state.offset += hold & (1 << state.extra) - 1;
            hold >>>= state.extra;
            bits -= state.extra;
            state.back += state.extra;
          }
          if (state.offset > state.dmax) {
            strm.msg = "invalid distance too far back";
            state.mode = BAD2;
            break;
          }
          state.mode = MATCH;
        /* falls through */
        case MATCH:
          if (left === 0) {
            break inf_leave;
          }
          copy = _out - left;
          if (state.offset > copy) {
            copy = state.offset - copy;
            if (copy > state.whave) {
              if (state.sane) {
                strm.msg = "invalid distance too far back";
                state.mode = BAD2;
                break;
              }
            }
            if (copy > state.wnext) {
              copy -= state.wnext;
              from = state.wsize - copy;
            } else {
              from = state.wnext - copy;
            }
            if (copy > state.length) {
              copy = state.length;
            }
            from_source = state.window;
          } else {
            from_source = output;
            from = put - state.offset;
            copy = state.length;
          }
          if (copy > left) {
            copy = left;
          }
          left -= copy;
          state.length -= copy;
          do {
            output[put++] = from_source[from++];
          } while (--copy);
          if (state.length === 0) {
            state.mode = LEN;
          }
          break;
        case LIT:
          if (left === 0) {
            break inf_leave;
          }
          output[put++] = state.length;
          left--;
          state.mode = LEN;
          break;
        case CHECK:
          if (state.wrap) {
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold |= input[next++] << bits;
              bits += 8;
            }
            _out -= left;
            strm.total_out += _out;
            state.total += _out;
            if (state.wrap & 4 && _out) {
              strm.adler = state.check = /*UPDATE_CHECK(state.check, put - _out, _out);*/
              state.flags ? crc32_1(state.check, output, _out, put - _out) : adler32_1(state.check, output, _out, put - _out);
            }
            _out = left;
            if (state.wrap & 4 && (state.flags ? hold : zswap32(hold)) !== state.check) {
              strm.msg = "incorrect data check";
              state.mode = BAD2;
              break;
            }
            hold = 0;
            bits = 0;
          }
          state.mode = LENGTH;
        /* falls through */
        case LENGTH:
          if (state.wrap && state.flags) {
            while (bits < 32) {
              if (have === 0) {
                break inf_leave;
              }
              have--;
              hold += input[next++] << bits;
              bits += 8;
            }
            if (state.wrap & 4 && hold !== (state.total & 4294967295)) {
              strm.msg = "incorrect length check";
              state.mode = BAD2;
              break;
            }
            hold = 0;
            bits = 0;
          }
          state.mode = DONE;
        /* falls through */
        case DONE:
          ret = Z_STREAM_END$1;
          break inf_leave;
        case BAD2:
          ret = Z_DATA_ERROR$1;
          break inf_leave;
        case MEM:
          return Z_MEM_ERROR$1;
        case SYNC:
        /* falls through */
        default:
          return Z_STREAM_ERROR$1;
      }
    }
  strm.next_out = put;
  strm.avail_out = left;
  strm.next_in = next;
  strm.avail_in = have;
  state.hold = hold;
  state.bits = bits;
  if (state.wsize || _out !== strm.avail_out && state.mode < BAD2 && (state.mode < CHECK || flush !== Z_FINISH$1)) {
    if (updatewindow(strm, strm.output, strm.next_out, _out - strm.avail_out)) ;
  }
  _in -= strm.avail_in;
  _out -= strm.avail_out;
  strm.total_in += _in;
  strm.total_out += _out;
  state.total += _out;
  if (state.wrap & 4 && _out) {
    strm.adler = state.check = /*UPDATE_CHECK(state.check, strm.next_out - _out, _out);*/
    state.flags ? crc32_1(state.check, output, _out, strm.next_out - _out) : adler32_1(state.check, output, _out, strm.next_out - _out);
  }
  strm.data_type = state.bits + (state.last ? 64 : 0) + (state.mode === TYPE ? 128 : 0) + (state.mode === LEN_ || state.mode === COPY_ ? 256 : 0);
  if ((_in === 0 && _out === 0 || flush === Z_FINISH$1) && ret === Z_OK$1) {
    ret = Z_BUF_ERROR;
  }
  return ret;
};
var inflateEnd = (strm) => {
  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }
  let state = strm.state;
  if (state.window) {
    state.window = null;
  }
  strm.state = null;
  return Z_OK$1;
};
var inflateGetHeader = (strm, head) => {
  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }
  const state = strm.state;
  if ((state.wrap & 2) === 0) {
    return Z_STREAM_ERROR$1;
  }
  state.head = head;
  head.done = false;
  return Z_OK$1;
};
var inflateSetDictionary = (strm, dictionary) => {
  const dictLength = dictionary.length;
  let state;
  let dictid;
  let ret;
  if (inflateStateCheck(strm)) {
    return Z_STREAM_ERROR$1;
  }
  state = strm.state;
  if (state.wrap !== 0 && state.mode !== DICT) {
    return Z_STREAM_ERROR$1;
  }
  if (state.mode === DICT) {
    dictid = 1;
    dictid = adler32_1(dictid, dictionary, dictLength, 0);
    if (dictid !== state.check) {
      return Z_DATA_ERROR$1;
    }
  }
  ret = updatewindow(strm, dictionary, dictLength, dictLength);
  if (ret) {
    state.mode = MEM;
    return Z_MEM_ERROR$1;
  }
  state.havedict = 1;
  return Z_OK$1;
};
var inflateReset_1 = inflateReset;
var inflateReset2_1 = inflateReset2;
var inflateResetKeep_1 = inflateResetKeep;
var inflateInit_1 = inflateInit;
var inflateInit2_1 = inflateInit2;
var inflate_2$1 = inflate$2;
var inflateEnd_1 = inflateEnd;
var inflateGetHeader_1 = inflateGetHeader;
var inflateSetDictionary_1 = inflateSetDictionary;
var inflateInfo = "pako inflate (from Nodeca project)";
var inflate_1$2 = {
  inflateReset: inflateReset_1,
  inflateReset2: inflateReset2_1,
  inflateResetKeep: inflateResetKeep_1,
  inflateInit: inflateInit_1,
  inflateInit2: inflateInit2_1,
  inflate: inflate_2$1,
  inflateEnd: inflateEnd_1,
  inflateGetHeader: inflateGetHeader_1,
  inflateSetDictionary: inflateSetDictionary_1,
  inflateInfo
};
function GZheader() {
  this.text = 0;
  this.time = 0;
  this.xflags = 0;
  this.os = 0;
  this.extra = null;
  this.extra_len = 0;
  this.name = "";
  this.comment = "";
  this.hcrc = 0;
  this.done = false;
}
var gzheader = GZheader;
var toString = Object.prototype.toString;
var {
  Z_NO_FLUSH,
  Z_FINISH,
  Z_OK,
  Z_STREAM_END,
  Z_NEED_DICT,
  Z_STREAM_ERROR,
  Z_DATA_ERROR,
  Z_MEM_ERROR
} = constants$2;
function Inflate$1(options) {
  this.options = common.assign({
    chunkSize: 1024 * 64,
    windowBits: 15,
    to: ""
  }, options || {});
  const opt = this.options;
  if (opt.raw && opt.windowBits >= 0 && opt.windowBits < 16) {
    opt.windowBits = -opt.windowBits;
    if (opt.windowBits === 0) {
      opt.windowBits = -15;
    }
  }
  if (opt.windowBits >= 0 && opt.windowBits < 16 && !(options && options.windowBits)) {
    opt.windowBits += 32;
  }
  if (opt.windowBits > 15 && opt.windowBits < 48) {
    if ((opt.windowBits & 15) === 0) {
      opt.windowBits |= 15;
    }
  }
  this.err = 0;
  this.msg = "";
  this.ended = false;
  this.chunks = [];
  this.strm = new zstream();
  this.strm.avail_out = 0;
  let status = inflate_1$2.inflateInit2(
    this.strm,
    opt.windowBits
  );
  if (status !== Z_OK) {
    throw new Error(messages[status]);
  }
  this.header = new gzheader();
  inflate_1$2.inflateGetHeader(this.strm, this.header);
  if (opt.dictionary) {
    if (typeof opt.dictionary === "string") {
      opt.dictionary = strings.string2buf(opt.dictionary);
    } else if (toString.call(opt.dictionary) === "[object ArrayBuffer]") {
      opt.dictionary = new Uint8Array(opt.dictionary);
    }
    if (opt.raw) {
      status = inflate_1$2.inflateSetDictionary(this.strm, opt.dictionary);
      if (status !== Z_OK) {
        throw new Error(messages[status]);
      }
    }
  }
}
Inflate$1.prototype.push = function(data, flush_mode) {
  const strm = this.strm;
  const chunkSize = this.options.chunkSize;
  const dictionary = this.options.dictionary;
  let status, _flush_mode, last_avail_out;
  if (this.ended) return false;
  if (flush_mode === ~~flush_mode) _flush_mode = flush_mode;
  else _flush_mode = flush_mode === true ? Z_FINISH : Z_NO_FLUSH;
  if (toString.call(data) === "[object ArrayBuffer]") {
    strm.input = new Uint8Array(data);
  } else {
    strm.input = data;
  }
  strm.next_in = 0;
  strm.avail_in = strm.input.length;
  for (; ; ) {
    if (strm.avail_out === 0) {
      strm.output = new Uint8Array(chunkSize);
      strm.next_out = 0;
      strm.avail_out = chunkSize;
    }
    status = inflate_1$2.inflate(strm, _flush_mode);
    if (status === Z_NEED_DICT && dictionary) {
      status = inflate_1$2.inflateSetDictionary(strm, dictionary);
      if (status === Z_OK) {
        status = inflate_1$2.inflate(strm, _flush_mode);
      } else if (status === Z_DATA_ERROR) {
        status = Z_NEED_DICT;
      }
    }
    while (strm.avail_in > 0 && status === Z_STREAM_END && strm.state.wrap > 0 && data[strm.next_in] !== 0) {
      inflate_1$2.inflateReset(strm);
      status = inflate_1$2.inflate(strm, _flush_mode);
    }
    switch (status) {
      case Z_STREAM_ERROR:
      case Z_DATA_ERROR:
      case Z_NEED_DICT:
      case Z_MEM_ERROR:
        this.onEnd(status);
        this.ended = true;
        return false;
    }
    last_avail_out = strm.avail_out;
    if (strm.next_out) {
      if (strm.avail_out === 0 || status === Z_STREAM_END) {
        if (this.options.to === "string") {
          let next_out_utf8 = strings.utf8border(strm.output, strm.next_out);
          let tail = strm.next_out - next_out_utf8;
          let utf8str = strings.buf2string(strm.output, next_out_utf8);
          strm.next_out = tail;
          strm.avail_out = chunkSize - tail;
          if (tail) strm.output.set(strm.output.subarray(next_out_utf8, next_out_utf8 + tail), 0);
          this.onData(utf8str);
        } else {
          this.onData(strm.output.length === strm.next_out ? strm.output : strm.output.subarray(0, strm.next_out));
        }
      }
    }
    if (status === Z_OK && last_avail_out === 0) continue;
    if (status === Z_STREAM_END) {
      status = inflate_1$2.inflateEnd(this.strm);
      this.onEnd(status);
      this.ended = true;
      return true;
    }
    if (strm.avail_in === 0) break;
  }
  return true;
};
Inflate$1.prototype.onData = function(chunk) {
  this.chunks.push(chunk);
};
Inflate$1.prototype.onEnd = function(status) {
  if (status === Z_OK) {
    if (this.options.to === "string") {
      this.result = this.chunks.join("");
    } else {
      this.result = common.flattenChunks(this.chunks);
    }
  }
  this.chunks = [];
  this.err = status;
  this.msg = this.strm.msg;
};
function inflate$1(input, options) {
  const inflator = new Inflate$1(options);
  inflator.push(input);
  if (inflator.err) throw inflator.msg || messages[inflator.err];
  return inflator.result;
}
function inflateRaw$1(input, options) {
  options = options || {};
  options.raw = true;
  return inflate$1(input, options);
}
var Inflate_1$1 = Inflate$1;
var inflate_2 = inflate$1;
var inflateRaw_1$1 = inflateRaw$1;
var ungzip$1 = inflate$1;
var constants = constants$2;
var inflate_1$1 = {
  Inflate: Inflate_1$1,
  inflate: inflate_2,
  inflateRaw: inflateRaw_1$1,
  ungzip: ungzip$1,
  constants
};
var { Deflate, deflate, deflateRaw, gzip } = deflate_1$1;
var { Inflate, inflate, inflateRaw, ungzip } = inflate_1$1;
var Deflate_1 = Deflate;
var deflate_1 = deflate;
var deflateRaw_1 = deflateRaw;
var gzip_1 = gzip;
var Inflate_1 = Inflate;
var inflate_1 = inflate;
var inflateRaw_1 = inflateRaw;
var ungzip_1 = ungzip;
var constants_1 = constants$2;
var pako = {
  Deflate: Deflate_1,
  deflate: deflate_1,
  deflateRaw: deflateRaw_1,
  gzip: gzip_1,
  Inflate: Inflate_1,
  inflate: inflate_1,
  inflateRaw: inflateRaw_1,
  ungzip: ungzip_1,
  constants: constants_1
};

// engine/save-writer.mjs
var HEADER = 4096;
var MAGIC = "METR";
var enc = new TextEncoder();
function putString(buf, off, s, max) {
  const b = enc.encode(s), n = Math.min(b.length, max - 1);
  for (let i = 0; i < n; i++) buf[off + i] = b[i];
  buf[off + n] = 0;
}
function stringifyInPieces(value, emit) {
  let out = "";
  const flush = () => {
    if (out.length) {
      emit(out);
      out = "";
    }
  };
  const put = (s) => {
    out += s;
    if (out.length > 1 << 20) flush();
  };
  const isBoxed = (v) => v instanceof Number || v instanceof String || v instanceof Boolean || typeof BigInt !== "undefined" && v instanceof Object && Object.prototype.toString.call(v) === "[object BigInt]";
  const resolve = (key, v) => {
    if (v !== null && (typeof v === "object" || typeof v === "bigint") && typeof v.toJSON === "function") v = v.toJSON(key);
    return v;
  };
  const skip = (v) => v === void 0 || typeof v === "function" || typeof v === "symbol";
  const emitValue = (v) => {
    if (v === null || typeof v !== "object" || isBoxed(v)) {
      put(JSON.stringify(v));
      return;
    }
    if (Array.isArray(v)) {
      put("[");
      for (let i = 0; i < v.length; i++) {
        if (i) put(",");
        const y = resolve(String(i), v[i]);
        if (skip(y)) put("null");
        else emitValue(y);
      }
      put("]");
      return;
    }
    put("{");
    let first = true;
    for (const k of Object.keys(v)) {
      const y = resolve(k, v[k]);
      if (skip(y)) continue;
      put((first ? "" : ",") + JSON.stringify(k) + ":");
      first = false;
      emitValue(y);
    }
    put("}");
  };
  const write = (key, v) => {
    const y = resolve(key, v);
    if (!skip(y)) emitValue(y);
  };
  write("", value);
  flush();
}
async function writeMetroSave(t, outPath, statsOf) {
  const n = statsOf(t.data);
  let e;
  if (t._bundle && t._isBundle && t._bundle.mainSave) {
    e = t._bundle;
    e.mainSave.data = t.data;
    e.mainSave.metadata && typeof e.mainSave.metadata == "object" ? Object.assign(e.mainSave.metadata, n) : e.mainSave.stats = n;
    const M = t.data?.timeConfig;
    M && typeof M == "object" && typeof t.data.elapsedSeconds == "number" && (M.elapsedSeconds = t.data.elapsedSeconds);
    e.mainSave.name = t.name;
    e.mainSave.timestamp = t.timestamp;
    e.mainSave.cityCode = t.cityCode;
    t.gameSessionId && (e.mainSave.gameSessionId = t.gameSessionId);
  } else if (t._bundle) {
    e = t._bundle;
    e.data ? e.data = t.data : e = t.data;
  } else {
    e = { mainSave: { id: t.gameSessionId, name: t.name, timestamp: t.timestamp, cityCode: t.cityCode, gameSessionId: t.gameSessionId, stats: n, data: t.data }, autosaves: [] };
  }
  const autosaveIndex = enc.encode(JSON.stringify(t._autosaveIndex || []));
  const thumb = t._thumbnail && t._thumbnail.length > 0 ? t._thumbnail : new Uint8Array(0);
  const tmp = outPath + ".writing";
  const fd = fs2.openSync(tmp, "w");
  try {
    fs2.writeSync(fd, new Uint8Array(HEADER), 0, HEADER, 0);
    let pos = HEADER;
    const w = (b) => {
      let o = 0;
      while (o < b.length) {
        const k2 = fs2.writeSync(fd, b, o, b.length - o, pos);
        o += k2;
        pos += k2;
      }
    };
    w(autosaveIndex);
    if (thumb.length) w(thumb);
    let gzLen = 0, crc = 0;
    const d = new pako.Deflate({ gzip: true });
    d.onData = (chunk) => {
      gzLen += chunk.length;
      crc = zlib.crc32(chunk, crc);
      w(chunk);
    };
    stringifyInPieces(e, (s) => {
      if (!d.push(enc.encode(s), false)) throw new Error("Compressing the save failed: " + d.msg);
    });
    if (!d.push(new Uint8Array(0), true)) throw new Error("Compressing the save failed: " + d.msg);
    const f = t._headerBuffer ? new Uint8Array(t._headerBuffer) : new Uint8Array(HEADER);
    const fresh = !t._headerBuffer;
    const v = new DataView(f.buffer, f.byteOffset, f.byteLength);
    const r = autosaveIndex.length, c = HEADER + r, k = thumb.length, u = c + k;
    f.set(enc.encode(MAGIC), 0);
    v.setUint32(8, HEADER, true);
    v.setUint32(12, r, true);
    v.setUint32(16, c, true);
    v.setUint32(20, k, true);
    v.setUint32(24, u, true);
    v.setUint32(28, gzLen, true);
    const m = t.timestamp;
    v.setUint32(32, m & 4294967295, true);
    v.setInt32(36, Math.floor(m / 4294967296), true);
    putString(f, 40, t.name, 256);
    putString(f, 296, t.cityCode, 32);
    putString(f, 328, t.gameSessionId, 64);
    putString(f, 392, JSON.stringify(n), 512);
    v.setUint32(904, (t._autosaveIndex || []).length, true);
    fresh && v.setUint32(908, 10, true);
    v.setUint32(912, crc >>> 0, true);
    fs2.writeSync(fd, f, 0, HEADER, 0);
  } catch (err2) {
    fs2.closeSync(fd);
    try {
      fs2.unlinkSync(tmp);
    } catch {
    }
    throw err2;
  }
  fs2.closeSync(fd);
  fs2.renameSync(tmp, outPath);
  return { path: outPath, size: fs2.statSync(outPath).size };
}

// engine/src/metro-loader.ts
var HEADER_SIZE = 4096;
var MAGIC2 = "METR";
function readString(view, offset, maxLength) {
  const bytes = [];
  for (let i = 0; i < maxLength; i++) {
    const byte = view.getUint8(offset + i);
    if (byte === 0) break;
    bytes.push(byte);
  }
  return new TextDecoder().decode(new Uint8Array(bytes)).trim();
}
function parseHeader(buffer) {
  const view = new DataView(buffer);
  const magic = readString(view, 0, 4);
  const autosaveIndexOffset = view.getUint32(8, true);
  const autosaveIndexSize = view.getUint32(12, true);
  const thumbnailOffset = view.getUint32(16, true);
  const thumbnailSize = view.getUint32(20, true);
  const gameDataOffset = view.getUint32(24, true);
  const gameDataSize = view.getUint32(28, true);
  const timestampLow = view.getUint32(32, true);
  const timestampHigh = view.getInt32(36, true);
  const timestamp = timestampLow + timestampHigh * 4294967296;
  const name = readString(view, 40, 256);
  const cityCode = readString(view, 296, 32);
  const gameSessionId = readString(view, 328, 64);
  const statsJson = readString(view, 392, 512);
  let stats = { stations: 0, routes: 0, trains: 0, money: 0, elapsedSeconds: 0 };
  try {
    stats = { elapsedSeconds: 0, ...JSON.parse(statsJson) };
  } catch {
    console.warn("Failed to parse stats from header");
  }
  return {
    magic,
    autosaveIndexOffset,
    autosaveIndexSize,
    thumbnailOffset,
    thumbnailSize,
    gameDataOffset,
    gameDataSize,
    timestamp,
    name,
    cityCode,
    gameSessionId,
    stats
  };
}
function saveStats(d) {
  return computeStats(d);
}
function computeStats(data) {
  const stations = Array.isArray(data?.stations) ? data.stations.length : 0;
  const routes = Array.isArray(data?.routes) ? data.routes.length : 0;
  const trains = Array.isArray(data?.trains) ? data.trains.length : 0;
  const money = typeof data?.money === "number" ? data.money : 0;
  const elapsedSeconds = typeof data?.elapsedSeconds === "number" ? data.elapsedSeconds : 0;
  return { stations, routes, trains, money, elapsedSeconds };
}
function parseMetroBuffer(buffer) {
  const uint8 = new Uint8Array(buffer);
  const magic = new TextDecoder().decode(uint8.slice(0, 4));
  if (magic !== MAGIC2) {
    throw new Error(`Invalid .metro file: magic bytes "${magic}" != "${MAGIC2}"`);
  }
  const header = parseHeader(buffer.slice(0, HEADER_SIZE));
  let autosaveIndex = [];
  if (header.autosaveIndexSize > 0) {
    const indexBytes = uint8.slice(
      header.autosaveIndexOffset,
      header.autosaveIndexOffset + header.autosaveIndexSize
    );
    try {
      autosaveIndex = JSON.parse(new TextDecoder().decode(indexBytes));
    } catch {
      console.warn("Failed to parse autosave index");
    }
  }
  let thumbnail = new Uint8Array(0);
  if (header.thumbnailSize > 0) {
    thumbnail = uint8.slice(header.thumbnailOffset, header.thumbnailOffset + header.thumbnailSize);
  }
  const compressedData = uint8.slice(
    header.gameDataOffset,
    header.gameDataOffset + header.gameDataSize
  );
  const decompressed = pako.inflate(compressedData);
  const bundle = JSON.parse(new TextDecoder().decode(decompressed));
  const isBundle = !!bundle.mainSave;
  const mainSave = isBundle ? bundle.mainSave : bundle;
  const data = mainSave.data || mainSave;
  return {
    name: header.name,
    cityCode: header.cityCode,
    timestamp: header.timestamp,
    gameSessionId: header.gameSessionId,
    stats: header.stats,
    data,
    _bundle: bundle,
    _isBundle: isBundle,
    _headerBuffer: uint8.slice(0, HEADER_SIZE),
    _autosaveIndex: autosaveIndex,
    _thumbnail: thumbnail
  };
}

// engine/src/simplify.js
var na = 63710088e-1;
var ce = Math.PI / 180;
function Gs(t, n) {
  const e = (n[1] - t[1]) * ce, a = (n[0] - t[0]) * ce, i = Math.sin(e / 2) ** 2 + Math.cos(t[1] * ce) * Math.cos(n[1] * ce) * Math.sin(a / 2) ** 2;
  return 2 * na * Math.asin(Math.min(1, Math.sqrt(i)));
}
function aa(t) {
  let n = 0;
  for (let e = 1; e < t.length; e++) n += Gs(t[e - 1], t[e]);
  return n;
}
var Qt = (t) => t[0].toFixed(6) + "," + t[1].toFixed(6);
var mn = (t, n) => Qt(t) === Qt(n);
function No(t, n) {
  if (t.length < 3 || !(n > 0)) return { coords: t, maxShift: 0 };
  const e = t[0][1] * ce, a = na * ce * Math.cos(e), i = na * ce, o = t.map((p) => [p[0] * a, p[1] * i]), l = (p, f, h) => {
    const w = h[0] - f[0], m = h[1] - f[1], x = w * w + m * m;
    let T = x > 0 ? ((p[0] - f[0]) * w + (p[1] - f[1]) * m) / x : 0;
    return T = Math.max(0, Math.min(1, T)), Math.hypot(p[0] - (f[0] + T * w), p[1] - (f[1] + T * m));
  }, s = new Uint8Array(o.length);
  s[0] = s[o.length - 1] = 1;
  const _ = [[0, o.length - 1]];
  for (; _.length; ) {
    const [p, f] = _.pop();
    let h = -1, w = -1;
    for (let m = p + 1; m < f; m++) {
      const x = l(o[m], o[p], o[f]);
      x > h && (h = x, w = m);
    }
    w >= 0 && h > n && (s[w] = 1, _.push([p, w], [w, f]));
  }
  const r = [];
  for (let p = 0; p < o.length; p++) s[p] && r.push(t[p]);
  let c = 0, k = 0;
  const u = [];
  for (let p = 0; p < o.length; p++) s[p] && u.push(p);
  for (let p = 0; p < o.length; p++) {
    for (; k < u.length - 1 && u[k + 1] < p; ) k++;
    s[p] || (c = Math.max(c, l(o[p], o[u[k]], o[u[k + 1]])));
  }
  return { coords: r, maxShift: c };
}
function Ps(t) {
  return {
    ok: false,
    tracksBefore: t.tracks?.length ?? 0,
    tracksAfter: t.tracks?.length ?? 0,
    groupsBefore: t.trackGroups?.length ?? 0,
    groupsAfter: t.trackGroups?.length ?? 0,
    pointsBefore: 0,
    pointsAfter: 0,
    tracksSimplified: 0,
    groupsCombined: 0,
    chains: 0,
    maxPointShift: 0,
    skipped: {},
    messages: []
  };
}
function Bs(t, n = {}) {
  const e = n.tolerance ?? 0.5, a = n.simplifyPoints ?? true, i = n.combinePieces ?? true, o = n.maxLength ?? 995, l = t.data, s = Ps(l);
  if (!Array.isArray(l.tracks) || !Array.isArray(l.trackGroups))
    return s.error = "This save has no track data.", s;
  if (l.trackEditSession)
    return s.error = 'This save is in the middle of a track edit (the "Track edit mode" popup). Resume service, undo the changes or clear the popup first.', s;
  const _ = (v) => {
    s.skipped[v] = (s.skipped[v] ?? 0) + 1;
  }, r = l.tracks, c = l.trackGroups, k = new Map(r.map((v) => [v.id, v])), u = /* @__PURE__ */ new Map();
  for (const v of c) for (const U of v.trackIds ?? []) u.set(U, v);
  s.pointsBefore = r.reduce((v, U) => v + (U.coords?.length ?? 0), 0);
  const p = n.only, f = (v) => !!v && (!p || p.has(v.id)) && v.type == null && !String(v.id).includes("@@") && v.buildType === "constructed" && Array.isArray(v.coords) && v.coords.length >= 2, h = (v) => v.type == null && Array.isArray(v.trackIds) && v.trackIds.length > 0 && Array.isArray(v.centerLine) && v.centerLine.length >= 2 && Array.isArray(v.lanes) && v.lanes.length === v.trackIds.length && v.trackIds.every((U) => f(k.get(U))), w = /* @__PURE__ */ new Set();
  for (const v of l.stations ?? [])
    for (const U of v.trackIds ?? []) w.add(String(U).split("@@")[0]);
  for (const v of l.stNodes ?? [])
    for (const U of v.trackIds ?? []) w.add(String(U).split("@@")[0]);
  const m = /* @__PURE__ */ new Map();
  if (a) {
    for (const v of r) {
      if (!f(v) || w.has(v.id)) continue;
      const U = v.coords.length, { coords: Y, maxShift: et } = No(v.coords, e);
      if (Y.length === U) continue;
      const J = Number(v.length) || aa(v.coords), S = aa(Y);
      v.coords = Y, v.length = S, s.maxPointShift = Math.max(s.maxPointShift, et), s.tracksSimplified++, m.set(v.id, {
        id: v.id,
        offset: 0,
        scale: J > 0 ? S / J : 1,
        len: S
      });
    }
    for (const v of c) {
      if (!h(v)) continue;
      const { coords: U } = No(v.centerLine, e);
      v.centerLine = U;
    }
  }
  const x = (v, U) => {
    const Y = v.trackIds.map((et, J) => ({ trackId: et, dir: v.lanes[J] }));
    return U ? {
      g: v,
      reversed: U,
      cl: [...v.centerLine].reverse(),
      lanes: Y.reverse().map((et) => ({
        trackId: et.trackId,
        dir: et.dir === "forward" ? "backward" : et.dir === "backward" ? "forward" : et.dir
      }))
    } : { g: v, reversed: U, cl: v.centerLine, lanes: Y };
  }, T = [];
  if (i) {
    const v = /* @__PURE__ */ new Map();
    for (const z of r)
      if (!(!Array.isArray(z.coords) || z.coords.length < 2))
        for (const C of [z.coords[0], z.coords[z.coords.length - 1]])
          v.set(Qt(C), (v.get(Qt(C)) ?? 0) + 1);
    const U = /* @__PURE__ */ new Map(), Y = c.filter((z) => h(z) && !z.trackIds.some((C) => w.has(C)));
    for (const z of c)
      if (!(!Array.isArray(z.centerLine) || z.centerLine.length < 2))
        for (const C of [true, false]) {
          const L = Qt(
            C ? z.centerLine[0] : z.centerLine[z.centerLine.length - 1]
          ), A = U.get(L) ?? [];
          A.push({ g: z, atStart: C }), U.set(L, A);
        }
    const et = /* @__PURE__ */ new Map();
    for (const z of l.signals ?? [])
      for (const C of z.signalTracks ?? [])
        if (C.areaCovered === "all") {
          const L = et.get(C.trackId) ?? /* @__PURE__ */ new Set();
          L.add(z.id), et.set(C.trackId, L);
        }
    const J = (z, C) => {
      const L = z ?? /* @__PURE__ */ new Set(), A = C ?? /* @__PURE__ */ new Set();
      if (L.size !== A.size) return false;
      for (const Z of L) if (!A.has(Z)) return false;
      return true;
    }, S = (z) => (Number(z.endElevation) - Number(z.startElevation)) / Math.max(Number(z.length) || 1, 1e-9), O = (z) => [
      z.trackType,
      z.cantEnabled,
      z.reversable,
      z.interactable,
      z.displayType
    ].map(String).join("|"), g = (z, C) => {
      if (z.g.trackType !== C.g.trackType) return "different track type";
      if (z.g.trackLanesType !== C.g.trackLanesType || z.lanes.length !== C.lanes.length)
        return "different lane layout";
      for (let L = 0; L < z.lanes.length; L++) {
        const A = k.get(z.lanes[L].trackId), Z = k.get(C.lanes[L].trackId);
        if (z.lanes[L].dir !== C.lanes[L].dir)
          return "different lane layout";
        if (O(A) !== O(Z)) return "different track settings";
        if (!A.curveGeometry || !Z.curveGeometry) return "no curve data";
        const V = A.coords[A.coords.length - 1], nt = A.coords[0], mt = Z.coords[0], Tt = Z.coords[Z.coords.length - 1];
        let zt = V, G = 0, j = 0;
        if (mn(V, mt))
          zt = V, G = A.endElevation, j = Z.startElevation;
        else if (mn(Tt, nt))
          zt = nt, G = A.startElevation, j = Z.endElevation;
        else return "lanes do not line up";
        if ((v.get(Qt(zt)) ?? 0) !== 2)
          return "junction or other track at the join";
        if (Math.abs(Number(G) - Number(j)) > 1e-3)
          return "height step at the join";
        if (Math.abs(S(A) - S(Z)) > 1e-4)
          return "slope changes at the join";
        if (!J(et.get(A.id), et.get(Z.id))) return "signal block boundary";
      }
      return null;
    }, y = /* @__PURE__ */ new Set(), I = new Set(Y), R = (z) => {
      const C = z.cl[z.cl.length - 1], L = U.get(Qt(C)) ?? [];
      if (L.length !== 2)
        return L.length > 2 && _("junction or other track at the join"), null;
      const A = L.find((nt) => nt.g !== z.g);
      if (!A || !I.has(A.g) || y.has(A.g)) return null;
      const Z = x(A.g, !A.atStart), V = g(z, Z);
      return V ? (_(V), null) : Z;
    }, $ = (z) => {
      const C = x(z, true), L = C.cl[C.cl.length - 1], A = U.get(Qt(L)) ?? [];
      if (A.length !== 2) return false;
      const Z = A.find((V) => V.g !== z);
      return !Z || !I.has(Z.g) ? false : g(C, x(Z.g, !Z.atStart)) === null;
    }, N = (z, C) => Number(k.get(z.lanes[C].trackId).length) || 0, W = (z) => {
      const C = [z];
      y.add(z.g);
      const L = z.lanes.map((A, Z) => N(z, Z));
      for (; ; ) {
        const A = R(C[C.length - 1]);
        if (!A) break;
        const Z = A.lanes.map((V, nt) => N(A, nt));
        if (L.some((V, nt) => V + Z[nt] > o)) {
          _("combined length over the limit"), C.length > 1 && T.push([...C]), C.length = 0, C.push(A), y.add(A.g), L.splice(0, L.length, ...Z);
          continue;
        }
        C.push(A), y.add(A.g), L.forEach((V, nt) => L[nt] += Z[nt]);
      }
      C.length > 1 && T.push(C);
    };
    for (const z of Y) !y.has(z) && !$(z) && W(x(z, false));
    for (const z of Y) y.has(z) || W(x(z, false));
  }
  const M = /* @__PURE__ */ new Set(), D = /* @__PURE__ */ new Set(), tt = (v, U) => {
    const Y = v.map((g) => {
      const y = g.t.curveGeometry;
      return y && (Array.isArray(y.profile) ? y : {
        ...y,
        profile: [
          { position: 0, curvature: y.startCurvature ?? 0 },
          { position: 1, curvature: y.endCurvature ?? 0 }
        ]
      });
    });
    if (Y.some((g) => !g)) return;
    const et = Y.map((g) => Number(g.length) || 0), J = et.reduce((g, y) => g + y, 0) || U, S = [];
    let O = 0;
    return v.forEach((g, y) => {
      for (const I of Y[y].profile) {
        const R = (O + Number(I.position) * et[y]) / J;
        S.length && Math.abs(S[S.length - 1].position - R) < 1e-9 || S.push({ position: R, curvature: I.curvature });
      }
      O += et[y];
    }), {
      ...Y[0],
      startCurvature: Y[0].startCurvature,
      endCurvature: Y[Y.length - 1].endCurvature,
      length: J,
      profile: S
    };
  };
  for (const v of T) {
    const U = v[0], Y = U.g, et = U.lanes.length, J = [];
    for (let y = 0; y < et; y++) {
      const I = v.map((Z) => k.get(Z.lanes[y].trackId)), $ = mn(I[0].coords[I[0].coords.length - 1], I[1].coords[0]) ? I : [...I].reverse(), N = $[0], W = [...$[0].coords];
      for (const Z of $.slice(1)) W.push(...Z.coords.slice(1));
      let z = 0;
      for (const Z of $) {
        const V = m.get(Z.id), nt = Number(Z.length) || 0;
        m.set(Z.id, { id: N.id, offset: z, scale: V?.scale ?? 1, len: nt }), z += nt, Z !== N && M.add(Z.id);
      }
      const C = tt(
        $.map((Z) => ({ t: Z, flip: false })),
        z
      );
      N.coords = W, N.length = aa(W), N.endElevation = $[$.length - 1].endElevation, C && (N.curveGeometry = C);
      const L = $.find((Z) => Z.curveType && Z.curveType !== "straight");
      L && (N.curveType = L.curveType);
      const A = z > 0 ? N.length / z : 1;
      for (const Z of $) {
        const V = m.get(Z.id);
        V.offset *= A, V.len *= A, V.scale *= A;
      }
      J.push(N.id);
    }
    const S = [...U.cl];
    for (const y of v.slice(1)) S.push(...y.cl.slice(1));
    const O = [];
    for (const y of v) {
      const I = Array.isArray(y.g.nodes) ? [...y.g.nodes] : [], R = y.reversed ? I.reverse().map(($) => ({
        ...$,
        bearing: typeof $.bearing == "number" ? ($.bearing + 360) % 360 - 180 : $.bearing
      })) : I;
      for (const $ of R)
        O.length && Array.isArray($.coords) && Array.isArray(O[O.length - 1].coords) && mn($.coords, O[O.length - 1].coords) || O.push($);
    }
    const g = {
      ...Y,
      trackIds: J,
      lanes: U.lanes.map((y) => y.dir),
      centerLine: (U.reversed, S),
      ...Array.isArray(Y.nodes) ? { nodes: O } : {}
    };
    U.reversed && (g.centerLine = [...S].reverse(), g.trackIds = [...J].reverse(), g.lanes = U.lanes.map((y) => y.dir).reverse().map(
      (y) => y === "forward" ? "backward" : y === "backward" ? "forward" : y
    ), Array.isArray(Y.nodes) && (g.nodes = [...O].reverse())), Object.assign(Y, g);
    for (const y of v.slice(1)) D.add(y.g);
    s.groupsCombined += v.length - 1, s.chains++;
  }
  M.size && (l.tracks = r.filter((v) => !M.has(v.id))), D.size && (l.trackGroups = c.filter((v) => !D.has(v)));
  const F = (v, U) => v === "all" ? { start: U.offset, end: U.offset + U.len } : {
    start: U.offset + Number(v.start) * U.scale,
    end: U.offset + Number(v.end) * U.scale
  }, K = new Map(l.tracks.map((v) => [v.id, Number(v.length) || 0])), H = (v, U) => {
    const Y = K.get(U) ?? 0;
    return v.start <= 0.01 && v.end >= Y - 0.01 ? "all" : { start: Math.max(0, v.start), end: Math.min(Y, v.end) };
  }, X = (v, U, Y) => {
    const et = /* @__PURE__ */ new Map();
    for (const S of v) {
      const O = et.get(S.id) ?? { r: [], extra: S.extra };
      O.r.push(S.r), et.set(S.id, O);
    }
    const J = [];
    for (const [S, O] of et) {
      O.r.sort((y, I) => y.start - I.start);
      const g = [];
      for (const y of O.r) {
        const I = g[g.length - 1];
        I && y.start <= I.end + 0.01 ? I.end = Math.max(I.end, y.end) : g.push({ ...y });
      }
      for (const y of g)
        J.push({ ...O.extra, [Y]: S, areaCovered: H(y, U) });
    }
    return J;
  }, q = (v) => {
    if (!Array.isArray(v)) return v;
    const U = [];
    let Y = 0;
    for (; Y < v.length; ) {
      const et = v[Y], [J, S] = String(et.trackId).split("@@"), O = m.get(J);
      if (!O || S) {
        U.push(et), Y++;
        continue;
      }
      const g = [];
      for (; Y < v.length; ) {
        const R = v[Y], $ = String(R.trackId), N = m.get($);
        if (!N || N.id !== O.id || $.includes("@@") || !!R.reversed != !!et.reversed)
          break;
        g.push({ e: R, pl: N }), Y++;
      }
      const y = K.get(O.id) ?? 0, I = [];
      for (const { e: R, pl: $ } of g)
        for (const N of R.signals ?? []) {
          const { signalId: W, areaCovered: z, ...C } = N;
          I.push({ id: W, r: F(z, $), extra: C });
        }
      U.push({
        ...et,
        trackId: O.id,
        length: y,
        signals: X(I, O.id, "signalId")
      });
    }
    return U;
  };
  let ft = 0, xt = 0;
  const lt = (v) => {
    if (Array.isArray(v))
      for (const U of v) {
        ft++;
        const Y = K.get(String(U.trackId).split("@@")[0]);
        Y !== void 0 && !String(U.trackId).includes("@@") && Math.abs(Number(U.length) - Y) > 0.05 && xt++;
      }
  };
  for (const v of l.routes ?? []) {
    for (const U of v.stCombos ?? []) U.path = q(U.path);
    for (const U of v.terminusPlatformAlternates ?? [])
      for (const Y of U.platforms ?? [])
        Y.arrival && (Y.arrival.path = q(Y.arrival.path)), Y.departure && (Y.departure.path = q(Y.departure.path));
    for (const U of v.waypoints ?? []) {
      const [Y, et] = String(U.trackId ?? "").split("@@"), J = m.get(Y);
      J && !et && (U.trackId = J.id);
    }
    for (const U of v.stCombos ?? []) lt(U.path);
  }
  for (const v of l.signals ?? []) {
    if (!Array.isArray(v.signalTracks)) continue;
    const U = [], Y = /* @__PURE__ */ new Map();
    for (const et of v.signalTracks) {
      const [J, S] = String(et.trackId).split("@@"), O = m.get(J);
      if (!O || S) {
        U.push(et);
        continue;
      }
      const { trackId: g, areaCovered: y, ...I } = et, R = Y.get(O.id) ?? [];
      R.push({ id: O.id, r: F(y, O), extra: I }), Y.set(O.id, R);
    }
    for (const [et, J] of Y) U.push(...X(J, et, "trackId"));
    v.signalTracks = U;
  }
  const ut = (v) => {
    if (!v || !Array.isArray(v.tracks)) return;
    const U = [];
    for (const Y of v.tracks) {
      const [et, J] = String(Y.trackId).split("@@"), S = m.get(et);
      if (!S || J) {
        U.push(Y);
        continue;
      }
      const O = S.offset + Number(Y.headProgress) * S.scale, g = S.offset + Number(Y.tailProgress) * S.scale, y = U[U.length - 1];
      y && y.trackId === S.id ? (y.headProgress = Math.max(y.headProgress, O), y.tailProgress = Math.min(y.tailProgress, g), y.triggeredSignalIds = [
        .../* @__PURE__ */ new Set([
          ...y.triggeredSignalIds ?? [],
          ...Y.triggeredSignalIds ?? []
        ])
      ]) : U.push({ ...Y, trackId: S.id, headProgress: O, tailProgress: g });
    }
    v.tracks = U;
  };
  for (const v of l.trains ?? []) {
    for (const U of Object.values(v.windows ?? {})) ut(U);
    if (v.stComboOverrides && typeof v.stComboOverrides == "object")
      for (const U of Object.values(v.stComboOverrides))
        U && Array.isArray(U.path) && (U.path = q(U.path));
  }
  return s.tracksAfter = l.tracks.length, s.groupsAfter = l.trackGroups.length, s.pointsAfter = l.tracks.reduce(
    (v, U) => v + (U.coords?.length ?? 0),
    0
  ), xt && s.messages.push(
    `${xt} of ${ft} route path steps don't match their track's length.`
  ), s.ok = true, s;
}

// engine/src/network.ts
var D2R = Math.PI / 180;
var PLATFORM_REACH = 5.8;
var TRAIN_HALF = 1.8;
var STEP = 10;
var EASE = 140;
var smooth01 = (u) => {
  const v = Math.max(0, Math.min(1, u));
  return v * v * (3 - 2 * v);
};
var at = (ch, s) => {
  let lo = 0, hi = ch.cum.length - 1;
  while (hi - lo > 1) {
    const m = lo + hi >> 1;
    if (ch.cum[m] <= s) lo = m;
    else hi = m;
  }
  const L = ch.cum[hi] - ch.cum[lo];
  const t = L ? Math.max(0, Math.min(1, (s - ch.cum[lo]) / L)) : 0;
  return { p: [ch.pts[lo][0] + t * (ch.pts[hi][0] - ch.pts[lo][0]), ch.pts[lo][1] + t * (ch.pts[hi][1] - ch.pts[lo][1])], i: lo, t };
};
var dirAt = (ch, s, w = 12) => {
  const a = at(ch, Math.max(0, s - w)).p, b = at(ch, Math.min(ch.total, s + w)).p;
  const L = dist(a, b) || 1;
  return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
};
var cumOf = (pts) => {
  const c = [0];
  for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i], pts[i - 1]));
  return c;
};
var subChain = (ch, i0, i1) => {
  const pts = ch.pts.slice(i0, i1 + 1), cum = cumOf(pts), o = ch.cum[i0];
  return {
    frame: ch.frame,
    pts,
    cum,
    tags: [ch.tags[i0 + 1] ?? {}, ...ch.tags.slice(i0 + 1, i1 + 1)],
    wayIds: [ch.wayIds[i0 + 1] ?? -1, ...ch.wayIds.slice(i0 + 1, i1 + 1)],
    verts: ch.verts.slice(i0, i1 + 1),
    total: cum[cum.length - 1],
    gaps: ch.gaps.filter((g) => g >= o && g < ch.cum[i1]).map((g) => g - o)
  };
};
function gauss(v, sigma) {
  const K = Math.ceil(3 * sigma), w = Array.from({ length: 2 * K + 1 }, (_, k) => Math.exp(-0.5 * ((k - K) / sigma) ** 2));
  return v.map((_, i) => {
    let a = 0, n = 0;
    for (let k = -K; k <= K; k++) {
      const x = v[i + k];
      if (x === void 0) continue;
      a += w[k + K] * x;
      n += w[k + K];
    }
    return a / n;
  });
}
function median(v, r) {
  return v.map((_, i) => {
    const w = v.slice(Math.max(0, i - r), i + r + 1).sort((a, b) => a - b);
    return w[w.length >> 1];
  });
}
var SegGrid = class {
  constructor(c) {
    this.c = c;
  }
  m = /* @__PURE__ */ new Map();
  k(x, y) {
    return (x + 2e5) * 400001 + (y + 2e5);
  }
  add(s) {
    const c = this.c, x0 = Math.floor(Math.min(s.a[0], s.b[0]) / c), x1 = Math.floor(Math.max(s.a[0], s.b[0]) / c), y0 = Math.floor(Math.min(s.a[1], s.b[1]) / c), y1 = Math.floor(Math.max(s.a[1], s.b[1]) / c);
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) {
      if (x1 > x0 && y1 > y0) {
        const px = (x + 0.5) * c, py = (y + 0.5) * c;
        const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = Math.hypot(dx, dy) || 1;
        if (Math.abs(dx * (py - s.a[1]) - dy * (px - s.a[0])) / L > c) continue;
      }
      const k = this.k(x, y);
      const l = this.m.get(k);
      if (l) l.push(s);
      else this.m.set(k, [s]);
    }
  }
  *near(p, r) {
    const c = this.c;
    for (let x = Math.floor((p[0] - r) / c); x <= Math.floor((p[0] + r) / c); x++) for (let y = Math.floor((p[1] - r) / c); y <= Math.floor((p[1] + r) / c); y++) {
      const l = this.m.get(this.k(x, y));
      if (l) yield* l;
    }
  }
};
var foot = (s, p) => {
  const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L2 = dx * dx + dy * dy;
  if (!L2) return null;
  const t = Math.max(0, Math.min(1, ((p[0] - s.a[0]) * dx + (p[1] - s.a[1]) * dy) / L2));
  const L = Math.sqrt(L2);
  const q = [s.a[0] + t * dx, s.a[1] + t * dy];
  return { t, q, d: dist(p, q), dir: [dx / L, dy / L] };
};
function planNetwork(osm2, routeIds, base, onProgress = () => {
}) {
  onProgress("Indexing the data", 0, 1);
  const ix = osmIndex(osm2), net2 = ix.net, nv = net2.lng.length;
  if (!nv) throw new Error("No railway track in the data.");
  let lng0 = 0, lat0 = 0;
  for (let i = 0; i < nv; i++) {
    lng0 += net2.lng[i];
    lat0 += net2.lat[i];
  }
  const frame = makeFrame(lng0 / nv, lat0 / nv);
  const warnings = [], routesUsed = [];
  const where = (p) => {
    const q = toLL(frame, p);
    return `${q[1].toFixed(5)}, ${q[0].toFixed(5)}`;
  };
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const w of osm2.ways.values()) if (w.geometry && RAIL_KINDS.has(w.tags?.railway)) for (const g of w.geometry) {
    if (g.lon < x0) x0 = g.lon;
    if (g.lon > x1) x1 = g.lon;
    if (g.lat < y0) y0 = g.lat;
    if (g.lat > y1) y1 = g.lat;
  }
  const inArea = (v) => net2.lng[v] >= x0 && net2.lng[v] <= x1 && net2.lat[v] >= y0 && net2.lat[v] <= y1;
  const VXY = (v) => toXY(frame, [net2.lng[v], net2.lat[v]]);
  const ek = (a, b) => a < b ? a * nv + b : b * nv + a;
  const traces = [];
  const whole = /* @__PURE__ */ new Map();
  for (const [k, id] of routeIds.entries()) {
    const name = osm2.routes.find((x) => x.id === id)?.name ?? String(id);
    if (k % 5 === 0) onProgress("Tracing routes", k, routeIds.length);
    let ch;
    try {
      ch = buildChain(osm2, id, frame, true);
    } catch (e) {
      routesUsed.push({ id, name, status: `skipped: ${e.message}` });
      continue;
    }
    const stops = listStops(osm2, id, ch).filter((s) => !s.name.startsWith("Unnamed") && (s.off ?? 0) < 100);
    whole.set(id, { ch, stops, tags: ix.relations.get(id)?.tags ?? {} });
    const cuts = [0];
    const n = ch.pts.length;
    for (let i = 1; i < n - 1; i++) {
      const a = ch.pts[i - 1], b = ch.pts[i], c = ch.pts[i + 1];
      const ux = b[0] - a[0], uy = b[1] - a[1], vx = c[0] - b[0], vy = c[1] - b[1];
      if ((ux * vx + uy * vy) / ((Math.hypot(ux, uy) || 1) * (Math.hypot(vx, vy) || 1)) < 0.6) cuts.push(i);
    }
    cuts.push(n - 1);
    if (cuts.length === 2 && ch.total > 5e3 && dist(ch.pts[0], ch.pts[n - 1]) < 800) cuts.splice(1, 0, at(ch, ch.total / 2).i);
    for (let i = 1; i < cuts.length; i++) {
      if (cuts[i] <= cuts[i - 1]) continue;
      const sub = subChain(ch, cuts[i - 1], cuts[i]), a = ch.cum[cuts[i - 1]], b = ch.cum[cuts[i]];
      if (sub.total > 1) traces.push({ route: id, name, ch: sub, stops: stops.filter((s) => s.pos >= a - 1 && s.pos <= b + 1).map((s) => ({ ...s, pos: s.pos - a })), full: ch.total });
    }
  }
  traces.sort((a, b) => b.ch.total - a.ch.total);
  onProgress("Pairing up and down tracks", 0, 1);
  const partnerOf = /* @__PURE__ */ new Map();
  {
    const ids = [...whole.keys()], pos = new Map(ids.map((id) => [id, new Map(whole.get(id).stops.map((s, i) => [s.key, i]))]));
    const byStop = /* @__PURE__ */ new Map();
    for (const id of ids) for (const k of pos.get(id).keys()) (byStop.get(k) ?? byStop.set(k, []).get(k)).push(id);
    for (const id of ids) {
      const A = pos.get(id), W = whole.get(id);
      const cand = /* @__PURE__ */ new Map();
      for (const k of A.keys()) for (const o of byStop.get(k)) if (o !== id) cand.set(o, (cand.get(o) ?? 0) + 1);
      let best = 0.45, bo = -1;
      for (const [o, n] of cand) {
        if (n < 2) continue;
        const B = pos.get(o), O = whole.get(o);
        if (O.tags.route !== W.tags.route) continue;
        let up = 0, dn = 0, prev = -1;
        for (const k of A.keys()) {
          const j = B.get(k);
          if (j === void 0) continue;
          if (prev >= 0) j > prev ? up++ : dn++;
          prev = j;
        }
        if (dn <= up) continue;
        const sc = n / (A.size + B.size - n) + (W.tags.ref && W.tags.ref === O.tags.ref ? 0.15 : 0) + (W.tags.colour && W.tags.colour === O.tags.colour ? 0.05 : 0);
        if (sc > best) {
          best = sc;
          bo = o;
        }
      }
      if (bo >= 0) partnerOf.set(id, bo);
    }
  }
  const use = /* @__PURE__ */ new Map();
  for (const w of whole.values()) {
    const v = w.ch.verts;
    for (let i = 1; i < v.length; i++) if (w.ch.wayIds[i] !== -1) {
      const k = ek(v[i - 1], v[i]);
      use.set(k, (use.get(k) ?? 0) | (v[i - 1] < v[i] ? 1 : 2));
    }
  }
  const railGrid = new SegGrid(60);
  for (const [way, vs] of net2.wayVerts) {
    const t = net2.wayTags.get(way) ?? {};
    if (t.service) {
      let u = false;
      for (let i = 1; i < vs.length && !u; i++) u = use.has(ek(vs[i - 1], vs[i]));
      if (!u) continue;
    }
    for (let i = 1; i < vs.length; i++) railGrid.add({ a: VXY(vs[i - 1]), b: VXY(vs[i]), key: ek(vs[i - 1], vs[i]), way, va: vs[i - 1], vb: vs[i] });
  }
  const own = /* @__PURE__ */ new Map();
  const vown = /* @__PURE__ */ new Map();
  const claim = (va, vb, c, s) => {
    const k = ek(va, vb);
    if (own.has(k)) return;
    own.set(k, { c, s });
    for (const v of [va, vb]) if (!vown.has(v)) vown.set(v, { c, s });
  };
  const cors = [];
  const links = [];
  const classOf = (tg) => tg?.railway === "subway" ? "heavy-metro" : ["light_rail", "tram", "monorail", "funicular"].includes(tg?.railway) ? "light-rail" : "commuter";
  const typeFor = (cls, sub) => {
    if (base.trackType !== "auto" && VANILLA_TRACKS[base.trackType]) return base.trackType;
    if (cls !== "commuter") return cls;
    let yes = 0, no = 0;
    for (let i = 1; i < sub.pts.length; i++) {
      const e = sub.tags[i]?.electrified;
      const L = sub.cum[i] - sub.cum[i - 1];
      if (e === "no") no += L;
      else if (e) yes += L;
    }
    return no > yes ? "commuter-rail-diesel" : "commuter-rail";
  };
  const near = (c, p, s, w = 1500) => projectOnChain(cors[c].mid, p, Math.max(0, Math.min(cors[c].mid.total, s)), w);
  const makeMid = (tr, i0, i1) => {
    const sub = subChain(tr.ch, i0, i1);
    const pid = partnerOf.get(tr.route);
    const pch = pid !== void 0 ? whole.get(pid).ch : null;
    const pset = pch ? new Set(pch.verts.slice(1).map((v, i) => ek(pch.verts[i], v))) : null;
    const n = Math.max(2, Math.ceil(sub.total / STEP) + 1), ss = Array.from({ length: n }, (_, i) => sub.total * i / (n - 1));
    const lat = [], mates = [];
    for (const s of ss) {
      const { p, i } = at(sub, s), d = dirAt(sub, s), nrm = [-d[1], d[0]];
      const myKey = ek(sub.verts[i], sub.verts[i + 1] ?? sub.verts[i]);
      if (pset?.has(myKey)) {
        lat.push(0);
        mates.push(null);
        continue;
      }
      let best = Infinity, bl = 0, bs = null;
      for (const g of railGrid.near(p, 32)) {
        if (g.key === myKey) continue;
        const f = foot(g, p);
        if (!f || f.d > 32 || f.d < 2.4 || (f.t <= 0 || f.t >= 1) && f.d > 0 && Math.abs((f.q[0] - p[0]) * d[0] + (f.q[1] - p[1]) * d[1]) > 1.5) continue;
        const cos = f.dir[0] * d[0] + f.dir[1] * d[1];
        if (Math.abs(cos) < 0.95) continue;
        const l = (f.q[0] - p[0]) * nrm[0] + (f.q[1] - p[1]) * nrm[1];
        const o = own.get(g.key);
        let sc2;
        if (pset?.has(g.key)) sc2 = f.d - 100;
        else {
          if (o) continue;
          if (f.d > 16) continue;
          const u = use.get(g.key) ?? 0, along = g.va < g.vb === cos > 0 ? 1 : 2;
          const t = net2.wayTags.get(g.way) ?? {};
          const against = u && !(u & along) || !u && t.oneway === "yes" && cos < 0;
          if (!against && (u || t.oneway === "yes")) continue;
          if (classOf(t) !== classOf(sub.tags[i + 1] ?? {})) continue;
          sc2 = f.d + (against ? 0 : 6);
        }
        if (sc2 < best) {
          best = sc2;
          bl = l;
          bs = g;
        }
      }
      lat.push(bl);
      mates.push(bs);
    }
    const sm = gauss(median(lat, 6), 5);
    const pts = [], half = [], tags = [], wayIds = [];
    ss.forEach((s, k) => {
      const { p, i } = at(sub, s), d = dirAt(sub, s, 20);
      pts.push([p[0] - d[1] * sm[k] / 2, p[1] + d[0] * sm[k] / 2]);
      half.push(Math.abs(sm[k]) / 2);
      tags.push(sub.tags[Math.min(i + 1, sub.tags.length - 1)]);
      wayIds.push(sub.wayIds[Math.min(i + 1, sub.wayIds.length - 1)]);
    });
    const cum = cumOf(pts), sc = cum[cum.length - 1] / (sub.total || 1);
    return { mid: { frame, pts, cum, tags, wayIds, total: cum[cum.length - 1], gaps: sub.gaps.map((g) => g * sc) }, half, mates: mates.filter(Boolean) };
  };
  const heading = (c, s) => dirAt(cors[c].mid, s, 15);
  const builtKm = /* @__PURE__ */ new Map(), pendingStops = [];
  let dropped = 0;
  for (const [k, tr] of traces.entries()) {
    if (k % 5 === 0) onProgress("Finding shared track", k, traces.length);
    const ch = tr.ch, v = ch.verts, M = ch.pts.length - 1;
    const len = (i) => ch.cum[i] - ch.cum[i - 1], mids = (i) => [(ch.pts[i][0] + ch.pts[i - 1][0]) / 2, (ch.pts[i][1] + ch.pts[i - 1][1]) / 2];
    const cls = [""];
    for (let i = 1; i <= M; i++) cls.push(base.trackType !== "auto" ? "any" : classOf(ch.tags[i]));
    for (let i = 1; i <= M; ) {
      let j = i;
      while (j < M && cls[j + 1] === cls[i]) j++;
      if (i > 1 && ch.cum[j] - ch.cum[i - 1] < 300) for (let q = i; q <= j; q++) cls[q] = cls[i - 1];
      i = j + 1;
    }
    const cov = [null];
    for (let i = 1; i <= M; i++) cov.push(ch.wayIds[i] === -1 ? null : own.get(ek(v[i - 1], v[i])) ?? null);
    const out = (i) => !inArea(v[i - 1]) || !inArea(v[i]);
    const runs = () => {
      const r = [];
      for (let i = 1; i <= M; ) {
        if (cov[i]) {
          i++;
          continue;
        }
        let j = i;
        while (j < M && !cov[j + 1]) j++;
        r.push([i, j]);
        i = j + 1;
      }
      return r;
    };
    const beside = (a, b, c, s, R) => {
      const res = [];
      for (let i = a; i <= b; i++) {
        const q = near(c, mids(i), s, 1500);
        if (q.off > R) return null;
        res.push({ c, s: q.pos });
        s = q.pos;
      }
      return res;
    };
    for (const [a, b] of runs()) {
      const L = ch.cum[b] - ch.cum[a - 1], p = a > 1 ? cov[a - 1] : null, q = b < M ? cov[b + 1] : null;
      let r = null;
      if (p && q && p.c === q.c && L < 2500) r = beside(a, b, p.c, p.s, 45) ?? (L < 500 ? Array.from({ length: b - a + 1 }, () => p) : null);
      else if (p && q && p.c !== q.c && L < 600) {
        const m = mids(a + b >> 1);
        if (links.some((l) => (l.a === p.c && l.b === q.c || l.a === q.c && l.b === p.c) && dist(l.p, m) < 1200)) r = Array.from({ length: b - a + 1 }, (_, i) => i * 2 < b - a ? p : q);
      } else if ((!p || !q) && (p || q) && L < 700) r = beside(a, b, (p ?? q).c, (p ?? q).s, 30);
      if (r) for (let i = a; i <= b; i++) {
        cov[i] = r[i - a];
        if (ch.wayIds[i] !== -1) claim(v[i - 1], v[i], r[i - a].c, r[i - a].s);
      }
    }
    for (const [a0, b0] of runs()) {
      const parts = [];
      let s0 = -1;
      for (let i = a0; i <= b0 + 1; i++) {
        const off = i > b0 || out(i);
        if (s0 > 0 && (off || cls[i] !== cls[s0])) {
          parts.push([s0, i - 1]);
          s0 = -1;
        }
        if (!off && s0 < 0) s0 = i;
      }
      for (let [a, b] of parts) {
        let L = ch.cum[b] - ch.cum[a - 1];
        const P = a > 1 && a === a0 ? cov[a - 1] : null, Q = b < M && b === b0 ? cov[b + 1] : null;
        const sj = P ? { parent: P.c, s: P.s } : a === 1 && vown.has(v[0]) ? { parent: vown.get(v[0]).c, s: vown.get(v[0]).s } : void 0;
        const ej = Q ? { parent: Q.c, s: Q.s } : b === M && vown.has(v[M]) ? { parent: vown.get(v[M]).c, s: vown.get(v[M]).s } : void 0;
        if (L < 80 && !(sj && ej && sj.parent !== ej.parent)) {
          dropped++;
          continue;
        }
        const kindStart = a > 1 && !P && !out(a - 1), kindEnd = b < M && !Q && !out(b + 1);
        const want = sj && ej ? 170 : 0;
        if (L < want) {
          while (L < want && (a > 1 || b < M)) {
            const l = L;
            if (a > 1 && cov[a - 1]?.c === sj.parent) {
              a--;
              L += len(a);
            }
            if (b < M && cov[b + 1]?.c === ej.parent && L < want + 60) {
              b++;
              L += len(b);
            }
            if (L === l) break;
          }
        }
        const { mid, half, mates } = makeMid(tr, a - 1, b);
        const id = cors.length;
        const c = { id, name: tr.name, route: tr.route, cls: cls[Math.min(a + (b - a >> 1), b)], type: "", mid, half, start: sj, end: ej, openStart: !!sj || kindStart, openEnd: !!ej || kindEnd, stops: [] };
        c.type = typeFor(c.cls, mid);
        for (const e of ["start", "end"]) {
          const j = c[e];
          if (!j) continue;
          const p = e === "start" ? mid.pts[0] : mid.pts[mid.pts.length - 1];
          const pr = near(j.parent, p, j.s, 3e3);
          j.s = pr.pos;
          const h = heading(j.parent, j.s), d = dirAt(mid, e === "start" ? 0 : mid.total, 25);
          if (pr.off > 60 || Math.abs(h[0] * d[0] + h[1] * d[1]) < Math.cos(35 * D2R)) c[e] = void 0;
          else if (!CONNECTABLE(cors[j.parent].type, c.type)) {
            warnings.push(`${c.name} meets ${cors[j.parent].name} but their track types cannot be joined; that end is left open.`);
            c[e] = void 0;
          }
        }
        cors.push(c);
        if (sj && ej && L < 1200) links.push({ a: sj.parent, b: ej.parent, p: at(mid, mid.total / 2).p });
        const scale = mid.total / (ch.cum[b] - ch.cum[a - 1] || 1);
        for (let i = a; i <= b; i++) {
          const s = ((ch.cum[i] + ch.cum[i - 1]) / 2 - ch.cum[a - 1]) * scale;
          if (!cov[i]) cov[i] = { c: id, s };
          if (ch.wayIds[i] !== -1) claim(v[i - 1], v[i], id, s);
        }
        for (const g of mates) if (!own.has(g.key)) claim(g.va, g.vb, id, near(id, [(g.a[0] + g.b[0]) / 2, (g.a[1] + g.b[1]) / 2], mid.total / 2, mid.total).pos);
        builtKm.set(tr.route, (builtKm.get(tr.route) ?? 0) + mid.total / 1e3);
      }
    }
    const pid = partnerOf.get(tr.route);
    if (pid !== void 0 && k < traces.length) {
      const pc = whole.get(pid).ch, pv = pc.verts;
      const g = new SegGrid(60);
      for (let i = 1; i <= M; i++) g.add({ a: ch.pts[i - 1], b: ch.pts[i], i });
      for (let i = 1; i < pv.length; i++) {
        if (pc.wayIds[i] === -1 || own.has(ek(pv[i - 1], pv[i]))) continue;
        const a = pc.pts[i - 1], b = pc.pts[i], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = dist(a, b) || 1;
        let bd = 45, bi = -1;
        for (const s of g.near(m, 45)) {
          const f = foot(s, m);
          if (f && f.d < bd && Math.abs(f.dir[0] * (b[0] - a[0]) + f.dir[1] * (b[1] - a[1])) / L > 0.85) {
            bd = f.d;
            bi = s.i;
          }
        }
        if (bi > 0 && cov[bi]) claim(pv[i - 1], pv[i], cov[bi].c, near(cov[bi].c, m, cov[bi].s).pos);
      }
    }
    pendingStops.push({ tr, own: cov });
  }
  for (const { tr, own: cov } of pendingStops) for (const s of tr.stops) {
    const i = Math.min(tr.ch.pts.length - 1, at(tr.ch, s.pos).i + 1);
    let o = cov[i];
    for (let d = 1; !o && d < 6; d++) o = cov[i - d] ?? cov[i + d] ?? null;
    if (!o) continue;
    const pr = near(o.c, at(tr.ch, s.pos).p, o.s, 400);
    if (pr.off > 60) continue;
    cors[o.c].stops.push({ ...s, pos: pr.pos });
  }
  const plans = [];
  const localOf = (c) => {
    const m = toLL(frame, at(c.mid, c.mid.total / 2).p);
    return reframeChain(c.mid, makeFrame(m[0], m[1]));
  };
  const kids = cors.map(() => []);
  for (const c of cors) for (const e of ["start", "end"]) if (c[e]) kids[c[e].parent].push({ c: c.id, e });
  for (const c of cors) {
    if (c.id % 5 === 0) onProgress("Planning stations and stretches", c.id, cors.length);
    const loc = localOf(c), k = loc.total / (c.mid.total || 1);
    loc.half = c.half;
    const stops = c.stops.map((s) => ({ ...s, pos: s.pos * k })).sort((a, b) => a.pos - b.pos).filter((s, i, arr) => !arr.slice(0, i).some((o) => o.key === s.key || Math.abs(o.pos - s.pos) < 60 || o.name === s.name && Math.abs(o.pos - s.pos) < 400));
    try {
      const pl = planFromChain(osm2, loc, stops, { ...base, trackType: c.type, routeId: c.route, fromStop: 0, toStop: 0 }, { terminusStart: !c.openStart, terminusEnd: !c.openEnd });
      pl.trackReason = base.trackType !== "auto" ? "chosen by you" : `from the track (${c.cls === "commuter" ? "main-line track" : c.cls === "heavy-metro" ? "subway track" : "light rail, tram or monorail track"})`;
      for (const s of pl.stations) s.lateral = 0;
      for (let i = 1; i < pl.stations.length; i++) {
        const a = pl.stations[i - 1], b = pl.stations[i];
        let over = a.b + 30 - b.a;
        for (const [q, sd] of [[a, 1], [b, -1]]) {
          const cut = Math.max(0, Math.min(over, q.length - base.minStationLength));
          if (!cut) continue;
          if (sd > 0) q.b -= cut;
          else q.a += cut;
          q.length -= cut;
          q.centre = (q.a + q.b) / 2;
          over -= cut;
        }
      }
      plans.push(pl);
    } catch (e) {
      warnings.push(`${c.name}: ${e.message}`);
      plans.push(null);
    }
  }
  const trimmed = cors.map(() => ({ a: 0, b: Infinity }));
  for (const p of cors) {
    const pl = plans[p.id];
    if (!pl) {
      for (const q of kids[p.id]) cors[q.c][q.e] = void 0;
      continue;
    }
    const k = pl.chain.total / (p.mid.total || 1);
    for (const q of kids[p.id]) {
      const child = cors[q.c], j = child[q.e];
      let s = j.s * k;
      const cd = dirAt(child.mid, q.e === "start" ? 0 : child.mid.total, 25), pd = heading(p.id, j.s);
      const away = (q.e === "start" ? 1 : -1) * Math.sign(cd[0] * pd[0] + cd[1] * pd[1]) || 1;
      if (away > 0 ? s > pl.chain.total - 45 : s < 45) {
        s = away > 0 ? pl.chain.total : 0;
        if (away > 0) pl.S1 = s;
        else pl.S0 = s;
        pl.scissors = pl.scissors.filter((x) => away > 0 ? x.b < s - 400 : x.a > 400);
        j.s = s / k;
        continue;
      }
      if (s > pl.S1 - 25) pl.S1 = Math.min(pl.chain.total, s + 25);
      if (s < pl.S0 + 25) pl.S0 = Math.max(0, s - 25);
      s = Math.max(pl.S0 + 20, Math.min(pl.S1 - 20, s));
      pl.scissors = pl.scissors.filter((x) => s < x.a - 10 || s > x.b + 10);
      const hit = pl.stations.find((e) => s > e.a - 12 && s < e.b + 12);
      if (hit) {
        const left = s - 12 - hit.a, right = hit.b - (s + 12), keep = Math.max(base.minStationLength, hit.length * 0.55);
        if (Math.max(left, right) >= keep) {
          if (left >= right) hit.b = s - 12;
          else hit.a = s + 12;
          hit.length = hit.b - hit.a;
          hit.centre = (hit.a + hit.b) / 2;
        } else {
          const ns = away > 0 ? hit.b + 12 : hit.a - 12, cut = Math.abs(ns - s) / k;
          const cs = q.e === "start" ? cut : child.mid.total - cut;
          const off = child.mid.total > cut + 150 ? projectOnChain(p.mid, at(child.mid, cs).p, ns / k, 600).off : Infinity;
          if (off < 25 && ns > pl.S0 + 15 && ns < pl.S1 - 15) {
            s = ns;
            if (q.e === "start") trimmed[q.c].a = Math.max(trimmed[q.c].a, cut);
            else trimmed[q.c].b = Math.min(trimmed[q.c].b, child.mid.total - cut);
          } else {
            const os2 = away > 0 ? hit.a - 12 : hit.b + 12;
            if (Math.abs(os2 - s) < 60 && os2 > pl.S0 + 15 && os2 < pl.S1 - 15) s = os2;
            else if (Math.max(left, right) >= 40) {
              if (left >= right) hit.b = s - 12;
              else hit.a = s + 12;
              hit.length = hit.b - hit.a;
              hit.centre = (hit.a + hit.b) / 2;
            } else s = os2;
          }
        }
      }
      j.s = Math.max(pl.S0, Math.min(pl.S1, s)) / k;
    }
  }
  for (const c of cors) {
    const pl = plans[c.id];
    if (!pl) continue;
    const k = pl.chain.total / (c.mid.total || 1), t = trimmed[c.id];
    if (t.a > 0) pl.S0 = Math.max(pl.S0, t.a * k);
    if (isFinite(t.b)) pl.S1 = Math.min(pl.S1, t.b * k);
    pl.stations = pl.stations.filter((s) => s.a >= pl.S0 + (c.start ? 15 : -1) && s.b <= pl.S1 - (c.end ? 15 : -1));
    pl.scissors = pl.scissors.filter((s) => s.a >= pl.S0 + 10 && s.b <= pl.S1 - 10);
    pl.features = pl.features.filter((f) => f.end > pl.S0 && f.start < pl.S1);
  }
  for (const c of cors) {
    const pl = plans[c.id];
    if (!pl) continue;
    for (const e of ["start", "end"]) {
      const j = c[e], pp = j && plans[j.parent];
      if (!j || !pp) continue;
      const k = pp.chain.total / (cors[j.parent].mid.total || 1), s = j.s * k;
      const endToEnd = Math.abs(s - pp.S0) < 1 || Math.abs(s - pp.S1) < 1, link = !!c.start && !!c.end && pl.S1 - pl.S0 < 700;
      pl.stations = pl.stations.filter((q) => !((link || endToEnd && Math.abs(q.centre - (e === "start" ? pl.S0 : pl.S1)) < 450) && pp.stations.some((o) => o.name === q.name && Math.abs(o.centre - s) < 900)));
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const c of cors) {
      const pl = plans[c.id];
      if (!pl) continue;
      const kid = cors.some((o) => plans[o.id] && (o.start?.parent === c.id || o.end?.parent === c.id));
      const L = pl.S1 - pl.S0;
      if (L < 60 || !pl.stations.length && !kid && L < 3e3 && !(c.start && c.end)) {
        plans[c.id] = null;
        changed = true;
        for (const o of cors) for (const e of ["start", "end"]) if (o[e]?.parent === c.id) o[e] = void 0;
      }
    }
  }
  onProgress("Spacing parallel lines", 0, 1);
  const shifts = solveLayout(cors, plans, warnings, where, (f) => onProgress("Spacing parallel lines", f, 1));
  const breaks = cors.map(() => []);
  for (const c of cors) if (plans[c.id]) for (const e of ["start", "end"]) {
    const j = c[e];
    if (j && plans[j.parent]) {
      j.s *= plans[j.parent].chain.total / (cors[j.parent].mid.total || 1);
      breaks[j.parent].push(j.s);
    }
  }
  const corridors = [];
  for (const c of cors) {
    const pl = plans[c.id];
    if (!pl) continue;
    pl.breaks = breaks[c.id];
    pl.shift = shifts[c.id];
    corridors.push({ id: c.id, name: c.name, routeId: c.route, plan: pl, start: c.start, end: c.end });
  }
  for (const id of whole.keys()) {
    const km = corridors.filter((c) => c.routeId === id).reduce((a, c) => a + c.plan.S1 - c.plan.S0, 0) / 1e3;
    routesUsed.push({ id, name: osm2.routes.find((x) => x.id === id)?.name ?? String(id), status: km > 0.05 ? `${km.toFixed(1)} km of new track` : "shares track already planned" });
  }
  for (const c of corridors) warnings.push(...c.plan.warnings.map((w) => `${c.name}: ${w}`));
  return { frame, corridors, warnings, routesUsed };
}
function solveLayout(cors, plans, warnings, where, tick) {
  const live = cors.filter((c) => plans[c.id]);
  const LN = [];
  const isLink = (c) => !!c.start && !!c.end && plans[c.id].S1 - plans[c.id].S0 < 700 && !plans[c.id].stations.length;
  for (const c of live) {
    const pl = plans[c.id], k = pl.chain.total / (c.mid.total || 1);
    const n = Math.max(3, Math.round(c.mid.total / STEP) + 1), h = c.mid.total / (n - 1);
    const P = [], N = [];
    for (let i = 0; i < n; i++) {
      P.push(at(c.mid, i * h).p);
      const d = dirAt(c.mid, i * h, 15);
      N.push([-d[1], d[0]]);
    }
    const plat = new Uint8Array(n);
    for (const s of pl.stations) for (let i = Math.max(0, Math.floor((s.a / k - 8) / h)); i <= Math.min(n - 1, Math.ceil((s.b / k + 8) / h)); i++) plat[i] = 1;
    LN[c.id] = { P, N, n, h, i0: Math.max(0, Math.floor(pl.S0 / k / h)), i1: Math.min(n - 1, Math.ceil(pl.S1 / k / h)), x: new Float64Array(n), sp: VANILLA_TRACKS[pl.options.trackType].spacing, plat };
  }
  const nodes = cors.map(() => []);
  let nid = 0;
  for (const c of live) {
    const l = LN[c.id];
    for (const e of ["start", "end"]) {
      const j = c[e];
      if (!j || !LN[j.parent]) continue;
      const id = nid++;
      nodes[c.id].push({ id, s: (e === "start" ? l.i0 : l.i1) * l.h });
      nodes[j.parent].push({ id, s: j.s });
    }
  }
  const linkOf = (a, sa, b, sb) => {
    let best = Infinity;
    for (const p of nodes[a]) {
      const da = Math.abs(p.s - sa);
      if (da > 400) continue;
      for (const q of nodes[b]) {
        const db = Math.abs(q.s - sb);
        if (db > 400) continue;
        if (p.id === q.id) best = Math.min(best, (da + db) / 2);
        else for (const m of nodes) {
          if (m.length < 2) continue;
        }
      }
    }
    return best;
  };
  const sib = /* @__PURE__ */ new Map();
  for (const m of nodes) for (const p of m) for (const q of m) if (p.id !== q.id && Math.abs(p.s - q.s) < 250) (sib.get(p.id) ?? sib.set(p.id, []).get(p.id)).push({ id: q.id, gap: Math.abs(p.s - q.s) });
  const linkDist = (a, sa, b, sb) => {
    let best = linkOf(a, sa, b, sb);
    for (const p of nodes[a]) {
      const da = Math.abs(p.s - sa);
      if (da > 400) continue;
      for (const o of sib.get(p.id) ?? []) {
        const q = nodes[b].find((z) => z.id === o.id);
        if (q) best = Math.min(best, (da + Math.abs(q.s - sb) + o.gap) / 2);
      }
    }
    return best;
  };
  const grid = new SegGrid(60);
  for (const c of live) if (!isLink(c)) {
    const l = LN[c.id];
    for (let i = l.i0; i < l.i1; i++) grid.add({ a: l.P[i], b: l.P[i + 1], c: c.id, i });
  }
  const R = 75, contacts = cors.map(() => []), mirror = cors.map(() => []);
  for (const c of live) {
    if (isLink(c)) continue;
    const l = LN[c.id];
    const by = /* @__PURE__ */ new Map();
    for (let i = l.i0; i <= l.i1; i++) {
      const best = /* @__PURE__ */ new Map();
      const dir = [l.N[i][1], -l.N[i][0]];
      for (const g of grid.near(l.P[i], R)) {
        if (g.c <= c.id) continue;
        const f = foot(g, l.P[i]);
        if (!f || f.d > R) continue;
        const cs = Math.abs(f.dir[0] * dir[0] + f.dir[1] * dir[1]);
        if (cs < 0.866) continue;
        const v = [f.q[0] - l.P[i][0], f.q[1] - l.P[i][1]];
        if (Math.abs(v[0] * dir[0] + v[1] * dir[1]) > 8) continue;
        const cur = best.get(g.c);
        if (cur && cur.d <= f.d) continue;
        const N = LN[g.c].N[g.i];
        best.set(g.c, { d: f.d, k: { i, d: g.c, j: g.i, t: f.t, l: v[0] * l.N[i][0] + v[1] * l.N[i][1], dot: N[0] * l.N[i][0] + N[1] * l.N[i][1], side: 0, need: smooth01((cs - 0.866) / 0.1) } });
      }
      for (const [d, b] of best) (by.get(d) ?? by.set(d, []).get(d)).push(b.k);
    }
    for (const [d, list] of by) {
      const o = LN[d];
      let r0 = 0;
      for (let q = 1; q <= list.length; q++) {
        if (q < list.length && list[q].i - list[q - 1].i <= 4 && Math.abs(list[q].j - list[q - 1].j) <= 12) continue;
        const run3 = list.slice(r0, q);
        r0 = q;
        const sg = run3.map((k) => Math.abs(k.l) > 7 ? Math.sign(k.l) : 0);
        let cur = sg.find((x) => x) ?? 0;
        if (!cur) {
          const m = run3.reduce((a, k) => a + k.l, 0) / run3.length;
          cur = Math.abs(m) > 0.7 ? Math.sign(m) : -1;
        }
        const flips = [];
        for (let z = 0; z < run3.length; z++) {
          if (sg[z] && sg[z] !== cur) {
            let w = z;
            while (w > 0 && !sg[w - 1]) w--;
            let bz = z;
            for (let y = w; y <= z; y++) if (Math.abs(run3[y].l) < Math.abs(run3[bz].l)) bz = y;
            for (let y = bz; y < z; y++) run3[y].side = sg[z];
            flips.push(run3[bz].i * l.h);
            cur = sg[z];
          }
          run3[z].side = cur;
        }
        for (const k of run3) {
          const pa = l.plat[k.i], pb = o.plat[k.j];
          const plain = l.sp / 2 + o.sp / 2 + Math.max(l.sp, o.sp);
          let need = pa && pb ? l.sp / 2 + o.sp / 2 + 2 * PLATFORM_REACH + 0.2 : pa || pb ? l.sp / 2 + o.sp / 2 + PLATFORM_REACH + TRAIN_HALF : plain;
          need = Math.max(need, plain);
          let e = smooth01(linkDist(c.id, k.i * l.h, d, (k.j + k.t) * o.h) / EASE);
          for (const f of flips) e = Math.min(e, smooth01(Math.abs(k.i * l.h - f) / EASE));
          k.need *= need * e;
          if (k.need > 0.05 && Math.abs(k.l) < 60) {
            contacts[c.id].push(k);
            mirror[d].push({ c: c.id, k });
          }
        }
      }
    }
  }
  const anchors = cors.map(() => []);
  for (const c of live) for (const e of ["start", "end"]) {
    const j = c[e];
    if (!j || !LN[j.parent]) continue;
    const l = LN[c.id], o = LN[j.parent];
    const i0 = e === "start" ? l.i0 : l.i1, st = e === "start" ? 1 : -1;
    for (const q of [0, 1]) {
      const i = i0 + st * q;
      if (i < 0 || i >= l.n) continue;
      const pr = q ? projectOnChain(cors[j.parent].mid, l.P[i], j.s, 60).pos : j.s;
      const f = Math.max(0, Math.min(o.n - 1.0001, pr / o.h)), a = Math.floor(f), t = f - a;
      const Q = [o.P[a][0] + t * (o.P[a + 1][0] - o.P[a][0]), o.P[a][1] + t * (o.P[a + 1][1] - o.P[a][1])];
      anchors[c.id].push({ i, p: j.parent, j: a, t, l: (Q[0] - l.P[i][0]) * l.N[i][0] + (Q[1] - l.P[i][1]) * l.N[i][1], dot: o.N[a][0] * l.N[i][0] + o.N[a][1] * l.N[i][1] });
    }
  }
  const relaxed = [];
  const K0 = 15e-5, K2 = 1, SWEEPS = 220, LIMIT = 16;
  let maxN = 0;
  for (const c of live) maxN = Math.max(maxN, LN[c.id].n);
  const A0 = new Float64Array(maxN), A1 = new Float64Array(maxN), A2 = new Float64Array(maxN), B = new Float64Array(maxN);
  const ROUNDS = 4;
  const sepOf = (c, k) => {
    const o = LN[k.d];
    return k.side * (k.l + k.dot * (o.x[k.j] * (1 - k.t) + o.x[k.j + 1] * k.t) - LN[c].x[k.i]);
  };
  for (let round = 0; round < ROUNDS; round++) {
    if (round) {
      let any = false;
      for (const c of live) {
        const at2 = /* @__PURE__ */ new Map();
        for (const k of contacts[c.id]) if (k.need - sepOf(c.id, k) > 2.5) (at2.get(k.d) ?? at2.set(k.d, []).get(k.d)).push(k.i);
        if (!at2.size) continue;
        any = true;
        const h = LN[c.id].h;
        for (const k of contacts[c.id]) {
          const v = at2.get(k.d);
          if (!v) continue;
          let m = Infinity;
          for (const i of v) m = Math.min(m, Math.abs(i - k.i));
          k.ease = smooth01(m * h / EASE);
        }
      }
      if (!any) break;
      for (const c of live) {
        LN[c.id].x.fill(0);
        for (const k of contacts[c.id]) if (k.ease !== void 0) {
          if (k.ease < 1) relaxed.push({ c: c.id, d: k.d, p: LN[c.id].P[k.i], by: k.need * (1 - k.ease) });
          k.need *= k.ease;
          delete k.ease;
        }
      }
    }
    for (let sw = 0; sw < SWEEPS; sw++) {
      if (sw % 10 === 0) tick((round + sw / SWEEPS) / ROUNDS);
      const w = Math.min(0.6, 15e-4 * Math.pow(1.045, sw));
      const seq = sw % 2 ? live : [...live].reverse();
      for (const c of seq) {
        const l = LN[c.id], n = l.n, x = l.x;
        if (isLink(c) && sw < SWEEPS - 3) continue;
        if (!contacts[c.id].length && !mirror[c.id].length && !anchors[c.id].length) continue;
        for (let i = 0; i < n; i++) {
          const v = x[i], far = Math.abs(v) > LIMIT;
          A0[i] = K0 + (far ? 0.05 : 0);
          A1[i] = 0;
          A2[i] = 0;
          B[i] = far ? 0.05 * Math.sign(v) * LIMIT : 0;
        }
        for (let i = 1; i < n - 1; i++) {
          A0[i - 1] += K2;
          A0[i] += 4 * K2;
          A0[i + 1] += K2;
          A1[i - 1] -= 2 * K2;
          A1[i] -= 2 * K2;
          A2[i - 1] += K2;
        }
        for (const k of contacts[c.id]) {
          const o = LN[k.d].x;
          const q = k.l + k.dot * (o[k.j] * (1 - k.t) + o[k.j + 1] * k.t);
          if (k.side * (q - x[k.i]) < k.need) {
            A0[k.i] += w;
            B[k.i] += w * (q - k.side * k.need);
          }
        }
        for (const { c: oc, k } of mirror[c.id]) {
          const xo = LN[oc].x[k.i], me = x[k.j] * (1 - k.t) + x[k.j + 1] * k.t;
          if (k.side * (k.l + k.dot * me - xo) >= k.need) continue;
          const tg = (xo + k.side * k.need - k.l) * k.dot, a = 1 - k.t, b = k.t;
          A0[k.j] += w * a * a;
          A0[k.j + 1] += w * b * b;
          A1[k.j] += w * a * b;
          B[k.j] += w * a * tg;
          B[k.j + 1] += w * b * tg;
        }
        for (const a of anchors[c.id]) {
          const o = LN[a.p].x;
          A0[a.i] += 200;
          B[a.i] += 200 * (a.l + a.dot * (o[a.j] * (1 - a.t) + o[a.j + 1] * a.t));
        }
        for (let i = 0; i < n; i++) {
          let d0 = A0[i], d1 = A1[i], b = B[i];
          if (i > 0) {
            const m = A1[i - 1] / A0[i - 1];
            d0 -= m * A1[i - 1];
            d1 -= m * A2[i - 1];
            b -= m * B[i - 1];
          }
          if (i > 1) {
            const m = A2[i - 2] / A0[i - 2];
            d0 -= m * A2[i - 2];
            b -= m * B[i - 2];
          }
          A0[i] = d0;
          A1[i] = d1;
          B[i] = b;
        }
        for (let i = n - 1; i >= 0; i--) {
          let b = B[i];
          if (i + 1 < n) b -= A1[i] * x[i + 1];
          if (i + 2 < n) b -= A2[i] * x[i + 2];
          x[i] = b / A0[i];
        }
      }
    }
  }
  const bad = [];
  const note = (p, by, c, d) => {
    const q = bad.find((b) => dist(b.p, p) < 500);
    if (!q) bad.push({ p, by, c, d });
    else if (by > q.by) {
      q.by = by;
      q.c = c;
      q.d = d;
    }
  };
  for (const c of live) for (const k of contacts[c.id]) {
    const v = k.need - sepOf(c.id, k);
    if (v > 1.5) note(LN[c.id].P[k.i], v, c.id, k.d);
  }
  const run2 = /* @__PURE__ */ new Map();
  for (const q of relaxed) if (q.by > 6) {
    const k = `${q.c}|${q.d}|${Math.round(q.p[0] / 400)}|${Math.round(q.p[1] / 400)}`;
    const o = run2.get(k);
    if (o) o.n++;
    else run2.set(k, { n: 1, p: q.p, c: q.c, d: q.d });
  }
  for (const o of run2.values()) if (o.n > 4) note(o.p, 6, o.c, o.d);
  for (const b of bad.sort((a, b2) => b2.by - a.by)) warnings.push(`Check this: ${cors[b.c].name} and ${cors[b.d].name} cross or run too close together around ${where(b.p)}.`);
  const res = [];
  for (const c of live) {
    const pl = plans[c.id], l = LN[c.id];
    res[c.id] = { step: l.h * pl.chain.total / (c.mid.total || 1), values: Array.from(l.x) };
  }
  return res;
}

// engine/src/engine.ts
var VANILLA_TRACKS = {
  "heavy-metro": { label: "Heavy metro", spacing: 1.435 + 3.81, minTurnRadius: 29, maxSlope: 5.5 },
  "light-rail": { label: "Light rail", spacing: 1.435 + 3.22, minTurnRadius: 25, maxSlope: 7 },
  "commuter-rail": { label: "Commuter rail (electrified)", spacing: 1.435 + 4.27, minTurnRadius: 88, maxSlope: 3.5 },
  "commuter-rail-diesel": { label: "Commuter rail (not electrified)", spacing: 1.435 + 4.27, minTurnRadius: 88, maxSlope: 3.5 }
};
function chooseTrackType(osm2, routeId, ch, S0, S1) {
  const rel = osm2.elements.find((e) => e.type === "relation" && e.id === routeId);
  const route = rel?.tags?.route ?? "";
  if (route === "subway") return { id: "heavy-metro", reason: "route is a metro (route=subway)" };
  if (["light_rail", "tram", "monorail"].includes(route)) return { id: "light-rail", reason: `route=${route}` };
  let yes = 0, no = 0;
  for (let i = 1; i < ch.pts.length; i++) {
    const a = ch.cum[i - 1], b = ch.cum[i];
    if (b <= S0 || a >= S1) continue;
    const e = ch.tags[i]?.electrified;
    if (!e) continue;
    if (e === "no") no += b - a;
    else yes += b - a;
  }
  if (!yes && !no) return { id: "commuter-rail", reason: `route=${route || "train"}, no electrification tags (assumed electrified)` };
  return no > yes ? { id: "commuter-rail-diesel", reason: `route=${route || "train"}, OSM marks it not electrified` } : { id: "commuter-rail", reason: `route=${route || "train"}, OSM marks it electrified` };
}
function makeFrame(lng0, lat0) {
  return { lng0, lat0, kx: Math.cos(lat0 * Math.PI / 180) * 111320, ky: 110574 };
}
var toXY = (f, p) => [(p[0] - f.lng0) * f.kx, (p[1] - f.lat0) * f.ky];
var toLL = (f, q) => [q[0] / f.kx + f.lng0, q[1] / f.ky + f.lat0];
var r6 = (v) => Math.round(v * 1e6) / 1e6;
var rnd = (f, q) => {
  const p = toLL(f, q);
  return [r6(p[0]), r6(p[1])];
};
var dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
var uuid = () => {
  const b = new Uint8Array(16);
  const c = globalThis.crypto;
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = b[6] & 15 | 64;
  b[8] = b[8] & 63 | 128;
  const h = [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
function formatStationName(raw) {
  const plain = raw.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[‐‑–—-]/g, " ");
  return plain.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
}
function romanName(tags) {
  return tags?.["name:en"] || tags?.["name:ja-Latn"] || tags?.["name:ja_rm"] || tags?.name || "";
}
function parseOsm(json) {
  const elements = json?.elements;
  if (!Array.isArray(elements)) throw new Error('This file is not Overpass JSON (no "elements" list).');
  const ways = /* @__PURE__ */ new Map(), nodes = /* @__PURE__ */ new Map();
  for (const e of elements) {
    if (e.type === "way") ways.set(e.id, e);
    if (e.type === "node") nodes.set(e.id, e);
  }
  const rels = elements.filter((e) => e.type === "relation" && Array.isArray(e.members));
  const services = rels.filter((e) => ["train", "subway", "light_rail", "tram", "monorail", "funicular"].includes(e.tags?.route));
  const routes = (services.length ? services : rels.filter((e) => ["railway", "tracks"].includes(e.tags?.route))).map((e) => ({
    id: e.id,
    name: e.tags["name:en"] || e.tags.name || `Relation ${e.id}`,
    ref: e.tags.ref || "",
    from: e.tags.from || "",
    to: e.tags.to || "",
    stopCount: e.members.filter((m) => m.role?.startsWith("stop")).length,
    wayCount: e.members.filter((m) => m.type === "way" && (m.role === "" || m.role === "main")).length
  }));
  return { elements, ways, nodes, routes };
}
function wayRef(m) {
  return typeof m.ref === "number" ? m.ref : parseInt(String(m.ref).replace(/\D/g, ""), 10);
}
var RAIL_KINDS = /* @__PURE__ */ new Set(["rail", "subway", "light_rail", "narrow_gauge", "monorail", "tram", "funicular", "preserved"]);
var Heap = class {
  a = [];
  push(x) {
    const a = this.a;
    a.push(x);
    let i = a.length - 1;
    while (i > 0) {
      const p = i - 1 >> 1;
      if (a[p][0] <= a[i][0]) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    const top = a[0];
    const last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      for (; ; ) {
        const l = 2 * i + 1, r = l + 1;
        let m = i;
        if (l < a.length && a[l][0] < a[m][0]) m = l;
        if (r < a.length && a[r][0] < a[m][0]) m = r;
        if (m === i) break;
        [a[m], a[i]] = [a[i], a[m]];
        i = m;
      }
    }
    return top;
  }
  get size() {
    return this.a.length;
  }
};
var Grid = class {
  constructor(cell) {
    this.cell = cell;
  }
  cells = /* @__PURE__ */ new Map();
  add(item, minLng, minLat, maxLng, maxLat) {
    const c = this.cell;
    for (let x = Math.floor(minLng / c); x <= Math.floor(maxLng / c); x++) for (let y = Math.floor(minLat / c); y <= Math.floor(maxLat / c); y++) {
      const k = `${x},${y}`;
      const l = this.cells.get(k);
      if (l) l.push(item);
      else this.cells.set(k, [item]);
    }
  }
  near(lng, lat, r) {
    const c = this.cell, out = /* @__PURE__ */ new Set();
    for (let x = Math.floor((lng - r) / c); x <= Math.floor((lng + r) / c); x++) for (let y = Math.floor((lat - r) / c); y <= Math.floor((lat + r) / c); y++) for (const it of this.cells.get(`${x},${y}`) ?? []) out.add(it);
    return [...out];
  }
};
var INDEX = /* @__PURE__ */ new WeakMap();
var metres = (a, b) => {
  const k = Math.cos((a[1] + b[1]) / 2 * Math.PI / 180) * 111320;
  return Math.hypot((a[0] - b[0]) * k, (a[1] - b[1]) * 110574);
};
var bboxOf = (ll) => {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  for (const p of ll) {
    if (p[0] < a) a = p[0];
    if (p[1] < b) b = p[1];
    if (p[0] > c) c = p[0];
    if (p[1] > d) d = p[1];
  }
  return [a, b, c, d];
};
function osmIndex(osm2) {
  const have = INDEX.get(osm2);
  if (have) return have;
  const platforms = new Grid(5e-3), rails = new Grid(5e-3), stations = new Grid(0.01), tramStops = new Grid(0.01);
  const relations = /* @__PURE__ */ new Map();
  const net2 = { lng: [], lat: [], vid: /* @__PURE__ */ new Map(), adj: [], wayVerts: /* @__PURE__ */ new Map(), wayTags: /* @__PURE__ */ new Map() };
  const vert = (p) => {
    const k = `${Math.round(p[0] * 1e7)},${Math.round(p[1] * 1e7)}`;
    let i = net2.vid.get(k);
    if (i === void 0) {
      i = net2.lng.length;
      net2.vid.set(k, i);
      net2.lng.push(p[0]);
      net2.lat.push(p[1]);
      net2.adj.push([]);
    }
    return i;
  };
  const addWay = (id, ll, tags) => {
    if (net2.wayVerts.has(id) || ll.length < 2) return;
    const vs = [];
    let prev = -1;
    for (const p of ll) {
      const v = vert(p);
      if (v !== prev) {
        if (prev >= 0) {
          const len = metres([net2.lng[prev], net2.lat[prev]], p);
          net2.adj[prev].push({ to: v, len, way: id });
          net2.adj[v].push({ to: prev, len, way: id });
        }
        vs.push(v);
        prev = v;
      }
    }
    net2.wayVerts.set(id, vs);
    net2.wayTags.set(id, tags ?? {});
  };
  const addStation = (e, ll) => {
    const [a, b, c, d] = bboxOf(ll);
    const lon = (a + c) / 2, lat = (b + d) / 2;
    stations.add({ id: e.id, lon, lat, tags: e.tags }, lon, lat, lon, lat);
  };
  for (const e of osm2.elements) {
    if (e.type === "relation") {
      relations.set(e.id, e);
      const t2 = e.tags ?? {};
      const outer = (e.members ?? []).filter((m) => m.type === "way" && m.role !== "inner" && Array.isArray(m.geometry)).map((m) => m.geometry.filter(Boolean).map((g) => [g.lon, g.lat])).filter((g) => g.length > 1);
      if (outer.length && (t2.railway === "platform" || t2.public_transport === "platform" && !t2.route)) for (const ll2 of outer) {
        const [a2, b2, c2, d2] = bboxOf(ll2);
        platforms.add({ e, ll: ll2 }, a2, b2, c2, d2);
      }
      if (outer.length && ["station", "halt"].includes(t2.railway)) addStation(e, outer.flat());
      continue;
    }
    if (e.type === "node") {
      if (["station", "halt"].includes(e.tags?.railway)) stations.add(e, e.lon, e.lat, e.lon, e.lat);
      if (e.tags?.railway === "tram_stop") tramStops.add(e, e.lon, e.lat, e.lon, e.lat);
      continue;
    }
    if (e.type !== "way" || !e.geometry) continue;
    const t = e.tags ?? {};
    const ll = e.geometry.map((g) => [g.lon, g.lat]);
    const [a, b, c, d] = bboxOf(ll);
    if (t.railway === "platform" || t.public_transport === "platform" || t.railway === "platform_edge") platforms.add({ e, ll }, a, b, c, d);
    if (["station", "halt"].includes(t.railway)) addStation(e, ll);
    if (RAIL_KINDS.has(t.railway)) {
      rails.add({ e, ll }, a, b, c, d);
      addWay(e.id, ll, t);
    }
  }
  for (const r of relations.values()) for (const m of r.members ?? []) if (m.type === "way" && Array.isArray(m.geometry)) addWay(wayRef(m), m.geometry.map((g) => [g.lon, g.lat]), osm2.ways.get(wayRef(m))?.tags ?? {});
  const idx = { platforms, rails, stations, tramStops, relations, net: net2 };
  INDEX.set(osm2, idx);
  return idx;
}
function buildChain(osm2, routeId, frameIn, viaStops = false) {
  const ix = osmIndex(osm2), net2 = ix.net;
  const rel = ix.relations.get(routeId);
  if (!rel) throw new Error("Route not found in the data.");
  const memberIds = new Set(rel.members.filter((m) => m.type === "way" && ["", "main", "forward", "backward"].includes(m.role ?? "")).map(wayRef));
  const memberV = /* @__PURE__ */ new Set();
  for (const id of memberIds) for (const v of net2.wayVerts.get(id) ?? []) memberV.add(v);
  if (!memberV.size) throw new Error(`None of the route's track has geometry. Export with "out geom;".`);
  let lng0 = 0, lat0 = 0;
  for (const v of memberV) {
    lng0 += net2.lng[v];
    lat0 += net2.lat[v];
  }
  const frame = frameIn ?? makeFrame(lng0 / memberV.size, lat0 / memberV.size);
  const xyCache = /* @__PURE__ */ new Map();
  const XY = (v) => {
    let p = xyCache.get(v);
    if (!p) {
      p = toXY(frame, [net2.lng[v], net2.lat[v]]);
      xyCache.set(v, p);
    }
    return p;
  };
  const isMember = (w) => memberIds.has(w);
  const extra = /* @__PURE__ */ new Map();
  const addExtra = (a, b, len) => {
    for (const [x, y] of [[a, b], [b, a]]) (extra.get(x) ?? extra.set(x, []).get(x)).push({ to: y, len, way: -1 });
  };
  const mGrid = /* @__PURE__ */ new Map();
  const C = 400;
  for (const v of memberV) {
    const p = XY(v);
    const k = `${Math.floor(p[0] / C)},${Math.floor(p[1] / C)}`;
    (mGrid.get(k) ?? mGrid.set(k, []).get(k)).push(v);
  }
  const ends = [...memberV].filter((v) => net2.adj[v].filter((e) => isMember(e.way)).length === 1);
  for (const e of ends) {
    const reach = /* @__PURE__ */ new Set([e]);
    let front = [e];
    for (let s = 0; s < 60 && front.length; s++) {
      const nx = [];
      for (const f of front) for (const x of net2.adj[f]) if (isMember(x.way) && !reach.has(x.to)) {
        reach.add(x.to);
        nx.push(x.to);
      }
      front = nx;
    }
    const p = XY(e);
    const cx = Math.floor(p[0] / C), cy = Math.floor(p[1] / C);
    let best = -1, bd = 2e3;
    for (let gx = cx - 5; gx <= cx + 5; gx++) for (let gy = cy - 5; gy <= cy + 5; gy++) for (const j of mGrid.get(`${gx},${gy}`) ?? []) {
      if (reach.has(j)) continue;
      const d = dist(p, XY(j));
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    if (best >= 0) addExtra(e, best, bd);
  }
  const snap = (ll) => {
    const p = toXY(frame, ll);
    const cx = Math.floor(p[0] / C), cy = Math.floor(p[1] / C);
    let best = -1, bd = 250;
    for (let gx = cx - 1; gx <= cx + 1; gx++) for (let gy = cy - 1; gy <= cy + 1; gy++) for (const j of mGrid.get(`${gx},${gy}`) ?? []) {
      const d = dist(p, XY(j));
      if (d < bd) {
        bd = d;
        best = j;
      }
    }
    return best;
  };
  const snapped = [];
  for (const m of rel.members) {
    if (m.type !== "node" || !m.role?.startsWith("stop")) continue;
    const nd = osm2.nodes.get(m.ref);
    const ll = nd ? [nd.lon, nd.lat] : m.lon !== void 0 ? [m.lon, m.lat] : null;
    if (ll) {
      const v = snap(ll);
      if (v >= 0) snapped.push(v);
    }
  }
  let way = snapped.filter((v, i) => i === 0 || v !== snapped[i - 1]);
  if (way.length < 2) {
    const cand = ends.length >= 2 ? ends : [...memberV];
    let bd = -1, s0 = cand[0], s1 = cand[cand.length - 1];
    if (cand.length <= 400) {
      for (const a of cand) for (const b of cand) {
        const d = dist(XY(a), XY(b));
        if (d > bd) {
          bd = d;
          s0 = a;
          s1 = b;
        }
      }
    } else {
      for (const a of cand) {
        const d = dist(XY(a), XY(cand[0]));
        if (d > bd) {
          bd = d;
          s0 = a;
        }
      }
      bd = -1;
      for (const b of cand) {
        const d = dist(XY(b), XY(s0));
        if (d > bd) {
          bd = d;
          s1 = b;
        }
      }
    }
    way = [s0, s1];
  }
  const costOf = (e) => e.len * (e.way === -1 ? 20 : isMember(e.way) ? 1 : 4);
  const edgesOf = (v) => {
    const x = extra.get(v);
    return x ? [...net2.adj[v], ...x] : net2.adj[v];
  };
  const turnCost = (p, v, w, strict) => {
    const P = XY(p), Q = XY(v), R = XY(w);
    const dx = Q[0] - P[0], dy = Q[1] - P[1], ex = R[0] - Q[0], ey = R[1] - Q[1];
    const c = (dx * ex + dy * ey) / ((Math.hypot(dx, dy) || 1) * (Math.hypot(ex, ey) || 1));
    if (c >= 0.5) return 0;
    if (c < -0.5) return strict ? Infinity : 5e3;
    return 3e3;
  };
  const leg = (src, dst, prev, strict) => {
    const goal = XY(dst);
    const best = /* @__PURE__ */ new Map();
    const h = new Heap();
    const states = [];
    const H = (v) => dist(XY(v), goal) * 0.95;
    for (const e of edgesOf(src)) {
      const tc = prev >= 0 ? turnCost(prev, src, e.to, strict) : 0;
      if (!isFinite(tc)) continue;
      const g = costOf(e) + tc;
      const k = `${src}>${e.to}`;
      if (g >= (best.get(k) ?? Infinity)) continue;
      best.set(k, g);
      states.push({ v: e.to, p: src, e, g, prev: -1 });
      h.push([g + H(e.to), states.length - 1]);
    }
    let pops = 0;
    while (h.size) {
      const [, si] = h.pop();
      const s = states[si];
      if (s.g > (best.get(`${s.p}>${s.v}`) ?? Infinity)) continue;
      if (++pops > 2e6) return null;
      if (s.v === dst) {
        const path2 = [];
        const edges = [];
        for (let i = si; i >= 0; i = states[i].prev) {
          path2.push(states[i].v);
          edges.push(states[i].e);
        }
        path2.push(src);
        return { path: path2.reverse(), edges: edges.reverse() };
      }
      for (const e of edgesOf(s.v)) {
        if (e.to === s.p) continue;
        const tc = turnCost(s.p, s.v, e.to, strict);
        if (!isFinite(tc)) continue;
        const nk = `${s.v}>${e.to}`, ng = s.g + costOf(e) + tc;
        if (ng < (best.get(nk) ?? Infinity)) {
          best.set(nk, ng);
          states.push({ v: e.to, p: s.v, e, g: ng, prev: si });
          h.push([ng + H(e.to), states.length - 1]);
        }
      }
    }
    return null;
  };
  const first = way[0], last = way[way.length - 1];
  const loop = way.length >= 4 && dist(XY(first), XY(last)) < 800;
  const targets = loop ? [way[Math.floor(way.length / 3)], way[Math.floor(2 * way.length / 3)], last] : [last];
  const found = { path: [first], edges: [] };
  const run2 = (list) => {
    found.path = [first];
    found.edges = [];
    for (const tg of list) {
      const cur = found.path[found.path.length - 1];
      if (cur === tg) continue;
      const prev = found.path.length > 1 ? found.path[found.path.length - 2] : -1;
      const r = leg(cur, tg, prev, false) ?? leg(cur, tg, -1, false);
      if (!r) continue;
      for (let i = 1; i < r.path.length; i++) found.path.push(r.path[i]);
      for (const e of r.edges) found.edges.push(e);
    }
  };
  run2(targets);
  if (viaStops && !loop && found.path.length > 1) {
    const at2 = /* @__PURE__ */ new Map();
    found.path.forEach((v, i) => at2.set(v, i));
    const cells = /* @__PURE__ */ new Map();
    found.path.forEach((v, i) => {
      const p = XY(v);
      const k = `${Math.floor(p[0] / 500)},${Math.floor(p[1] / 500)}`;
      (cells.get(k) ?? cells.set(k, []).get(k)).push(i);
    });
    const missed = [];
    for (const v of new Set(way)) {
      if (at2.has(v)) continue;
      const p = XY(v);
      let best = Infinity, bi = 0;
      for (let i = 1; i < found.path.length; i++) {
        const a = XY(found.path[i - 1]), b = XY(found.path[i]);
        const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
        const d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
        if (d < best) {
          best = d;
          bi = i;
        }
      }
      if (best > 100 && best < 4e3) missed.push({ v, i: bi });
    }
    if (missed.length && missed.length <= 12) {
      const keep = { path: found.path, edges: found.edges };
      missed.sort((a, b) => a.i - b.i);
      run2([...missed.map((m) => m.v), ...targets]);
      if (found.path[found.path.length - 1] !== last) {
        found.path = keep.path;
        found.edges = keep.edges;
      }
    }
  }
  if (found.path.length < 2) throw new Error("Could not trace this route through the track in the data. Part of the line may be outside the exported area.");
  const tagOf = (e) => e && e.way !== -1 ? net2.wayTags.get(e.way) ?? {} : {};
  const pts = [XY(found.path[0])];
  const tags = [tagOf(found.edges[0])];
  const wayIds = [found.edges[0]?.way ?? -1];
  const cum = [0];
  const gaps = [];
  for (let i = 1; i < found.path.length; i++) {
    const e = found.edges[i - 1];
    pts.push(XY(found.path[i]));
    tags.push(tagOf(e));
    wayIds.push(e?.way ?? -1);
    cum.push(cum[i - 1] + dist(pts[i], pts[i - 1]));
    if (e?.way === -1) gaps.push(cum[i - 1]);
  }
  return { frame, pts, cum, tags, total: cum[cum.length - 1], gaps, wayIds, verts: found.path };
}
function reframeChain(ch, frame) {
  const pts = ch.pts.map((p) => toXY(frame, toLL(ch.frame, p)));
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i], pts[i - 1]));
  const scale = ch.total ? cum[cum.length - 1] / ch.total : 1;
  return { frame, pts, cum, tags: ch.tags, total: cum[cum.length - 1], gaps: ch.gaps.map((g) => g * scale), wayIds: ch.wayIds };
}
function chainPointLL2(ch, s) {
  let lo = 0, hi = ch.cum.length - 1;
  while (hi - lo > 1) {
    const m = lo + hi >> 1;
    if (ch.cum[m] <= s) lo = m;
    else hi = m;
  }
  const L = ch.cum[hi] - ch.cum[lo];
  const t = L ? Math.max(0, Math.min(1, (s - ch.cum[lo]) / L)) : 0;
  return toLL(ch.frame, [ch.pts[lo][0] + t * (ch.pts[hi][0] - ch.pts[lo][0]), ch.pts[lo][1] + t * (ch.pts[hi][1] - ch.pts[lo][1])]);
}
function projectOnChain(ch, p, near, window = 400) {
  let i0 = 0, i1 = ch.pts.length - 1;
  if (near !== void 0) {
    let lo = 0, hi = ch.cum.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (ch.cum[m] <= near - window) lo = m;
      else hi = m;
    }
    i0 = lo;
    lo = 0;
    hi = ch.cum.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (ch.cum[m] <= near + window) lo = m;
      else hi = m;
    }
    i1 = Math.min(ch.pts.length - 1, hi);
  }
  let best = { off: Infinity, pos: 0, side: 0 };
  for (let i = i0; i < i1; i++) {
    const a = ch.pts[i], b = ch.pts[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const L2 = dx * dx + dy * dy;
    const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
    const q = [a[0] + t * dx, a[1] + t * dy];
    const d = dist(p, q);
    if (d < best.off) best = { off: d, pos: ch.cum[i] + t * Math.sqrt(L2), side: Math.sign(dx * (p[1] - a[1]) - dy * (p[0] - a[0])) };
  }
  return best;
}
function listStops(osm2, routeId, ch) {
  const ix = osmIndex(osm2);
  const rel = ix.relations.get(routeId);
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const street = rel.tags?.route === "tram" || rel.tags?.route === "funicular";
  const list = [];
  for (const m of rel.members) if (m.type === "node" && (m.role?.startsWith("stop") || m.role === "station")) {
    const n = osm2.nodes.get(m.ref) ?? (m.lon !== void 0 ? { id: m.ref, lon: m.lon, lat: m.lat, tags: {} } : null);
    if (n) list.push(n);
  }
  if (list.length < 2) {
    const got = /* @__PURE__ */ new Set();
    const grid = street ? ix.tramStops : ix.stations;
    for (let s = 0; s <= ch.total; s += 100) {
      const p = chainPointLL2(ch, s);
      for (const n of grid.near(p[0], p[1], 2e-3)) if (!got.has(n) && projectOnChain(ch, toXY(ch.frame, [n.lon, n.lat]), s, 300).off < (street ? 15 : 40)) {
        got.add(n);
        list.push(n);
      }
    }
  }
  for (const n of list) {
    let best = null, bd = street ? 120 : 400;
    if (!(street && n.tags?.name)) for (const s of (street ? ix.tramStops : ix.stations).near(n.lon, n.lat, 6e-3)) {
      const d = metres([s.lon, s.lat], [n.lon, n.lat]);
      if (d < bd) {
        bd = d;
        best = s;
      }
    }
    if (street && !best && !n.tags?.name) {
      bd = 250;
      for (const s of ix.stations.near(n.lon, n.lat, 4e-3)) {
        const d = metres([s.lon, s.lat], [n.lon, n.lat]);
        if (d < bd) {
          bd = d;
          best = s;
        }
      }
    }
    const tags = { ...n.tags ?? {}, ...best?.tags ?? {} };
    const key = street && tags.name ? `tram ${tags.name}` : String(best?.id ?? n.id);
    if (seen.has(key)) continue;
    seen.add(key);
    const pr = projectOnChain(ch, toXY(ch.frame, [n.lon, n.lat]));
    const rn = romanName(tags);
    out.push({ key, name: rn ? formatStationName(rn) : `Unnamed stop ${out.length + 1}`, nameJa: tags.name ?? "", source: best ? `station ${best.id}` : `stop ${n.id}`, pos: pr.pos, lngLat: [n.lon, n.lat], off: pr.off });
  }
  return out.sort((a, b) => a.pos - b.pos);
}
function platformsNear(osm2, ch, pos) {
  const res = [];
  const at2 = chainPointLL2(ch, pos);
  const half = ch.half ? ch.half[Math.max(0, Math.min(ch.half.length - 1, Math.round(pos / (ch.total || 1) * (ch.half.length - 1))))] : -1;
  for (const { e, ll: g } of osmIndex(osm2).platforms.near(at2[0], at2[1], 3e-3)) {
    const P = g.map((q) => toXY(ch.frame, q));
    let L = 0;
    for (let i = 1; i < P.length; i++) L += dist(P[i], P[i - 1]);
    const closed = g[0][0] === g[g.length - 1][0] && g[0][1] === g[g.length - 1][1];
    let width = 0;
    if (closed) {
      L /= 2;
      let A = 0;
      for (let i = 0; i < P.length - 1; i++) A += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1];
      width = Math.abs(A / 2) / Math.max(L, 1);
    }
    const prs = (closed ? P.slice(0, -1) : P).map((q) => projectOnChain(ch, q, pos, 500));
    const lat = prs.map((q) => q.side * q.off).sort((a, b) => a - b);
    const ppos = prs.reduce((s, q) => s + q.pos, 0) / prs.length;
    const mid = lat.length % 2 ? lat[(lat.length - 1) / 2] : (lat[lat.length / 2 - 1] + lat[lat.length / 2]) / 2;
    if (half >= 0 && Math.abs(Math.abs(mid) - half) > width / 2 + 6 && Math.abs(mid) > half) continue;
    if (Math.abs(ppos - pos) < 150 && Math.min(...prs.map((q) => q.off)) < 40) res.push({ length: L, pos: ppos, lateral: mid, width, id: e.id });
  }
  return res;
}
function tracksAcross(osm2, ch, pos) {
  const lats = [];
  const at2 = chainPointLL2(ch, pos);
  for (const { e, ll } of osmIndex(osm2).rails.near(at2[0], at2[1], 15e-4)) {
    if (e.tags?.railway !== "rail" && e.tags?.railway !== "subway" && e.tags?.railway !== "light_rail" && e.tags?.railway !== "narrow_gauge") continue;
    const pr = ll.map((q) => projectOnChain(ch, toXY(ch.frame, q), pos, 300));
    for (let i = 0; i < pr.length - 1; i++) {
      const a = pr[i], b = pr[i + 1];
      if ((a.pos - pos) * (b.pos - pos) > 0 || a.pos === b.pos) continue;
      const f = (pos - a.pos) / (b.pos - a.pos);
      const la = a.side * a.off, lb = b.side * b.off;
      const v = la + f * (lb - la);
      if (Math.abs(v) < 30) {
        lats.push(v);
        break;
      }
    }
  }
  lats.sort((a, b) => a - b);
  const out = [];
  for (const v of lats) if (!out.length || v - out[out.length - 1] > 1.5) out.push(v);
  return out;
}
function stationLateral(osm2, ch, pl) {
  const served = /* @__PURE__ */ new Set();
  for (const p of pl) {
    const across = tracksAcross(osm2, ch, p.pos);
    const reach = p.width > 0 ? p.width / 2 + 5 : 6.5;
    for (const tl of across) if (Math.abs(tl - p.lateral) <= reach) served.add(tl);
  }
  if (served.size) {
    const v = [...served];
    return (Math.min(...v) + Math.max(...v)) / 2;
  }
  return 0;
}
function scissorsLength(opts) {
  const r = VANILLA_TRACKS[opts.trackType]?.minTurnRadius ?? 0;
  return Math.max(40, Math.ceil(Math.PI * Math.sqrt(opts.spacing * r / 2)));
}
function planLine(osm2, opts) {
  const ch = buildChain(osm2, opts.routeId);
  const stops = listStops(osm2, opts.routeId, ch);
  const [i0, i1] = [Math.min(opts.fromStop, opts.toStop), Math.max(opts.fromStop, opts.toStop)];
  const chosen = stops.slice(i0, i1 + 1);
  if (chosen.length < 2) throw new Error("Pick two different stations.");
  const plan = planFromChain(osm2, ch, chosen, opts, { terminusStart: true, terminusEnd: true, requireStations: true });
  plan.stops = stops;
  return plan;
}
function planFromChain(osm2, ch, chosen, opts, ends) {
  const warnings = [];
  const stations = chosen.map((s) => {
    const pl = platformsNear(osm2, ch, s.pos);
    let length = opts.defaultStationLength, centre = s.pos, lateral = 0, src = "none (default length)";
    if (pl.length) {
      length = Math.max(...pl.map((p) => p.length));
      centre = pl.reduce((a, p) => a + p.pos, 0) / pl.length;
      if (opts.centreOnPlatforms) lateral = stationLateral(osm2, ch, pl);
      src = `${pl.length} platform${pl.length > 1 ? "s" : ""}`;
    }
    length = Math.round(Math.max(opts.minStationLength, Math.min(opts.maxStationLength, length)));
    return { name: s.name, nameJa: s.nameJa, key: s.key, centre, length, a: centre - length / 2, b: centre + length / 2, lateral, platformSource: src, level: 0 };
  });
  const lo = ends.terminusStart ? 0 : 40, hi = ch.total - (ends.terminusEnd ? 0 : 40);
  for (const s of stations) {
    if (s.a < lo) {
      const d = lo - s.a;
      s.a += d;
      s.b += d;
      s.centre += d;
    }
    if (s.b > hi) {
      const d = s.b - hi;
      s.a -= d;
      s.b -= d;
      s.centre -= d;
    }
  }
  const kept = stations.filter((s) => s.a >= lo - 1e-6 && s.b <= hi + 1e-6);
  for (let k = 1; k < kept.length; k++) {
    if (kept[k].a < kept[k - 1].b + 30) warnings.push(`${kept[k - 1].name} and ${kept[k].name} overlap or nearly touch; check their lengths.`);
  }
  if (ends.requireStations && kept.length < 2) throw new Error("The line needs at least two stations.");
  const trim = kept.length > (ends.requireStations ? 0 : 1);
  const S0 = ends.terminusStart && trim ? Math.max(0, kept[0].a) : 0;
  const S1 = ends.terminusEnd && trim ? Math.min(ch.total, kept[kept.length - 1].b) : ch.total;
  for (const g of ch.gaps) if (g > S0 && g < S1) warnings.push(`No track is mapped for part of the line around ${Math.round((g - S0) / 10) / 100} km; it is bridged with a straight line.`);
  const choice = opts.trackType === "auto" || !VANILLA_TRACKS[opts.trackType] ? chooseTrackType(osm2, opts.routeId, ch, S0, S1) : { id: opts.trackType, reason: "chosen by you" };
  const tt = VANILLA_TRACKS[choice.id];
  opts = { ...opts, trackType: choice.id, spacing: tt.spacing, maxGrade: Math.min(opts.maxGrade, tt.maxSlope) };
  const features = [];
  let cur = null;
  for (let i = 1; i < ch.pts.length; i++) {
    const t = ch.tags[i];
    const kind = t.tunnel === "yes" || t.tunnel === "building_passage" ? "tunnel" : t.bridge && t.bridge !== "no" ? "bridge" : null;
    const a = ch.cum[i - 1], b = ch.cum[i];
    if (b <= S0 || a >= S1) {
      cur = null;
      continue;
    }
    if (kind && cur && cur.kind === kind && Math.abs(cur.end - a) < 1e-6) {
      cur.end = Math.min(b, S1);
      cur.length = cur.end - cur.start;
      continue;
    }
    if (kind) {
      const nm = t["tunnel:name:en"] || t["bridge:name:en"] || t["tunnel:name"] || t["bridge:name"] || "";
      cur = { id: uuid(), kind, start: Math.max(a, S0), end: Math.min(b, S1), length: 0, label: nm, osmLevel: kind === "bridge" ? opts.bridgeLevel : opts.tunnelLevel, level: kind === "bridge" ? opts.bridgeLevel : opts.tunnelLevel };
      cur.length = cur.end - cur.start;
      features.push(cur);
    } else cur = null;
  }
  const scissors = [];
  if (opts.scissorsAtEnds && kept.length) {
    const len = scissorsLength(opts);
    const f = kept[0], l = kept[kept.length - 1];
    if (ends.terminusStart && f.b + 20 + len < S1 - 20) scissors.push({ a: f.b + 20, b: f.b + 20 + len, level: 0 });
    if (ends.terminusEnd && l.a - 20 - len > S0 + 20 && (kept.length > 1 || !ends.terminusStart)) scissors.push({ a: l.a - 20 - len, b: l.a - 20, level: 0 });
  }
  return { options: opts, trackReason: choice.reason, chain: ch, stops: chosen, S0, S1, stations: kept, features, scissors, warnings };
}
function addCrossings(plan, existingTracks) {
  const ch = plan.chain;
  const seg = [];
  for (let i = 0; i < ch.pts.length - 1; i++) if (ch.cum[i + 1] > plan.S0 && ch.cum[i] < plan.S1) seg.push([ch.pts[i], ch.pts[i + 1], ch.cum[i], ch.cum[i + 1]]);
  if (!seg.length) return;
  const minx = Math.min(...seg.map((s) => Math.min(s[0][0], s[1][0]))) - 50, maxx = Math.max(...seg.map((s) => Math.max(s[0][0], s[1][0]))) + 50;
  const miny = Math.min(...seg.map((s) => Math.min(s[0][1], s[1][1]))) - 50, maxy = Math.max(...seg.map((s) => Math.max(s[0][1], s[1][1]))) + 50;
  const SC = 100, segAt = /* @__PURE__ */ new Map();
  seg.forEach((q, k) => {
    for (let x = Math.floor(Math.min(q[0][0], q[1][0]) / SC); x <= Math.floor(Math.max(q[0][0], q[1][0]) / SC); x++) for (let y = Math.floor(Math.min(q[0][1], q[1][1]) / SC); y <= Math.floor(Math.max(q[0][1], q[1][1]) / SC); y++) {
      const c = `${x},${y}`;
      const l = segAt.get(c);
      if (l) l.push(k);
      else segAt.set(c, [k]);
    }
  });
  const segsBy = (a, b) => {
    const o = /* @__PURE__ */ new Set();
    for (let x = Math.floor(Math.min(a[0], b[0]) / SC); x <= Math.floor(Math.max(a[0], b[0]) / SC); x++) for (let y = Math.floor(Math.min(a[1], b[1]) / SC); y <= Math.floor(Math.max(a[1], b[1]) / SC); y++) for (const k of segAt.get(`${x},${y}`) ?? []) o.add(k);
    return o;
  };
  const hits = [];
  const shallow = [];
  for (const t of existingTracks) {
    const P = t.coords.map((c) => toXY(ch.frame, c));
    if (!P.some((p) => p[0] > minx && p[0] < maxx && p[1] > miny && p[1] < maxy)) continue;
    let tl = 0;
    const tc = [0];
    for (let i = 1; i < P.length; i++) {
      tl += dist(P[i], P[i - 1]);
      tc.push(tl);
    }
    for (let j = 0; j < P.length - 1; j++) for (const k of segsBy(P[j], P[j + 1])) {
      const s = seg[k];
      const x = intersect(s[0], s[1], P[j], P[j + 1]);
      if (!x) continue;
      const along = tc[j] + x.u * (tc[j + 1] - tc[j]);
      const elev = t.startElevation + (t.endElevation - t.startElevation) * (tl ? along / tl : 0);
      const a1 = Math.atan2(s[1][1] - s[0][1], s[1][0] - s[0][0]), a2 = Math.atan2(P[j + 1][1] - P[j][1], P[j + 1][0] - P[j][0]);
      let ang = Math.abs(a1 - a2) % Math.PI;
      if (ang > Math.PI / 2) ang = Math.PI - ang;
      const at2 = s[2] + x.t * (s[3] - s[2]);
      if (ang < 15 * Math.PI / 180) {
        shallow.push(at2);
        continue;
      }
      hits.push({ pos: at2, elev, half: 15 + 3 * plan.options.spacing / Math.max(Math.tan(ang), 0.25) });
    }
  }
  hits.sort((a, b) => a.pos - b.pos);
  const merged = [];
  for (const h of hits) {
    const last = merged[merged.length - 1];
    if (last && h.pos - last.pos < 40) {
      last.elev = Math.max(last.elev, h.elev);
      last.half = Math.max(last.half, h.half + (h.pos - last.pos));
      last.n++;
    } else merged.push({ ...h, n: 1 });
  }
  if (shallow.length) {
    shallow.sort((a2, b2) => a2 - b2);
    let a = shallow[0], b = shallow[0];
    const flush = () => plan.warnings.push(`Existing track runs alongside the new line around ${Math.round((a - plan.S0) / 10) / 100}\u2013${Math.round((b - plan.S0) / 10) / 100} km. It is left alone; check for overlap.`);
    for (const v of shallow.slice(1)) {
      if (v - b > 300) {
        flush();
        a = v;
      }
      b = v;
    }
    flush();
  }
  const G = plan.options.maxGrade / 100;
  const fixed = [
    ...plan.stations.map((s) => ({ a: s.a, b: s.b, level: s.level })),
    ...plan.scissors,
    ...plan.attachStart ? [{ a: plan.S0, b: plan.S0, level: plan.attachStart.level }] : [],
    ...plan.attachEnd ? [{ a: plan.S1, b: plan.S1, level: plan.attachEnd.level }] : []
  ];
  const fits = (lo, hi, level) => fixed.every((e) => {
    const gap = Math.max(0, e.a - hi, lo - e.b);
    return gap * G + 1e-6 >= Math.abs(level - e.level);
  });
  for (const m of merged) {
    const inEl = plan.stations.some((s) => m.pos > s.a - 15 && m.pos < s.b + 15) || plan.scissors.some((s) => m.pos > s.a - 15 && m.pos < s.b + 15);
    if (inEl) {
      plan.warnings.push(Math.abs(m.elev) < 0.5 ? `Existing track crosses the new line inside a station or crossover at ${Math.round((m.pos - plan.S0) / 10) / 100} km; it is a level crossing at 0 m.` : `Existing track at ${Math.round(m.elev)} m crosses the new line inside a station or crossover at ${Math.round((m.pos - plan.S0) / 10) / 100} km; a level crossing needs both at 0 m, so this one cannot be built cleanly.`);
      continue;
    }
    const inF = plan.features.find((f) => f.kind !== "crossing" && m.pos >= f.start - 5 && m.pos <= f.end + 5);
    const over = inF ? inF.kind === "bridge" : m.elev <= 0;
    const cl = plan.options.crossingClearance;
    const tries = [Math.round(m.elev + (over ? cl : -cl)), Math.round(m.elev + (over ? -cl : cl))];
    const level = tries.find((l) => fits(m.pos - m.half, m.pos + m.half, l));
    if (level === void 0) {
      if (Math.abs(m.elev) < 0.5) {
        plan.warnings.push(`No room to go over or under the track crossing at ${Math.round((m.pos - plan.S0) / 10) / 100} km; it is a level crossing at 0 m.`);
        plan.features.push({ id: uuid(), kind: "crossing", start: m.pos - 20, end: m.pos + 20, length: 40, label: "level crossing (0 m)", osmLevel: 0, level: 0, existingElevation: m.elev });
        fixed.push({ a: m.pos - 20, b: m.pos + 20, level: 0 });
      } else plan.warnings.push(`No room to go over or under the track crossing at ${Math.round((m.pos - plan.S0) / 10) / 100} km, and that track is at ${Math.round(m.elev)} m, so it cannot be a level crossing at 0 m either.`);
      continue;
    }
    plan.features.push({ id: uuid(), kind: "crossing", start: m.pos - m.half, end: m.pos + m.half, length: 2 * m.half, label: `crosses existing track at ${Math.round(m.elev)} m`, osmLevel: level, level, existingElevation: m.elev });
    fixed.push({ a: m.pos - m.half, b: m.pos + m.half, level });
  }
  plan.features.sort((a, b) => a.start - b.start);
}
function intersect(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]];
  const den = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(den) < 1e-12) return null;
  const t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den, u = ((c[0] - a[0]) * r[1] - (c[1] - a[1]) * r[0]) / den;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { t, u } : null;
}
function generate(plan) {
  const o = plan.options, ch = plan.chain, F = ch.frame;
  const HALF = o.spacing / 2, STEP2 = 1, G = o.maxGrade / 100 * STEP2;
  const S0 = plan.S0, S1 = plan.S1;
  const N = Math.floor((S1 - S0) / STEP2) + 1;
  const grid = Array.from({ length: N }, (_, i) => i === N - 1 ? S1 : S0 + i * STEP2);
  const idx = (s) => Math.max(0, Math.min(N - 1, Math.round((s - S0) / STEP2)));
  let seg = 0;
  const raw = grid.map((s) => {
    while (seg < ch.cum.length - 2 && ch.cum[seg + 1] < s) seg++;
    const L = ch.cum[seg + 1] - ch.cum[seg];
    const t = L ? (s - ch.cum[seg]) / L : 0;
    return [ch.pts[seg][0] + t * (ch.pts[seg + 1][0] - ch.pts[seg][0]), ch.pts[seg][1] + t * (ch.pts[seg + 1][1] - ch.pts[seg][1])];
  });
  const K = Math.ceil(3 * o.smoothing / STEP2);
  const w = Array.from({ length: 2 * K + 1 }, (_, k) => Math.exp(-0.5 * ((k - K) * STEP2 / Math.max(o.smoothing, 0.1)) ** 2));
  const sm = raw.map((_, i) => {
    let x = 0, y = 0, sw = 0;
    for (let k = -K; k <= K; k++) {
      const j = i + k;
      let q;
      if (j < 0) {
        const m = raw[Math.min(N - 1, -j)];
        q = [2 * raw[0][0] - m[0], 2 * raw[0][1] - m[1]];
      } else if (j >= N) {
        const m = raw[Math.max(0, 2 * (N - 1) - j)];
        q = [2 * raw[N - 1][0] - m[0], 2 * raw[N - 1][1] - m[1]];
      } else q = raw[j];
      x += w[k + K] * q[0];
      y += w[k + K] * q[1];
      sw += w[k + K];
    }
    return [x / sw, y / sw];
  });
  const tan = (arr, i) => {
    const a = arr[Math.max(0, i - 3)], b = arr[Math.min(N - 1, i + 3)];
    const L = dist(a, b) || 1;
    return [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
  };
  const lat = new Array(N).fill(0);
  const st = plan.stations;
  const smooth = (u) => u * u * (3 - 2 * u);
  for (let k = 0; k < st.length; k++) {
    const s = st[k];
    const prevGap = k > 0 ? s.a - st[k - 1].b : Infinity, nextGap = k < st.length - 1 ? st[k + 1].a - s.b : Infinity;
    const Tin = Math.min(200, prevGap / 2), Tout = Math.min(200, nextGap / 2);
    for (let i = idx(s.a - Tin); i <= idx(s.b + Tout); i++) {
      const p = grid[i];
      let f = 1;
      if (p < s.a) f = smooth(Math.max(0, 1 - (s.a - p) / Tin));
      else if (p > s.b) f = smooth(Math.max(0, 1 - (p - s.b) / Tout));
      lat[i] += f * s.lateral;
    }
  }
  if (plan.shift) {
    const { step, values } = plan.shift;
    if (values.length > 1) for (let i = 0; i < N; i++) {
      const f = grid[i] / step;
      const k = Math.max(0, Math.min(values.length - 2, Math.floor(f)));
      const u = Math.max(0, Math.min(1, f - k));
      const v1 = values[k], v2 = values[k + 1], v0 = values[k - 1] ?? 2 * v1 - v2, v3 = values[k + 2] ?? 2 * v2 - v1;
      lat[i] += v1 + 0.5 * u * (v2 - v0 + u * (2 * v0 - 5 * v1 + 4 * v2 - v3 + u * (3 * (v1 - v2) + v3 - v0)));
    }
  }
  const cl = sm.map((p, i) => {
    const t = tan(sm, i);
    return [p[0] - t[1] * lat[i], p[1] + t[0] * lat[i]];
  });
  const centre = (s) => {
    const f = (s - S0) / STEP2;
    const i = Math.max(0, Math.min(N - 2, Math.floor(f)));
    const t = f - i;
    return { p: [cl[i][0] + t * (cl[i + 1][0] - cl[i][0]), cl[i][1] + t * (cl[i + 1][1] - cl[i][1])], i };
  };
  const lane = (s, side, off = HALF) => {
    const { p, i } = centre(s);
    const t = tan(cl, i);
    return [p[0] - side * off * t[1], p[1] + side * off * t[0]];
  };
  const hard = new Array(N).fill(null);
  const elems = [
    ...st.map((s) => ({ kind: "station", a: s.a, b: s.b, level: s.level, st: s })),
    ...plan.scissors.map((s) => ({ kind: "scissors", a: s.a, b: s.b, level: s.level }))
  ].sort((a, b) => a.a - b.a);
  for (const e of elems) for (let i = idx(e.a); i <= idx(e.b); i++) hard[i] = e.level;
  const zeros = plan.zeroAt ?? [];
  const tooClose = (f) => f.level !== 0 && zeros.some((s) => Math.max(0, f.start - (s + 20), s - 20 - f.end) * (G / STEP2) < Math.abs(f.level));
  for (const f of plan.features) if (f.kind === "crossing" && !tooClose(f)) {
    for (let i = idx(f.start); i <= idx(f.end); i++) if (hard[i] === null || !elems.some((e) => i >= idx(e.a) && i <= idx(e.b))) hard[i] = f.level;
  }
  if (plan.attachStart) hard[0] = plan.attachStart.level;
  if (plan.attachEnd) hard[N - 1] = plan.attachEnd.level;
  for (const s of plan.zeroAt ?? []) for (let i = idx(s - 20); i <= idx(s + 20); i++) hard[i] = 0;
  const kindAt = new Array(N).fill("G");
  const want = new Array(N).fill(0);
  for (const f of plan.features) if (f.kind !== "crossing") for (let i = idx(f.start); i <= idx(f.end); i++) {
    want[i] = f.level;
    kindAt[i] = f.kind === "bridge" ? "B" : "T";
  }
  const cone = (vals, lower) => {
    const out = [...vals];
    for (let i = 1; i < N; i++) out[i] = lower ? Math.max(out[i], out[i - 1] - G) : Math.min(out[i], out[i - 1] + G);
    for (let i = N - 2; i >= 0; i--) out[i] = lower ? Math.max(out[i], out[i + 1] - G) : Math.min(out[i], out[i + 1] + G);
    return out;
  };
  const INF = 1e9;
  const Lh = cone(hard.map((h) => h === null ? -INF : h), true), Uh = cone(hard.map((h) => h === null ? INF : h), false);
  const Lf = cone(want.map((v, i) => v > 0 && hard[i] === null ? v : -INF), true);
  const Uf = cone(want.map((v, i) => v < 0 && hard[i] === null ? v : INF), false);
  const z = new Array(N).fill(0);
  for (let i = 0; i < N; i++) {
    if (hard[i] !== null) {
      z[i] = hard[i];
      continue;
    }
    let lo = Math.max(Lf[i], Lh[i]), hi = Math.min(Uf[i], Uh[i]);
    lo = Math.min(lo, Uh[i]);
    hi = Math.max(hi, Lh[i]);
    const v = lo > hi ? (lo + hi) / 2 : Math.min(Math.max(0, lo), hi);
    z[i] = Math.min(Math.max(v, Lh[i]), Uh[i]);
  }
  for (let r = 0; r < 3; r++) {
    for (let i = 1; i < N; i++) if (hard[i] === null) z[i] = Math.min(Math.max(z[i], z[i - 1] - G), z[i - 1] + G);
    for (let i = N - 2; i >= 0; i--) if (hard[i] === null) z[i] = Math.min(Math.max(z[i], z[i + 1] - G), z[i + 1] + G);
  }
  const req = /* @__PURE__ */ new Set([0, N - 1]);
  for (const e of elems) {
    req.add(idx(e.a));
    req.add(idx(e.b));
  }
  for (const f of plan.features) if (f.kind === "crossing") {
    req.add(Math.max(0, idx(f.start)));
    req.add(idx(f.end));
  }
  const breakIdx = (plan.breaks ?? []).filter((s) => s > S0 && s < S1).map(idx);
  for (const r of [...req]) if (elems.some((e) => idx(e.a) < r && r < idx(e.b))) req.delete(r);
  for (const b of breakIdx) req.add(b);
  for (const s of plan.zeroAt ?? []) for (const e of [s - 20, s + 20]) {
    const i = idx(e);
    if (i > 0 && i < N - 1 && !elems.some((x) => idx(x.a) < i && i < idx(x.b))) req.add(i);
  }
  const opt = [];
  for (let i = 1; i < N; i++) if (Math.floor(z[i - 1] + 1e-9) !== Math.floor(z[i] + 1e-9)) {
    const k = Math.floor(Math.max(z[i - 1], z[i]) + 1e-9);
    opt.push(Math.abs(z[i] - k) <= Math.abs(z[i - 1] - k) ? i : i - 1);
  }
  for (let i = 1; i < N - 1; i++) if (Math.abs(z[i + 1] - z[i] - (z[i] - z[i - 1])) > 1e-6) opt.push(i);
  const inside = (i) => elems.some((e) => idx(e.a) < i && i < idx(e.b));
  const kept = [...req].sort((a, b) => a - b);
  for (const p of opt.sort((a, b) => a - b)) {
    if (inside(p)) continue;
    if (kept.every((k) => Math.abs(p - k) >= 15)) {
      kept.push(p);
      kept.sort((a, b) => a - b);
    }
  }
  const bps = [kept[0]];
  for (const b of kept.slice(1)) {
    const whole = elems.some((e) => idx(e.a) === bps[bps.length - 1] && idx(e.b) === b);
    while (!whole && (b - bps[bps.length - 1]) * STEP2 > o.maxTrackLength) {
      const n = Math.ceil((b - bps[bps.length - 1]) * STEP2 / o.maxTrackLength);
      bps.push(bps[bps.length - 1] + Math.floor((b - bps[bps.length - 1]) / n));
    }
    bps.push(b);
  }
  const bp = [...new Set(bps)].sort((a, b) => a - b);
  const zr = (i) => {
    const v = z[i];
    return Math.abs(v - Math.round(v)) < 5e-3 ? Math.round(v) : Math.round(v * 100) / 100;
  };
  const now = Date.now();
  const geoLen = (c) => {
    let L = 0;
    for (let k = 1; k < c.length; k++) L += dist(toXY(F, c[k]), toXY(F, c[k - 1]));
    return L;
  };
  const samples = (i0, i1, spacing) => {
    const ss = [grid[i0]];
    for (let s = grid[i0] + spacing; s < grid[i1] - spacing * 0.4; s += spacing) ss.push(s);
    ss.push(grid[i1]);
    return ss;
  };
  const laneCoords = (i0, i1, side, spacing = 10) => samples(i0, i1, spacing).map((s) => rnd(F, lane(s, side)));
  const centreLine = (i0, i1, spacing = 10) => samples(i0, i1, spacing).map((s) => rnd(F, centre(s).p));
  const curveGeometry = (coords) => {
    const P = coords.map((c) => toXY(F, c));
    const cum = [0];
    for (let j = 1; j < P.length; j++) cum.push(cum[j - 1] + dist(P[j], P[j - 1]));
    const L = cum[cum.length - 1];
    const prof = P.map((_, j) => {
      let a = j, b = j;
      while (a > 0 && cum[j] - cum[a] < 15) a--;
      while (b < P.length - 1 && cum[b] - cum[j] < 15) b++;
      let k = 0;
      if (a < j && j < b) {
        const A = P[a], B = P[j], C = P[b];
        const den = dist(A, B) * dist(B, C) * dist(C, A);
        const cr = (B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]);
        if (den > 1e-9) k = -2 * cr / den;
      }
      if (Math.abs(k) < 1 / 5e4) k = 0;
      return { position: L ? cum[j] / L : 0, curvature: k };
    });
    if (prof.length > 2) {
      prof[0].curvature = prof[1].curvature;
      prof[prof.length - 1].curvature = prof[prof.length - 2].curvature;
    }
    prof[0].position = 0;
    prof[prof.length - 1].position = 1;
    return { startCurvature: prof[0].curvature, endCurvature: prof[prof.length - 1].curvature, length: L, profile: prof };
  };
  const track = (coords, z0, z1, type = null, reversable = false, id) => {
    const t = {
      id: id ?? uuid(),
      coords,
      buildType: "constructed",
      displayType: "constructed",
      type,
      reversable,
      interactable: type !== "scissors-crossover",
      length: geoLen(coords),
      startElevation: z0,
      endElevation: z1,
      trackType: o.trackType,
      createdAt: now
    };
    if (type !== "scissors-crossover") {
      t.cantEnabled = true;
      t.curveType = "hobby";
      t.curveGeometry = curveGeometry(coords);
    }
    return t;
  };
  const rightHand = o.drivingSide === "right";
  const lanes = () => rightHand ? ["forward", "backward"] : ["backward", "forward"];
  const lanePair = (R, L, z0, z1) => rightHand ? [track(R, z0, z1), track([...L].reverse(), z1, z0)] : [track([...R].reverse(), z1, z0), track(L, z0, z1)];
  const tracks = [], groups = [], stationsOut = [], stNodes = [], signals = [], sgroups = [];
  const byStart = new Map(elems.map((e) => [idx(e.a), e]));
  const splitAt = (coords, mid) => {
    const P = coords.map((c) => toXY(F, c)), m = toXY(F, mid);
    let best = 0, bv = Infinity;
    for (let j = 0; j < P.length - 1; j++) {
      const v = dist(P[j], m) + dist(P[j + 1], m) - dist(P[j], P[j + 1]);
      if (v < bv) {
        bv = v;
        best = j;
      }
    }
    const pre = coords.slice(0, best + 1), post2 = coords.slice(best + 1);
    while (pre.length > 1 && dist(toXY(F, pre[pre.length - 1]), m) < 4) pre.pop();
    while (post2.length > 1 && dist(toXY(F, post2[0]), m) < 4) post2.shift();
    return [[...pre, mid], [mid, ...post2]];
  };
  for (let k = 0; k < bp.length - 1; k++) {
    const i0 = bp[k], i1 = bp[k + 1];
    const e = byStart.get(i0);
    if (e && idx(e.b) === i1 && e.kind === "station") {
      const s = e.st, lvl = e.level, gid = uuid(), im = Math.floor((i0 + i1) / 2);
      const R = laneCoords(i0, i1, -1), L = laneCoords(i0, i1, 1).reverse();
      const mR = rnd(F, lane(grid[im], -1)), mL = rnd(F, lane(grid[im], 1));
      const [r1, r2] = splitAt(R, mR), [l1, l2] = splitAt(L, mL);
      const rid = uuid(), lid = uuid();
      const tr2 = [
        track(r1, lvl, lvl, "station", true, rid + "@@1"),
        track(r2, lvl, lvl, "station", true, rid + "@@2"),
        track(l1, lvl, lvl, "station", true, lid + "@@1"),
        track(l2, lvl, lvl, "station", true, lid + "@@2")
      ];
      tracks.push(...tr2);
      groups.push({
        id: gid,
        trackIds: tr2.map((t) => t.id),
        trackLanesType: "parallel",
        lanes: ["forward", "backward"],
        centerLine: centreLine(i0, i1),
        type: "station",
        trackType: o.trackType,
        platformLayout: "side-platforms",
        platformWidths: { island: 6, expressIsland: 6, side: 4 }
      });
      const nR = uuid(), nL = uuid();
      const nodes = [{ id: nR, center: mR, trackIds: [rid + "@@1", rid + "@@2"], buildType: "constructed" }, { id: nL, center: mL, trackIds: [lid + "@@1", lid + "@@2"], buildType: "constructed" }];
      stNodes.push(...nodes);
      for (const n of nodes) signals.push({ id: n.id + "-signal", signalTracks: n.trackIds.map((t) => ({ trackId: t, areaCovered: "all" })), coords: n.center, status: { occupations: [], reservedBy: null }, type: "station", buildType: "constructed" });
      const sc = [r6((mR[0] + mL[0]) / 2), r6((mR[1] + mL[1]) / 2)];
      stationsOut.push({ id: gid, _key: s.key, name: s.name, coords: sc, trackIds: tr2.map((t) => t.id), trackGroupId: gid, buildType: "constructed", stNodeIds: [nR, nL], routeIds: [], stationType: "standard", createdAt: now, maxCars: Math.max(1, Math.floor(s.length / o.carLength)), nearbyStations: [] });
      sgroups.push({ id: uuid(), name: s.name, stationIds: [gid], center: sc, bounds: { minLng: sc[0], maxLng: sc[0], minLat: sc[1], maxLat: sc[1] } });
      continue;
    }
    if (e && idx(e.b) === i1 && e.kind === "scissors") {
      const lvl = e.level, gid = uuid();
      const R = laneCoords(i0, i1, -1, 20), L = laneCoords(i0, i1, 1, 20);
      const diag = (from, to) => Array.from({ length: 7 }, (_, j) => {
        const f = j / 6;
        const s = grid[i0] + f * (grid[i1] - grid[i0]);
        const wgt = (1 - Math.cos(Math.PI * f)) / 2;
        return rnd(F, lane(s, 1, (from + (to - from) * wgt) * HALF));
      });
      const d1 = diag(-1, 1), d2 = diag(1, -1);
      d1[0] = R[0];
      d1[6] = L[L.length - 1];
      d2[0] = L[0];
      d2[6] = R[R.length - 1];
      const tr2 = [...lanePair(R, L, lvl, lvl), track(d1, lvl, lvl, "scissors-crossover", true), track(d2, lvl, lvl, "scissors-crossover", true)];
      tracks.push(...tr2);
      const c = centreLine(i0, i1, 20);
      groups.push({ id: gid, trackIds: tr2.map((t) => t.id), trackLanesType: "parallel", lanes: lanes(), centerLine: c, type: "scissors-crossover", trackType: o.trackType });
      signals.push({ id: uuid(), coords: c[Math.floor(c.length / 2)], status: { occupations: [], reservedBy: null }, signalTracks: [tr2[0], tr2[2], tr2[3]].map((t) => ({ trackId: t.id, areaCovered: "all" })), type: "scissors-crossover", buildType: "constructed" });
      continue;
    }
    const z0 = zr(i0), z1 = zr(i1);
    const Rc = laneCoords(i0, i1, -1), Lc = laneCoords(i0, i1, 1);
    if (i0 === 0 && plan.attachStart) {
      Rc[0] = plan.attachStart.right;
      Lc[0] = plan.attachStart.left;
    }
    if (i1 === N - 1 && plan.attachEnd) {
      Rc[Rc.length - 1] = plan.attachEnd.right;
      Lc[Lc.length - 1] = plan.attachEnd.left;
    }
    const tr = lanePair(Rc, Lc, z0, z1);
    tracks.push(...tr);
    groups.push({ id: uuid(), trackIds: tr.map((t) => t.id), trackLanesType: "parallel", lanes: lanes(), centerLine: centreLine(i0, i1), type: null, trackType: o.trackType });
  }
  let maxGrade = 0, minR = Infinity, tight = 0, below = 0;
  for (const t of tracks) {
    if (t.length > 0) maxGrade = Math.max(maxGrade, Math.abs(t.endElevation - t.startElevation) / t.length * 100);
    for (const p of t.curveGeometry?.profile ?? []) if (p.curvature) {
      const r = 1 / Math.abs(p.curvature);
      minR = Math.min(minR, r);
      if (r < 160) tight++;
      if (r < (VANILLA_TRACKS[o.trackType]?.minTurnRadius ?? 0)) below++;
    }
  }
  const featuresShort = plan.features.filter((f) => f.kind !== "crossing" && f.level !== 0).map((f) => {
    let reached = 0;
    for (let i = idx(f.start); i <= idx(f.end); i++) reached = f.level > 0 ? Math.max(reached, z[i]) : Math.min(reached, z[i]);
    return { label: f.label || f.kind, kind: f.kind, at: Math.round(f.start - S0), wanted: f.level, reached: Math.round(reached * 10) / 10 };
  }).filter((f) => Math.abs(f.reached - f.wanted) > 0.05);
  const steep = [];
  for (let i = 1; i < N; i++) if (Math.abs(z[i] - z[i - 1]) > G * 1.05 && (!steep.length || grid[i] - S0 - steep[steep.length - 1] > 100)) steep.push(grid[i] - S0);
  const profile = [];
  for (let i = 0; i < N; i += 5) profile.push({ s: grid[i] - S0, z: z[i], kind: kindAt[i] });
  const outline = [];
  for (let i = 0; i < N; i += 10) outline.push(rnd(F, cl[i]));
  return {
    tracks,
    trackGroups: groups,
    stations: stationsOut,
    stNodes,
    signals,
    stationGroups: sgroups,
    profile,
    outline,
    report: { lengthKm: (S1 - S0) / 1e3, tracks: tracks.length, maxGradePct: maxGrade, minRadiusM: minR, tightCurves: tight, belowMinRadius: below, trackType: o.trackType, featuresShort, steepAt: steep },
    viewport: rnd(F, centre((S0 + S1) / 2).p),
    breakPoints: (plan.breaks ?? []).filter((s) => s >= S0 - 1 && s <= S1 + 1).map((s) => {
      const i = idx(s);
      return { s, left: rnd(F, lane(grid[i], 1)), right: rnd(F, lane(grid[i], -1)), z: zr(i) };
    })
  };
}
function applyToSave(save, gen, mode, name) {
  const d = save.data, ms = save._bundle?.mainSave;
  if (mode === "fresh") {
    Object.assign(d, {
      tracks: [],
      trackGroups: [],
      signals: [],
      stNodes: [],
      stations: [],
      stationGroups: [],
      routes: [],
      trains: [],
      trackEditSession: null,
      elapsedSeconds: 0,
      playTimeSeconds: 0,
      newspaperArticles: [],
      annotations: [],
      totalLifetimeRidership: 0,
      stationsDemolishedAllTime: 0,
      routesDeletedAllTime: 0,
      firstTransferMadeAt: null
    });
    d.timeConfig = { ...d.timeConfig ?? {}, paused: true, timeSpeed: d.timeConfig?.timeSpeed ?? "slow", elapsedSeconds: 0 };
    if (Array.isArray(d.fareGroups)) d.fareGroups = d.fareGroups.map((f) => ({ ...f, routeIds: [], routeFares: {} }));
    d.routeFinancials = { byRoute: {}, lastHourTimestamp: 0, currentHour: {} };
    d.routeRidershipHistory = { startedAt: 0, currentDay: 0, days: {} };
    if (d.dailyStats) d.dailyStats = { ...d.dailyStats, currentDay: 0, trainSum: 0, trainPeak: 0, capacitySum: 0, waitingPeak: 0, waitingStationId: null, sampleCount: 0, serviceSampleCount: 0, ridershipAtDayStart: 0, lastSampleAt: 0, history: [] };
    if (d.financialHistory) d.financialHistory = { ...d.financialHistory, entries: [] };
    if (ms) {
      ms.timelapse = { frames: [], lastCapturedDay: null, nextCaptureDay: 10 };
      ms.routeThumbnail = "";
    }
    if (save._bundle) save._bundle.autosaves = [];
    save._autosaveIndex = [];
  }
  for (const s of gen.stations) delete s._key;
  for (const tr of gen.tracks) delete tr._c;
  const append = (to, from) => {
    for (const x of from) to.push(x);
  };
  append(d.tracks, gen.tracks);
  append(d.trackGroups, gen.trackGroups);
  append(d.signals, gen.signals);
  append(d.stNodes, gen.stNodes);
  append(d.stations, gen.stations);
  d.stationGroups = d.stationGroups ?? [];
  append(d.stationGroups, gen.stationGroups);
  if (ms) {
    ms.id = uuid();
    ms.gameSessionId = uuid();
    if (mode === "fresh") ms.viewport = { longitude: gen.viewport[0], latitude: gen.viewport[1], zoom: 12.3, bearing: 0, pitch: 0 };
    ms.name = name;
    if (ms.metadata) Object.assign(ms.metadata, { stations: d.stations.length, routes: d.routes.length, trains: d.trains.length, money: d.money, elapsedSeconds: d.elapsedSeconds });
  }
  save.gameSessionId = ms?.gameSessionId ?? save.gameSessionId;
  save.name = name;
  save.timestamp = Date.now();
}
var CONNECTABLE = (a, b) => a === b || a.startsWith("commuter-rail") && b.startsWith("commuter-rail");
function generateNetwork(np, existingTracks = [], onProgress = () => {
}) {
  const originals = np.corridors.map((c) => structuredClone(c.plan));
  const baseWarnings = np.warnings.length;
  const zero2 = /* @__PURE__ */ new Map();
  for (const c of np.corridors) for (const [j, atStart] of [[c.start, true], [c.end, false]]) {
    if (!j) continue;
    const pl = c.plan, G = pl.options.maxGrade / 100;
    const gap = Math.min(...[...pl.stations, ...pl.scissors].map((e) => atStart ? e.a - pl.S0 : pl.S1 - e.b), Infinity);
    if (gap * G < 6) {
      const list = zero2.get(j.parent) ?? [];
      list.push(j.s);
      zero2.set(j.parent, list);
    }
  }
  let out = null;
  const PASSES = Number(globalThis.process?.env?.LT_PASSES) || 10;
  for (let pass = 1; pass <= PASSES; pass++) {
    np.corridors.forEach((c, k) => {
      c.plan = structuredClone(originals[k]);
      c.plan.zeroAt = zero2.get(c.id) ?? [];
    });
    np.warnings.length = baseWarnings;
    out = buildNetworkOnce(np, existingTracks, (st, d, n) => onProgress(pass === 1 ? st : `${st} (levelling crossings, pass ${pass})`, d, n));
    onProgress(pass === 1 ? "Finding level crossings" : `Finding level crossings (pass ${pass})`, 0, 1);
    const { signals, hits } = levelCrossings(out.tracks, np.frame, existingTracks);
    const plans = new Map(np.corridors.map((c) => [c.id, c.plan]));
    let added = 0;
    const stuck = [];
    for (const h of hits) for (const [tr, z] of [[h.a, h.za], [h.b, h.zb]]) {
      if (tr._c === void 0) {
        if (Math.abs(z) > 0.05) stuck.push(h.coords);
        continue;
      }
      const pl = plans.get(tr._c);
      if (!pl) continue;
      const s = projectOnChain(pl.chain, toXY(pl.chain.frame, h.coords)).pos;
      const list = zero2.get(tr._c) ?? [];
      if (list.some((v) => Math.abs(v - s) < 10)) continue;
      list.push(s);
      zero2.set(tr._c, list);
      if (Math.abs(z) > 0.05) added++;
    }
    for (const c of np.corridors) for (const [j, atStart] of [[c.start, true], [c.end, false]]) {
      if (!j) continue;
      const pl = plans.get(c.id);
      const near = (zero2.get(c.id) ?? []).some((s) => atStart ? s - pl.S0 < 80 : pl.S1 - s < 80);
      if (!near) continue;
      const list = zero2.get(j.parent) ?? [];
      if (list.some((v) => Math.abs(v - j.s) < 10)) continue;
      list.push(j.s);
      zero2.set(j.parent, list);
      added++;
    }
    if (globalThis.process?.env?.LT_DEBUG) console.log("pass", pass, "added", added, "left", hits.filter((h) => Math.abs(h.za) > 0.05 || Math.abs(h.zb) > 0.05).map((h) => h.coords.map((v) => v.toFixed(5)).join(",") + " " + h.za.toFixed(2) + "/" + h.zb.toFixed(2)).slice(0, 12));
    if (!added || pass === PASSES) {
      for (const d of signals) out.signals.push(d);
      if (stuck.length) np.warnings.push(`${stuck.length} level crossings with existing track are not at 0 m because that track is raised or lowered there; check them in game.`);
      const left = hits.filter((h) => h.a._c !== void 0 && Math.abs(h.za) > 0.05 || h.b._c !== void 0 && Math.abs(h.zb) > 0.05);
      if (left.length) np.warnings.push(`${left.length} level crossings could not be brought exactly to 0 m (right beside a station, junction or switchback); check them in game at ${left.slice(0, 10).map((h) => `${h.coords[1].toFixed(5)}, ${h.coords[0].toFixed(5)} (${Math.max(Math.abs(h.za), Math.abs(h.zb)).toFixed(2)} m)`).join("; ")}${left.length > 10 ? " and others" : ""}.`);
      break;
    }
  }
  onProgress("Grouping interchange stations", 0, 1);
  out.stationGroups = groupInterchanges(out.stations, np.frame);
  return out;
}
function buildNetworkOnce(np, existingTracks, onProgress) {
  const out = {
    tracks: [],
    trackGroups: [],
    stations: [],
    stNodes: [],
    signals: [],
    stationGroups: [],
    profile: [],
    outline: [],
    report: { lengthKm: 0, tracks: 0, maxGradePct: 0, minRadiusM: Infinity, tightCurves: 0, belowMinRadius: 0, trackType: "", featuresShort: [], steepAt: [] },
    viewport: [0, 0],
    breakPoints: []
  };
  const gens = /* @__PURE__ */ new Map();
  const order = [...np.corridors].sort((a, b) => a.id - b.id);
  const trackGrid = new Grid(0.01);
  const addToGrid = (tr) => {
    const [a, b, c, d] = bboxOf(tr.coords);
    trackGrid.add(tr, a, b, c, d);
  };
  existingTracks.forEach(addToGrid);
  const nearTracks = (ch, S0, S1) => {
    const out2 = /* @__PURE__ */ new Set();
    for (let s = S0; s <= S1 + 199; s += 200) {
      const p = chainPointLL2(ch, Math.min(s, S1));
      for (const tr of trackGrid.near(p[0], p[1], 6e-3)) out2.add(tr);
    }
    return [...out2];
  };
  let done = 0;
  const attachFrom = (c, j, atStart) => {
    const pg = gens.get(j.parent);
    if (!pg) return void 0;
    const bp = pg.breakPoints.reduce((best, p) => Math.abs(p.s - j.s) < Math.abs(best.s - j.s) ? p : best, pg.breakPoints[0]);
    if (!bp) return void 0;
    const ch = c.plan.chain, F = ch.frame;
    const i = atStart ? 0 : ch.pts.length - 2;
    const a = ch.pts[i], b = ch.pts[i + 1];
    const d = [b[0] - a[0], b[1] - a[1]];
    const ref = atStart ? a : b;
    const side = (q) => {
      const x = toXY(F, q);
      return d[0] * (x[1] - ref[1]) - d[1] * (x[0] - ref[0]);
    };
    const [p1, p2] = [bp.left, bp.right];
    return side(p1) > side(p2) ? { left: p1, right: p2, level: bp.z } : { left: p2, right: p1, level: bp.z };
  };
  for (const c of order) {
    const plan = c.plan;
    plan.attachStart = c.start ? attachFrom(c, c.start, true) : void 0;
    plan.attachEnd = c.end ? attachFrom(c, c.end, false) : void 0;
    if (done++ % 3 === 0) onProgress("Building track", done, order.length);
    const before = plan.features.length;
    addCrossings(plan, nearTracks(plan.chain, plan.S0, plan.S1));
    plan.features = plan.features.filter((f, k) => k < before || f.kind !== "crossing" || (!c.start || f.start - plan.S0 > 150) && (!c.end || plan.S1 - f.end > 150));
    plan.warnings = plan.warnings.filter((w) => !/runs alongside/.test(w));
    const g = generate(plan);
    g.tracks.forEach((tr) => {
      tr._c = c.id;
      addToGrid(tr);
    });
    gens.set(c.id, g);
    for (const [to, from] of [[out.tracks, g.tracks], [out.trackGroups, g.trackGroups], [out.stations, g.stations], [out.stNodes, g.stNodes], [out.signals, g.signals], [out.outline, g.outline]]) for (const x of from) to.push(x);
    out.outline.push([NaN, NaN]);
    out.report.lengthKm += g.report.lengthKm;
    out.report.tracks += g.report.tracks;
    out.report.maxGradePct = Math.max(out.report.maxGradePct, g.report.maxGradePct);
    out.report.minRadiusM = Math.min(out.report.minRadiusM, g.report.minRadiusM);
    out.report.tightCurves += g.report.tightCurves;
    out.report.belowMinRadius += g.report.belowMinRadius;
    out.report.featuresShort.push(...g.report.featuresShort.map((f) => ({ ...f, label: `${c.name}: ${f.label}` })));
    if (g.report.steepAt.length) np.warnings.push(`${c.name}: too steep at ${g.report.steepAt.map((v) => (v / 1e3).toFixed(2)).join(", ")} km (a crossing or junction is too close to a station or crossover).`);
    out.report.steepAt.push(...g.report.steepAt);
  }
  const mid = out.outline.filter((p) => isFinite(p[0]));
  out.viewport = mid.length ? [mid.reduce((s, p) => s + p[0], 0) / mid.length, mid.reduce((s, p) => s + p[1], 0) / mid.length] : [0, 0];
  out.report.trackType = [...new Set(np.corridors.map((c) => c.plan.options.trackType))].join(", ");
  return out;
}
function levelCrossings(tracks, F, fixed = []) {
  const CELL = 30;
  const index = /* @__PURE__ */ new Map();
  let fixedNear = [];
  if (fixed.length) {
    const g = new Grid(0.01);
    for (const tr of tracks) {
      const [a, b, c, d] = bboxOf(tr.coords);
      g.add(true, a, b, c, d);
    }
    fixedNear = fixed.filter((tr) => {
      const [a, b, c, d] = bboxOf(tr.coords);
      return g.near((a + c) / 2, (b + d) / 2, Math.max(c - a, d - b) / 2 + 0.01).length > 0;
    });
  }
  const all = [...tracks, ...fixedNear];
  const nNew = tracks.length;
  const P = all.map((t) => t.coords.map((c) => toXY(F, c)));
  const cumL = P.map((pts) => {
    const c = [0];
    for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + dist(pts[i], pts[i - 1]));
    return c;
  });
  P.forEach((pts, ti) => {
    const seen2 = /* @__PURE__ */ new Set();
    for (const p of pts) {
      const k = `${Math.floor(p[0] / CELL)},${Math.floor(p[1] / CELL)}`;
      if (!seen2.has(k)) {
        seen2.add(k);
        (index.get(k) ?? index.set(k, []).get(k)).push(ti);
      }
    }
  });
  const signals = [];
  const hits = [];
  const done = /* @__PURE__ */ new Set();
  for (const list of index.values()) for (let x = 0; x < list.length; x++) for (let y = x + 1; y < list.length; y++) {
    const i = list[x], j = list[y];
    if (i >= nNew && j >= nNew) continue;
    const key = i < j ? `${i}|${j}` : `${j}|${i}`;
    if (done.has(key)) continue;
    done.add(key);
    const A = all[i], B = all[j];
    if (A.type === "scissors-crossover" && B.type === "scissors-crossover") continue;
    for (let a = 0; a < P[i].length - 1; a++) for (let b = 0; b < P[j].length - 1; b++) {
      const h = intersect(P[i][a], P[i][a + 1], P[j][b], P[j][b + 1]);
      if (!h || h.t < 1e-6 || h.t > 1 - 1e-6 || h.u < 1e-6 || h.u > 1 - 1e-6) continue;
      const ga = cumL[i][a] + h.t * (cumL[i][a + 1] - cumL[i][a]), gb = cumL[j][b] + h.u * (cumL[j][b + 1] - cumL[j][b]);
      const pa = ga * (A.length / (cumL[i][cumL[i].length - 1] || 1)), pb = gb * (B.length / (cumL[j][cumL[j].length - 1] || 1));
      const za = A.startElevation + (A.endElevation - A.startElevation) * (pa / (A.length || 1)), zb = B.startElevation + (B.endElevation - B.startElevation) * (pb / (B.length || 1));
      if (Math.abs(za - zb) > 1) continue;
      const c = rnd(F, [P[i][a][0] + h.t * (P[i][a + 1][0] - P[i][a][0]), P[i][a][1] + h.t * (P[i][a + 1][1] - P[i][a][1])]);
      const w = 10 / 2;
      hits.push({ a: A, b: B, za, zb, coords: c });
      signals.push({
        id: `diamond-${c[0]}-${c[1]}`,
        signalTracks: [
          { trackId: A.id, areaCovered: { start: Math.max(0, pa - w), end: Math.min(A.length, pa + w) } },
          { trackId: B.id, areaCovered: { start: Math.max(0, pb - w), end: Math.min(B.length, pb + w) } }
        ],
        coords: c,
        type: "diamond",
        buildType: "constructed",
        status: { occupations: [], reservedBy: null }
      });
    }
  }
  const seen = /* @__PURE__ */ new Map();
  for (const d of signals) {
    const n = seen.get(d.id) ?? 0;
    seen.set(d.id, n + 1);
    if (n) d.id = `${d.id}-${n + 1}`;
  }
  return { signals, hits };
}
function groupInterchanges(stations, F) {
  const groups = [];
  for (const s of stations) {
    const g = groups.find((g2) => s._key && g2.keys.has(s._key) || g2.name === s.name && g2.pts.some((p) => dist(toXY(F, p), toXY(F, s.coords)) < 500));
    if (g) {
      g.ids.push(s.id);
      g.pts.push(s.coords);
      if (s._key) g.keys.add(s._key);
    } else groups.push({ name: s.name, ids: [s.id], pts: [s.coords], keys: new Set(s._key ? [s._key] : []) });
  }
  for (const s of stations) delete s._key;
  return groups.map((g) => {
    const lngs = g.pts.map((p) => p[0]), lats = g.pts.map((p) => p[1]);
    return {
      id: uuid(),
      name: g.name,
      stationIds: g.ids,
      center: [lngs.reduce((a, b) => a + b, 0) / lngs.length, lats.reduce((a, b) => a + b, 0) / lats.length],
      bounds: { minLng: Math.min(...lngs), maxLng: Math.max(...lngs), minLat: Math.min(...lats), maxLat: Math.max(...lats) }
    };
  });
}

// engine/src/worker.ts
var osm = null;
var baseBytes = null;
var baseTracks = null;
var net = null;
var netGen = null;
var post = (m, transfer = []) => self.postMessage(m, transfer);
var lastProgress = 0;
var progress = (id) => (stage, done, total) => {
  const now = Date.now();
  if (now - lastProgress < 120 && done < total) return;
  lastProgress = now;
  post({ type: "progress", id, stage, done, total });
};
var parseBase = () => {
  if (!baseBytes) throw new Error("Open a base save first.");
  return parseMetroBuffer(baseBytes.slice().buffer);
};
var existing = (mode) => {
  if (mode !== "add") return [];
  if (!baseTracks) baseTracks = parseBase().data.tracks ?? [];
  return baseTracks;
};
function sideOf(data) {
  let left = 0, right = 0;
  const count = (lanes) => {
    if (lanes?.length !== 2 || lanes[0] === lanes[1]) return;
    if (lanes[0] === "forward") right++;
    else left++;
  };
  for (const g of data.trackGroups ?? []) if (g.trackLanesType === "parallel" && g.type !== "station") count(g.lanes);
  if (left === right) count(data.lastLaneDirections?.parallel);
  return left === right ? null : left > right ? "left" : "right";
}
function setSide(plans, side) {
  let changed = false;
  if (side) {
    for (const p of plans) if ((p.options.drivingSide ?? "left") !== side) {
      p.options.drivingSide = side;
      changed = true;
    }
  }
  return changed;
}
function applyLevels(plans, lv) {
  for (const p of plans) for (const f of p.features) {
    if (f.kind === "crossing") continue;
    f.level = lv.mode === "tags" && f.length >= lv.minLength ? f.kind === "bridge" ? lv.bridge : lv.tunnel : 0;
  }
}
var light = (g) => ({
  outline: g.outline.length > 6e4 ? g.outline.filter((p, i) => !isFinite(p[0]) || i % Math.ceil(g.outline.length / 6e4) === 0) : g.outline,
  report: g.report,
  viewport: g.viewport,
  stations: g.stations.map((s) => ({ name: s.name, coords: s.coords })),
  stationGroups: g.stationGroups.length,
  diamonds: g.signals.filter((s) => s.type === "diamond").length,
  profile: g.profile
});
self.__ltDropOsm = () => {
  osm = null;
  net = null;
  netGen = null;
};
self.onmessage = async (ev) => {
  const { id, type, ...m } = ev.data;
  try {
    let result = null;
    switch (type) {
      case "loadOsm": {
        progress(id)("Reading the railway data", 0, 1);
        osm = parseOsm(typeof m.text === "string" ? JSON.parse(m.text) : m.json);
        net = null;
        netGen = null;
        result = { routes: osm.routes };
        break;
      }
      case "loadBase": {
        baseBytes = new Uint8Array(m.bytes);
        baseTracks = null;
        const s = parseBase();
        const d = s.data;
        result = { name: s.name, city: s.cityCode, stations: d.stations?.length ?? 0, tracks: d.tracks?.length ?? 0, routes: d.routes?.length ?? 0, viewport: s._bundle?.mainSave?.viewport ?? null, drivingSide: sideOf(d) };
        break;
      }
      case "stops": {
        if (!osm) throw new Error("Load railway data first.");
        const ch = buildChain(osm, m.routeId);
        result = listStops(osm, m.routeId, ch);
        break;
      }
      case "planLine": {
        if (!osm) throw new Error("Load railway data first.");
        const plan = planLine(osm, m.opts);
        applyLevels([plan], m.levels);
        if (m.mode === "add") addCrossings(plan, existing("add"));
        result = plan;
        break;
      }
      case "generateLine": {
        result = light(generate(m.plan));
        break;
      }
      case "planAll": {
        if (!osm) throw new Error("Load railway data first.");
        net = planNetwork(osm, m.ids, m.opts, progress(id));
        applyLevels(net.corridors.map((c) => c.plan), m.levels);
        netGen = null;
        result = summary(net);
        break;
      }
      case "levels": {
        if (net) {
          applyLevels(net.corridors.map((c) => c.plan), m.levels);
          netGen = null;
          result = summary(net);
        }
        break;
      }
      case "generateAll": {
        if (!net) throw new Error("Plan every line first.");
        setSide(net.corridors.map((c) => c.plan), m.drivingSide);
        const np = structuredClone(net);
        netGen = generateNetwork(np, existing(m.mode), progress(id));
        result = { ...light(netGen), warnings: np.warnings };
        break;
      }
      case "write": {
        progress(id)("Building track", 0, 1);
        if (m.plan) setSide([m.plan], m.drivingSide);
        else if (net && setSide(net.corridors.map((c) => c.plan), m.drivingSide)) netGen = null;
        let g;
        if (m.plan) {
          g = generate(m.plan);
          if (m.mode === "add") for (const s of levelCrossings(g.tracks, m.plan.chain.frame, existing("add")).signals) g.signals.push(s);
        } else g = netGen ?? generateNetwork(structuredClone(net), existing(m.mode), progress(id));
        progress(id)("Writing the save", 0, 1);
        const save = parseBase();
        applyToSave(save, g, m.mode, m.name);
        progress(id)("Simplifying track", 0, 1);
        const r = Bs(save, { tolerance: 0.5, only: new Set(g.tracks.map((t) => t.id)) });
        if (!r.ok) console.warn("[Line Tracer] Track not simplified:", r.error);
        post({ type: "result", id, result: await self.__ltWriteSave(save, m.outPath, saveStats) });
        return;
      }
      default:
        throw new Error(`Unknown request ${type}`);
    }
    post({ type: "result", id, result });
  } catch (e) {
    post({ type: "error", id, message: e?.message ?? String(e) });
  }
};
function summary(n) {
  return {
    warnings: n.warnings,
    routesUsed: n.routesUsed,
    corridors: n.corridors.map((c) => ({
      id: c.id,
      name: c.name,
      trackType: c.plan.options.trackType,
      length: c.plan.S1 - c.plan.S0,
      stations: c.plan.stations.length,
      junctions: (c.start ? 1 : 0) + (c.end ? 1 : 0),
      features: c.plan.features.filter((f) => f.kind !== "crossing").length
    }))
  };
}

// engine/host.mjs
var send = (m) => process.stdout.write(encodeMessage(m) + "\n");
self.postMessage = (m) => send(m);
self.__ltWriteSave = (save, outPath, statsOf) => {
  if (!outPath) throw new Error("No file was chosen for the new save.");
  return writeMetroSave(save, outPath, statsOf);
};
var progress2 = (id, stage, done, total) => send({ type: "progress", id, stage, done, total });
var run = (data) => self.onmessage({ data });
var tmpDir = path.join(os.tmpdir(), "line-tracer");
async function loadOsmFromFile(id, file, extra = {}) {
  progress2(id, "Reading the railway data", 0, 1);
  self.__ltDropOsm();
  const json = await readOverpassFile(file, (d, t) => progress2(id, "Reading the railway data", d, t));
  const orig = self.postMessage;
  self.postMessage = (m) => send(m.id === id && m.type === "result" ? { ...m, result: { ...m.result, ...extra } } : m);
  try {
    await run({ id, type: "loadOsm", json });
  } finally {
    self.postMessage = orig;
  }
}
async function fetchOverpass(id, query) {
  progress2(id, "Downloading from Overpass", 0, 1);
  const res = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "data=" + encodeURIComponent(query)
  });
  if (!res.ok) throw new Error(`Overpass answered ${res.status}. It may be busy; try again in a minute, or use overpass-turbo.eu and open the export.`);
  fs3.mkdirSync(tmpDir, { recursive: true });
  for (const f of fs3.readdirSync(tmpDir)) if (f.startsWith("overpass-")) try {
    fs3.unlinkSync(path.join(tmpDir, f));
  } catch {
  }
  const file = path.join(tmpDir, `overpass-${Date.now()}.json`);
  const fd = fs3.openSync(file, "w");
  let got = 0, shown = 0;
  try {
    for await (const chunk of res.body) {
      fs3.writeSync(fd, chunk);
      got += chunk.length;
      const now = Date.now();
      if (now - shown > 250) {
        shown = now;
        progress2(id, `Downloading from Overpass (${(got / 1048576).toFixed(1)} MB)`, 0, 0);
      }
    }
  } finally {
    fs3.closeSync(fd);
  }
  return file;
}
async function handle(msg) {
  const { id, type } = msg;
  try {
    switch (type) {
      case "loadOsmFile":
        return await loadOsmFromFile(id, msg.path, { path: msg.path });
      case "fetchOsm": {
        const file = await fetchOverpass(id, msg.query);
        return await loadOsmFromFile(id, file, { path: file });
      }
      case "loadBaseFile":
        return await run({ id, type: "loadBase", bytes: new Uint8Array(fs3.readFileSync(msg.path)) });
      default:
        return await run(msg);
    }
  } catch (e) {
    send({ type: "error", id, message: e?.message ?? String(e) });
  }
}
var queue = Promise.resolve();
var rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  let msg;
  try {
    msg = decodeMessage(line);
  } catch (e) {
    send({ type: "error", id: -1, message: "Bad message: " + e.message });
    return;
  }
  queue = queue.then(() => handle(msg));
});
rl.on("close", () => queue.then(() => process.exit(0)));
send({ type: "ready", heapLimitMB: Math.round((await import("node:v8")).getHeapStatistics().heap_size_limit / 1048576) });
/*! Bundled license information:

pako/dist/pako.esm.mjs:
  (*! pako 2.1.0 https://github.com/nodeca/pako @license (MIT AND Zlib) *)
*/
