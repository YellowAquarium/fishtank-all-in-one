import { mount3d } from './panel3d.js';
(function () {
  const n = document.createElement("link").relList;
  if (n && n.supports && n.supports("modulepreload")) return;
  for (const s of document.querySelectorAll('link[rel="modulepreload"]')) i(s);
  new MutationObserver((s) => {
    for (const r of s)
      if (r.type === "childList")
        for (const l of r.addedNodes)
          l.tagName === "LINK" && l.rel === "modulepreload" && i(l);
  }).observe(document, { childList: !0, subtree: !0 });
  function t(s) {
    const r = {};
    return (
      s.integrity && (r.integrity = s.integrity),
      s.referrerPolicy && (r.referrerPolicy = s.referrerPolicy),
      s.crossOrigin === "use-credentials"
        ? (r.credentials = "include")
        : s.crossOrigin === "anonymous"
          ? (r.credentials = "omit")
          : (r.credentials = "same-origin"),
      r
    );
  }
  function i(s) {
    if (s.ep) return;
    s.ep = !0;
    const r = t(s);
    fetch(s.href, r);
  }
})();
function be() {}
function ka(e, n) {
  for (const t in n) e[t] = n[t];
  return e;
}
function Sr(e) {
  return e();
}
function Ki() {
  return Object.create(null);
}
function We(e) {
  e.forEach(Sr);
}
function ki(e) {
  return typeof e == "function";
}
function Le(e, n) {
  return e != e
    ? n == n
    : e !== n || (e && typeof e == "object") || typeof e == "function";
}
function ya(e) {
  return Object.keys(e).length === 0;
}
function yi(e, ...n) {
  if (e == null) {
    for (const i of n) i(void 0);
    return be;
  }
  const t = e.subscribe(...n);
  return t.unsubscribe ? () => t.unsubscribe() : t;
}
function Ae(e) {
  let n;
  return (yi(e, (t) => (n = t))(), n);
}
function Ie(e, n, t) {
  e.$$.on_destroy.push(yi(n, t));
}
function Sa(e, n, t, i) {
  if (e) {
    const s = $r(e, n, t, i);
    return e[0](s);
  }
}
function $r(e, n, t, i) {
  return e[1] && i ? ka(t.ctx.slice(), e[1](i(n))) : t.ctx;
}
function $a(e, n, t, i) {
  return (e[2], n.dirty);
}
function Ea(e, n, t, i, s, r) {
  if (s) {
    const l = $r(n, t, i, r);
    e.p(l, s);
  }
}
function Ta(e) {
  if (e.ctx.length > 32) {
    const n = [],
      t = e.ctx.length / 32;
    for (let i = 0; i < t; i++) n[i] = -1;
    return n;
  }
  return -1;
}
function Rt(e) {
  return e ?? "";
}
function p(e, n) {
  e.appendChild(n);
}
function G(e, n, t) {
  e.insertBefore(n, t || null);
}
function H(e) {
  e.parentNode && e.parentNode.removeChild(e);
}
function nt(e, n) {
  for (let t = 0; t < e.length; t += 1) e[t] && e[t].d(n);
}
function T(e) {
  return document.createElement(e);
}
function x(e) {
  return document.createTextNode(e);
}
function M() {
  return x(" ");
}
function Si() {
  return x("");
}
function Me(e, n, t, i) {
  return (e.addEventListener(n, t, i), () => e.removeEventListener(n, t, i));
}
function $(e, n, t) {
  t == null
    ? e.removeAttribute(n)
    : e.getAttribute(n) !== t && e.setAttribute(n, t);
}
function Er(e) {
  return e === "" ? null : +e;
}
function Ia(e) {
  return Array.from(e.childNodes);
}
function Q(e, n) {
  ((n = "" + n), e.data !== n && (e.data = n));
}
function Tn(e, n) {
  e.value = n ?? "";
}
function et(e, n, t, i) {
  t == null ? e.style.removeProperty(n) : e.style.setProperty(n, t, "");
}
function $e(e, n, t) {
  e.classList.toggle(n, !!t);
}
let qt;
function Ht(e) {
  qt = e;
}
function Aa() {
  if (!qt) throw new Error("Function called outside component initialization");
  return qt;
}
function $i(e) {
  Aa().$$.on_destroy.push(e);
}
function Ra(e, n) {
  const t = e.$$.callbacks[n.type];
  t && t.slice().forEach((i) => i.call(this, n));
}
const Tt = [],
  ot = [];
let It = [];
const si = [],
  Ca = Promise.resolve();
let ri = !1;
function xa() {
  ri || ((ri = !0), Ca.then(Tr));
}
function ai(e) {
  It.push(e);
}
function fn(e) {
  si.push(e);
}
const Dn = new Set();
let yt = 0;
function Tr() {
  if (yt !== 0) return;
  const e = qt;
  do {
    try {
      for (; yt < Tt.length;) {
        const n = Tt[yt];
        (yt++, Ht(n), La(n.$$));
      }
    } catch (n) {
      throw ((Tt.length = 0), (yt = 0), n);
    }
    for (Ht(null), Tt.length = 0, yt = 0; ot.length;) ot.pop()();
    for (let n = 0; n < It.length; n += 1) {
      const t = It[n];
      Dn.has(t) || (Dn.add(t), t());
    }
    It.length = 0;
  } while (Tt.length);
  for (; si.length;) si.pop()();
  ((ri = !1), Dn.clear(), Ht(e));
}
function La(e) {
  if (e.fragment !== null) {
    (e.update(), We(e.before_update));
    const n = e.dirty;
    ((e.dirty = [-1]),
      e.fragment && e.fragment.p(e.ctx, n),
      e.after_update.forEach(ai));
  }
}
function za(e) {
  const n = [],
    t = [];
  (It.forEach((i) => (e.indexOf(i) === -1 ? n.push(i) : t.push(i))),
    t.forEach((i) => i()),
    (It = n));
}
const yn = new Set();
let lt;
function pt() {
  lt = { r: 0, c: [], p: lt };
}
function _t() {
  (lt.r || We(lt.c), (lt = lt.p));
}
function te(e, n) {
  e && e.i && (yn.delete(e), e.i(n));
}
function ae(e, n, t, i) {
  if (e && e.o) {
    if (yn.has(e)) return;
    (yn.add(e),
      lt.c.push(() => {
        (yn.delete(e), i && (t && e.d(1), i()));
      }),
      e.o(n));
  } else i && i();
}
function Se(e) {
  return e?.length !== void 0 ? e : Array.from(e);
}
function dn(e, n, t) {
  const i = e.$$.props[n];
  i !== void 0 && ((e.$$.bound[i] = t), t(e.$$.ctx[i]));
}
function he(e) {
  e && e.c();
}
function fe(e, n, t) {
  const { fragment: i, after_update: s } = e.$$;
  (i && i.m(n, t),
    ai(() => {
      const r = e.$$.on_mount.map(Sr).filter(ki);
      (e.$$.on_destroy ? e.$$.on_destroy.push(...r) : We(r),
        (e.$$.on_mount = []));
    }),
    s.forEach(ai));
}
function de(e, n) {
  const t = e.$$;
  t.fragment !== null &&
    (za(t.after_update),
    We(t.on_destroy),
    t.fragment && t.fragment.d(n),
    (t.on_destroy = t.fragment = null),
    (t.ctx = []));
}
function Na(e, n) {
  (e.$$.dirty[0] === -1 && (Tt.push(e), xa(), e.$$.dirty.fill(0)),
    (e.$$.dirty[(n / 31) | 0] |= 1 << (n % 31)));
}
function Fe(e, n, t, i, s, r, l = null, a = [-1]) {
  const c = qt;
  Ht(e);
  const o = (e.$$ = {
    fragment: null,
    ctx: [],
    props: r,
    update: be,
    not_equal: s,
    bound: Ki(),
    on_mount: [],
    on_destroy: [],
    on_disconnect: [],
    before_update: [],
    after_update: [],
    context: new Map(n.context || (c ? c.$$.context : [])),
    callbacks: Ki(),
    dirty: a,
    skip_bound: !1,
    root: n.target || c.$$.root,
  });
  l && l(o.root);
  let u = !1;
  if (
    ((o.ctx = t
      ? t(e, n.props || {}, (h, f, ...d) => {
          const _ = d.length ? d[0] : f;
          return (
            o.ctx &&
              s(o.ctx[h], (o.ctx[h] = _)) &&
              (!o.skip_bound && o.bound[h] && o.bound[h](_), u && Na(e, h)),
            f
          );
        })
      : []),
    o.update(),
    (u = !0),
    We(o.before_update),
    (o.fragment = i ? i(o.ctx) : !1),
    n.target)
  ) {
    if (n.hydrate) {
      const h = Ia(n.target);
      (o.fragment && o.fragment.l(h), h.forEach(H));
    } else o.fragment && o.fragment.c();
    (n.intro && te(e.$$.fragment), fe(e, n.target, n.anchor), Tr());
  }
  Ht(c);
}
class De {
  $$ = void 0;
  $$set = void 0;
  $destroy() {
    (de(this, 1), (this.$destroy = be));
  }
  $on(n, t) {
    if (!ki(t)) return be;
    const i = this.$$.callbacks[n] || (this.$$.callbacks[n] = []);
    return (
      i.push(t),
      () => {
        const s = i.indexOf(t);
        s !== -1 && i.splice(s, 1);
      }
    );
  }
  $set(n) {
    this.$$set &&
      !ya(n) &&
      ((this.$$.skip_bound = !0), this.$$set(n), (this.$$.skip_bound = !1));
  }
}
const Oa = "4";
typeof window < "u" &&
  (window.__svelte || (window.__svelte = { v: new Set() })).v.add(Oa);
function Ma(e) {
  let n, t;
  return {
    c() {
      ((n = T("pre")),
        (t = x(e[1])),
        $(n, "class", "ascii-header svelte-110jhnh"),
        et(n, "color", e[2][e[0]]),
        et(n, "text-shadow", "0 0 10px " + e[2][e[0]]));
    },
    m(i, s) {
      (G(i, n, s), p(n, t));
    },
    p(i, [s]) {
      (s & 1 && et(n, "color", i[2][i[0]]),
        s & 1 && et(n, "text-shadow", "0 0 10px " + i[2][i[0]]));
    },
    i: be,
    o: be,
    d(i) {
      i && H(n);
    },
  };
}
function Ua(e, n, t) {
  const i = `
 ███╗   ███╗███████╗████████╗██████╗  ██████╗
 ████╗ ████║██╔════╝╚══██╔══╝██╔══██╗██╔═══██╗
 ██╔████╔██║█████╗     ██║   ██████╔╝██║   ██║
 ██║╚██╔╝██║██╔══╝     ██║   ██╔══██╗██║   ██║
 ██║ ╚═╝ ██║███████╗   ██║   ██║  ██║╚██████╔╝
 ╚═╝     ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝ ╚═════╝
    ╔═══════════════════════════════════╗
    ║   S A V E F I L E   D O C T O R   ║
    ╚═══════════════════════════════════╝`,
    s = ["var(--neon-cyan)", "var(--neon-magenta)", "var(--neon-green)"];
  let r = 0;
  return ($i(() => {}), [r, i, s]);
}
class Fa extends De {
  constructor(n) {
    (super(), Fe(this, n, Ua, Ma, Le, {}));
  }
}
function Da(e) {
  let n, t, i, s, r;
  return {
    c() {
      ((n = T("div")),
        (t = T("div")),
        (i = x(e[1])),
        (s = x(" /// ")),
        (r = x(e[1])),
        $(t, "class", "credits-track svelte-5vx8l9"),
        et(t, "transform", "translateX(-" + e[0] + "px)"),
        $(n, "class", "credits-container svelte-5vx8l9"));
    },
    m(l, a) {
      (G(l, n, a), p(n, t), p(t, i), p(t, s), p(t, r));
    },
    p(l, [a]) {
      a & 1 && et(t, "transform", "translateX(-" + l[0] + "px)");
    },
    i: be,
    o: be,
    d(l) {
      l && H(n);
    },
  };
}
function ja(e, n, t) {
  const i = [
    "METRO SAVEFILE DOCTOR v1.0",
    "---",
    "CODED BY EJFOX",
    "---",
    "TAURI + SVELTE + TYPESCRIPT",
    "---",
    "GREETS TO ALL METRO BUILDERS",
    "---",
    "DRAG & DROP YOUR .METRO FILE TO BEGIN",
  ];
  let s = 0;
  const r = i.join(" /// ");
  return ($i(() => {}), [s, r]);
}
class Pa extends De {
  constructor(n) {
    (super(), Fe(this, n, ja, Da, Le, {}));
  }
}
function Ha(e, n, t, i) {
  if (typeof n == "function" ? e !== n || !i : !n.has(e))
    throw new TypeError(
      "Cannot read private member from an object whose class did not declare it",
    );
  return t === "m" ? i : t === "a" ? i.call(e) : i ? i.value : n.get(e);
}
function Za(e, n, t, i, s) {
  if (typeof n == "function" ? e !== n || !0 : !n.has(e))
    throw new TypeError(
      "Cannot write private member to an object whose class did not declare it",
    );
  return (n.set(e, t), t);
}
var Sn;
async function Ne(e, n = {}, t) {
  return window.__TAURI_INTERNALS__.invoke(e, n, t);
}
class Ga {
  get rid() {
    return Ha(this, Sn, "f");
  }
  constructor(n) {
    (Sn.set(this, void 0), Za(this, Sn, n));
  }
  async close() {
    return Ne("plugin:resources|close", { rid: this.rid });
  }
}
Sn = new WeakMap();
async function Ei(e = {}) {
  return (
    typeof e == "object" && Object.freeze(e),
    await Ne("plugin:dialog|open", { options: e })
  );
}
async function Ti(e = {}) {
  return (
    typeof e == "object" && Object.freeze(e),
    await Ne("plugin:dialog|save", { options: e })
  );
}
var Yi;
(function (e) {
  ((e[(e.Audio = 1)] = "Audio"),
    (e[(e.Cache = 2)] = "Cache"),
    (e[(e.Config = 3)] = "Config"),
    (e[(e.Data = 4)] = "Data"),
    (e[(e.LocalData = 5)] = "LocalData"),
    (e[(e.Document = 6)] = "Document"),
    (e[(e.Download = 7)] = "Download"),
    (e[(e.Picture = 8)] = "Picture"),
    (e[(e.Public = 9)] = "Public"),
    (e[(e.Video = 10)] = "Video"),
    (e[(e.Resource = 11)] = "Resource"),
    (e[(e.Temp = 12)] = "Temp"),
    (e[(e.AppConfig = 13)] = "AppConfig"),
    (e[(e.AppData = 14)] = "AppData"),
    (e[(e.AppLocalData = 15)] = "AppLocalData"),
    (e[(e.AppCache = 16)] = "AppCache"),
    (e[(e.AppLog = 17)] = "AppLog"),
    (e[(e.Desktop = 18)] = "Desktop"),
    (e[(e.Executable = 19)] = "Executable"),
    (e[(e.Font = 20)] = "Font"),
    (e[(e.Home = 21)] = "Home"),
    (e[(e.Runtime = 22)] = "Runtime"),
    (e[(e.Template = 23)] = "Template"));
})(Yi || (Yi = {}));
var Wi;
(function (e) {
  ((e[(e.Start = 0)] = "Start"),
    (e[(e.Current = 1)] = "Current"),
    (e[(e.End = 2)] = "End"));
})(Wi || (Wi = {}));
function Ba(e) {
  return {
    isFile: e.isFile,
    isDirectory: e.isDirectory,
    isSymlink: e.isSymlink,
    size: e.size,
    mtime: e.mtime !== null ? new Date(e.mtime) : null,
    atime: e.atime !== null ? new Date(e.atime) : null,
    birthtime: e.birthtime !== null ? new Date(e.birthtime) : null,
    readonly: e.readonly,
    fileAttributes: e.fileAttributes,
    dev: e.dev,
    ino: e.ino,
    mode: e.mode,
    nlink: e.nlink,
    uid: e.uid,
    gid: e.gid,
    rdev: e.rdev,
    blksize: e.blksize,
    blocks: e.blocks,
  };
}
function Va(e) {
  const n = new Uint8ClampedArray(e),
    t = n.byteLength;
  let i = 0;
  for (let s = 0; s < t; s++) {
    const r = n[s];
    ((i *= 256), (i += r));
  }
  return i;
}
class qa extends Ga {
  async read(n) {
    if (n.byteLength === 0) return 0;
    const t = await Ne("plugin:fs|read", { rid: this.rid, len: n.byteLength }),
      i = Va(t.slice(-8)),
      s = t instanceof ArrayBuffer ? new Uint8Array(t) : t;
    return (n.set(s.slice(0, s.length - 8)), i === 0 ? null : i);
  }
  async seek(n, t) {
    return await Ne("plugin:fs|seek", { rid: this.rid, offset: n, whence: t });
  }
  async stat() {
    const n = await Ne("plugin:fs|fstat", { rid: this.rid });
    return Ba(n);
  }
  async truncate(n) {
    await Ne("plugin:fs|ftruncate", { rid: this.rid, len: n });
  }
  async write(n) {
    return await Ne("plugin:fs|write", { rid: this.rid, data: n });
  }
}
async function Ka(e, n) {
  if (e instanceof URL && e.protocol !== "file:")
    throw new TypeError("Must be a file URL.");
  const t = await Ne("plugin:fs|open", {
    path: e instanceof URL ? e.toString() : e,
    options: n,
  });
  return new qa(t);
}
async function Ir(e, n, t) {
  if (
    (e instanceof URL && e.protocol !== "file:") ||
    (n instanceof URL && n.protocol !== "file:")
  )
    throw new TypeError("Must be a file URL.");
  await Ne("plugin:fs|copy_file", {
    fromPath: e instanceof URL ? e.toString() : e,
    toPath: n instanceof URL ? n.toString() : n,
    options: t,
  });
}
async function Ii(e, n) {
  if (e instanceof URL && e.protocol !== "file:")
    throw new TypeError("Must be a file URL.");
  const t = await Ne("plugin:fs|read_file", {
    path: e instanceof URL ? e.toString() : e,
    options: n,
  });
  return t instanceof ArrayBuffer ? new Uint8Array(t) : Uint8Array.from(t);
}
async function Ai(e, n, t) {
  if (e instanceof URL && e.protocol !== "file:")
    throw new TypeError("Must be a file URL.");
  if (n instanceof ReadableStream) {
    const i = await Ka(e, { read: !1, create: !0, write: !0, ...t }),
      s = n.getReader();
    try {
      for (;;) {
        const { done: r, value: l } = await s.read();
        if (r) break;
        await i.write(l);
      }
    } finally {
      (s.releaseLock(), await i.close());
    }
  } else
    await Ne("plugin:fs|write_file", n, {
      headers: {
        path: encodeURIComponent(e instanceof URL ? e.toString() : e),
        options: JSON.stringify(t),
      },
    });
}
/*! pako 2.1.0 https://github.com/nodeca/pako @license (MIT AND Zlib) */ const Ya = 4,
  Ji = 0,
  Xi = 1,
  Wa = 2;
function zt(e) {
  let n = e.length;
  for (; --n >= 0;) e[n] = 0;
}
const Ja = 0,
  Ar = 1,
  Xa = 2,
  Qa = 3,
  eo = 258,
  Ri = 29,
  nn = 256,
  Kt = nn + 1 + Ri,
  At = 30,
  Ci = 19,
  Rr = 2 * Kt + 1,
  ut = 15,
  jn = 16,
  to = 7,
  xi = 256,
  Cr = 16,
  xr = 17,
  Lr = 18,
  oi = new Uint8Array([
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5,
    5, 5, 5, 0,
  ]),
  $n = new Uint8Array([
    0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10,
    11, 11, 12, 12, 13, 13,
  ]),
  no = new Uint8Array([
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 3, 7,
  ]),
  zr = new Uint8Array([
    16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15,
  ]),
  io = 512,
  Ke = new Array((Kt + 2) * 2);
zt(Ke);
const Zt = new Array(At * 2);
zt(Zt);
const Yt = new Array(io);
zt(Yt);
const Wt = new Array(eo - Qa + 1);
zt(Wt);
const Li = new Array(Ri);
zt(Li);
const In = new Array(At);
zt(In);
function Pn(e, n, t, i, s) {
  ((this.static_tree = e),
    (this.extra_bits = n),
    (this.extra_base = t),
    (this.elems = i),
    (this.max_length = s),
    (this.has_stree = e && e.length));
}
let Nr, Or, Mr;
function Hn(e, n) {
  ((this.dyn_tree = e), (this.max_code = 0), (this.stat_desc = n));
}
const Ur = (e) => (e < 256 ? Yt[e] : Yt[256 + (e >>> 7)]),
  Jt = (e, n) => {
    ((e.pending_buf[e.pending++] = n & 255),
      (e.pending_buf[e.pending++] = (n >>> 8) & 255));
  },
  Re = (e, n, t) => {
    e.bi_valid > jn - t
      ? ((e.bi_buf |= (n << e.bi_valid) & 65535),
        Jt(e, e.bi_buf),
        (e.bi_buf = n >> (jn - e.bi_valid)),
        (e.bi_valid += t - jn))
      : ((e.bi_buf |= (n << e.bi_valid) & 65535), (e.bi_valid += t));
  },
  He = (e, n, t) => {
    Re(e, t[n * 2], t[n * 2 + 1]);
  },
  Fr = (e, n) => {
    let t = 0;
    do ((t |= e & 1), (e >>>= 1), (t <<= 1));
    while (--n > 0);
    return t >>> 1;
  },
  so = (e) => {
    e.bi_valid === 16
      ? (Jt(e, e.bi_buf), (e.bi_buf = 0), (e.bi_valid = 0))
      : e.bi_valid >= 8 &&
        ((e.pending_buf[e.pending++] = e.bi_buf & 255),
        (e.bi_buf >>= 8),
        (e.bi_valid -= 8));
  },
  ro = (e, n) => {
    const t = n.dyn_tree,
      i = n.max_code,
      s = n.stat_desc.static_tree,
      r = n.stat_desc.has_stree,
      l = n.stat_desc.extra_bits,
      a = n.stat_desc.extra_base,
      c = n.stat_desc.max_length;
    let o,
      u,
      h,
      f,
      d,
      _,
      g = 0;
    for (f = 0; f <= ut; f++) e.bl_count[f] = 0;
    for (t[e.heap[e.heap_max] * 2 + 1] = 0, o = e.heap_max + 1; o < Rr; o++)
      ((u = e.heap[o]),
        (f = t[t[u * 2 + 1] * 2 + 1] + 1),
        f > c && ((f = c), g++),
        (t[u * 2 + 1] = f),
        !(u > i) &&
          (e.bl_count[f]++,
          (d = 0),
          u >= a && (d = l[u - a]),
          (_ = t[u * 2]),
          (e.opt_len += _ * (f + d)),
          r && (e.static_len += _ * (s[u * 2 + 1] + d))));
    if (g !== 0) {
      do {
        for (f = c - 1; e.bl_count[f] === 0;) f--;
        (e.bl_count[f]--, (e.bl_count[f + 1] += 2), e.bl_count[c]--, (g -= 2));
      } while (g > 0);
      for (f = c; f !== 0; f--)
        for (u = e.bl_count[f]; u !== 0;)
          ((h = e.heap[--o]),
            !(h > i) &&
              (t[h * 2 + 1] !== f &&
                ((e.opt_len += (f - t[h * 2 + 1]) * t[h * 2]),
                (t[h * 2 + 1] = f)),
              u--));
    }
  },
  Dr = (e, n, t) => {
    const i = new Array(ut + 1);
    let s = 0,
      r,
      l;
    for (r = 1; r <= ut; r++) ((s = (s + t[r - 1]) << 1), (i[r] = s));
    for (l = 0; l <= n; l++) {
      let a = e[l * 2 + 1];
      a !== 0 && (e[l * 2] = Fr(i[a]++, a));
    }
  },
  ao = () => {
    let e, n, t, i, s;
    const r = new Array(ut + 1);
    for (t = 0, i = 0; i < Ri - 1; i++)
      for (Li[i] = t, e = 0; e < 1 << oi[i]; e++) Wt[t++] = i;
    for (Wt[t - 1] = i, s = 0, i = 0; i < 16; i++)
      for (In[i] = s, e = 0; e < 1 << $n[i]; e++) Yt[s++] = i;
    for (s >>= 7; i < At; i++)
      for (In[i] = s << 7, e = 0; e < 1 << ($n[i] - 7); e++) Yt[256 + s++] = i;
    for (n = 0; n <= ut; n++) r[n] = 0;
    for (e = 0; e <= 143;) ((Ke[e * 2 + 1] = 8), e++, r[8]++);
    for (; e <= 255;) ((Ke[e * 2 + 1] = 9), e++, r[9]++);
    for (; e <= 279;) ((Ke[e * 2 + 1] = 7), e++, r[7]++);
    for (; e <= 287;) ((Ke[e * 2 + 1] = 8), e++, r[8]++);
    for (Dr(Ke, Kt + 1, r), e = 0; e < At; e++)
      ((Zt[e * 2 + 1] = 5), (Zt[e * 2] = Fr(e, 5)));
    ((Nr = new Pn(Ke, oi, nn + 1, Kt, ut)),
      (Or = new Pn(Zt, $n, 0, At, ut)),
      (Mr = new Pn(new Array(0), no, 0, Ci, to)));
  },
  jr = (e) => {
    let n;
    for (n = 0; n < Kt; n++) e.dyn_ltree[n * 2] = 0;
    for (n = 0; n < At; n++) e.dyn_dtree[n * 2] = 0;
    for (n = 0; n < Ci; n++) e.bl_tree[n * 2] = 0;
    ((e.dyn_ltree[xi * 2] = 1),
      (e.opt_len = e.static_len = 0),
      (e.sym_next = e.matches = 0));
  },
  Pr = (e) => {
    (e.bi_valid > 8
      ? Jt(e, e.bi_buf)
      : e.bi_valid > 0 && (e.pending_buf[e.pending++] = e.bi_buf),
      (e.bi_buf = 0),
      (e.bi_valid = 0));
  },
  Qi = (e, n, t, i) => {
    const s = n * 2,
      r = t * 2;
    return e[s] < e[r] || (e[s] === e[r] && i[n] <= i[t]);
  },
  Zn = (e, n, t) => {
    const i = e.heap[t];
    let s = t << 1;
    for (
      ;
      s <= e.heap_len &&
      (s < e.heap_len && Qi(n, e.heap[s + 1], e.heap[s], e.depth) && s++,
      !Qi(n, i, e.heap[s], e.depth));
    )
      ((e.heap[t] = e.heap[s]), (t = s), (s <<= 1));
    e.heap[t] = i;
  },
  es = (e, n, t) => {
    let i,
      s,
      r = 0,
      l,
      a;
    if (e.sym_next !== 0)
      do
        ((i = e.pending_buf[e.sym_buf + r++] & 255),
          (i += (e.pending_buf[e.sym_buf + r++] & 255) << 8),
          (s = e.pending_buf[e.sym_buf + r++]),
          i === 0
            ? He(e, s, n)
            : ((l = Wt[s]),
              He(e, l + nn + 1, n),
              (a = oi[l]),
              a !== 0 && ((s -= Li[l]), Re(e, s, a)),
              i--,
              (l = Ur(i)),
              He(e, l, t),
              (a = $n[l]),
              a !== 0 && ((i -= In[l]), Re(e, i, a))));
      while (r < e.sym_next);
    He(e, xi, n);
  },
  li = (e, n) => {
    const t = n.dyn_tree,
      i = n.stat_desc.static_tree,
      s = n.stat_desc.has_stree,
      r = n.stat_desc.elems;
    let l,
      a,
      c = -1,
      o;
    for (e.heap_len = 0, e.heap_max = Rr, l = 0; l < r; l++)
      t[l * 2] !== 0
        ? ((e.heap[++e.heap_len] = c = l), (e.depth[l] = 0))
        : (t[l * 2 + 1] = 0);
    for (; e.heap_len < 2;)
      ((o = e.heap[++e.heap_len] = c < 2 ? ++c : 0),
        (t[o * 2] = 1),
        (e.depth[o] = 0),
        e.opt_len--,
        s && (e.static_len -= i[o * 2 + 1]));
    for (n.max_code = c, l = e.heap_len >> 1; l >= 1; l--) Zn(e, t, l);
    o = r;
    do
      ((l = e.heap[1]),
        (e.heap[1] = e.heap[e.heap_len--]),
        Zn(e, t, 1),
        (a = e.heap[1]),
        (e.heap[--e.heap_max] = l),
        (e.heap[--e.heap_max] = a),
        (t[o * 2] = t[l * 2] + t[a * 2]),
        (e.depth[o] = (e.depth[l] >= e.depth[a] ? e.depth[l] : e.depth[a]) + 1),
        (t[l * 2 + 1] = t[a * 2 + 1] = o),
        (e.heap[1] = o++),
        Zn(e, t, 1));
    while (e.heap_len >= 2);
    ((e.heap[--e.heap_max] = e.heap[1]), ro(e, n), Dr(t, c, e.bl_count));
  },
  ts = (e, n, t) => {
    let i,
      s = -1,
      r,
      l = n[1],
      a = 0,
      c = 7,
      o = 4;
    for (
      l === 0 && ((c = 138), (o = 3)), n[(t + 1) * 2 + 1] = 65535, i = 0;
      i <= t;
      i++
    )
      ((r = l),
        (l = n[(i + 1) * 2 + 1]),
        !(++a < c && r === l) &&
          (a < o
            ? (e.bl_tree[r * 2] += a)
            : r !== 0
              ? (r !== s && e.bl_tree[r * 2]++, e.bl_tree[Cr * 2]++)
              : a <= 10
                ? e.bl_tree[xr * 2]++
                : e.bl_tree[Lr * 2]++,
          (a = 0),
          (s = r),
          l === 0
            ? ((c = 138), (o = 3))
            : r === l
              ? ((c = 6), (o = 3))
              : ((c = 7), (o = 4))));
  },
  ns = (e, n, t) => {
    let i,
      s = -1,
      r,
      l = n[1],
      a = 0,
      c = 7,
      o = 4;
    for (l === 0 && ((c = 138), (o = 3)), i = 0; i <= t; i++)
      if (((r = l), (l = n[(i + 1) * 2 + 1]), !(++a < c && r === l))) {
        if (a < o)
          do He(e, r, e.bl_tree);
          while (--a !== 0);
        else
          r !== 0
            ? (r !== s && (He(e, r, e.bl_tree), a--),
              He(e, Cr, e.bl_tree),
              Re(e, a - 3, 2))
            : a <= 10
              ? (He(e, xr, e.bl_tree), Re(e, a - 3, 3))
              : (He(e, Lr, e.bl_tree), Re(e, a - 11, 7));
        ((a = 0),
          (s = r),
          l === 0
            ? ((c = 138), (o = 3))
            : r === l
              ? ((c = 6), (o = 3))
              : ((c = 7), (o = 4)));
      }
  },
  oo = (e) => {
    let n;
    for (
      ts(e, e.dyn_ltree, e.l_desc.max_code),
        ts(e, e.dyn_dtree, e.d_desc.max_code),
        li(e, e.bl_desc),
        n = Ci - 1;
      n >= 3 && e.bl_tree[zr[n] * 2 + 1] === 0;
      n--
    );
    return ((e.opt_len += 3 * (n + 1) + 5 + 5 + 4), n);
  },
  lo = (e, n, t, i) => {
    let s;
    for (Re(e, n - 257, 5), Re(e, t - 1, 5), Re(e, i - 4, 4), s = 0; s < i; s++)
      Re(e, e.bl_tree[zr[s] * 2 + 1], 3);
    (ns(e, e.dyn_ltree, n - 1), ns(e, e.dyn_dtree, t - 1));
  },
  uo = (e) => {
    let n = 4093624447,
      t;
    for (t = 0; t <= 31; t++, n >>>= 1)
      if (n & 1 && e.dyn_ltree[t * 2] !== 0) return Ji;
    if (e.dyn_ltree[18] !== 0 || e.dyn_ltree[20] !== 0 || e.dyn_ltree[26] !== 0)
      return Xi;
    for (t = 32; t < nn; t++) if (e.dyn_ltree[t * 2] !== 0) return Xi;
    return Ji;
  };
let is = !1;
const co = (e) => {
    (is || (ao(), (is = !0)),
      (e.l_desc = new Hn(e.dyn_ltree, Nr)),
      (e.d_desc = new Hn(e.dyn_dtree, Or)),
      (e.bl_desc = new Hn(e.bl_tree, Mr)),
      (e.bi_buf = 0),
      (e.bi_valid = 0),
      jr(e));
  },
  Hr = (e, n, t, i) => {
    (Re(e, (Ja << 1) + (i ? 1 : 0), 3),
      Pr(e),
      Jt(e, t),
      Jt(e, ~t),
      t && e.pending_buf.set(e.window.subarray(n, n + t), e.pending),
      (e.pending += t));
  },
  fo = (e) => {
    (Re(e, Ar << 1, 3), He(e, xi, Ke), so(e));
  },
  ho = (e, n, t, i) => {
    let s,
      r,
      l = 0;
    (e.level > 0
      ? (e.strm.data_type === Wa && (e.strm.data_type = uo(e)),
        li(e, e.l_desc),
        li(e, e.d_desc),
        (l = oo(e)),
        (s = (e.opt_len + 3 + 7) >>> 3),
        (r = (e.static_len + 3 + 7) >>> 3),
        r <= s && (s = r))
      : (s = r = t + 5),
      t + 4 <= s && n !== -1
        ? Hr(e, n, t, i)
        : e.strategy === Ya || r === s
          ? (Re(e, (Ar << 1) + (i ? 1 : 0), 3), es(e, Ke, Zt))
          : (Re(e, (Xa << 1) + (i ? 1 : 0), 3),
            lo(e, e.l_desc.max_code + 1, e.d_desc.max_code + 1, l + 1),
            es(e, e.dyn_ltree, e.dyn_dtree)),
      jr(e),
      i && Pr(e));
  },
  po = (e, n, t) => (
    (e.pending_buf[e.sym_buf + e.sym_next++] = n),
    (e.pending_buf[e.sym_buf + e.sym_next++] = n >> 8),
    (e.pending_buf[e.sym_buf + e.sym_next++] = t),
    n === 0
      ? e.dyn_ltree[t * 2]++
      : (e.matches++,
        n--,
        e.dyn_ltree[(Wt[t] + nn + 1) * 2]++,
        e.dyn_dtree[Ur(n) * 2]++),
    e.sym_next === e.sym_end
  );
var _o = co,
  go = Hr,
  mo = ho,
  bo = po,
  vo = fo,
  wo = {
    _tr_init: _o,
    _tr_stored_block: go,
    _tr_flush_block: mo,
    _tr_tally: bo,
    _tr_align: vo,
  };
const ko = (e, n, t, i) => {
  let s = (e & 65535) | 0,
    r = ((e >>> 16) & 65535) | 0,
    l = 0;
  for (; t !== 0;) {
    ((l = t > 2e3 ? 2e3 : t), (t -= l));
    do ((s = (s + n[i++]) | 0), (r = (r + s) | 0));
    while (--l);
    ((s %= 65521), (r %= 65521));
  }
  return s | (r << 16) | 0;
};
var Xt = ko;
const yo = () => {
    let e,
      n = [];
    for (var t = 0; t < 256; t++) {
      e = t;
      for (var i = 0; i < 8; i++) e = e & 1 ? 3988292384 ^ (e >>> 1) : e >>> 1;
      n[t] = e;
    }
    return n;
  },
  So = new Uint32Array(yo()),
  $o = (e, n, t, i) => {
    const s = So,
      r = i + t;
    e ^= -1;
    for (let l = i; l < r; l++) e = (e >>> 8) ^ s[(e ^ n[l]) & 255];
    return e ^ -1;
  };
var ve = $o,
  gt = {
    2: "need dictionary",
    1: "stream end",
    0: "",
    "-1": "file error",
    "-2": "stream error",
    "-3": "data error",
    "-4": "insufficient memory",
    "-5": "buffer error",
    "-6": "incompatible version",
  },
  sn = {
    Z_NO_FLUSH: 0,
    Z_PARTIAL_FLUSH: 1,
    Z_SYNC_FLUSH: 2,
    Z_FULL_FLUSH: 3,
    Z_FINISH: 4,
    Z_BLOCK: 5,
    Z_TREES: 6,
    Z_OK: 0,
    Z_STREAM_END: 1,
    Z_NEED_DICT: 2,
    Z_ERRNO: -1,
    Z_STREAM_ERROR: -2,
    Z_DATA_ERROR: -3,
    Z_MEM_ERROR: -4,
    Z_BUF_ERROR: -5,
    Z_NO_COMPRESSION: 0,
    Z_BEST_SPEED: 1,
    Z_BEST_COMPRESSION: 9,
    Z_DEFAULT_COMPRESSION: -1,
    Z_FILTERED: 1,
    Z_HUFFMAN_ONLY: 2,
    Z_RLE: 3,
    Z_FIXED: 4,
    Z_DEFAULT_STRATEGY: 0,
    Z_BINARY: 0,
    Z_TEXT: 1,
    Z_UNKNOWN: 2,
    Z_DEFLATED: 8,
  };
