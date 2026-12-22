// Track simplification, as added in 1.5.0 (recovered from the compiled app, so the names are short).
// simplifyTracks(save, { tolerance, only }) drops points that move the line by less than the tolerance and joins short pieces.
const na = 63710088e-1,
  ce = Math.PI / 180;
function Gs(t, n) {
  const e = (n[1] - t[1]) * ce,
    a = (n[0] - t[0]) * ce,
    i =
      Math.sin(e / 2) ** 2 +
      Math.cos(t[1] * ce) * Math.cos(n[1] * ce) * Math.sin(a / 2) ** 2;
  return 2 * na * Math.asin(Math.min(1, Math.sqrt(i)));
}
function aa(t) {
  let n = 0;
  for (let e = 1; e < t.length; e++) n += Gs(t[e - 1], t[e]);
  return n;
}
const Qt = (t) => t[0].toFixed(6) + "," + t[1].toFixed(6),
  mn = (t, n) => Qt(t) === Qt(n);
function No(t, n) {
  if (t.length < 3 || !(n > 0)) return { coords: t, maxShift: 0 };
  const e = t[0][1] * ce,
    a = na * ce * Math.cos(e),
    i = na * ce,
    o = t.map((p) => [p[0] * a, p[1] * i]),
    l = (p, f, h) => {
      const w = h[0] - f[0],
        m = h[1] - f[1],
        x = w * w + m * m;
      let T = x > 0 ? ((p[0] - f[0]) * w + (p[1] - f[1]) * m) / x : 0;
      return (
        (T = Math.max(0, Math.min(1, T))),
        Math.hypot(p[0] - (f[0] + T * w), p[1] - (f[1] + T * m))
      );
    },
    s = new Uint8Array(o.length);
  s[0] = s[o.length - 1] = 1;
  const _ = [[0, o.length - 1]];
  for (; _.length; ) {
    const [p, f] = _.pop();
    let h = -1,
      w = -1;
    for (let m = p + 1; m < f; m++) {
      const x = l(o[m], o[p], o[f]);
      x > h && ((h = x), (w = m));
    }
    w >= 0 && h > n && ((s[w] = 1), _.push([p, w], [w, f]));
  }
  const r = [];
  for (let p = 0; p < o.length; p++) s[p] && r.push(t[p]);
  let c = 0,
    k = 0;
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
    ok: !1,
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
    messages: [],
  };
}
function Bs(t, n = {}) {
  const e = n.tolerance ?? 0.5,
    a = n.simplifyPoints ?? !0,
    i = n.combinePieces ?? !0,
    o = n.maxLength ?? 995,
    l = t.data,
    s = Ps(l);
  if (!Array.isArray(l.tracks) || !Array.isArray(l.trackGroups))
    return ((s.error = "This save has no track data."), s);
  if (l.trackEditSession)
    return (
      (s.error =
        'This save is in the middle of a track edit (the "Track edit mode" popup). Resume service, undo the changes or clear the popup first.'),
      s
    );
  const _ = (v) => {
      s.skipped[v] = (s.skipped[v] ?? 0) + 1;
    },
    r = l.tracks,
    c = l.trackGroups,
    k = new Map(r.map((v) => [v.id, v])),
    u = new Map();
  for (const v of c) for (const U of v.trackIds ?? []) u.set(U, v);
  s.pointsBefore = r.reduce((v, U) => v + (U.coords?.length ?? 0), 0);
  const p = n.only,
    f = (v) =>
      !!v &&
      (!p || p.has(v.id)) &&
      v.type == null &&
      !String(v.id).includes("@@") &&
      v.buildType === "constructed" &&
      Array.isArray(v.coords) &&
      v.coords.length >= 2,
    h = (v) =>
      v.type == null &&
      Array.isArray(v.trackIds) &&
      v.trackIds.length > 0 &&
      Array.isArray(v.centerLine) &&
      v.centerLine.length >= 2 &&
      Array.isArray(v.lanes) &&
      v.lanes.length === v.trackIds.length &&
      v.trackIds.every((U) => f(k.get(U))),
    w = new Set();
  for (const v of l.stations ?? [])
    for (const U of v.trackIds ?? []) w.add(String(U).split("@@")[0]);
  for (const v of l.stNodes ?? [])
    for (const U of v.trackIds ?? []) w.add(String(U).split("@@")[0]);
  const m = new Map();
  if (a) {
    for (const v of r) {
      if (!f(v) || w.has(v.id)) continue;
      const U = v.coords.length,
        { coords: Y, maxShift: et } = No(v.coords, e);
      if (Y.length === U) continue;
      const J = Number(v.length) || aa(v.coords),
        S = aa(Y);
      ((v.coords = Y),
        (v.length = S),
        (s.maxPointShift = Math.max(s.maxPointShift, et)),
        s.tracksSimplified++,
        m.set(v.id, {
          id: v.id,
          offset: 0,
          scale: J > 0 ? S / J : 1,
          len: S,
        }));
    }
    for (const v of c) {
      if (!h(v)) continue;
      const { coords: U } = No(v.centerLine, e);
      v.centerLine = U;
    }
  }
  const x = (v, U) => {
      const Y = v.trackIds.map((et, J) => ({ trackId: et, dir: v.lanes[J] }));
      return U
        ? {
            g: v,
            reversed: U,
            cl: [...v.centerLine].reverse(),
            lanes: Y.reverse().map((et) => ({
              trackId: et.trackId,
              dir:
                et.dir === "forward"
                  ? "backward"
                  : et.dir === "backward"
                    ? "forward"
                    : et.dir,
            })),
          }
        : { g: v, reversed: U, cl: v.centerLine, lanes: Y };
    },
    T = [];
  if (i) {
    const v = new Map();
    for (const z of r)
      if (!(!Array.isArray(z.coords) || z.coords.length < 2))
        for (const C of [z.coords[0], z.coords[z.coords.length - 1]])
          v.set(Qt(C), (v.get(Qt(C)) ?? 0) + 1);
    const U = new Map(),
      Y = c.filter((z) => h(z) && !z.trackIds.some((C) => w.has(C)));
    for (const z of c)
      if (!(!Array.isArray(z.centerLine) || z.centerLine.length < 2))
        for (const C of [!0, !1]) {
          const L = Qt(
              C ? z.centerLine[0] : z.centerLine[z.centerLine.length - 1],
            ),
            A = U.get(L) ?? [];
          (A.push({ g: z, atStart: C }), U.set(L, A));
        }
    const et = new Map();
    for (const z of l.signals ?? [])
      for (const C of z.signalTracks ?? [])
        if (C.areaCovered === "all") {
          const L = et.get(C.trackId) ?? new Set();
          (L.add(z.id), et.set(C.trackId, L));
        }
    const J = (z, C) => {
        const L = z ?? new Set(),
          A = C ?? new Set();
        if (L.size !== A.size) return !1;
        for (const Z of L) if (!A.has(Z)) return !1;
        return !0;
      },
      S = (z) =>
        (Number(z.endElevation) - Number(z.startElevation)) /
        Math.max(Number(z.length) || 1, 1e-9),
      O = (z) =>
        [
          z.trackType,
          z.cantEnabled,
          z.reversable,
          z.interactable,
          z.displayType,
        ]
          .map(String)
          .join("|"),
      g = (z, C) => {
        if (z.g.trackType !== C.g.trackType) return "different track type";
        if (
          z.g.trackLanesType !== C.g.trackLanesType ||
          z.lanes.length !== C.lanes.length
        )
          return "different lane layout";
        for (let L = 0; L < z.lanes.length; L++) {
          const A = k.get(z.lanes[L].trackId),
            Z = k.get(C.lanes[L].trackId);
          if (z.lanes[L].dir !== C.lanes[L].dir)
            return "different lane layout";
          if (O(A) !== O(Z)) return "different track settings";
          if (!A.curveGeometry || !Z.curveGeometry) return "no curve data";
          const V = A.coords[A.coords.length - 1],
            nt = A.coords[0],
            mt = Z.coords[0],
            Tt = Z.coords[Z.coords.length - 1];
          let zt = V,
            G = 0,
            j = 0;
          if (mn(V, mt))
            ((zt = V), (G = A.endElevation), (j = Z.startElevation));
          else if (mn(Tt, nt))
            ((zt = nt), (G = A.startElevation), (j = Z.endElevation));
          else return "lanes do not line up";
          if ((v.get(Qt(zt)) ?? 0) !== 2)
            return "junction or other track at the join";
          if (Math.abs(Number(G) - Number(j)) > 0.001)
            return "height step at the join";
          if (Math.abs(S(A) - S(Z)) > 1e-4)
            return "slope changes at the join";
          if (!J(et.get(A.id), et.get(Z.id))) return "signal block boundary";
        }
        return null;
      },
      y = new Set(),
      I = new Set(Y),
      R = (z) => {
        const C = z.cl[z.cl.length - 1],
          L = U.get(Qt(C)) ?? [];
        if (L.length !== 2)
          return (
            L.length > 2 && _("junction or other track at the join"),
            null
          );
        const A = L.find((nt) => nt.g !== z.g);
        if (!A || !I.has(A.g) || y.has(A.g)) return null;
        const Z = x(A.g, !A.atStart),
          V = g(z, Z);
        return V ? (_(V), null) : Z;
      },
      $ = (z) => {
        const C = x(z, !0),
          L = C.cl[C.cl.length - 1],
          A = U.get(Qt(L)) ?? [];
        if (A.length !== 2) return !1;
        const Z = A.find((V) => V.g !== z);
        return !Z || !I.has(Z.g) ? !1 : g(C, x(Z.g, !Z.atStart)) === null;
      },
      N = (z, C) => Number(k.get(z.lanes[C].trackId).length) || 0,
      W = (z) => {
        const C = [z];
        y.add(z.g);
        const L = z.lanes.map((A, Z) => N(z, Z));
        for (;;) {
          const A = R(C[C.length - 1]);
          if (!A) break;
          const Z = A.lanes.map((V, nt) => N(A, nt));
          if (L.some((V, nt) => V + Z[nt] > o)) {
            (_("combined length over the limit"),
              C.length > 1 && T.push([...C]),
              (C.length = 0),
              C.push(A),
              y.add(A.g),
              L.splice(0, L.length, ...Z));
            continue;
          }
          (C.push(A), y.add(A.g), L.forEach((V, nt) => (L[nt] += Z[nt])));
        }
        C.length > 1 && T.push(C);
      };
    for (const z of Y) !y.has(z) && !$(z) && W(x(z, !1));
    for (const z of Y) y.has(z) || W(x(z, !1));
  }
  const M = new Set(),
    D = new Set(),
    tt = (v, U) => {
      const Y = v.map((g) => {
        const y = g.t.curveGeometry;
        return (
          y &&
          (Array.isArray(y.profile)
            ? y
            : {
                ...y,
                profile: [
                  { position: 0, curvature: y.startCurvature ?? 0 },
                  { position: 1, curvature: y.endCurvature ?? 0 },
                ],
              })
        );
      });
      if (Y.some((g) => !g)) return;
      const et = Y.map((g) => Number(g.length) || 0),
        J = et.reduce((g, y) => g + y, 0) || U,
        S = [];
      let O = 0;
      return (
        v.forEach((g, y) => {
          for (const I of Y[y].profile) {
            const R = (O + Number(I.position) * et[y]) / J;
            (S.length && Math.abs(S[S.length - 1].position - R) < 1e-9) ||
              S.push({ position: R, curvature: I.curvature });
          }
          O += et[y];
        }),
        {
          ...Y[0],
          startCurvature: Y[0].startCurvature,
          endCurvature: Y[Y.length - 1].endCurvature,
          length: J,
          profile: S,
        }
      );
    };
  for (const v of T) {
    const U = v[0],
      Y = U.g,
      et = U.lanes.length,
      J = [];
    for (let y = 0; y < et; y++) {
      const I = v.map((Z) => k.get(Z.lanes[y].trackId)),
        $ = mn(I[0].coords[I[0].coords.length - 1], I[1].coords[0])
          ? I
          : [...I].reverse(),
        N = $[0],
        W = [...$[0].coords];
      for (const Z of $.slice(1)) W.push(...Z.coords.slice(1));
      let z = 0;
      for (const Z of $) {
        const V = m.get(Z.id),
          nt = Number(Z.length) || 0;
        (m.set(Z.id, { id: N.id, offset: z, scale: V?.scale ?? 1, len: nt }),
          (z += nt),
          Z !== N && M.add(Z.id));
      }
      const C = tt(
        $.map((Z) => ({ t: Z, flip: !1 })),
        z,
      );
      ((N.coords = W),
        (N.length = aa(W)),
        (N.endElevation = $[$.length - 1].endElevation),
        C && (N.curveGeometry = C));
      const L = $.find((Z) => Z.curveType && Z.curveType !== "straight");
      L && (N.curveType = L.curveType);
      const A = z > 0 ? N.length / z : 1;
      for (const Z of $) {
        const V = m.get(Z.id);
        ((V.offset *= A), (V.len *= A), (V.scale *= A));
      }
      J.push(N.id);
    }
    const S = [...U.cl];
    for (const y of v.slice(1)) S.push(...y.cl.slice(1));
    const O = [];
    for (const y of v) {
      const I = Array.isArray(y.g.nodes) ? [...y.g.nodes] : [],
        R = y.reversed
          ? I.reverse().map(($) => ({
              ...$,
              bearing:
                typeof $.bearing == "number"
                  ? (($.bearing + 360) % 360) - 180
                  : $.bearing,
            }))
          : I;
      for (const $ of R)
        (O.length &&
          Array.isArray($.coords) &&
          Array.isArray(O[O.length - 1].coords) &&
          mn($.coords, O[O.length - 1].coords)) ||
          O.push($);
    }
    const g = {
      ...Y,
      trackIds: J,
      lanes: U.lanes.map((y) => y.dir),
      centerLine: (U.reversed, S),
      ...(Array.isArray(Y.nodes) ? { nodes: O } : {}),
    };
    (U.reversed &&
      ((g.centerLine = [...S].reverse()),
      (g.trackIds = [...J].reverse()),
      (g.lanes = U.lanes
        .map((y) => y.dir)
        .reverse()
        .map((y) =>
          y === "forward" ? "backward" : y === "backward" ? "forward" : y,
        )),
      Array.isArray(Y.nodes) && (g.nodes = [...O].reverse())),
      Object.assign(Y, g));
    for (const y of v.slice(1)) D.add(y.g);
    ((s.groupsCombined += v.length - 1), s.chains++);
  }
  (M.size && (l.tracks = r.filter((v) => !M.has(v.id))),
    D.size && (l.trackGroups = c.filter((v) => !D.has(v))));
  const F = (v, U) =>
      v === "all"
        ? { start: U.offset, end: U.offset + U.len }
        : {
            start: U.offset + Number(v.start) * U.scale,
            end: U.offset + Number(v.end) * U.scale,
          },
    K = new Map(l.tracks.map((v) => [v.id, Number(v.length) || 0])),
    H = (v, U) => {
      const Y = K.get(U) ?? 0;
      return v.start <= 0.01 && v.end >= Y - 0.01
        ? "all"
        : { start: Math.max(0, v.start), end: Math.min(Y, v.end) };
    },
    X = (v, U, Y) => {
      const et = new Map();
      for (const S of v) {
        const O = et.get(S.id) ?? { r: [], extra: S.extra };
        (O.r.push(S.r), et.set(S.id, O));
      }
      const J = [];
      for (const [S, O] of et) {
        O.r.sort((y, I) => y.start - I.start);
        const g = [];
        for (const y of O.r) {
          const I = g[g.length - 1];
          I && y.start <= I.end + 0.01
            ? (I.end = Math.max(I.end, y.end))
            : g.push({ ...y });
        }
        for (const y of g)
          J.push({ ...O.extra, [Y]: S, areaCovered: H(y, U) });
      }
      return J;
    },
    q = (v) => {
      if (!Array.isArray(v)) return v;
      const U = [];
      let Y = 0;
      for (; Y < v.length; ) {
        const et = v[Y],
          [J, S] = String(et.trackId).split("@@"),
          O = m.get(J);
        if (!O || S) {
          (U.push(et), Y++);
          continue;
        }
        const g = [];
        for (; Y < v.length; ) {
          const R = v[Y],
            $ = String(R.trackId),
            N = m.get($);
          if (
            !N ||
            N.id !== O.id ||
            $.includes("@@") ||
            !!R.reversed != !!et.reversed
          )
            break;
          (g.push({ e: R, pl: N }), Y++);
        }
        const y = K.get(O.id) ?? 0,
          I = [];
        for (const { e: R, pl: $ } of g)
          for (const N of R.signals ?? []) {
            const { signalId: W, areaCovered: z, ...C } = N;
            I.push({ id: W, r: F(z, $), extra: C });
          }
        U.push({
          ...et,
          trackId: O.id,
          length: y,
          signals: X(I, O.id, "signalId"),
        });
      }
      return U;
    };
  let ft = 0,
    xt = 0;
  const lt = (v) => {
    if (Array.isArray(v))
      for (const U of v) {
        ft++;
        const Y = K.get(String(U.trackId).split("@@")[0]);
        Y !== void 0 &&
          !String(U.trackId).includes("@@") &&
          Math.abs(Number(U.length) - Y) > 0.05 &&
          xt++;
      }
  };
  for (const v of l.routes ?? []) {
    for (const U of v.stCombos ?? []) U.path = q(U.path);
    for (const U of v.terminusPlatformAlternates ?? [])
      for (const Y of U.platforms ?? [])
        (Y.arrival && (Y.arrival.path = q(Y.arrival.path)),
          Y.departure && (Y.departure.path = q(Y.departure.path)));
    for (const U of v.waypoints ?? []) {
      const [Y, et] = String(U.trackId ?? "").split("@@"),
        J = m.get(Y);
      J && !et && (U.trackId = J.id);
    }
    for (const U of v.stCombos ?? []) lt(U.path);
  }
  for (const v of l.signals ?? []) {
    if (!Array.isArray(v.signalTracks)) continue;
    const U = [],
      Y = new Map();
    for (const et of v.signalTracks) {
      const [J, S] = String(et.trackId).split("@@"),
        O = m.get(J);
      if (!O || S) {
        U.push(et);
        continue;
      }
      const { trackId: g, areaCovered: y, ...I } = et,
        R = Y.get(O.id) ?? [];
      (R.push({ id: O.id, r: F(y, O), extra: I }), Y.set(O.id, R));
    }
    for (const [et, J] of Y) U.push(...X(J, et, "trackId"));
    v.signalTracks = U;
  }
  const ut = (v) => {
    if (!v || !Array.isArray(v.tracks)) return;
    const U = [];
    for (const Y of v.tracks) {
      const [et, J] = String(Y.trackId).split("@@"),
        S = m.get(et);
      if (!S || J) {
        U.push(Y);
        continue;
      }
      const O = S.offset + Number(Y.headProgress) * S.scale,
        g = S.offset + Number(Y.tailProgress) * S.scale,
        y = U[U.length - 1];
      y && y.trackId === S.id
        ? ((y.headProgress = Math.max(y.headProgress, O)),
          (y.tailProgress = Math.min(y.tailProgress, g)),
          (y.triggeredSignalIds = [
            ...new Set([
              ...(y.triggeredSignalIds ?? []),
              ...(Y.triggeredSignalIds ?? []),
            ]),
          ]))
        : U.push({ ...Y, trackId: S.id, headProgress: O, tailProgress: g });
    }
    v.tracks = U;
  };
  for (const v of l.trains ?? []) {
    for (const U of Object.values(v.windows ?? {})) ut(U);
    if (v.stComboOverrides && typeof v.stComboOverrides == "object")
      for (const U of Object.values(v.stComboOverrides))
        U && Array.isArray(U.path) && (U.path = q(U.path));
  }
  return (
    (s.tracksAfter = l.tracks.length),
    (s.groupsAfter = l.trackGroups.length),
    (s.pointsAfter = l.tracks.reduce(
      (v, U) => v + (U.coords?.length ?? 0),
      0,
    )),
    xt &&
      s.messages.push(
        `${xt} of ${ft} route path steps don't match their track's length.`,
      ),
    (s.ok = !0),
    s
  );
}
export { Bs as simplifyTracks };
