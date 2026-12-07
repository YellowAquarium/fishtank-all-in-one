/**
 * Save-file exporters — turn a Subway Builder save into portable GIS/spreadsheet formats.
 *
 * Geometry model (from the game's types.ts):
 *   - Station.coords:  [lng, lat]           → Point
 *   - Track.coords:    [lng, lat][]         → LineString
 *   - Route:           stCombos[].path[].trackId (ordered) → LineString assembled
 *                      from the referenced tracks; styled by route.color.
 *
 * Everything here is dependency-free and runs in both the browser (desktop app)
 * and Node (CLI). KMZ is emitted as a ZIP with a single STORED (uncompressed)
 * entry so we don't need a compression library.
 */

import type { MetroSaveData } from './types.js';
import { editableToCSV } from './editable-csv.js';

type LngLat = [number, number];

/** Coordinate finite-ness guard (drops NaN / null geometry). */
function isLngLat(c: any): c is LngLat {
  return Array.isArray(c) && c.length >= 2 && Number.isFinite(c[0]) && Number.isFinite(c[1]);
}

function getData(save: MetroSaveData): any {
  return save?.data ?? {};
}

/** Assemble an ordered coordinate line for a route from its track path. */
function routeLine(route: any, trackById: Map<string, any>): LngLat[] {
  const line: LngLat[] = [];
  const push = (c: LngLat) => {
    const last = line[line.length - 1];
    // Skip exact-duplicate join points between consecutive tracks
    if (!last || last[0] !== c[0] || last[1] !== c[1]) line.push([c[0], c[1]]);
  };
  for (const combo of route?.stCombos || []) {
    for (const item of combo?.path || []) {
      const track = trackById.get(item?.trackId);
      for (const c of track?.coords || []) if (isLngLat(c)) push(c);
    }
  }
  // Fallback: some routes only carry stNode centers
  if (line.length === 0) {
    for (const stn of route?.stNodes || []) {
      if (stn && typeof stn === 'object' && isLngLat(stn.center)) push(stn.center);
    }
  }
  return line;
}

// ---------------------------------------------------------------------------
// GeoJSON
// ---------------------------------------------------------------------------

export function toGeoJSON(save: MetroSaveData): any {
  const data = getData(save);
  const stations: any[] = data.stations || [];
  const tracks: any[] = data.tracks || [];
  const routes: any[] = data.routes || [];
  const trackById = new Map<string, any>(tracks.map((t) => [t.id, t]));

  const features: any[] = [];

  for (const s of stations) {
    if (!isLngLat(s?.coords)) continue;
    features.push({
      type: 'Feature',
      geometry: { type: 'Point', coordinates: [s.coords[0], s.coords[1]] },
      properties: {
        kind: 'station',
        id: s.id,
        name: s.name ?? '',
        routeIds: (s.routeIds || []).join(','),
        stationType: s.stationType ?? '',
        buildType: s.buildType ?? '',
      },
    });
  }

  for (const r of routes) {
    const line = routeLine(r, trackById);
    if (line.length < 2) continue;
    features.push({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: line },
      properties: {
        kind: 'route',
        id: r.id,
        name: r.fullName ?? r.name ?? r.bullet ?? '',
        bullet: r.bullet ?? '',
        color: r.color ?? '#888888',
        active: r.active ?? true,
        // 'stroke' + 'stroke-width' are honored by geojson.io / Mapbox simplestyle
        stroke: r.color ?? '#888888',
        'stroke-width': 3,
      },
    });
  }

  // Raw track network as a separate layer (useful for debugging orphans)
  for (const t of tracks) {
    const coords = (t?.coords || []).filter(isLngLat);
    if (coords.length < 2) continue;
    features.push({
      type: 'Feature',
      geometry: { type: 'LineString', coordinates: coords },
      properties: { kind: 'track', id: t.id, trackType: t.trackType ?? '', length: t.length ?? null },
    });
  }

  return { type: 'FeatureCollection', features };
}

// ---------------------------------------------------------------------------
// KML / KMZ
// ---------------------------------------------------------------------------