const {
    _tr_init: Eo,
    _tr_stored_block: ui,
    _tr_flush_block: To,
    _tr_tally: it,
    _tr_align: Io,
  } = wo,
  {
    Z_NO_FLUSH: st,
    Z_PARTIAL_FLUSH: Ao,
    Z_FULL_FLUSH: Ro,
    Z_FINISH: Oe,
    Z_BLOCK: ss,
    Z_OK: ke,
    Z_STREAM_END: rs,
    Z_STREAM_ERROR: Ze,
    Z_DATA_ERROR: Co,
    Z_BUF_ERROR: Gn,
    Z_DEFAULT_COMPRESSION: xo,
    Z_FILTERED: Lo,
    Z_HUFFMAN_ONLY: hn,
    Z_RLE: zo,
    Z_FIXED: No,
    Z_DEFAULT_STRATEGY: Oo,
    Z_UNKNOWN: Mo,
    Z_DEFLATED: Ln,
  } = sn,
  Uo = 9,
  Fo = 15,
  Do = 8,
  jo = 29,
  Po = 256,
  ci = Po + 1 + jo,
  Ho = 30,
  Zo = 19,
  Go = 2 * ci + 1,
  Bo = 15,
  ue = 3,
  tt = 258,
  Ge = tt + ue + 1,
  Vo = 32,
  Ct = 42,
  zi = 57,
  fi = 69,
  di = 73,
  hi = 91,
  pi = 103,
  ct = 113,
  jt = 666,
  Te = 1,
  Nt = 2,
  mt = 3,
  Ot = 4,
  qo = 3,
  ft = (e, n) => ((e.msg = gt[n]), n),
  as = (e) => e * 2 - (e > 4 ? 9 : 0),
  Qe = (e) => {
    let n = e.length;
    for (; --n >= 0;) e[n] = 0;
  },
  Ko = (e) => {
    let n,
      t,
      i,
      s = e.w_size;
    ((n = e.hash_size), (i = n));
    do ((t = e.head[--i]), (e.head[i] = t >= s ? t - s : 0));
    while (--n);
    ((n = s), (i = n));
    do ((t = e.prev[--i]), (e.prev[i] = t >= s ? t - s : 0));
    while (--n);
  };
let Yo = (e, n, t) => ((n << e.hash_shift) ^ t) & e.hash_mask,
  rt = Yo;
const Ce = (e) => {
    const n = e.state;
    let t = n.pending;
    (t > e.avail_out && (t = e.avail_out),
      t !== 0 &&
        (e.output.set(
          n.pending_buf.subarray(n.pending_out, n.pending_out + t),
          e.next_out,
        ),
        (e.next_out += t),
        (n.pending_out += t),
        (e.total_out += t),
        (e.avail_out -= t),
        (n.pending -= t),
        n.pending === 0 && (n.pending_out = 0)));
  },
  xe = (e, n) => {
    (To(
      e,
      e.block_start >= 0 ? e.block_start : -1,
      e.strstart - e.block_start,
      n,
    ),
      (e.block_start = e.strstart),
      Ce(e.strm));
  },
  ce = (e, n) => {
    e.pending_buf[e.pending++] = n;
  },
  Ut = (e, n) => {
    ((e.pending_buf[e.pending++] = (n >>> 8) & 255),
      (e.pending_buf[e.pending++] = n & 255));
  },
  _i = (e, n, t, i) => {
    let s = e.avail_in;
    return (
      s > i && (s = i),
      s === 0
        ? 0
        : ((e.avail_in -= s),
          n.set(e.input.subarray(e.next_in, e.next_in + s), t),
          e.state.wrap === 1
            ? (e.adler = Xt(e.adler, n, s, t))
            : e.state.wrap === 2 && (e.adler = ve(e.adler, n, s, t)),
          (e.next_in += s),
          (e.total_in += s),
          s)
    );
  },
  Zr = (e, n) => {
    let t = e.max_chain_length,
      i = e.strstart,
      s,
      r,
      l = e.prev_length,
      a = e.nice_match;
    const c = e.strstart > e.w_size - Ge ? e.strstart - (e.w_size - Ge) : 0,
      o = e.window,
      u = e.w_mask,
      h = e.prev,
      f = e.strstart + tt;
    let d = o[i + l - 1],
      _ = o[i + l];
    (e.prev_length >= e.good_match && (t >>= 2),
      a > e.lookahead && (a = e.lookahead));
    do
      if (
        ((s = n),
        !(
          o[s + l] !== _ ||
          o[s + l - 1] !== d ||
          o[s] !== o[i] ||
          o[++s] !== o[i + 1]
        ))
      ) {
        ((i += 2), s++);
        do;
        while (
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          o[++i] === o[++s] &&
          i < f
        );
        if (((r = tt - (f - i)), (i = f - tt), r > l)) {
          if (((e.match_start = n), (l = r), r >= a)) break;
          ((d = o[i + l - 1]), (_ = o[i + l]));
        }
      }
    while ((n = h[n & u]) > c && --t !== 0);
    return l <= e.lookahead ? l : e.lookahead;
  },
  xt = (e) => {
    const n = e.w_size;
    let t, i, s;
    do {
      if (
        ((i = e.window_size - e.lookahead - e.strstart),
        e.strstart >= n + (n - Ge) &&
          (e.window.set(e.window.subarray(n, n + n - i), 0),
          (e.match_start -= n),
          (e.strstart -= n),
          (e.block_start -= n),
          e.insert > e.strstart && (e.insert = e.strstart),
          Ko(e),
          (i += n)),
        e.strm.avail_in === 0)
      )
        break;
      if (
        ((t = _i(e.strm, e.window, e.strstart + e.lookahead, i)),
        (e.lookahead += t),
        e.lookahead + e.insert >= ue)
      )
        for (
          s = e.strstart - e.insert,
            e.ins_h = e.window[s],
            e.ins_h = rt(e, e.ins_h, e.window[s + 1]);
          e.insert &&
          ((e.ins_h = rt(e, e.ins_h, e.window[s + ue - 1])),
          (e.prev[s & e.w_mask] = e.head[e.ins_h]),
          (e.head[e.ins_h] = s),
          s++,
          e.insert--,
          !(e.lookahead + e.insert < ue));
        );
    } while (e.lookahead < Ge && e.strm.avail_in !== 0);
  },
  Gr = (e, n) => {
    let t =
        e.pending_buf_size - 5 > e.w_size ? e.w_size : e.pending_buf_size - 5,
      i,
      s,
      r,
      l = 0,
      a = e.strm.avail_in;
    do {
      if (
        ((i = 65535),
        (r = (e.bi_valid + 42) >> 3),
        e.strm.avail_out < r ||
          ((r = e.strm.avail_out - r),
          (s = e.strstart - e.block_start),
          i > s + e.strm.avail_in && (i = s + e.strm.avail_in),
          i > r && (i = r),
          i < t &&
            ((i === 0 && n !== Oe) || n === st || i !== s + e.strm.avail_in)))
      )
        break;
      ((l = n === Oe && i === s + e.strm.avail_in ? 1 : 0),
        ui(e, 0, 0, l),
        (e.pending_buf[e.pending - 4] = i),
        (e.pending_buf[e.pending - 3] = i >> 8),
        (e.pending_buf[e.pending - 2] = ~i),
        (e.pending_buf[e.pending - 1] = ~i >> 8),
        Ce(e.strm),
        s &&
          (s > i && (s = i),
          e.strm.output.set(
            e.window.subarray(e.block_start, e.block_start + s),
            e.strm.next_out,
          ),
          (e.strm.next_out += s),
          (e.strm.avail_out -= s),
          (e.strm.total_out += s),
          (e.block_start += s),
          (i -= s)),
        i &&
          (_i(e.strm, e.strm.output, e.strm.next_out, i),
          (e.strm.next_out += i),
          (e.strm.avail_out -= i),
          (e.strm.total_out += i)));
    } while (l === 0);
    return (
      (a -= e.strm.avail_in),
      a &&
        (a >= e.w_size
          ? ((e.matches = 2),
            e.window.set(
              e.strm.input.subarray(e.strm.next_in - e.w_size, e.strm.next_in),
              0,
            ),
            (e.strstart = e.w_size),
            (e.insert = e.strstart))
          : (e.window_size - e.strstart <= a &&
              ((e.strstart -= e.w_size),
              e.window.set(
                e.window.subarray(e.w_size, e.w_size + e.strstart),
                0,
              ),
              e.matches < 2 && e.matches++,
              e.insert > e.strstart && (e.insert = e.strstart)),
            e.window.set(
              e.strm.input.subarray(e.strm.next_in - a, e.strm.next_in),
              e.strstart,
            ),
            (e.strstart += a),
            (e.insert += a > e.w_size - e.insert ? e.w_size - e.insert : a)),
        (e.block_start = e.strstart)),
      e.high_water < e.strstart && (e.high_water = e.strstart),
      l
        ? Ot
        : n !== st &&
            n !== Oe &&
            e.strm.avail_in === 0 &&
            e.strstart === e.block_start
          ? Nt
          : ((r = e.window_size - e.strstart),
            e.strm.avail_in > r &&
              e.block_start >= e.w_size &&
              ((e.block_start -= e.w_size),
              (e.strstart -= e.w_size),
              e.window.set(
                e.window.subarray(e.w_size, e.w_size + e.strstart),
                0,
              ),
              e.matches < 2 && e.matches++,
              (r += e.w_size),
              e.insert > e.strstart && (e.insert = e.strstart)),
            r > e.strm.avail_in && (r = e.strm.avail_in),
            r &&
              (_i(e.strm, e.window, e.strstart, r),
              (e.strstart += r),
              (e.insert += r > e.w_size - e.insert ? e.w_size - e.insert : r)),
            e.high_water < e.strstart && (e.high_water = e.strstart),
            (r = (e.bi_valid + 42) >> 3),
            (r =
              e.pending_buf_size - r > 65535 ? 65535 : e.pending_buf_size - r),
            (t = r > e.w_size ? e.w_size : r),
            (s = e.strstart - e.block_start),
            (s >= t ||
              ((s || n === Oe) &&
                n !== st &&
                e.strm.avail_in === 0 &&
                s <= r)) &&
              ((i = s > r ? r : s),
              (l = n === Oe && e.strm.avail_in === 0 && i === s ? 1 : 0),
              ui(e, e.block_start, i, l),
              (e.block_start += i),
              Ce(e.strm)),
            l ? mt : Te)
    );
  },
  Bn = (e, n) => {
    let t, i;
    for (;;) {
      if (e.lookahead < Ge) {
        if ((xt(e), e.lookahead < Ge && n === st)) return Te;
        if (e.lookahead === 0) break;
      }
      if (
        ((t = 0),
        e.lookahead >= ue &&
          ((e.ins_h = rt(e, e.ins_h, e.window[e.strstart + ue - 1])),
          (t = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h]),
          (e.head[e.ins_h] = e.strstart)),
        t !== 0 &&
          e.strstart - t <= e.w_size - Ge &&
          (e.match_length = Zr(e, t)),
        e.match_length >= ue)
      )
        if (
          ((i = it(e, e.strstart - e.match_start, e.match_length - ue)),
          (e.lookahead -= e.match_length),
          e.match_length <= e.max_lazy_match && e.lookahead >= ue)
        ) {
          e.match_length--;
          do
            (e.strstart++,
              (e.ins_h = rt(e, e.ins_h, e.window[e.strstart + ue - 1])),
              (t = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h]),
              (e.head[e.ins_h] = e.strstart));
          while (--e.match_length !== 0);
          e.strstart++;
        } else
          ((e.strstart += e.match_length),
            (e.match_length = 0),
            (e.ins_h = e.window[e.strstart]),
            (e.ins_h = rt(e, e.ins_h, e.window[e.strstart + 1])));
      else ((i = it(e, 0, e.window[e.strstart])), e.lookahead--, e.strstart++);
      if (i && (xe(e, !1), e.strm.avail_out === 0)) return Te;
    }
    return (
      (e.insert = e.strstart < ue - 1 ? e.strstart : ue - 1),
      n === Oe
        ? (xe(e, !0), e.strm.avail_out === 0 ? mt : Ot)
        : e.sym_next && (xe(e, !1), e.strm.avail_out === 0)
          ? Te
          : Nt
    );
  },
  St = (e, n) => {
    let t, i, s;
    for (;;) {
      if (e.lookahead < Ge) {
        if ((xt(e), e.lookahead < Ge && n === st)) return Te;
        if (e.lookahead === 0) break;
      }
      if (
        ((t = 0),
        e.lookahead >= ue &&
          ((e.ins_h = rt(e, e.ins_h, e.window[e.strstart + ue - 1])),
          (t = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h]),
          (e.head[e.ins_h] = e.strstart)),
        (e.prev_length = e.match_length),
        (e.prev_match = e.match_start),
        (e.match_length = ue - 1),
        t !== 0 &&
          e.prev_length < e.max_lazy_match &&
          e.strstart - t <= e.w_size - Ge &&
          ((e.match_length = Zr(e, t)),
          e.match_length <= 5 &&
            (e.strategy === Lo ||
              (e.match_length === ue && e.strstart - e.match_start > 4096)) &&
            (e.match_length = ue - 1)),
        e.prev_length >= ue && e.match_length <= e.prev_length)
      ) {
        ((s = e.strstart + e.lookahead - ue),
          (i = it(e, e.strstart - 1 - e.prev_match, e.prev_length - ue)),
          (e.lookahead -= e.prev_length - 1),
          (e.prev_length -= 2));
        do
          ++e.strstart <= s &&
            ((e.ins_h = rt(e, e.ins_h, e.window[e.strstart + ue - 1])),
            (t = e.prev[e.strstart & e.w_mask] = e.head[e.ins_h]),
            (e.head[e.ins_h] = e.strstart));
        while (--e.prev_length !== 0);
        if (
          ((e.match_available = 0),
          (e.match_length = ue - 1),
          e.strstart++,
          i && (xe(e, !1), e.strm.avail_out === 0))
        )
          return Te;
      } else if (e.match_available) {
        if (
          ((i = it(e, 0, e.window[e.strstart - 1])),
          i && xe(e, !1),
          e.strstart++,
          e.lookahead--,
          e.strm.avail_out === 0)
        )
          return Te;
      } else ((e.match_available = 1), e.strstart++, e.lookahead--);
    }
    return (
      e.match_available &&
        ((i = it(e, 0, e.window[e.strstart - 1])), (e.match_available = 0)),
      (e.insert = e.strstart < ue - 1 ? e.strstart : ue - 1),
      n === Oe
        ? (xe(e, !0), e.strm.avail_out === 0 ? mt : Ot)
        : e.sym_next && (xe(e, !1), e.strm.avail_out === 0)
          ? Te
          : Nt
    );
  },
  Wo = (e, n) => {
    let t, i, s, r;
    const l = e.window;
    for (;;) {
      if (e.lookahead <= tt) {
        if ((xt(e), e.lookahead <= tt && n === st)) return Te;
        if (e.lookahead === 0) break;
      }
      if (
        ((e.match_length = 0),
        e.lookahead >= ue &&
          e.strstart > 0 &&
          ((s = e.strstart - 1),
          (i = l[s]),
          i === l[++s] && i === l[++s] && i === l[++s]))
      ) {
        r = e.strstart + tt;
        do;
        while (
          i === l[++s] &&
          i === l[++s] &&
          i === l[++s] &&
          i === l[++s] &&
          i === l[++s] &&
          i === l[++s] &&
          i === l[++s] &&
          i === l[++s] &&
          s < r
        );
        ((e.match_length = tt - (r - s)),
          e.match_length > e.lookahead && (e.match_length = e.lookahead));
      }
      if (
        (e.match_length >= ue
          ? ((t = it(e, 1, e.match_length - ue)),
            (e.lookahead -= e.match_length),
            (e.strstart += e.match_length),
            (e.match_length = 0))
          : ((t = it(e, 0, e.window[e.strstart])), e.lookahead--, e.strstart++),
        t && (xe(e, !1), e.strm.avail_out === 0))
      )
        return Te;
    }
    return (
      (e.insert = 0),
      n === Oe
        ? (xe(e, !0), e.strm.avail_out === 0 ? mt : Ot)
        : e.sym_next && (xe(e, !1), e.strm.avail_out === 0)
          ? Te
          : Nt
    );
  },
  Jo = (e, n) => {
    let t;
    for (;;) {
      if (e.lookahead === 0 && (xt(e), e.lookahead === 0)) {
        if (n === st) return Te;
        break;
      }
      if (
        ((e.match_length = 0),
        (t = it(e, 0, e.window[e.strstart])),
        e.lookahead--,
        e.strstart++,
        t && (xe(e, !1), e.strm.avail_out === 0))
      )
        return Te;
    }
    return (
      (e.insert = 0),
      n === Oe
        ? (xe(e, !0), e.strm.avail_out === 0 ? mt : Ot)
        : e.sym_next && (xe(e, !1), e.strm.avail_out === 0)
          ? Te
          : Nt
    );
  };
function Pe(e, n, t, i, s) {
  ((this.good_length = e),
    (this.max_lazy = n),
    (this.nice_length = t),
    (this.max_chain = i),
    (this.func = s));
}
const Pt = [
    new Pe(0, 0, 0, 0, Gr),
    new Pe(4, 4, 8, 4, Bn),
    new Pe(4, 5, 16, 8, Bn),
    new Pe(4, 6, 32, 32, Bn),
    new Pe(4, 4, 16, 16, St),
    new Pe(8, 16, 32, 32, St),
    new Pe(8, 16, 128, 128, St),
    new Pe(8, 32, 128, 256, St),
    new Pe(32, 128, 258, 1024, St),
    new Pe(32, 258, 258, 4096, St),
  ],
  Xo = (e) => {
    ((e.window_size = 2 * e.w_size),
      Qe(e.head),
      (e.max_lazy_match = Pt[e.level].max_lazy),
      (e.good_match = Pt[e.level].good_length),
      (e.nice_match = Pt[e.level].nice_length),
      (e.max_chain_length = Pt[e.level].max_chain),
      (e.strstart = 0),
      (e.block_start = 0),
      (e.lookahead = 0),
      (e.insert = 0),
      (e.match_length = e.prev_length = ue - 1),
      (e.match_available = 0),
      (e.ins_h = 0));
  };
function Qo() {
  ((this.strm = null),
    (this.status = 0),
    (this.pending_buf = null),
    (this.pending_buf_size = 0),
    (this.pending_out = 0),
    (this.pending = 0),
    (this.wrap = 0),
    (this.gzhead = null),
    (this.gzindex = 0),
    (this.method = Ln),
    (this.last_flush = -1),
    (this.w_size = 0),
    (this.w_bits = 0),
    (this.w_mask = 0),
    (this.window = null),
    (this.window_size = 0),
    (this.prev = null),
    (this.head = null),
    (this.ins_h = 0),
    (this.hash_size = 0),
    (this.hash_bits = 0),
    (this.hash_mask = 0),
    (this.hash_shift = 0),
    (this.block_start = 0),
    (this.match_length = 0),
    (this.prev_match = 0),
    (this.match_available = 0),
    (this.strstart = 0),
    (this.match_start = 0),
    (this.lookahead = 0),
    (this.prev_length = 0),
    (this.max_chain_length = 0),
    (this.max_lazy_match = 0),
    (this.level = 0),
    (this.strategy = 0),
    (this.good_match = 0),
    (this.nice_match = 0),
    (this.dyn_ltree = new Uint16Array(Go * 2)),
    (this.dyn_dtree = new Uint16Array((2 * Ho + 1) * 2)),
    (this.bl_tree = new Uint16Array((2 * Zo + 1) * 2)),
    Qe(this.dyn_ltree),
    Qe(this.dyn_dtree),
    Qe(this.bl_tree),
    (this.l_desc = null),
    (this.d_desc = null),
    (this.bl_desc = null),
    (this.bl_count = new Uint16Array(Bo + 1)),
    (this.heap = new Uint16Array(2 * ci + 1)),
    Qe(this.heap),
    (this.heap_len = 0),
    (this.heap_max = 0),
    (this.depth = new Uint16Array(2 * ci + 1)),
    Qe(this.depth),
    (this.sym_buf = 0),
    (this.lit_bufsize = 0),
    (this.sym_next = 0),
    (this.sym_end = 0),
    (this.opt_len = 0),
    (this.static_len = 0),
    (this.matches = 0),
    (this.insert = 0),
    (this.bi_buf = 0),
    (this.bi_valid = 0));
}
const rn = (e) => {
    if (!e) return 1;
    const n = e.state;
    return !n ||
      n.strm !== e ||
      (n.status !== Ct &&
        n.status !== zi &&
        n.status !== fi &&
        n.status !== di &&
        n.status !== hi &&
        n.status !== pi &&
        n.status !== ct &&
        n.status !== jt)
      ? 1
      : 0;
  },
  Br = (e) => {
    if (rn(e)) return ft(e, Ze);
    ((e.total_in = e.total_out = 0), (e.data_type = Mo));
    const n = e.state;
    return (
      (n.pending = 0),
      (n.pending_out = 0),
      n.wrap < 0 && (n.wrap = -n.wrap),
      (n.status = n.wrap === 2 ? zi : n.wrap ? Ct : ct),
      (e.adler = n.wrap === 2 ? 0 : 1),
      (n.last_flush = -2),
      Eo(n),
      ke
    );
  },
  Vr = (e) => {
    const n = Br(e);
    return (n === ke && Xo(e.state), n);
  },
  el = (e, n) =>
    rn(e) || e.state.wrap !== 2 ? Ze : ((e.state.gzhead = n), ke),
  qr = (e, n, t, i, s, r) => {
    if (!e) return Ze;
    let l = 1;
    if (
      (n === xo && (n = 6),
      i < 0 ? ((l = 0), (i = -i)) : i > 15 && ((l = 2), (i -= 16)),
      s < 1 ||
        s > Uo ||
        t !== Ln ||
        i < 8 ||
        i > 15 ||
        n < 0 ||
        n > 9 ||
        r < 0 ||
        r > No ||
        (i === 8 && l !== 1))
    )
      return ft(e, Ze);
    i === 8 && (i = 9);
    const a = new Qo();
    return (
      (e.state = a),
      (a.strm = e),
      (a.status = Ct),
      (a.wrap = l),
      (a.gzhead = null),
      (a.w_bits = i),
      (a.w_size = 1 << a.w_bits),
      (a.w_mask = a.w_size - 1),
      (a.hash_bits = s + 7),
      (a.hash_size = 1 << a.hash_bits),
      (a.hash_mask = a.hash_size - 1),
      (a.hash_shift = ~~((a.hash_bits + ue - 1) / ue)),
      (a.window = new Uint8Array(a.w_size * 2)),
      (a.head = new Uint16Array(a.hash_size)),
      (a.prev = new Uint16Array(a.w_size)),
      (a.lit_bufsize = 1 << (s + 6)),
      (a.pending_buf_size = a.lit_bufsize * 4),
      (a.pending_buf = new Uint8Array(a.pending_buf_size)),
      (a.sym_buf = a.lit_bufsize),
      (a.sym_end = (a.lit_bufsize - 1) * 3),
      (a.level = n),
      (a.strategy = r),
      (a.method = t),
      Vr(e)
    );
  },
  tl = (e, n) => qr(e, n, Ln, Fo, Do, Oo),
  nl = (e, n) => {
    if (rn(e) || n > ss || n < 0) return e ? ft(e, Ze) : Ze;
    const t = e.state;
    if (
      !e.output ||
      (e.avail_in !== 0 && !e.input) ||
      (t.status === jt && n !== Oe)
    )
      return ft(e, e.avail_out === 0 ? Gn : Ze);
    const i = t.last_flush;
    if (((t.last_flush = n), t.pending !== 0)) {
      if ((Ce(e), e.avail_out === 0)) return ((t.last_flush = -1), ke);
    } else if (e.avail_in === 0 && as(n) <= as(i) && n !== Oe) return ft(e, Gn);
    if (t.status === jt && e.avail_in !== 0) return ft(e, Gn);
    if ((t.status === Ct && t.wrap === 0 && (t.status = ct), t.status === Ct)) {
      let s = (Ln + ((t.w_bits - 8) << 4)) << 8,
        r = -1;
      if (
        (t.strategy >= hn || t.level < 2
          ? (r = 0)
          : t.level < 6
            ? (r = 1)
            : t.level === 6
              ? (r = 2)
              : (r = 3),
        (s |= r << 6),
        t.strstart !== 0 && (s |= Vo),
        (s += 31 - (s % 31)),
        Ut(t, s),
        t.strstart !== 0 && (Ut(t, e.adler >>> 16), Ut(t, e.adler & 65535)),
        (e.adler = 1),
        (t.status = ct),
        Ce(e),
        t.pending !== 0)
      )
        return ((t.last_flush = -1), ke);
    }
    if (t.status === zi) {
      if (((e.adler = 0), ce(t, 31), ce(t, 139), ce(t, 8), t.gzhead))
        (ce(
          t,
          (t.gzhead.text ? 1 : 0) +
            (t.gzhead.hcrc ? 2 : 0) +
            (t.gzhead.extra ? 4 : 0) +
            (t.gzhead.name ? 8 : 0) +
            (t.gzhead.comment ? 16 : 0),
        ),
          ce(t, t.gzhead.time & 255),
          ce(t, (t.gzhead.time >> 8) & 255),
          ce(t, (t.gzhead.time >> 16) & 255),
          ce(t, (t.gzhead.time >> 24) & 255),
          ce(t, t.level === 9 ? 2 : t.strategy >= hn || t.level < 2 ? 4 : 0),
          ce(t, t.gzhead.os & 255),
          t.gzhead.extra &&
            t.gzhead.extra.length &&
            (ce(t, t.gzhead.extra.length & 255),
            ce(t, (t.gzhead.extra.length >> 8) & 255)),
          t.gzhead.hcrc && (e.adler = ve(e.adler, t.pending_buf, t.pending, 0)),
          (t.gzindex = 0),
          (t.status = fi));
      else if (
        (ce(t, 0),
        ce(t, 0),
        ce(t, 0),
        ce(t, 0),
        ce(t, 0),
        ce(t, t.level === 9 ? 2 : t.strategy >= hn || t.level < 2 ? 4 : 0),
        ce(t, qo),
        (t.status = ct),
        Ce(e),
        t.pending !== 0)
      )
        return ((t.last_flush = -1), ke);
    }
    if (t.status === fi) {
      if (t.gzhead.extra) {
        let s = t.pending,
          r = (t.gzhead.extra.length & 65535) - t.gzindex;
        for (; t.pending + r > t.pending_buf_size;) {
          let a = t.pending_buf_size - t.pending;
          if (
            (t.pending_buf.set(
              t.gzhead.extra.subarray(t.gzindex, t.gzindex + a),
              t.pending,
            ),
            (t.pending = t.pending_buf_size),
            t.gzhead.hcrc &&
              t.pending > s &&
              (e.adler = ve(e.adler, t.pending_buf, t.pending - s, s)),
            (t.gzindex += a),
            Ce(e),
            t.pending !== 0)
          )
            return ((t.last_flush = -1), ke);
          ((s = 0), (r -= a));
        }
        let l = new Uint8Array(t.gzhead.extra);
        (t.pending_buf.set(l.subarray(t.gzindex, t.gzindex + r), t.pending),
          (t.pending += r),
          t.gzhead.hcrc &&
            t.pending > s &&
            (e.adler = ve(e.adler, t.pending_buf, t.pending - s, s)),
          (t.gzindex = 0));
      }
      t.status = di;
    }
    if (t.status === di) {
      if (t.gzhead.name) {
        let s = t.pending,
          r;
        do {
          if (t.pending === t.pending_buf_size) {
            if (
              (t.gzhead.hcrc &&
                t.pending > s &&
                (e.adler = ve(e.adler, t.pending_buf, t.pending - s, s)),
              Ce(e),
              t.pending !== 0)
            )
              return ((t.last_flush = -1), ke);
            s = 0;
          }
          (t.gzindex < t.gzhead.name.length
            ? (r = t.gzhead.name.charCodeAt(t.gzindex++) & 255)
            : (r = 0),
            ce(t, r));
        } while (r !== 0);
        (t.gzhead.hcrc &&
          t.pending > s &&
          (e.adler = ve(e.adler, t.pending_buf, t.pending - s, s)),
          (t.gzindex = 0));
      }
      t.status = hi;
    }
    if (t.status === hi) {
      if (t.gzhead.comment) {
        let s = t.pending,
          r;
        do {
          if (t.pending === t.pending_buf_size) {
            if (
              (t.gzhead.hcrc &&
                t.pending > s &&
                (e.adler = ve(e.adler, t.pending_buf, t.pending - s, s)),
              Ce(e),
              t.pending !== 0)
            )
              return ((t.last_flush = -1), ke);
            s = 0;
          }
          (t.gzindex < t.gzhead.comment.length
            ? (r = t.gzhead.comment.charCodeAt(t.gzindex++) & 255)
            : (r = 0),
            ce(t, r));
        } while (r !== 0);
        t.gzhead.hcrc &&
          t.pending > s &&
          (e.adler = ve(e.adler, t.pending_buf, t.pending - s, s));
      }
      t.status = pi;
    }
    if (t.status === pi) {
      if (t.gzhead.hcrc) {
        if (t.pending + 2 > t.pending_buf_size && (Ce(e), t.pending !== 0))
          return ((t.last_flush = -1), ke);
        (ce(t, e.adler & 255), ce(t, (e.adler >> 8) & 255), (e.adler = 0));
      }
      if (((t.status = ct), Ce(e), t.pending !== 0))
        return ((t.last_flush = -1), ke);
    }
    if (
      e.avail_in !== 0 ||
      t.lookahead !== 0 ||
      (n !== st && t.status !== jt)
    ) {
      let s =
        t.level === 0
          ? Gr(t, n)
          : t.strategy === hn
            ? Jo(t, n)
            : t.strategy === zo
              ? Wo(t, n)
              : Pt[t.level].func(t, n);
      if (((s === mt || s === Ot) && (t.status = jt), s === Te || s === mt))
        return (e.avail_out === 0 && (t.last_flush = -1), ke);
      if (
        s === Nt &&
        (n === Ao
          ? Io(t)
          : n !== ss &&
            (ui(t, 0, 0, !1),
            n === Ro &&
              (Qe(t.head),
              t.lookahead === 0 &&
                ((t.strstart = 0), (t.block_start = 0), (t.insert = 0)))),
        Ce(e),
        e.avail_out === 0)
      )
        return ((t.last_flush = -1), ke);
    }
    return n !== Oe
      ? ke
      : t.wrap <= 0
        ? rs
        : (t.wrap === 2
            ? (ce(t, e.adler & 255),
              ce(t, (e.adler >> 8) & 255),
              ce(t, (e.adler >> 16) & 255),
              ce(t, (e.adler >> 24) & 255),
              ce(t, e.total_in & 255),
              ce(t, (e.total_in >> 8) & 255),
              ce(t, (e.total_in >> 16) & 255),
              ce(t, (e.total_in >> 24) & 255))
            : (Ut(t, e.adler >>> 16), Ut(t, e.adler & 65535)),
          Ce(e),
          t.wrap > 0 && (t.wrap = -t.wrap),
          t.pending !== 0 ? ke : rs);
  },
  il = (e) => {
    if (rn(e)) return Ze;
    const n = e.state.status;
    return ((e.state = null), n === ct ? ft(e, Co) : ke);
  },
  sl = (e, n) => {
    let t = n.length;
    if (rn(e)) return Ze;
    const i = e.state,
      s = i.wrap;
    if (s === 2 || (s === 1 && i.status !== Ct) || i.lookahead) return Ze;
    if (
      (s === 1 && (e.adler = Xt(e.adler, n, t, 0)), (i.wrap = 0), t >= i.w_size)
    ) {
      s === 0 &&
        (Qe(i.head), (i.strstart = 0), (i.block_start = 0), (i.insert = 0));
      let c = new Uint8Array(i.w_size);
      (c.set(n.subarray(t - i.w_size, t), 0), (n = c), (t = i.w_size));
    }
    const r = e.avail_in,
      l = e.next_in,
      a = e.input;
    for (
      e.avail_in = t, e.next_in = 0, e.input = n, xt(i);
      i.lookahead >= ue;
    ) {
      let c = i.strstart,
        o = i.lookahead - (ue - 1);
      do
        ((i.ins_h = rt(i, i.ins_h, i.window[c + ue - 1])),
          (i.prev[c & i.w_mask] = i.head[i.ins_h]),
          (i.head[i.ins_h] = c),
          c++);
      while (--o);
      ((i.strstart = c), (i.lookahead = ue - 1), xt(i));
    }
    return (
      (i.strstart += i.lookahead),
      (i.block_start = i.strstart),
      (i.insert = i.lookahead),
      (i.lookahead = 0),
      (i.match_length = i.prev_length = ue - 1),
      (i.match_available = 0),
      (e.next_in = l),
      (e.input = a),
      (e.avail_in = r),
      (i.wrap = s),
      ke
    );
  };
var rl = tl,
  al = qr,
  ol = Vr,
  ll = Br,
  ul = el,
  cl = nl,
  fl = il,
  dl = sl,
  hl = "pako deflate (from Nodeca project)",
  Gt = {
    deflateInit: rl,
    deflateInit2: al,
    deflateReset: ol,
    deflateResetKeep: ll,
    deflateSetHeader: ul,
    deflate: cl,
    deflateEnd: fl,
    deflateSetDictionary: dl,
    deflateInfo: hl,
  };
const pl = (e, n) => Object.prototype.hasOwnProperty.call(e, n);
var _l = function (e) {
    const n = Array.prototype.slice.call(arguments, 1);
    for (; n.length;) {
      const t = n.shift();
      if (t) {
        if (typeof t != "object") throw new TypeError(t + "must be non-object");
        for (const i in t) pl(t, i) && (e[i] = t[i]);
      }
    }
    return e;
  },
  gl = (e) => {
    let n = 0;
    for (let i = 0, s = e.length; i < s; i++) n += e[i].length;
    const t = new Uint8Array(n);
    for (let i = 0, s = 0, r = e.length; i < r; i++) {
      let l = e[i];
      (t.set(l, s), (s += l.length));
    }
    return t;
  },
  zn = { assign: _l, flattenChunks: gl };
let Kr = !0;
try {
  String.fromCharCode.apply(null, new Uint8Array(1));
} catch {
  Kr = !1;
}
const Qt = new Uint8Array(256);
for (let e = 0; e < 256; e++)
  Qt[e] =
    e >= 252
      ? 6
      : e >= 248
        ? 5
        : e >= 240
          ? 4
          : e >= 224
            ? 3
            : e >= 192
              ? 2
              : 1;
Qt[254] = Qt[254] = 1;
var ml = (e) => {
  if (typeof TextEncoder == "function" && TextEncoder.prototype.encode)
    return new TextEncoder().encode(e);
  let n,
    t,
    i,
    s,
    r,
    l = e.length,
    a = 0;
  for (s = 0; s < l; s++)
    ((t = e.charCodeAt(s)),
      (t & 64512) === 55296 &&
        s + 1 < l &&
        ((i = e.charCodeAt(s + 1)),
        (i & 64512) === 56320 &&
          ((t = 65536 + ((t - 55296) << 10) + (i - 56320)), s++)),
      (a += t < 128 ? 1 : t < 2048 ? 2 : t < 65536 ? 3 : 4));
  for (n = new Uint8Array(a), r = 0, s = 0; r < a; s++)
    ((t = e.charCodeAt(s)),
      (t & 64512) === 55296 &&
        s + 1 < l &&
        ((i = e.charCodeAt(s + 1)),
        (i & 64512) === 56320 &&
          ((t = 65536 + ((t - 55296) << 10) + (i - 56320)), s++)),
      t < 128
        ? (n[r++] = t)
        : t < 2048
          ? ((n[r++] = 192 | (t >>> 6)), (n[r++] = 128 | (t & 63)))
          : t < 65536
            ? ((n[r++] = 224 | (t >>> 12)),
              (n[r++] = 128 | ((t >>> 6) & 63)),
              (n[r++] = 128 | (t & 63)))
            : ((n[r++] = 240 | (t >>> 18)),
              (n[r++] = 128 | ((t >>> 12) & 63)),
              (n[r++] = 128 | ((t >>> 6) & 63)),
              (n[r++] = 128 | (t & 63))));
  return n;
};
const bl = (e, n) => {
  if (n < 65534 && e.subarray && Kr)
    return String.fromCharCode.apply(
      null,
      e.length === n ? e : e.subarray(0, n),
    );
  let t = "";
  for (let i = 0; i < n; i++) t += String.fromCharCode(e[i]);
  return t;
};
var vl = (e, n) => {
    const t = n || e.length;
    if (typeof TextDecoder == "function" && TextDecoder.prototype.decode)
      return new TextDecoder().decode(e.subarray(0, n));
    let i, s;
    const r = new Array(t * 2);
    for (s = 0, i = 0; i < t;) {
      let l = e[i++];
      if (l < 128) {
        r[s++] = l;
        continue;
      }
      let a = Qt[l];
      if (a > 4) {
        ((r[s++] = 65533), (i += a - 1));
        continue;
      }
      for (l &= a === 2 ? 31 : a === 3 ? 15 : 7; a > 1 && i < t;)
        ((l = (l << 6) | (e[i++] & 63)), a--);
      if (a > 1) {
        r[s++] = 65533;
        continue;
      }
      l < 65536
        ? (r[s++] = l)
        : ((l -= 65536),
          (r[s++] = 55296 | ((l >> 10) & 1023)),
          (r[s++] = 56320 | (l & 1023)));
    }
    return bl(r, s);
  },
  wl = (e, n) => {
    ((n = n || e.length), n > e.length && (n = e.length));
    let t = n - 1;
    for (; t >= 0 && (e[t] & 192) === 128;) t--;
    return t < 0 || t === 0 ? n : t + Qt[e[t]] > n ? t : n;
  },
  en = { string2buf: ml, buf2string: vl, utf8border: wl };
