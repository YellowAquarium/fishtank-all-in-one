// The "3D WORLD" section of the shortcuts panel.
import { convertTo3D, makeGround, tilesNeeded } from './convert3d.js';
import { CITIES } from './cities.js';

const TILES = 'https://tiles.mapterhorn.com/12/';
const S = 'svelte-7iv6p4';           // the panel's own style scope
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = `${cls} ${S}`; if (text) e.textContent = text; return e; };

/** Downloads and decodes the terrain tiles. The pixels carry the heights, so the browser must not adjust any colours. */
async function loadTiles(keys, onDone) {
  const out = new Map(); let next = 0, done = 0, bytes = 0;
  const one = async key => {
    let err;
    for (let a = 0; a < 4; a++) {
      if (a) await new Promise(r => setTimeout(r, 700 * a));
      try {
        const res = await fetch(`${TILES}${key}.webp`);
        if (res.status === 404 || res.status === 204) return null;
        if (!res.ok) throw new Error(`the terrain server answered ${res.status}`);
        const blob = await res.blob(); bytes += blob.size;
        const img = await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
        const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0); img.close();
        const d = g.getImageData(0, 0, 512, 512).data, z = new Float32Array(512 * 512); for (let i = 0; i < z.length; i++) z[i] = d[4 * i] * 256 + d[4 * i + 1] + d[4 * i + 2] / 256 - 32768;
        return z;
      } catch (e) { err = e; }
    }
    throw new Error(`Could not download the terrain (${err?.message ?? err}). Check your internet connection and try again.`);
  };
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < keys.length) { const k = keys[next++]; out.set(k, await one(k)); onDone(++done, bytes); } }));
  return out;
}

const place = p => `${p[1].toFixed(5)}, ${p[0].toFixed(5)}`;
function describe(r) {
  const pct = (bad, km) => (km ? Math.min(100, 100 * (1 - bad / 1000 / km)).toFixed(1) : '100.0'); const sum = l => l.reduce((a, x) => a + x.m, 0);
  const lines = [`Converted ${r.tracks.toLocaleString()} track pieces`];
  if (r.km.tunnel) lines.push(`Tunnels: ${pct(sum(r.tunnelOut), r.km.tunnel)}% of ${r.km.tunnel.toFixed(0)} km still underground`);
  if (r.km.viaduct) lines.push(`Viaducts: ${pct(sum(r.viaductDown), r.km.viaduct)}% of ${r.km.viaduct.toFixed(0)} km still above the street`);
  if (r.trainsRemoved) lines.push(`Removed ${r.trainsRemoved} running trains`);
  const by = (l, k) => [...l].sort((a, b) => b[k] - a[k]);
  const check = [
    ...by(r.tunnelOut, 'm').map(x => `Tunnel comes up for ${x.m.toFixed(0)} m: ${place(x.at)}`),
    ...by(r.viaductDown, 'm').map(x => `Viaduct comes down for ${x.m.toFixed(0)} m: ${place(x.at)}`),
    ...by(r.steep, 'grade').map(x => `Steep, ${x.grade.toFixed(1)}% (limit ${x.limit.toFixed(1)}%): ${place(x.at)}`),
    ...r.closeCrossings.map(x => `Crossing tracks changed clearance (${Math.abs(x.was).toFixed(1)} m to ${Math.abs(x.now).toFixed(1)} m): ${place(x.at)}`),
  ];
  const hills = by(r.moved, 'm').map(x => `Runs ${x.m.toFixed(0)} m from its 2D height to get through hills: ${place(x.at)}`);
  return { lines, check, hills };
}

