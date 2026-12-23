(function () {
  const t = document.createElement("link").relList;
  if (t && t.supports && t.supports("modulepreload")) return;
  for (const i of document.querySelectorAll('link[rel="modulepreload"]')) s(i);
  new MutationObserver((i) => {
    for (const a of i)
      if (a.type === "childList")
        for (const o of a.addedNodes)
          o.tagName === "LINK" && o.rel === "modulepreload" && s(o);
  }).observe(document, { childList: !0, subtree: !0 });
  function l(i) {
    const a = {};
    return (
      i.integrity && (a.integrity = i.integrity),
      i.referrerPolicy && (a.referrerPolicy = i.referrerPolicy),
      i.crossOrigin === "use-credentials"
        ? (a.credentials = "include")
        : i.crossOrigin === "anonymous"
          ? (a.credentials = "omit")
          : (a.credentials = "same-origin"),
      a
    );
  }
  function s(i) {
    if (i.ep) return;
    i.ep = !0;
    const a = l(i);
    fetch(i.href, a);
  }
})();
function Pe() {}
function ol(e) {
  return e();
}
function it() {
  return Object.create(null);
}
function Ee(e) {
  e.forEach(ol);
}
function rl(e) {
  return typeof e == "function";
}
function fl(e, t) {
  return e != e
    ? t == t
    : e !== t || (e && typeof e == "object") || typeof e == "function";
}
function zl(e) {
  return Object.keys(e).length === 0;
}
function Gl(e, ...t) {
  if (e == null) {
    for (const s of t) s(void 0);
    return Pe;
  }
  const l = e.subscribe(...t);
  return l.unsubscribe ? () => l.unsubscribe() : l;
}
function Wl(e, t, l) {
  e.$$.on_destroy.push(Gl(t, l));
}
function n(e, t) {
  e.appendChild(t);
}
function A(e, t, l) {
  e.insertBefore(t, l || null);
}
function C(e) {
  e.parentNode && e.parentNode.removeChild(e);
}
function Fe(e, t) {
  for (let l = 0; l < e.length; l += 1) e[l] && e[l].d(t);
}
function u(e) {
  return document.createElement(e);
}
function je(e) {
  return document.createElementNS("http://www.w3.org/2000/svg", e);
}
function h(e) {
  return document.createTextNode(e);
}
function L() {
  return h(" ");
}
function nt() {
  return h("");
}
function Y(e, t, l, s) {
  return (e.addEventListener(t, l, s), () => e.removeEventListener(t, l, s));
}
function r(e, t, l) {
  l == null
    ? e.removeAttribute(t)
    : e.getAttribute(t) !== l && e.setAttribute(t, l);
}
function ul(e) {
  let t;
  return {
    p(...l) {
      ((t = l), t.forEach((s) => e.push(s)));
    },
    r() {
      t.forEach((l) => e.splice(e.indexOf(l), 1));
    },
  };
}
function Ae(e) {
  return e === "" ? null : +e;
}
function Xl(e) {
  return Array.from(e.childNodes);
}
function j(e, t) {
  ((t = "" + t), e.data !== t && (e.data = t));
}
function Z(e, t) {
  e.value = t ?? "";
}
function at(e, t, l, s) {
  l == null ? e.style.removeProperty(t) : e.style.setProperty(t, l, "");
}
function Ge(e, t, l) {
  for (let s = 0; s < e.options.length; s += 1) {
    const i = e.options[s];
    if (i.__value === t) {
      i.selected = !0;
      return;
    }
  }
  (!l || t !== void 0) && (e.selectedIndex = -1);
}
function Be(e) {
  const t = e.querySelector(":checked");
  return t && t.__value;
}
function ot(e, t, l) {
  e.classList.toggle(t, !!l);
}
let st;
function Ve(e) {
  st = e;
}
const Ye = [],
  rt = [];
let qe = [];
const ft = [],
  Hl = Promise.resolve();
let et = !1;
function Jl() {
  et || ((et = !0), Hl.then(cl));
}
function Xe(e) {
  qe.push(e);
}
const xe = new Set();
let He = 0;
function cl() {
  if (He !== 0) return;
  const e = st;
  do {
    try {
      for (; He < Ye.length; ) {
        const t = Ye[He];
        (He++, Ve(t), Yl(t.$$));
      }
    } catch (t) {
      throw ((Ye.length = 0), (He = 0), t);
    }
    for (Ve(null), Ye.length = 0, He = 0; rt.length; ) rt.pop()();
    for (let t = 0; t < qe.length; t += 1) {
      const l = qe[t];
      xe.has(l) || (xe.add(l), l());
    }
    qe.length = 0;
  } while (Ye.length);
  for (; ft.length; ) ft.pop()();
  ((et = !1), xe.clear(), Ve(e));
}
function Yl(e) {
  if (e.fragment !== null) {
    (e.update(), Ee(e.before_update));
    const t = e.dirty;
    ((e.dirty = [-1]),
      e.fragment && e.fragment.p(e.ctx, t),
      e.after_update.forEach(Xe));
  }
}
function ql(e) {
  const t = [],
    l = [];
  (qe.forEach((s) => (e.indexOf(s) === -1 ? t.push(s) : l.push(s))),
    l.forEach((s) => s()),
    (qe = t));
}
const Kl = new Set();
function Vl(e, t) {
  e && e.i && (Kl.delete(e), e.i(t));
}
function ye(e) {
  return e?.length !== void 0 ? e : Array.from(e);
}
function Ql(e, t, l) {
  const { fragment: s, after_update: i } = e.$$;
  (s && s.m(t, l),
    Xe(() => {
      const a = e.$$.on_mount.map(ol).filter(rl);
      (e.$$.on_destroy ? e.$$.on_destroy.push(...a) : Ee(a),
        (e.$$.on_mount = []));
    }),
    i.forEach(Xe));
}
function Zl(e, t) {
  const l = e.$$;
  l.fragment !== null &&
    (ql(l.after_update),
    Ee(l.on_destroy),
    l.fragment && l.fragment.d(t),
    (l.on_destroy = l.fragment = null),
    (l.ctx = []));
}
function Dl(e, t) {
  (e.$$.dirty[0] === -1 && (Ye.push(e), Jl(), e.$$.dirty.fill(0)),
    (e.$$.dirty[(t / 31) | 0] |= 1 << (t % 31)));
}
function Bl(e, t, l, s, i, a, o = null, f = [-1]) {
  const c = st;
  Ve(e);
  const p = (e.$$ = {
    fragment: null,
    ctx: [],
    props: a,
    update: Pe,
    not_equal: i,
    bound: it(),
    on_mount: [],
    on_destroy: [],
    on_disconnect: [],
    before_update: [],
    after_update: [],
    context: new Map(t.context || (c ? c.$$.context : [])),
    callbacks: it(),
    dirty: f,
    skip_bound: !1,
    root: t.target || c.$$.root,
  });
  o && o(p.root);
  let d = !1;
  if (
    ((p.ctx = l
      ? l(e, t.props || {}, (_, v, ...b) => {
          const w = b.length ? b[0] : v;
          return (
            p.ctx &&
              i(p.ctx[_], (p.ctx[_] = w)) &&
              (!p.skip_bound && p.bound[_] && p.bound[_](w), d && Dl(e, _)),
            v
          );
        })
      : []),
    p.update(),
    (d = !0),
    Ee(p.before_update),
    (p.fragment = s ? s(p.ctx) : !1),
    t.target)
  ) {
    if (t.hydrate) {
      const _ = Xl(t.target);
      (p.fragment && p.fragment.l(_), _.forEach(C));
    } else p.fragment && p.fragment.c();
    (t.intro && Vl(e.$$.fragment), Ql(e, t.target, t.anchor), cl());
  }
  Ve(c);
}
class $l {
  $$ = void 0;
  $$set = void 0;
  $destroy() {
    (Zl(this, 1), (this.$destroy = Pe));
  }
  $on(t, l) {
    if (!rl(l)) return Pe;
    const s = this.$$.callbacks[t] || (this.$$.callbacks[t] = []);
    return (
      s.push(l),
      () => {
        const i = s.indexOf(l);
        i !== -1 && s.splice(i, 1);
      }
    );
  }
  $set(t) {
    this.$$set &&
      !zl(t) &&
      ((this.$$.skip_bound = !0), this.$$set(t), (this.$$.skip_bound = !1));
  }
}
const xl = "4";
typeof window < "u" &&
  (window.__svelte || (window.__svelte = { v: new Set() })).v.add(xl);
function en(e, t, l, s) {
  if (typeof t == "function" ? e !== t || !s : !t.has(e))
    throw new TypeError(
      "Cannot read private member from an object whose class did not declare it",
    );
  return l === "m" ? s : l === "a" ? s.call(e) : s ? s.value : t.get(e);
}
function tn(e, t, l, s, i) {
  if (typeof t == "function" ? e !== t || !0 : !t.has(e))
    throw new TypeError(
      "Cannot write private member to an object whose class did not declare it",
    );
  return (t.set(e, l), l);
}
var $e;
async function Ie(e, t = {}, l) {
  return window.__TAURI_INTERNALS__.invoke(e, t, l);
}
class ln {
  get rid() {
    return en(this, $e, "f");
  }
  constructor(t) {
    ($e.set(this, void 0), tn(this, $e, t));
  }
  async close() {
    return Ie("plugin:resources|close", { rid: this.rid });
  }
}
$e = new WeakMap();
var ut;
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
})(ut || (ut = {}));
var ct;
(function (e) {
  ((e[(e.Start = 0)] = "Start"),
    (e[(e.Current = 1)] = "Current"),
    (e[(e.End = 2)] = "End"));
})(ct || (ct = {}));
function nn(e) {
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
function sn(e) {
  const t = new Uint8ClampedArray(e),
    l = t.byteLength;
  let s = 0;
  for (let i = 0; i < l; i++) {
    const a = t[i];
    ((s *= 256), (s += a));
  }
  return s;
}
class an extends ln {
  async read(t) {
    if (t.byteLength === 0) return 0;
    const l = await Ie("plugin:fs|read", { rid: this.rid, len: t.byteLength }),
      s = sn(l.slice(-8)),
      i = l instanceof ArrayBuffer ? new Uint8Array(l) : l;
    return (t.set(i.slice(0, i.length - 8)), s === 0 ? null : s);
  }
  async seek(t, l) {
    return await Ie("plugin:fs|seek", { rid: this.rid, offset: t, whence: l });
  }
  async stat() {
    const t = await Ie("plugin:fs|fstat", { rid: this.rid });
    return nn(t);
  }
  async truncate(t) {
    await Ie("plugin:fs|ftruncate", { rid: this.rid, len: t });
  }
  async write(t) {
    return await Ie("plugin:fs|write", { rid: this.rid, data: t });
  }
}
async function on(e, t) {
  if (e instanceof URL && e.protocol !== "file:")
    throw new TypeError("Must be a file URL.");
  const l = await Ie("plugin:fs|open", {
    path: e instanceof URL ? e.toString() : e,
    options: t,
  });
  return new an(l);
}
async function _l(e, t) {
  if (e instanceof URL && e.protocol !== "file:")
    throw new TypeError("Must be a file URL.");
  const l = await Ie("plugin:fs|read_file", {
    path: e instanceof URL ? e.toString() : e,
    options: t,
  });
  return l instanceof ArrayBuffer ? new Uint8Array(l) : Uint8Array.from(l);
}
async function rn(e, t, l) {
  if (e instanceof URL && e.protocol !== "file:")
    throw new TypeError("Must be a file URL.");
  if (t instanceof ReadableStream) {
    const s = await on(e, { read: !1, create: !0, write: !0, ...l }),
      i = t.getReader();
    try {
      for (;;) {
        const { done: a, value: o } = await i.read();
        if (a) break;
        await s.write(o);
      }
    } finally {
      (i.releaseLock(), await s.close());
    }
  } else
    await Ie("plugin:fs|write_file", t, {
      headers: {
        path: encodeURIComponent(e instanceof URL ? e.toString() : e),
        options: JSON.stringify(l),
      },
    });
}
async function pl(e = {}) {
  return (
    typeof e == "object" && Object.freeze(e),
    await Ie("plugin:dialog|open", { options: e })
  );
}
async function fn(e = {}) {
  return (
    typeof e == "object" && Object.freeze(e),
    await Ie("plugin:dialog|save", { options: e })
  );
}
async function un() {
  const e = await pl({
    multiple: !1,
    filters: [{ name: "Subway Builder save", extensions: ["metro"] }],
  });
  return !e || Array.isArray(e) ? null : { path: e };
}
async function cn() {
  const e = await pl({
    multiple: !1,
    filters: [
      { name: "Overpass JSON export", extensions: ["json", "geojson", "txt"] },
    ],
  });
  return !e || Array.isArray(e) ? null : { path: e };
}
function _t(e, t = 0, l = 0, s = 0) {
  const i = e === null ? "{{bbox}}" : `${e},${t},${l},${s}`;
  // 1.7.0: everything rail in the area. Track of every kind (yards, sidings, trams, funiculars, preserved
  // and disused lines, lines being built), all railway points, platforms, every route with all of its stops
  // and track, and the relations that tie stations and routes together.
  return `[out:json][timeout:300][maxsize:1073741824];
(
  way["railway"]["railway"!~"^(abandoned|razed|dismantled|proposed)$"](${i});
  way["public_transport"="platform"](${i});
  node["railway"](${i});
  node["public_transport"][~"^(train|subway|light_rail|tram|monorail|funicular)$"~"^yes$"](${i});
  relation["railway"](${i});
  relation["public_transport"="platform"](${i});
)->.rail;
relation["route"~"^(train|subway|light_rail|monorail|tram|funicular|railway|tracks)$"](${i})->.routes;
(
  way(r.routes)(${i});
  node(r.routes)(${i});
)->.members;
(
  relation(bn.rail)["public_transport"="stop_area"];
  relation(br.routes)["type"="route_master"];
)->.groups;
(.rail; .routes; .members; .groups;);
out geom;`;
}
async function _n(e) {
  const t = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "data=" + encodeURIComponent(e),
  });
  if (!t.ok)
    throw new Error(
      `Overpass answered ${t.status}. It may be busy; try again in a minute, or use overpass-turbo.eu and open the export.`,
    );
  return t.text();
}
async function pn(t) {
  const l = await fn({
    defaultPath: t.endsWith(".metro") ? t : t + ".metro",
    filters: [{ name: "Subway Builder save", extensions: ["metro"] }],
  });
  return l || null;
}
// Line Tracer 1.6.0: the engine no longer runs inside this window (whose JavaScript memory is
// capped at about 4 GB). The app runs it as a separate process; this object stands in for the
// old Worker so the rest of the window code is unchanged.
function ltEncode(msg) {
  return JSON.stringify(msg, function (k, v) {
    if (typeof v === "number") return Number.isFinite(v) ? v : { __lt: "num", v: String(v) };
    if (v === undefined) return { __lt: "undef" };
    if (v instanceof Map) return { __lt: "map", v: [...v] };
    if (v instanceof Set) return { __lt: "set", v: [...v] };
    if (ArrayBuffer.isView(v) && !(v instanceof DataView)) return { __lt: "ta", t: v.constructor.name, v: Array.from(v) };
    return v;
  });
}
function ltDecode(line) {
  return JSON.parse(line, function (k, v) {
    if (v && typeof v === "object" && typeof v.__lt === "string") {
      switch (v.__lt) {
        case "num": return Number(v.v);
        case "undef": return undefined;
        case "map": return new Map(v.v);
        case "set": return new Set(v.v);
        case "ta": return new globalThis[v.t](v.v);
      }
    }
    return v;
  });
}
class EngineProxy {
  constructor() {
    this.onmessage = null;
    this.pending = new Set();
    this.dead = false;
    const T = window.__TAURI__;
    this.ready = (async () => {
      this.unlisten = await T.event.listen("engine", (ev) => {
        if (this.dead || ev.payload.gen !== this.gen) return;
        if (ev.payload.exited) {
          const why = ev.payload.message || "The tracing engine stopped unexpectedly.";
          for (const id of [...this.pending]) this.deliver({ type: "error", id, message: why });
          return;
        }
        let m;
        try { m = ltDecode(ev.payload.line); } catch { return; }
        if (m.type === "ready") return;
        if (m.type !== "progress") this.pending.delete(m.id);
        this.deliver(m);
      });
      this.gen = await T.core.invoke("engine_start");
    })();
  }
  deliver(m) { this.onmessage && this.onmessage({ data: m }); }
  postMessage(m) {
    this.pending.add(m.id);
    this.ready
      .then(() => window.__TAURI__.core.invoke("engine_send", { line: ltEncode(m) }))
      .catch((e) => { this.pending.delete(m.id); this.deliver({ type: "error", id: m.id, message: String(e?.message ?? e) }); });
  }
  terminate() {
    this.dead = true;
    this.ready.then(() => this.unlisten && this.unlisten());
    this.ready.then(() => window.__TAURI__.core.invoke("engine_stop", { gen: this.gen })).catch(() => {});
  }
}
function hl(e) {
  return new EngineProxy();
}
const Je = [];
function hn(e, t = Pe) {
  let l;
  const s = new Set();
  function i(f) {
    if (fl(e, f) && ((e = f), l)) {
      const c = !Je.length;
      for (const p of s) (p[1](), Je.push(p, e));
      if (c) {
        for (let p = 0; p < Je.length; p += 2) Je[p][0](Je[p + 1]);
        Je.length = 0;
      }
    }
  }
  function a(f) {
    i(f(e));
  }
  function o(f, c = Pe) {
    const p = [f, c];
    return (
      s.add(p),
      s.size === 1 && (l = t(i, a) || Pe),
      f(e),
      () => {
        (s.delete(p), s.size === 0 && l && (l(), (l = null)));
      }
    );
  }
  return { set: i, update: a, subscribe: o };
}
const Ke = hn(null),
  dn = {
    planAll: [
      ["Indexing the data", 0.03],
      ["Tracing routes", 0.12],
      ["Finding shared track", 0.5],
      ["Planning stations and stretches", 0.35],
    ],
    generateAll: [
      ["Building track", 0.9],
      ["Finding level crossings", 0.08],
      ["Grouping interchange stations", 0.02],
    ],
    write: [
      ["Building track", 0.73],
      ["Finding level crossings", 0.06],
      ["Grouping interchange stations", 0.01],
      ["Writing the save", 0.1],
      ["Simplifying track", 0.1],
    ],
  };