function kl() {
  ((this.input = null),
    (this.next_in = 0),
    (this.avail_in = 0),
    (this.total_in = 0),
    (this.output = null),
    (this.next_out = 0),
    (this.avail_out = 0),
    (this.total_out = 0),
    (this.msg = ""),
    (this.state = null),
    (this.data_type = 2),
    (this.adler = 0));
}
var Yr = kl;
const Wr = Object.prototype.toString,
  {
    Z_NO_FLUSH: yl,
    Z_SYNC_FLUSH: Sl,
    Z_FULL_FLUSH: $l,
    Z_FINISH: El,
    Z_OK: An,
    Z_STREAM_END: Tl,
    Z_DEFAULT_COMPRESSION: Il,
    Z_DEFAULT_STRATEGY: Al,
    Z_DEFLATED: Rl,
  } = sn;
function an(e) {
  this.options = zn.assign(
    {
      level: Il,
      method: Rl,
      chunkSize: 16384,
      windowBits: 15,
      memLevel: 8,
      strategy: Al,
    },
    e || {},
  );
  let n = this.options;
  (n.raw && n.windowBits > 0
    ? (n.windowBits = -n.windowBits)
    : n.gzip && n.windowBits > 0 && n.windowBits < 16 && (n.windowBits += 16),
    (this.err = 0),
    (this.msg = ""),
    (this.ended = !1),
    (this.chunks = []),
    (this.strm = new Yr()),
    (this.strm.avail_out = 0));
  let t = Gt.deflateInit2(
    this.strm,
    n.level,
    n.method,
    n.windowBits,
    n.memLevel,
    n.strategy,
  );
  if (t !== An) throw new Error(gt[t]);
  if ((n.header && Gt.deflateSetHeader(this.strm, n.header), n.dictionary)) {
    let i;
    if (
      (typeof n.dictionary == "string"
        ? (i = en.string2buf(n.dictionary))
        : Wr.call(n.dictionary) === "[object ArrayBuffer]"
          ? (i = new Uint8Array(n.dictionary))
          : (i = n.dictionary),
      (t = Gt.deflateSetDictionary(this.strm, i)),
      t !== An)
    )
      throw new Error(gt[t]);
    this._dict_set = !0;
  }
}
an.prototype.push = function (e, n) {
  const t = this.strm,
    i = this.options.chunkSize;
  let s, r;
  if (this.ended) return !1;
  for (
    n === ~~n ? (r = n) : (r = n === !0 ? El : yl),
      typeof e == "string"
        ? (t.input = en.string2buf(e))
        : Wr.call(e) === "[object ArrayBuffer]"
          ? (t.input = new Uint8Array(e))
          : (t.input = e),
      t.next_in = 0,
      t.avail_in = t.input.length;
    ;
  ) {
    if (
      (t.avail_out === 0 &&
        ((t.output = new Uint8Array(i)), (t.next_out = 0), (t.avail_out = i)),
      (r === Sl || r === $l) && t.avail_out <= 6)
    ) {
      (this.onData(t.output.subarray(0, t.next_out)), (t.avail_out = 0));
      continue;
    }
    if (((s = Gt.deflate(t, r)), s === Tl))
      return (
        t.next_out > 0 && this.onData(t.output.subarray(0, t.next_out)),
        (s = Gt.deflateEnd(this.strm)),
        this.onEnd(s),
        (this.ended = !0),
        s === An
      );
    if (t.avail_out === 0) {
      this.onData(t.output);
      continue;
    }
    if (r > 0 && t.next_out > 0) {
      (this.onData(t.output.subarray(0, t.next_out)), (t.avail_out = 0));
      continue;
    }
    if (t.avail_in === 0) break;
  }
  return !0;
};
an.prototype.onData = function (e) {
  this.chunks.push(e);
};
an.prototype.onEnd = function (e) {
  (e === An && (this.result = zn.flattenChunks(this.chunks)),
    (this.chunks = []),
    (this.err = e),
    (this.msg = this.strm.msg));
};
function Ni(e, n) {
  const t = new an(n);
  if ((t.push(e, !0), t.err)) throw t.msg || gt[t.err];
  return t.result;
}
function Cl(e, n) {
  return ((n = n || {}), (n.raw = !0), Ni(e, n));
}
function xl(e, n) {
  return ((n = n || {}), (n.gzip = !0), Ni(e, n));
}
var Ll = an,
  zl = Ni,
  Nl = Cl,
  Ol = xl,
  Ml = { Deflate: Ll, deflate: zl, deflateRaw: Nl, gzip: Ol };
const pn = 16209,
  Ul = 16191;
var Fl = function (n, t) {
  let i, s, r, l, a, c, o, u, h, f, d, _, g, m, w, y, v, k, R, j, C, B, E, A;
  const P = n.state;
  ((i = n.next_in),
    (E = n.input),
    (s = i + (n.avail_in - 5)),
    (r = n.next_out),
    (A = n.output),
    (l = r - (t - n.avail_out)),
    (a = r + (n.avail_out - 257)),
    (c = P.dmax),
    (o = P.wsize),
    (u = P.whave),
    (h = P.wnext),
    (f = P.window),
    (d = P.hold),
    (_ = P.bits),
    (g = P.lencode),
    (m = P.distcode),
    (w = (1 << P.lenbits) - 1),
    (y = (1 << P.distbits) - 1));
  e: do {
    (_ < 15 && ((d += E[i++] << _), (_ += 8), (d += E[i++] << _), (_ += 8)),
      (v = g[d & w]));
    t: for (;;) {
      if (
        ((k = v >>> 24), (d >>>= k), (_ -= k), (k = (v >>> 16) & 255), k === 0)
      )
        A[r++] = v & 65535;
      else if (k & 16) {
        ((R = v & 65535),
          (k &= 15),
          k &&
            (_ < k && ((d += E[i++] << _), (_ += 8)),
            (R += d & ((1 << k) - 1)),
            (d >>>= k),
            (_ -= k)),
          _ < 15 &&
            ((d += E[i++] << _), (_ += 8), (d += E[i++] << _), (_ += 8)),
          (v = m[d & y]));
        n: for (;;) {
          if (
            ((k = v >>> 24),
            (d >>>= k),
            (_ -= k),
            (k = (v >>> 16) & 255),
            k & 16)
          ) {
            if (
              ((j = v & 65535),
              (k &= 15),
              _ < k &&
                ((d += E[i++] << _),
                (_ += 8),
                _ < k && ((d += E[i++] << _), (_ += 8))),
              (j += d & ((1 << k) - 1)),
              j > c)
            ) {
              ((n.msg = "invalid distance too far back"), (P.mode = pn));
              break e;
            }
            if (((d >>>= k), (_ -= k), (k = r - l), j > k)) {
              if (((k = j - k), k > u && P.sane)) {
                ((n.msg = "invalid distance too far back"), (P.mode = pn));
                break e;
              }
              if (((C = 0), (B = f), h === 0)) {
                if (((C += o - k), k < R)) {
                  R -= k;
                  do A[r++] = f[C++];
                  while (--k);
                  ((C = r - j), (B = A));
                }
              } else if (h < k) {
                if (((C += o + h - k), (k -= h), k < R)) {
                  R -= k;
                  do A[r++] = f[C++];
                  while (--k);
                  if (((C = 0), h < R)) {
                    ((k = h), (R -= k));
                    do A[r++] = f[C++];
                    while (--k);
                    ((C = r - j), (B = A));
                  }
                }
              } else if (((C += h - k), k < R)) {
                R -= k;
                do A[r++] = f[C++];
                while (--k);
                ((C = r - j), (B = A));
              }
              for (; R > 2;)
                ((A[r++] = B[C++]),
                  (A[r++] = B[C++]),
                  (A[r++] = B[C++]),
                  (R -= 3));
              R && ((A[r++] = B[C++]), R > 1 && (A[r++] = B[C++]));
            } else {
              C = r - j;
              do
                ((A[r++] = A[C++]),
                  (A[r++] = A[C++]),
                  (A[r++] = A[C++]),
                  (R -= 3));
              while (R > 2);
              R && ((A[r++] = A[C++]), R > 1 && (A[r++] = A[C++]));
            }
          } else if ((k & 64) === 0) {
            v = m[(v & 65535) + (d & ((1 << k) - 1))];
            continue n;
          } else {
            ((n.msg = "invalid distance code"), (P.mode = pn));
            break e;
          }
          break;
        }
      } else if ((k & 64) === 0) {
        v = g[(v & 65535) + (d & ((1 << k) - 1))];
        continue t;
      } else if (k & 32) {
        P.mode = Ul;
        break e;
      } else {
        ((n.msg = "invalid literal/length code"), (P.mode = pn));
        break e;
      }
      break;
    }
  } while (i < s && r < a);
  ((R = _ >> 3),
    (i -= R),
    (_ -= R << 3),
    (d &= (1 << _) - 1),
    (n.next_in = i),
    (n.next_out = r),
    (n.avail_in = i < s ? 5 + (s - i) : 5 - (i - s)),
    (n.avail_out = r < a ? 257 + (a - r) : 257 - (r - a)),
    (P.hold = d),
    (P.bits = _));
};
const $t = 15,
  os = 852,
  ls = 592,
  us = 0,
  Vn = 1,
  cs = 2,
  Dl = new Uint16Array([
    3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67,
    83, 99, 115, 131, 163, 195, 227, 258, 0, 0,
  ]),
  jl = new Uint8Array([
    16, 16, 16, 16, 16, 16, 16, 16, 17, 17, 17, 17, 18, 18, 18, 18, 19, 19, 19,
    19, 20, 20, 20, 20, 21, 21, 21, 21, 16, 72, 78,
  ]),
  Pl = new Uint16Array([
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513,
    769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577, 0, 0,
  ]),
  Hl = new Uint8Array([
    16, 16, 16, 16, 17, 17, 18, 18, 19, 19, 20, 20, 21, 21, 22, 22, 23, 23, 24,
    24, 25, 25, 26, 26, 27, 27, 28, 28, 29, 29, 64, 64,
  ]),
  Zl = (e, n, t, i, s, r, l, a) => {
    const c = a.bits;
    let o = 0,
      u = 0,
      h = 0,
      f = 0,
      d = 0,
      _ = 0,
      g = 0,
      m = 0,
      w = 0,
      y = 0,
      v,
      k,
      R,
      j,
      C,
      B = null,
      E;
    const A = new Uint16Array($t + 1),
      P = new Uint16Array($t + 1);
    let Y = null,
      F,
      I,
      b;
    for (o = 0; o <= $t; o++) A[o] = 0;
    for (u = 0; u < i; u++) A[n[t + u]]++;
    for (d = c, f = $t; f >= 1 && A[f] === 0; f--);
    if ((d > f && (d = f), f === 0))
      return (
        (s[r++] = (1 << 24) | (64 << 16) | 0),
        (s[r++] = (1 << 24) | (64 << 16) | 0),
        (a.bits = 1),
        0
      );
    for (h = 1; h < f && A[h] === 0; h++);
    for (d < h && (d = h), m = 1, o = 1; o <= $t; o++)
      if (((m <<= 1), (m -= A[o]), m < 0)) return -1;
    if (m > 0 && (e === us || f !== 1)) return -1;
    for (P[1] = 0, o = 1; o < $t; o++) P[o + 1] = P[o] + A[o];
    for (u = 0; u < i; u++) n[t + u] !== 0 && (l[P[n[t + u]]++] = u);
    if (
      (e === us
        ? ((B = Y = l), (E = 20))
        : e === Vn
          ? ((B = Dl), (Y = jl), (E = 257))
          : ((B = Pl), (Y = Hl), (E = 0)),
      (y = 0),
      (u = 0),
      (o = h),
      (C = r),
      (_ = d),
      (g = 0),
      (R = -1),
      (w = 1 << d),
      (j = w - 1),
      (e === Vn && w > os) || (e === cs && w > ls))
    )
      return 1;
    for (;;) {
      ((F = o - g),
        l[u] + 1 < E
          ? ((I = 0), (b = l[u]))
          : l[u] >= E
            ? ((I = Y[l[u] - E]), (b = B[l[u] - E]))
            : ((I = 96), (b = 0)),
        (v = 1 << (o - g)),
        (k = 1 << _),
        (h = k));
      do ((k -= v), (s[C + (y >> g) + k] = (F << 24) | (I << 16) | b | 0));
      while (k !== 0);
      for (v = 1 << (o - 1); y & v;) v >>= 1;
      if ((v !== 0 ? ((y &= v - 1), (y += v)) : (y = 0), u++, --A[o] === 0)) {
        if (o === f) break;
        o = n[t + l[u]];
      }
      if (o > d && (y & j) !== R) {
        for (
          g === 0 && (g = d), C += h, _ = o - g, m = 1 << _;
          _ + g < f && ((m -= A[_ + g]), !(m <= 0));
        )
          (_++, (m <<= 1));
        if (((w += 1 << _), (e === Vn && w > os) || (e === cs && w > ls)))
          return 1;
        ((R = y & j), (s[R] = (d << 24) | (_ << 16) | (C - r) | 0));
      }
    }
    return (
      y !== 0 && (s[C + y] = ((o - g) << 24) | (64 << 16) | 0),
      (a.bits = d),
      0
    );
  };
var Bt = Zl;
const Gl = 0,
  Jr = 1,
  Xr = 2,
  {
    Z_FINISH: fs,
    Z_BLOCK: Bl,
    Z_TREES: _n,
    Z_OK: bt,
    Z_STREAM_END: Vl,
    Z_NEED_DICT: ql,
    Z_STREAM_ERROR: Ue,
    Z_DATA_ERROR: Qr,
    Z_MEM_ERROR: ea,
    Z_BUF_ERROR: Kl,
    Z_DEFLATED: ds,
  } = sn,
  Nn = 16180,
  hs = 16181,
  ps = 16182,
  _s = 16183,
  gs = 16184,
  ms = 16185,
  bs = 16186,
  vs = 16187,
  ws = 16188,
  ks = 16189,
  Rn = 16190,
  qe = 16191,
  qn = 16192,
  ys = 16193,
  Kn = 16194,
  Ss = 16195,
  $s = 16196,
  Es = 16197,
  Ts = 16198,
  gn = 16199,
  mn = 16200,
  Is = 16201,
  As = 16202,
  Rs = 16203,
  Cs = 16204,
  xs = 16205,
  Yn = 16206,
  Ls = 16207,
  zs = 16208,
  ge = 16209,
  ta = 16210,
  na = 16211,
  Yl = 852,
  Wl = 592,
  Jl = 15,
  Xl = Jl,
  Ns = (e) =>
    ((e >>> 24) & 255) +
    ((e >>> 8) & 65280) +
    ((e & 65280) << 8) +
    ((e & 255) << 24);
function Ql() {
  ((this.strm = null),
    (this.mode = 0),
    (this.last = !1),
    (this.wrap = 0),
    (this.havedict = !1),
    (this.flags = 0),
    (this.dmax = 0),
    (this.check = 0),
    (this.total = 0),
    (this.head = null),
    (this.wbits = 0),
    (this.wsize = 0),
    (this.whave = 0),
    (this.wnext = 0),
    (this.window = null),
    (this.hold = 0),
    (this.bits = 0),
    (this.length = 0),
    (this.offset = 0),
    (this.extra = 0),
    (this.lencode = null),
    (this.distcode = null),
    (this.lenbits = 0),
    (this.distbits = 0),
    (this.ncode = 0),
    (this.nlen = 0),
    (this.ndist = 0),
    (this.have = 0),
    (this.next = null),
    (this.lens = new Uint16Array(320)),
    (this.work = new Uint16Array(288)),
    (this.lendyn = null),
    (this.distdyn = null),
    (this.sane = 0),
    (this.back = 0),
    (this.was = 0));
}
const wt = (e) => {
    if (!e) return 1;
    const n = e.state;
    return !n || n.strm !== e || n.mode < Nn || n.mode > na ? 1 : 0;
  },
  ia = (e) => {
    if (wt(e)) return Ue;
    const n = e.state;
    return (
      (e.total_in = e.total_out = n.total = 0),
      (e.msg = ""),
      n.wrap && (e.adler = n.wrap & 1),
      (n.mode = Nn),
      (n.last = 0),
      (n.havedict = 0),
      (n.flags = -1),
      (n.dmax = 32768),
      (n.head = null),
      (n.hold = 0),
      (n.bits = 0),
      (n.lencode = n.lendyn = new Int32Array(Yl)),
      (n.distcode = n.distdyn = new Int32Array(Wl)),
      (n.sane = 1),
      (n.back = -1),
      bt
    );
  },
  sa = (e) => {
    if (wt(e)) return Ue;
    const n = e.state;
    return ((n.wsize = 0), (n.whave = 0), (n.wnext = 0), ia(e));
  },
  ra = (e, n) => {
    let t;
    if (wt(e)) return Ue;
    const i = e.state;
    return (
      n < 0 ? ((t = 0), (n = -n)) : ((t = (n >> 4) + 5), n < 48 && (n &= 15)),
      n && (n < 8 || n > 15)
        ? Ue
        : (i.window !== null && i.wbits !== n && (i.window = null),
          (i.wrap = t),
          (i.wbits = n),
          sa(e))
    );
  },
  aa = (e, n) => {
    if (!e) return Ue;
    const t = new Ql();
    ((e.state = t), (t.strm = e), (t.window = null), (t.mode = Nn));
    const i = ra(e, n);
    return (i !== bt && (e.state = null), i);
  },
  eu = (e) => aa(e, Xl);
let Os = !0,
  Wn,
  Jn;
