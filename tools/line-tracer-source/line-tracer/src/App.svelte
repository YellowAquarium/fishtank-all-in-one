<script lang="ts">
  import { pickSaveBytes, pickOsmText, overpassQuery, fetchOverpassText, writeBytesAs } from './lib/io';
  import { call, cancel, progress } from './lib/client';
  import { DEFAULT_OPTIONS, formatStationName, VANILLA_TRACKS, scissorsLength } from './lib/engine';
  import type { RouteInfo, Stop, Plan, Options } from './lib/engine';

  // ---- state
  let hasBase = false, saveInfo: any = null, baseName = '';
  let mode: 'fresh' | 'add' = 'fresh';
  let routes: RouteInfo[] = [], osmLabel = '', haveOsm = false;
  let bbox = { s: '', w: '', n: '', e: '' };
  let routeId: number | null = null, stops: Stop[] = [], fromStop = 0, toStop = 0;
  let opts = { ...DEFAULT_OPTIONS };
  let featureDefault: 'grade' | 'tags' = 'grade', minFeatureLength = 0;
  let plan: Plan | null = null, gen: any = null;
  let buildMode: 'one' | 'all' = 'one';
  let chosenRoutes: Record<number, boolean> = {};
  let net: any = null;
  let saveName = '';
  let busy = '', error = '', notice = '';
  let working = false;

  const km = (m: number) => (m / 1000).toFixed(2);
  const levels = () => ({ mode: featureDefault, minLength: minFeatureLength, bridge: opts.bridgeLevel, tunnel: opts.tunnelLevel });
  function fail(e: any) { if (e?.message !== 'Cancelled.') error = e?.message ?? String(e); busy = ''; }
  async function run<T>(label: string, f: () => Promise<T>): Promise<T | undefined> {
    error = ''; notice = ''; busy = label; working = true;
    try { return await f(); } catch (e) { fail(e); return undefined; } finally { busy = ''; working = false; }
  }
  const fmt = (s: number) => s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} s`;
  let now = Date.now();
  setInterval(() => { now = Date.now(); }, 500);

  // ---- step 1: base save
  async function openSave() {
    const r = await pickSaveBytes(); if (!r) return;
    await run('Reading the save…', async () => {
      saveInfo = await call('loadBase', { bytes: r.bytes });
      hasBase = true; baseName = saveInfo.name;
      const vp = saveInfo.viewport;
      if (vp && !bbox.s) bbox = { s: (vp.latitude - 0.05).toFixed(4), w: (vp.longitude - 0.07).toFixed(4), n: (vp.latitude + 0.05).toFixed(4), e: (vp.longitude + 0.07).toFixed(4) };
      if (!saveName) saveName = `${saveInfo.name}_traced`;
      plan = null; gen = null; net = null;
    });
  }

  // ---- step 2: railway data
  async function useOsm(text: string, label: string) {
    const r: any = await call('loadOsm', { text }, { network: true });
    routes = r.routes; osmLabel = label; haveOsm = true;
    routeId = routes[0]?.id ?? null;
    plan = null; gen = null; net = null;
    chosenRoutes = Object.fromEntries(routes.map(x => [x.id, true]));
    if (!routes.length) error = 'No railway route relations in this data. The query must include route relations (relation["route"="train"]).';
    else if (buildMode === 'one') await loadStops();
  }
  async function openOsm() {
    const r = await pickOsmText(); if (!r) return;
    await run('Reading the railway data…', () => useOsm(r.text, r.path.split(/[\\/]/).pop() ?? r.path));
  }
  async function downloadOsm() {
    await run('Downloading from Overpass…', async () => {
      const [s, w, n, e] = [bbox.s, bbox.w, bbox.n, bbox.e].map(Number);
      if ([s, w, n, e].some(v => !isFinite(v)) || s >= n || w >= e) throw new Error('Enter the area as south, west, north, east in decimal degrees.');
      await useOsm(await fetchOverpassText(overpassQuery(s, w, n, e)), `Overpass ${s},${w},${n},${e}`);
    });
  }
  async function copyQuery() {
    await navigator.clipboard.writeText(overpassQuery(null));
    notice = 'Query copied. Paste it into overpass-turbo.eu, move the map over the area you want, then Export > raw OSM data (no need to press Run).';
  }

  // ---- step 3: one line
  async function loadStops() {
    if (routeId === null) return;
    const r = await run('Tracing the route…', () => call<Stop[]>('stops', { routeId }));
    stops = r ?? [];
    const named = stops.map((s, i) => ({ s, i })).filter(x => !x.s.name.startsWith('Unnamed'));
    fromStop = named[0]?.i ?? 0; toStop = named[named.length - 1]?.i ?? stops.length - 1;
    plan = null; gen = null;
  }
  async function makePlan() {
    net = null; gen = null;
    await run('Planning the line…', async () => {
      if (routeId === null) throw new Error('Load railway data and pick a route first.');
      const o: Options = { ...opts, routeId, fromStop, toStop };
      plan = await call<Plan>('planLine', { opts: o, levels: levels(), mode });
      gen = await call('generateLine', { plan });
    });
  }
  function applyFeatureDefaults() {
    if (plan) {
      for (const f of plan.features) {
        if (f.kind === 'crossing') continue;
        const tagLevel = f.kind === 'bridge' ? opts.bridgeLevel : opts.tunnelLevel;
        f.level = featureDefault === 'tags' && f.length >= minFeatureLength ? tagLevel : 0;
      }
      plan = plan; gen = null;
    }
    if (net) run('Updating levels…', async () => { net = await call('levels', { levels: levels() }); gen = null; });
  }
  function setAll(level: 'grade' | 'tags') { featureDefault = level; applyFeatureDefaults(); }
  function stationEdited(k: number) {
    if (!plan) return;
    const s = plan.stations[k];
    s.a = s.centre - s.length / 2; s.b = s.centre + s.length / 2;
    plan.S0 = Math.max(0, plan.stations[0].a); plan.S1 = Math.min(plan.chain.total, plan.stations[plan.stations.length - 1].b);
    if (plan.scissors.length === 2) {
      const f = plan.stations[0], l = plan.stations[plan.stations.length - 1];
      const len = scissorsLength(plan.options);
      plan.scissors = [{ a: f.b + 20, b: f.b + 20 + len, level: 0 }, { a: l.a - 20 - len, b: l.a - 20, level: 0 }];
    }
    plan = plan; gen = null;
  }

  // ---- step 3: every line
  async function planAll() {
    plan = null; gen = null;
    await run('Planning every line…', async () => {
      const ids = routes.filter(r => chosenRoutes[r.id]).map(r => r.id);
      if (!ids.length) throw new Error('Tick at least one route.');
      net = await call('planAll', { ids, opts, levels: levels() }, { network: true });
      const g: any = await call('generateAll', { mode }, { network: true });
      net = { ...net, warnings: g.warnings }; gen = g;
    });
  }

  async function preview() {
    if (net) await run('Building preview…', async () => { const g: any = await call('generateAll', { mode }, { network: true }); net = { ...net, warnings: g.warnings }; gen = g; });
    else if (plan) await run('Building preview…', async () => { gen = await call('generateLine', { plan }); });
  }

  // ---- step 6: write
  async function writeOut() {
    await run('Writing save…', async () => {
      if (!hasBase) throw new Error('Open a base save first (step 1).');
      if (!plan && !net) throw new Error('Plan the line first.');
      if (!saveName.trim()) throw new Error('Give the new save a name.');
      const bytes = await call<Uint8Array>('write', { plan: net ? null : plan, mode, name: saveName.trim() }, { network: !!net });
      const out = await writeBytesAs(bytes, saveName.trim());
      if (out) notice = `Saved ${out}. Copy it into your Subway Builder saves folder if it isn't there already.`;
    });
  }

  // ---- preview drawing
  function mapPath(g: any, W: number, H: number) {
    const pts: [number, number][] = g.outline;
    const fin = pts.filter(p => isFinite(p[0]));
    const lats = fin.map(p => p[1]), lngs = fin.map(p => p[0]);
    let minLat = Infinity, maxLat = -Infinity, minLng = Infinity, maxLng = -Infinity;
    for (let i = 0; i < fin.length; i++) { if (lats[i] < minLat) minLat = lats[i]; if (lats[i] > maxLat) maxLat = lats[i]; if (lngs[i] < minLng) minLng = lngs[i]; if (lngs[i] > maxLng) maxLng = lngs[i]; }
    const k = Math.cos(((minLat + maxLat) / 2) * Math.PI / 180);
    const minx = minLng * k, maxx = maxLng * k, miny = minLat, maxy = maxLat;
    const sc = Math.min((W - 40) / (maxx - minx || 1), (H - 40) / (maxy - miny || 1));
    const ox = (W - (maxx - minx) * sc) / 2, oy = (H - (maxy - miny) * sc) / 2;
    const P = (p: [number, number]) => [ox + (p[0] * k - minx) * sc, H - (oy + (p[1] - miny) * sc)];
    let d = '', pen = false;
    for (const p of pts) { if (!isFinite(p[0])) { pen = false; continue; } d += (pen ? 'L' : 'M') + P(p).map(v => v.toFixed(1)).join(' '); pen = true; }
    return { d, P };
  }
  function profilePath(g: any, W: number, H: number) {
    const L = g.profile[g.profile.length - 1]?.s || 1;
    const zs = g.profile.map((p: any) => p.z); const lo = Math.min(-6, ...zs), hi = Math.max(6, ...zs);
    const X = (s: number) => 30 + (s / L) * (W - 40), Y = (z: number) => 10 + (hi - z) / (hi - lo) * (H - 30);
    return { d: g.profile.map((p: any, i: number) => (i ? 'L' : 'M') + X(p.s).toFixed(1) + ' ' + Y(p.z).toFixed(1)).join(''), X, Y, lo, hi, L };
  }
  $: mp = gen ? mapPath(gen, 560, 300) : null;
  $: pp = gen && !net && gen.profile?.length ? profilePath(gen, 560, 170) : null;
  $: features = plan?.features ?? [];
  $: S0 = plan?.S0 ?? 0;
  $: showLabels = gen ? gen.stations.length <= 60 : false;
  $: featureCount = net ? net.corridors.reduce((a: number, c: any) => a + c.features, 0) : 0;