function xmlEscape(s: any): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/** #rrggbb → KML aabbggrr (fully opaque). */
function kmlColor(hex: any): string {
  const m = /^#?([0-9a-fA-F]{6})$/.exec(String(hex || ''));
  if (!m) return 'ff888888';
  const rr = m[1].slice(0, 2);
  const gg = m[1].slice(2, 4);
  const bb = m[1].slice(4, 6);
  return `ff${bb}${gg}${rr}`.toLowerCase();
}

export function toKML(save: MetroSaveData): string {
  const data = getData(save);
  const stations: any[] = data.stations || [];
  const tracks: any[] = data.tracks || [];
  const routes: any[] = data.routes || [];
  const trackById = new Map<string, any>(tracks.map((t) => [t.id, t]));
  const docName = xmlEscape(save?.name || 'Subway Builder Save');

  const styles: string[] = [];
  const routeMarks: string[] = [];
  for (const r of routes) {
    const line = routeLine(r, trackById);
    if (line.length < 2) continue;
    const styleId = `route-${xmlEscape(r.id)}`;
    styles.push(
      `<Style id="${styleId}"><LineStyle><color>${kmlColor(r.color)}</color><width>4</width></LineStyle></Style>`
    );
    const coordStr = line.map(([lng, lat]) => `${lng},${lat},0`).join(' ');
    routeMarks.push(
      `<Placemark><name>${xmlEscape(r.fullName ?? r.name ?? r.bullet ?? r.id)}</name>` +
        `<styleUrl>#${styleId}</styleUrl>` +
        `<LineString><tessellate>1</tessellate><coordinates>${coordStr}</coordinates></LineString></Placemark>`
    );
  }

  const stationMarks: string[] = [];
  for (const s of stations) {
    if (!isLngLat(s?.coords)) continue;
    stationMarks.push(
      `<Placemark><name>${xmlEscape(s.name ?? s.id)}</name>` +
        `<description>${xmlEscape((s.routeIds || []).join(', '))}</description>` +
        `<Point><coordinates>${s.coords[0]},${s.coords[1]},0</coordinates></Point></Placemark>`
    );
  }

  return (
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>${docName}</name>\n` +
    styles.join('\n') +
    `\n<Folder><name>Routes</name>\n` +
    routeMarks.join('\n') +
    `\n</Folder>\n<Folder><name>Stations</name>\n` +
    stationMarks.join('\n') +
    `\n</Folder></Document></kml>\n`
  );
}

// Minimal ZIP writer (single STORED entry) — enough for a valid .kmz.
function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let j = 0; j < 8; j++) crc = crc & 1 ? (crc >>> 1) ^ 0xedb88320 : crc >>> 1;
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function zipStore(entryName: string, contents: Uint8Array): Uint8Array {
  const name = new TextEncoder().encode(entryName);
  const crc = crc32(contents);
  const size = contents.length;

  // Local file header (30 bytes + name)
  const local = new Uint8Array(30 + name.length);
  const lv = new DataView(local.buffer);
  lv.setUint32(0, 0x04034b50, true); // signature
  lv.setUint16(4, 20, true); // version needed
  lv.setUint16(6, 0, true); // flags
  lv.setUint16(8, 0, true); // method: 0 = store
  lv.setUint16(10, 0, true); // mod time
  lv.setUint16(12, 0x21, true); // mod date (1980-01-01)
  lv.setUint32(14, crc, true);
  lv.setUint32(18, size, true); // compressed size
  lv.setUint32(22, size, true); // uncompressed size
  lv.setUint16(26, name.length, true);
  lv.setUint16(28, 0, true); // extra length
  local.set(name, 30);

  // Central directory header (46 bytes + name)
  const central = new Uint8Array(46 + name.length);
  const cv = new DataView(central.buffer);
  cv.setUint32(0, 0x02014b50, true);
  cv.setUint16(4, 20, true); // version made by
  cv.setUint16(6, 20, true); // version needed
  cv.setUint16(8, 0, true);
  cv.setUint16(10, 0, true);
  cv.setUint16(12, 0, true);
  cv.setUint16(14, 0x21, true);
  cv.setUint32(16, crc, true);
  cv.setUint32(20, size, true);
  cv.setUint32(24, size, true);
  cv.setUint16(28, name.length, true);
  cv.setUint16(30, 0, true); // extra
  cv.setUint16(32, 0, true); // comment
  cv.setUint16(34, 0, true); // disk
  cv.setUint16(36, 0, true); // internal attrs
  cv.setUint32(38, 0, true); // external attrs
  cv.setUint32(42, 0, true); // local header offset
  central.set(name, 46);

  const localBlock = local.length + size;
  // End of central directory (22 bytes)
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, 1, true); // entries on disk
  ev.setUint16(10, 1, true); // total entries
  ev.setUint32(12, central.length, true); // central dir size
  ev.setUint32(16, localBlock, true); // central dir offset
  ev.setUint16(20, 0, true); // comment length

  const out = new Uint8Array(localBlock + central.length + end.length);
  let o = 0;
  out.set(local, o); o += local.length;
  out.set(contents, o); o += contents.length;
  out.set(central, o); o += central.length;
  out.set(end, o);
  return out;
}

export function toKMZ(save: MetroSaveData): Uint8Array {
  const kml = new TextEncoder().encode(toKML(save));
  return zipStore('doc.kml', kml);
}

// ---------------------------------------------------------------------------
// CSV
// ---------------------------------------------------------------------------

function csvCell(v: any): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** UTF-8 byte order mark: makes Excel read non-Latin text (e.g. Japanese names) correctly. */
const BOM = '\uFEFF';

function toCSV(headers: string[], rows: any[][]): string {
  return BOM + [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}

export function stationsToCSV(save: MetroSaveData): string {
  const stations: any[] = getData(save).stations || [];
  return toCSV(
    ['id', 'name', 'lng', 'lat', 'routeIds', 'stationType', 'buildType'],
    stations.map((s) => [
      s.id,
      s.name ?? '',
      isLngLat(s?.coords) ? s.coords[0] : '',
      isLngLat(s?.coords) ? s.coords[1] : '',
      (s.routeIds || []).join(' '),
      s.stationType ?? '',
      s.buildType ?? '',
    ])
  );
}

export function routesToCSV(save: MetroSaveData): string {
  const data = getData(save);
  const routes: any[] = data.routes || [];
  const stations: any[] = data.stations || [];
  return toCSV(
    ['id', 'name', 'bullet', 'color', 'active', 'stations', 'trackSegments'],
    routes.map((r) => {
      const numStations = stations.filter((s) => (s.routeIds || []).includes(r.id)).length;
      const numSegments = (r.stCombos || []).reduce(
        (n: number, c: any) => n + (c?.path?.length || 0),
        0
      );
      return [r.id, r.fullName ?? r.name ?? '', r.bullet ?? '', r.color ?? '', r.active ?? '', numStations, numSegments];
    })
  );
}

export function tracksToCSV(save: MetroSaveData): string {
  const tracks: any[] = getData(save).tracks || [];
  return toCSV(
    ['id', 'trackType', 'length', 'startElevation', 'endElevation', 'points'],
    tracks.map((t) => [t.id, t.trackType ?? '', t.length ?? '', t.startElevation ?? '', t.endElevation ?? '', (t.coords || []).length])
  );
}

export type ExportFormat = 'geojson' | 'kml' | 'kmz' | 'csv-stations' | 'csv-routes' | 'csv-tracks' | 'csv-all' | 'csv-edit';

/**
 * One-shot export dispatcher. Returns a string for text formats and a
 * Uint8Array for binary (kmz). Handy for CLI/desktop menus.
 */
export function exportSave(save: MetroSaveData, format: ExportFormat): string | Uint8Array {
  switch (format) {
    case 'geojson':
      return JSON.stringify(toGeoJSON(save), null, 2);
    case 'kml':
      return toKML(save);
    case 'kmz':
      return toKMZ(save);
    case 'csv-stations':
      return stationsToCSV(save);
    case 'csv-routes':
      return routesToCSV(save);
    case 'csv-tracks':
      return tracksToCSV(save);
    case 'csv-all':
      return allDataToCSV(save);
    case 'csv-edit':
      return editableToCSV(save);
    default:
      throw new Error(`Unknown export format: ${format}`);
  }
}

// ---------------------------------------------------------------------------
// Everything: a ZIP of CSV tables covering all decoded save data
// ---------------------------------------------------------------------------

/** Excel's limit for one cell; longer text goes to its own .txt file in the ZIP. */
const MAX_CELL = 32000;
/** Objects with more keys than this are lookup tables (e.g. keyed by route id) and become their own CSV. */
const MAP_KEYS = 40;
/** How deep nested objects are flattened into columns (a.b.c) before being written as JSON. */
const MAX_FLATTEN = 3;

type Table = { name: string; cols: string[]; colSet: Set<string>; rows: Record<string, any>[] };

const isPlainObject = (v: any) => v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Uint8Array);
const isObjectArray = (v: any) => Array.isArray(v) && v.length > 0 && v.every(isPlainObject);
const isMap = (v: any) => isPlainObject(v) && Object.keys(v).length > MAP_KEYS;
const safeName = (s: string) => s.replace(/[^A-Za-z0-9_.-]+/g, '_').slice(0, 120);

class TableSet {
  tables = new Map<string, Table>();
  extras: { name: string; text: string }[] = [];

  table(name: string): Table {
    let t = this.tables.get(name);
    if (!t) { t = { name, cols: [], colSet: new Set(), rows: [] }; this.tables.set(name, t); }
    return t;
  }

  /** A value for one cell; very long text is moved into its own file. */
  cell(v: any, where: string): any {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') v = JSON.stringify(v);
    if (typeof v === 'string' && v.length > MAX_CELL) {
      const name = 'long_text/' + safeName(where) + '.txt';
      this.extras.push({ name, text: v });
      return `[${v.length} characters in ${name}]`;
    }
    return v;
  }

  /** Add one object as a row; nested lists of objects and lookup tables become linked child tables. */
  addRow(tableName: string, obj: any, parentRef: string | null, index: number) {
    const t = this.table(tableName);
    const row: Record<string, any> = {};
    const put = (col: string, v: any) => {
      if (!t.colSet.has(col)) { t.colSet.add(col); t.cols.push(col); }
      row[col] = v;
    };
    // Rows without their own id get a unique row number, so child rows can point back to them
    let ref: string;
    if (obj && typeof obj.id === 'string') ref = obj.id;
    else { ref = `${safeName(tableName)}:${t.rows.length + 1}`; put('_row', ref); }
    if (parentRef !== null) { put('_parent', parentRef); put('_index', index); }
    const walk = (o: any, prefix: string, depth: number) => {
      for (const [k, v] of Object.entries(o)) {
        const col = prefix + k;
        if (isObjectArray(v) || isMap(v)) {
          const child = `${tableName}.${col}`;
          if (isObjectArray(v)) (v as any[]).forEach((x, i) => this.addRow(child, x, ref, i));
          else this.addMap(child, v, ref);
          const n = Array.isArray(v) ? v.length : Object.keys(v as object).length;
          put(col, `[${n} rows in ${safeName(child)}.csv]`);
        } else if (isPlainObject(v) && depth < MAX_FLATTEN && Object.keys(v as object).length) {
          walk(v, col + '.', depth + 1);
        } else {
          put(col, this.cell(v, `${tableName}.${ref}.${col}`));
        }
      }
    };
    walk(obj, '', 0);
    t.rows.push(row);
  }

  /** A lookup object (key -> value) as rows of key + value columns. */
  addMap(tableName: string, obj: any, parentRef: string | null) {
    let i = 0;
    for (const [k, v] of Object.entries(obj)) {
      if (isPlainObject(v)) this.addRow(tableName, { key: k, ...(v as any) }, parentRef, i);
      else if (isObjectArray(v)) (v as any[]).forEach((x, j) => this.addRow(tableName, { key: k, ...(x as any) }, parentRef, j));
      else this.addRow(tableName, { key: k, value: v }, parentRef, i);
      i++;
    }
  }
}

/**
 * Builds the tables for a save: one CSV per list in the save (tracks, stations, routes, signals...),
 * linked child tables for nested lists (e.g. routes.stCombos.path, rows point back via _parent),
 * and save_info.csv with every remaining single value as path,value.
 */
export function buildAllTables(save: MetroSaveData): { files: { name: string; text: string }[]; summary: { name: string; rows: number; cols: number }[] } {
  const ts = new TableSet();
  const info: [string, any][] = [];
  const main: any = (save as any)?._bundle?.mainSave ?? {};

  info.push(['save.name', save?.name ?? ''], ['save.cityCode', (save as any)?.cityCode ?? ''], ['save.gameSessionId', (save as any)?.gameSessionId ?? ''],
    ['save.version', (save as any)?.version ?? ''], ['save.timestamp', (save as any)?.timestamp ?? '']);

  const visit = (path: string, v: any) => {
    if (isObjectArray(v)) (v as any[]).forEach((x, i) => ts.addRow(path, x, null, i));
    else if (isMap(v)) ts.addMap(path, v, null);
    else if (isPlainObject(v)) { for (const [k, x] of Object.entries(v)) visit(path + '.' + k, x); }
    else info.push([path, ts.cell(v, path)]);
  };
  const data: any = save?.data ?? {};
  for (const [k, v] of Object.entries(data)) visit(k, v);
  // Everything else stored with the main save (metadata, thumbnails...), but not the data again
  for (const [k, v] of Object.entries(main)) if (k !== 'data') visit('mainSave.' + k, v);

  const files: { name: string; text: string }[] = [];
  const summary: { name: string; rows: number; cols: number }[] = [];
  files.push({ name: 'save_info.csv', text: toCSV(['path', 'value'], info) });
  summary.push({ name: 'save_info.csv', rows: info.length, cols: 2 });
  for (const t of ts.tables.values()) {
    const cols = [...t.cols].sort((a, b) => {
      const rank = (c: string) => (c === '_row' ? 0 : c === '_parent' ? 1 : c === '_index' ? 2 : c === 'id' ? 3 : c === 'key' ? 4 : 5);
      return rank(a) - rank(b);
    });
    const name = safeName(t.name) + '.csv';
    files.push({ name, text: toCSV(cols, t.rows.map((r) => cols.map((c) => r[c]))) });
    summary.push({ name, rows: t.rows.length, cols: cols.length });
  }
  for (const e of ts.extras) files.push(e);
  const readme = [
    'All decoded data from ' + (save?.name ?? 'the save') + ', one CSV per table.',
    '',
    'save_info.csv: every single setting or value, as path,value.',
    'Other CSVs: one row per item. Nested objects are flattened into columns named like a.b.c.',
    'Nested lists become their own CSV named parent.field.csv; their _parent column holds the id (or, for rows without an id, the _row number) of the row they belong to, and _index their position in that list.',
    'Lists of plain values (coordinates, id lists) are written as JSON text in one cell.',
    'Text too long for one spreadsheet cell is saved under long_text/ and the cell says where.',
    'Files are UTF-8; Excel opens them with non-Latin names intact.',
    '',
    'Tables:',
    ...summary.map((x) => `  ${x.name}: ${x.rows} rows, ${x.cols} columns`),
  ].join('\r\n');
  files.unshift({ name: 'README.txt', text: readme + '\r\n' });
  return { files, summary };
}

async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  const CS: any = (globalThis as any).CompressionStream;
  if (!CS) return null;
  try {
    const stream = new Blob([bytes as unknown as BlobPart]).stream().pipeThrough(new CS('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch {
    return null;
  }
}

/** ZIP with several entries; compressed (deflate) when the runtime supports it, else stored. */
async function zipFiles(entries: { name: string; data: Uint8Array }[]): Promise<Uint8Array> {
  const enc = new TextEncoder();
  const locals: Uint8Array[] = [];
  const centrals: Uint8Array[] = [];
  let offset = 0;
  for (const e of entries) {
    const name = enc.encode(e.name);
    const crc = crc32(e.data);
    const packed = await deflateRaw(e.data);
    const useDeflate = !!packed && packed.length < e.data.length;
    const body = useDeflate ? packed! : e.data;
    const method = useDeflate ? 8 : 0;
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x0800, true); // UTF-8 names
    lv.setUint16(8, method, true); lv.setUint16(10, 0, true); lv.setUint16(12, 0x21, true);
    lv.setUint32(14, crc, true); lv.setUint32(18, body.length, true); lv.setUint32(22, e.data.length, true);
    lv.setUint16(26, name.length, true); lv.setUint16(28, 0, true);
    local.set(name, 30);
    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, method, true); cv.setUint16(12, 0, true); cv.setUint16(14, 0x21, true);
    cv.setUint32(16, crc, true); cv.setUint32(20, body.length, true); cv.setUint32(24, e.data.length, true);
    cv.setUint16(28, name.length, true); cv.setUint16(30, 0, true); cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true); cv.setUint16(36, 0, true); cv.setUint32(38, 0, true); cv.setUint32(42, offset, true);
    central.set(name, 46);
    locals.push(local, body);
    centrals.push(central);
    offset += local.length + body.length;
  }
  const centralSize = centrals.reduce((n, c) => n + c.length, 0);
  const end = new Uint8Array(22);
  const ev = new DataView(end.buffer);
  ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, entries.length, true); ev.setUint16(10, entries.length, true);
  ev.setUint32(12, centralSize, true); ev.setUint32(16, offset, true);
  const out = new Uint8Array(offset + centralSize + 22);
  let o = 0;
  for (const part of [...locals, ...centrals, end]) { out.set(part, o); o += part.length; }
  return out;
}

/** All decoded save data as a ZIP of CSV tables. */
export async function exportAllCSV(save: MetroSaveData): Promise<Uint8Array> {
  const { files } = buildAllTables(save);
  const enc = new TextEncoder();
  return zipFiles(files.map((f) => ({ name: f.name, data: enc.encode(f.text) })));
}

// ---------------------------------------------------------------------------
// Everything in one CSV: one column per category, one item per row
// ---------------------------------------------------------------------------

/** Longest text written to one cell; Excel's own limit is 32,767 characters. */
const CELL_LIMIT = 32000;

/**
 * All decoded save data as a single CSV. Each category of the save (tracks, stations, routes,
 * signals, money, timeConfig...) gets its own column, and that column lists the category's items
 * one per row:
 *  - lists: one element per row, as JSON
 *  - groups of settings (objects): one "key: value" per row
 *  - single values: the value in the first row
 * An item longer than one spreadsheet cell continues in extra columns on the same row,
 * named "<category> (part 2)", "(part 3)"...; joining the parts in order gives the full item.
 */
export function allDataToCSV(save: MetroSaveData): string {
  const data: any = save?.data ?? {};
  const main: any = (save as any)?._bundle?.mainSave ?? {};
  const categories: { name: string; items: string[] }[] = [];

  const asText = (v: any): string => (typeof v === 'string' ? v : JSON.stringify(v) ?? '');
  const add = (name: string, v: any) => {
    let items: string[];
    if (Array.isArray(v)) items = v.map((x) => JSON.stringify(x) ?? 'null');
    else if (v !== null && typeof v === 'object') items = Object.entries(v).map(([k, x]) => `${k}: ${asText(x)}`);
    else items = [v === null || v === undefined ? '' : String(v)];
    categories.push({ name, items });
  };

  add('save', {
    name: save?.name ?? '',
    cityCode: (save as any)?.cityCode ?? '',
    gameSessionId: (save as any)?.gameSessionId ?? '',
    version: (save as any)?.version ?? '',
    timestamp: (save as any)?.timestamp ?? '',
  });
  for (const [k, v] of Object.entries(data)) add(k, v);
  for (const [k, v] of Object.entries(main)) if (k !== 'data') add('mainSave.' + k, v);

  // Work out how many part columns each category needs
  const cols: { title: string; cat: number; part: number }[] = [];
  categories.forEach((c, ci) => {
    const longest = c.items.reduce((m, s) => Math.max(m, s.length), 0);
    const parts = Math.max(1, Math.ceil(longest / CELL_LIMIT));
    for (let p = 0; p < parts; p++) cols.push({ title: p === 0 ? c.name : `${c.name} (part ${p + 1})`, cat: ci, part: p });
  });
  const rowCount = categories.reduce((m, c) => Math.max(m, c.items.length), 0);

  const lines: string[] = [cols.map((c) => csvCell(c.title)).join(',')];
  for (let r = 0; r < rowCount; r++) {
    const cells = cols.map((c) => {
      const item = categories[c.cat].items[r];
      if (item === undefined) return '';
      return csvCell(item.slice(c.part * CELL_LIMIT, (c.part + 1) * CELL_LIMIT));
    });
    lines.push(cells.join(','));
  }
  return BOM + lines.join('\r\n') + '\r\n';
}