const tu = (e) => {
    if (Os) {
      ((Wn = new Int32Array(512)), (Jn = new Int32Array(32)));
      let n = 0;
      for (; n < 144;) e.lens[n++] = 8;
      for (; n < 256;) e.lens[n++] = 9;
      for (; n < 280;) e.lens[n++] = 7;
      for (; n < 288;) e.lens[n++] = 8;
      for (Bt(Jr, e.lens, 0, 288, Wn, 0, e.work, { bits: 9 }), n = 0; n < 32;)
        e.lens[n++] = 5;
      (Bt(Xr, e.lens, 0, 32, Jn, 0, e.work, { bits: 5 }), (Os = !1));
    }
    ((e.lencode = Wn), (e.lenbits = 9), (e.distcode = Jn), (e.distbits = 5));
  },
  oa = (e, n, t, i) => {
    let s;
    const r = e.state;
    return (
      r.window === null &&
        ((r.wsize = 1 << r.wbits),
        (r.wnext = 0),
        (r.whave = 0),
        (r.window = new Uint8Array(r.wsize))),
      i >= r.wsize
        ? (r.window.set(n.subarray(t - r.wsize, t), 0),
          (r.wnext = 0),
          (r.whave = r.wsize))
        : ((s = r.wsize - r.wnext),
          s > i && (s = i),
          r.window.set(n.subarray(t - i, t - i + s), r.wnext),
          (i -= s),
          i
            ? (r.window.set(n.subarray(t - i, t), 0),
              (r.wnext = i),
              (r.whave = r.wsize))
            : ((r.wnext += s),
              r.wnext === r.wsize && (r.wnext = 0),
              r.whave < r.wsize && (r.whave += s))),
      0
    );
  },
  nu = (e, n) => {
    let t,
      i,
      s,
      r,
      l,
      a,
      c,
      o,
      u,
      h,
      f,
      d,
      _,
      g,
      m = 0,
      w,
      y,
      v,
      k,
      R,
      j,
      C,
      B;
    const E = new Uint8Array(4);
    let A, P;
    const Y = new Uint8Array([
      16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15,
    ]);
    if (wt(e) || !e.output || (!e.input && e.avail_in !== 0)) return Ue;
    ((t = e.state),
      t.mode === qe && (t.mode = qn),
      (l = e.next_out),
      (s = e.output),
      (c = e.avail_out),
      (r = e.next_in),
      (i = e.input),
      (a = e.avail_in),
      (o = t.hold),
      (u = t.bits),
      (h = a),
      (f = c),
      (B = bt));
    e: for (;;)
      switch (t.mode) {
        case Nn:
          if (t.wrap === 0) {
            t.mode = qn;
            break;
          }
          for (; u < 16;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          if (t.wrap & 2 && o === 35615) {
            (t.wbits === 0 && (t.wbits = 15),
              (t.check = 0),
              (E[0] = o & 255),
              (E[1] = (o >>> 8) & 255),
              (t.check = ve(t.check, E, 2, 0)),
              (o = 0),
              (u = 0),
              (t.mode = hs));
            break;
          }
          if (
            (t.head && (t.head.done = !1),
            !(t.wrap & 1) || (((o & 255) << 8) + (o >> 8)) % 31)
          ) {
            ((e.msg = "incorrect header check"), (t.mode = ge));
            break;
          }
          if ((o & 15) !== ds) {
            ((e.msg = "unknown compression method"), (t.mode = ge));
            break;
          }
          if (
            ((o >>>= 4),
            (u -= 4),
            (C = (o & 15) + 8),
            t.wbits === 0 && (t.wbits = C),
            C > 15 || C > t.wbits)
          ) {
            ((e.msg = "invalid window size"), (t.mode = ge));
            break;
          }
          ((t.dmax = 1 << t.wbits),
            (t.flags = 0),
            (e.adler = t.check = 1),
            (t.mode = o & 512 ? ks : qe),
            (o = 0),
            (u = 0));
          break;
        case hs:
          for (; u < 16;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          if (((t.flags = o), (t.flags & 255) !== ds)) {
            ((e.msg = "unknown compression method"), (t.mode = ge));
            break;
          }
          if (t.flags & 57344) {
            ((e.msg = "unknown header flags set"), (t.mode = ge));
            break;
          }
          (t.head && (t.head.text = (o >> 8) & 1),
            t.flags & 512 &&
              t.wrap & 4 &&
              ((E[0] = o & 255),
              (E[1] = (o >>> 8) & 255),
              (t.check = ve(t.check, E, 2, 0))),
            (o = 0),
            (u = 0),
            (t.mode = ps));
        case ps:
          for (; u < 32;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          (t.head && (t.head.time = o),
            t.flags & 512 &&
              t.wrap & 4 &&
              ((E[0] = o & 255),
              (E[1] = (o >>> 8) & 255),
              (E[2] = (o >>> 16) & 255),
              (E[3] = (o >>> 24) & 255),
              (t.check = ve(t.check, E, 4, 0))),
            (o = 0),
            (u = 0),
            (t.mode = _s));
        case _s:
          for (; u < 16;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          (t.head && ((t.head.xflags = o & 255), (t.head.os = o >> 8)),
            t.flags & 512 &&
              t.wrap & 4 &&
              ((E[0] = o & 255),
              (E[1] = (o >>> 8) & 255),
              (t.check = ve(t.check, E, 2, 0))),
            (o = 0),
            (u = 0),
            (t.mode = gs));
        case gs:
          if (t.flags & 1024) {
            for (; u < 16;) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            ((t.length = o),
              t.head && (t.head.extra_len = o),
              t.flags & 512 &&
                t.wrap & 4 &&
                ((E[0] = o & 255),
                (E[1] = (o >>> 8) & 255),
                (t.check = ve(t.check, E, 2, 0))),
              (o = 0),
              (u = 0));
          } else t.head && (t.head.extra = null);
          t.mode = ms;
        case ms:
          if (
            t.flags & 1024 &&
            ((d = t.length),
            d > a && (d = a),
            d &&
              (t.head &&
                ((C = t.head.extra_len - t.length),
                t.head.extra ||
                  (t.head.extra = new Uint8Array(t.head.extra_len)),
                t.head.extra.set(i.subarray(r, r + d), C)),
              t.flags & 512 && t.wrap & 4 && (t.check = ve(t.check, i, d, r)),
              (a -= d),
              (r += d),
              (t.length -= d)),
            t.length)
          )
            break e;
          ((t.length = 0), (t.mode = bs));
        case bs:
          if (t.flags & 2048) {
            if (a === 0) break e;
            d = 0;
            do
              ((C = i[r + d++]),
                t.head &&
                  C &&
                  t.length < 65536 &&
                  (t.head.name += String.fromCharCode(C)));
            while (C && d < a);
            if (
              (t.flags & 512 && t.wrap & 4 && (t.check = ve(t.check, i, d, r)),
              (a -= d),
              (r += d),
              C)
            )
              break e;
          } else t.head && (t.head.name = null);
          ((t.length = 0), (t.mode = vs));
        case vs:
          if (t.flags & 4096) {
            if (a === 0) break e;
            d = 0;
            do
              ((C = i[r + d++]),
                t.head &&
                  C &&
                  t.length < 65536 &&
                  (t.head.comment += String.fromCharCode(C)));
            while (C && d < a);
            if (
              (t.flags & 512 && t.wrap & 4 && (t.check = ve(t.check, i, d, r)),
              (a -= d),
              (r += d),
              C)
            )
              break e;
          } else t.head && (t.head.comment = null);
          t.mode = ws;
        case ws:
          if (t.flags & 512) {
            for (; u < 16;) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            if (t.wrap & 4 && o !== (t.check & 65535)) {
              ((e.msg = "header crc mismatch"), (t.mode = ge));
              break;
            }
            ((o = 0), (u = 0));
          }
          (t.head && ((t.head.hcrc = (t.flags >> 9) & 1), (t.head.done = !0)),
            (e.adler = t.check = 0),
            (t.mode = qe));
          break;
        case ks:
          for (; u < 32;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          ((e.adler = t.check = Ns(o)), (o = 0), (u = 0), (t.mode = Rn));
        case Rn:
          if (t.havedict === 0)
            return (
              (e.next_out = l),
              (e.avail_out = c),
              (e.next_in = r),
              (e.avail_in = a),
              (t.hold = o),
              (t.bits = u),
              ql
            );
          ((e.adler = t.check = 1), (t.mode = qe));
        case qe:
          if (n === Bl || n === _n) break e;
        case qn:
          if (t.last) {
            ((o >>>= u & 7), (u -= u & 7), (t.mode = Yn));
            break;
          }
          for (; u < 3;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          switch (((t.last = o & 1), (o >>>= 1), (u -= 1), o & 3)) {
            case 0:
              t.mode = ys;
              break;
            case 1:
              if ((tu(t), (t.mode = gn), n === _n)) {
                ((o >>>= 2), (u -= 2));
                break e;
              }
              break;
            case 2:
              t.mode = $s;
              break;
            case 3:
              ((e.msg = "invalid block type"), (t.mode = ge));
          }
          ((o >>>= 2), (u -= 2));
          break;
        case ys:
          for (o >>>= u & 7, u -= u & 7; u < 32;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          if ((o & 65535) !== ((o >>> 16) ^ 65535)) {
            ((e.msg = "invalid stored block lengths"), (t.mode = ge));
            break;
          }
          if (
            ((t.length = o & 65535), (o = 0), (u = 0), (t.mode = Kn), n === _n)
          )
            break e;
        case Kn:
          t.mode = Ss;
        case Ss:
          if (((d = t.length), d)) {
            if ((d > a && (d = a), d > c && (d = c), d === 0)) break e;
            (s.set(i.subarray(r, r + d), l),
              (a -= d),
              (r += d),
              (c -= d),
              (l += d),
              (t.length -= d));
            break;
          }
          t.mode = qe;
          break;
        case $s:
          for (; u < 14;) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          if (
            ((t.nlen = (o & 31) + 257),
            (o >>>= 5),
            (u -= 5),
            (t.ndist = (o & 31) + 1),
            (o >>>= 5),
            (u -= 5),
            (t.ncode = (o & 15) + 4),
            (o >>>= 4),
            (u -= 4),
            t.nlen > 286 || t.ndist > 30)
          ) {
            ((e.msg = "too many length or distance symbols"), (t.mode = ge));
            break;
          }
          ((t.have = 0), (t.mode = Es));
        case Es:
          for (; t.have < t.ncode;) {
            for (; u < 3;) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            ((t.lens[Y[t.have++]] = o & 7), (o >>>= 3), (u -= 3));
          }
          for (; t.have < 19;) t.lens[Y[t.have++]] = 0;
          if (
            ((t.lencode = t.lendyn),
            (t.lenbits = 7),
            (A = { bits: t.lenbits }),
            (B = Bt(Gl, t.lens, 0, 19, t.lencode, 0, t.work, A)),
            (t.lenbits = A.bits),
            B)
          ) {
            ((e.msg = "invalid code lengths set"), (t.mode = ge));
            break;
          }
          ((t.have = 0), (t.mode = Ts));
        case Ts:
          for (; t.have < t.nlen + t.ndist;) {
            for (
              ;
              (m = t.lencode[o & ((1 << t.lenbits) - 1)]),
                (w = m >>> 24),
                (y = (m >>> 16) & 255),
                (v = m & 65535),
                !(w <= u);
            ) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            if (v < 16) ((o >>>= w), (u -= w), (t.lens[t.have++] = v));
            else {
              if (v === 16) {
                for (P = w + 2; u < P;) {
                  if (a === 0) break e;
                  (a--, (o += i[r++] << u), (u += 8));
                }
                if (((o >>>= w), (u -= w), t.have === 0)) {
                  ((e.msg = "invalid bit length repeat"), (t.mode = ge));
                  break;
                }
                ((C = t.lens[t.have - 1]),
                  (d = 3 + (o & 3)),
                  (o >>>= 2),
                  (u -= 2));
              } else if (v === 17) {
                for (P = w + 3; u < P;) {
                  if (a === 0) break e;
                  (a--, (o += i[r++] << u), (u += 8));
                }
                ((o >>>= w),
                  (u -= w),
                  (C = 0),
                  (d = 3 + (o & 7)),
                  (o >>>= 3),
                  (u -= 3));
              } else {
                for (P = w + 7; u < P;) {
                  if (a === 0) break e;
                  (a--, (o += i[r++] << u), (u += 8));
                }
                ((o >>>= w),
                  (u -= w),
                  (C = 0),
                  (d = 11 + (o & 127)),
                  (o >>>= 7),
                  (u -= 7));
              }
              if (t.have + d > t.nlen + t.ndist) {
                ((e.msg = "invalid bit length repeat"), (t.mode = ge));
                break;
              }
              for (; d--;) t.lens[t.have++] = C;
            }
          }
          if (t.mode === ge) break;
          if (t.lens[256] === 0) {
            ((e.msg = "invalid code -- missing end-of-block"), (t.mode = ge));
            break;
          }
          if (
            ((t.lenbits = 9),
            (A = { bits: t.lenbits }),
            (B = Bt(Jr, t.lens, 0, t.nlen, t.lencode, 0, t.work, A)),
            (t.lenbits = A.bits),
            B)
          ) {
            ((e.msg = "invalid literal/lengths set"), (t.mode = ge));
            break;
          }
          if (
            ((t.distbits = 6),
            (t.distcode = t.distdyn),
            (A = { bits: t.distbits }),
            (B = Bt(Xr, t.lens, t.nlen, t.ndist, t.distcode, 0, t.work, A)),
            (t.distbits = A.bits),
            B)
          ) {
            ((e.msg = "invalid distances set"), (t.mode = ge));
            break;
          }
          if (((t.mode = gn), n === _n)) break e;
        case gn:
          t.mode = mn;
        case mn:
          if (a >= 6 && c >= 258) {
            ((e.next_out = l),
              (e.avail_out = c),
              (e.next_in = r),
              (e.avail_in = a),
              (t.hold = o),
              (t.bits = u),
              Fl(e, f),
              (l = e.next_out),
              (s = e.output),
              (c = e.avail_out),
              (r = e.next_in),
              (i = e.input),
              (a = e.avail_in),
              (o = t.hold),
              (u = t.bits),
              t.mode === qe && (t.back = -1));
            break;
          }
          for (
            t.back = 0;
            (m = t.lencode[o & ((1 << t.lenbits) - 1)]),
              (w = m >>> 24),
              (y = (m >>> 16) & 255),
              (v = m & 65535),
              !(w <= u);
          ) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          if (y && (y & 240) === 0) {
            for (
              k = w, R = y, j = v;
              (m = t.lencode[j + ((o & ((1 << (k + R)) - 1)) >> k)]),
                (w = m >>> 24),
                (y = (m >>> 16) & 255),
                (v = m & 65535),
                !(k + w <= u);
            ) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            ((o >>>= k), (u -= k), (t.back += k));
          }
          if (((o >>>= w), (u -= w), (t.back += w), (t.length = v), y === 0)) {
            t.mode = xs;
            break;
          }
          if (y & 32) {
            ((t.back = -1), (t.mode = qe));
            break;
          }
          if (y & 64) {
            ((e.msg = "invalid literal/length code"), (t.mode = ge));
            break;
          }
          ((t.extra = y & 15), (t.mode = Is));
        case Is:
          if (t.extra) {
            for (P = t.extra; u < P;) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            ((t.length += o & ((1 << t.extra) - 1)),
              (o >>>= t.extra),
              (u -= t.extra),
              (t.back += t.extra));
          }
          ((t.was = t.length), (t.mode = As));
        case As:
          for (
            ;
            (m = t.distcode[o & ((1 << t.distbits) - 1)]),
              (w = m >>> 24),
              (y = (m >>> 16) & 255),
              (v = m & 65535),
              !(w <= u);
          ) {
            if (a === 0) break e;
            (a--, (o += i[r++] << u), (u += 8));
          }
          if ((y & 240) === 0) {
            for (
              k = w, R = y, j = v;
              (m = t.distcode[j + ((o & ((1 << (k + R)) - 1)) >> k)]),
                (w = m >>> 24),
                (y = (m >>> 16) & 255),
                (v = m & 65535),
                !(k + w <= u);
            ) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            ((o >>>= k), (u -= k), (t.back += k));
          }
          if (((o >>>= w), (u -= w), (t.back += w), y & 64)) {
            ((e.msg = "invalid distance code"), (t.mode = ge));
            break;
          }
          ((t.offset = v), (t.extra = y & 15), (t.mode = Rs));
        case Rs:
          if (t.extra) {
            for (P = t.extra; u < P;) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            ((t.offset += o & ((1 << t.extra) - 1)),
              (o >>>= t.extra),
              (u -= t.extra),
              (t.back += t.extra));
          }
          if (t.offset > t.dmax) {
            ((e.msg = "invalid distance too far back"), (t.mode = ge));
            break;
          }
          t.mode = Cs;
        case Cs:
          if (c === 0) break e;
          if (((d = f - c), t.offset > d)) {
            if (((d = t.offset - d), d > t.whave && t.sane)) {
              ((e.msg = "invalid distance too far back"), (t.mode = ge));
              break;
            }
            (d > t.wnext
              ? ((d -= t.wnext), (_ = t.wsize - d))
              : (_ = t.wnext - d),
              d > t.length && (d = t.length),
              (g = t.window));
          } else ((g = s), (_ = l - t.offset), (d = t.length));
          (d > c && (d = c), (c -= d), (t.length -= d));
          do s[l++] = g[_++];
          while (--d);
          t.length === 0 && (t.mode = mn);
          break;
        case xs:
          if (c === 0) break e;
          ((s[l++] = t.length), c--, (t.mode = mn));
          break;
        case Yn:
          if (t.wrap) {
            for (; u < 32;) {
              if (a === 0) break e;
              (a--, (o |= i[r++] << u), (u += 8));
            }
            if (
              ((f -= c),
              (e.total_out += f),
              (t.total += f),
              t.wrap & 4 &&
                f &&
                (e.adler = t.check =
                  t.flags
                    ? ve(t.check, s, f, l - f)
                    : Xt(t.check, s, f, l - f)),
              (f = c),
              t.wrap & 4 && (t.flags ? o : Ns(o)) !== t.check)
            ) {
              ((e.msg = "incorrect data check"), (t.mode = ge));
              break;
            }
            ((o = 0), (u = 0));
          }
          t.mode = Ls;
        case Ls:
          if (t.wrap && t.flags) {
            for (; u < 32;) {
              if (a === 0) break e;
              (a--, (o += i[r++] << u), (u += 8));
            }
            if (t.wrap & 4 && o !== (t.total & 4294967295)) {
              ((e.msg = "incorrect length check"), (t.mode = ge));
              break;
            }
            ((o = 0), (u = 0));
          }
          t.mode = zs;
        case zs:
          B = Vl;
          break e;
        case ge:
          B = Qr;
          break e;
        case ta:
          return ea;
        case na:
        default:
          return Ue;
      }
    return (
      (e.next_out = l),
      (e.avail_out = c),
      (e.next_in = r),
      (e.avail_in = a),
      (t.hold = o),
      (t.bits = u),
      (t.wsize ||
        (f !== e.avail_out && t.mode < ge && (t.mode < Yn || n !== fs))) &&
        oa(e, e.output, e.next_out, f - e.avail_out),
      (h -= e.avail_in),
      (f -= e.avail_out),
      (e.total_in += h),
      (e.total_out += f),
      (t.total += f),
      t.wrap & 4 &&
        f &&
        (e.adler = t.check =
          t.flags
            ? ve(t.check, s, f, e.next_out - f)
            : Xt(t.check, s, f, e.next_out - f)),
      (e.data_type =
        t.bits +
        (t.last ? 64 : 0) +
        (t.mode === qe ? 128 : 0) +
        (t.mode === gn || t.mode === Kn ? 256 : 0)),
      ((h === 0 && f === 0) || n === fs) && B === bt && (B = Kl),
      B
    );
  },
  iu = (e) => {
    if (wt(e)) return Ue;
    let n = e.state;
    return (n.window && (n.window = null), (e.state = null), bt);
  },
  su = (e, n) => {
    if (wt(e)) return Ue;
    const t = e.state;
    return (t.wrap & 2) === 0 ? Ue : ((t.head = n), (n.done = !1), bt);
  },
  ru = (e, n) => {
    const t = n.length;
    let i, s, r;
    return wt(e) || ((i = e.state), i.wrap !== 0 && i.mode !== Rn)
      ? Ue
      : i.mode === Rn && ((s = 1), (s = Xt(s, n, t, 0)), s !== i.check)
        ? Qr
        : ((r = oa(e, n, t, t)),
          r ? ((i.mode = ta), ea) : ((i.havedict = 1), bt));
  };
var au = sa,
  ou = ra,
  lu = ia,
  uu = eu,
  cu = aa,
  fu = nu,
  du = iu,
  hu = su,
  pu = ru,
  _u = "pako inflate (from Nodeca project)",
  Ye = {
    inflateReset: au,
    inflateReset2: ou,
    inflateResetKeep: lu,
    inflateInit: uu,
    inflateInit2: cu,
    inflate: fu,
    inflateEnd: du,
    inflateGetHeader: hu,
    inflateSetDictionary: pu,
    inflateInfo: _u,
  };
function gu() {
  ((this.text = 0),
    (this.time = 0),
    (this.xflags = 0),
    (this.os = 0),
    (this.extra = null),
    (this.extra_len = 0),
    (this.name = ""),
    (this.comment = ""),
    (this.hcrc = 0),
    (this.done = !1));
}
var mu = gu;
const la = Object.prototype.toString,
  {
    Z_NO_FLUSH: bu,
    Z_FINISH: vu,
    Z_OK: tn,
    Z_STREAM_END: Xn,
    Z_NEED_DICT: Qn,
    Z_STREAM_ERROR: wu,
    Z_DATA_ERROR: Ms,
    Z_MEM_ERROR: ku,
  } = sn;
function on(e) {
  this.options = zn.assign(
    { chunkSize: 1024 * 64, windowBits: 15, to: "" },
    e || {},
  );
  const n = this.options;
  (n.raw &&
    n.windowBits >= 0 &&
    n.windowBits < 16 &&
    ((n.windowBits = -n.windowBits),
    n.windowBits === 0 && (n.windowBits = -15)),
    n.windowBits >= 0 &&
      n.windowBits < 16 &&
      !(e && e.windowBits) &&
      (n.windowBits += 32),
    n.windowBits > 15 &&
      n.windowBits < 48 &&
      (n.windowBits & 15) === 0 &&
      (n.windowBits |= 15),
    (this.err = 0),
    (this.msg = ""),
    (this.ended = !1),
    (this.chunks = []),
    (this.strm = new Yr()),
    (this.strm.avail_out = 0));
  let t = Ye.inflateInit2(this.strm, n.windowBits);
  if (t !== tn) throw new Error(gt[t]);
  if (
    ((this.header = new mu()),
    Ye.inflateGetHeader(this.strm, this.header),
    n.dictionary &&
      (typeof n.dictionary == "string"
        ? (n.dictionary = en.string2buf(n.dictionary))
        : la.call(n.dictionary) === "[object ArrayBuffer]" &&
          (n.dictionary = new Uint8Array(n.dictionary)),
      n.raw &&
        ((t = Ye.inflateSetDictionary(this.strm, n.dictionary)), t !== tn)))
  )
    throw new Error(gt[t]);
}
on.prototype.push = function (e, n) {
  const t = this.strm,
    i = this.options.chunkSize,
    s = this.options.dictionary;
  let r, l, a;
  if (this.ended) return !1;
  for (
    n === ~~n ? (l = n) : (l = n === !0 ? vu : bu),
      la.call(e) === "[object ArrayBuffer]"
        ? (t.input = new Uint8Array(e))
        : (t.input = e),
      t.next_in = 0,
      t.avail_in = t.input.length;
    ;
  ) {
    for (
      t.avail_out === 0 &&
        ((t.output = new Uint8Array(i)), (t.next_out = 0), (t.avail_out = i)),
        r = Ye.inflate(t, l),
        r === Qn &&
          s &&
          ((r = Ye.inflateSetDictionary(t, s)),
          r === tn ? (r = Ye.inflate(t, l)) : r === Ms && (r = Qn));
      t.avail_in > 0 && r === Xn && t.state.wrap > 0 && e[t.next_in] !== 0;
    )
      (Ye.inflateReset(t), (r = Ye.inflate(t, l)));
    switch (r) {
      case wu:
      case Ms:
      case Qn:
      case ku:
        return (this.onEnd(r), (this.ended = !0), !1);
    }
    if (((a = t.avail_out), t.next_out && (t.avail_out === 0 || r === Xn)))
      if (this.options.to === "string") {
        let c = en.utf8border(t.output, t.next_out),
          o = t.next_out - c,
          u = en.buf2string(t.output, c);
        ((t.next_out = o),
          (t.avail_out = i - o),
          o && t.output.set(t.output.subarray(c, c + o), 0),
          this.onData(u));
      } else
        this.onData(
          t.output.length === t.next_out
            ? t.output
            : t.output.subarray(0, t.next_out),
        );
    if (!(r === tn && a === 0)) {
      if (r === Xn)
        return (
          (r = Ye.inflateEnd(this.strm)),
          this.onEnd(r),
          (this.ended = !0),
          !0
        );
      if (t.avail_in === 0) break;
    }
  }
  return !0;
};
on.prototype.onData = function (e) {
  this.chunks.push(e);
};
on.prototype.onEnd = function (e) {
  (e === tn &&
    (this.options.to === "string"
      ? (this.result = this.chunks.join(""))
      : (this.result = zn.flattenChunks(this.chunks))),
    (this.chunks = []),
    (this.err = e),
    (this.msg = this.strm.msg));
};
function Oi(e, n) {
  const t = new on(n);
  if ((t.push(e), t.err)) throw t.msg || gt[t.err];
  return t.result;
}
function yu(e, n) {
  return ((n = n || {}), (n.raw = !0), Oi(e, n));
}
var Su = on,
  $u = Oi,
  Eu = yu,
  Tu = Oi,
  Iu = { Inflate: Su, inflate: $u, inflateRaw: Eu, ungzip: Tu };
const { Deflate: Au, deflate: Ru, deflateRaw: Cu, gzip: xu } = Ml,
  { Inflate: Lu, inflate: zu, inflateRaw: Nu, ungzip: Ou } = Iu;
var Mu = Au,
  Uu = Ru,
  Fu = Cu,
  Du = xu,
  ju = Lu,
  Pu = zu,
  Hu = Nu,
  Zu = Ou,
  Gu = sn,
  ua = {
    Deflate: Mu,
    deflate: Uu,
    deflateRaw: Fu,
    gzip: Du,
    Inflate: ju,
    inflate: Pu,
    inflateRaw: Hu,
    ungzip: Zu,
    constants: Gu,
  };
const Vt = 4096,
  Cn = "METR";
function Bu(e) {
  let n = 4294967295;
  for (let t = 0; t < e.length; t++) {
    n ^= e[t];
    for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 3988292384 : n >>> 1;
  }
  return (n ^ 4294967295) >>> 0;
}
function Ft(e, n, t) {
  const i = [];
  for (let s = 0; s < t; s++) {
    const r = e.getUint8(n + s);
    if (r === 0) break;
    i.push(r);
  }
  return new TextDecoder().decode(new Uint8Array(i)).trim();
}
function bn(e, n, t, i) {
  const r = new TextEncoder().encode(t),
    l = Math.min(r.length, i - 1);
  for (let a = 0; a < l; a++) e[n + a] = r[a];
  e[n + l] = 0;
}
function Vu(e) {
  const n = new DataView(e),
    t = Ft(n, 0, 4),
    i = n.getUint32(8, !0),
    s = n.getUint32(12, !0),
    r = n.getUint32(16, !0),
    l = n.getUint32(20, !0),
    a = n.getUint32(24, !0),
    c = n.getUint32(28, !0),
    o = n.getUint32(32, !0),
    u = n.getInt32(36, !0),
    h = o + u * 4294967296,
    f = Ft(n, 40, 256),
    d = Ft(n, 296, 32),
    _ = Ft(n, 328, 64),
    g = Ft(n, 392, 512);
  let m = { stations: 0, routes: 0, trains: 0, money: 0, elapsedSeconds: 0 };
  try {
    m = { elapsedSeconds: 0, ...JSON.parse(g) };
  } catch {
    console.warn("Failed to parse stats from header");
  }
  return {
    magic: t,
    autosaveIndexOffset: i,
    autosaveIndexSize: s,
    thumbnailOffset: r,
    thumbnailSize: l,
    gameDataOffset: a,
    gameDataSize: c,
    timestamp: h,
    name: f,
    cityCode: d,
    gameSessionId: _,
    stats: m,
  };
}
function qu(e) {
  const n = Array.isArray(e?.stations) ? e.stations.length : 0,
    t = Array.isArray(e?.routes) ? e.routes.length : 0,
    i = Array.isArray(e?.trains) ? e.trains.length : 0,
    s = typeof e?.money == "number" ? e.money : 0,
    r = typeof e?.elapsedSeconds == "number" ? e.elapsedSeconds : 0;
  return { stations: n, routes: t, trains: i, money: s, elapsedSeconds: r };
}
function Us(e) {
  const n = new Uint8Array(e),
    t = new TextDecoder().decode(n.slice(0, 4));
  if (t !== Cn)
    throw new Error(`Invalid .metro file: magic bytes "${t}" != "${Cn}"`);
  const i = Vu(e.slice(0, Vt));
  let s = [];
  if (i.autosaveIndexSize > 0) {
    const f = n.slice(
      i.autosaveIndexOffset,
      i.autosaveIndexOffset + i.autosaveIndexSize,
    );
    try {
      s = JSON.parse(new TextDecoder().decode(f));
    } catch {
      console.warn("Failed to parse autosave index");
    }
  }
  let r = new Uint8Array(0);
  i.thumbnailSize > 0 &&
    (r = n.slice(i.thumbnailOffset, i.thumbnailOffset + i.thumbnailSize));
  const l = n.slice(i.gameDataOffset, i.gameDataOffset + i.gameDataSize),
    a = ua.inflate(l),
    c = JSON.parse(new TextDecoder().decode(a)),
    o = !!c.mainSave,
    u = o ? c.mainSave : c,
    h = u.data || u;
  return {
    name: i.name,
    cityCode: i.cityCode,
    timestamp: i.timestamp,
    gameSessionId: i.gameSessionId,
    stats: i.stats,
    data: h,
    _bundle: c,
    _isBundle: o,
    _headerBuffer: n.slice(0, Vt),
    _autosaveIndex: s,
    _thumbnail: r,
  };
}
function Ku(e) {
  const n = qu(e.data);
  let t;
  if (e._bundle && e._isBundle && e._bundle.mainSave) {
    ((t = e._bundle),
      (t.mainSave.data = e.data),
      t.mainSave.metadata && typeof t.mainSave.metadata == "object"
        ? Object.assign(t.mainSave.metadata, n)
        : (t.mainSave.stats = n));
    const k = e.data?.timeConfig;
    (k &&
      typeof k == "object" &&
      typeof e.data.elapsedSeconds == "number" &&
      (k.elapsedSeconds = e.data.elapsedSeconds),
      (t.mainSave.name = e.name),
      (t.mainSave.timestamp = e.timestamp),
      (t.mainSave.cityCode = e.cityCode),
      e.gameSessionId && (t.mainSave.gameSessionId = e.gameSessionId));
  } else
    e._bundle
      ? ((t = e._bundle), t.data ? (t.data = e.data) : (t = e.data))
      : (t = {
          mainSave: {
            id: e.gameSessionId,
            name: e.name,
            timestamp: e.timestamp,
            cityCode: e.cityCode,
            gameSessionId: e.gameSessionId,
            stats: n,
            data: e.data,
          },
          autosaves: [],
        });
  const i = JSON.stringify(t),
    s = ua.gzip(new TextEncoder().encode(i)),
    r = e._autosaveIndex || [],
    l = new TextEncoder().encode(JSON.stringify(r)),
    a =
      e._thumbnail && e._thumbnail.length > 0
        ? e._thumbnail
        : new Uint8Array(0),
    c = Vt,
    o = l.length,
    u = c + o,
    h = a.length,
    f = u + h,
    d = s.length,
    _ = e._headerBuffer ? new Uint8Array(e._headerBuffer) : new Uint8Array(Vt),
    g = !e._headerBuffer,
    m = new DataView(_.buffer, _.byteOffset, _.byteLength);
  (_.set(new TextEncoder().encode(Cn), 0),
    m.setUint32(8, c, !0),
    m.setUint32(12, o, !0),
    m.setUint32(16, u, !0),
    m.setUint32(20, h, !0),
    m.setUint32(24, f, !0),
    m.setUint32(28, d, !0));
  const w = e.timestamp;
  (m.setUint32(32, w & 4294967295, !0),
    m.setInt32(36, Math.floor(w / 4294967296), !0),
    bn(_, 40, e.name, 256),
    bn(_, 296, e.cityCode, 32),
    bn(_, 328, e.gameSessionId, 64),
    bn(_, 392, JSON.stringify(n), 512),
    m.setUint32(904, r.length, !0),
    g && m.setUint32(908, 10, !0),
    m.setUint32(912, Bu(s), !0));
  const y = Vt + o + h + d,
    v = new Uint8Array(y);
  return (
    v.set(_, 0),
    v.set(l, c),
    h > 0 && v.set(a, u),
    v.set(s, f),
    v.buffer
  );
}
function Fs(e) {
  const n = JSON.parse(e);
  return {
    name: n.name || "Unknown",
    cityCode: n.cityCode || "unknown",
    timestamp: n.timestamp || Date.now(),
    gameSessionId: n.gameSessionId || crypto.randomUUID(),
    stats: n.stats || {
      stations: 0,
      routes: 0,
      trains: 0,
      money: 0,
      elapsedSeconds: 0,
    },
    data: n.data || n,
    _bundle: n,
    _isBundle: !!n.mainSave,
  };
}
function Yu(e) {
  return JSON.stringify(
    {
      name: e.name,
      cityCode: e.cityCode,
      timestamp: e.timestamp,
      gameSessionId: e.gameSessionId,
      stats: e.stats,
      data: e.data,
    },
    null,
    2,
  );
}
function Ds(e) {
  return e.byteLength < 4
    ? !1
    : new TextDecoder().decode(new Uint8Array(e, 0, 4)) === Cn;
}
function ca(e) {
  return e._bundle?.mainSave ?? null;
}
function kt(e) {
  const n = e.data,
    t = ca(e)?.metadata,
    i = Array.isArray(n.stations) ? n.stations.length : 0,
    s = Array.isArray(n.routes) ? n.routes.length : 0,
    r = Array.isArray(n.trains) ? n.trains.length : 0,
    l = typeof n.money == "number" ? n.money : 0,
    a = typeof n.elapsedSeconds == "number" ? n.elapsedSeconds : 0;
  (t &&
    typeof t == "object" &&
    Object.assign(t, {
      stations: i,
      routes: s,
      trains: r,
      money: l,
      elapsedSeconds: a,
    }),
    (e.stats = {
      ...e.stats,
      stations: i,
      routes: s,
      trains: r,
      money: l,
      elapsedSeconds: a,
    }));
}
function fa(e, n) {
  const t = e.data;
  ((t.elapsedSeconds = n),
    t.timeConfig &&
      typeof t.timeConfig == "object" &&
      (t.timeConfig.elapsedSeconds = n),
    kt(e));
}
function da(e) {
  const n = e.data,
    t = Array.isArray(n.trains) ? n.trains : [],
    i = new Set(t.map((a) => a.id)),
    s = (a) => {
      if (!a) return !1;
      if (typeof a == "string") return i.has(a);
      if (typeof a == "object") {
        if (typeof a.trainId == "string") return i.has(a.trainId);
        if (typeof a.id == "string" && i.has(a.id)) return !0;
        const c = JSON.stringify(a);
        for (const o of i) if (c.includes(o)) return !0;
      }
      return !1;
    };
  let r = 0,
    l = 0;
  if (i.size && Array.isArray(n.signals))
    for (const a of n.signals) {
      const c = a?.status;
      if (c) {
        if (Array.isArray(c.occupations) && c.occupations.length) {
          const o = c.occupations.length;
          ((c.occupations = c.occupations.filter((u) => !s(u))),
            (r += o - c.occupations.length));
        }
        c.reservedBy && s(c.reservedBy) && ((c.reservedBy = null), l++);
      }
    }
  return (
    (n.trains = []),
    kt(e),
    { trainsRemoved: t.length, occupationsCleared: r, reservationsCleared: l }
  );
}
function Wu(e, n = {}) {
  const {
      removeTrains: t = !0,
      resetTime: i = !0,
      clearTrackEditSession: s = !0,
    } = n,
    r = e.data,
    l = {
      trainsRemoved: 0,
      occupationsCleared: 0,
      reservationsCleared: 0,
      gameTimeBefore:
        typeof r.elapsedSeconds == "number" ? r.elapsedSeconds : 0,
      playTimeBefore:
        typeof r.playTimeSeconds == "number" ? r.playTimeSeconds : 0,
      timeReset: !1,
      trackEditSessionCleared: !1,
    };
  if ((t && Object.assign(l, da(e)), i)) {
    (fa(e, 0), "playTimeSeconds" in r && (r.playTimeSeconds = 0));
    for (const a of [
      "financialHistory",
      "routeFinancials",
      "reliabilityHistory",
    ])
      r[a] &&
        typeof r[a] == "object" &&
        "lastHourTimestamp" in r[a] &&
        (r[a].lastHourTimestamp = 0);
    l.timeReset = !0;
  }
  return (
    s &&
      r.trackEditSession &&
      (r.timeConfig &&
        typeof r.trackEditSession.previousPauseState == "boolean" &&
        (r.timeConfig.paused = r.trackEditSession.previousPauseState),
      (r.trackEditSession = null),
      (l.trackEditSessionCleared = !0)),
    kt(e),
    l
  );
}
function Ju(e) {
  const n = [];
  for (const t of e.stCombos ?? []) Array.isArray(t.path) && n.push(t.path);
  for (const t of e.terminusPlatformAlternates ?? [])
    for (const i of t.platforms ?? [])
      for (const s of [i.arrival, i.departure])
        s && Array.isArray(s.path) && n.push(s.path);
  return n;
}
function Xu(e) {
  const n = e.data,
    t = Array.isArray(n.routes) ? n.routes : [],
    i = new Set(t.map((u) => u.id)),
    s = (u) =>
      Object.fromEntries(Object.entries(u ?? {}).filter(([h]) => i.has(h))),
    r = (u) =>
      Object.fromEntries(Object.entries(u ?? {}).filter(([h]) => !i.has(h))),
    l = new Map((n.tracks ?? []).map((u) => [u.id, u])),
    a = new Set();
  for (const u of t) {
    for (const h of u.stNodes ?? []) for (const f of h.trackIds ?? []) a.add(f);
    for (const h of Ju(u)) for (const f of h) a.add(f.trackId);
  }
  const c = {};
  for (const u of a) {
    const h = l.get(u);
    h?.coords?.length &&
      (c[u] = {
        start: h.coords[0],
        end: h.coords[h.coords.length - 1],
        length: h.length,
      });
  }
  const o = {
    format: "route-sidecar/2",
    sourceSave: e.name,
    cityCode: e.cityCode,
    gameSessionId: e.gameSessionId,
    cutAt: new Date().toISOString(),
    routes: t,
    stationRouteIds: Object.fromEntries(
      (n.stations ?? [])
        .filter((u) => u.routeIds?.some((h) => i.has(h)))
        .map((u) => [u.id, u.routeIds.filter((h) => i.has(h))]),
    ),
    fareGroups: (n.fareGroups ?? []).map((u) => ({
      id: u.id,
      name: u.name,
      routeIds: (u.routeIds ?? []).filter((h) => i.has(h)),
      routeFares: s(u.routeFares),
    })),
    routeFinancials: {
      byRoute: s(n.routeFinancials?.byRoute),
      currentHour: s(n.routeFinancials?.currentHour),
    },
    reliabilityHistory: {
      byRoute: s(n.reliabilityHistory?.byRoute),
      currentHour: s(n.reliabilityHistory?.currentHour),
    },
    routeThumbnail: ca(e)?.routeThumbnail,
    trackGeometry: c,
  };
  (Array.isArray(n.trains) && n.trains.length && da(e), (n.routes = []));
  for (const u of n.stations ?? [])
    Array.isArray(u.routeIds) &&
      (u.routeIds = u.routeIds.filter((h) => !i.has(h)));
  for (const u of n.fareGroups ?? [])
    (Array.isArray(u.routeIds) &&
      (u.routeIds = u.routeIds.filter((h) => !i.has(h))),
      u.routeFares && (u.routeFares = r(u.routeFares)));
  return (
    n.routeFinancials &&
      ((n.routeFinancials.byRoute = r(n.routeFinancials.byRoute)),
      (n.routeFinancials.currentHour = r(n.routeFinancials.currentHour))),
    n.reliabilityHistory &&
      ((n.reliabilityHistory.byRoute = r(n.reliabilityHistory.byRoute)),
      (n.reliabilityHistory.currentHour = r(n.reliabilityHistory.currentHour))),
    kt(e),
    o
  );
}
const js = 2e-5,
  En = (e, n) =>
    !!e && !!n && Math.abs(e[0] - n[0]) < js && Math.abs(e[1] - n[1]) < js;
function Mi(e, n, t = {}) {
  var i, s, r, l;
  const { dropStaleSignals: a = !0, force: c = !1 } = t;
  if (!n || !Array.isArray(n.routes))
    throw new Error("Not a route sidecar file");
  const o = e.data,
    u = new Map((o.tracks ?? []).map((I) => [I.id, I])),
    h = new Set((o.stNodes ?? []).map((I) => I.id)),
    f = new Set((o.signals ?? []).map((I) => I.id)),
    d = new Set((o.stations ?? []).map((I) => I.id)),
    _ = new Set((o.fareGroups ?? []).map((I) => I.id)),
    g = new Set((o.routes ?? []).map((I) => I.id)),
    m = n.trackGeometry ?? {},
    w = new Map(),
    y = (I, b = 0) => {
      if (u.has(I)) return [I];
      if (b > 6) return null;
      if (w.has(I)) return w.get(I);
      const S = y(I + "@@1", b + 1),
        L = y(I + "@@2", b + 1);
      let U = S && L ? [...S, ...L] : null;
      if (U)
        for (let V = 0; V + 1 < U.length; V++) {
          const D = u.get(U[V]).coords,
            W = u.get(U[V + 1]).coords;
          if (!En(D[D.length - 1], W[0])) {
            U = null;
            break;
          }
        }
      const K = m[I];
      if (U && K) {
        const V = u.get(U[0]).coords,
          D = u.get(U[U.length - 1]).coords,
          W = U.reduce((N, J) => N + (u.get(J).length ?? 0), 0);
        (!En(V[0], K.start) ||
          !En(D[D.length - 1], K.end) ||
          Math.abs(W - K.length) > Math.max(1, K.length * 0.005)) &&
          (U = null);
      }
      return (w.set(I, U), U);
    },
    v = new Map(),
    k = new Map(),
    R = (I) => `${I.bullet ?? ""} ${I.fullName ?? I.name ?? I.id}`.trim(),
    j = (I, b) => {
      const S = R(I);
      (v.has(S) || v.set(S, new Set()), v.get(S).add(b));
    },
    C = (I, b) => {
      const S = R(I);
      (k.has(S) || k.set(S, new Set()), k.get(S).add(b));
    },
    B = (I, b) => {
      const S = [];
      for (let L of b ?? []) {
        if (L.signals?.length) {
          const V = L.signals.filter((D) => D.signalId && !f.has(D.signalId));
          V.length && a && u.has(L.trackId)
            ? ((L = { ...L, signals: L.signals.filter((D) => !V.includes(D)) }),
              V.forEach((D) => C(I, `dropped stale signal ${D.signalId}`)))
            : V.forEach((D) => j(I, `missing signal ${D.signalId}`));
        }
        if (u.has(L.trackId)) {
          S.push(L);
          continue;
        }
        const U = y(L.trackId);
        if (!U) {
          (j(I, `missing track ${L.trackId}`), S.push(L));
          continue;
        }
        (L.signals?.length && j(I, `split track ${L.trackId} carried signals`),
          (L.reversed ? [...U].reverse() : U).forEach((V, D) =>
            S.push({
              ...L,
              trackId: V,
              length: u.get(V).length,
              signals: D === 0 ? (L.signals ?? []) : [],
            }),
          ),
          C(I, `track ${L.trackId} split into ${U.length}`));
      }
      return S;
    },
    E = JSON.parse(JSON.stringify(n.routes));
  for (const I of E) {
    g.has(I.id) && j(I, "route already exists in this save");
    for (const b of I.stNodes ?? [])
      (h.has(b.id) || j(I, `missing platform ${b.id}`),
        (b.trackIds = (b.trackIds ?? []).flatMap((S) => {
          if (u.has(S)) return [S];
          const L = y(S);
          return L
            ? (C(I, `platform track ${S} split into ${L.length}`), L)
            : (j(I, `missing platform track ${S}`), [S]);
        })));
    for (const b of I.stCombos ?? []) b.path = B(I, b.path);
    for (const b of I.terminusPlatformAlternates ?? []) {
      b.stationId &&
        !d.has(b.stationId) &&
        j(I, `missing station ${b.stationId}`);
      for (const S of b.platforms ?? [])
        for (const L of [S.arrival, S.departure])
          L?.path && (L.path = B(I, L.path));
    }
  }
  const A = Object.keys(n.stationRouteIds ?? {}).filter(
      (I) => !d.has(I),
    ).length,
    P = (n.fareGroups ?? [])
      .filter((I) => I.routeIds.length && !_.has(I.id))
      .map((I) => I.name),
    Y = (I) => [...I].map(([b, S]) => ({ route: b, messages: [...S] })),
    F = {
      applied: !1,
      routesTotal: E.length,
      repaired: Y(k),
      problems: Y(v),
      missingStations: A,
      missingFareGroups: P,
    };
  if ((F.problems.length || A) && !c) return F;
  o.routes = [...(o.routes ?? []), ...E];
  for (const I of o.stations ?? []) {
    const b = n.stationRouteIds?.[I.id];
    b && (I.routeIds = [...new Set([...(I.routeIds ?? []), ...b])]);
  }
  for (const I of n.fareGroups ?? []) {
    const b = (o.fareGroups ?? []).find((S) => S.id === I.id);
    b &&
      ((b.routeIds = [...new Set([...(b.routeIds ?? []), ...I.routeIds])]),
      (b.routeFares = Object.assign(b.routeFares ?? {}, I.routeFares)));
  }
  return (
    o.routeFinancials ??
      (o.routeFinancials = {
        byRoute: {},
        lastHourTimestamp: 0,
        currentHour: {},
      }),
    Object.assign(
      (i = o.routeFinancials).byRoute ?? (i.byRoute = {}),
      n.routeFinancials?.byRoute,
    ),
    Object.assign(
      (s = o.routeFinancials).currentHour ?? (s.currentHour = {}),
      n.routeFinancials?.currentHour,
    ),
    o.reliabilityHistory ??
      (o.reliabilityHistory = {
        v: 1,
        lastHourTimestamp: o.routeFinancials.lastHourTimestamp ?? 0,
        currentHour: {},
        byRoute: {},
      }),
    Object.assign(
      (r = o.reliabilityHistory).byRoute ?? (r.byRoute = {}),
      n.reliabilityHistory?.byRoute,
    ),
    Object.assign(
      (l = o.reliabilityHistory).currentHour ?? (l.currentHour = {}),
      n.reliabilityHistory?.currentHour,
    ),
    kt(e),
    (F.applied = !0),
    F
  );
}
function Qu(e) {
  const n = e.data,
    t = new Map((n.tracks ?? []).map((u) => [u.id, u])),
    i = new Set((n.signals ?? []).map((u) => u.id)),
    s = new Set((n.trains ?? []).map((u) => u.id));
  let r = 0,
    l = 0,
    a = 0,
    c = 0;
  const o = (u) => {
    const h = t.get(u.trackId).coords;
    return u.reversed ? [h[h.length - 1], h[0]] : [h[0], h[h.length - 1]];
  };
  for (const u of n.routes ?? [])
    for (const h of u.stCombos ?? []) {
      const f = h.path ?? [];
      for (const d of f) {
        t.has(d.trackId) || r++;
        for (const _ of d.signals ?? [])
          _.signalId && !i.has(_.signalId) && a++;
      }
      for (let d = 0; d + 1 < f.length; d++)
        !t.has(f[d].trackId) ||
          !t.has(f[d + 1].trackId) ||
          En(o(f[d])[1], o(f[d + 1])[0]) ||
          l++;
    }
  for (const u of n.signals ?? []) {
    const h = u?.status;
    if (!h) continue;
    const f = (d) => typeof d?.trainId == "string" && !s.has(d.trainId);
    ((h.occupations ?? []).some(f) || f(h.reservedBy)) && c++;
  }
  return {
    routes: (n.routes ?? []).length,
    missingTracks: r,
    pathGaps: l,
    missingSignalRefs: a,
    signalsHeldByMissingTrains: c,
  };
}
const ha = " [read only]",
  ec = "\uFEFF";
function vn(e) {
  const n = e == null ? "" : String(e);
  return /[",\r\n]/.test(n) ? `"${n.replace(/"/g, '""')}"` : n;
}
function tc(e, n) {
  return n.reduce((t, i) => t?.[i], e);
}
function nc(e, n, t) {
  let i = e;
  for (let s = 0; s < n.length - 1; s++)
    ((i[n[s]] == null || typeof i[n[s]] != "object") && (i[n[s]] = {}),
      (i = i[n[s]]));
  i[n[n.length - 1]] = t;
}
const _e = (e, n, t = {}) => {
    const i = e.split(".");
    return {
      col: e,
      kind: n,
      get: (s) => tc(s, i),
      set: (s, r) => nc(s, i, r),
      ...t,
    };
  },
  at = (e) => [...new Set(e.filter((n) => typeof n == "string" && n !== ""))];
function pa(e) {
  const n = e.data ?? {},
    t = e._bundle?.mainSave,
    i = n.stations ?? [],
    s = n.routes ?? [],
    r = n.fareGroups ?? [],
    l = n.stationGroups ?? [],
    a = n.ownedCarsByType ?? {},
    c = new Map(i.map((g) => [g.id, g.name])),
    o = new Set(["standard", ...at(i.map((g) => g.stationType))]),
    u = new Map(s.map((g) => [g.id, g.bullet || g.fullName || g.id])),
    h = at([...Object.keys(a), ...s.map((g) => g.trainType)]),
    f = at([
      "circle",
      "square",
      "rounded-square",
      "triangle",
      "diamond",
      ...s.map((g) => g.shape),
    ]);
  return [
    {
      name: "save",
      items: [
        {
          id: "save",
          item: {
            id: "save",
            name: e.name,
            money: n.money,
            ownedTrainCount: n.ownedTrainCount,
          },
          label: "save",
        },
      ],
      columns: [
        {
          col: "name",
          kind: "text",
          get: (g) => g.name,
          set: (g, m) => {
            ((e.name = m), t && (t.name = m));
          },
        },
        {
          col: "money",
          kind: "number",
          get: (g) => g.money,
          set: (g, m) => {
            n.money = m;
          },
        },
        {
          col: "ownedTrainCount",
          kind: "int",
          min: 0,
          get: (g) => g.ownedTrainCount,
          set: (g, m) => {
            n.ownedTrainCount = m;
          },
        },
      ],
      readonly: [],
    },
    {
      name: "stations",
      items: i.map((g) => ({ id: g.id, item: g, label: g.name || g.id })),
      columns: [
        _e("name", "text"),
        {
          col: "stationType",
          kind: "text",
          trim: !0,
          get: (g) => g.stationType || "standard",
          set: (g, m) => {
            g.stationType = m;
          },
          check: (g) =>
            o.has(g)
              ? null
              : `"${g}" is not the vanilla type (standard) or a type already used in this save. Check the spelling: it only works if a mod registers a station type with exactly this id; without it the game treats the station as standard.`,
        },
      ],
      readonly: [
        {
          col: "routes",
          get: (g) => (g.routeIds ?? []).map((m) => u.get(m) ?? m).join(" "),
        },
        { col: "lng", get: (g) => g.coords?.[0] },
        { col: "lat", get: (g) => g.coords?.[1] },
      ],
    },
    {
      name: "stationGroups",
      items: l.map((g) => ({ id: g.id, item: g, label: g.name || g.id })),
      columns: [_e("name", "text")],
      readonly: [
        {
          col: "stations",
          get: (g) =>
            (g.stationIds ?? []).map((m) => c.get(m) ?? m).join(" / "),
        },
      ],
    },
    {
      name: "routes",
      items: s.map((g) => ({
        id: g.id,
        item: g,
        label: `${g.bullet ?? ""} ${g.fullName ?? ""}`.trim() || g.id,
      })),
      columns: [
        _e("bullet", "text"),
        _e("fullName", "text"),
        _e("color", "color"),
        _e("textColor", "color"),
        _e("shape", "enum", { allowed: f }),
        _e("bordered", "bool"),
        _e("trainType", "enum", { allowed: h }),
        _e("carsPerTrain", "int", { min: 1 }),
        _e("trainSchedule.highDemand", "int", { min: 0 }),
        _e("trainSchedule.mediumDemand", "int", { min: 0 }),
        _e("trainSchedule.lowDemand", "int", { min: 0 }),
        _e("trainSchedule.veryLowDemand", "int", { min: 0 }),
      ],
      readonly: [{ col: "stops", get: (g) => (g.stNodes ?? []).length }],
    },
    {
      name: "fareGroups",
      items: r.map((g) => ({ id: g.id, item: g, label: g.name || g.id })),
      columns: [
        _e("name", "text"),
        _e("fareSystem", "enum", { allowed: at(r.map((g) => g.fareSystem)) }),
        _e("flatFare", "number", { min: 0 }),
        _e("boardingCharge", "number", { min: 0 }),
        _e("perKmRate", "number", { min: 0 }),
        _e("fareCap", "number", { min: 0 }),
        _e("distanceMode", "enum", {
          allowed: at(r.map((g) => g.distanceMode)),
        }),
        _e("transferPolicy", "enum", {
          allowed: at(r.map((g) => g.transferPolicy)),
        }),
        _e("zonePricingMode", "enum", {
          allowed: at(r.map((g) => g.zonePricingMode)),
        }),
        _e("zoneBaseFare", "number", { min: 0 }),
        _e("zonePerZoneFare", "number", { min: 0 }),
        _e("offPeakFareMultiplier", "number", { min: 0, optional: !0 }),
      ],
      readonly: [
        {
          col: "routes",
          get: (g) => (g.routeIds ?? []).map((m) => u.get(m) ?? m).join(" "),
        },
      ],
    },
    {
      name: "ownedByTrainType",
      items: Object.keys(a).map((g) => ({
        id: g,
        item: { trainType: g, owned: a[g] },
        label: g,
      })),
      columns: [
        {
          col: "owned",
          kind: "int",
          min: 0,
          get: (g) => g.owned,
          set: (g, m) => {
            a[g.trainType] = m;
          },
        },
      ],
      readonly: [],
    },
  ];
}
function ic(e) {
  const n = [];
  (n.push(
    vn(
      '# Metro Savefile Doctor editable CSV for "' +
        (e.name ?? "") +
        '". Edit values, keep the id column and the ## rows as they are, save as CSV (UTF-8), then use IMPORT CSV on the same save. Columns marked [read only] are for reference and ignored on import. Rows cannot be added or removed.',
    ),
  ),
    n.push(""));
  for (const t of pa(e)) {
    (n.push(vn("## " + t.name)),
      n.push(
        [
          "id",
          ...t.columns.map((i) => i.col),
          ...t.readonly.map((i) => i.col + ha),
        ]
          .map(vn)
          .join(","),
      ));
    for (const i of t.items) {
      const s = t.columns.map((l) => {
          const a = l.get(i.item);
          return a ?? "";
        }),
        r = t.readonly.map((l) => l.get(i.item));
      n.push([i.id, ...s, ...r].map(vn).join(","));
    }
    n.push("");
  }
  return (
    ec +
    n.join(`\r
`) +
    `\r
`
  );
}
function sc(e, n) {
  const t = [];
  let i = [],
    s = "",
    r = !1;
  for (let l = 0; l < e.length; l++) {
    const a = e[l];
    r
      ? a === '"'
        ? e[l + 1] === '"'
          ? ((s += '"'), l++)
          : (r = !1)
        : (s += a)
      : a === '"' && s === ""
        ? (r = !0)
        : a === n
          ? (i.push(s), (s = ""))
          : a ===
                `
` || a === "\r"
            ? (a === "\r" &&
                e[l + 1] ===
                  `
` &&
                l++,
              i.push(s),
              t.push(i),
              (i = []),
              (s = ""))
            : (s += a);
  }
  return ((s !== "" || i.length) && (i.push(s), t.push(i)), t);
}
function rc(e) {
  const n = e.split(/\r?\n/).find((r) => /^"?## /.test(r.replace(/^﻿/, ""))),
    t = e.indexOf(
      `
`,
      e.indexOf(n ?? "") + 1,
    ),
    i = e.slice(
      t + 1,
      e.indexOf(
        `
`,
        t + 1,
      ),
    ),
    s = [
      [",", (i.match(/,/g) || []).length],
      [";", (i.match(/;/g) || []).length],
      ["	", (i.match(/\t/g) || []).length],
    ];
  return (s.sort((r, l) => l[1] - r[1]), s[0][1] > 0 ? s[0][0] : ",");
}
function ac(e, n, t) {
  if (t === e) return !0;
  const i = n
      .trim()
      .replace(/^[-+]/, "")
      .toLowerCase()
      .split("e")[0]
      .replace(".", "")
      .replace(/^0+/, ""),
    s = Math.max(1, Math.min(17, i.replace(/0+$/, "").length || 1)),
    r = Number(e.toPrecision(s));
  return Math.abs(r - t) <= Math.abs(t) * 1e-12;
}
function oc(e) {
  let n = e.trim().replace(/\s/g, "");
  if (
    (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(n) && (n = n.replace(/,/g, "")),
    !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(n))
  )
    return null;
  const t = Number(n);
  return Number.isFinite(t) ? t : null;
}
function lc(e, n) {
  const t = [],
    i = [],
    s = [];
  ((n = n.replace(/^﻿/, "")),
    n.includes("�") &&
      i.push(
        "The file has characters that could not be read. Save it from your spreadsheet as CSV (UTF-8).",
      ));
  const r = sc(n, rc(n)).map((h) => {
      const f = [...h];
      for (; f.length && f[f.length - 1].trim() === "";) f.pop();
      return f;
    }),
    l = new Map(pa(e).map((h) => [h.name, h]));
  let a = null,
    c = null,
    o = 0;
  const u = new Set();
  return (
    r.forEach((h, f) => {
      const d = f + 1;
      if (!h.length) {
        ((a = null), (c = null));
        return;
      }
      const _ = h[0].trim();
      if (_.startsWith("## ")) {
        const y = _.slice(3).trim();
        ((a = l.get(y) ?? null),
          (c = null),
          a || t.push(`Line ${d}: unknown table "${y}".`));
        return;
      }
      if (_.startsWith("#") || !a) return;
      if (!c) {
        ((c = h.map((y) => y.trim())),
          c[0] !== "id" &&
            (t.push(
              `Line ${d}: the ${a.name} table's first column must be "id".`,
            ),
            (a = null)));
        return;
      }
      o++;
      const g = _,
        m = a.items.find((y) => y.id === g);
      if (!m) {
        t.push(
          `Line ${d}: no ${a.name} item with id "${g}" in this save (rows cannot be added).`,
        );
        return;
      }
      const w = a.name + "|" + g;
      if (u.has(w)) {
        t.push(`Line ${d}: ${a.name} "${m.label}" appears twice.`);
        return;
      }
      (u.add(w),
        c.forEach((y, v) => {
          if (v === 0 || y.endsWith(ha) || y === "") return;
          const k = a.columns.find((A) => A.col === y);
          if (!k) {
            i.some((A) => A.includes(`"${y}"`)) ||
              i.push(
                `Column "${y}" in ${a.name} is not editable and was ignored.`,
              );
            return;
          }
          const R = h[v] ?? "",
            j = k.get(m.item),
            C = `Line ${d}, ${a.name} "${m.label}", ${y}`;
          if (R.trim() === "") {
            j != null &&
              j !== "" &&
              !k.optional &&
              i.push(`${C}: left blank, kept "${j}".`);
            return;
          }
          let B;
          switch (k.kind) {
            case "text":
              B = k.trim ? R.trim() : R;
              break;
            case "number":
            case "int": {
              const A = oc(R);
              if (A === null) {
                t.push(`${C}: "${R}" is not a number.`);
                return;
              }
              if (typeof j == "number" && ac(j, R, A)) return;
              if (k.kind === "int" && !Number.isInteger(A)) {
                t.push(`${C}: "${R}" must be a whole number.`);
                return;
              }
              if (k.min !== void 0 && A < k.min) {
                t.push(`${C}: ${A} is below the minimum of ${k.min}.`);
                return;
              }
              B = A;
              break;
            }
            case "bool": {
              const A = R.trim().toLowerCase();
              if (A !== "true" && A !== "false") {
                t.push(`${C}: "${R}" must be TRUE or FALSE.`);
                return;
              }
              B = A === "true";
              break;
            }
            case "color": {
              const A = R.trim();
              if (!/^#[0-9a-fA-F]{6}$/.test(A)) {
                t.push(`${C}: "${R}" must be a colour like #1A2B3C.`);
                return;
              }
              if (typeof j == "string" && j.toLowerCase() === A.toLowerCase())
                return;
              B = A;
              break;
            }
            case "enum": {
              const A = R.trim();
              if (!(k.allowed ?? []).includes(A)) {
                t.push(
                  `${C}: "${R}" is not one of ${(k.allowed ?? []).join(", ")}.`,
                );
                return;
              }
              B = A;
              break;
            }
          }
          if (B === j) return;
          const E = k.check?.(B);
          (E && i.push(`${C}: ${E}`),
            s.push({
              table: a.name,
              id: g,
              label: m.label,
              column: y,
              from: j,
              to: B,
              set: () => k.set(m.item, B),
            }));
        }));
    }),
    o ||
      t.push(
        "No data rows found. Is this an editable CSV exported by Metro Savefile Doctor?",
      ),
    {
      changes: s.map(({ set: h, ...f }) => f),
      errors: t,
      warnings: i,
      rowsRead: o,
      apply: () => {
        if (t.length)
          throw new Error("The CSV has errors; nothing was changed.");
        return (s.forEach((h) => h.set()), kt(e), s.length);
      },
    }
  );
}
function vt(e) {
  return (
    Array.isArray(e) &&
    e.length >= 2 &&
    Number.isFinite(e[0]) &&
    Number.isFinite(e[1])
  );
}
function ln(e) {
  return e?.data ?? {};
}
function _a(e, n) {
  const t = [],
    i = (s) => {
      const r = t[t.length - 1];
      (!r || r[0] !== s[0] || r[1] !== s[1]) && t.push([s[0], s[1]]);
    };
  for (const s of e?.stCombos || [])
    for (const r of s?.path || []) {
      const l = n.get(r?.trackId);
      for (const a of l?.coords || []) vt(a) && i(a);
    }
  if (t.length === 0)
    for (const s of e?.stNodes || [])
      s && typeof s == "object" && vt(s.center) && i(s.center);
  return t;
}
function uc(e) {
  const n = ln(e),
    t = n.stations || [],
    i = n.tracks || [],
    s = n.routes || [],
    r = new Map(i.map((a) => [a.id, a])),
    l = [];
  for (const a of t)
    vt(a?.coords) &&
      l.push({
        type: "Feature",
        geometry: { type: "Point", coordinates: [a.coords[0], a.coords[1]] },
        properties: {
          kind: "station",
          id: a.id,
          name: a.name ?? "",
          routeIds: (a.routeIds || []).join(","),
          stationType: a.stationType ?? "",
          buildType: a.buildType ?? "",
        },
      });
  for (const a of s) {
    const c = _a(a, r);
    c.length < 2 ||
      l.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: c },
        properties: {
          kind: "route",
          id: a.id,
          name: a.fullName ?? a.name ?? a.bullet ?? "",
          bullet: a.bullet ?? "",
          color: a.color ?? "#888888",
          active: a.active ?? !0,
          stroke: a.color ?? "#888888",
          "stroke-width": 3,
        },
      });
  }
  for (const a of i) {
    const c = (a?.coords || []).filter(vt);
    c.length < 2 ||
      l.push({
        type: "Feature",
        geometry: { type: "LineString", coordinates: c },
        properties: {
          kind: "track",
          id: a.id,
          trackType: a.trackType ?? "",
          length: a.length ?? null,
        },
      });
  }
  return { type: "FeatureCollection", features: l };
}
function Dt(e) {
  return String(e ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function cc(e) {
  const n = /^#?([0-9a-fA-F]{6})$/.exec(String(e || ""));
  if (!n) return "ff888888";
  const t = n[1].slice(0, 2),
    i = n[1].slice(2, 4);
  return `ff${n[1].slice(4, 6)}${i}${t}`.toLowerCase();
}
function ga(e) {
  const n = ln(e),
    t = n.stations || [],
    i = n.tracks || [],
    s = n.routes || [],
    r = new Map(i.map((u) => [u.id, u])),
    l = Dt(e?.name || "Subway Builder Save"),
    a = [],
    c = [];
  for (const u of s) {
    const h = _a(u, r);
    if (h.length < 2) continue;
    const f = `route-${Dt(u.id)}`;
    a.push(
      `<Style id="${f}"><LineStyle><color>${cc(u.color)}</color><width>4</width></LineStyle></Style>`,
    );
    const d = h.map(([_, g]) => `${_},${g},0`).join(" ");
    c.push(
      `<Placemark><name>${Dt(u.fullName ?? u.name ?? u.bullet ?? u.id)}</name><styleUrl>#${f}</styleUrl><LineString><tessellate>1</tessellate><coordinates>${d}</coordinates></LineString></Placemark>`,
    );
  }
  const o = [];
  for (const u of t)
    vt(u?.coords) &&
      o.push(
        `<Placemark><name>${Dt(u.name ?? u.id)}</name><description>${Dt((u.routeIds || []).join(", "))}</description><Point><coordinates>${u.coords[0]},${u.coords[1]},0</coordinates></Point></Placemark>`,
      );
  return (
    `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${l}</name>
` +
    a.join(`
`) +
    `
<Folder><name>Routes</name>
` +
    c.join(`
`) +
    `
</Folder>
<Folder><name>Stations</name>
` +
    o.join(`
`) +
    `
</Folder></Document></kml>
`
  );
}
function fc(e) {
  let n = 4294967295;
  for (let t = 0; t < e.length; t++) {
    n ^= e[t];
    for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 3988292384 : n >>> 1;
  }
  return (n ^ 4294967295) >>> 0;
}
function dc(e, n) {
  const t = new TextEncoder().encode(e),
    i = fc(n),
    s = n.length,
    r = new Uint8Array(30 + t.length),
    l = new DataView(r.buffer);
  (l.setUint32(0, 67324752, !0),
    l.setUint16(4, 20, !0),
    l.setUint16(6, 0, !0),
    l.setUint16(8, 0, !0),
    l.setUint16(10, 0, !0),
    l.setUint16(12, 33, !0),
    l.setUint32(14, i, !0),
    l.setUint32(18, s, !0),
    l.setUint32(22, s, !0),
    l.setUint16(26, t.length, !0),
    l.setUint16(28, 0, !0),
    r.set(t, 30));
  const a = new Uint8Array(46 + t.length),
    c = new DataView(a.buffer);
  (c.setUint32(0, 33639248, !0),
    c.setUint16(4, 20, !0),
    c.setUint16(6, 20, !0),
    c.setUint16(8, 0, !0),
    c.setUint16(10, 0, !0),
    c.setUint16(12, 0, !0),
    c.setUint16(14, 33, !0),
    c.setUint32(16, i, !0),
    c.setUint32(20, s, !0),
    c.setUint32(24, s, !0),
    c.setUint16(28, t.length, !0),
    c.setUint16(30, 0, !0),
    c.setUint16(32, 0, !0),
    c.setUint16(34, 0, !0),
    c.setUint16(36, 0, !0),
    c.setUint32(38, 0, !0),
    c.setUint32(42, 0, !0),
    a.set(t, 46));
  const o = r.length + s,
    u = new Uint8Array(22),
    h = new DataView(u.buffer);
  (h.setUint32(0, 101010256, !0),
    h.setUint16(8, 1, !0),
    h.setUint16(10, 1, !0),
    h.setUint32(12, a.length, !0),
    h.setUint32(16, o, !0),
    h.setUint16(20, 0, !0));
  const f = new Uint8Array(o + a.length + u.length);
  let d = 0;
  return (
    f.set(r, d),
    (d += r.length),
    f.set(n, d),
    (d += n.length),
    f.set(a, d),
    (d += a.length),
    f.set(u, d),
    f
  );
}
function hc(e) {
  const n = new TextEncoder().encode(ga(e));
  return dc("doc.kml", n);
}
function gi(e) {
  const n = e == null ? "" : String(e);
  return /[",\r\n]/.test(n) ? `"${n.replace(/"/g, '""')}"` : n;
}
const ma = "\uFEFF";
function Ui(e, n) {
  return (
    ma +
    [e, ...n].map((t) => t.map(gi).join(",")).join(`\r
`) +
    `\r
`
  );
}
function pc(e) {
  const n = ln(e).stations || [];
  return Ui(
    ["id", "name", "lng", "lat", "routeIds", "stationType", "buildType"],
    n.map((t) => [
      t.id,
      t.name ?? "",
      vt(t?.coords) ? t.coords[0] : "",
      vt(t?.coords) ? t.coords[1] : "",
      (t.routeIds || []).join(" "),
      t.stationType ?? "",
      t.buildType ?? "",
    ]),
  );
}
function _c(e) {
  const n = ln(e),
    t = n.routes || [],
    i = n.stations || [];
  return Ui(
    ["id", "name", "bullet", "color", "active", "stations", "trackSegments"],
    t.map((s) => {
      const r = i.filter((a) => (a.routeIds || []).includes(s.id)).length,
        l = (s.stCombos || []).reduce((a, c) => a + (c?.path?.length || 0), 0);
      return [
        s.id,
        s.fullName ?? s.name ?? "",
        s.bullet ?? "",
        s.color ?? "",
        s.active ?? "",
        r,
        l,
      ];
    }),
  );
}
function gc(e) {
  const n = ln(e).tracks || [];
  return Ui(
    ["id", "trackType", "length", "startElevation", "endElevation", "points"],
    n.map((t) => [
      t.id,
      t.trackType ?? "",
      t.length ?? "",
      t.startElevation ?? "",
      t.endElevation ?? "",
      (t.coords || []).length,
    ]),
  );
}
function mc(e, n) {
  switch (n) {
    case "geojson":
      return JSON.stringify(uc(e), null, 2);
    case "kml":
      return ga(e);
    case "kmz":
      return hc(e);
    case "csv-stations":
      return pc(e);
    case "csv-routes":
      return _c(e);
    case "csv-tracks":
      return gc(e);
    case "csv-all":
      return bc(e);
    case "csv-edit":
      return ic(e);
    default:
      throw new Error(`Unknown export format: ${n}`);
  }
}
const ei = 32e3;
function bc(e) {
  const n = e?.data ?? {},
    t = e?._bundle?.mainSave ?? {},
    i = [],
    s = (o) => (typeof o == "string" ? o : (JSON.stringify(o) ?? "")),
    r = (o, u) => {
      let h;
      (Array.isArray(u)
        ? (h = u.map((f) => JSON.stringify(f) ?? "null"))
        : u !== null && typeof u == "object"
          ? (h = Object.entries(u).map(([f, d]) => `${f}: ${s(d)}`))
          : (h = [u == null ? "" : String(u)]),
        i.push({ name: o, items: h }));
    };
  r("save", {
    name: e?.name ?? "",
    cityCode: e?.cityCode ?? "",
    gameSessionId: e?.gameSessionId ?? "",
    version: e?.version ?? "",
    timestamp: e?.timestamp ?? "",
  });
  for (const [o, u] of Object.entries(n)) r(o, u);
  for (const [o, u] of Object.entries(t)) o !== "data" && r("mainSave." + o, u);
  const l = [];
  i.forEach((o, u) => {
    const h = o.items.reduce((d, _) => Math.max(d, _.length), 0),
      f = Math.max(1, Math.ceil(h / ei));
    for (let d = 0; d < f; d++)
      l.push({
        title: d === 0 ? o.name : `${o.name} (part ${d + 1})`,
        cat: u,
        part: d,
      });
  });
  const a = i.reduce((o, u) => Math.max(o, u.items.length), 0),
    c = [l.map((o) => gi(o.title)).join(",")];
  for (let o = 0; o < a; o++) {
    const u = l.map((h) => {
      const f = i[h.cat].items[o];
      return f === void 0 ? "" : gi(f.slice(h.part * ei, (h.part + 1) * ei));
    });
    c.push(u.join(","));
  }
  return (
    ma +
    c.join(`\r
`) +
    `\r
`
  );
}
const mi = 63710088e-1,
  dt = Math.PI / 180;
function vc(e, n) {
  const t = (n[1] - e[1]) * dt,
    i = (n[0] - e[0]) * dt,
    s =
      Math.sin(t / 2) ** 2 +
      Math.cos(e[1] * dt) * Math.cos(n[1] * dt) * Math.sin(i / 2) ** 2;
  return 2 * mi * Math.asin(Math.min(1, Math.sqrt(s)));
}
function ti(e) {
  let n = 0;
  for (let t = 1; t < e.length; t++) n += vc(e[t - 1], e[t]);
  return n;
}
const Xe = (e) => e[0].toFixed(6) + "," + e[1].toFixed(6),
  wn = (e, n) => Xe(e) === Xe(n);
function Ps(e, n) {
  if (e.length < 3 || !(n > 0)) return { coords: e, maxShift: 0 };
  const t = e[0][1] * dt,
    i = mi * dt * Math.cos(t),
    s = mi * dt,
    r = e.map((d) => [d[0] * i, d[1] * s]),
    l = (d, _, g) => {
      const m = g[0] - _[0],
        w = g[1] - _[1],
        y = m * m + w * w;
      let v = y > 0 ? ((d[0] - _[0]) * m + (d[1] - _[1]) * w) / y : 0;
      return (
        (v = Math.max(0, Math.min(1, v))),
        Math.hypot(d[0] - (_[0] + v * m), d[1] - (_[1] + v * w))
      );
    },
    a = new Uint8Array(r.length);
  a[0] = a[r.length - 1] = 1;
  const c = [[0, r.length - 1]];
  for (; c.length;) {
    const [d, _] = c.pop();
    let g = -1,
      m = -1;
    for (let w = d + 1; w < _; w++) {
      const y = l(r[w], r[d], r[_]);
      y > g && ((g = y), (m = w));
    }
    m >= 0 && g > n && ((a[m] = 1), c.push([d, m], [m, _]));
  }
  const o = [];
  for (let d = 0; d < r.length; d++) a[d] && o.push(e[d]);
  let u = 0,
    h = 0;
  const f = [];
  for (let d = 0; d < r.length; d++) a[d] && f.push(d);
  for (let d = 0; d < r.length; d++) {
    for (; h < f.length - 1 && f[h + 1] < d;) h++;
    a[d] || (u = Math.max(u, l(r[d], r[f[h]], r[f[h + 1]])));
  }
  return { coords: o, maxShift: u };
}
function wc(e) {
  return {
    ok: !1,
    tracksBefore: e.tracks?.length ?? 0,
    tracksAfter: e.tracks?.length ?? 0,
    groupsBefore: e.trackGroups?.length ?? 0,
    groupsAfter: e.trackGroups?.length ?? 0,
    pointsBefore: 0,
    pointsAfter: 0,
    tracksSimplified: 0,
    groupsCombined: 0,
    chains: 0,
    maxPointShift: 0,
    skipped: {},
    messages: [],
  };
}
function kc(e, n = {}) {
  const t = n.tolerance ?? 0.5,
    i = n.simplifyPoints ?? !0,
    s = n.combinePieces ?? !0,
    r = n.maxLength ?? 995,
    l = e.data,
    a = wc(l);
  if (!Array.isArray(l.tracks) || !Array.isArray(l.trackGroups))
    return ((a.error = "This save has no track data."), a);
  if (l.trackEditSession)
    return (
      (a.error =
        'This save is in the middle of a track edit (the "Track edit mode" popup). Resume service, undo the changes or clear the popup first.'),
      a
    );
  const c = (b) => {
      a.skipped[b] = (a.skipped[b] ?? 0) + 1;
    },
    o = l.tracks,
    u = l.trackGroups,
    h = new Map(o.map((b) => [b.id, b])),
    f = new Map();
  for (const b of u) for (const S of b.trackIds ?? []) f.set(S, b);
  a.pointsBefore = o.reduce((b, S) => b + (S.coords?.length ?? 0), 0);
  const d = (b) =>
      !!b &&
      b.type == null &&
      !String(b.id).includes("@@") &&
      b.buildType === "constructed" &&
      Array.isArray(b.coords) &&
      b.coords.length >= 2,
    _ = (b) =>
      b.type == null &&
      Array.isArray(b.trackIds) &&
      b.trackIds.length > 0 &&
      Array.isArray(b.centerLine) &&
      b.centerLine.length >= 2 &&
      Array.isArray(b.lanes) &&
      b.lanes.length === b.trackIds.length &&
      b.trackIds.every((S) => d(h.get(S))),
    g = new Set();
  for (const b of l.stations ?? [])
    for (const S of b.trackIds ?? []) g.add(String(S).split("@@")[0]);
  for (const b of l.stNodes ?? [])
    for (const S of b.trackIds ?? []) g.add(String(S).split("@@")[0]);
  const m = new Map();
  if (i) {
    for (const b of o) {
      if (!d(b) || g.has(b.id)) continue;
      const S = b.coords.length,
        { coords: L, maxShift: U } = Ps(b.coords, t);
      if (L.length === S) continue;
      const K = Number(b.length) || ti(b.coords),
        V = ti(L);
      ((b.coords = L),
        (b.length = V),
        (a.maxPointShift = Math.max(a.maxPointShift, U)),
        a.tracksSimplified++,
        m.set(b.id, { id: b.id, offset: 0, scale: K > 0 ? V / K : 1, len: V }));
    }
    for (const b of u) {
      if (!_(b)) continue;
      const { coords: S } = Ps(b.centerLine, t);
      b.centerLine = S;
    }
  }
  const w = (b, S) => {
      const L = b.trackIds.map((U, K) => ({ trackId: U, dir: b.lanes[K] }));
      return S
        ? {
            g: b,
            reversed: S,
            cl: [...b.centerLine].reverse(),
            lanes: L.reverse().map((U) => ({
              trackId: U.trackId,
              dir:
                U.dir === "forward"
                  ? "backward"
                  : U.dir === "backward"
                    ? "forward"
                    : U.dir,
            })),
          }
        : { g: b, reversed: S, cl: b.centerLine, lanes: L };
    },
    y = [];
  if (s) {
    const b = new Map();
    for (const Z of o)
      if (!(!Array.isArray(Z.coords) || Z.coords.length < 2))
        for (const O of [Z.coords[0], Z.coords[Z.coords.length - 1]])
          b.set(Xe(O), (b.get(Xe(O)) ?? 0) + 1);
    const S = new Map(),
      L = u.filter((Z) => _(Z) && !Z.trackIds.some((O) => g.has(O)));
    for (const Z of u)
      if (!(!Array.isArray(Z.centerLine) || Z.centerLine.length < 2))
        for (const O of [!0, !1]) {
          const X = Xe(
              O ? Z.centerLine[0] : Z.centerLine[Z.centerLine.length - 1],
            ),
            oe = S.get(X) ?? [];
          (oe.push({ g: Z, atStart: O }), S.set(X, oe));
        }
    const U = new Map();
    for (const Z of l.signals ?? [])
      for (const O of Z.signalTracks ?? [])
        if (O.areaCovered === "all") {
          const X = U.get(O.trackId) ?? new Set();
          (X.add(Z.id), U.set(O.trackId, X));
        }
    const K = (Z, O) => {
        const X = Z ?? new Set(),
          oe = O ?? new Set();
        if (X.size !== oe.size) return !1;
        for (const ne of X) if (!oe.has(ne)) return !1;
        return !0;
      },
      V = (Z) =>
        (Number(Z.endElevation) - Number(Z.startElevation)) /
        Math.max(Number(Z.length) || 1, 1e-9),
      D = (Z) =>
        [
          Z.trackType,
          Z.cantEnabled,
          Z.reversable,
          Z.interactable,
          Z.displayType,
        ]
          .map(String)
          .join("|"),
      W = (Z, O) => {
        if (Z.g.trackType !== O.g.trackType) return "different track type";
        if (
          Z.g.trackLanesType !== O.g.trackLanesType ||
          Z.lanes.length !== O.lanes.length
        )
          return "different lane layout";
        for (let X = 0; X < Z.lanes.length; X++) {
          const oe = h.get(Z.lanes[X].trackId),
            ne = h.get(O.lanes[X].trackId);
          if (Z.lanes[X].dir !== O.lanes[X].dir) return "different lane layout";
          if (D(oe) !== D(ne)) return "different track settings";
          if (!oe.curveGeometry || !ne.curveGeometry) return "no curve data";
          const le = oe.coords[oe.coords.length - 1],
            ee = oe.coords[0],
            pe = ne.coords[0],
            Je = ne.coords[ne.coords.length - 1];
          let Ve = le,
            je = 0,
            ie = 0;
          if (wn(le, pe))
            ((Ve = le), (je = oe.endElevation), (ie = ne.startElevation));
          else if (wn(Je, ee))
            ((Ve = ee), (je = oe.startElevation), (ie = ne.endElevation));
          else return "lanes do not line up";
          if ((b.get(Xe(Ve)) ?? 0) !== 2)
            return "junction or other track at the join";
          if (Math.abs(Number(je) - Number(ie)) > 0.001)
            return "height step at the join";
          if (Math.abs(V(oe) - V(ne)) > 1e-4)
            return "slope changes at the join";
          if (!K(U.get(oe.id), U.get(ne.id))) return "signal block boundary";
        }
        return null;
      },
      N = new Set(),
      J = new Set(L),
      se = (Z) => {
        const O = Z.cl[Z.cl.length - 1],
          X = S.get(Xe(O)) ?? [];
        if (X.length !== 2)
          return (
            X.length > 2 && c("junction or other track at the join"),
            null
          );
        const oe = X.find((ee) => ee.g !== Z.g);
        if (!oe || !J.has(oe.g) || N.has(oe.g)) return null;
        const ne = w(oe.g, !oe.atStart),
          le = W(Z, ne);
        return le ? (c(le), null) : ne;
      },
      z = (Z) => {
        const O = w(Z, !0),
          X = O.cl[O.cl.length - 1],
          oe = S.get(Xe(X)) ?? [];
        if (oe.length !== 2) return !1;
        const ne = oe.find((le) => le.g !== Z);
        return !ne || !J.has(ne.g) ? !1 : W(O, w(ne.g, !ne.atStart)) === null;
      },
      q = (Z, O) => Number(h.get(Z.lanes[O].trackId).length) || 0,
      re = (Z) => {
        const O = [Z];
        N.add(Z.g);
        const X = Z.lanes.map((oe, ne) => q(Z, ne));
        for (;;) {
          const oe = se(O[O.length - 1]);
          if (!oe) break;
          const ne = oe.lanes.map((le, ee) => q(oe, ee));
          if (X.some((le, ee) => le + ne[ee] > r)) {
            (c("combined length over the limit"),
              O.length > 1 && y.push([...O]),
              (O.length = 0),
              O.push(oe),
              N.add(oe.g),
              X.splice(0, X.length, ...ne));
            continue;
          }
          (O.push(oe), N.add(oe.g), X.forEach((le, ee) => (X[ee] += ne[ee])));
        }
        O.length > 1 && y.push(O);
      };
    for (const Z of L) !N.has(Z) && !z(Z) && re(w(Z, !1));
    for (const Z of L) N.has(Z) || re(w(Z, !1));
  }
  const v = new Set(),
    k = new Set(),
    R = (b, S) => {
      const L = b.map((W) => {
        const N = W.t.curveGeometry;
        return (
          N &&
          (Array.isArray(N.profile)
            ? N
            : {
                ...N,
                profile: [
                  { position: 0, curvature: N.startCurvature ?? 0 },
                  { position: 1, curvature: N.endCurvature ?? 0 },
                ],
              })
        );
      });
      if (L.some((W) => !W)) return;
      const U = L.map((W) => Number(W.length) || 0),
        K = U.reduce((W, N) => W + N, 0) || S,
        V = [];
      let D = 0;
      return (
        b.forEach((W, N) => {
          for (const J of L[N].profile) {
            const se = (D + Number(J.position) * U[N]) / K;
            (V.length && Math.abs(V[V.length - 1].position - se) < 1e-9) ||
              V.push({ position: se, curvature: J.curvature });
          }
          D += U[N];
        }),
        {
          ...L[0],
          startCurvature: L[0].startCurvature,
          endCurvature: L[L.length - 1].endCurvature,
          length: K,
          profile: V,
        }
      );
    };
  for (const b of y) {
    const S = b[0],
      L = S.g,
      U = S.lanes.length,
      K = [];
    for (let N = 0; N < U; N++) {
      const J = b.map((ne) => h.get(ne.lanes[N].trackId)),
        z = wn(J[0].coords[J[0].coords.length - 1], J[1].coords[0])
          ? J
          : [...J].reverse(),
        q = z[0],
        re = [...z[0].coords];
      for (const ne of z.slice(1)) re.push(...ne.coords.slice(1));
      let Z = 0;
      for (const ne of z) {
        const le = m.get(ne.id),
          ee = Number(ne.length) || 0;
        (m.set(ne.id, { id: q.id, offset: Z, scale: le?.scale ?? 1, len: ee }),
          (Z += ee),
          ne !== q && v.add(ne.id));
      }
      const O = R(
        z.map((ne) => ({ t: ne, flip: !1 })),
        Z,
      );
      ((q.coords = re),
        (q.length = ti(re)),
        (q.endElevation = z[z.length - 1].endElevation),
        O && (q.curveGeometry = O));
      const X = z.find((ne) => ne.curveType && ne.curveType !== "straight");
      X && (q.curveType = X.curveType);
      const oe = Z > 0 ? q.length / Z : 1;
      for (const ne of z) {
        const le = m.get(ne.id);
        ((le.offset *= oe), (le.len *= oe), (le.scale *= oe));
      }
      K.push(q.id);
    }
    const V = [...S.cl];
    for (const N of b.slice(1)) V.push(...N.cl.slice(1));
    const D = [];
    for (const N of b) {
      const J = Array.isArray(N.g.nodes) ? [...N.g.nodes] : [],
        se = N.reversed
          ? J.reverse().map((z) => ({
              ...z,
              bearing:
                typeof z.bearing == "number"
                  ? ((z.bearing + 360) % 360) - 180
                  : z.bearing,
            }))
          : J;
      for (const z of se)
        (D.length &&
          Array.isArray(z.coords) &&
          Array.isArray(D[D.length - 1].coords) &&
          wn(z.coords, D[D.length - 1].coords)) ||
          D.push(z);
    }
    const W = {
      ...L,
      trackIds: K,
      lanes: S.lanes.map((N) => N.dir),
      centerLine: (S.reversed, V),
      ...(Array.isArray(L.nodes) ? { nodes: D } : {}),
    };
    (S.reversed &&
      ((W.centerLine = [...V].reverse()),
      (W.trackIds = [...K].reverse()),
      (W.lanes = S.lanes
        .map((N) => N.dir)
        .reverse()
        .map((N) =>
          N === "forward" ? "backward" : N === "backward" ? "forward" : N,
        )),
      Array.isArray(L.nodes) && (W.nodes = [...D].reverse())),
      Object.assign(L, W));
    for (const N of b.slice(1)) k.add(N.g);
    ((a.groupsCombined += b.length - 1), a.chains++);
  }
  (v.size && (l.tracks = o.filter((b) => !v.has(b.id))),
    k.size && (l.trackGroups = u.filter((b) => !k.has(b))));
  const j = (b, S) =>
      b === "all"
        ? { start: S.offset, end: S.offset + S.len }
        : {
            start: S.offset + Number(b.start) * S.scale,
            end: S.offset + Number(b.end) * S.scale,
          },
    C = new Map(l.tracks.map((b) => [b.id, Number(b.length) || 0])),
    B = (b, S) => {
      const L = C.get(S) ?? 0;
      return b.start <= 0.01 && b.end >= L - 0.01
        ? "all"
        : { start: Math.max(0, b.start), end: Math.min(L, b.end) };
    },
    E = (b, S, L) => {
      const U = new Map();
      for (const V of b) {
        const D = U.get(V.id) ?? { r: [], extra: V.extra };
        (D.r.push(V.r), U.set(V.id, D));
      }
      const K = [];
      for (const [V, D] of U) {
        D.r.sort((N, J) => N.start - J.start);
        const W = [];
        for (const N of D.r) {
          const J = W[W.length - 1];
          J && N.start <= J.end + 0.01
            ? (J.end = Math.max(J.end, N.end))
            : W.push({ ...N });
        }
        for (const N of W) K.push({ ...D.extra, [L]: V, areaCovered: B(N, S) });
      }
      return K;
    },
    A = (b) => {
      if (!Array.isArray(b)) return b;
      const S = [];
      let L = 0;
      for (; L < b.length;) {
        const U = b[L],
          [K, V] = String(U.trackId).split("@@"),
          D = m.get(K);
        if (!D || V) {
          (S.push(U), L++);
          continue;
        }
        const W = [];
        for (; L < b.length;) {
          const se = b[L],
            z = String(se.trackId),
            q = m.get(z);
          if (
            !q ||
            q.id !== D.id ||
            z.includes("@@") ||
            !!se.reversed != !!U.reversed
          )
            break;
          (W.push({ e: se, pl: q }), L++);
        }
        const N = C.get(D.id) ?? 0,
          J = [];
        for (const { e: se, pl: z } of W)
          for (const q of se.signals ?? []) {
            const { signalId: re, areaCovered: Z, ...O } = q;
            J.push({ id: re, r: j(Z, z), extra: O });
          }
        S.push({
          ...U,
          trackId: D.id,
          length: N,
          signals: E(J, D.id, "signalId"),
        });
      }
      return S;
    };
  let P = 0,
    Y = 0;
  const F = (b) => {
    if (Array.isArray(b))
      for (const S of b) {
        P++;
        const L = C.get(String(S.trackId).split("@@")[0]);
        L !== void 0 &&
          !String(S.trackId).includes("@@") &&
          Math.abs(Number(S.length) - L) > 0.05 &&
          Y++;
      }
  };
  for (const b of l.routes ?? []) {
    for (const S of b.stCombos ?? []) S.path = A(S.path);
    for (const S of b.terminusPlatformAlternates ?? [])
      for (const L of S.platforms ?? [])
        (L.arrival && (L.arrival.path = A(L.arrival.path)),
          L.departure && (L.departure.path = A(L.departure.path)));
    for (const S of b.waypoints ?? []) {
      const [L, U] = String(S.trackId ?? "").split("@@"),
        K = m.get(L);
      K && !U && (S.trackId = K.id);
    }
    for (const S of b.stCombos ?? []) F(S.path);
  }
  for (const b of l.signals ?? []) {
    if (!Array.isArray(b.signalTracks)) continue;
    const S = [],
      L = new Map();
    for (const U of b.signalTracks) {
      const [K, V] = String(U.trackId).split("@@"),
        D = m.get(K);
      if (!D || V) {
        S.push(U);
        continue;
      }
      const { trackId: W, areaCovered: N, ...J } = U,
        se = L.get(D.id) ?? [];
      (se.push({ id: D.id, r: j(N, D), extra: J }), L.set(D.id, se));
    }
    for (const [U, K] of L) S.push(...E(K, U, "trackId"));
    b.signalTracks = S;
  }
  const I = (b) => {
    if (!b || !Array.isArray(b.tracks)) return;
    const S = [];
    for (const L of b.tracks) {
      const [U, K] = String(L.trackId).split("@@"),
        V = m.get(U);
      if (!V || K) {
        S.push(L);
        continue;
      }
      const D = V.offset + Number(L.headProgress) * V.scale,
        W = V.offset + Number(L.tailProgress) * V.scale,
        N = S[S.length - 1];
      N && N.trackId === V.id
        ? ((N.headProgress = Math.max(N.headProgress, D)),
          (N.tailProgress = Math.min(N.tailProgress, W)),
          (N.triggeredSignalIds = [
            ...new Set([
              ...(N.triggeredSignalIds ?? []),
              ...(L.triggeredSignalIds ?? []),
            ]),
          ]))
        : S.push({ ...L, trackId: V.id, headProgress: D, tailProgress: W });
    }
    b.tracks = S;
  };
  for (const b of l.trains ?? []) {
    for (const S of Object.values(b.windows ?? {})) I(S);
    if (b.stComboOverrides && typeof b.stComboOverrides == "object")
      for (const S of Object.values(b.stComboOverrides))
        S && Array.isArray(S.path) && (S.path = A(S.path));
  }
  return (
    (a.tracksAfter = l.tracks.length),
    (a.groupsAfter = l.trackGroups.length),
    (a.pointsAfter = l.tracks.reduce((b, S) => b + (S.coords?.length ?? 0), 0)),
    Y &&
      a.messages.push(
        `${Y} of ${P} route path steps don't match their track's length.`,
      ),
    (a.ok = !0),
    a
  );
}
function yc(e) {
  const n = e.data,
    t = [],
    i = new Map((n.tracks ?? []).map((c) => [c.id, Number(c.length) || 0])),
    s = (c) =>
      i.has(String(c)) || i.has(String(c).split("@@")[0]) || i.has(String(c)),
    r = (c, o) => {
      if (o === "all") return !0;
      const u = i.get(String(c));
      return (
        u === void 0 ||
        (o.start >= -0.05 && o.end <= u + 0.05 && o.start <= o.end + 1e-6)
      );
    };
  for (const c of n.trackGroups ?? [])
    for (const o of c.trackIds ?? [])
      s(o) || t.push(`group ${c.id} names missing track ${o}`);
  const l = new Map();
  for (const c of n.trackGroups ?? [])
    for (const o of c.trackIds ?? []) l.set(o, (l.get(o) ?? 0) + 1);
  for (const [c, o] of l) o > 1 && t.push(`track ${c} is in ${o} groups`);
  for (const c of n.tracks ?? [])
    l.has(c.id) || t.push(`track ${c.id} is in no group`);
  const a = (c, o) => {
    for (const u of o ?? []) {
      s(u.trackId) || t.push(`${c}: missing track ${u.trackId}`);
      for (const h of u.signals ?? [])
        r(u.trackId, h.areaCovered) ||
          t.push(`${c}: signal area outside track ${u.trackId}`);
    }
  };
  for (const c of n.routes ?? []) {
    (c.stCombos ?? []).forEach((o, u) =>
      a(`route ${c.bullet} step ${u}`, o.path),
    );
    for (const o of c.terminusPlatformAlternates ?? [])
      for (const u of o.platforms ?? [])
        (a(`route ${c.bullet} terminus`, u.arrival?.path),
          a(`route ${c.bullet} terminus`, u.departure?.path));
    for (const o of c.waypoints ?? [])
      o.trackId &&
        !s(o.trackId) &&
        t.push(`route ${c.bullet}: waypoint on missing track`);
  }
  for (const c of n.signals ?? [])
    for (const o of c.signalTracks ?? [])
      s(o.trackId)
        ? r(o.trackId, o.areaCovered) ||
          t.push(`signal ${c.id}: area outside track`)
        : t.push(`signal ${c.id}: missing track ${o.trackId}`);
  for (const c of n.trains ?? [])
    for (const o of Object.values(c.windows ?? {}))
      for (const u of o?.tracks ?? [])
        s(u.trackId) || t.push(`train ${c.id}: missing track ${u.trackId}`);
  return t;
}
function Sc(e) {
  const n = e.routes || [],
    t = e.trains || [],
    i = e.stations || [],
    s = new Map();
  for (const f of t) {
    const d = f.routeId || "no-route";
    s.set(d, (s.get(d) || 0) + 1);
  }
  const r = n.map((f) => {
      const d = f.stopIds || [],
        _ = d.filter((g) => i.some((m) => m.id === g)).length;
      return {
        id: f.id,
        name: f.fullName || f.name || "(unnamed)",
        color: f.color,
        stopCount: d.length,
        active: f.active,
        visible: f.visible,
        hasPath: !!f.stCombos?.some((g) => g.path && g.path.length > 0),
        pathLength:
          f.stCombos?.reduce((g, m) => g + (m.path?.length || 0), 0) || 0,
        runningDirection: f.runningDirection || "default",
        isVariant: f.isVariant || !1,
        parentRouteId: f.parentRouteId || null,
        trainCount: s.get(f.id) || 0,
        validStops: _,
      };
    }),
    l = [],
    a = new Set();
  for (const [f, d] of s) {
    a.add(f);
    const _ = n.find((m) => m.id === f);
    let g = "(unknown)";
    (f === "no-route"
      ? (g = "(no route)")
      : _
        ? (g = _.bullet
            ? `${_.bullet} ${_.fullName ?? ""}`.trim()
            : _.fullName || _.name || _.color || f.slice(0, 8))
        : (g = `Route ${f.slice(0, 6)}...`),
      l.push({ routeId: f, routeName: g, count: d }));
  }
  l.sort((f, d) => d.count - f.count);
  const c = n
      .filter((f) => !f.stCombos?.some((d) => d.path && d.path.length > 0))
      .map(
        (f) =>
          f.fullName || f.name || f.bullet || f.id?.slice(0, 8) || "unknown",
      ),
    o = n
      .filter((f) => f.active === !1)
      .map(
        (f) =>
          f.fullName || f.name || f.bullet || f.id?.slice(0, 8) || "unknown",
      ),
    u = n
      .filter((f) => f.visible === !1)
      .map(
        (f) =>
          f.fullName || f.name || f.bullet || f.id?.slice(0, 8) || "unknown",
      ),
    h = n
      .filter(
        (f) => (f.stNodes?.length ?? 0) === 0 && (f.stopIds?.length ?? 0) === 0,
      )
      .map(
        (f) =>
          f.fullName || f.name || f.bullet || f.id?.slice(0, 8) || "unknown",
      );
  return {
    totalRoutes: n.length,
    totalTrains: t.length,
    routes: r,
    trainsByRoute: l,
    issues: {
      routesWithNoPath: c,
      inactiveRoutes: o,
      hiddenRoutes: u,
      emptyRoutes: h,
    },
  };
}
function $c(e) {
  const n = e.routes || [],
    t = e.tracks || [],
    i = e.stations || [],
    s = e.trackGroups || [],
    r = new Set();
  for (const m of n)
    for (const w of m.stCombos || [])
      for (const y of w.path || []) r.add(y.trackId);
  const l = t.filter((m) => !r.has(m.id)),
    a = {};
  for (const m of l) {
    const w = m.buildType || "unknown";
    a[w] = (a[w] || 0) + 1;
  }
  const c = {};
  for (const m of l) {
    const w = m.displayType || "unknown";
    c[w] = (c[w] || 0) + 1;
  }
  const o = new Set();
  for (const m of i) m.routeIds && m.routeIds.length > 0 && o.add(m.id);
  const u = i.filter((m) => !o.has(m.id));
  let h = 0,
    f = 0;
  for (const m of u)
    (m.stNodeIds && m.stNodeIds.length > 0 && h++,
      m.trackIds && m.trackIds.length > 0 && f++);
  const d = u
    .slice(0, 10)
    .map((m) => ({
      name: m.name || "(unnamed)",
      stNodeCount: m.stNodeIds?.length || 0,
    }));
  let _ = 0,
    g = 0;
  for (const m of s) {
    const w = m.trackIds || [],
      y = w.filter((v) => !r.has(v)).length;
    y > 0 && (_++, y === w.length && g++);
  }
  return {
    orphanedTrackCount: l.length,
    orphanedTrackStats: { byBuildType: a, byDisplayType: c },
    orphanedStationCount: u.length,
    orphanedStationsWithStNodes: h,
    orphanedStationsWithTracks: f,
    sampleOrphanedStations: d,
    trackGroupStats: {
      totalGroups: s.length,
      groupsWithOrphans: _,
      fullyOrphanedGroups: g,
    },
  };
}
function Ec(e) {
  const n = e.routes || [],
    t = e.tracks || [],
    i = e.stations || [],
    s = new Set();
  for (const m of n)
    for (const w of m.stCombos || [])
      for (const y of w.path || []) s.add(y.trackId);
  const r = new Set();
  for (const m of i) m.routeIds && m.routeIds.length > 0 && r.add(m.id);
  const l = new Set();
  for (const m of n)
    for (const w of m.stNodes || [])
      typeof w == "object" && w.id && l.add(w.id);
  const a = { minLng: 1 / 0, maxLng: -1 / 0, minLat: 1 / 0, maxLat: -1 / 0 },
    c = { minLng: 1 / 0, maxLng: -1 / 0, minLat: 1 / 0, maxLat: -1 / 0 },
    o = new Map(t.map((m) => [m.id, m]));
  for (const m of t)
    for (const w of m.coords || [])
      ((a.minLng = Math.min(a.minLng, w[0])),
        (a.maxLng = Math.max(a.maxLng, w[0])),
        (a.minLat = Math.min(a.minLat, w[1])),
        (a.maxLat = Math.max(a.maxLat, w[1])));
  for (const m of n)
    for (const w of m.stCombos || [])
      for (const y of w.path || []) {
        const v = o.get(y.trackId);
        if (v)
          for (const k of v.coords || [])
            ((c.minLng = Math.min(c.minLng, k[0])),
              (c.maxLng = Math.max(c.maxLng, k[0])),
              (c.minLat = Math.min(c.minLat, k[1])),
              (c.maxLat = Math.max(c.maxLat, k[1])));
      }
  const u = a.maxLng - a.minLng,
    h = a.maxLat - a.minLat,
    f = c.maxLng - c.minLng,
    d = c.maxLat - c.minLat,
    _ = u > 0 ? Math.round((f / u) * 100) : 0,
    g = h > 0 ? Math.round((d / h) * 100) : 0;
  return {
    totalTracks: t.length,
    totalStations: i.length,
    totalRoutes: n.length,
    tracksInRoutes: s.size,
    tracksNotInRoutes: t.length - s.size,
    trackCoveragePercent:
      t.length > 0 ? Math.round((s.size / t.length) * 100) : 0,
    stationsWithRoutes: r.size,
    stationsWithoutRoutes: i.length - r.size,
    stationCoveragePercent:
      i.length > 0 ? Math.round((r.size / i.length) * 100) : 0,
    stNodesInRoutes: l.size,
    globalStNodes: e.stNodes?.length || 0,
    geographic: {
      allTrackBounds: a,
      routeBounds: c,
      lngCoveragePercent: _,
      latCoveragePercent: g,
    },
  };
}
function Tc(e) {
  const n = e.routes || [],
    t = e.stNodes || [],
    i = e.tracks || [],
    s = new Set(t.map((c) => c.id)),
    r = new Set(i.map((c) => c.id)),
    l = n.map((c) => {
      const o = c.stNodes || [],
        u = c.stCombos || [];
      let h = 0,
        f = 0;
      for (const w of o)
        typeof w == "object" && w.id && (s.has(w.id) && h++, w.center && f++);
      let d = 0,
        _ = 0,
        g = 0;
      for (const w of u)
        w.path &&
          w.path.length > 0 &&
          (d++,
          (_ += w.path.length),
          w.path.every((v) => {
            const k = typeof v == "object" ? v.trackId : v;
            return r.has(k);
          }) && g++);
      const m = h === o.length && d === u.length && g === u.length;
      return {
        id: c.id,
        name: c.name || "(unnamed)",
        bullet: c.bullet || "",
        variantName: c.variantName || "",
        stNodeCount: o.length,
        validStNodeCount: h,
        stNodesWithCoords: f,
        stComboCount: u.length,
        stCombosWithPath: d,
        totalPathLength: _,
        stCombosWithValidTracks: g,
        isComplete: m,
      };
    }),
    a = l.filter((c) => c.isComplete).length;
  return {
    routes: l,
    completeCount: a,
    incompleteCount: l.length - a,
    totalRoutes: l.length,
  };
}
function xn(e) {
  return e >= 1e9
    ? "$" + (e / 1e9).toFixed(1) + "B"
    : e >= 1e6
      ? "$" + (e / 1e6).toFixed(1) + "M"
      : e >= 1e3
        ? "$" + (e / 1e3).toFixed(1) + "K"
        : "$" + e.toLocaleString();
}
function Hs(e) {
  const n = Math.floor(e / 3600),
    t = Math.floor((e % 3600) / 60),
    i = Math.floor(e % 60),
    s = [];
  return (
    n > 0 && s.push(`${n}h`),
    t > 0 && s.push(`${t}m`),
    (i > 0 || s.length === 0) && s.push(`${i}s`),
    s.join(" ")
  );
}
const Et = [];
function Ic(e, n) {
  return { subscribe: ze(e, n).subscribe };
}
function ze(e, n = be) {
  let t;
  const i = new Set();
  function s(a) {
    if (Le(e, a) && ((e = a), t)) {
      const c = !Et.length;
      for (const o of i) (o[1](), Et.push(o, e));
      if (c) {
        for (let o = 0; o < Et.length; o += 2) Et[o][0](Et[o + 1]);
        Et.length = 0;
      }
    }
  }
  function r(a) {
    s(a(e));
  }
  function l(a, c = be) {
    const o = [a, c];
    return (
      i.add(o),
      i.size === 1 && (t = n(s, r) || be),
      a(e),
      () => {
        (i.delete(o), i.size === 0 && t && (t(), (t = null)));
      }
    );
  }
  return { set: s, update: r, subscribe: l };
}
function Ac(e, n, t) {
  const i = !Array.isArray(e),
    s = i ? [e] : e;
  if (!s.every(Boolean))
    throw new Error("derived() expects stores as input, got a falsy value");
  const r = n.length < 2;
  return Ic(t, (l, a) => {
    let c = !1;
    const o = [];
    let u = 0,
      h = be;
    const f = () => {
        if (u) return;
        h();
        const _ = n(i ? o[0] : o, l, a);
        r ? l(_) : (h = ki(_) ? _ : be);
      },
      d = s.map((_, g) =>
        yi(
          _,
          (m) => {
            ((o[g] = m), (u &= ~(1 << g)), c && f());
          },
          () => {
            u |= 1 << g;
          },
        ),
      );
    return (
      (c = !0),
      f(),
      function () {
        (We(d), h(), (c = !1));
      }
    );
  });
}
const On = ze(null),
  un = ze(null),
  Mn = ze(null),
  we = ze(null),
  Un = ze(0),
  Mt = ze(0),
  Fn = ze(0),
  Rc = Ac([Mt, Fn], ([e, n]) => e !== n);
function Be(e) {
  let n = null;
  return (
    we.update((t) => (t && ((n = e(t)), kt(t)), t)),
    Mt.update((t) => t + 1),
    n
  );
}
function Fi(e) {
  return e.split(/[\\/]/).pop() || e;
}
function Di() {
  const e = Ae(we);
  return (Ae(un) || e?.name || "save").replace(/\.(metro|json)$/i, "");
}
function Zs(e, n, t) {
  (we.set(e),
    On.set(n),
    un.set(Fi(n)),
    Mn.set(t),
    Mt.set(0),
    Fn.set(0),
    Un.update((i) => i + 1));
}
function Cc(e) {
  Be((n) => {
    n.data.money = e;
  });
}
function xc(e) {
  Be((n) => fa(n, e));
}
function Lc(e) {
  Be((n) => {
    n.data.ownedTrainCount = e;
  });
}
function zc(e) {
  Be((n) => {
    ((n.name = e), n._bundle?.mainSave && (n._bundle.mainSave.name = e));
  });
}
function Nc() {
  Fn.set(Ae(Mt));
}
function Oc() {
  const e = Ae(we);
  if (!e) return null;
  const n = { data: structuredClone(e.data) },
    t = kc(n, { tolerance: 0.5 });
  if (!t.ok) return { ...t, problems: [] };
  const i = yc(n);
  return i.length
    ? {
        ...t,
        ok: !1,
        error: "The result failed its own check; nothing was changed.",
        problems: i,
      }
    : (Be((s) => {
        s.data = n.data;
      }),
      { ...t, problems: i });
}
function Mc(e) {
  return Be((n) => Wu(n, e));
}
async function Uc() {
  const e = Ae(we);
  if (!e) return null;
  const n = e.data.routes?.length ?? 0;
  if (!n) throw new Error("This save has no routes to remove");
  const t = await Ti({
    defaultPath: `${Di()}.routes.json`,
    filters: [{ name: "Route sidecar", extensions: ["json"] }],
  });
  if (!t) return null;
  const i = Be((s) => Xu(s));
  if (!i) return null;
  try {
    await Ai(t, new TextEncoder().encode(JSON.stringify(i)));
  } catch (s) {
    throw (
      Be((r) => {
        Mi(r, i, { force: !0 });
      }),
      s
    );
  }
  return { routes: n, path: t };
}
const Lt = ze(null);
async function Fc() {
  const e = Ae(we);
  if (!e) return null;
  const n = await Ei({
    multiple: !1,
    filters: [{ name: "Route sidecar", extensions: ["json"] }],
  });
  if (!n) return null;
  const t = Array.isArray(n) ? n[0] : n,
    i = JSON.parse(new TextDecoder().decode(await Ii(t)));
  if (!Array.isArray(i?.routes))
    throw new Error("That file is not a route sidecar");
  const s = Mi(e, i, { force: !1 });
  return (
    s.applied
      ? (Mt.update((r) => r + 1), we.update((r) => r), Lt.set(null))
      : Lt.set(i),
    s
  );
}
function Dc() {
  const e = Ae(Lt);
  if (!e) return null;
  const n = Be((t) => Mi(t, e, { force: !0 }));
  return (Lt.set(null), n);
}
const ht = ze(null);
async function jc() {
  const e = Ae(we);
  if (!e) return null;
  const n = await Ei({
    multiple: !1,
    filters: [{ name: "CSV", extensions: ["csv", "txt"] }],
  });
  if (!n) return null;
  const t = Array.isArray(n) ? n[0] : n,
    i = new TextDecoder("utf-8").decode(await Ii(t)),
    s = lc(e, i);
  return (ht.set({ file: Fi(t), result: s }), s);
}
function Pc() {
  const e = Ae(ht);
  if (!e) return 0;
  const n = Be(() => e.result.apply()) ?? 0;
  return (ht.set(null), n);
}
function Hc() {
  const e = Ae(we);
  return e ? Qu(e) : null;
}
const Gs = {
  geojson: "geojson",
  kml: "kml",
  kmz: "kmz",
  "csv-stations": "stations.csv",
  "csv-routes": "routes.csv",
  "csv-tracks": "tracks.csv",
  "csv-all": "all-data.csv",
  "csv-edit": "editable.csv",
};
async function Zc(e) {
  const n = Ae(we);
  if (!n) return !1;
  const t = await Ti({
    defaultPath: `${Di()}.${Gs[e]}`,
    filters: [{ name: e.toUpperCase(), extensions: [Gs[e].split(".").pop()] }],
  });
  if (!t) return !1;
  const i = mc(n, e),
    s = typeof i == "string" ? new TextEncoder().encode(i) : i;
  return (await Ai(t, s), !0);
}
function Gc() {
  (we.set(null),
    On.set(null),
    un.set(null),
    Mn.set(null),
    Lt.set(null),
    ht.set(null),
    Mt.set(0),
    Fn.set(0));
}
let cn = null;
we.subscribe((e) => (cn = e));
function Bc() {
  return cn?.data.money ?? 0;
}
function Vc() {
  return cn?.data.elapsedSeconds ?? 0;
}
function qc() {
  return cn?.data.ownedTrainCount ?? 0;
}
function Kc() {
  return cn?.name ?? "";
}
const bi = ze(!1);
function Yc(e) {
  return (
    !!e &&
    (e.startsWith("/") || /^[A-Za-z]:[\\/]/.test(e) || e.startsWith("\\\\"))
  );
}
async function Wc(e, n) {
  const i =
    (/\.json$/i.test(e) ? "json" : "metro") === "metro"
      ? new Uint8Array(Ku(n))
      : new TextEncoder().encode(Yu(n));
  await Ai(e, i);
}
async function Jc() {
  const e = Ae(On);
  return Yc(e) ? va(e, !0) : ba();
}
async function ba() {
  const e = Ae(we),
    n = Ae(Mn);
  if (!e) return !1;
  const t = await Ti({
    defaultPath: `${Di()}.${n || "metro"}`,
    filters: [
      { name: "Metro Save", extensions: ["metro"] },
      { name: "JSON Save", extensions: ["json"] },
    ],
  });
  return t ? va(t, !1) : !1;
}
async function va(e, n) {
  const t = Ae(we);
  if (!t) return !1;
  bi.set(!0);
  try {
    if (n)
      try {
        await Ir(e, e + ".backup");
      } catch {}
    return (await Wc(e, t), On.set(e), un.set(Fi(e)), Nc(), !0);
  } catch (i) {
    throw (console.error("Failed to save:", i), i);
  } finally {
    bi.set(!1);
  }
}
const wa = ze("dropzone"),
  vi = ze({ message: null, type: "info" });
let ni = null;
function me(e, n = "info", t = 3e3) {
  (ni && clearTimeout(ni),
    vi.set({ message: e, type: n }),
    (ni = setTimeout(() => {
      vi.set({ message: null, type: "info" });
    }, t)));
}
function wi(e) {
  wa.set(e);
}
function Xc(e) {
  let n, t, i, s;
  const r = e[5].default,
    l = Sa(r, e, e[4], null);
  return {
    c() {
      ((n = T("button")),
        l && l.c(),
        $(n, "class", "neon-button svelte-14ppanm"),
        et(n, "--btn-color", e[3][e[0]]),
        (n.disabled = e[1]),
        $e(n, "disabled", e[1]),
        $e(n, "small", e[2]));
    },
    m(a, c) {
      (G(a, n, c),
        l && l.m(n, null),
        (t = !0),
        i || ((s = Me(n, "click", e[6])), (i = !0)));
    },
    p(a, [c]) {
      (l &&
        l.p &&
        (!t || c & 16) &&
        Ea(l, r, a, a[4], t ? $a(r, a[4], c, null) : Ta(a[4]), null),
        (!t || c & 1) && et(n, "--btn-color", a[3][a[0]]),
        (!t || c & 2) && (n.disabled = a[1]),
        (!t || c & 2) && $e(n, "disabled", a[1]),
        (!t || c & 4) && $e(n, "small", a[2]));
    },
    i(a) {
      t || (te(l, a), (t = !0));
    },
    o(a) {
      (ae(l, a), (t = !1));
    },
    d(a) {
      (a && H(n), l && l.d(a), (i = !1), s());
    },
  };
}
function Qc(e, n, t) {
  let { $$slots: i = {}, $$scope: s } = n,
    { color: r = "cyan" } = n,
    { disabled: l = !1 } = n,
    { small: a = !1 } = n;
  const c = {
    cyan: "var(--neon-cyan)",
    magenta: "var(--neon-magenta)",
    green: "var(--neon-green)",
    orange: "var(--neon-orange)",
    red: "var(--neon-red)",
  };
  function o(u) {
    Ra.call(this, e, u);
  }
  return (
    (e.$$set = (u) => {
      ("color" in u && t(0, (r = u.color)),
        "disabled" in u && t(1, (l = u.disabled)),
        "small" in u && t(2, (a = u.small)),
        "$$scope" in u && t(4, (s = u.$$scope)));
    }),
    [r, l, a, c, s, i, o]
  );
}
class Ee extends De {
  constructor(n) {
    (super(), Fe(this, n, Qc, Xc, Le, { color: 0, disabled: 1, small: 2 }));
  }
}
function ef(e) {
  let n, t, i, s, r, l, a, c, o, u;
  return (
    (o = new Ee({
      props: { color: "cyan", $$slots: { default: [nf] }, $$scope: { ctx: e } },
    })),
    o.$on("click", e[9]),
    {
      c() {
        ((n = T("div")),
          (n.innerHTML =
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svelte-vtqgve"><path d="M12 3v12m0 0l-4-4m4 4l4-4"></path><path d="M3 15v4a2 2 0 002 2h14a2 2 0 002-2v-4"></path></svg>'),
          (t = M()),
          (i = T("h2")),
          (i.textContent = "DROP SAVEFILE HERE"),
          (s = M()),
          (r = T("p")),
          (r.textContent = ".metro or .json format"),
          (l = M()),
          (a = T("div")),
          (a.textContent = "--- OR ---"),
          (c = M()),
          he(o.$$.fragment),
          $(n, "class", "icon svelte-vtqgve"),
          $(i, "class", "title svelte-vtqgve"),
          $(r, "class", "subtitle svelte-vtqgve"),
          $(a, "class", "divider svelte-vtqgve"));
      },
      m(h, f) {
        (G(h, n, f),
          G(h, t, f),
          G(h, i, f),
          G(h, s, f),
          G(h, r, f),
          G(h, l, f),
          G(h, a, f),
          G(h, c, f),
          fe(o, h, f),
          (u = !0));
      },
      p(h, f) {
        const d = {};
        (f & 131072 && (d.$$scope = { dirty: f, ctx: h }), o.$set(d));
      },
      i(h) {
        u || (te(o.$$.fragment, h), (u = !0));
      },
      o(h) {
        (ae(o.$$.fragment, h), (u = !1));
      },
      d(h) {
        (h && (H(n), H(t), H(i), H(s), H(r), H(l), H(a), H(c)), de(o, h));
      },
    }
  );
}
function tf(e) {
  let n,
    t,
    i,
    s,
    r,
    l,
    a,
    c = e[5][e[3]] + "",
    o,
    u,
    h,
    f,
    d;
  return {
    c() {
      ((n = T("div")),
        (t = T("div")),
        (t.innerHTML =
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="svelte-vtqgve"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"></path><path d="M14 2v6h6"></path><path d="M12 18v-6"></path><path d="M9 15h6"></path></svg>'),
        (i = M()),
        (s = T("div")),
        (r = x(e[4])),
        (l = M()),
        (a = T("div")),
        (o = x(c)),
        (u = M()),
        (h = T("div")),
        (h.innerHTML = '<div class="progress-fill svelte-vtqgve"></div>'),
        (f = M()),
        (d = T("div")),
        (d.textContent = `${Array.from({ length: 32 }, e[10]).join(" ")}`),
        $(t, "class", "file-icon shake svelte-vtqgve"),
        $(s, "class", "glitch-text svelte-vtqgve"),
        $(a, "class", "loading-text glow svelte-vtqgve"),
        $(h, "class", "progress-bar svelte-vtqgve"),
        $(d, "class", "hex-stream svelte-vtqgve"),
        $(n, "class", "loading-container svelte-vtqgve"));
    },
    m(_, g) {
      (G(_, n, g),
        p(n, t),
        p(n, i),
        p(n, s),
        p(s, r),
        p(n, l),
        p(n, a),
        p(a, o),
        p(n, u),
        p(n, h),
        p(n, f),
        p(n, d));
    },
    p(_, g) {
      (g & 16 && Q(r, _[4]), g & 8 && c !== (c = _[5][_[3]] + "") && Q(o, c));
    },
    i: be,
    o: be,
    d(_) {
      _ && H(n);
    },
  };
}
function nf(e) {
  let n;
  return {
    c() {
      n = x("BROWSE FILES");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function sf(e) {
  let n, t, i, s, r, l, a, c, o, u, h, f, d, _, g;
  const m = [tf, ef],
    w = [];
  function y(v, k) {
    return v[1] ? 0 : 1;
  }
  return (
    (i = y(e)),
    (s = w[i] = m[i](e)),
    {
      c() {
        ((n = T("div")),
          (t = T("div")),
          s.c(),
          (r = M()),
          (l = T("div")),
          (a = M()),
          (c = T("div")),
          (o = M()),
          (u = T("div")),
          (h = M()),
          (f = T("div")),
          $(t, "class", "dropzone-content svelte-vtqgve"),
          $(l, "class", "corner tl svelte-vtqgve"),
          $(c, "class", "corner tr svelte-vtqgve"),
          $(u, "class", "corner bl svelte-vtqgve"),
          $(f, "class", "corner br svelte-vtqgve"),
          $(n, "class", "dropzone svelte-vtqgve"),
          $e(n, "dragging", e[0]),
          $e(n, "loading", e[1]));
      },
      m(v, k) {
        (G(v, n, k),
          p(n, t),
          w[i].m(t, null),
          p(n, r),
          p(n, l),
          p(n, a),
          p(n, c),
          p(n, o),
          p(n, u),
          p(n, h),
          p(n, f),
          e[11](n),
          (d = !0),
          _ ||
            ((g = [
              Me(n, "dragenter", e[6]),
              Me(n, "dragover", rf),
              Me(n, "dragleave", e[7]),
              Me(n, "drop", e[8]),
            ]),
            (_ = !0)));
      },
      p(v, [k]) {
        let R = i;
        ((i = y(v)),
          i === R
            ? w[i].p(v, k)
            : (pt(),
              ae(w[R], 1, 1, () => {
                w[R] = null;
              }),
              _t(),
              (s = w[i]),
              s ? s.p(v, k) : ((s = w[i] = m[i](v)), s.c()),
              te(s, 1),
              s.m(t, null)),
          (!d || k & 1) && $e(n, "dragging", v[0]),
          (!d || k & 2) && $e(n, "loading", v[1]));
      },
      i(v) {
        d || (te(s), (d = !0));
      },
      o(v) {
        (ae(s), (d = !1));
      },
      d(v) {
        (v && H(n), w[i].d(), e[11](null), (_ = !1), We(g));
      },
    }
  );
}
const Bs = "!@#$%^&*()_+-=[]{}|;:,.<>?░▒▓█▀▄";
function rf(e) {
  e.preventDefault();
}
function af(e, n, t) {
  let i = !1,
    s = !1,
    r,
    l = 0,
    a = null,
    c = "";
  const o = [
    "READING BINARY...",
    "DECOMPRESSING DATA...",
    "PARSING ROUTES...",
    "ANALYZING TRAINS...",
    "MAPPING STATIONS...",
    "DECRYPTING SAVE...",
    "BYPASSING CRC...",
    "INJECTING CODE...",
  ];
  function u() {
    (t(3, (l = 0)),
      (a = setInterval(() => {
        (t(3, (l = (l + 1) % o.length)),
          t(
            4,
            (c = Array.from(
              { length: 20 },
              () => Bs[Math.floor(Math.random() * Bs.length)],
            ).join("")),
          ));
      }, 200)));
  }
  function h() {
    a && (clearInterval(a), (a = null));
  }
  $i(() => h());
  function f(k) {
    (k.preventDefault(), t(0, (i = !0)));
  }
  function d(k) {
    (k.preventDefault(),
      (k.relatedTarget === null || !r.contains(k.relatedTarget)) &&
        t(0, (i = !1)));
  }
  async function _(k) {
    (k.preventDefault(), t(0, (i = !1)));
    const R = k.dataTransfer?.files;
    if (!R || R.length === 0) return;
    const j = R[0];
    (console.log("File dropped:", j.name), await g(j));
  }
  async function g(k) {
    (t(1, (s = !0)), u());
    try {
      const R = await k.arrayBuffer();
      await new Promise((B) => setTimeout(B, 1200));
      let j, C;
      if (Ds(R)) ((j = Us(R)), (C = "metro"));
      else {
        const B = new TextDecoder().decode(R);
        ((j = Fs(B)), (C = "json"));
      }
      (Zs(j, k.name, C),
        wi("editor"),
        me("Save file loaded successfully!", "success"));
    } catch (R) {
      (console.error("Failed to load file:", R),
        me(`Failed to load file: ${R}`, "error"));
    } finally {
      (h(), t(1, (s = !1)));
    }
  }
  async function m(k) {
    (t(1, (s = !0)), u());
    try {
      const R = k + ".bak";
      try {
        (await Ir(k, R), me("Original backed up to .bak", "info"));
      } catch {}
      const j = await Ii(k);
      await new Promise((A) => setTimeout(A, 1200));
      const C = j.buffer.slice(j.byteOffset, j.byteOffset + j.byteLength);
      let B, E;
      if (Ds(C)) ((B = Us(C)), (E = "metro"));
      else {
        const A = new TextDecoder().decode(j);
        ((B = Fs(A)), (E = "json"));
      }
      (Zs(B, k, E),
        wi("editor"),
        me("Save file loaded successfully!", "success"));
    } catch (R) {
      (console.error("Failed to load file:", R),
        me(`Failed to load file: ${R}`, "error"));
    } finally {
      (h(), t(1, (s = !1)));
    }
  }
  async function w() {
    const k = await Ei({
      multiple: !1,
      filters: [{ name: "Save Files", extensions: ["metro", "json"] }],
    });
    k && (await m(k));
  }
  const y = () =>
    Math.floor(Math.random() * 256)
      .toString(16)
      .padStart(2, "0");
  function v(k) {
    ot[k ? "unshift" : "push"](() => {
      ((r = k), t(2, r));
    });
  }
  return [i, s, r, l, c, o, f, d, _, w, y, v];
}
class of extends De {
  constructor(n) {
    (super(), Fe(this, n, af, sf, Le, {}));
  }
}
function lf(e) {
  let n, t, i;
  return {
    c() {
      ((n = T("input")),
        $(n, "class", "neon-input svelte-tngyax"),
        $(n, "type", "text"),
        $(n, "placeholder", e[2]));
    },
    m(s, r) {
      (G(s, n, r), Tn(n, e[0]), t || ((i = Me(n, "input", e[4])), (t = !0)));
    },
    p(s, r) {
      (r & 4 && $(n, "placeholder", s[2]),
        r & 1 && n.value !== s[0] && Tn(n, s[0]));
    },
    d(s) {
      (s && H(n), (t = !1), i());
    },
  };
}
function uf(e) {
  let n, t, i;
  return {
    c() {
      ((n = T("input")),
        $(n, "class", "neon-input svelte-tngyax"),
        $(n, "type", "number"),
        $(n, "placeholder", e[2]));
    },
    m(s, r) {
      (G(s, n, r), Tn(n, e[0]), t || ((i = Me(n, "input", e[3])), (t = !0)));
    },
    p(s, r) {
      (r & 4 && $(n, "placeholder", s[2]),
        r & 1 && Er(n.value) !== s[0] && Tn(n, s[0]));
    },
    d(s) {
      (s && H(n), (t = !1), i());
    },
  };
}
function cf(e) {
  let n;
  function t(r, l) {
    return r[1] === "number" ? uf : lf;
  }
  let i = t(e),
    s = i(e);
  return {
    c() {
      (s.c(), (n = Si()));
    },
    m(r, l) {
      (s.m(r, l), G(r, n, l));
    },
    p(r, [l]) {
      i === (i = t(r)) && s
        ? s.p(r, l)
        : (s.d(1), (s = i(r)), s && (s.c(), s.m(n.parentNode, n)));
    },
    i: be,
    o: be,
    d(r) {
      (r && H(n), s.d(r));
    },
  };
}
function ff(e, n, t) {
  let { value: i = "" } = n,
    { type: s = "text" } = n,
    { placeholder: r = "" } = n;
  function l() {
    ((i = Er(this.value)), t(0, i));
  }
  function a() {
    ((i = this.value), t(0, i));
  }
  return (
    (e.$$set = (c) => {
      ("value" in c && t(0, (i = c.value)),
        "type" in c && t(1, (s = c.type)),
        "placeholder" in c && t(2, (r = c.placeholder)));
    }),
    [i, s, r, l, a]
  );
}
class kn extends De {
  constructor(n) {
    (super(), Fe(this, n, ff, cf, Le, { value: 0, type: 1, placeholder: 2 }));
  }
}
function df(e) {
  let n;
  return {
    c() {
      n = x("SET");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function hf(e) {
  let n;
  return {
    c() {
      n = x("SET");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function pf(e) {
  let n;
  return {
    c() {
      n = x("SET");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function _f(e) {
  let n;
  return {
    c() {
      n = x("SET");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function gf(e) {
  let n,
    t,
    i,
    s,
    r,
    l,
    a,
    c,
    o,
    u,
    h,
    f,
    d,
    _,
    g,
    m,
    w,
    y,
    v,
    k,
    R,
    j,
    C = xn(parseInt(e[1]) || 0) + "",
    B,
    E,
    A,
    P,
    Y,
    F,
    I,
    b,
    S,
    L,
    U,
    K,
    V = Hs(parseInt(e[2]) || 0) + "",
    D,
    W,
    N,
    J,
    se,
    z,
    q,
    re,
    Z,
    O,
    X;
  function oe(ie) {
    e[10](ie);
  }
  let ne = { placeholder: "save name" };
  (e[0] !== void 0 && (ne.value = e[0]),
    (c = new kn({ props: ne })),
    ot.push(() => dn(c, "value", oe)),
    (h = new Ee({
      props: {
        color: "green",
        small: !0,
        $$slots: { default: [df] },
        $$scope: { ctx: e },
      },
    })),
    h.$on("click", e[4]));
  function le(ie) {
    e[11](ie);
  }
  let ee = { type: "number", placeholder: "0" };
  (e[1] !== void 0 && (ee.value = e[1]),
    (w = new kn({ props: ee })),
    ot.push(() => dn(w, "value", le)),
    (k = new Ee({
      props: {
        color: "green",
        small: !0,
        $$slots: { default: [hf] },
        $$scope: { ctx: e },
      },
    })),
    k.$on("click", e[5]));
  function pe(ie) {
    e[12](ie);
  }
  let Je = { type: "number", placeholder: "0" };
  (e[2] !== void 0 && (Je.value = e[2]),
    (I = new kn({ props: Je })),
    ot.push(() => dn(I, "value", pe)),
    (L = new Ee({
      props: {
        color: "green",
        small: !0,
        $$slots: { default: [pf] },
        $$scope: { ctx: e },
      },
    })),
    L.$on("click", e[6]));
  function Ve(ie) {
    e[13](ie);
  }
  let je = { type: "number", placeholder: "0" };
  return (
    e[3] !== void 0 && (je.value = e[3]),
    (q = new kn({ props: je })),
    ot.push(() => dn(q, "value", Ve)),
    (O = new Ee({
      props: {
        color: "green",
        small: !0,
        $$slots: { default: [_f] },
        $$scope: { ctx: e },
      },
    })),
    O.$on("click", e[7]),
    {
      c() {
        ((n = T("div")),
          (t = T("h3")),
          (t.textContent = "QUICK EDIT"),
          (i = M()),
          (s = T("div")),
          (r = T("label")),
          (r.textContent = "SAVE NAME (shown in game)"),
          (l = M()),
          (a = T("div")),
          he(c.$$.fragment),
          (u = M()),
          he(h.$$.fragment),
          (f = M()),
          (d = T("div")),
          (_ = T("label")),
          (_.textContent = "MONEY"),
          (g = M()),
          (m = T("div")),
          he(w.$$.fragment),
          (v = M()),
          he(k.$$.fragment),
          (R = M()),
          (j = T("span")),
          (B = x(C)),
          (E = M()),
          (A = T("div")),
          (P = T("label")),
          (P.textContent = "GAME TIME (seconds)"),
          (Y = M()),
          (F = T("div")),
          he(I.$$.fragment),
          (S = M()),
          he(L.$$.fragment),
          (U = M()),
          (K = T("span")),
          (D = x(V)),
          (W = M()),
          (N = T("div")),
          (J = T("label")),
          (J.textContent = "OWNED TRAINS (fleet)"),
          (se = M()),
          (z = T("div")),
          he(q.$$.fragment),
          (Z = M()),
          he(O.$$.fragment),
          $(t, "class", "panel-title svelte-dzzrp2"),
          $(r, "class", "field-label svelte-dzzrp2"),
          $(a, "class", "field-row svelte-dzzrp2"),
          $(s, "class", "field svelte-dzzrp2"),
          $(_, "class", "field-label svelte-dzzrp2"),
          $(m, "class", "field-row svelte-dzzrp2"),
          $(j, "class", "field-hint svelte-dzzrp2"),
          $(d, "class", "field svelte-dzzrp2"),
          $(P, "class", "field-label svelte-dzzrp2"),
          $(F, "class", "field-row svelte-dzzrp2"),
          $(K, "class", "field-hint svelte-dzzrp2"),
          $(A, "class", "field svelte-dzzrp2"),
          $(J, "class", "field-label svelte-dzzrp2"),
          $(z, "class", "field-row svelte-dzzrp2"),
          $(N, "class", "field svelte-dzzrp2"),
          $(n, "class", "edit-panel svelte-dzzrp2"));
      },
      m(ie, ye) {
        (G(ie, n, ye),
          p(n, t),
          p(n, i),
          p(n, s),
          p(s, r),
          p(s, l),
          p(s, a),
          fe(c, a, null),
          p(a, u),
          fe(h, a, null),
          p(n, f),
          p(n, d),
          p(d, _),
          p(d, g),
          p(d, m),
          fe(w, m, null),
          p(m, v),
          fe(k, m, null),
          p(d, R),
          p(d, j),
          p(j, B),
          p(n, E),
          p(n, A),
          p(A, P),
          p(A, Y),
          p(A, F),
          fe(I, F, null),
          p(F, S),
          fe(L, F, null),
          p(A, U),
          p(A, K),
          p(K, D),
          p(n, W),
          p(n, N),
          p(N, J),
          p(N, se),
          p(N, z),
          fe(q, z, null),
          p(z, Z),
          fe(O, z, null),
          (X = !0));
      },
      p(ie, [ye]) {
        const ji = {};
        (!o && ye & 1 && ((o = !0), (ji.value = ie[0]), fn(() => (o = !1))),
          c.$set(ji));
        const Pi = {};
        (ye & 65536 && (Pi.$$scope = { dirty: ye, ctx: ie }), h.$set(Pi));
        const Hi = {};
        (!y && ye & 2 && ((y = !0), (Hi.value = ie[1]), fn(() => (y = !1))),
          w.$set(Hi));
        const Zi = {};
        (ye & 65536 && (Zi.$$scope = { dirty: ye, ctx: ie }),
          k.$set(Zi),
          (!X || ye & 2) &&
            C !== (C = xn(parseInt(ie[1]) || 0) + "") &&
            Q(B, C));
        const Gi = {};
        (!b && ye & 4 && ((b = !0), (Gi.value = ie[2]), fn(() => (b = !1))),
          I.$set(Gi));
        const Bi = {};
        (ye & 65536 && (Bi.$$scope = { dirty: ye, ctx: ie }),
          L.$set(Bi),
          (!X || ye & 4) &&
            V !== (V = Hs(parseInt(ie[2]) || 0) + "") &&
            Q(D, V));
        const Vi = {};
        (!re && ye & 8 && ((re = !0), (Vi.value = ie[3]), fn(() => (re = !1))),
          q.$set(Vi));
        const qi = {};
        (ye & 65536 && (qi.$$scope = { dirty: ye, ctx: ie }), O.$set(qi));
      },
      i(ie) {
        X ||
          (te(c.$$.fragment, ie),
          te(h.$$.fragment, ie),
          te(w.$$.fragment, ie),
          te(k.$$.fragment, ie),
          te(I.$$.fragment, ie),
          te(L.$$.fragment, ie),
          te(q.$$.fragment, ie),
          te(O.$$.fragment, ie),
          (X = !0));
      },
      o(ie) {
        (ae(c.$$.fragment, ie),
          ae(h.$$.fragment, ie),
          ae(w.$$.fragment, ie),
          ae(k.$$.fragment, ie),
          ae(I.$$.fragment, ie),
          ae(L.$$.fragment, ie),
          ae(q.$$.fragment, ie),
          ae(O.$$.fragment, ie),
          (X = !1));
      },
      d(ie) {
        (ie && H(n), de(c), de(h), de(w), de(k), de(I), de(L), de(q), de(O));
      },
    }
  );
}
function mf(e, n, t) {
  let i, s;
  (Ie(e, we, (v) => t(8, (i = v))), Ie(e, Un, (v) => t(9, (s = v))));
  let r = "",
    l = "",
    a = "",
    c = "",
    o = {};
  function u(v, k, R) {
    o[v] !== k && ((o[v] = k), R(k));
  }
  function h() {
    const v = r.trim();
    v && (zc(v), me("Save name updated!", "success"));
  }
  function f() {
    const v = parseInt(l, 10);
    !isNaN(v) && v >= 0 && (Cc(v), me("Money updated!", "success"));
  }
  function d() {
    const v = parseInt(a, 10);
    !isNaN(v) && v >= 0 && (xc(v), me("Time updated!", "success"));
  }
  function _() {
    const v = parseInt(c, 10);
    !isNaN(v) && v >= 0 && (Lc(v), me("Train count updated!", "success"));
  }
  function g(v) {
    ((r = v), t(0, r), t(8, i));
  }
  function m(v) {
    ((l = v), t(1, l), t(8, i));
  }
  function w(v) {
    ((a = v), t(2, a), t(8, i));
  }
  function y(v) {
    ((c = v), t(3, c), t(8, i));
  }
  return (
    (e.$$.update = () => {
      (e.$$.dirty & 512 && (o = {}),
        e.$$.dirty & 256 &&
          i &&
          (u("name", Kc(), (v) => t(0, (r = v))),
          u("money", String(Bc()), (v) => t(1, (l = v))),
          u("time", String(Vc()), (v) => t(2, (a = v))),
          u("trains", String(qc()), (v) => t(3, (c = v)))));
    }),
    [r, l, a, c, h, f, d, _, i, s, g, m, w, y]
  );
}
class bf extends De {
  constructor(n) {
    (super(), Fe(this, n, mf, gf, Le, {}));
  }
}
function Vs(e, n, t) {
  const i = e.slice();
  return ((i[22] = n[t]), i);
}
function qs(e, n, t) {
  const i = e.slice();
  return ((i[25] = n[t]), i);
}
function Ks(e, n, t) {
  const i = e.slice();
  return ((i[28] = n[t]), i);
}
function Ys(e, n, t) {
  const i = e.slice();
  return ((i[31] = n[t]), i);
}
function vf(e) {
  let n;
  return {
    c() {
      n = x("RESET SAVE");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function wf(e) {
  let n;
  return {
    c() {
      n = x("REMOVE ROUTES");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function kf(e) {
  let n;
  return {
    c() {
      n = x("RESTORE ROUTES");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function yf(e) {
  let n;
  return {
    c() {
      n = x("SIMPLIFY TRACK");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function Ws(e) {
  let n,
    t,
    i,
    s,
    r = Se(e[4]),
    l = [];
  for (let o = 0; o < r.length; o += 1) l[o] = Js(Ys(e, r, o));
  let a = e[5] && Xs(e),
    c = e[6] && ar(e);
  return {
    c() {
      n = T("div");
      for (let o = 0; o < l.length; o += 1) l[o].c();
      ((t = M()),
        a && a.c(),
        (i = M()),
        c && c.c(),
        $(n, "class", "report svelte-7iv6p4"));
    },
    m(o, u) {
      G(o, n, u);
      for (let h = 0; h < l.length; h += 1) l[h] && l[h].m(n, null);
      (p(n, t), a && a.m(n, null), p(n, i), c && c.m(n, null), (s = !0));
    },
    p(o, u) {
      if (u[0] & 16) {
        r = Se(o[4]);
        let h;
        for (h = 0; h < r.length; h += 1) {
          const f = Ys(o, r, h);
          l[h] ? l[h].p(f, u) : ((l[h] = Js(f)), l[h].c(), l[h].m(n, t));
        }
        for (; h < l.length; h += 1) l[h].d(1);
        l.length = r.length;
      }
      (o[5]
        ? a
          ? (a.p(o, u), u[0] & 32 && te(a, 1))
          : ((a = Xs(o)), a.c(), te(a, 1), a.m(n, i))
        : a &&
          (pt(),
          ae(a, 1, 1, () => {
            a = null;
          }),
          _t()),
        o[6]
          ? c
            ? c.p(o, u)
            : ((c = ar(o)), c.c(), c.m(n, null))
          : c && (c.d(1), (c = null)));
    },
    i(o) {
      s || (te(a), (s = !0));
    },
    o(o) {
      (ae(a), (s = !1));
    },
    d(o) {
      (o && H(n), nt(l, o), a && a.d(), c && c.d());
    },
  };
}
function Js(e) {
  let n,
    t = e[31] + "",
    i;
  return {
    c() {
      ((n = T("div")), (i = x(t)), $(n, "class", "ok svelte-7iv6p4"));
    },
    m(s, r) {
      (G(s, n, r), p(n, i));
    },
    p(s, r) {
      r[0] & 16 && t !== (t = s[31] + "") && Q(i, t);
    },
    d(s) {
      s && H(n);
    },
  };
}
function Xs(e) {
  let n,
    t = e[5].applied ? "Restored" : "Checked",
    i,
    s,
    r = e[5].routesTotal + "",
    l,
    a,
    c = e[5].repaired.length + "",
    o,
    u,
    h = e[5].problems.length + "",
    f,
    d,
    _,
    g,
    m,
    w,
    y,
    v,
    k,
    R,
    j = Se(e[5].repaired),
    C = [];
  for (let F = 0; F < j.length; F += 1) C[F] = Qs(Ks(e, j, F));
  let B = Se(e[5].problems),
    E = [];
  for (let F = 0; F < B.length; F += 1) E[F] = nr(Vs(e, B, F));
  let A = e[5].missingStations && ir(e),
    P = e[5].missingFareGroups.length && sr(e),
    Y = !e[5].applied && e[10] && rr(e);
  return {
    c() {
      ((n = T("div")),
        (i = x(t)),
        (s = M()),
        (l = x(r)),
        (a = x(" routes: ")),
        (o = x(c)),
        (u = x(" repaired, ")),
        (f = x(h)),
        (d = x(" with problems")),
        (g = M()));
      for (let F = 0; F < C.length; F += 1) C[F].c();
      m = M();
      for (let F = 0; F < E.length; F += 1) E[F].c();
      ((w = M()),
        A && A.c(),
        (y = M()),
        P && P.c(),
        (v = M()),
        Y && Y.c(),
        (k = Si()),
        $(
          n,
          "class",
          (_ = Rt(e[5].applied ? "ok" : "bad") + " svelte-7iv6p4"),
        ));
    },
    m(F, I) {
      (G(F, n, I),
        p(n, i),
        p(n, s),
        p(n, l),
        p(n, a),
        p(n, o),
        p(n, u),
        p(n, f),
        p(n, d),
        G(F, g, I));
      for (let b = 0; b < C.length; b += 1) C[b] && C[b].m(F, I);
      G(F, m, I);
      for (let b = 0; b < E.length; b += 1) E[b] && E[b].m(F, I);
      (G(F, w, I),
        A && A.m(F, I),
        G(F, y, I),
        P && P.m(F, I),
        G(F, v, I),
        Y && Y.m(F, I),
        G(F, k, I),
        (R = !0));
    },
    p(F, I) {
      if (
        ((!R || I[0] & 32) &&
          t !== (t = F[5].applied ? "Restored" : "Checked") &&
          Q(i, t),
        (!R || I[0] & 32) && r !== (r = F[5].routesTotal + "") && Q(l, r),
        (!R || I[0] & 32) && c !== (c = F[5].repaired.length + "") && Q(o, c),
        (!R || I[0] & 32) && h !== (h = F[5].problems.length + "") && Q(f, h),
        (!R ||
          (I[0] & 32 &&
            _ !== (_ = Rt(F[5].applied ? "ok" : "bad") + " svelte-7iv6p4"))) &&
          $(n, "class", _),
        I[0] & 32)
      ) {
        j = Se(F[5].repaired);
        let b;
        for (b = 0; b < j.length; b += 1) {
          const S = Ks(F, j, b);
          C[b]
            ? C[b].p(S, I)
            : ((C[b] = Qs(S)), C[b].c(), C[b].m(m.parentNode, m));
        }
        for (; b < C.length; b += 1) C[b].d(1);
        C.length = j.length;
      }
      if (I[0] & 32) {
        B = Se(F[5].problems);
        let b;
        for (b = 0; b < B.length; b += 1) {
          const S = Vs(F, B, b);
          E[b]
            ? E[b].p(S, I)
            : ((E[b] = nr(S)), E[b].c(), E[b].m(w.parentNode, w));
        }
        for (; b < E.length; b += 1) E[b].d(1);
        E.length = B.length;
      }
      (F[5].missingStations
        ? A
          ? A.p(F, I)
          : ((A = ir(F)), A.c(), A.m(y.parentNode, y))
        : A && (A.d(1), (A = null)),
        F[5].missingFareGroups.length
          ? P
            ? P.p(F, I)
            : ((P = sr(F)), P.c(), P.m(v.parentNode, v))
          : P && (P.d(1), (P = null)),
        !F[5].applied && F[10]
          ? Y
            ? (Y.p(F, I), I[0] & 1056 && te(Y, 1))
            : ((Y = rr(F)), Y.c(), te(Y, 1), Y.m(k.parentNode, k))
          : Y &&
            (pt(),
            ae(Y, 1, 1, () => {
              Y = null;
            }),
            _t()));
    },
    i(F) {
      R || (te(Y), (R = !0));
    },
    o(F) {
      (ae(Y), (R = !1));
    },
    d(F) {
      (F && (H(n), H(g), H(m), H(w), H(y), H(v), H(k)),
        nt(C, F),
        nt(E, F),
        A && A.d(F),
        P && P.d(F),
        Y && Y.d(F));
    },
  };
}
function Qs(e) {
  let n,
    t,
    i = e[28].route + "",
    s,
    r,
    l = e[28].messages.length + "",
    a,
    c,
    o = e[28].messages.length === 1 ? "" : "es",
    u;
  return {
    c() {
      ((n = T("div")),
        (t = T("span")),
        (s = x(i)),
        (r = x(": ")),
        (a = x(l)),
        (c = x(" fix")),
        (u = x(o)),
        $(t, "class", "route svelte-7iv6p4"),
        $(n, "class", "item svelte-7iv6p4"));
    },
    m(h, f) {
      (G(h, n, f), p(n, t), p(t, s), p(n, r), p(n, a), p(n, c), p(n, u));
    },
    p(h, f) {
      (f[0] & 32 && i !== (i = h[28].route + "") && Q(s, i),
        f[0] & 32 && l !== (l = h[28].messages.length + "") && Q(a, l),
        f[0] & 32 &&
          o !== (o = h[28].messages.length === 1 ? "" : "es") &&
          Q(u, o));
    },
    d(h) {
      h && H(n);
    },
  };
}
function er(e) {
  let n,
    t = e[25] + "",
    i;
  return {
    c() {
      ((n = T("div")), (i = x(t)), $(n, "class", "msg svelte-7iv6p4"));
    },
    m(s, r) {
      (G(s, n, r), p(n, i));
    },
    p(s, r) {
      r[0] & 32 && t !== (t = s[25] + "") && Q(i, t);
    },
    d(s) {
      s && H(n);
    },
  };
}
function tr(e) {
  let n,
    t,
    i = e[22].messages.length - 4 + "",
    s,
    r;
  return {
    c() {
      ((n = T("div")),
        (t = x("…and ")),
        (s = x(i)),
        (r = x(" more")),
        $(n, "class", "msg svelte-7iv6p4"));
    },
    m(l, a) {
      (G(l, n, a), p(n, t), p(n, s), p(n, r));
    },
    p(l, a) {
      a[0] & 32 && i !== (i = l[22].messages.length - 4 + "") && Q(s, i);
    },
    d(l) {
      l && H(n);
    },
  };
}
function nr(e) {
  let n,
    t,
    i = e[22].route + "",
    s,
    r,
    l,
    a = Se(e[22].messages.slice(0, 4)),
    c = [];
  for (let u = 0; u < a.length; u += 1) c[u] = er(qs(e, a, u));
  let o = e[22].messages.length > 4 && tr(e);
  return {
    c() {
      ((n = T("div")), (t = T("span")), (s = x(i)), (r = M()));
      for (let u = 0; u < c.length; u += 1) c[u].c();
      ((l = M()),
        o && o.c(),
        $(t, "class", "route svelte-7iv6p4"),
        $(n, "class", "item bad svelte-7iv6p4"));
    },
    m(u, h) {
      (G(u, n, h), p(n, t), p(t, s), p(n, r));
      for (let f = 0; f < c.length; f += 1) c[f] && c[f].m(n, null);
      (p(n, l), o && o.m(n, null));
    },
    p(u, h) {
      if ((h[0] & 32 && i !== (i = u[22].route + "") && Q(s, i), h[0] & 32)) {
        a = Se(u[22].messages.slice(0, 4));
        let f;
        for (f = 0; f < a.length; f += 1) {
          const d = qs(u, a, f);
          c[f] ? c[f].p(d, h) : ((c[f] = er(d)), c[f].c(), c[f].m(n, l));
        }
        for (; f < c.length; f += 1) c[f].d(1);
        c.length = a.length;
      }
      u[22].messages.length > 4
        ? o
          ? o.p(u, h)
          : ((o = tr(u)), o.c(), o.m(n, null))
        : o && (o.d(1), (o = null));
    },
    d(u) {
      (u && H(n), nt(c, u), o && o.d());
    },
  };
}
function ir(e) {
  let n,
    t = e[5].missingStations + "",
    i,
    s;
  return {
    c() {
      ((n = T("div")),
        (i = x(t)),
        (s = x(" stations the routes use are gone")),
        $(n, "class", "bad svelte-7iv6p4"));
    },
    m(r, l) {
      (G(r, n, l), p(n, i), p(n, s));
    },
    p(r, l) {
      l[0] & 32 && t !== (t = r[5].missingStations + "") && Q(i, t);
    },
    d(r) {
      r && H(n);
    },
  };
}
function sr(e) {
  let n,
    t,
    i = e[5].missingFareGroups.join(", ") + "",
    s;
  return {
    c() {
      ((n = T("div")),
        (t = x("Fare groups gone: ")),
        (s = x(i)),
        $(n, "class", "bad svelte-7iv6p4"));
    },
    m(r, l) {
      (G(r, n, l), p(n, t), p(n, s));
    },
    p(r, l) {
      l[0] & 32 &&
        i !== (i = r[5].missingFareGroups.join(", ") + "") &&
        Q(s, i);
    },
    d(r) {
      r && H(n);
    },
  };
}
function rr(e) {
  let n, t;
  return (
    (n = new Ee({
      props: {
        color: "red",
        small: !0,
        $$slots: { default: [Sf] },
        $$scope: { ctx: e },
      },
    })),
    n.$on("click", e[15]),
    {
      c() {
        he(n.$$.fragment);
      },
      m(i, s) {
        (fe(n, i, s), (t = !0));
      },
      p(i, s) {
        const r = {};
        (s[1] & 8 && (r.$$scope = { dirty: s, ctx: i }), n.$set(r));
      },
      i(i) {
        t || (te(n.$$.fragment, i), (t = !0));
      },
      o(i) {
        (ae(n.$$.fragment, i), (t = !1));
      },
      d(i) {
        de(n, i);
      },
    }
  );
}
function Sf(e) {
  let n;
  return {
    c() {
      n = x("RESTORE ANYWAY");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function ar(e) {
  let n,
    t,
    i = e[6].routes + "",
    s,
    r,
    l = e[6].missingTracks + "",
    a,
    c,
    o = e[6].pathGaps + "",
    u,
    h,
    f = e[6].missingSignalRefs + "",
    d,
    _,
    g = e[6].signalsHeldByMissingTrains + "",
    m,
    w,
    y;
  return {
    c() {
      ((n = T("div")),
        (t = x("Check: ")),
        (s = x(i)),
        (r = x(" routes, ")),
        (a = x(l)),
        (c = x(" missing track, ")),
        (u = x(o)),
        (h = x(" gaps, ")),
        (d = x(f)),
        (_ = x(" missing signals, ")),
        (m = x(g)),
        (w = x(" stuck signal holds")),
        $(
          n,
          "class",
          (y =
            Rt(
              e[6].missingTracks ||
                e[6].pathGaps ||
                e[6].missingSignalRefs ||
                e[6].signalsHeldByMissingTrains
                ? "bad"
                : "ok",
            ) + " svelte-7iv6p4"),
        ));
    },
    m(v, k) {
      (G(v, n, k),
        p(n, t),
        p(n, s),
        p(n, r),
        p(n, a),
        p(n, c),
        p(n, u),
        p(n, h),
        p(n, d),
        p(n, _),
        p(n, m),
        p(n, w));
    },
    p(v, k) {
      (k[0] & 64 && i !== (i = v[6].routes + "") && Q(s, i),
        k[0] & 64 && l !== (l = v[6].missingTracks + "") && Q(a, l),
        k[0] & 64 && o !== (o = v[6].pathGaps + "") && Q(u, o),
        k[0] & 64 && f !== (f = v[6].missingSignalRefs + "") && Q(d, f),
        k[0] & 64 &&
          g !== (g = v[6].signalsHeldByMissingTrains + "") &&
          Q(m, g),
        k[0] & 64 &&
          y !==
            (y =
              Rt(
                v[6].missingTracks ||
                  v[6].pathGaps ||
                  v[6].missingSignalRefs ||
                  v[6].signalsHeldByMissingTrains
                  ? "bad"
                  : "ok",
              ) + " svelte-7iv6p4") &&
          $(n, "class", y));
    },
    d(v) {
      v && H(n);
    },
  };
}
function $f(e) {
  let n,
    t,
    i,
    s,
    r,
    l,
    a,
    c,
    o,
    u,
    h,
    f,
    d,
    _,
    g,
    m,
    w,
    y,
    v,
    k = e[7] ? " (open)" : "",
    R,
    j,
    C,
    B,
    E,
    A,
    P,
    Y,
    F,
    I,
    b,
    S,
    L,
    U,
    K,
    V,
    D,
    W,
    N,
    J,
    se,
    z,
    q,
    re = e[7]
      ? "Clear the track-edit popup first."
      : "Drops points within 0.5 m and joins running track pieces where nothing sits between them. Stations, crossovers and junctions stay as they are.",
    Z,
    O,
    X,
    oe,
    ne;
  ((C = new Ee({
    props: {
      color: "orange",
      small: !0,
      disabled: e[3],
      $$slots: { default: [vf] },
      $$scope: { ctx: e },
    },
  })),
    C.$on("click", e[11]),
    (S = new Ee({
      props: {
        color: "red",
        small: !0,
        disabled: e[3] || e[8] === 0,
        $$slots: { default: [wf] },
        $$scope: { ctx: e },
      },
    })),
    S.$on("click", e[12]),
    (U = new Ee({
      props: {
        color: "green",
        small: !0,
        disabled: e[3],
        $$slots: { default: [kf] },
        $$scope: { ctx: e },
      },
    })),
    U.$on("click", e[13]),
    (se = new Ee({
      props: {
        color: "cyan",
        small: !0,
        disabled: e[3] || e[7],
        $$slots: { default: [yf] },
        $$scope: { ctx: e },
      },
    })),
    se.$on("click", e[14]));
  let le = (e[4].length || e[5] || e[6]) && Ws(e);
  return {
    c() {
      ((n = T("div")),
        (t = T("h3")),
        (t.textContent = "SHORTCUTS"),
        (i = M()),
        (s = T("div")),
        (r = T("div")),
        (r.textContent = "SAVE RESET"),
        (l = M()),
        (a = T("label")),
        (c = T("input")),
        (o = x(" Delete running trains (")),
        (u = x(e[9])),
        (h = x(")")),
        (f = M()),
        (d = T("label")),
        (_ = T("input")),
        (g = x(" Game time and play time to 0")),
        (m = M()),
        (w = T("label")),
        (y = T("input")),
        (v = x(" Clear track-edit popup")),
        (R = x(k)),
        (j = M()),
        he(C.$$.fragment),
        (B = M()),
        (E = T("div")),
        (A = T("div")),
        (P = x("ROUTES (")),
        (Y = x(e[8])),
        (F = x(")")),
        (I = M()),
        (b = T("div")),
        he(S.$$.fragment),
        (L = M()),
        he(U.$$.fragment),
        (K = M()),
        (V = T("span")),
        (V.textContent =
          "Remove saves the routes to a .routes.json file. Restore puts them back, fixing split track."),
        (D = M()),
        (W = T("div")),
        (N = T("div")),
        (N.textContent = "TRACK GEOMETRY"),
        (J = M()),
        he(se.$$.fragment),
        (z = M()),
        (q = T("span")),
        (Z = x(re)),
        (O = M()),
        le && le.c(),
        $(t, "class", "panel-title svelte-7iv6p4"),
        $(r, "class", "section-title svelte-7iv6p4"),
        $(c, "type", "checkbox"),
        $(c, "class", "svelte-7iv6p4"),
        $(a, "class", "check svelte-7iv6p4"),
        $(_, "type", "checkbox"),
        $(_, "class", "svelte-7iv6p4"),
        $(d, "class", "check svelte-7iv6p4"),
        $(y, "type", "checkbox"),
        $(y, "class", "svelte-7iv6p4"),
        $(w, "class", "check svelte-7iv6p4"),
        $(s, "class", "section svelte-7iv6p4"),
        $(A, "class", "section-title svelte-7iv6p4"),
        $(b, "class", "row svelte-7iv6p4"),
        $(V, "class", "hint svelte-7iv6p4"),
        $(E, "class", "section svelte-7iv6p4"),
        $(N, "class", "section-title svelte-7iv6p4"),
        $(q, "class", "hint svelte-7iv6p4"),
        $(W, "class", "section svelte-7iv6p4"),
        $(n, "class", "tools-panel svelte-7iv6p4"));
    },
    m(ee, pe) {
      (G(ee, n, pe),
        p(n, t),
        p(n, i),
        p(n, s),
        p(s, r),
        p(s, l),
        p(s, a),
        p(a, c),
        (c.checked = e[0]),
        p(a, o),
        p(a, u),
        p(a, h),
        p(s, f),
        p(s, d),
        p(d, _),
        (_.checked = e[1]),
        p(d, g),
        p(s, m),
        p(s, w),
        p(w, y),
        (y.checked = e[2]),
        p(w, v),
        p(w, R),
        p(s, j),
        fe(C, s, null),
        p(n, B),
        p(n, E),
        p(E, A),
        p(A, P),
        p(A, Y),
        p(A, F),
        p(E, I),
        p(E, b),
        fe(S, b, null),
        p(b, L),
        fe(U, b, null),
        p(E, K),
        p(E, V),
        p(n, D),
        p(n, W),
        p(W, N),
        p(W, J),
        fe(se, W, null),
        p(W, z),
        p(W, q),
        p(q, Z),
        (this.d3 = mount3d(n, D3)),
        p(n, O),
        le && le.m(n, null),
        (X = !0),
        oe ||
          ((ne = [
            Me(c, "change", e[18]),
            Me(_, "change", e[19]),
            Me(y, "change", e[20]),
          ]),
          (oe = !0)));
    },
    p(ee, pe) {
      (pe[0] & 1 && (c.checked = ee[0]),
        (!X || pe[0] & 512) && Q(u, ee[9]),
        pe[0] & 2 && (_.checked = ee[1]),
        pe[0] & 4 && (y.checked = ee[2]),
        (!X || pe[0] & 128) && k !== (k = ee[7] ? " (open)" : "") && Q(R, k));
      const Je = {};
      (pe[0] & 8 && (Je.disabled = ee[3]),
        pe[1] & 8 && (Je.$$scope = { dirty: pe, ctx: ee }),
        C.$set(Je),
        (!X || pe[0] & 256) && Q(Y, ee[8]));
      const Ve = {};
      (pe[0] & 264 && (Ve.disabled = ee[3] || ee[8] === 0),
        pe[1] & 8 && (Ve.$$scope = { dirty: pe, ctx: ee }),
        S.$set(Ve));
      const je = {};
      (pe[0] & 8 && (je.disabled = ee[3]),
        pe[1] & 8 && (je.$$scope = { dirty: pe, ctx: ee }),
        U.$set(je));
      const ie = {};
      (pe[0] & 136 && (ie.disabled = ee[3] || ee[7]),
        pe[1] & 8 && (ie.$$scope = { dirty: pe, ctx: ee }),
        se.$set(ie),
        (!X || pe[0] & 128) &&
          re !==
            (re = ee[7]
              ? "Clear the track-edit popup first."
              : "Drops points within 0.5 m and joins running track pieces where nothing sits between them. Stations, crossovers and junctions stay as they are.") &&
          Q(Z, re),
        ee[4].length || ee[5] || ee[6]
          ? le
            ? (le.p(ee, pe), pe[0] & 112 && te(le, 1))
            : ((le = Ws(ee)), le.c(), te(le, 1), le.m(n, null))
          : le &&
            (pt(),
            ae(le, 1, 1, () => {
              le = null;
            }),
            _t()));
    },
    i(ee) {
      X ||
        (te(C.$$.fragment, ee),
        te(S.$$.fragment, ee),
        te(U.$$.fragment, ee),
        te(se.$$.fragment, ee),
        te(le),
        (X = !0));
    },
    o(ee) {
      (ae(C.$$.fragment, ee),
        ae(S.$$.fragment, ee),
        ae(U.$$.fragment, ee),
        ae(se.$$.fragment, ee),
        ae(le),
        (X = !1));
    },
    d(ee) {
      (this.d3 && this.d3(), ee && H(n),
        de(C),
        de(S),
        de(U),
        de(se),
        le && le.d(),
        (oe = !1),
        We(ne));
    },
  };
}
const D3 = { save: we, get: Ae, change: Be, reset: Wu, toast: me, Button: Ee, text: x, put: G, del: H, path: On, file: un, loads: Un, baseName: Di };
function Ef(e, n, t) {
  let i, s, r, l, a, c;
  (Ie(e, we, (E) => t(16, (l = E))),
    Ie(e, Un, (E) => t(17, (a = E))),
    Ie(e, Lt, (E) => t(10, (c = E))));
  let o = !0,
    u = !0,
    h = !0,
    f = !1,
    d = [],
    _ = null,
    g = null;
  function m(E) {
    (t(6, (g = Hc())), me(E + " (not saved yet)", "success", 4e3));
  }
  function w() {
    if (!o && !u && !h) return;
    const E = Mc({ removeTrains: o, resetTime: u, clearTrackEditSession: h });
    E &&
      (t(5, (_ = null)),
      t(4, (d = [])),
      o &&
        d.push(
          `Removed ${E.trainsRemoved} running trains, released ${E.occupationsCleared + E.reservationsCleared} signal holds`,
        ),
      u &&
        d.push(
          `Game time ${E.gameTimeBefore}s → 0, play time ${E.playTimeBefore}s → 0`,
        ),
      h &&
        d.push(
          E.trackEditSessionCleared
            ? "Track-edit popup cleared (stays paused)"
            : "No track-edit popup to clear",
        ),
      m("Save reset"));
  }
  async function y() {
    t(3, (f = !0));
    try {
      const E = await Uc();
      if (!E) return;
      (t(5, (_ = null)),
        t(
          4,
          (d = [
            `Removed ${E.routes} routes`,
            `Kept in ${E.path.split(/[\\/]/).pop()}`,
            "Keep that file: RESTORE ROUTES needs it",
          ]),
        ),
        m("Routes removed"));
    } catch (E) {
      me(`Remove failed: ${E}`, "error", 5e3);
    } finally {
      t(3, (f = !1));
    }
  }
  async function v() {
    t(3, (f = !0));
    try {
      const E = await Fc();
      if (!E) return;
      (t(5, (_ = E)),
        t(4, (d = [])),
        E.applied
          ? m(`Restored ${E.routesTotal} routes`)
          : me("Routes NOT restored: see the problems listed", "error", 5e3));
    } catch (E) {
      me(`Restore failed: ${E}`, "error", 5e3);
    } finally {
      t(3, (f = !1));
    }
  }
  function k() {
    (t(3, (f = !0)),
      setTimeout(() => {
        try {
          const E = Oc();
          if (!E) return;
          if ((t(5, (_ = null)), !E.ok)) {
            (t(
              4,
              (d = [E.error ?? "Simplify failed", ...E.problems.slice(0, 6)]),
            ),
              me("Track not simplified", "error", 5e3));
            return;
          }
          const A = Object.entries(E.skipped)
            .sort((P, Y) => Y[1] - P[1])
            .slice(0, 4)
            .map(([P, Y]) => `${P} ${Y}`)
            .join(", ");
          (t(
            4,
            (d = [
              `Track pieces ${E.tracksBefore.toLocaleString()} → ${E.tracksAfter.toLocaleString()} (${E.groupsCombined.toLocaleString()} joins removed)`,
              `Points ${E.pointsBefore.toLocaleString()} → ${E.pointsAfter.toLocaleString()}, largest shift ${E.maxPointShift.toFixed(2)} m`,
              ...(A ? [`Joins kept: ${A}`] : []),
              ...E.messages,
            ]),
          ),
            m("Track simplified"));
        } catch (E) {
          me(`Simplify failed: ${E}`, "error", 5e3);
        } finally {
          t(3, (f = !1));
        }
      }, 30));
  }
  function R() {
    const E = Dc();
    E && (t(5, (_ = E)), m(`Restored ${E.routesTotal} routes anyway`));
  }
  function j() {
    ((o = this.checked), t(0, o));
  }
  function C() {
    ((u = this.checked), t(1, u));
  }
  function B() {
    ((h = this.checked), t(2, h));
  }
  return (
    (e.$$.update = () => {
      (e.$$.dirty[0] & 131072 &&
        (t(4, (d = [])), t(5, (_ = null)), t(6, (g = null))),
        e.$$.dirty[0] & 65536 && t(9, (i = l?.data.trains?.length ?? 0)),
        e.$$.dirty[0] & 65536 && t(8, (s = l?.data.routes?.length ?? 0)),
        e.$$.dirty[0] & 65536 && t(7, (r = !!l?.data.trackEditSession)));
    }),
    [o, u, h, f, d, _, g, r, s, i, c, w, y, v, k, R, l, a, j, C, B]
  );
}
class Tf extends De {
  constructor(n) {
    (super(), Fe(this, n, Ef, $f, Le, {}, null, [-1, -1]));
  }
}
function or(e, n, t) {
  const i = e.slice();
  return ((i[12] = n[t]), i);
}
function lr(e, n, t) {
  const i = e.slice();
  return ((i[15] = n[t]), i);
}
function ur(e, n, t) {
  const i = e.slice();
  return ((i[18] = n[t]), i);
}
function ii(e) {
  const n = e.slice(),
    t = n[2].result;
  return ((n[11] = t), n);
}
function cr(e, n, t) {
  const i = e.slice();
  return ((i[21] = n[t]), i);
}
function If(e) {
  let n = (e[0] === e[21].id ? "..." : e[21].label) + "",
    t;
  return {
    c() {
      t = x(n);
    },
    m(i, s) {
      G(i, t, s);
    },
    p(i, s) {
      s & 1 &&
        n !== (n = (i[0] === i[21].id ? "..." : i[21].label) + "") &&
        Q(t, n);
    },
    d(i) {
      i && H(t);
    },
  };
}
function fr(e) {
  let n, t, i, s, r, l;
  function a() {
    return e[9](e[21]);
  }
  return (
    (t = new Ee({
      props: {
        color: "cyan",
        small: !0,
        $$slots: { default: [If] },
        $$scope: { ctx: e },
      },
    })),
    t.$on("click", a),
    {
      c() {
        ((n = T("div")),
          he(t.$$.fragment),
          (i = M()),
          (s = T("span")),
          (s.textContent = `${e[21].hint}`),
          (r = M()),
          $(s, "class", "hint svelte-krhjkd"),
          $(n, "class", "row svelte-krhjkd"));
      },
      m(c, o) {
        (G(c, n, o), fe(t, n, null), p(n, i), p(n, s), p(n, r), (l = !0));
      },
      p(c, o) {
        e = c;
        const u = {};
        (o & 16777217 && (u.$$scope = { dirty: o, ctx: e }), t.$set(u));
      },
      i(c) {
        l || (te(t.$$.fragment, c), (l = !0));
      },
      o(c) {
        (ae(t.$$.fragment, c), (l = !1));
      },
      d(c) {
        (c && H(n), de(t));
      },
    }
  );
}
function Af(e) {
  let n = e[1] ? "..." : "IMPORT CSV",
    t;
  return {
    c() {
      t = x(n);
    },
    m(i, s) {
      G(i, t, s);
    },
    p(i, s) {
      s & 2 && n !== (n = i[1] ? "..." : "IMPORT CSV") && Q(t, n);
    },
    d(i) {
      i && H(t);
    },
  };
}
function dr(e) {
  let n,
    t,
    i = e[2].file + "",
    s,
    r,
    l = e[11].rowsRead + "",
    a,
    c,
    o = e[11].changes.length + "",
    u,
    h,
    f = e[11].changes.length === 1 ? "" : "s",
    d,
    _,
    g = e[11].errors.length + "",
    m,
    w,
    y = e[11].errors.length === 1 ? "" : "s",
    v,
    k,
    R,
    j,
    C,
    B,
    E,
    A,
    P,
    Y,
    F,
    I,
    b,
    S,
    L = Se(e[11].errors.slice(0, 50)),
    U = [];
  for (let z = 0; z < L.length; z += 1) U[z] = hr(ur(e, L, z));
  let K = e[11].errors.length > 50 && pr(e),
    V = Se(e[11].warnings.slice(0, 20)),
    D = [];
  for (let z = 0; z < V.length; z += 1) D[z] = _r(lr(e, V, z));
  let W = Se(e[11].changes.slice(0, 300)),
    N = [];
  for (let z = 0; z < W.length; z += 1) N[z] = gr(or(e, W, z));
  let J = e[11].changes.length > 300 && mr(e);
  ((Y = new Ee({
    props: {
      color: "green",
      small: !0,
      disabled: !!e[11].errors.length || !e[11].changes.length,
      $$slots: { default: [Rf] },
      $$scope: { ctx: e },
    },
  })),
    Y.$on("click", e[5]),
    (I = new Ee({
      props: {
        color: "red",
        small: !0,
        $$slots: { default: [Cf] },
        $$scope: { ctx: e },
      },
    })),
    I.$on("click", e[10]));
  let se = e[11].errors.length && br();
  return {
    c() {
      ((n = T("div")),
        (t = T("div")),
        (s = x(i)),
        (r = x(": ")),
        (a = x(l)),
        (c = x(" rows read, ")),
        (u = x(o)),
        (h = x(" change")),
        (d = x(f)),
        (_ = x(", ")),
        (m = x(g)),
        (w = x(" problem")),
        (v = x(y)),
        (R = M()));
      for (let z = 0; z < U.length; z += 1) U[z].c();
      ((j = M()), K && K.c(), (C = M()));
      for (let z = 0; z < D.length; z += 1) D[z].c();
      B = M();
      for (let z = 0; z < N.length; z += 1) N[z].c();
      ((E = M()),
        J && J.c(),
        (A = M()),
        (P = T("div")),
        he(Y.$$.fragment),
        (F = M()),
        he(I.$$.fragment),
        (b = M()),
        se && se.c(),
        $(
          t,
          "class",
          (k = Rt(e[11].errors.length ? "bad" : "ok") + " svelte-krhjkd"),
        ),
        $(P, "class", "row svelte-krhjkd"),
        $(n, "class", "report svelte-krhjkd"));
    },
    m(z, q) {
      (G(z, n, q),
        p(n, t),
        p(t, s),
        p(t, r),
        p(t, a),
        p(t, c),
        p(t, u),
        p(t, h),
        p(t, d),
        p(t, _),
        p(t, m),
        p(t, w),
        p(t, v),
        p(n, R));
      for (let re = 0; re < U.length; re += 1) U[re] && U[re].m(n, null);
      (p(n, j), K && K.m(n, null), p(n, C));
      for (let re = 0; re < D.length; re += 1) D[re] && D[re].m(n, null);
      p(n, B);
      for (let re = 0; re < N.length; re += 1) N[re] && N[re].m(n, null);
      (p(n, E),
        J && J.m(n, null),
        p(n, A),
        p(n, P),
        fe(Y, P, null),
        p(P, F),
        fe(I, P, null),
        p(n, b),
        se && se.m(n, null),
        (S = !0));
    },
    p(z, q) {
      if (
        ((!S || q & 4) && i !== (i = z[2].file + "") && Q(s, i),
        (!S || q & 4) && l !== (l = z[11].rowsRead + "") && Q(a, l),
        (!S || q & 4) && o !== (o = z[11].changes.length + "") && Q(u, o),
        (!S || q & 4) &&
          f !== (f = z[11].changes.length === 1 ? "" : "s") &&
          Q(d, f),
        (!S || q & 4) && g !== (g = z[11].errors.length + "") && Q(m, g),
        (!S || q & 4) &&
          y !== (y = z[11].errors.length === 1 ? "" : "s") &&
          Q(v, y),
        (!S ||
          (q & 4 &&
            k !==
              (k =
                Rt(z[11].errors.length ? "bad" : "ok") + " svelte-krhjkd"))) &&
          $(t, "class", k),
        q & 4)
      ) {
        L = Se(z[11].errors.slice(0, 50));
        let O;
        for (O = 0; O < L.length; O += 1) {
          const X = ur(z, L, O);
          U[O] ? U[O].p(X, q) : ((U[O] = hr(X)), U[O].c(), U[O].m(n, j));
        }
        for (; O < U.length; O += 1) U[O].d(1);
        U.length = L.length;
      }
      if (
        (z[11].errors.length > 50
          ? K
            ? K.p(z, q)
            : ((K = pr(z)), K.c(), K.m(n, C))
          : K && (K.d(1), (K = null)),
        q & 4)
      ) {
        V = Se(z[11].warnings.slice(0, 20));
        let O;
        for (O = 0; O < V.length; O += 1) {
          const X = lr(z, V, O);
          D[O] ? D[O].p(X, q) : ((D[O] = _r(X)), D[O].c(), D[O].m(n, B));
        }
        for (; O < D.length; O += 1) D[O].d(1);
        D.length = V.length;
      }
      if (q & 68) {
        W = Se(z[11].changes.slice(0, 300));
        let O;
        for (O = 0; O < W.length; O += 1) {
          const X = or(z, W, O);
          N[O] ? N[O].p(X, q) : ((N[O] = gr(X)), N[O].c(), N[O].m(n, E));
        }
        for (; O < N.length; O += 1) N[O].d(1);
        N.length = W.length;
      }
      z[11].changes.length > 300
        ? J
          ? J.p(z, q)
          : ((J = mr(z)), J.c(), J.m(n, A))
        : J && (J.d(1), (J = null));
      const re = {};
      (q & 4 && (re.disabled = !!z[11].errors.length || !z[11].changes.length),
        q & 16777220 && (re.$$scope = { dirty: q, ctx: z }),
        Y.$set(re));
      const Z = {};
      (q & 16777216 && (Z.$$scope = { dirty: q, ctx: z }),
        I.$set(Z),
        z[11].errors.length
          ? se || ((se = br()), se.c(), se.m(n, null))
          : se && (se.d(1), (se = null)));
    },
    i(z) {
      S || (te(Y.$$.fragment, z), te(I.$$.fragment, z), (S = !0));
    },
    o(z) {
      (ae(Y.$$.fragment, z), ae(I.$$.fragment, z), (S = !1));
    },
    d(z) {
      (z && H(n),
        nt(U, z),
        K && K.d(),
        nt(D, z),
        nt(N, z),
        J && J.d(),
        de(Y),
        de(I),
        se && se.d());
    },
  };
}
function hr(e) {
  let n,
    t = e[18] + "",
    i;
  return {
    c() {
      ((n = T("div")), (i = x(t)), $(n, "class", "bad svelte-krhjkd"));
    },
    m(s, r) {
      (G(s, n, r), p(n, i));
    },
    p(s, r) {
      r & 4 && t !== (t = s[18] + "") && Q(i, t);
    },
    d(s) {
      s && H(n);
    },
  };
}
function pr(e) {
  let n,
    t,
    i = e[11].errors.length - 50 + "",
    s,
    r;
  return {
    c() {
      ((n = T("div")),
        (t = x("...and ")),
        (s = x(i)),
        (r = x(" more")),
        $(n, "class", "bad svelte-krhjkd"));
    },
    m(l, a) {
      (G(l, n, a), p(n, t), p(n, s), p(n, r));
    },
    p(l, a) {
      a & 4 && i !== (i = l[11].errors.length - 50 + "") && Q(s, i);
    },
    d(l) {
      l && H(n);
    },
  };
}
function _r(e) {
  let n,
    t = e[15] + "",
    i;
  return {
    c() {
      ((n = T("div")), (i = x(t)), $(n, "class", "warn svelte-krhjkd"));
    },
    m(s, r) {
      (G(s, n, r), p(n, i));
    },
    p(s, r) {
      r & 4 && t !== (t = s[15] + "") && Q(i, t);
    },
    d(s) {
      s && H(n);
    },
  };
}
function gr(e) {
  let n,
    t,
    i = e[12].table + "",
    s,
    r,
    l = e[12].label + "",
    a,
    c,
    o = e[12].column + "",
    u,
    h,
    f = e[6](e[12].from) + "",
    d,
    _,
    g = e[6](e[12].to) + "",
    m;
  return {
    c() {
      ((n = T("div")),
        (t = T("span")),
        (s = x(i)),
        (r = x(" / ")),
        (a = x(l)),
        (c = M()),
        (u = x(o)),
        (h = x(": ")),
        (d = x(f)),
        (_ = x(" → ")),
        (m = x(g)),
        $(t, "class", "where svelte-krhjkd"),
        $(n, "class", "item svelte-krhjkd"));
    },
    m(w, y) {
      (G(w, n, y),
        p(n, t),
        p(t, s),
        p(t, r),
        p(t, a),
        p(n, c),
        p(n, u),
        p(n, h),
        p(n, d),
        p(n, _),
        p(n, m));
    },
    p(w, y) {
      (y & 4 && i !== (i = w[12].table + "") && Q(s, i),
        y & 4 && l !== (l = w[12].label + "") && Q(a, l),
        y & 4 && o !== (o = w[12].column + "") && Q(u, o),
        y & 4 && f !== (f = w[6](w[12].from) + "") && Q(d, f),
        y & 4 && g !== (g = w[6](w[12].to) + "") && Q(m, g));
    },
    d(w) {
      w && H(n);
    },
  };
}
function mr(e) {
  let n,
    t,
    i = e[11].changes.length - 300 + "",
    s,
    r;
  return {
    c() {
      ((n = T("div")),
        (t = x("...and ")),
        (s = x(i)),
        (r = x(" more")),
        $(n, "class", "item svelte-krhjkd"));
    },
    m(l, a) {
      (G(l, n, a), p(n, t), p(n, s), p(n, r));
    },
    p(l, a) {
      a & 4 && i !== (i = l[11].changes.length - 300 + "") && Q(s, i);
    },
    d(l) {
      l && H(n);
    },
  };
}
function Rf(e) {
  let n,
    t = e[11].changes.length + "",
    i,
    s,
    r = e[11].changes.length === 1 ? "" : "S",
    l;
  return {
    c() {
      ((n = x("APPLY ")), (i = x(t)), (s = x(" CHANGE")), (l = x(r)));
    },
    m(a, c) {
      (G(a, n, c), G(a, i, c), G(a, s, c), G(a, l, c));
    },
    p(a, c) {
      (c & 4 && t !== (t = a[11].changes.length + "") && Q(i, t),
        c & 4 && r !== (r = a[11].changes.length === 1 ? "" : "S") && Q(l, r));
    },
    d(a) {
      a && (H(n), H(i), H(s), H(l));
    },
  };
}
function Cf(e) {
  let n;
  return {
    c() {
      n = x("CANCEL");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function br(e) {
  let n;
  return {
    c() {
      ((n = T("div")),
        (n.textContent =
          "Fix the problems in the CSV and import it again; nothing has been changed."),
        $(n, "class", "bad svelte-krhjkd"));
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function xf(e) {
  let n,
    t,
    i,
    s,
    r,
    l,
    a,
    c,
    o,
    u,
    h,
    f,
    d,
    _ = Se(e[3]),
    g = [];
  for (let y = 0; y < _.length; y += 1) g[y] = fr(cr(e, _, y));
  const m = (y) =>
    ae(g[y], 1, 1, () => {
      g[y] = null;
    });
  ((o = new Ee({
    props: {
      color: "green",
      small: !0,
      disabled: e[1],
      $$slots: { default: [Af] },
      $$scope: { ctx: e },
    },
  })),
    o.$on("click", e[4]));
  let w = e[2] && dr(ii(e));
  return {
    c() {
      ((n = T("div")),
        (t = T("h3")),
        (t.textContent = "EXPORT"),
        (i = M()),
        (s = T("div")));
      for (let y = 0; y < g.length; y += 1) g[y].c();
      ((r = M()),
        (l = T("h3")),
        (l.textContent = "IMPORT"),
        (a = M()),
        (c = T("div")),
        he(o.$$.fragment),
        (u = M()),
        (h = T("span")),
        (h.textContent = "Load an edited EDITABLE CSV back into this save"),
        (f = M()),
        w && w.c(),
        $(t, "class", "panel-title svelte-krhjkd"),
        $(s, "class", "grid svelte-krhjkd"),
        $(l, "class", "panel-title import-title svelte-krhjkd"),
        $(h, "class", "hint svelte-krhjkd"),
        $(c, "class", "row svelte-krhjkd"),
        $(n, "class", "export-panel svelte-krhjkd"));
    },
    m(y, v) {
      (G(y, n, v), p(n, t), p(n, i), p(n, s));
      for (let k = 0; k < g.length; k += 1) g[k] && g[k].m(s, null);
      (p(n, r),
        p(n, l),
        p(n, a),
        p(n, c),
        fe(o, c, null),
        p(c, u),
        p(c, h),
        p(n, f),
        w && w.m(n, null),
        (d = !0));
    },
    p(y, [v]) {
      if (v & 137) {
        _ = Se(y[3]);
        let R;
        for (R = 0; R < _.length; R += 1) {
          const j = cr(y, _, R);
          g[R]
            ? (g[R].p(j, v), te(g[R], 1))
            : ((g[R] = fr(j)), g[R].c(), te(g[R], 1), g[R].m(s, null));
        }
        for (pt(), R = _.length; R < g.length; R += 1) m(R);
        _t();
      }
      const k = {};
      (v & 2 && (k.disabled = y[1]),
        v & 16777218 && (k.$$scope = { dirty: v, ctx: y }),
        o.$set(k),
        y[2]
          ? w
            ? (w.p(ii(y), v), v & 4 && te(w, 1))
            : ((w = dr(ii(y))), w.c(), te(w, 1), w.m(n, null))
          : w &&
            (pt(),
            ae(w, 1, 1, () => {
              w = null;
            }),
            _t()));
    },
    i(y) {
      if (!d) {
        for (let v = 0; v < _.length; v += 1) te(g[v]);
        (te(o.$$.fragment, y), te(w), (d = !0));
      }
    },
    o(y) {
      g = g.filter(Boolean);
      for (let v = 0; v < g.length; v += 1) ae(g[v]);
      (ae(o.$$.fragment, y), ae(w), (d = !1));
    },
    d(y) {
      (y && H(n), nt(g, y), de(o), w && w.d());
    },
  };
}
function Lf(e, n, t) {
  let i, s;
  (Ie(e, Un, (_) => t(8, (i = _))), Ie(e, ht, (_) => t(2, (s = _))));
  const r = [
    { id: "geojson", label: "GEOJSON", hint: "Map layers (geojson.io, QGIS)" },
    { id: "kml", label: "KML", hint: "Google Earth" },
    { id: "kmz", label: "KMZ", hint: "Google Earth (zipped)" },
    {
      id: "csv-stations",
      label: "STATIONS CSV",
      hint: "Spreadsheet of stations",
    },
    { id: "csv-routes", label: "ROUTES CSV", hint: "Spreadsheet of routes" },
    { id: "csv-tracks", label: "TRACKS CSV", hint: "Spreadsheet of tracks" },
    {
      id: "csv-edit",
      label: "EDITABLE CSV",
      hint: "Names, fares, route settings, owned trains: edit, then IMPORT CSV",
    },
    {
      id: "csv-all",
      label: "ALL DATA CSV",
      hint: "Everything in one CSV (very large, read only)",
    },
  ];
  let l = null,
    a = !1;
  async function c() {
    t(1, (a = !0));
    try {
      const _ = await jc();
      _ && _.errors.length
        ? me(
            `CSV has ${_.errors.length} problem(s); nothing changed`,
            "error",
            5e3,
          )
        : _ && !_.changes.length && me("No changes found in that CSV", "info");
    } catch (_) {
      me(`Import failed: ${_}`, "error", 5e3);
    } finally {
      t(1, (a = !1));
    }
  }
  function o() {
    const _ = Pc();
    me(
      `Applied ${_} change${_ === 1 ? "" : "s"} (not saved yet)`,
      "success",
      4e3,
    );
  }
  const u = (_) => (_ == null || _ === "" ? "(blank)" : String(_));
  async function h(_) {
    t(0, (l = _));
    try {
      (await Zc(_)) && me(`Exported ${_.toUpperCase()}!`, "success");
    } catch (g) {
      me(`Export failed: ${g}`, "error");
    } finally {
      t(0, (l = null));
    }
  }
  const f = (_) => h(_.id),
    d = () => ht.set(null);
  return (
    (e.$$.update = () => {
      e.$$.dirty & 256 && ht.set(null);
    }),
    [l, a, s, r, c, o, u, h, i, f, d]
  );
}
class zf extends De {
  constructor(n) {
    (super(), Fe(this, n, Lf, xf, Le, {}));
  }
}
function Nf(e) {
  let n;
  return {
    c() {
      n = x("COPY");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function Of(e) {
  let n, t, i, s, r, l, a;
  return (
    (i = new Ee({
      props: {
        color: "cyan",
        small: !0,
        $$slots: { default: [Nf] },
        $$scope: { ctx: e },
      },
    })),
    i.$on("click", e[1]),
    {
      c() {
        ((n = T("div")),
          (t = T("div")),
          he(i.$$.fragment),
          (s = M()),
          (r = T("pre")),
          (l = x(e[0])),
          $(t, "class", "actions svelte-1d8004l"),
          $(r, "class", "receipt svelte-1d8004l"),
          $(n, "class", "analysis-panel svelte-1d8004l"));
      },
      m(c, o) {
        (G(c, n, o),
          p(n, t),
          fe(i, t, null),
          p(n, s),
          p(n, r),
          p(r, l),
          (a = !0));
      },
      p(c, [o]) {
        const u = {};
        (o & 256 && (u.$$scope = { dirty: o, ctx: c }),
          i.$set(u),
          (!a || o & 1) && Q(l, c[0]));
      },
      i(c) {
        a || (te(i.$$.fragment, c), (a = !0));
      },
      o(c) {
        (ae(i.$$.fragment, c), (a = !1));
      },
      d(c) {
        (c && H(n), de(i));
      },
    }
  );
}
function Mf(e, n, t) {
  let i, s, r, l, a, c;
  Ie(e, we, (h) => t(6, (c = h)));
  function o() {
    if (!i || !s || !r || !l) return "";
    let h = `
╔══════════════════════════════════════╗
║      METRO SAVEFILE ANALYSIS         ║
╚══════════════════════════════════════╝

────────────── ROUTES ──────────────
  Total Routes:      ${String(i.totalRoutes).padStart(6)}
  Total Trains:      ${String(i.totalTrains).padStart(6)}`;
    if (
      (i.issues.routesWithNoPath.length > 0 &&
        (h += `
  ⚠ No Path:         ${String(i.issues.routesWithNoPath.length).padStart(6)}`),
      i.issues.inactiveRoutes.length > 0 &&
        (h += `
  ⚠ Inactive:        ${String(i.issues.inactiveRoutes.length).padStart(6)}`),
      i.issues.emptyRoutes.length > 0 &&
        (h += `
  ⚠ Empty:           ${String(i.issues.emptyRoutes.length).padStart(6)}`),
      (h += `

────────────── ORPHANS ─────────────
  Orphaned Tracks:   ${String(s.orphanedTrackCount).padStart(6)}
  Orphaned Stations: ${String(s.orphanedStationCount).padStart(6)}
  Track Groups:      ${String(s.trackGroupStats.totalGroups).padStart(6)}
  Fully Orphaned:    ${String(s.trackGroupStats.fullyOrphanedGroups).padStart(6)}

────────────── COVERAGE ────────────
  Total Tracks:      ${String(r.totalTracks).padStart(6)}
  In Routes:         ${String(r.tracksInRoutes).padStart(6)}
  Track Coverage:    ${String(r.trackCoveragePercent).padStart(5)}%

  Total Stations:    ${String(r.totalStations).padStart(6)}
  With Routes:       ${String(r.stationsWithRoutes).padStart(6)}
  Station Coverage:  ${String(r.stationCoveragePercent).padStart(5)}%

─────────── COMPLETENESS ───────────
  Complete Routes:   ${String(l.completeCount).padStart(6)}
  Incomplete:        ${String(l.incompleteCount).padStart(6)}`),
      i.trainsByRoute.length > 0)
    ) {
      h += `

─────────── TOP ROUTES ─────────────`;
      for (const f of i.trainsByRoute.slice(0, 5)) {
        const d = (f.routeName || "Unnamed").slice(0, 18).padEnd(18);
        h += `
  ${d} ${String(f.count).padStart(4)} trains`;
      }
    }
    return (
      (h += `

════════════════════════════════════════
  ANALYSIS COMPLETE
════════════════════════════════════════`),
      h
    );
  }
  async function u() {
    const h = o();
    (await navigator.clipboard.writeText(h),
      me("Copied to clipboard!", "success"));
  }
  return (
    (e.$$.update = () => {
      (e.$$.dirty & 64 && t(5, (i = c ? Sc(c.data) : null)),
        e.$$.dirty & 64 && t(4, (s = c ? $c(c.data) : null)),
        e.$$.dirty & 64 && t(3, (r = c ? Ec(c.data) : null)),
        e.$$.dirty & 64 && t(2, (l = c ? Tc(c.data) : null)),
        e.$$.dirty & 60 && t(0, (a = i && s && r && l ? o() : "")));
    }),
    [a, u, l, r, s, i, c]
  );
}
class Uf extends De {
  constructor(n) {
    (super(), Fe(this, n, Mf, Of, Le, {}));
  }
}
function vr(e) {
  let n,
    t,
    i,
    s,
    r,
    l = e[2].cityCode + "",
    a,
    c,
    o,
    u,
    h,
    f,
    d = e[2].name + "",
    _,
    g,
    m,
    w,
    y,
    v,
    k = e[2].stats.stations + "",
    R,
    j,
    C,
    B,
    E,
    A,
    P = e[2].stats.routes + "",
    Y,
    F,
    I,
    b,
    S,
    L,
    U = e[2].stats.trains + "",
    K,
    V,
    D,
    W,
    N,
    J,
    se = xn(e[2].stats.money) + "",
    z;
  return {
    c() {
      ((n = T("div")),
        (t = T("div")),
        (i = T("span")),
        (i.textContent = "CITY"),
        (s = M()),
        (r = T("span")),
        (a = x(l)),
        (c = M()),
        (o = T("div")),
        (u = T("span")),
        (u.textContent = "NAME"),
        (h = M()),
        (f = T("span")),
        (_ = x(d)),
        (g = M()),
        (m = T("div")),
        (w = T("span")),
        (w.textContent = "STATIONS"),
        (y = M()),
        (v = T("span")),
        (R = x(k)),
        (j = M()),
        (C = T("div")),
        (B = T("span")),
        (B.textContent = "ROUTES"),
        (E = M()),
        (A = T("span")),
        (Y = x(P)),
        (F = M()),
        (I = T("div")),
        (b = T("span")),
        (b.textContent = "TRAINS"),
        (S = M()),
        (L = T("span")),
        (K = x(U)),
        (V = M()),
        (D = T("div")),
        (W = T("span")),
        (W.textContent = "MONEY"),
        (N = M()),
        (J = T("span")),
        (z = x(se)),
        $(i, "class", "stat-label svelte-2bvtp7"),
        $(r, "class", "stat-value svelte-2bvtp7"),
        $(t, "class", "stat svelte-2bvtp7"),
        $(u, "class", "stat-label svelte-2bvtp7"),
        $(f, "class", "stat-value svelte-2bvtp7"),
        $(o, "class", "stat svelte-2bvtp7"),
        $(w, "class", "stat-label svelte-2bvtp7"),
        $(v, "class", "stat-value cyan svelte-2bvtp7"),
        $(m, "class", "stat svelte-2bvtp7"),
        $(B, "class", "stat-label svelte-2bvtp7"),
        $(A, "class", "stat-value magenta svelte-2bvtp7"),
        $(C, "class", "stat svelte-2bvtp7"),
        $(b, "class", "stat-label svelte-2bvtp7"),
        $(L, "class", "stat-value green svelte-2bvtp7"),
        $(I, "class", "stat svelte-2bvtp7"),
        $(W, "class", "stat-label svelte-2bvtp7"),
        $(J, "class", "stat-value yellow svelte-2bvtp7"),
        $(D, "class", "stat svelte-2bvtp7"),
        $(n, "class", "stats-grid svelte-2bvtp7"));
    },
    m(q, re) {
      (G(q, n, re),
        p(n, t),
        p(t, i),
        p(t, s),
        p(t, r),
        p(r, a),
        p(n, c),
        p(n, o),
        p(o, u),
        p(o, h),
        p(o, f),
        p(f, _),
        p(n, g),
        p(n, m),
        p(m, w),
        p(m, y),
        p(m, v),
        p(v, R),
        p(n, j),
        p(n, C),
        p(C, B),
        p(C, E),
        p(C, A),
        p(A, Y),
        p(n, F),
        p(n, I),
        p(I, b),
        p(I, S),
        p(I, L),
        p(L, K),
        p(n, V),
        p(n, D),
        p(D, W),
        p(D, N),
        p(D, J),
        p(J, z));
    },
    p(q, re) {
      (re & 4 && l !== (l = q[2].cityCode + "") && Q(a, l),
        re & 4 && d !== (d = q[2].name + "") && Q(_, d),
        re & 4 && k !== (k = q[2].stats.stations + "") && Q(R, k),
        re & 4 && P !== (P = q[2].stats.routes + "") && Q(Y, P),
        re & 4 && U !== (U = q[2].stats.trains + "") && Q(K, U),
        re & 4 && se !== (se = xn(q[2].stats.money) + "") && Q(z, se));
    },
    d(q) {
      q && H(n);
    },
  };
}
function Ff(e) {
  let n;
  return {
    c() {
      n = x("CLOSE FILE");
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function Df(e) {
  let n,
    t,
    i,
    s,
    r,
    l = e[0]?.toUpperCase() + "",
    a,
    c,
    o,
    u,
    h,
    f,
    d,
    _,
    g,
    m = e[2] && vr(e);
  return (
    (_ = new Ee({
      props: {
        color: "red",
        small: !0,
        $$slots: { default: [Ff] },
        $$scope: { ctx: e },
      },
    })),
    _.$on("click", e[3]),
    {
      c() {
        ((n = T("div")),
          (t = T("div")),
          (i = T("span")),
          (i.textContent = "FILE"),
          (s = M()),
          (r = T("span")),
          (a = x(l)),
          (c = M()),
          (o = T("h3")),
          (u = x(e[1])),
          (h = M()),
          m && m.c(),
          (f = M()),
          (d = T("div")),
          he(_.$$.fragment),
          $(i, "class", "label svelte-2bvtp7"),
          $(r, "class", "format-badge svelte-2bvtp7"),
          $(t, "class", "card-header svelte-2bvtp7"),
          $(o, "class", "filename svelte-2bvtp7"),
          $(d, "class", "actions svelte-2bvtp7"),
          $(n, "class", "info-card svelte-2bvtp7"));
      },
      m(w, y) {
        (G(w, n, y),
          p(n, t),
          p(t, i),
          p(t, s),
          p(t, r),
          p(r, a),
          p(n, c),
          p(n, o),
          p(o, u),
          p(n, h),
          m && m.m(n, null),
          p(n, f),
          p(n, d),
          fe(_, d, null),
          (g = !0));
      },
      p(w, [y]) {
        ((!g || y & 1) && l !== (l = w[0]?.toUpperCase() + "") && Q(a, l),
          (!g || y & 2) && Q(u, w[1]),
          w[2]
            ? m
              ? m.p(w, y)
              : ((m = vr(w)), m.c(), m.m(n, f))
            : m && (m.d(1), (m = null)));
        const v = {};
        (y & 16 && (v.$$scope = { dirty: y, ctx: w }), _.$set(v));
      },
      i(w) {
        g || (te(_.$$.fragment, w), (g = !0));
      },
      o(w) {
        (ae(_.$$.fragment, w), (g = !1));
      },
      d(w) {
        (w && H(n), m && m.d(), de(_));
      },
    }
  );
}
function jf(e, n, t) {
  let i, s, r;
  (Ie(e, Mn, (a) => t(0, (i = a))),
    Ie(e, un, (a) => t(1, (s = a))),
    Ie(e, we, (a) => t(2, (r = a))));
  function l() {
    (Gc(), wi("dropzone"));
  }
  return [i, s, r, l];
}
class Pf extends De {
  constructor(n) {
    (super(), Fe(this, n, jf, Df, Le, {}));
  }
}
function wr(e) {
  let n,
    t = e[0].message + "",
    i;
  return {
    c() {
      ((n = T("div")),
        (i = x(t)),
        $(n, "class", "toast svelte-48m205"),
        $e(n, "success", e[0].type === "success"),
        $e(n, "error", e[0].type === "error"));
    },
    m(s, r) {
      (G(s, n, r), p(n, i));
    },
    p(s, r) {
      (r & 1 && t !== (t = s[0].message + "") && Q(i, t),
        r & 1 && $e(n, "success", s[0].type === "success"),
        r & 1 && $e(n, "error", s[0].type === "error"));
    },
    d(s) {
      s && H(n);
    },
  };
}
function Hf(e) {
  let n,
    t = e[0].message && wr(e);
  return {
    c() {
      (t && t.c(), (n = Si()));
    },
    m(i, s) {
      (t && t.m(i, s), G(i, n, s));
    },
    p(i, [s]) {
      i[0].message
        ? t
          ? t.p(i, s)
          : ((t = wr(i)), t.c(), t.m(n.parentNode, n))
        : t && (t.d(1), (t = null));
    },
    i: be,
    o: be,
    d(i) {
      (i && H(n), t && t.d(i));
    },
  };
}
function Zf(e, n, t) {
  let i;
  return (Ie(e, vi, (s) => t(0, (i = s))), [i]);
}
class Gf extends De {
  constructor(n) {
    (super(), Fe(this, n, Zf, Hf, Le, {}));
  }
}
function Bf(e) {
  let n, t, i, s, r, l, a, c, o, u, h, f, d;
  return (
    (i = new Pf({})),
    (r = new Tf({})),
    (a = new bf({})),
    (o = new zf({})),
    (f = new Uf({})),
    {
      c() {
        ((n = T("div")),
          (t = T("aside")),
          he(i.$$.fragment),
          (s = M()),
          he(r.$$.fragment),
          (l = M()),
          he(a.$$.fragment),
          (c = M()),
          he(o.$$.fragment),
          (u = M()),
          (h = T("section")),
          he(f.$$.fragment),
          $(t, "class", "sidebar svelte-q7fie9"),
          $(h, "class", "main-panel svelte-q7fie9"),
          $(n, "class", "panels svelte-q7fie9"));
      },
      m(_, g) {
        (G(_, n, g),
          p(n, t),
          fe(i, t, null),
          p(t, s),
          fe(r, t, null),
          p(t, l),
          fe(a, t, null),
          p(t, c),
          fe(o, t, null),
          p(n, u),
          p(n, h),
          fe(f, h, null),
          (d = !0));
      },
      i(_) {
        d ||
          (te(i.$$.fragment, _),
          te(r.$$.fragment, _),
          te(a.$$.fragment, _),
          te(o.$$.fragment, _),
          te(f.$$.fragment, _),
          (d = !0));
      },
      o(_) {
        (ae(i.$$.fragment, _),
          ae(r.$$.fragment, _),
          ae(a.$$.fragment, _),
          ae(o.$$.fragment, _),
          ae(f.$$.fragment, _),
          (d = !1));
      },
      d(_) {
        (_ && H(n), de(i), de(r), de(a), de(o), de(f));
      },
    }
  );
}
function Vf(e) {
  let n, t;
  return (
    (n = new of({})),
    {
      c() {
        he(n.$$.fragment);
      },
      m(i, s) {
        (fe(n, i, s), (t = !0));
      },
      i(i) {
        t || (te(n.$$.fragment, i), (t = !0));
      },
      o(i) {
        (ae(n.$$.fragment, i), (t = !1));
      },
      d(i) {
        de(n, i);
      },
    }
  );
}
function kr(e) {
  let n, t, i, s, r, l, a, c;
  function o(d, _) {
    return d[2] ? Yf : d[1] ? Kf : qf;
  }
  let u = o(e),
    h = u(e),
    f = e[1] && yr();
  return {
    c() {
      ((n = T("div")),
        (t = T("button")),
        h.c(),
        (i = M()),
        (s = T("button")),
        (r = x("SAVE AS...")),
        (l = M()),
        f && f.c(),
        $(t, "class", "save-button svelte-q7fie9"),
        (t.disabled = e[2]),
        $e(t, "saving", e[2]),
        $(s, "class", "save-button svelte-q7fie9"),
        (s.disabled = e[2]),
        $(n, "class", "save-bar svelte-q7fie9"),
        $e(n, "modified", e[1]));
    },
    m(d, _) {
      (G(d, n, _),
        p(n, t),
        h.m(t, null),
        p(n, i),
        p(n, s),
        p(s, r),
        p(n, l),
        f && f.m(n, null),
        a || ((c = [Me(t, "click", e[4]), Me(s, "click", e[5])]), (a = !0)));
    },
    p(d, _) {
      (u !== (u = o(d)) && (h.d(1), (h = u(d)), h && (h.c(), h.m(t, null))),
        _ & 4 && (t.disabled = d[2]),
        _ & 4 && $e(t, "saving", d[2]),
        _ & 4 && (s.disabled = d[2]),
        d[1]
          ? f || ((f = yr()), f.c(), f.m(n, null))
          : f && (f.d(1), (f = null)),
        _ & 2 && $e(n, "modified", d[1]));
    },
    d(d) {
      (d && H(n), h.d(), f && f.d(), (a = !1), We(c));
    },
  };
}
function qf(e) {
  let n, t;
  return {
    c() {
      ((n = T("span")),
        (n.textContent = "✓"),
        (t = x(" SAVE FILE")),
        $(n, "class", "save-icon svelte-q7fie9"));
    },
    m(i, s) {
      (G(i, n, s), G(i, t, s));
    },
    d(i) {
      i && (H(n), H(t));
    },
  };
}
function Kf(e) {
  let n, t;
  return {
    c() {
      ((n = T("span")),
        (n.textContent = "●"),
        (t = x(" SAVE CHANGES")),
        $(n, "class", "save-icon pulse svelte-q7fie9"));
    },
    m(i, s) {
      (G(i, n, s), G(i, t, s));
    },
    d(i) {
      i && (H(n), H(t));
    },
  };
}
function Yf(e) {
  let n, t;
  return {
    c() {
      ((n = T("span")),
        (n.textContent = "⟳"),
        (t = x(" SAVING...")),
        $(n, "class", "save-icon spin svelte-q7fie9"));
    },
    m(i, s) {
      (G(i, n, s), G(i, t, s));
    },
    d(i) {
      i && (H(n), H(t));
    },
  };
}
function yr(e) {
  let n;
  return {
    c() {
      ((n = T("span")),
        (n.textContent = "UNSAVED"),
        $(n, "class", "modified-badge svelte-q7fie9"));
    },
    m(t, i) {
      G(t, n, i);
    },
    d(t) {
      t && H(n);
    },
  };
}
function Wf(e) {
  let n, t, i, s, r, l, a, c, o, u, h, f, d, _;
  i = new Fa({});
  const g = [Vf, Bf],
    m = [];
  function w(v, k) {
    return v[0] === "dropzone" ? 0 : 1;
  }
  ((l = w(e)), (a = m[l] = g[l](e)));
  let y = e[0] === "editor" && kr(e);
  return (
    (h = new Pa({})),
    (d = new Gf({})),
    {
      c() {
        ((n = T("main")),
          (t = T("header")),
          he(i.$$.fragment),
          (s = M()),
          (r = T("div")),
          a.c(),
          (c = M()),
          y && y.c(),
          (o = M()),
          (u = T("footer")),
          he(h.$$.fragment),
          (f = M()),
          he(d.$$.fragment),
          $(t, "class", "svelte-q7fie9"),
          $(r, "class", "content svelte-q7fie9"),
          $(u, "class", "svelte-q7fie9"),
          $(n, "class", "app scanlines svelte-q7fie9"));
      },
      m(v, k) {
        (G(v, n, k),
          p(n, t),
          fe(i, t, null),
          p(n, s),
          p(n, r),
          m[l].m(r, null),
          p(n, c),
          y && y.m(n, null),
          p(n, o),
          p(n, u),
          fe(h, u, null),
          p(n, f),
          fe(d, n, null),
          (_ = !0));
      },
      p(v, [k]) {
        let R = l;
        ((l = w(v)),
          l !== R &&
            (pt(),
            ae(m[R], 1, 1, () => {
              m[R] = null;
            }),
            _t(),
            (a = m[l]),
            a || ((a = m[l] = g[l](v)), a.c()),
            te(a, 1),
            a.m(r, null)),
          v[0] === "editor"
            ? y
              ? y.p(v, k)
              : ((y = kr(v)), y.c(), y.m(n, o))
            : y && (y.d(1), (y = null)));
      },
      i(v) {
        _ ||
          (te(i.$$.fragment, v),
          te(a),
          te(h.$$.fragment, v),
          te(d.$$.fragment, v),
          (_ = !0));
      },
      o(v) {
        (ae(i.$$.fragment, v),
          ae(a),
          ae(h.$$.fragment, v),
          ae(d.$$.fragment, v),
          (_ = !1));
      },
      d(v) {
        (v && H(n), de(i), m[l].d(), y && y.d(), de(h), de(d));
      },
    }
  );
}
function Jf(e, n, t) {
  let i, s, r;
  (Ie(e, wa, (o) => t(0, (i = o))),
    Ie(e, Rc, (o) => t(1, (s = o))),
    Ie(e, bi, (o) => t(2, (r = o))));
  async function l(o = !1) {
    try {
      (await (o ? ba() : Jc())) &&
        me("Save file written successfully!", "success");
    } catch (u) {
      me(`Failed to save: ${u}`, "error");
    }
  }
  return [i, s, r, l, () => l(!1), () => l(!0)];
}
class Xf extends De {
  constructor(n) {
    (super(), Fe(this, n, Jf, Wf, Le, {}));
  }
}
new Xf({ target: document.getElementById("app") });