export function mount3d(panel, app) {
  const box = el('div', 'section'), title = el('div', 'section-title', '3D WORLD'), row = el('div', 'row'), hint = el('span', 'hint'), report = el('div', 'report');
  const label = el('label', 'check', 'City map '), pick = document.createElement('select'); pick.style.cssText = 'background:#000;color:inherit;border:1px solid currentColor;font:inherit;padding:2px 4px;max-width:220px'; label.append(pick);
  let busy = false, loaded = null, full = '';
  const slot = text => ({ default: [() => { let t; return { c() { t = app.text(text); }, m(a, b) { app.put(a, t, b); }, p() {}, d(x) { x && app.del(t); } }; }], });
  const button = (text, color, fn) => { const b = new app.Button({ target: row, props: { color, small: true, disabled: false, $$slots: slot(text), $$scope: { ctx: [] } } }); b.$on('click', fn); return b; };
  box.append(title, label, row, hint); panel.append(box);
  const go = button('CONVERT TO 3D WORLD', 'orange', () => run());
  const show = list => { report.textContent = ''; for (const [t, cls] of list) report.append(el('div', cls, t)); if (list.length) box.append(report); else report.remove(); };
  const state = s => {
    const d = s?.data, is3d = d?.worldMode === '3d', none = !d?.tracks?.length;
    go.$set({ disabled: busy || is3d || none }); pick.disabled = busy || is3d || none;
    if (!busy) hint.textContent = is3d ? 'This is a 3D World save.' : none ? 'There is no track to convert.' : 'Turns this 2D save into a 3D World (beta) save, with real hills and valleys. Downloads terrain, so it needs the internet. Your 2D file is not changed: you choose a new file when you save.';
  };
  const centre = d => { let x = 0, y = 0, n = 0; for (let i = 0; i < d.tracks.length; i += 7) { const c = d.tracks[i].coords[0]; x += c[0]; y += c[1]; n++; } return [x / n, y / n]; };
  const cities = s => {
    pick.textContent = ''; if (!s?.data?.tracks?.length) return; const [x, y] = centre(s.data), k = Math.cos((y * Math.PI) / 180);
    const l = CITIES.map(([code, name, la, lo]) => ({ code, name, km: Math.hypot((lo - x) * k, la - y) * 111 })).sort((a, b) => (b.code === s.cityCode) - (a.code === s.cityCode) || a.km - b.km);
    const ok = l.filter(c => c.km < 300 || c.code === s.cityCode); for (const c of ok) pick.append(new Option(`${c.name} (${c.code})`, c.code)); if (!ok.length) pick.append(new Option('No built-in city here', ''));
  };
  const un1 = app.save.subscribe(s => state(s)), un2 = app.loads.subscribe(v => { if (v !== loaded) { loaded = v; show([]); cities(app.get(app.save)); state(app.get(app.save)); } });

  async function run() {
    const s = app.get(app.save); if (!s || busy) return;
    if (!pick.value) { app.toast('3D World needs one of the game\'s built-in cities', 'error', 5000); return; }
    const at = loaded, city = pick.value; busy = true; state(s); show([]);
    try {
      hint.textContent = 'Preparing...'; await new Promise(r => setTimeout(r, 30));
      const copy = { data: structuredClone(s.data) }; const trains = copy.data.trains?.length ?? 0;
      app.reset(copy, { removeTrains: true, resetTime: false, clearTrackEditSession: true });
      const keys = tilesNeeded(copy.data), tiles = await loadTiles(keys, (n, b) => { hint.textContent = `Downloading terrain: ${n} of ${keys.length} (${(b / 1e6).toFixed(0)} MB)`; });
      const r = await convertTo3D(copy.data, makeGround(k => tiles.get(k)), (m, f) => { hint.textContent = `${m}${f ? `: ${Math.round(f * 100)}%` : '...'}`; });
      r.trainsRemoved = trains;
      if (at !== loaded || app.get(app.save) !== s) { app.toast('The save changed while converting; nothing was changed', 'error', 5000); return; }
      app.change(q => {
        q.data = copy.data; q.name = `${q.name}_3d`.slice(0, 64); q.cityCode = city; q._autosaveIndex = [];
        if (q._bundle) { q._bundle.autosaves = []; if (q._bundle.mainSave) { q._bundle.mainSave.cityUid = city; q._bundle.mainSave.id = crypto.randomUUID(); } }
      });
      app.file.set(`${app.baseName()}_3d.metro`); app.path.set(null);      // saving now always asks for a new file
      const o = describe(r); full = [...o.lines, '', 'CHECK THESE', ...(o.check.length ? o.check : ['Nothing to check']), '', 'DEEP TUNNELS AND HIGH VIADUCTS THROUGH HILLS (normal in mountains)', ...o.hills].join('\n');
      show([...o.lines.map(t => [t, 'ok']), ...(o.check.length ? [[`Check these (${o.check.length}):`, 'hint'], ...o.check.slice(0, 6).map(t => [t, 'hint'])] : []), ...(o.check.length > 6 ? [['The rest are in COPY FULL REPORT.', 'hint']] : []), ['Press SAVE AS to write the new 3D save.', 'ok']]);
      const wrap = el('div', 'row'); const b = new app.Button({ target: wrap, props: { color: 'cyan', small: true, disabled: false, $$slots: slot('COPY FULL REPORT'), $$scope: { ctx: [] } } });
      b.$on('click', async () => { try { await navigator.clipboard.writeText(full); app.toast('Report copied', 'success'); } catch { app.toast('Could not copy the report', 'error'); } }); report.append(wrap);
      app.toast('Converted to 3D World (not saved yet)', 'success', 5000);
    } catch (e) { app.toast(`Not converted: ${e?.message ?? e}`, 'error', 8000); show([[`Not converted: ${e?.message ?? e}`, 'hint'], ['Nothing was changed.', 'ok']]); console.error(e); } finally { busy = false; state(app.get(app.save)); }
  }
  return () => { un1(); un2(); go.$destroy(); box.remove(); };
}