let Qe = new hl(),
  bn = 1;
const Ze = new Map();
let tt = null,
  lt = null;
function dl(e) {
  e.onmessage = (t) => {
    const l = t.data,
      s = Ze.get(l.id);
    if (s) {
      if (l.type === "progress") {
        let i;
        const a = dn[s.kind];
        if (s.network && a) {
          let f = 0,
            c = 0;
          for (const [d, _] of a) {
            if (d === l.stage) {
              c = _;
              break;
            }
            f += _;
          }
          i = a.some(([d]) => d === l.stage)
            ? Math.min(0.99, f + c * (l.total ? l.done / l.total : 0))
            : 0;
        } else i = l.total ? l.done / l.total : 0;
        const o = (Date.now() - s.startedAt) / 1e3;
        Ke.set({
          stage: l.stage,
          done: l.done,
          total: l.total,
          startedAt: s.startedAt,
          percent: i,
          etaS: i > 0.05 && o > 3 ? (o * (1 - i)) / i : null,
        });
        return;
      }
      (Ze.delete(l.id),
        Ke.set(null),
        l.type === "error"
          ? s.reject(new Error(l.message))
          : s.resolve(l.result));
    }
  };
}
dl(Qe);
function Re(e, t = {}, l = {}) {
  const s = bn++;
  return (
    (e === "loadOsmFile" || e === "fetchOsm") && (tt = t),
    e === "loadBaseFile" && (lt = t.path),
    new Promise((i, a) => {
      (Ze.set(s, {
        resolve: i,
        reject: a,
        startedAt: Date.now(),
        network: !!l.network,
        kind: e,
      }),
        l.network &&
          Ke.set({
            stage: "Starting",
            done: 0,
            total: 1,
            startedAt: Date.now(),
            percent: 0,
            etaS: null,
          }));
      const o = [];
      Qe.postMessage({ id: s, type: e, ...t }, o);
    })
  );
}
async function mn() {
  Qe.terminate();
  for (const t of Ze.values()) t.reject(new Error("Cancelled."));
  (Ze.clear(),
    (Qe = new hl()),
    dl(Qe),
    Ke.set({
      stage: "Cancelled, reloading the data",
      done: 0,
      total: 1,
      startedAt: Date.now(),
      percent: 0,
      etaS: null,
    }));
  const e = [];
  (lt && e.push(Re("loadBaseFile", { path: lt })),
    tt && e.push(Re("loadOsmFile", { path: tt.path ?? tt.lastPath })),
    await Promise.allSettled(e),
    Ke.set(null));
}
const vn = {
    trackType: "auto",
    drivingSide: "left",
    spacing: 0,
    maxGrade: 2.4,
    bridgeLevel: 5,
    tunnelLevel: -5,
    crossingClearance: 5,
    defaultStationLength: 100,
    minStationLength: 60,
    maxStationLength: 400,
    carLength: 20,
    centreOnPlatforms: !0,
    scissorsAtEnds: !0,
    smoothing: 8,
    maxTrackLength: 300,
  },
  ze = {
    "heavy-metro": {
      label: "Heavy metro",
      spacing: 1.435 + 3.81,
      minTurnRadius: 29,
      maxSlope: 5.5,
    },
    "light-rail": {
      label: "Light rail",
      spacing: 1.435 + 3.22,
      minTurnRadius: 25,
      maxSlope: 7,
    },
    "commuter-rail": {
      label: "Commuter rail (electrified)",
      spacing: 1.435 + 4.27,
      minTurnRadius: 88,
      maxSlope: 3.5,
    },
    "commuter-rail-diesel": {
      label: "Commuter rail (not electrified)",
      spacing: 1.435 + 4.27,
      minTurnRadius: 88,
      maxSlope: 3.5,
    },
  };