</script>

<main>
  <header>
    <h1>Line Tracer</h1>
    <span class="sub">Real railway lines from OpenStreetMap into Subway Builder saves</span>
  </header>

  <div class="cols">
    <section class="left">
      <div class="card">
        <h2>1. Base save</h2>
        <button on:click={openSave}>Open .metro…</button>
        {#if saveInfo}
          <p class="info">{saveInfo.name} ({saveInfo.city}): {saveInfo.stations} stations, {saveInfo.tracks} tracks, {saveInfo.routes} routes</p>
          <label><input type="radio" bind:group={mode} value="fresh" /> New save with only this line (city and settings kept)</label>
          <label><input type="radio" bind:group={mode} value="add" /> Add the line to this save (crossings with existing track are grade separated)</label>
        {/if}
      </div>

      <div class="card">
        <h2>2. Railway data</h2>
        <div class="row">
          <button on:click={openOsm}>Open Overpass export…</button>
          <span class="dim">or download an area:</span>
        </div>
        <div class="row bbox">
          <input placeholder="south" bind:value={bbox.s} /><input placeholder="west" bind:value={bbox.w} />
          <input placeholder="north" bind:value={bbox.n} /><input placeholder="east" bind:value={bbox.e} />
          <button on:click={downloadOsm}>Download</button>
          <button class="ghost" on:click={copyQuery}>Copy query</button>
        </div>
        {#if haveOsm}<p class="info">{osmLabel}: {routes.length} routes</p>{/if}
      </div>

      {#if haveOsm && routes.length}
        <div class="card">
          <h2>3. Line and stations</h2>
          <div class="row">
            <label class="check"><input type="radio" bind:group={buildMode} value="one" on:change={() => { net = null; gen = null; if (!stops.length) loadStops(); }} /> One line</label>
            <label class="check"><input type="radio" bind:group={buildMode} value="all" on:change={() => { plan = null; gen = null; }} /> Every line in the data</label>
          </div>
          {#if buildMode === 'all'}
            <div class="scroll short">
              {#each routes as r}
                <label class="check block"><input type="checkbox" bind:checked={chosenRoutes[r.id]} /> {r.name}{r.ref ? ` [${r.ref}]` : ''} <span class="dim">({r.stopCount} stops)</span></label>
              {/each}
            </div>
            <div class="row">
              <button class="ghost" on:click={() => { chosenRoutes = Object.fromEntries(routes.map(r => [r.id, true])); }}>Tick all</button>
              <button class="ghost" on:click={() => { chosenRoutes = Object.fromEntries(routes.map(r => [r.id, false])); }}>Untick all</button>
            </div>
          {:else}
          <label>Route
            <select bind:value={routeId} on:change={loadStops}>
              {#each routes as r}<option value={r.id}>{r.name}{r.ref ? ` [${r.ref}]` : ''} ({r.stopCount} stops)</option>{/each}
            </select>
          </label>
          {#if stops.length}
            <div class="row">
              <label>From <select bind:value={fromStop}>{#each stops as s, i}<option value={i}>{s.name} {s.nameJa}</option>{/each}</select></label>
              <label>To <select bind:value={toStop}>{#each stops as s, i}<option value={i}>{s.name} {s.nameJa}</option>{/each}</select></label>
            </div>
          {/if}
          {/if}
          <details>
            <summary>Track and station settings</summary>
            <div class="grid">
              <label>Track type
                <select bind:value={opts.trackType}>
                  <option value="auto">Automatic (from the OSM route)</option>
                  {#each Object.entries(VANILLA_TRACKS) as [id, t]}<option value={id}>{t.label}</option>{/each}
                </select>
              </label>
              <label>Max grade (%) <input type="number" step="0.1" bind:value={opts.maxGrade} /></label>
              <label>Default station length (m) <input type="number" bind:value={opts.defaultStationLength} /></label>
              <label>Smoothing (m) <input type="number" bind:value={opts.smoothing} /></label>
              <label>Bridge level (m) <input type="number" bind:value={opts.bridgeLevel} /></label>
              <label>Tunnel level (m) <input type="number" bind:value={opts.tunnelLevel} /></label>
              <label>Crossing clearance (m) <input type="number" bind:value={opts.crossingClearance} /></label>
              <label class="check"><input type="checkbox" bind:checked={opts.centreOnPlatforms} /> Centre stations on real platforms</label>
              <label class="check"><input type="checkbox" bind:checked={opts.scissorsAtEnds} /> Scissors crossover at both ends</label>
            </div>
          </details>
          {#if buildMode === 'all'}
            <button class="primary" on:click={planAll}>Plan every line</button>
          {:else}
            <button class="primary" on:click={makePlan}>Plan line</button>
          {/if}
        </div>
      {/if}

      {#if net}
        <div class="card">
          <h2>4. Lines ({net.corridors.length} stretches of track)</h2>
          <div class="scroll">
            <table>
              <tr><th>Route</th><th>Result</th></tr>
              {#each net.routesUsed as r}<tr><td>{r.name}</td><td class="dim">{r.status}</td></tr>{/each}
            </table>
          </div>
          <table class="gap">
            <tr><th>Stretch</th><th>Track</th><th>Length</th><th>Stations</th><th>Joins</th></tr>
            {#each net.corridors.slice(0, 300) as c}
              <tr><td>{c.name}</td><td class="dim">{VANILLA_TRACKS[c.trackType].label}</td><td>{km(c.length)} km</td><td>{c.stations}</td>
                <td class="dim">{c.junctions} junction{c.junctions === 1 ? '' : 's'}</td></tr>
            {/each}
            {#if net.corridors.length > 300}<tr><td colspan="5" class="dim">…and {net.corridors.length - 300} more</td></tr>{/if}
          </table>
        </div>
        <div class="card">
          <h2>5. Bridges and tunnels ({featureCount})</h2>
          <div class="row">
            <button class="ghost" on:click={() => setAll('grade')}>All at grade</button>
            <button class="ghost" on:click={() => setAll('tags')}>Use OSM tags</button>
            <label class="inline">only if longer than <input type="number" class="num" bind:value={minFeatureLength} on:change={applyFeatureDefaults} /> m</label>
          </div>
          <p class="dim small">Applies to every line. Where lines cross away from a junction, the later line is raised or lowered by the crossing clearance automatically.</p>
        </div>
        {#if net.warnings.length}
          <div class="card warn">
            <h2>Check these ({net.warnings.length})</h2>
            <div class="scroll short"><ul>{#each net.warnings.slice(0, 400) as w}<li>{w}</li>{/each}</ul>{#if net.warnings.length > 400}<p class="dim">…and {net.warnings.length - 400} more.</p>{/if}</div>
          </div>
        {/if}
        <div class="card">
          <h2>6. Write</h2>
          <label>Save name (shown in game) <input bind:value={saveName} /></label>
          <div class="row">
            <button on:click={preview}>Update preview</button>
            <button class="primary" on:click={writeOut}>Save as…</button>
          </div>
        </div>
      {/if}

      {#if plan}
        <div class="card">
          <p class="info">Track: {VANILLA_TRACKS[plan.options.trackType].label} ({plan.trackReason}), {plan.options.spacing.toFixed(2)} m between track centres</p>
          <h2>4. Stations ({plan.stations.length})</h2>
          <table>
            <tr><th>Name</th><th></th><th>Length (m)</th><th>Shift (m)</th><th>From</th></tr>
            {#each plan.stations as s, k}
              <tr>
                <td><input bind:value={s.name} on:change={() => { s.name = formatStationName(s.name); stationEdited(k); }} /></td>
                <td class="dim">{s.nameJa}</td>
                <td><input type="number" class="num" bind:value={s.length} on:change={() => stationEdited(k)} /></td>
                <td class="dim">{s.lateral.toFixed(1)}</td>
                <td class="dim">{s.platformSource}</td>
              </tr>
            {/each}
          </table>
        </div>

        <div class="card">
          <h2>5. Bridges, tunnels and crossings ({features.length})</h2>
          <div class="row">
            <button class="ghost" on:click={() => setAll('grade')}>All at grade</button>
            <button class="ghost" on:click={() => setAll('tags')}>Use OSM tags</button>
            <label class="inline">only if longer than <input type="number" class="num" bind:value={minFeatureLength} on:change={applyFeatureDefaults} /> m</label>
          </div>
          <div class="scroll">
            <table>
              <tr><th>At (km)</th><th>Type</th><th>Length</th><th>Name</th><th>Level (m)</th></tr>
              {#each features as f}
                <tr class:crossing={f.kind === 'crossing'}>
                  <td>{km(f.start - S0)}</td><td>{f.kind}</td><td>{Math.round(f.length)} m</td><td class="dim">{f.label}</td>
                  <td><input type="number" class="num" bind:value={f.level} on:change={() => { gen = null; }} /></td>
                </tr>
              {/each}
            </table>
          </div>
          <p class="dim small">Level 0 keeps a feature at grade. Stations and crossovers are always level; ramps use the max grade and spill into neighbouring track when there is no room.</p>
        </div>

        {#if plan.warnings.length}
          <div class="card warn">
            <h2>Check these</h2>
            <ul>{#each plan.warnings.slice(0, 12) as w}<li>{w}</li>{/each}</ul>
            {#if plan.warnings.length > 12}<p class="dim">…and {plan.warnings.length - 12} more.</p>{/if}
          </div>
        {/if}

        <div class="card">
          <h2>6. Write</h2>
          <label>Save name (shown in game) <input bind:value={saveName} /></label>
          <div class="row">
            <button on:click={preview}>Update preview</button>
            <button class="primary" on:click={writeOut}>Save as…</button>
          </div>
        </div>
      {/if}
    </section>

    <section class="right">
      {#if $progress}
        <div class="card progress">
          <div class="ptop"><b>{$progress.stage}</b>{#if $progress.total > 1}<span class="dim"> {$progress.done} of {$progress.total}</span>{/if}</div>
          <div class="bar"><div class="fill" style="width: {Math.round($progress.percent * 100)}%"></div></div>
          <div class="pbottom">
            <span>{Math.round($progress.percent * 100)}%</span>
            <span class="dim">{fmt((now - $progress.startedAt) / 1000)} elapsed{#if $progress.etaS !== null}, about {fmt($progress.etaS)} left{/if}</span>
            <button class="ghost" on:click={cancel}>Cancel</button>
          </div>
        </div>
      {:else if busy}<div class="status">{busy}</div>{/if}
      {#if error}<div class="status err">{error}</div>{/if}
      {#if notice}<div class="status ok">{notice}</div>{/if}
      {#if gen && mp}
        <div class="card">
          <h2>Preview</h2>
          <svg width="560" height="300" class="map">
            <path d={mp.d} fill="none" stroke="#9aa0a6" stroke-width={showLabels ? 2 : 1} />
            {#each gen.stations as s}
              {@const q = mp.P(s.coords)}
              <circle cx={q[0]} cy={q[1]} r={showLabels ? 3.5 : 1.5} fill="#4c8dff" />
              {#if showLabels}<text x={q[0] + 5} y={q[1] - 5}>{s.name}</text>{/if}
            {/each}
          </svg>
          {#if pp}
          <svg width="560" height="170" class="prof">
            {#each features as f}
              {#if f.kind !== 'crossing'}
                <rect x={pp.X(f.start - S0)} y="10" width={Math.max(1, pp.X(f.end - S0) - pp.X(f.start - S0))} height="140" fill={f.kind === 'bridge' ? '#fbbc0455' : '#9aa0a655'} />
              {:else}
                <line x1={pp.X(f.start - S0 + 15)} x2={pp.X(f.start - S0 + 15)} y1="10" y2="150" stroke="#ff6b6b" />
              {/if}
            {/each}
            <line x1="30" x2="550" y1={pp.Y(0)} y2={pp.Y(0)} stroke="#555" />
            <path d={pp.d} fill="none" stroke="#e8eaed" stroke-width="1.5" />
            <text x="2" y={pp.Y(pp.hi) + 4}>{pp.hi}</text><text x="2" y={pp.Y(pp.lo)}>{pp.lo}</text>
            <text x="500" y="166">{km(pp.L)} km</text>
          </svg>
          <p class="legend"><span class="b"></span> bridge <span class="t"></span> tunnel <span class="c"></span> crossing</p>
          {/if}
          <ul class="report">
            <li>{gen.report.lengthKm.toFixed(2)} km, {gen.stations.length} stations{#if net}{' '}in {gen.stationGroups} station groups{/if}, {gen.report.tracks} track pieces</li>
            {#if net}<li>{gen.diamonds} level crossings between tracks (junctions and places where lines could not be kept apart)</li>{/if}
            <li>Steepest piece {gen.report.maxGradePct.toFixed(2)}%{#if gen.report.steepAt.length}, <b>over the limit {#if net}in {gen.report.steepAt.length} places (see Check these){:else}at {gen.report.steepAt.map(km).join(', ')} km{/if}</b>{/if}</li>
            <li>Tightest curve about {Math.round(gen.report.minRadiusM)} m radius{#if gen.report.belowMinRadius}, <b>tighter than {#if net}the track type allows in {gen.report.belowMinRadius} places{:else}the {VANILLA_TRACKS[gen.report.trackType]?.minTurnRadius} m minimum for this track in places{/if}</b>{/if}</li>
            {#if gen.report.featuresShort.length}<li>{gen.report.featuresShort.length} bridges or tunnels cannot reach their level (too short or too close to a station)</li>{/if}
          </ul>
        </div>
      {:else if !busy}
        <div class="card dim">
          <p>Open a save, load railway data, pick the line and press Plan line. A preview of the layout and elevation profile shows here.</p>
        </div>
      {/if}
    </section>
  </div>
</main>

<style>
  main { display: flex; flex-direction: column; height: 100%; }
  header { padding: 12px 18px; border-bottom: 1px solid #2a2d33; display: flex; align-items: baseline; gap: 14px; }
  h1 { font-size: 20px; font-weight: 600; }
  .sub { color: #9aa0a6; font-size: 13px; }
  .cols { display: flex; flex: 1; min-height: 0; }
  .left { flex: 1.1; overflow-y: auto; padding: 12px; }
  .right { flex: 1; overflow-y: auto; padding: 12px; border-left: 1px solid #2a2d33; }
  .card { background: #1b1d22; border: 1px solid #2a2d33; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px; }
  .card.warn { border-color: #8a6d1d; }
  h2 { font-size: 14px; font-weight: 600; margin-bottom: 8px; color: #e8eaed; }
  label { display: block; margin: 6px 0; font-size: 13px; color: #c8ccd2; }
  label.inline, label.check { display: inline-flex; align-items: center; gap: 6px; }
  .row { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 6px 0; }
  .bbox input { width: 90px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 14px; margin: 8px 0; }
  input, select { background: #111317; color: #e8eaed; border: 1px solid #3a3e46; border-radius: 5px; padding: 4px 6px; font: inherit; font-size: 13px; }
  label > input:not([type=radio]):not([type=checkbox]), label > select { display: block; width: 100%; margin-top: 3px; }
  input.num { width: 70px; }
  button { background: #2b2f37; color: #e8eaed; border: 1px solid #3a3e46; border-radius: 6px; padding: 6px 12px; font: inherit; font-size: 13px; cursor: pointer; }
  button:hover { background: #343944; }
  button.primary { background: #1f5fd1; border-color: #2a6ff0; margin-top: 8px; }
  button.ghost { background: transparent; }
  details { margin: 8px 0; } summary { cursor: pointer; font-size: 13px; color: #9aa0a6; }
  table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
  th { text-align: left; color: #9aa0a6; font-weight: 500; padding: 3px 4px; }
  td { padding: 2px 4px; border-top: 1px solid #262930; }
  td input { width: 100%; }
  tr.crossing td { color: #ff9b9b; }
  .scroll { max-height: 280px; overflow-y: auto; }
  .scroll.short { max-height: 180px; }
  label.block { display: flex; }
  table.gap { margin-top: 10px; }
  .info { margin: 6px 0; font-size: 13px; color: #a8d5a2; }
  .dim { color: #8a9099; } .small { font-size: 12px; margin-top: 6px; }
  .status { padding: 8px 12px; border-radius: 6px; margin-bottom: 10px; background: #23272e; font-size: 13px; }
  .status.err { background: #4a1f24; color: #ffd6d6; } .status.ok { background: #1d3b26; color: #cdeccd; }
  svg { display: block; background: #121418; border-radius: 6px; margin-bottom: 8px; }
  svg text { fill: #c8ccd2; font-size: 10px; }
  .legend { font-size: 12px; color: #9aa0a6; }
  .legend span { display: inline-block; width: 12px; height: 10px; margin: 0 4px 0 10px; vertical-align: middle; }
  .legend .b { background: #fbbc0488; } .legend .t { background: #9aa0a688; } .legend .c { background: #ff6b6b; }
  .progress .ptop { font-size: 13px; margin-bottom: 8px; }
  .bar { height: 10px; background: #111317; border: 1px solid #3a3e46; border-radius: 6px; overflow: hidden; }
  .fill { height: 100%; background: #2a6ff0; transition: width 0.25s; }
  .pbottom { display: flex; gap: 12px; align-items: center; margin-top: 8px; font-size: 13px; }
  .pbottom button { margin-left: auto; }
  .report { font-size: 13px; margin: 8px 0 0 18px; color: #c8ccd2; }
  ul { margin-left: 18px; font-size: 13px; }
</style>