function gn(e) {
  return e
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[‐‑–—-]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map((l) => l[0].toUpperCase() + l.slice(1))
    .join(" ");
}
function yn(e) {
  const t = ze[e.trackType]?.minTurnRadius ?? 0;
  return Math.max(40, Math.ceil(Math.PI * Math.sqrt((e.spacing * t) / 2)));
}
function pt(e, t, l) {
  const s = e.slice();
  return ((s[91] = t[l]), s);
}
function ht(e, t, l) {
  const s = e.slice();
  s[94] = t[l];
  const i = s[27].P(s[94].coords);
  return ((s[95] = i), s);
}
function dt(e, t, l) {
  const s = e.slice();
  return ((s[98] = t[l]), s);
}
function bt(e, t, l) {
  const s = e.slice();
  return ((s[91] = t[l]), (s[101] = t), (s[102] = l), s);
}
function mt(e, t, l) {
  const s = e.slice();
  return ((s[94] = t[l]), (s[103] = t), (s[104] = l), s);
}
function vt(e, t, l) {
  const s = e.slice();
  return ((s[98] = t[l]), s);
}
function gt(e, t, l) {
  const s = e.slice();
  return ((s[107] = t[l]), s);
}
function yt(e, t, l) {
  const s = e.slice();
  return ((s[110] = t[l]), s);
}
function kt(e, t, l) {
  const s = e.slice();
  return ((s[113] = t[l][0]), (s[114] = t[l][1]), s);
}
function wt(e, t, l) {
  const s = e.slice();
  return ((s[94] = t[l]), (s[120] = l), s);
}
function Lt(e, t, l) {
  const s = e.slice();
  return ((s[94] = t[l]), (s[120] = l), s);
}
function St(e, t, l) {
  const s = e.slice();
  return ((s[110] = t[l]), s);
}
function Ct(e, t, l) {
  const s = e.slice();
  return ((s[110] = t[l]), (s[117] = t), (s[118] = l), s);
}
function At(e) {
  let t,
    l = e[3].name + "",
    s,
    i,
    a = e[3].city + "",
    o,
    f,
    c = e[3].stations + "",
    p,
    d,
    _ = e[3].tracks + "",
    v,
    b,
    w = e[3].routes + "",
    k,
    O,
    m,
    E,
    G,
    R,
    I,
    g,
    S,
    T,
    y,
    F,
    J;
  return (
    (y = ul(e[44][1])),
    {
      c() {
        ((t = u("p")),
          (s = h(l)),
          (i = h(" (")),
          (o = h(a)),
          (f = h("): ")),
          (p = h(c)),
          (d = h(" stations, ")),
          (v = h(_)),
          (b = h(" tracks, ")),
          (k = h(w)),
          (O = h(" routes")),
          (m = L()),
          (E = u("label")),
          (G = u("input")),
          (R = h(" New save with only this line (city and settings kept)")),
          (I = L()),
          (g = u("label")),
          (S = u("input")),
          (T = h(
            " Add the line to this save (crossings with existing track are grade separated)",
          )),
          r(t, "class", "info svelte-fyc9b2"),
          r(G, "type", "radio"),
          (G.__value = "fresh"),
          Z(G, G.__value),
          r(G, "class", "svelte-fyc9b2"),
          r(E, "class", "svelte-fyc9b2"),
          r(S, "type", "radio"),
          (S.__value = "add"),
          Z(S, S.__value),
          r(S, "class", "svelte-fyc9b2"),
          r(g, "class", "svelte-fyc9b2"),
          y.p(G, S));
      },
      m(te, z) {
        (A(te, t, z),
          n(t, s),
          n(t, i),
          n(t, o),
          n(t, f),
          n(t, p),
          n(t, d),
          n(t, v),
          n(t, b),
          n(t, k),
          n(t, O),
          A(te, m, z),
          A(te, E, z),
          n(E, G),
          (G.checked = G.__value === e[4]),
          n(E, R),
          A(te, I, z),
          A(te, g, z),
          n(g, S),
          (S.checked = S.__value === e[4]),
          n(g, T),
          F ||
            ((J = [Y(G, "change", e[43]), Y(S, "change", e[45])]), (F = !0)));
      },
      p(te, z) {
        (z[0] & 8 && l !== (l = te[3].name + "") && j(s, l),
          z[0] & 8 && a !== (a = te[3].city + "") && j(o, a),
          z[0] & 8 && c !== (c = te[3].stations + "") && j(p, c),
          z[0] & 8 && _ !== (_ = te[3].tracks + "") && j(v, _),
          z[0] & 8 && w !== (w = te[3].routes + "") && j(k, w),
          z[0] & 16 && (G.checked = G.__value === te[4]),
          z[0] & 16 && (S.checked = S.__value === te[4]));
      },
      d(te) {
        (te && (C(t), C(m), C(E), C(I), C(g)), y.r(), (F = !1), Ee(J));
      },
    }
  );
}
function Tt(e) {
  let t,
    l,
    s,
    i = e[5].length + "",
    a,
    o;
  return {
    c() {
      ((t = u("p")),
        (l = h(e[6])),
        (s = h(": ")),
        (a = h(i)),
        (o = h(" routes")),
        r(t, "class", "info svelte-fyc9b2"));
    },
    m(f, c) {
      (A(f, t, c), n(t, l), n(t, s), n(t, a), n(t, o));
    },
    p(f, c) {
      (c[0] & 64 && j(l, f[6]),
        c[0] & 32 && i !== (i = f[5].length + "") && j(a, i));
    },
    d(f) {
      f && C(t);
    },
  };
}
function Ot(e) {
  let dsRow, dsText, dsL, dsLi, dsLt, dsR, dsRi, dsRt, dsNote;
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c,
    p,
    d,
    _,
    v,
    b,
    w,
    k,
    O,
    m,
    E,
    G,
    R,
    I,
    g,
    S,
    T,
    y,
    F,
    J,
    te,
    z,
    _e,
    ie,
    ke,
    ge,
    Se,
    ae,
    be,
    q,
    le,
    re,
    ue,
    V,
    K,
    Q,
    P,
    H,
    fe,
    me,
    ne,
    oe,
    ce,
    pe,
    he,
    se,
    M,
    $,
    W,
    de;
  function D(X, N) {
    return X[15] === "all" ? wn : kn;
  }
  let Te = D(e),
    Oe = Te(e),
    Ne = ye(Object.entries(ze)),
    we = [];
  for (let X = 0; X < Ne.length; X += 1) we[X] = jt(kt(e, Ne, X));
  function Ce(X, N) {
    return X[15] === "all" ? Sn : Ln;
  }
  let Me = Ce(e),
    ve = Me(e);
  return (
    ($ = ul(e[44][0])),
    {
      c() {
        ((t = u("div")),
          (l = u("h2")),
          (l.textContent = "3. Line and stations"),
          (s = L()),
          (i = u("div")),
          (a = u("label")),
          (o = u("input")),
          (f = h(" One line")),
          (c = L()),
          (p = u("label")),
          (d = u("input")),
          (_ = h(" Every line in the data")),
          (v = L()),
          Oe.c(),
          (b = L()),
          (dsRow = u("div")),
          (dsText = u("span")),
          (dsText.textContent = "Trains run on the:"),
          (dsL = u("label")),
          (dsLi = u("input")),
          (dsLt = h(" Left")),
          (dsR = u("label")),
          (dsRi = u("input")),
          (dsRt = h(" Right")),
          (dsNote = u("div")),
          (dsNote.textContent =
            "Seen in the direction of travel. Set from your save when you open it, so check it is right for this line."),
          (w = u("details")),
          (k = u("summary")),
          (k.textContent = "Track and station settings"),
          (O = L()),
          (m = u("div")),
          (E = u("label")),
          (G = h(`Track type
                `)),
          (R = u("select")),
          (I = u("option")),
          (I.textContent = "Automatic (from the OSM route)"));
        for (let X = 0; X < we.length; X += 1) we[X].c();
        ((g = L()),
          (S = u("label")),
          (T = h("Max grade (%) ")),
          (y = u("input")),
          (F = L()),
          (J = u("label")),
          (te = h("Default station length (m) ")),
          (z = u("input")),
          (_e = L()),
          (ie = u("label")),
          (ke = h("Smoothing (m) ")),
          (ge = u("input")),
          (Se = L()),
          (ae = u("label")),
          (be = h("Bridge level (m) ")),
          (q = u("input")),
          (le = L()),
          (re = u("label")),
          (ue = h("Tunnel level (m) ")),
          (V = u("input")),
          (K = L()),
          (Q = u("label")),
          (P = h("Crossing clearance (m) ")),
          (H = u("input")),
          (fe = L()),
          (me = u("label")),
          (ne = u("input")),
          (oe = h(" Centre stations on real platforms")),
          (ce = L()),
          (pe = u("label")),
          (he = u("input")),
          (se = h(" Scissors crossover at both ends")),
          (M = L()),
          ve.c(),
          r(l, "class", "svelte-fyc9b2"),
          r(o, "type", "radio"),
          (o.__value = "one"),
          Z(o, o.__value),
          r(o, "class", "svelte-fyc9b2"),
          r(a, "class", "check svelte-fyc9b2"),
          r(d, "type", "radio"),
          (d.__value = "all"),
          Z(d, d.__value),
          r(d, "class", "svelte-fyc9b2"),
          r(p, "class", "check svelte-fyc9b2"),
          r(i, "class", "row svelte-fyc9b2"),
          r(dsRow, "class", "row svelte-fyc9b2"),
          r(dsText, "class", "svelte-fyc9b2"),
          r(dsNote, "class", "dim small svelte-fyc9b2"),
          r(dsL, "class", "check svelte-fyc9b2"),
          r(dsR, "class", "check svelte-fyc9b2"),
          r(dsLi, "type", "radio"),
          r(dsLi, "name", "driving-side"),
          r(dsLi, "class", "svelte-fyc9b2"),
          Z(dsLi, "left"),
          r(dsRi, "type", "radio"),
          r(dsRi, "name", "driving-side"),
          r(dsRi, "class", "svelte-fyc9b2"),
          Z(dsRi, "right"),
          r(k, "class", "svelte-fyc9b2"),
          (I.__value = "auto"),
          Z(I, I.__value),
          r(R, "class", "svelte-fyc9b2"),
          e[13].trackType === void 0 && Xe(() => e[60].call(R)),
          r(E, "class", "svelte-fyc9b2"),
          r(y, "type", "number"),
          r(y, "step", "0.1"),
          r(y, "class", "svelte-fyc9b2"),
          r(S, "class", "svelte-fyc9b2"),
          r(z, "type", "number"),
          r(z, "class", "svelte-fyc9b2"),
          r(J, "class", "svelte-fyc9b2"),
          r(ge, "type", "number"),
          r(ge, "class", "svelte-fyc9b2"),
          r(ie, "class", "svelte-fyc9b2"),
          r(q, "type", "number"),
          r(q, "class", "svelte-fyc9b2"),
          r(ae, "class", "svelte-fyc9b2"),
          r(V, "type", "number"),
          r(V, "class", "svelte-fyc9b2"),
          r(re, "class", "svelte-fyc9b2"),
          r(H, "type", "number"),
          r(H, "class", "svelte-fyc9b2"),
          r(Q, "class", "svelte-fyc9b2"),
          r(ne, "type", "checkbox"),
          r(ne, "class", "svelte-fyc9b2"),
          r(me, "class", "check svelte-fyc9b2"),
          r(he, "type", "checkbox"),
          r(he, "class", "svelte-fyc9b2"),
          r(pe, "class", "check svelte-fyc9b2"),
          r(m, "class", "grid svelte-fyc9b2"),
          r(w, "class", "svelte-fyc9b2"),
          r(t, "class", "card svelte-fyc9b2"),
          $.p(o, d));
      },
      m(X, N) {
        (A(X, t, N),
          n(t, l),
          n(t, s),
          n(t, i),
          n(i, a),
          n(a, o),
          (o.checked = o.__value === e[15]),
          n(a, f),
          n(i, c),
          n(i, p),
          n(p, d),
          (d.checked = d.__value === e[15]),
          n(p, _),
          n(t, v),
          Oe.m(t, null),
          n(t, b),
          n(t, dsRow),
          n(dsRow, dsText),
          n(dsRow, dsL),
          n(dsL, dsLi),
          n(dsL, dsLt),
          n(dsRow, dsR),
          n(dsR, dsRi),
          n(dsR, dsRt),
          n(t, dsNote),
          (dsLi.checked = e[13].drivingSide !== "right"),
          (dsRi.checked = e[13].drivingSide === "right"),
          n(t, w),
          n(w, k),
          n(w, O),
          n(w, m),
          n(m, E),
          n(E, G),
          n(E, R),
          n(R, I));
        for (let x = 0; x < we.length; x += 1) we[x] && we[x].m(R, null);
        (Ge(R, e[13].trackType, !0),
          n(m, g),
          n(m, S),
          n(S, T),
          n(S, y),
          Z(y, e[13].maxGrade),
          n(m, F),
          n(m, J),
          n(J, te),
          n(J, z),
          Z(z, e[13].defaultStationLength),
          n(m, _e),
          n(m, ie),
          n(ie, ke),
          n(ie, ge),
          Z(ge, e[13].smoothing),
          n(m, Se),
          n(m, ae),
          n(ae, be),
          n(ae, q),
          Z(q, e[13].bridgeLevel),
          n(m, le),
          n(m, re),
          n(re, ue),
          n(re, V),
          Z(V, e[13].tunnelLevel),
          n(m, K),
          n(m, Q),
          n(Q, P),
          n(Q, H),
          Z(H, e[13].crossingClearance),
          n(m, fe),
          n(m, me),
          n(me, ne),
          (ne.checked = e[13].centreOnPlatforms),
          n(me, oe),
          n(m, ce),
          n(m, pe),
          n(pe, he),
          (he.checked = e[13].scissorsAtEnds),
          n(pe, se),
          n(t, M),
          ve.m(t, null),
          W ||
            ((de = [
              Y(o, "change", e[50]),
              Y(o, "change", e[51]),
              Y(d, "change", e[52]),
              Y(d, "change", e[53]),
              Y(R, "change", e[60]),
              Y(y, "input", e[61]),
              Y(z, "input", e[62]),
              Y(ge, "input", e[63]),
              Y(q, "input", e[64]),
              Y(V, "input", e[65]),
              Y(H, "input", e[66]),
              Y(ne, "change", e[67]),
              Y(he, "change", e[68]),
              Y(dsLi, "change", e[83]),
              Y(dsRi, "change", e[83]),
            ]),
            (W = !0)));
      },
      p(X, N) {
        if (
          (N[0] & 32768 && (o.checked = o.__value === X[15]),
          N[0] & 32768 && (d.checked = d.__value === X[15]),
          Te === (Te = D(X)) && Oe
            ? Oe.p(X, N)
            : (Oe.d(1), (Oe = Te(X)), Oe && (Oe.c(), Oe.m(t, b))),
          N & 0)
        ) {
          Ne = ye(Object.entries(ze));
          let x;
          for (x = 0; x < Ne.length; x += 1) {
            const ee = kt(X, Ne, x);
            we[x]
              ? we[x].p(ee, N)
              : ((we[x] = jt(ee)), we[x].c(), we[x].m(R, null));
          }
          for (; x < we.length; x += 1) we[x].d(1);
          we.length = Ne.length;
        }
        (N[0] & 8192 && Ge(R, X[13].trackType),
          N[0] & 8192 && Ae(y.value) !== X[13].maxGrade && Z(y, X[13].maxGrade),
          N[0] & 8192 &&
            Ae(z.value) !== X[13].defaultStationLength &&
            Z(z, X[13].defaultStationLength),
          N[0] & 8192 &&
            Ae(ge.value) !== X[13].smoothing &&
            Z(ge, X[13].smoothing),
          N[0] & 8192 &&
            Ae(q.value) !== X[13].bridgeLevel &&
            Z(q, X[13].bridgeLevel),
          N[0] & 8192 &&
            Ae(V.value) !== X[13].tunnelLevel &&
            Z(V, X[13].tunnelLevel),
          N[0] & 8192 &&
            Ae(H.value) !== X[13].crossingClearance &&
            Z(H, X[13].crossingClearance),
          N[0] & 8192 && (ne.checked = X[13].centreOnPlatforms),
          N[0] & 8192 && (he.checked = X[13].scissorsAtEnds),
          N[0] & 8192 && (dsLi.checked = X[13].drivingSide !== "right"),
          N[0] & 8192 && (dsRi.checked = X[13].drivingSide === "right"),
          Me === (Me = Ce(X)) && ve
            ? ve.p(X, N)
            : (ve.d(1), (ve = Me(X)), ve && (ve.c(), ve.m(t, null))));
      },
      d(X) {
        (X && C(t), Oe.d(), Fe(we, X), ve.d(), $.r(), (W = !1), Ee(de));
      },
    }
  );
}
function kn(e) {
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c = ye(e[5]),
    p = [];
  for (let _ = 0; _ < c.length; _ += 1) p[_] = Et(St(e, c, _));
  let d = e[10].length && Mt(e);
  return {
    c() {
      ((t = u("label")),
        (l = h(`Route
            `)),
        (s = u("select")));
      for (let _ = 0; _ < p.length; _ += 1) p[_].c();
      ((i = L()),
        d && d.c(),
        (a = nt()),
        r(s, "class", "svelte-fyc9b2"),
        e[9] === void 0 && Xe(() => e[57].call(s)),
        r(t, "class", "svelte-fyc9b2"));
    },
    m(_, v) {
      (A(_, t, v), n(t, l), n(t, s));
      for (let b = 0; b < p.length; b += 1) p[b] && p[b].m(s, null);
      (Ge(s, e[9], !0),
        A(_, i, v),
        d && d.m(_, v),
        A(_, a, v),
        o || ((f = [Y(s, "change", e[57]), Y(s, "change", e[35])]), (o = !0)));
    },
    p(_, v) {
      if (v[0] & 32) {
        c = ye(_[5]);
        let b;
        for (b = 0; b < c.length; b += 1) {
          const w = St(_, c, b);
          p[b] ? p[b].p(w, v) : ((p[b] = Et(w)), p[b].c(), p[b].m(s, null));
        }
        for (; b < p.length; b += 1) p[b].d(1);
        p.length = c.length;
      }
      (v[0] & 544 && Ge(s, _[9]),
        _[10].length
          ? d
            ? d.p(_, v)
            : ((d = Mt(_)), d.c(), d.m(a.parentNode, a))
          : d && (d.d(1), (d = null)));
    },
    d(_) {
      (_ && (C(t), C(i), C(a)), Fe(p, _), d && d.d(_), (o = !1), Ee(f));
    },
  };
}
function wn(e) {
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c,
    p = ye(e[5]),
    d = [];
  for (let _ = 0; _ < p.length; _ += 1) d[_] = Ft(Ct(e, p, _));
  return {
    c() {
      t = u("div");
      for (let _ = 0; _ < d.length; _ += 1) d[_].c();
      ((l = L()),
        (s = u("div")),
        (i = u("button")),
        (i.textContent = "Tick all"),
        (a = L()),
        (o = u("button")),
        (o.textContent = "Untick all"),
        r(t, "class", "scroll short svelte-fyc9b2"),
        r(i, "class", "ghost svelte-fyc9b2"),
        r(o, "class", "ghost svelte-fyc9b2"),
        r(s, "class", "row svelte-fyc9b2"));
    },
    m(_, v) {
      A(_, t, v);
      for (let b = 0; b < d.length; b += 1) d[b] && d[b].m(t, null);
      (A(_, l, v),
        A(_, s, v),
        n(s, i),
        n(s, a),
        n(s, o),
        f || ((c = [Y(i, "click", e[55]), Y(o, "click", e[56])]), (f = !0)));
    },
    p(_, v) {
      if (v[0] & 65568) {
        p = ye(_[5]);
        let b;
        for (b = 0; b < p.length; b += 1) {
          const w = Ct(_, p, b);
          d[b] ? d[b].p(w, v) : ((d[b] = Ft(w)), d[b].c(), d[b].m(t, null));
        }
        for (; b < d.length; b += 1) d[b].d(1);
        d.length = p.length;
      }
    },
    d(_) {
      (_ && (C(t), C(l), C(s)), Fe(d, _), (f = !1), Ee(c));
    },
  };
}
function Et(e) {
  let t,
    l = e[110].name + "",
    s,
    i = e[110].ref ? ` [${e[110].ref}]` : "",
    a,
    o,
    f = e[110].stopCount + "",
    c,
    p,
    d;
  return {
    c() {
      ((t = u("option")),
        (s = h(l)),
        (a = h(i)),
        (o = h(" (")),
        (c = h(f)),
        (p = h(" stops)")),
        (t.__value = d = e[110].id),
        Z(t, t.__value));
    },
    m(_, v) {
      (A(_, t, v), n(t, s), n(t, a), n(t, o), n(t, c), n(t, p));
    },
    p(_, v) {
      (v[0] & 32 && l !== (l = _[110].name + "") && j(s, l),
        v[0] & 32 &&
          i !== (i = _[110].ref ? ` [${_[110].ref}]` : "") &&
          j(a, i),
        v[0] & 32 && f !== (f = _[110].stopCount + "") && j(c, f),
        v[0] & 32 &&
          d !== (d = _[110].id) &&
          ((t.__value = d), Z(t, t.__value)));
    },
    d(_) {
      _ && C(t);
    },
  };
}
function Mt(e) {
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c,
    p,
    d,
    _ = ye(e[10]),
    v = [];
  for (let k = 0; k < _.length; k += 1) v[k] = Rt(Lt(e, _, k));
  let b = ye(e[10]),
    w = [];
  for (let k = 0; k < b.length; k += 1) w[k] = Pt(wt(e, b, k));
  return {
    c() {
      ((t = u("div")), (l = u("label")), (s = h("From ")), (i = u("select")));
      for (let k = 0; k < v.length; k += 1) v[k].c();
      ((a = L()), (o = u("label")), (f = h("To ")), (c = u("select")));
      for (let k = 0; k < w.length; k += 1) w[k].c();
      (r(i, "class", "svelte-fyc9b2"),
        e[11] === void 0 && Xe(() => e[58].call(i)),
        r(l, "class", "svelte-fyc9b2"),
        r(c, "class", "svelte-fyc9b2"),
        e[12] === void 0 && Xe(() => e[59].call(c)),
        r(o, "class", "svelte-fyc9b2"),
        r(t, "class", "row svelte-fyc9b2"));
    },
    m(k, O) {
      (A(k, t, O), n(t, l), n(l, s), n(l, i));
      for (let m = 0; m < v.length; m += 1) v[m] && v[m].m(i, null);
      (Ge(i, e[11], !0), n(t, a), n(t, o), n(o, f), n(o, c));
      for (let m = 0; m < w.length; m += 1) w[m] && w[m].m(c, null);
      (Ge(c, e[12], !0),
        p || ((d = [Y(i, "change", e[58]), Y(c, "change", e[59])]), (p = !0)));
    },
    p(k, O) {
      if (O[0] & 1024) {
        _ = ye(k[10]);
        let m;
        for (m = 0; m < _.length; m += 1) {
          const E = Lt(k, _, m);
          v[m] ? v[m].p(E, O) : ((v[m] = Rt(E)), v[m].c(), v[m].m(i, null));
        }
        for (; m < v.length; m += 1) v[m].d(1);
        v.length = _.length;
      }
      if ((O[0] & 2048 && Ge(i, k[11]), O[0] & 1024)) {
        b = ye(k[10]);
        let m;
        for (m = 0; m < b.length; m += 1) {
          const E = wt(k, b, m);
          w[m] ? w[m].p(E, O) : ((w[m] = Pt(E)), w[m].c(), w[m].m(c, null));
        }
        for (; m < w.length; m += 1) w[m].d(1);
        w.length = b.length;
      }
      O[0] & 4096 && Ge(c, k[12]);
    },
    d(k) {
      (k && C(t), Fe(v, k), Fe(w, k), (p = !1), Ee(d));
    },
  };
}
function Rt(e) {
  let t,
    l = e[94].name + "",
    s,
    i,
    a = e[94].nameJa + "",
    o;
  return {
    c() {
      ((t = u("option")),
        (s = h(l)),
        (i = L()),
        (o = h(a)),
        (t.__value = e[120]),
        Z(t, t.__value));
    },
    m(f, c) {
      (A(f, t, c), n(t, s), n(t, i), n(t, o));
    },
    p(f, c) {
      (c[0] & 1024 && l !== (l = f[94].name + "") && j(s, l),
        c[0] & 1024 && a !== (a = f[94].nameJa + "") && j(o, a));
    },
    d(f) {
      f && C(t);
    },
  };
}
function Pt(e) {
  let t,
    l = e[94].name + "",
    s,
    i,
    a = e[94].nameJa + "",
    o;
  return {
    c() {
      ((t = u("option")),
        (s = h(l)),
        (i = L()),
        (o = h(a)),
        (t.__value = e[120]),
        Z(t, t.__value));
    },
    m(f, c) {
      (A(f, t, c), n(t, s), n(t, i), n(t, o));
    },
    p(f, c) {
      (c[0] & 1024 && l !== (l = f[94].name + "") && j(s, l),
        c[0] & 1024 && a !== (a = f[94].nameJa + "") && j(o, a));
    },
    d(f) {
      f && C(t);
    },
  };
}
function Ft(e) {
  let t,
    l,
    s,
    i = e[110].name + "",
    a,
    o = e[110].ref ? ` [${e[110].ref}]` : "",
    f,
    c,
    p,
    d,
    _ = e[110].stopCount + "",
    v,
    b,
    w,
    k;
  function O() {
    e[54].call(l, e[110]);
  }
  return {
    c() {
      ((t = u("label")),
        (l = u("input")),
        (s = L()),
        (a = h(i)),
        (f = h(o)),
        (c = L()),
        (p = u("span")),
        (d = h("(")),
        (v = h(_)),
        (b = h(" stops)")),
        r(l, "type", "checkbox"),
        r(l, "class", "svelte-fyc9b2"),
        r(p, "class", "dim svelte-fyc9b2"),
        r(t, "class", "check block svelte-fyc9b2"));
    },
    m(m, E) {
      (A(m, t, E),
        n(t, l),
        (l.checked = e[16][e[110].id]),
        n(t, s),
        n(t, a),
        n(t, f),
        n(t, c),
        n(t, p),
        n(p, d),
        n(p, v),
        n(p, b),
        w || ((k = Y(l, "change", O)), (w = !0)));
    },
    p(m, E) {
      ((e = m),
        E[0] & 65568 && (l.checked = e[16][e[110].id]),
        E[0] & 32 && i !== (i = e[110].name + "") && j(a, i),
        E[0] & 32 &&
          o !== (o = e[110].ref ? ` [${e[110].ref}]` : "") &&
          j(f, o),
        E[0] & 32 && _ !== (_ = e[110].stopCount + "") && j(v, _));
    },
    d(m) {
      (m && C(t), (w = !1), k());
    },
  };
}
function jt(e) {
  let t,
    l = e[114].label + "",
    s;
  return {
    c() {
      ((t = u("option")), (s = h(l)), (t.__value = e[113]), Z(t, t.__value));
    },
    m(i, a) {
      (A(i, t, a), n(t, s));
    },
    p: Pe,
    d(i) {
      i && C(t);
    },
  };
}
function Ln(e) {
  let t, l, s;
  return {
    c() {
      ((t = u("button")),
        (t.textContent = "Plan line"),
        r(t, "class", "primary svelte-fyc9b2"));
    },
    m(i, a) {
      (A(i, t, a), l || ((s = Y(t, "click", e[36])), (l = !0)));
    },
    p: Pe,
    d(i) {
      (i && C(t), (l = !1), s());
    },
  };
}
function Sn(e) {
  let t, l, s;
  return {
    c() {
      ((t = u("button")),
        (t.textContent = "Plan every line"),
        r(t, "class", "primary svelte-fyc9b2"));
    },
    m(i, a) {
      (A(i, t, a), l || ((s = Y(t, "click", e[40])), (l = !0)));
    },
    p: Pe,
    d(i) {
      (i && C(t), (l = !1), s());
    },
  };
}
function Nt(e) {
  let t,
    l,
    s,
    i = e[2].corridors.length + "",
    a,
    o,
    f,
    c,
    p,
    d,
    _,
    v,
    b,
    w,
    k,
    O,
    m,
    E,
    G,
    R,
    I,
    g,
    S,
    T,
    y,
    F,
    J,
    te,
    z,
    _e,
    ie,
    ke,
    ge,
    Se,
    ae,
    be,
    q,
    le,
    re,
    ue,
    V,
    K,
    Q,
    P,
    H,
    fe,
    me,
    ne,
    oe,
    ce = ye(e[2].routesUsed),
    pe = [];
  for (let W = 0; W < ce.length; W += 1) pe[W] = Ut(yt(e, ce, W));
  let he = ye(e[2].corridors.slice(0, 300)),
    se = [];
  for (let W = 0; W < he.length; W += 1) se[W] = It(gt(e, he, W));
  let M = e[2].corridors.length > 300 && zt(e),
    $ = e[2].warnings.length && Gt(e);
  return {
    c() {
      ((t = u("div")),
        (l = u("h2")),
        (s = h("4. Lines (")),
        (a = h(i)),
        (o = h(" stretches of track)")),
        (f = L()),
        (c = u("div")),
        (p = u("table")),
        (d = u("tr")),
        (d.innerHTML =
          '<th class="svelte-fyc9b2">Route</th><th class="svelte-fyc9b2">Result</th>'),
        (_ = L()));
      for (let W = 0; W < pe.length; W += 1) pe[W].c();
      ((v = L()),
        (b = u("table")),
        (w = u("tr")),
        (w.innerHTML =
          '<th class="svelte-fyc9b2">Stretch</th><th class="svelte-fyc9b2">Track</th><th class="svelte-fyc9b2">Length</th><th class="svelte-fyc9b2">Stations</th><th class="svelte-fyc9b2">Joins</th>'),
        (k = L()));
      for (let W = 0; W < se.length; W += 1) se[W].c();
      ((O = L()),
        M && M.c(),
        (m = L()),
        (E = u("div")),
        (G = u("h2")),
        (R = h("5. Bridges and tunnels (")),
        (I = h(e[22])),
        (g = h(")")),
        (S = L()),
        (T = u("div")),
        (y = u("button")),
        (y.textContent = "All at grade"),
        (F = L()),
        (J = u("button")),
        (J.textContent = "Use OSM tags"),
        (te = L()),
        (z = u("label")),
        (_e = h("only if longer than ")),
        (ie = u("input")),
        (ke = h(" m")),
        (ge = L()),
        (Se = u("p")),
        (Se.textContent =
          "Applies to every line. Where lines cross away from a junction, the later line is raised or lowered by the crossing clearance automatically."),
        (ae = L()),
        $ && $.c(),
        (be = L()),
        (q = u("div")),
        (le = u("h2")),
        (le.textContent = "6. Write"),
        (re = L()),
        (ue = u("label")),
        (V = h("Save name (shown in game) ")),
        (K = u("input")),
        (Q = L()),
        (P = u("div")),
        (H = u("button")),
        (H.textContent = "Update preview"),
        (fe = L()),
        (me = u("button")),
        (me.textContent = "Save as…"),
        r(l, "class", "svelte-fyc9b2"),
        r(p, "class", "svelte-fyc9b2"),
        r(c, "class", "scroll svelte-fyc9b2"),
        r(b, "class", "gap svelte-fyc9b2"),
        r(t, "class", "card svelte-fyc9b2"),
        r(G, "class", "svelte-fyc9b2"),
        r(y, "class", "ghost svelte-fyc9b2"),
        r(J, "class", "ghost svelte-fyc9b2"),
        r(ie, "type", "number"),
        r(ie, "class", "num svelte-fyc9b2"),
        r(z, "class", "inline svelte-fyc9b2"),
        r(T, "class", "row svelte-fyc9b2"),
        r(Se, "class", "dim small svelte-fyc9b2"),
        r(E, "class", "card svelte-fyc9b2"),
        r(le, "class", "svelte-fyc9b2"),
        r(K, "class", "svelte-fyc9b2"),
        r(ue, "class", "svelte-fyc9b2"),
        r(H, "class", "svelte-fyc9b2"),
        r(me, "class", "primary svelte-fyc9b2"),
        r(P, "class", "row svelte-fyc9b2"),
        r(q, "class", "card svelte-fyc9b2"));
    },
    m(W, de) {
      (A(W, t, de),
        n(t, l),
        n(l, s),
        n(l, a),
        n(l, o),
        n(t, f),
        n(t, c),
        n(c, p),
        n(p, d),
        n(p, _));
      for (let D = 0; D < pe.length; D += 1) pe[D] && pe[D].m(p, null);
      (n(t, v), n(t, b), n(b, w), n(b, k));
      for (let D = 0; D < se.length; D += 1) se[D] && se[D].m(b, null);
      (n(b, O),
        M && M.m(b, null),
        A(W, m, de),
        A(W, E, de),
        n(E, G),
        n(G, R),
        n(G, I),
        n(G, g),
        n(E, S),
        n(E, T),
        n(T, y),
        n(T, F),
        n(T, J),
        n(T, te),
        n(T, z),
        n(z, _e),
        n(z, ie),
        Z(ie, e[14]),
        n(z, ke),
        n(E, ge),
        n(E, Se),
        A(W, ae, de),
        $ && $.m(W, de),
        A(W, be, de),
        A(W, q, de),
        n(q, le),
        n(q, re),
        n(q, ue),
        n(ue, V),
        n(ue, K),
        Z(K, e[17]),
        n(q, Q),
        n(q, P),
        n(P, H),
        n(P, fe),
        n(P, me),
        ne ||
          ((oe = [
            Y(y, "click", e[69]),
            Y(J, "click", e[70]),
            Y(ie, "input", e[71]),
            Y(ie, "change", e[37]),
            Y(K, "input", e[72]),
            Y(H, "click", e[41]),
            Y(me, "click", e[42]),
          ]),
          (ne = !0)));
    },
    p(W, de) {
      if (
        (de[0] & 4 && i !== (i = W[2].corridors.length + "") && j(a, i),
        de[0] & 4)
      ) {
        ce = ye(W[2].routesUsed);
        let D;
        for (D = 0; D < ce.length; D += 1) {
          const Te = yt(W, ce, D);
          pe[D]
            ? pe[D].p(Te, de)
            : ((pe[D] = Ut(Te)), pe[D].c(), pe[D].m(p, null));
        }
        for (; D < pe.length; D += 1) pe[D].d(1);
        pe.length = ce.length;
      }
      if (de[0] & 536870916) {
        he = ye(W[2].corridors.slice(0, 300));
        let D;
        for (D = 0; D < he.length; D += 1) {
          const Te = gt(W, he, D);
          se[D]
            ? se[D].p(Te, de)
            : ((se[D] = It(Te)), se[D].c(), se[D].m(b, O));
        }
        for (; D < se.length; D += 1) se[D].d(1);
        se.length = he.length;
      }
      (W[2].corridors.length > 300
        ? M
          ? M.p(W, de)
          : ((M = zt(W)), M.c(), M.m(b, null))
        : M && (M.d(1), (M = null)),
        de[0] & 4194304 && j(I, W[22]),
        de[0] & 16384 && Ae(ie.value) !== W[14] && Z(ie, W[14]),
        W[2].warnings.length
          ? $
            ? $.p(W, de)
            : (($ = Gt(W)), $.c(), $.m(be.parentNode, be))
          : $ && ($.d(1), ($ = null)),
        de[0] & 131072 && K.value !== W[17] && Z(K, W[17]));
    },
    d(W) {
      (W && (C(t), C(m), C(E), C(ae), C(be), C(q)),
        Fe(pe, W),
        Fe(se, W),
        M && M.d(),
        $ && $.d(W),
        (ne = !1),
        Ee(oe));
    },
  };
}
function Ut(e) {
  let t,
    l,
    s = e[110].name + "",
    i,
    a,
    o = e[110].status + "",
    f;
  return {
    c() {
      ((t = u("tr")),
        (l = u("td")),
        (i = h(s)),
        (a = u("td")),
        (f = h(o)),
        r(l, "class", "svelte-fyc9b2"),
        r(a, "class", "dim svelte-fyc9b2"));
    },
    m(c, p) {
      (A(c, t, p), n(t, l), n(l, i), n(t, a), n(a, f));
    },
    p(c, p) {
      (p[0] & 4 && s !== (s = c[110].name + "") && j(i, s),
        p[0] & 4 && o !== (o = c[110].status + "") && j(f, o));
    },
    d(c) {
      c && C(t);
    },
  };
}
function It(e) {
  let t,
    l,
    s = e[107].name + "",
    i,
    a,
    o = ze[e[107].trackType].label + "",
    f,
    c,
    p = e[29](e[107].length) + "",
    d,
    _,
    v,
    b = e[107].stations + "",
    w,
    k,
    O,
    m = e[107].junctions + "",
    E,
    G,
    R = e[107].junctions === 1 ? "" : "s",
    I;
  return {
    c() {
      ((t = u("tr")),
        (l = u("td")),
        (i = h(s)),
        (a = u("td")),
        (f = h(o)),
        (c = u("td")),
        (d = h(p)),
        (_ = h(" km")),
        (v = u("td")),
        (w = h(b)),
        (k = L()),
        (O = u("td")),
        (E = h(m)),
        (G = h(" junction")),
        (I = h(R)),
        r(l, "class", "svelte-fyc9b2"),
        r(a, "class", "dim svelte-fyc9b2"),
        r(c, "class", "svelte-fyc9b2"),
        r(v, "class", "svelte-fyc9b2"),
        r(O, "class", "dim svelte-fyc9b2"));
    },
    m(g, S) {
      (A(g, t, S),
        n(t, l),
        n(l, i),
        n(t, a),
        n(a, f),
        n(t, c),
        n(c, d),
        n(c, _),
        n(t, v),
        n(v, w),
        n(t, k),
        n(t, O),
        n(O, E),
        n(O, G),
        n(O, I));
    },
    p(g, S) {
      (S[0] & 4 && s !== (s = g[107].name + "") && j(i, s),
        S[0] & 4 && o !== (o = ze[g[107].trackType].label + "") && j(f, o),
        S[0] & 4 && p !== (p = g[29](g[107].length) + "") && j(d, p),
        S[0] & 4 && b !== (b = g[107].stations + "") && j(w, b),
        S[0] & 4 && m !== (m = g[107].junctions + "") && j(E, m),
        S[0] & 4 && R !== (R = g[107].junctions === 1 ? "" : "s") && j(I, R));
    },
    d(g) {
      g && C(t);
    },
  };
}
function zt(e) {
  let t,
    l,
    s,
    i = e[2].corridors.length - 300 + "",
    a,
    o;
  return {
    c() {
      ((t = u("tr")),
        (l = u("td")),
        (s = h("…and ")),
        (a = h(i)),
        (o = h(" more")),
        r(l, "colspan", "5"),
        r(l, "class", "dim svelte-fyc9b2"));
    },
    m(f, c) {
      (A(f, t, c), n(t, l), n(l, s), n(l, a), n(l, o));
    },
    p(f, c) {
      c[0] & 4 && i !== (i = f[2].corridors.length - 300 + "") && j(a, i);
    },
    d(f) {
      f && C(t);
    },
  };
}
function Gt(e) {
  let t,
    l,
    s,
    i = e[2].warnings.length + "",
    a,
    o,
    f,
    c,
    p,
    d = ye(e[2].warnings.slice(0, 400)),
    _ = [];
  for (let b = 0; b < d.length; b += 1) _[b] = Wt(vt(e, d, b));
  let v = e[2].warnings.length > 400 && Xt(e);
  return {
    c() {
      ((t = u("div")),
        (l = u("h2")),
        (s = h("Check these (")),
        (a = h(i)),
        (o = h(")")),
        (f = L()),
        (c = u("div")),
        (p = u("ul")));
      for (let b = 0; b < _.length; b += 1) _[b].c();
      (v && v.c(),
        r(l, "class", "svelte-fyc9b2"),
        r(p, "class", "svelte-fyc9b2"),
        r(c, "class", "scroll short svelte-fyc9b2"),
        r(t, "class", "card warn svelte-fyc9b2"));
    },
    m(b, w) {
      (A(b, t, w),
        n(t, l),
        n(l, s),
        n(l, a),
        n(l, o),
        n(t, f),
        n(t, c),
        n(c, p));
      for (let k = 0; k < _.length; k += 1) _[k] && _[k].m(p, null);
      v && v.m(c, null);
    },
    p(b, w) {
      if (
        (w[0] & 4 && i !== (i = b[2].warnings.length + "") && j(a, i), w[0] & 4)
      ) {
        d = ye(b[2].warnings.slice(0, 400));
        let k;
        for (k = 0; k < d.length; k += 1) {
          const O = vt(b, d, k);
          _[k] ? _[k].p(O, w) : ((_[k] = Wt(O)), _[k].c(), _[k].m(p, null));
        }
        for (; k < _.length; k += 1) _[k].d(1);
        _.length = d.length;
      }
      b[2].warnings.length > 400
        ? v
          ? v.p(b, w)
          : ((v = Xt(b)), v.c(), v.m(c, null))
        : v && (v.d(1), (v = null));
    },
    d(b) {
      (b && C(t), Fe(_, b), v && v.d());
    },
  };
}
function Wt(e) {
  let t,
    l = e[98] + "",
    s;
  return {
    c() {
      ((t = u("li")), (s = h(l)));
    },
    m(i, a) {
      (A(i, t, a), n(t, s));
    },
    p(i, a) {
      a[0] & 4 && l !== (l = i[98] + "") && j(s, l);
    },
    d(i) {
      i && C(t);
    },
  };
}
function Xt(e) {
  let t,
    l,
    s = e[2].warnings.length - 400 + "",
    i,
    a;
  return {
    c() {
      ((t = u("p")),
        (l = h("…and ")),
        (i = h(s)),
        (a = h(" more.")),
        r(t, "class", "dim svelte-fyc9b2"));
    },
    m(o, f) {
      (A(o, t, f), n(t, l), n(t, i), n(t, a));
    },
    p(o, f) {
      f[0] & 4 && s !== (s = o[2].warnings.length - 400 + "") && j(i, s);
    },
    d(o) {
      o && C(t);
    },
  };
}
function Ht(e) {
  let t,
    l,
    s,
    i = ze[e[0].options.trackType].label + "",
    a,
    o,
    f = e[0].trackReason + "",
    c,
    p,
    d = e[0].options.spacing.toFixed(2) + "",
    _,
    v,
    b,
    w,
    k,
    O = e[0].stations.length + "",
    m,
    E,
    G,
    R,
    I,
    g,
    S,
    T,
    y,
    F,
    J = e[25].length + "",
    te,
    z,
    _e,
    ie,
    ke,
    ge,
    Se,
    ae,
    be,
    q,
    le,
    re,
    ue,
    V,
    K,
    Q,
    P,
    H,
    fe,
    me,
    ne,
    oe,
    ce,
    pe,
    he,
    se,
    M,
    $,
    W,
    de,
    D,
    Te,
    Oe,
    Ne,
    we = ye(e[0].stations),
    Ce = [];
  for (let N = 0; N < we.length; N += 1) Ce[N] = Jt(mt(e, we, N));
  let Me = ye(e[25]),
    ve = [];
  for (let N = 0; N < Me.length; N += 1) ve[N] = Yt(bt(e, Me, N));
  let X = e[0].warnings.length && qt(e);
  return {
    c() {
      ((t = u("div")),
        (l = u("p")),
        (s = h("Track: ")),
        (a = h(i)),
        (o = h(" (")),
        (c = h(f)),
        (p = h("), ")),
        (_ = h(d)),
        (v = h(" m between track centres")),
        (b = L()),
        (w = u("h2")),
        (k = h("4. Stations (")),
        (m = h(O)),
        (E = h(")")),
        (G = L()),
        (R = u("table")),
        (I = u("tr")),
        (I.innerHTML =
          '<th class="svelte-fyc9b2">Name</th><th class="svelte-fyc9b2"></th><th class="svelte-fyc9b2">Length (m)</th><th class="svelte-fyc9b2">Shift (m)</th><th class="svelte-fyc9b2">From</th>'),
        (g = L()));
      for (let N = 0; N < Ce.length; N += 1) Ce[N].c();
      ((S = L()),
        (T = u("div")),
        (y = u("h2")),
        (F = h("5. Bridges, tunnels and crossings (")),
        (te = h(J)),
        (z = h(")")),
        (_e = L()),
        (ie = u("div")),
        (ke = u("button")),
        (ke.textContent = "All at grade"),
        (ge = L()),
        (Se = u("button")),
        (Se.textContent = "Use OSM tags"),
        (ae = L()),
        (be = u("label")),
        (q = h("only if longer than ")),
        (le = u("input")),
        (re = h(" m")),
        (ue = L()),
        (V = u("div")),
        (K = u("table")),
        (Q = u("tr")),
        (Q.innerHTML =
          '<th class="svelte-fyc9b2">At (km)</th><th class="svelte-fyc9b2">Type</th><th class="svelte-fyc9b2">Length</th><th class="svelte-fyc9b2">Name</th><th class="svelte-fyc9b2">Level (m)</th>'),
        (P = L()));
      for (let N = 0; N < ve.length; N += 1) ve[N].c();
      ((H = L()),
        (fe = u("p")),
        (fe.textContent =
          "Level 0 keeps a feature at grade. Stations and crossovers are always level; ramps use the max grade and spill into neighbouring track when there is no room."),
        (me = L()),
        X && X.c(),
        (ne = L()),
        (oe = u("div")),
        (ce = u("h2")),
        (ce.textContent = "6. Write"),
        (pe = L()),
        (he = u("label")),
        (se = h("Save name (shown in game) ")),
        (M = u("input")),
        ($ = L()),
        (W = u("div")),
        (de = u("button")),
        (de.textContent = "Update preview"),
        (D = L()),
        (Te = u("button")),
        (Te.textContent = "Save as…"),
        r(l, "class", "info svelte-fyc9b2"),
        r(w, "class", "svelte-fyc9b2"),
        r(R, "class", "svelte-fyc9b2"),
        r(t, "class", "card svelte-fyc9b2"),
        r(y, "class", "svelte-fyc9b2"),
        r(ke, "class", "ghost svelte-fyc9b2"),
        r(Se, "class", "ghost svelte-fyc9b2"),
        r(le, "type", "number"),
        r(le, "class", "num svelte-fyc9b2"),
        r(be, "class", "inline svelte-fyc9b2"),
        r(ie, "class", "row svelte-fyc9b2"),
        r(K, "class", "svelte-fyc9b2"),
        r(V, "class", "scroll svelte-fyc9b2"),
        r(fe, "class", "dim small svelte-fyc9b2"),
        r(T, "class", "card svelte-fyc9b2"),
        r(ce, "class", "svelte-fyc9b2"),
        r(M, "class", "svelte-fyc9b2"),
        r(he, "class", "svelte-fyc9b2"),
        r(de, "class", "svelte-fyc9b2"),
        r(Te, "class", "primary svelte-fyc9b2"),
        r(W, "class", "row svelte-fyc9b2"),
        r(oe, "class", "card svelte-fyc9b2"));
    },
    m(N, x) {
      (A(N, t, x),
        n(t, l),
        n(l, s),
        n(l, a),
        n(l, o),
        n(l, c),
        n(l, p),
        n(l, _),
        n(l, v),
        n(t, b),
        n(t, w),
        n(w, k),
        n(w, m),
        n(w, E),
        n(t, G),
        n(t, R),
        n(R, I),
        n(R, g));
      for (let ee = 0; ee < Ce.length; ee += 1) Ce[ee] && Ce[ee].m(R, null);
      (A(N, S, x),
        A(N, T, x),
        n(T, y),
        n(y, F),
        n(y, te),
        n(y, z),
        n(T, _e),
        n(T, ie),
        n(ie, ke),
        n(ie, ge),
        n(ie, Se),
        n(ie, ae),
        n(ie, be),
        n(be, q),
        n(be, le),
        Z(le, e[14]),
        n(be, re),
        n(T, ue),
        n(T, V),
        n(V, K),
        n(K, Q),
        n(K, P));
      for (let ee = 0; ee < ve.length; ee += 1) ve[ee] && ve[ee].m(K, null);
      (n(T, H),
        n(T, fe),
        A(N, me, x),
        X && X.m(N, x),
        A(N, ne, x),
        A(N, oe, x),
        n(oe, ce),
        n(oe, pe),
        n(oe, he),
        n(he, se),
        n(he, M),
        Z(M, e[17]),
        n(oe, $),
        n(oe, W),
        n(W, de),
        n(W, D),
        n(W, Te),
        Oe ||
          ((Ne = [
            Y(ke, "click", e[77]),
            Y(Se, "click", e[78]),
            Y(le, "input", e[79]),
            Y(le, "change", e[37]),
            Y(M, "input", e[82]),
            Y(de, "click", e[41]),
            Y(Te, "click", e[42]),
          ]),
          (Oe = !0)));
    },
    p(N, x) {
      if (
        (x[0] & 1 &&
          i !== (i = ze[N[0].options.trackType].label + "") &&
          j(a, i),
        x[0] & 1 && f !== (f = N[0].trackReason + "") && j(c, f),
        x[0] & 1 && d !== (d = N[0].options.spacing.toFixed(2) + "") && j(_, d),
        x[0] & 1 && O !== (O = N[0].stations.length + "") && j(m, O),
        (x[0] & 1) | (x[1] & 256))
      ) {
        we = ye(N[0].stations);
        let ee;
        for (ee = 0; ee < we.length; ee += 1) {
          const We = mt(N, we, ee);
          Ce[ee]
            ? Ce[ee].p(We, x)
            : ((Ce[ee] = Jt(We)), Ce[ee].c(), Ce[ee].m(R, null));
        }
        for (; ee < Ce.length; ee += 1) Ce[ee].d(1);
        Ce.length = we.length;
      }
      if (
        (x[0] & 33554432 && J !== (J = N[25].length + "") && j(te, J),
        x[0] & 16384 && Ae(le.value) !== N[14] && Z(le, N[14]),
        x[0] & 587202562)
      ) {
        Me = ye(N[25]);
        let ee;
        for (ee = 0; ee < Me.length; ee += 1) {
          const We = bt(N, Me, ee);
          ve[ee]
            ? ve[ee].p(We, x)
            : ((ve[ee] = Yt(We)), ve[ee].c(), ve[ee].m(K, null));
        }
        for (; ee < ve.length; ee += 1) ve[ee].d(1);
        ve.length = Me.length;
      }
      (N[0].warnings.length
        ? X
          ? X.p(N, x)
          : ((X = qt(N)), X.c(), X.m(ne.parentNode, ne))
        : X && (X.d(1), (X = null)),
        x[0] & 131072 && M.value !== N[17] && Z(M, N[17]));
    },
    d(N) {
      (N && (C(t), C(S), C(T), C(me), C(ne), C(oe)),
        Fe(Ce, N),
        Fe(ve, N),
        X && X.d(N),
        (Oe = !1),
        Ee(Ne));
    },
  };
}
function Jt(e) {
  let t,
    l,
    s,
    i,
    a,
    o = e[94].nameJa + "",
    f,
    c,
    p,
    d,
    _,
    v,
    b = e[94].lateral.toFixed(1) + "",
    w,
    k,
    O,
    m = e[94].platformSource + "",
    E,
    G,
    R,
    I;
  function g() {
    e[73].call(s, e[103], e[104]);
  }
  function S() {
    return e[74](e[94], e[103], e[104]);
  }
  function T() {
    e[75].call(d, e[103], e[104]);
  }
  function y() {
    return e[76](e[104]);
  }
  return {
    c() {
      ((t = u("tr")),
        (l = u("td")),
        (s = u("input")),
        (i = L()),
        (a = u("td")),
        (f = h(o)),
        (c = L()),
        (p = u("td")),
        (d = u("input")),
        (_ = L()),
        (v = u("td")),
        (w = h(b)),
        (k = L()),
        (O = u("td")),
        (E = h(m)),
        (G = L()),
        r(s, "class", "svelte-fyc9b2"),
        r(l, "class", "svelte-fyc9b2"),
        r(a, "class", "dim svelte-fyc9b2"),
        r(d, "type", "number"),
        r(d, "class", "num svelte-fyc9b2"),
        r(p, "class", "svelte-fyc9b2"),
        r(v, "class", "dim svelte-fyc9b2"),
        r(O, "class", "dim svelte-fyc9b2"));
    },
    m(F, J) {
      (A(F, t, J),
        n(t, l),
        n(l, s),
        Z(s, e[94].name),
        n(t, i),
        n(t, a),
        n(a, f),
        n(t, c),
        n(t, p),
        n(p, d),
        Z(d, e[94].length),
        n(t, _),
        n(t, v),
        n(v, w),
        n(t, k),
        n(t, O),
        n(O, E),
        n(t, G),
        R ||
          ((I = [
            Y(s, "input", g),
            Y(s, "change", S),
            Y(d, "input", T),
            Y(d, "change", y),
          ]),
          (R = !0)));
    },
    p(F, J) {
      ((e = F),
        J[0] & 1 && s.value !== e[94].name && Z(s, e[94].name),
        J[0] & 1 && o !== (o = e[94].nameJa + "") && j(f, o),
        J[0] & 1 && Ae(d.value) !== e[94].length && Z(d, e[94].length),
        J[0] & 1 && b !== (b = e[94].lateral.toFixed(1) + "") && j(w, b),
        J[0] & 1 && m !== (m = e[94].platformSource + "") && j(E, m));
    },
    d(F) {
      (F && C(t), (R = !1), Ee(I));
    },
  };
}
function Yt(e) {
  let t,
    l,
    s = e[29](e[91].start - e[24]) + "",
    i,
    a,
    o = e[91].kind + "",
    f,
    c,
    p = Math.round(e[91].length) + "",
    d,
    _,
    v,
    b = e[91].label + "",
    w,
    k,
    O,
    m,
    E,
    G,
    R;
  function I() {
    e[80].call(m, e[101], e[102]);
  }
  return {
    c() {
      ((t = u("tr")),
        (l = u("td")),
        (i = h(s)),
        (a = u("td")),
        (f = h(o)),
        (c = u("td")),
        (d = h(p)),
        (_ = h(" m")),
        (v = u("td")),
        (w = h(b)),
        (k = L()),
        (O = u("td")),
        (m = u("input")),
        (E = L()),
        r(l, "class", "svelte-fyc9b2"),
        r(a, "class", "svelte-fyc9b2"),
        r(c, "class", "svelte-fyc9b2"),
        r(v, "class", "dim svelte-fyc9b2"),
        r(m, "type", "number"),
        r(m, "class", "num svelte-fyc9b2"),
        r(O, "class", "svelte-fyc9b2"),
        r(t, "class", "svelte-fyc9b2"),
        ot(t, "crossing", e[91].kind === "crossing"));
    },
    m(g, S) {
      (A(g, t, S),
        n(t, l),
        n(l, i),
        n(t, a),
        n(a, f),
        n(t, c),
        n(c, d),
        n(c, _),
        n(t, v),
        n(v, w),
        n(t, k),
        n(t, O),
        n(O, m),
        Z(m, e[91].level),
        n(t, E),
        G || ((R = [Y(m, "input", I), Y(m, "change", e[81])]), (G = !0)));
    },
    p(g, S) {
      ((e = g),
        S[0] & 50331648 &&
          s !== (s = e[29](e[91].start - e[24]) + "") &&
          j(i, s),
        S[0] & 33554432 && o !== (o = e[91].kind + "") && j(f, o),
        S[0] & 33554432 && p !== (p = Math.round(e[91].length) + "") && j(d, p),
        S[0] & 33554432 && b !== (b = e[91].label + "") && j(w, b),
        S[0] & 33554432 && Ae(m.value) !== e[91].level && Z(m, e[91].level),
        S[0] & 33554432 && ot(t, "crossing", e[91].kind === "crossing"));
    },
    d(g) {
      (g && C(t), (G = !1), Ee(R));
    },
  };
}
function qt(e) {
  let t,
    l,
    s,
    i,
    a,
    o = ye(e[0].warnings.slice(0, 12)),
    f = [];
  for (let p = 0; p < o.length; p += 1) f[p] = Kt(dt(e, o, p));
  let c = e[0].warnings.length > 12 && Vt(e);
  return {
    c() {
      ((t = u("div")),
        (l = u("h2")),
        (l.textContent = "Check these"),
        (s = L()),
        (i = u("ul")));
      for (let p = 0; p < f.length; p += 1) f[p].c();
      ((a = L()),
        c && c.c(),
        r(l, "class", "svelte-fyc9b2"),
        r(i, "class", "svelte-fyc9b2"),
        r(t, "class", "card warn svelte-fyc9b2"));
    },
    m(p, d) {
      (A(p, t, d), n(t, l), n(t, s), n(t, i));
      for (let _ = 0; _ < f.length; _ += 1) f[_] && f[_].m(i, null);
      (n(t, a), c && c.m(t, null));
    },
    p(p, d) {
      if (d[0] & 1) {
        o = ye(p[0].warnings.slice(0, 12));
        let _;
        for (_ = 0; _ < o.length; _ += 1) {
          const v = dt(p, o, _);
          f[_] ? f[_].p(v, d) : ((f[_] = Kt(v)), f[_].c(), f[_].m(i, null));
        }
        for (; _ < f.length; _ += 1) f[_].d(1);
        f.length = o.length;
      }
      p[0].warnings.length > 12
        ? c
          ? c.p(p, d)
          : ((c = Vt(p)), c.c(), c.m(t, null))
        : c && (c.d(1), (c = null));
    },
    d(p) {
      (p && C(t), Fe(f, p), c && c.d());
    },
  };
}
function Kt(e) {
  let t,
    l = e[98] + "",
    s;
  return {
    c() {
      ((t = u("li")), (s = h(l)));
    },
    m(i, a) {
      (A(i, t, a), n(t, s));
    },
    p(i, a) {
      a[0] & 1 && l !== (l = i[98] + "") && j(s, l);
    },
    d(i) {
      i && C(t);
    },
  };
}
function Vt(e) {
  let t,
    l,
    s = e[0].warnings.length - 12 + "",
    i,
    a;
  return {
    c() {
      ((t = u("p")),
        (l = h("…and ")),
        (i = h(s)),
        (a = h(" more.")),
        r(t, "class", "dim svelte-fyc9b2"));
    },
    m(o, f) {
      (A(o, t, f), n(t, l), n(t, i), n(t, a));
    },
    p(o, f) {
      f[0] & 1 && s !== (s = o[0].warnings.length - 12 + "") && j(i, s);
    },
    d(o) {
      o && C(t);
    },
  };
}
function Cn(e) {
  let t, l;
  return {
    c() {
      ((t = u("div")), (l = h(e[18])), r(t, "class", "status svelte-fyc9b2"));
    },
    m(s, i) {
      (A(s, t, i), n(t, l));
    },
    p(s, i) {
      i[0] & 262144 && j(l, s[18]);
    },
    d(s) {
      s && C(t);
    },
  };
}
function An(e) {
  let t,
    l,
    s,
    i = e[28].stage + "",
    a,
    o,
    f,
    c,
    p,
    d,
    _,
    v = Math.round(e[28].percent * 100) + "",
    b,
    w,
    k,
    O,
    m = e[30]((e[21] - e[28].startedAt) / 1e3) + "",
    E,
    G,
    R,
    I,
    g,
    S,
    T = e[28].total > 1 && Qt(e),
    y = e[28].etaS !== null && Zt(e);
  return {
    c() {
      ((t = u("div")),
        (l = u("div")),
        (s = u("b")),
        (a = h(i)),
        T && T.c(),
        (o = L()),
        (f = u("div")),
        (c = u("div")),
        (p = L()),
        (d = u("div")),
        (_ = u("span")),
        (b = h(v)),
        (w = h("%")),
        (k = L()),
        (O = u("span")),
        (E = h(m)),
        (G = h(" elapsed")),
        y && y.c(),
        (R = L()),
        (I = u("button")),
        (I.textContent = "Cancel"),
        r(l, "class", "ptop svelte-fyc9b2"),
        r(c, "class", "fill svelte-fyc9b2"),
        at(c, "width", Math.round(e[28].percent * 100) + "%"),
        r(f, "class", "bar svelte-fyc9b2"),
        r(O, "class", "dim svelte-fyc9b2"),
        r(I, "class", "ghost svelte-fyc9b2"),
        r(d, "class", "pbottom svelte-fyc9b2"),
        r(t, "class", "card progress svelte-fyc9b2"));
    },
    m(F, J) {
      (A(F, t, J),
        n(t, l),
        n(l, s),
        n(s, a),
        T && T.m(l, null),
        n(t, o),
        n(t, f),
        n(f, c),
        n(t, p),
        n(t, d),
        n(d, _),
        n(_, b),
        n(_, w),
        n(d, k),
        n(d, O),
        n(O, E),
        n(O, G),
        y && y.m(O, null),
        n(d, R),
        n(d, I),
        g || ((S = Y(I, "click", mn)), (g = !0)));
    },
    p(F, J) {
      (J[0] & 268435456 && i !== (i = F[28].stage + "") && j(a, i),
        F[28].total > 1
          ? T
            ? T.p(F, J)
            : ((T = Qt(F)), T.c(), T.m(l, null))
          : T && (T.d(1), (T = null)),
        J[0] & 268435456 &&
          at(c, "width", Math.round(F[28].percent * 100) + "%"),
        J[0] & 268435456 &&
          v !== (v = Math.round(F[28].percent * 100) + "") &&
          j(b, v),
        J[0] & 270532608 &&
          m !== (m = F[30]((F[21] - F[28].startedAt) / 1e3) + "") &&
          j(E, m),
        F[28].etaS !== null
          ? y
            ? y.p(F, J)
            : ((y = Zt(F)), y.c(), y.m(O, null))
          : y && (y.d(1), (y = null)));
    },
    d(F) {
      (F && C(t), T && T.d(), y && y.d(), (g = !1), S());
    },
  };
}
function Qt(e) {
  let t,
    l = e[28].done + "",
    s,
    i,
    a = e[28].total + "",
    o;
  return {
    c() {
      ((t = u("span")),
        (s = h(l)),
        (i = h(" of ")),
        (o = h(a)),
        r(t, "class", "dim svelte-fyc9b2"));
    },
    m(f, c) {
      (A(f, t, c), n(t, s), n(t, i), n(t, o));
    },
    p(f, c) {
      (c[0] & 268435456 && l !== (l = f[28].done + "") && j(s, l),
        c[0] & 268435456 && a !== (a = f[28].total + "") && j(o, a));
    },
    d(f) {
      f && C(t);
    },
  };
}
function Zt(e) {
  let t,
    l = e[30](e[28].etaS) + "",
    s,
    i;
  return {
    c() {
      ((t = h(", about ")), (s = h(l)), (i = h(" left")));
    },
    m(a, o) {
      (A(a, t, o), A(a, s, o), A(a, i, o));
    },
    p(a, o) {
      o[0] & 268435456 && l !== (l = a[30](a[28].etaS) + "") && j(s, l);
    },
    d(a) {
      a && (C(t), C(s), C(i));
    },
  };
}
function Dt(e) {
  let t, l;
  return {
    c() {
      ((t = u("div")),
        (l = h(e[19])),
        r(t, "class", "status err svelte-fyc9b2"));
    },
    m(s, i) {
      (A(s, t, i), n(t, l));
    },
    p(s, i) {
      i[0] & 524288 && j(l, s[19]);
    },
    d(s) {
      s && C(t);
    },
  };
}
function Bt(e) {
  let t, l;
  return {
    c() {
      ((t = u("div")),
        (l = h(e[20])),
        r(t, "class", "status ok svelte-fyc9b2"));
    },
    m(s, i) {
      (A(s, t, i), n(t, l));
    },
    p(s, i) {
      i[0] & 1048576 && j(l, s[20]);
    },
    d(s) {
      s && C(t);
    },
  };
}
function Tn(e) {
  let t;
  return {
    c() {
      ((t = u("div")),
        (t.innerHTML =
          "<p>Open a save, load railway data, pick the line and press Plan line. A preview of the layout and elevation profile shows here.</p>"),
        r(t, "class", "card dim svelte-fyc9b2"));
    },
    m(l, s) {
      A(l, t, s);
    },
    p: Pe,
    d(l) {
      l && C(t);
    },
  };
}
function On(e) {
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c,
    p,
    d,
    _,
    v = e[1].report.lengthKm.toFixed(2) + "",
    b,
    w,
    k = e[1].stations.length + "",
    O,
    m,
    E,
    G = e[1].report.tracks + "",
    R,
    I,
    g,
    S,
    T,
    y,
    F = e[1].report.maxGradePct.toFixed(2) + "",
    J,
    te,
    z,
    _e,
    ie,
    ke = Math.round(e[1].report.minRadiusM) + "",
    ge,
    Se,
    ae,
    be = ye(e[1].stations),
    q = [];
  for (let P = 0; P < be.length; P += 1) q[P] = xt(ht(e, be, P));
  let le = e[26] && el(e),
    re = e[2] && ll(e),
    ue = e[2] && nl(e),
    V = e[1].report.steepAt.length && sl(e),
    K = e[1].report.belowMinRadius && il(e),
    Q = e[1].report.featuresShort.length && al(e);
  return {
    c() {
      ((t = u("div")),
        (l = u("h2")),
        (l.textContent = "Preview"),
        (s = L()),
        (i = je("svg")),
        (a = je("path")));
      for (let P = 0; P < q.length; P += 1) q[P].c();
      ((c = L()),
        le && le.c(),
        (p = L()),
        (d = u("ul")),
        (_ = u("li")),
        (b = h(v)),
        (w = h(" km, ")),
        (O = h(k)),
        (m = h(" stations")),
        re && re.c(),
        (E = h(", ")),
        (R = h(G)),
        (I = h(" track pieces")),
        (g = L()),
        ue && ue.c(),
        (S = L()),
        (T = u("li")),
        (y = h("Steepest piece ")),
        (J = h(F)),
        (te = h("%")),
        V && V.c(),
        (z = L()),
        (_e = u("li")),
        (ie = h("Tightest curve about ")),
        (ge = h(ke)),
        (Se = h(" m radius")),
        K && K.c(),
        (ae = L()),
        Q && Q.c(),
        r(l, "class", "svelte-fyc9b2"),
        r(a, "d", (o = e[27].d)),
        r(a, "fill", "none"),
        r(a, "stroke", "#9aa0a6"),
        r(a, "stroke-width", (f = e[23] ? 2 : 1)),
        r(i, "width", "560"),
        r(i, "height", "300"),
        r(i, "class", "map svelte-fyc9b2"),
        r(d, "class", "report svelte-fyc9b2"),
        r(t, "class", "card svelte-fyc9b2"));
    },
    m(P, H) {
      (A(P, t, H), n(t, l), n(t, s), n(t, i), n(i, a));
      for (let fe = 0; fe < q.length; fe += 1) q[fe] && q[fe].m(i, null);
      (n(t, c),
        le && le.m(t, null),
        n(t, p),
        n(t, d),
        n(d, _),
        n(_, b),
        n(_, w),
        n(_, O),
        n(_, m),
        re && re.m(_, null),
        n(_, E),
        n(_, R),
        n(_, I),
        n(d, g),
        ue && ue.m(d, null),
        n(d, S),
        n(d, T),
        n(T, y),
        n(T, J),
        n(T, te),
        V && V.m(T, null),
        n(d, z),
        n(d, _e),
        n(_e, ie),
        n(_e, ge),
        n(_e, Se),
        K && K.m(_e, null),
        n(d, ae),
        Q && Q.m(d, null));
    },
    p(P, H) {
      if (
        (H[0] & 134217728 && o !== (o = P[27].d) && r(a, "d", o),
        H[0] & 8388608 && f !== (f = P[23] ? 2 : 1) && r(a, "stroke-width", f),
        H[0] & 142606338)
      ) {
        be = ye(P[1].stations);
        let fe;
        for (fe = 0; fe < be.length; fe += 1) {
          const me = ht(P, be, fe);
          q[fe]
            ? q[fe].p(me, H)
            : ((q[fe] = xt(me)), q[fe].c(), q[fe].m(i, null));
        }
        for (; fe < q.length; fe += 1) q[fe].d(1);
        q.length = be.length;
      }
      (P[26]
        ? le
          ? le.p(P, H)
          : ((le = el(P)), le.c(), le.m(t, p))
        : le && (le.d(1), (le = null)),
        H[0] & 2 && v !== (v = P[1].report.lengthKm.toFixed(2) + "") && j(b, v),
        H[0] & 2 && k !== (k = P[1].stations.length + "") && j(O, k),
        P[2]
          ? re
            ? re.p(P, H)
            : ((re = ll(P)), re.c(), re.m(_, E))
          : re && (re.d(1), (re = null)),
        H[0] & 2 && G !== (G = P[1].report.tracks + "") && j(R, G),
        P[2]
          ? ue
            ? ue.p(P, H)
            : ((ue = nl(P)), ue.c(), ue.m(d, S))
          : ue && (ue.d(1), (ue = null)),
        H[0] & 2 &&
          F !== (F = P[1].report.maxGradePct.toFixed(2) + "") &&
          j(J, F),
        P[1].report.steepAt.length
          ? V
            ? V.p(P, H)
            : ((V = sl(P)), V.c(), V.m(T, null))
          : V && (V.d(1), (V = null)),
        H[0] & 2 &&
          ke !== (ke = Math.round(P[1].report.minRadiusM) + "") &&
          j(ge, ke),
        P[1].report.belowMinRadius
          ? K
            ? K.p(P, H)
            : ((K = il(P)), K.c(), K.m(_e, null))
          : K && (K.d(1), (K = null)),
        P[1].report.featuresShort.length
          ? Q
            ? Q.p(P, H)
            : ((Q = al(P)), Q.c(), Q.m(d, null))
          : Q && (Q.d(1), (Q = null)));
    },
    d(P) {
      (P && C(t),
        Fe(q, P),
        le && le.d(),
        re && re.d(),
        ue && ue.d(),
        V && V.d(),
        K && K.d(),
        Q && Q.d());
    },
  };
}
function $t(e) {
  let t,
    l = e[94].name + "",
    s,
    i,
    a;
  return {
    c() {
      ((t = je("text")),
        (s = h(l)),
        r(t, "x", (i = e[95][0] + 5)),
        r(t, "y", (a = e[95][1] - 5)),
        r(t, "class", "svelte-fyc9b2"));
    },
    m(o, f) {
      (A(o, t, f), n(t, s));
    },
    p(o, f) {
      (f[0] & 2 && l !== (l = o[94].name + "") && j(s, l),
        f[0] & 134217730 && i !== (i = o[95][0] + 5) && r(t, "x", i),
        f[0] & 134217730 && a !== (a = o[95][1] - 5) && r(t, "y", a));
    },
    d(o) {
      o && C(t);
    },
  };
}
function xt(e) {
  let t,
    l,
    s,
    i,
    a,
    o = e[23] && $t(e);
  return {
    c() {
      ((t = je("circle")),
        o && o.c(),
        (a = nt()),
        r(t, "cx", (l = e[95][0])),
        r(t, "cy", (s = e[95][1])),
        r(t, "r", (i = e[23] ? 3.5 : 1.5)),
        r(t, "fill", "#4c8dff"));
    },
    m(f, c) {
      (A(f, t, c), o && o.m(f, c), A(f, a, c));
    },
    p(f, c) {
      (c[0] & 134217730 && l !== (l = f[95][0]) && r(t, "cx", l),
        c[0] & 134217730 && s !== (s = f[95][1]) && r(t, "cy", s),
        c[0] & 8388608 && i !== (i = f[23] ? 3.5 : 1.5) && r(t, "r", i),
        f[23]
          ? o
            ? o.p(f, c)
            : ((o = $t(f)), o.c(), o.m(a.parentNode, a))
          : o && (o.d(1), (o = null)));
    },
    d(f) {
      (f && (C(t), C(a)), o && o.d(f));
    },
  };
}
function el(e) {
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c = e[26].hi + "",
    p,
    d,
    _,
    v = e[26].lo + "",
    b,
    w,
    k,
    O = e[29](e[26].L) + "",
    m,
    E,
    G,
    R,
    I = ye(e[25]),
    g = [];
  for (let S = 0; S < I.length; S += 1) g[S] = tl(pt(e, I, S));
  return {
    c() {
      t = je("svg");
      for (let S = 0; S < g.length; S += 1) g[S].c();
      ((l = je("line")),
        (a = je("path")),
        (f = je("text")),
        (p = h(c)),
        (_ = je("text")),
        (b = h(v)),
        (k = je("text")),
        (m = h(O)),
        (E = h(" km")),
        (G = L()),
        (R = u("p")),
        (R.innerHTML =
          '<span class="b svelte-fyc9b2"></span> bridge <span class="t svelte-fyc9b2"></span> tunnel <span class="c svelte-fyc9b2"></span> crossing'),
        r(l, "x1", "30"),
        r(l, "x2", "550"),
        r(l, "y1", (s = e[26].Y(0))),
        r(l, "y2", (i = e[26].Y(0))),
        r(l, "stroke", "#555"),
        r(a, "d", (o = e[26].d)),
        r(a, "fill", "none"),
        r(a, "stroke", "#e8eaed"),
        r(a, "stroke-width", "1.5"),
        r(f, "x", "2"),
        r(f, "y", (d = e[26].Y(e[26].hi) + 4)),
        r(f, "class", "svelte-fyc9b2"),
        r(_, "x", "2"),
        r(_, "y", (w = e[26].Y(e[26].lo))),
        r(_, "class", "svelte-fyc9b2"),
        r(k, "x", "500"),
        r(k, "y", "166"),
        r(k, "class", "svelte-fyc9b2"),
        r(t, "width", "560"),
        r(t, "height", "170"),
        r(t, "class", "prof svelte-fyc9b2"),
        r(R, "class", "legend svelte-fyc9b2"));
    },
    m(S, T) {
      A(S, t, T);
      for (let y = 0; y < g.length; y += 1) g[y] && g[y].m(t, null);
      (n(t, l),
        n(t, a),
        n(t, f),
        n(f, p),
        n(t, _),
        n(_, b),
        n(t, k),
        n(k, m),
        n(k, E),
        A(S, G, T),
        A(S, R, T));
    },
    p(S, T) {
      if (T[0] & 117440512) {
        I = ye(S[25]);
        let y;
        for (y = 0; y < I.length; y += 1) {
          const F = pt(S, I, y);
          g[y] ? g[y].p(F, T) : ((g[y] = tl(F)), g[y].c(), g[y].m(t, l));
        }
        for (; y < g.length; y += 1) g[y].d(1);
        g.length = I.length;
      }
      (T[0] & 67108864 && s !== (s = S[26].Y(0)) && r(l, "y1", s),
        T[0] & 67108864 && i !== (i = S[26].Y(0)) && r(l, "y2", i),
        T[0] & 67108864 && o !== (o = S[26].d) && r(a, "d", o),
        T[0] & 67108864 && c !== (c = S[26].hi + "") && j(p, c),
        T[0] & 67108864 && d !== (d = S[26].Y(S[26].hi) + 4) && r(f, "y", d),
        T[0] & 67108864 && v !== (v = S[26].lo + "") && j(b, v),
        T[0] & 67108864 && w !== (w = S[26].Y(S[26].lo)) && r(_, "y", w),
        T[0] & 67108864 && O !== (O = S[29](S[26].L) + "") && j(m, O));
    },
    d(S) {
      (S && (C(t), C(G), C(R)), Fe(g, S));
    },
  };
}
function En(e) {
  let t, l, s;
  return {
    c() {
      ((t = je("line")),
        r(t, "x1", (l = e[26].X(e[91].start - e[24] + 15))),
        r(t, "x2", (s = e[26].X(e[91].start - e[24] + 15))),
        r(t, "y1", "10"),
        r(t, "y2", "150"),
        r(t, "stroke", "#ff6b6b"));
    },
    m(i, a) {
      A(i, t, a);
    },
    p(i, a) {
      (a[0] & 117440512 &&
        l !== (l = i[26].X(i[91].start - i[24] + 15)) &&
        r(t, "x1", l),
        a[0] & 117440512 &&
          s !== (s = i[26].X(i[91].start - i[24] + 15)) &&
          r(t, "x2", s));
    },
    d(i) {
      i && C(t);
    },
  };
}
function Mn(e) {
  let t, l, s, i;
  return {
    c() {
      ((t = je("rect")),
        r(t, "x", (l = e[26].X(e[91].start - e[24]))),
        r(t, "y", "10"),
        r(
          t,
          "width",
          (s = Math.max(
            1,
            e[26].X(e[91].end - e[24]) - e[26].X(e[91].start - e[24]),
          )),
        ),
        r(t, "height", "140"),
        r(
          t,
          "fill",
          (i = e[91].kind === "bridge" ? "#fbbc0455" : "#9aa0a655"),
        ));
    },
    m(a, o) {
      A(a, t, o);
    },
    p(a, o) {
      (o[0] & 117440512 &&
        l !== (l = a[26].X(a[91].start - a[24])) &&
        r(t, "x", l),
        o[0] & 117440512 &&
          s !==
            (s = Math.max(
              1,
              a[26].X(a[91].end - a[24]) - a[26].X(a[91].start - a[24]),
            )) &&
          r(t, "width", s),
        o[0] & 33554432 &&
          i !== (i = a[91].kind === "bridge" ? "#fbbc0455" : "#9aa0a655") &&
          r(t, "fill", i));
    },
    d(a) {
      a && C(t);
    },
  };
}
function tl(e) {
  let t;
  function l(a, o) {
    return a[91].kind !== "crossing" ? Mn : En;
  }
  let s = l(e),
    i = s(e);
  return {
    c() {
      (i.c(), (t = nt()));
    },
    m(a, o) {
      (i.m(a, o), A(a, t, o));
    },
    p(a, o) {
      s === (s = l(a)) && i
        ? i.p(a, o)
        : (i.d(1), (i = s(a)), i && (i.c(), i.m(t.parentNode, t)));
    },
    d(a) {
      (a && C(t), i.d(a));
    },
  };
}
function ll(e) {
  let t = " ",
    l,
    s,
    i = e[1].stationGroups + "",
    a,
    o;
  return {
    c() {
      ((l = h(t)), (s = h("in ")), (a = h(i)), (o = h(" station groups")));
    },
    m(f, c) {
      (A(f, l, c), A(f, s, c), A(f, a, c), A(f, o, c));
    },
    p(f, c) {
      c[0] & 2 && i !== (i = f[1].stationGroups + "") && j(a, i);
    },
    d(f) {
      f && (C(l), C(s), C(a), C(o));
    },
  };
}
function nl(e) {
  let t,
    l = e[1].diamonds + "",
    s,
    i;
  return {
    c() {
      ((t = u("li")),
        (s = h(l)),
        (i = h(
          " level crossings between tracks (junctions and places where lines could not be kept apart)",
        )));
    },
    m(a, o) {
      (A(a, t, o), n(t, s), n(t, i));
    },
    p(a, o) {
      o[0] & 2 && l !== (l = a[1].diamonds + "") && j(s, l);
    },
    d(a) {
      a && C(t);
    },
  };
}
function sl(e) {
  let t, l, s;
  function i(f, c) {
    return f[2] ? Pn : Rn;
  }
  let a = i(e),
    o = a(e);
  return {
    c() {
      ((t = h(", ")), (l = u("b")), (s = h("over the limit ")), o.c());
    },
    m(f, c) {
      (A(f, t, c), A(f, l, c), n(l, s), o.m(l, null));
    },
    p(f, c) {
      a === (a = i(f)) && o
        ? o.p(f, c)
        : (o.d(1), (o = a(f)), o && (o.c(), o.m(l, null)));
    },
    d(f) {
      (f && (C(t), C(l)), o.d());
    },
  };
}
function Rn(e) {
  let t,
    l = e[1].report.steepAt.map(e[29]).join(", ") + "",
    s,
    i;
  return {
    c() {
      ((t = h("at ")), (s = h(l)), (i = h(" km")));
    },
    m(a, o) {
      (A(a, t, o), A(a, s, o), A(a, i, o));
    },
    p(a, o) {
      o[0] & 2 &&
        l !== (l = a[1].report.steepAt.map(a[29]).join(", ") + "") &&
        j(s, l);
    },
    d(a) {
      a && (C(t), C(s), C(i));
    },
  };
}
function Pn(e) {
  let t,
    l = e[1].report.steepAt.length + "",
    s,
    i;
  return {
    c() {
      ((t = h("in ")), (s = h(l)), (i = h(" places (see Check these)")));
    },
    m(a, o) {
      (A(a, t, o), A(a, s, o), A(a, i, o));
    },
    p(a, o) {
      o[0] & 2 && l !== (l = a[1].report.steepAt.length + "") && j(s, l);
    },
    d(a) {
      a && (C(t), C(s), C(i));
    },
  };
}
function il(e) {
  let t, l, s;
  function i(f, c) {
    return f[2] ? jn : Fn;
  }
  let a = i(e),
    o = a(e);
  return {
    c() {
      ((t = h(", ")), (l = u("b")), (s = h("tighter than ")), o.c());
    },
    m(f, c) {
      (A(f, t, c), A(f, l, c), n(l, s), o.m(l, null));
    },
    p(f, c) {
      a === (a = i(f)) && o
        ? o.p(f, c)
        : (o.d(1), (o = a(f)), o && (o.c(), o.m(l, null)));
    },
    d(f) {
      (f && (C(t), C(l)), o.d());
    },
  };
}
function Fn(e) {
  let t,
    l = ze[e[1].report.trackType]?.minTurnRadius + "",
    s,
    i;
  return {
    c() {
      ((t = h("the ")),
        (s = h(l)),
        (i = h(" m minimum for this track in places")));
    },
    m(a, o) {
      (A(a, t, o), A(a, s, o), A(a, i, o));
    },
    p(a, o) {
      o[0] & 2 &&
        l !== (l = ze[a[1].report.trackType]?.minTurnRadius + "") &&
        j(s, l);
    },
    d(a) {
      a && (C(t), C(s), C(i));
    },
  };
}
function jn(e) {
  let t,
    l = e[1].report.belowMinRadius + "",
    s,
    i;
  return {
    c() {
      ((t = h("the track type allows in ")), (s = h(l)), (i = h(" places")));
    },
    m(a, o) {
      (A(a, t, o), A(a, s, o), A(a, i, o));
    },
    p(a, o) {
      o[0] & 2 && l !== (l = a[1].report.belowMinRadius + "") && j(s, l);
    },
    d(a) {
      a && (C(t), C(s), C(i));
    },
  };
}
function al(e) {
  let t,
    l = e[1].report.featuresShort.length + "",
    s,
    i;
  return {
    c() {
      ((t = u("li")),
        (s = h(l)),
        (i = h(
          " bridges or tunnels cannot reach their level (too short or too close to a station)",
        )));
    },
    m(a, o) {
      (A(a, t, o), n(t, s), n(t, i));
    },
    p(a, o) {
      o[0] & 2 && l !== (l = a[1].report.featuresShort.length + "") && j(s, l);
    },
    d(a) {
      a && C(t);
    },
  };
}
function Nn(e) {
  let t,
    l,
    s,
    i,
    a,
    o,
    f,
    c,
    p,
    d,
    _,
    v,
    b,
    w,
    k,
    O,
    m,
    E,
    G,
    R,
    I,
    g,
    S,
    T,
    y,
    F,
    J,
    te,
    z,
    _e,
    ie,
    ke,
    ge,
    Se,
    ae,
    be,
    q,
    le,
    re,
    ue,
    V = e[3] && At(e),
    K = e[7] && Tt(e),
    Q = e[7] && e[5].length && Ot(e),
    P = e[2] && Nt(e),
    H = e[0] && Ht(e);
  function fe(M, $) {
    if (M[28]) return An;
    if (M[18]) return Cn;
  }
  let me = fe(e),
    ne = me && me(e),
    oe = e[19] && Dt(e),
    ce = e[20] && Bt(e);
  function pe(M, $) {
    if (M[1] && M[27]) return On;
    if (!M[18]) return Tn;
  }
  let he = pe(e),
    se = he && he(e);
  return {
    c() {
      ((t = u("main")),
        (l = u("header")),
        (l.innerHTML =
          '<h1 class="svelte-fyc9b2">Line Tracer</h1> <span class="sub svelte-fyc9b2">Real railway lines from OpenStreetMap into Subway Builder saves</span>'),
        (s = L()),
        (i = u("div")),
        (a = u("section")),
        (o = u("div")),
        (f = u("h2")),
        (f.textContent = "1. Base save"),
        (c = L()),
        (p = u("button")),
        (p.textContent = "Open .metro…"),
        (d = L()),
        V && V.c(),
        (_ = L()),
        (v = u("div")),
        (b = u("h2")),
        (b.textContent = "2. Railway data"),
        (w = L()),
        (k = u("div")),
        (O = u("button")),
        (O.textContent = "Open Overpass export…"),
        (m = L()),
        (E = u("span")),
        (E.textContent = "or download an area:"),
        (G = L()),
        (R = u("div")),
        (I = u("input")),
        (g = u("input")),
        (S = L()),
        (T = u("input")),
        (y = u("input")),
        (F = L()),
        (J = u("button")),
        (J.textContent = "Download"),
        (te = L()),
        (z = u("button")),
        (z.textContent = "Copy query"),
        (_e = L()),
        K && K.c(),
        (ie = L()),
        Q && Q.c(),
        (ke = L()),
        P && P.c(),
        (ge = L()),
        H && H.c(),
        (Se = L()),
        (ae = u("section")),
        ne && ne.c(),
        (be = L()),
        oe && oe.c(),
        (q = L()),
        ce && ce.c(),
        (le = L()),
        se && se.c(),
        r(l, "class", "svelte-fyc9b2"),
        r(f, "class", "svelte-fyc9b2"),
        r(p, "class", "svelte-fyc9b2"),
        r(o, "class", "card svelte-fyc9b2"),
        r(b, "class", "svelte-fyc9b2"),
        r(O, "class", "svelte-fyc9b2"),
        r(E, "class", "dim svelte-fyc9b2"),
        r(k, "class", "row svelte-fyc9b2"),
        r(I, "placeholder", "south"),
        r(I, "class", "svelte-fyc9b2"),
        r(g, "placeholder", "west"),
        r(g, "class", "svelte-fyc9b2"),
        r(T, "placeholder", "north"),
        r(T, "class", "svelte-fyc9b2"),
        r(y, "placeholder", "east"),
        r(y, "class", "svelte-fyc9b2"),
        r(J, "class", "svelte-fyc9b2"),
        r(z, "class", "ghost svelte-fyc9b2"),
        r(R, "class", "row bbox svelte-fyc9b2"),
        r(v, "class", "card svelte-fyc9b2"),
        r(a, "class", "left svelte-fyc9b2"),
        r(ae, "class", "right svelte-fyc9b2"),
        r(i, "class", "cols svelte-fyc9b2"),
        r(t, "class", "svelte-fyc9b2"));
    },
    m(M, $) {
      (A(M, t, $),
        n(t, l),
        n(t, s),
        n(t, i),
        n(i, a),
        n(a, o),
        n(o, f),
        n(o, c),
        n(o, p),
        n(o, d),
        V && V.m(o, null),
        n(a, _),
        n(a, v),
        n(v, b),
        n(v, w),
        n(v, k),
        n(k, O),
        n(k, m),
        n(k, E),
        n(v, G),
        n(v, R),
        n(R, I),
        Z(I, e[8].s),
        n(R, g),
        Z(g, e[8].w),
        n(R, S),
        n(R, T),
        Z(T, e[8].n),
        n(R, y),
        Z(y, e[8].e),
        n(R, F),
        n(R, J),
        n(R, te),
        n(R, z),
        n(v, _e),
        K && K.m(v, null),
        n(a, ie),
        Q && Q.m(a, null),
        n(a, ke),
        P && P.m(a, null),
        n(a, ge),
        H && H.m(a, null),
        n(i, Se),
        n(i, ae),
        ne && ne.m(ae, null),
        n(ae, be),
        oe && oe.m(ae, null),
        n(ae, q),
        ce && ce.m(ae, null),
        n(ae, le),
        se && se.m(ae, null),
        re ||
          ((ue = [
            Y(p, "click", e[31]),
            Y(O, "click", e[32]),
            Y(I, "input", e[46]),
            Y(g, "input", e[47]),
            Y(T, "input", e[48]),
            Y(y, "input", e[49]),
            Y(J, "click", e[33]),
            Y(z, "click", e[34]),
          ]),
          (re = !0)));
    },
    p(M, $) {
      (M[3]
        ? V
          ? V.p(M, $)
          : ((V = At(M)), V.c(), V.m(o, null))
        : V && (V.d(1), (V = null)),
        $[0] & 256 && I.value !== M[8].s && Z(I, M[8].s),
        $[0] & 256 && g.value !== M[8].w && Z(g, M[8].w),
        $[0] & 256 && T.value !== M[8].n && Z(T, M[8].n),
        $[0] & 256 && y.value !== M[8].e && Z(y, M[8].e),
        M[7]
          ? K
            ? K.p(M, $)
            : ((K = Tt(M)), K.c(), K.m(v, null))
          : K && (K.d(1), (K = null)),
        M[7] && M[5].length
          ? Q
            ? Q.p(M, $)
            : ((Q = Ot(M)), Q.c(), Q.m(a, ke))
          : Q && (Q.d(1), (Q = null)),
        M[2]
          ? P
            ? P.p(M, $)
            : ((P = Nt(M)), P.c(), P.m(a, ge))
          : P && (P.d(1), (P = null)),
        M[0]
          ? H
            ? H.p(M, $)
            : ((H = Ht(M)), H.c(), H.m(a, null))
          : H && (H.d(1), (H = null)),
        me === (me = fe(M)) && ne
          ? ne.p(M, $)
          : (ne && ne.d(1), (ne = me && me(M)), ne && (ne.c(), ne.m(ae, be))),
        M[19]
          ? oe
            ? oe.p(M, $)
            : ((oe = Dt(M)), oe.c(), oe.m(ae, q))
          : oe && (oe.d(1), (oe = null)),
        M[20]
          ? ce
            ? ce.p(M, $)
            : ((ce = Bt(M)), ce.c(), ce.m(ae, le))
          : ce && (ce.d(1), (ce = null)),
        he === (he = pe(M)) && se
          ? se.p(M, $)
          : (se && se.d(1),
            (se = he && he(M)),
            se && (se.c(), se.m(ae, null))));
    },
    i: Pe,
    o: Pe,
    d(M) {
      (M && C(t),
        V && V.d(),
        K && K.d(),
        Q && Q.d(),
        P && P.d(),
        H && H.d(),
        ne && ne.d(),
        oe && oe.d(),
        ce && ce.d(),
        se && se.d(),
        (re = !1),
        Ee(ue));
    },
  };
}
function Un(e, t, l) {
  const s = e.outline,
    i = s.filter((g) => isFinite(g[0])),
    a = i.map((g) => g[1]),
    o = i.map((g) => g[0]);
  let f = 1 / 0,
    c = -1 / 0,
    p = 1 / 0,
    d = -1 / 0;
  for (let g = 0; g < i.length; g++)
    (a[g] < f && (f = a[g]),
      a[g] > c && (c = a[g]),
      o[g] < p && (p = o[g]),
      o[g] > d && (d = o[g]));
  const _ = Math.cos((((f + c) / 2) * Math.PI) / 180),
    v = p * _,
    b = d * _,
    w = f,
    k = c,
    O = Math.min((t - 40) / (b - v || 1), (l - 40) / (k - w || 1)),
    m = (t - (b - v) * O) / 2,
    E = (l - (k - w) * O) / 2,
    G = (g) => [m + (g[0] * _ - v) * O, l - (E + (g[1] - w) * O)];
  let R = "",
    I = !1;
  for (const g of s) {
    if (!isFinite(g[0])) {
      I = !1;
      continue;
    }
    ((R +=
      (I ? "L" : "M") +
      G(g)
        .map((S) => S.toFixed(1))
        .join(" ")),
      (I = !0));
  }
  return { d: R, P: G };
}
function In(e, t, l) {
  const s = e.profile[e.profile.length - 1]?.s || 1,
    i = e.profile.map((p) => p.z),
    a = Math.min(-6, ...i),
    o = Math.max(6, ...i),
    f = (p) => 30 + (p / s) * (t - 40),
    c = (p) => 10 + ((o - p) / (o - a)) * (l - 30);
  return {
    d: e.profile
      .map(
        (p, d) => (d ? "L" : "M") + f(p.s).toFixed(1) + " " + c(p.z).toFixed(1),
      )
      .join(""),
    X: f,
    Y: c,
    lo: a,
    hi: o,
    L: s,
  };
}
function zn(e, t, l) {
  let s, i, a, o, f, c, p;
  Wl(e, Ke, (U) => l(28, (p = U)));
  let d = !1,
    _ = null,
    v = "",
    b = "fresh",
    w = [],
    k = "",
    O = !1,
    m = { s: "", w: "", n: "", e: "" },
    E = null,
    G = [],
    R = 0,
    I = 0,
    g = { ...vn },
    S = "grade",
    T = 0,
    y = null,
    F = null,
    J = "one",
    te = {},
    z = null,
    _e = "",
    ie = "",
    ke = "",
    ge = "";
  const Se = (U) => (U / 1e3).toFixed(2),
    ae = () => ({
      mode: S,
      minLength: T,
      bridge: g.bridgeLevel,
      tunnel: g.tunnelLevel,
    });
  function be(U) {
    (U?.message !== "Cancelled." && l(19, (ke = U?.message ?? String(U))),
      l(18, (ie = "")));
  }
  async function q(U, B) {
    (l(19, (ke = "")), l(20, (ge = "")), l(18, (ie = U)));
    try {
      return await B();
    } catch (Le) {
      be(Le);
      return;
    } finally {
      l(18, (ie = ""));
    }
  }
  const le = (U) =>
    U < 60
      ? `${Math.round(U)} s`
      : `${Math.floor(U / 60)} min ${Math.round(U % 60)} s`;
  let re = Date.now();
  setInterval(() => {
    l(21, (re = Date.now()));
  }, 500);
  async function ue() {
    const U = await un();
    U &&
      (await q("Reading the save…", async () => {
        (l(3, (_ = await Re("loadBaseFile", { path: U.path }))),
          (d = !0),
          (v = _.name),
          _.drivingSide && l(13, ((g.drivingSide = _.drivingSide), g)));
        const B = _.viewport;
        (B &&
          !m.s &&
          l(
            8,
            (m = {
              s: (B.latitude - 0.05).toFixed(4),
              w: (B.longitude - 0.07).toFixed(4),
              n: (B.latitude + 0.05).toFixed(4),
              e: (B.longitude + 0.07).toFixed(4),
            }),
          ),
          _e || l(17, (_e = `${_.name}_traced`)),
          l(0, (y = null)),
          l(1, (F = null)),
          l(2, (z = null)));
      }));
  }
  async function V(U, B) {
    const Le = await Re(
      U.query ? "fetchOsm" : "loadOsmFile",
      U.query ? { query: U.query } : { path: U.path },
      { network: !0 },
    );
    tt && Le.path && (tt.lastPath = Le.path);
    (l(5, (w = Le.routes)),
      l(6, (k = B)),
      l(7, (O = !0)),
      l(9, (E = w[0]?.id ?? null)),
      l(0, (y = null)),
      l(1, (F = null)),
      l(2, (z = null)),
      l(16, (te = Object.fromEntries(w.map((Ue) => [Ue.id, !0])))),
      w.length
        ? J === "one" && (await H())
        : l(
            19,
            (ke =
              'No railway route relations in this data. The query must include route relations (relation["route"="train"]).'),
          ));
  }
  async function K() {
    const U = await cn();
    U &&
      (await q("Reading the railway data…", () =>
        V({ path: U.path }, U.path.split(/[\\/]/).pop() ?? U.path),
      ));
  }
  async function Q() {
    await q("Downloading from Overpass…", async () => {
      const [U, B, Le, Ue] = [m.s, m.w, m.n, m.e].map(Number);
      if ([U, B, Le, Ue].some((De) => !isFinite(De)) || U >= Le || B >= Ue)
        throw new Error(
          "Enter the area as south, west, north, east in decimal degrees.",
        );
      await V({ query: _t(U, B, Le, Ue) }, `Overpass ${U},${B},${Le},${Ue}`);
    });
  }
  async function P() {
    (await navigator.clipboard.writeText(_t(null)),
      l(
        20,
        (ge =
          "Query copied. Paste it into overpass-turbo.eu, move the map over the area you want, then Export > raw OSM data (no need to press Run)."),
      ));
  }
  async function H() {
    if (E === null) return;
    const U = await q("Tracing the route…", () => Re("stops", { routeId: E }));
    l(10, (G = U ?? []));
    const B = G.map((Le, Ue) => ({ s: Le, i: Ue })).filter(
      (Le) => !Le.s.name.startsWith("Unnamed"),
    );
    (l(11, (R = B[0]?.i ?? 0)),
      l(12, (I = B[B.length - 1]?.i ?? G.length - 1)),
      l(0, (y = null)),
      l(1, (F = null)));
  }
  async function fe() {
    (l(2, (z = null)),
      l(1, (F = null)),
      await q("Planning the line…", async () => {
        if (E === null)
          throw new Error("Load railway data and pick a route first.");
        const U = { ...g, routeId: E, fromStop: R, toStop: I };
        (l(0, (y = await Re("planLine", { opts: U, levels: ae(), mode: b }))),
          l(1, (F = await Re("generateLine", { plan: y }))));
      }));
  }
  function me() {
    if (y) {
      for (const U of y.features) {
        if (U.kind === "crossing") continue;
        const B = U.kind === "bridge" ? g.bridgeLevel : g.tunnelLevel;
        U.level = S === "tags" && U.length >= T ? B : 0;
      }
      (l(0, y), l(1, (F = null)));
    }
    z &&
      q("Updating levels…", async () => {
        (l(2, (z = await Re("levels", { levels: ae() }))), l(1, (F = null)));
      });
  }
  function ne(U) {
    ((S = U), me());
  }
  function oe(U) {
    if (!y) return;
    const B = y.stations[U];
    if (
      ((B.a = B.centre - B.length / 2),
      (B.b = B.centre + B.length / 2),
      l(0, (y.S0 = Math.max(0, y.stations[0].a)), y),
      l(
        0,
        (y.S1 = Math.min(y.chain.total, y.stations[y.stations.length - 1].b)),
        y,
      ),
      y.scissors.length === 2)
    ) {
      const Le = y.stations[0],
        Ue = y.stations[y.stations.length - 1],
        De = yn(y.options);
      l(
        0,
        (y.scissors = [
          { a: Le.b + 20, b: Le.b + 20 + De, level: 0 },
          { a: Ue.a - 20 - De, b: Ue.a - 20, level: 0 },
        ]),
        y,
      );
    }
    (l(0, y), l(1, (F = null)));
  }
  async function ce() {
    (l(0, (y = null)),
      l(1, (F = null)),
      await q("Planning every line…", async () => {
        const U = w.filter((Le) => te[Le.id]).map((Le) => Le.id);
        if (!U.length) throw new Error("Tick at least one route.");
        l(
          2,
          (z = await Re(
            "planAll",
            { ids: U, opts: g, levels: ae() },
            { network: !0 },
          )),
        );
        const B = await Re(
          "generateAll",
          { mode: b, drivingSide: g.drivingSide },
          { network: !0 },
        );
        (l(2, (z = { ...z, warnings: B.warnings })), l(1, (F = B)));
      }));
  }
  async function pe() {
    z
      ? await q("Building preview…", async () => {
          const U = await Re(
          "generateAll",
          { mode: b, drivingSide: g.drivingSide },
          { network: !0 },
        );
          (l(2, (z = { ...z, warnings: U.warnings })), l(1, (F = U)));
        })
      : y &&
        (await q("Building preview…", async () => {
          l(1, (F = await Re("generateLine", { plan: y })));
        }));
  }
  async function he() {
    await q("Writing save…", async () => {
      if (!d) throw new Error("Open a base save first (step 1).");
      if (!y && !z) throw new Error("Plan the line first.");
      if (!_e.trim()) throw new Error("Give the new save a name.");
      const B = await pn(_e.trim());
      if (!B) return;
      (await Re(
        "write",
        {
          plan: z ? null : y,
          mode: b,
          name: _e.trim(),
          outPath: B,
          drivingSide: g.drivingSide,
        },
        { network: !!z },
      ),
        B) &&
        l(
          20,
          (ge = `Saved ${B}. Copy it into your Subway Builder saves folder if it isn't there already.`),
        );
    });
  }
  const se = [[], []];
  function M() {
    ((b = this.__value), l(4, b));
  }
  function $() {
    ((b = this.__value), l(4, b));
  }
  function W() {
    ((m.s = this.value), l(8, m));
  }
  function de() {
    ((m.w = this.value), l(8, m));
  }
  function D() {
    ((m.n = this.value), l(8, m));
  }
  function Te() {
    ((m.e = this.value), l(8, m));
  }
  function Oe() {
    ((J = this.__value), l(15, J));
  }
  const Ne = () => {
    (l(2, (z = null)), l(1, (F = null)), G.length || H());
  };
  function we() {
    ((J = this.__value), l(15, J));
  }
  const Ce = () => {
    (l(0, (y = null)), l(1, (F = null)));
  };
  function Me(U) {
    ((te[U.id] = this.checked), l(16, te));
  }
  const ve = () => {
      l(16, (te = Object.fromEntries(w.map((U) => [U.id, !0]))));
    },
    X = () => {
      l(16, (te = Object.fromEntries(w.map((U) => [U.id, !1]))));
    };
  function N() {
    ((E = Be(this)), l(9, E), l(5, w));
  }
  function x() {
    ((R = Be(this)), l(11, R));
  }
  function ee() {
    ((I = Be(this)), l(12, I));
  }
  function We() {
    ((g.trackType = Be(this)), l(13, g));
  }
  function bl() {
    ((g.maxGrade = Ae(this.value)), l(13, g));
  }
  function ml() {
    ((g.defaultStationLength = Ae(this.value)), l(13, g));
  }
  function vl() {
    ((g.smoothing = Ae(this.value)), l(13, g));
  }
  function gl() {
    ((g.bridgeLevel = Ae(this.value)), l(13, g));
  }
  function yl() {
    ((g.tunnelLevel = Ae(this.value)), l(13, g));
  }
  function kl() {
    ((g.crossingClearance = Ae(this.value)), l(13, g));
  }
  function wl() {
    ((g.centreOnPlatforms = this.checked), l(13, g));
  }
  function Ll() {
    ((g.scissorsAtEnds = this.checked), l(13, g));
  }
  const Sl = () => ne("grade"),
    Cl = () => ne("tags");
  function Al() {
    ((T = Ae(this.value)), l(14, T));
  }
  function Tl() {
    ((_e = this.value), l(17, _e));
  }
  function Ol(U, B) {
    ((U[B].name = this.value), l(0, y));
  }
  const El = (U, B, Le) => {
    (l(0, (B[Le].name = gn(U.name)), y), oe(Le));
  };
  function Ml(U, B) {
    ((U[B].length = Ae(this.value)), l(0, y));
  }
  const Rl = (U) => oe(U),
    Pl = () => ne("grade"),
    Fl = () => ne("tags");
  function jl() {
    ((T = Ae(this.value)), l(14, T));
  }
  function Nl(U, B) {
    ((U[B].level = Ae(this.value)), l(25, a), l(0, y));
  }
  const Ul = () => {
    l(1, (F = null));
  };
  function Il() {
    ((_e = this.value), l(17, _e));
  }
  // 1.8.0: the side trains run on. It can change after planning, as the layout stays the same.
  function Ds() {
    ((g.drivingSide = this.value), l(13, g));
  }
  return (
    (e.$$.update = () => {
      (e.$$.dirty[0] & 2 && l(27, (s = F ? Un(F, 560, 300) : null)),
        e.$$.dirty[0] & 6 &&
          l(26, (i = F && !z && F.profile?.length ? In(F, 560, 170) : null)),
        e.$$.dirty[0] & 1 && l(25, (a = y?.features ?? [])),
        e.$$.dirty[0] & 1 && l(24, (o = y?.S0 ?? 0)),
        e.$$.dirty[0] & 2 && l(23, (f = F ? F.stations.length <= 60 : !1)),
        e.$$.dirty[0] & 4 &&
          l(22, (c = z ? z.corridors.reduce((U, B) => U + B.features, 0) : 0)));
    }),
    [
      y,
      F,
      z,
      _,
      b,
      w,
      k,
      O,
      m,
      E,
      G,
      R,
      I,
      g,
      T,
      J,
      te,
      _e,
      ie,
      ke,
      ge,
      re,
      c,
      f,
      o,
      a,
      i,
      s,
      p,
      Se,
      le,
      ue,
      K,
      Q,
      P,
      H,
      fe,
      me,
      ne,
      oe,
      ce,
      pe,
      he,
      M,
      se,
      $,
      W,
      de,
      D,
      Te,
      Oe,
      Ne,
      we,
      Ce,
      Me,
      ve,
      X,
      N,
      x,
      ee,
      We,
      bl,
      ml,
      vl,
      gl,
      yl,
      kl,
      wl,
      Ll,
      Sl,
      Cl,
      Al,
      Tl,
      Ol,
      El,
      Ml,
      Rl,
      Pl,
      Fl,
      jl,
      Nl,
      Ul,
      Il,
      Ds,
    ]
  );
}
class Gn extends $l {
  constructor(t) {
    (super(), Bl(this, t, zn, Nn, fl, {}, null, [-1, -1, -1, -1]));
  }
}
new Gn({ target: document.getElementById("app") });
