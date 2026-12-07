/**
 * Editable CSV: export the values worth editing by hand (names, fares, route settings, owned trains,
 * money), edit them in any spreadsheet app, and import the edited file back into the same save.
 *
 * Layout: one CSV with stacked tables. Each table starts with a "## <table>" row, then a header row,
 * then one row per item. Rows are matched back to the save by their id, so only values in editable
 * columns can change; everything not in the file is untouched.
 *
 * The import is defensive against what spreadsheet apps do when saving a CSV: padding rows with empty
 * cells, upper-casing TRUE/FALSE, dropping the UTF-8 mark, switching to ; or tab separators, and
 * rounding or reformatting long numbers (a number that only differs by that rounding is not a change).
 */

import type { MetroSaveData } from './types.js';
import { syncMetadata } from './tools.js';

type Kind = 'text' | 'number' | 'int' | 'bool' | 'color' | 'enum';

interface Column {
  col: string;
  kind: Kind;
  get: (item: any) => any;
  set?: (item: any, value: any) => void;
  /** Allowed values for 'enum' columns */
  allowed?: string[];
  min?: number;
  /** Leave the cell out (blank) when the item does not have this value */
  optional?: boolean;
}

interface Table {
  name: string;
  items: { id: string; item: any; label: string }[];
  columns: Column[];
  readonly: { col: string; get: (item: any) => any }[];
}

const READONLY_SUFFIX = ' [read only]';
const BOM = '﻿';

function cell(v: any): string {
  const s = v === null || v === undefined ? '' : String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function path(obj: any, keys: string[]): any {
  return keys.reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
function setPath(obj: any, keys: string[], v: any) {
  let o = obj;
  for (let i = 0; i < keys.length - 1; i++) { if (o[keys[i]] == null || typeof o[keys[i]] !== 'object') o[keys[i]] = {}; o = o[keys[i]]; }
  o[keys[keys.length - 1]] = v;
}
const field = (col: string, kind: Kind, extra: Partial<Column> = {}): Column => {
  const keys = col.split('.');
  return { col, kind, get: (it) => path(it, keys), set: (it, v) => setPath(it, keys, v), ...extra };
};
const distinct = (vals: any[]) => [...new Set(vals.filter((v) => typeof v === 'string' && v !== ''))] as string[];

/** The tables, built from the save so allowed values reflect it. */
function buildTables(save: MetroSaveData): Table[] {
  const d: any = save.data ?? {};
  const main: any = (save as any)._bundle?.mainSave;
  const stations: any[] = d.stations ?? [];
  const routes: any[] = d.routes ?? [];
  const fares: any[] = d.fareGroups ?? [];
  const groups: any[] = d.stationGroups ?? [];
  const owned: Record<string, any> = d.ownedCarsByType ?? {};
  const stationName = new Map(stations.map((s) => [s.id, s.name]));
  const routeBullet = new Map(routes.map((r) => [r.id, r.bullet || r.fullName || r.id]));
  const trainTypes = distinct([...Object.keys(owned), ...routes.map((r) => r.trainType)]);
  const shapes = distinct(['circle', 'square', 'rounded-square', 'triangle', 'diamond', ...routes.map((r) => r.shape)]);

  const saveItem = { id: 'save', name: save.name, money: d.money, ownedTrainCount: d.ownedTrainCount };
  const tables: Table[] = [
    {
      name: 'save',
      items: [{ id: 'save', item: saveItem, label: 'save' }],
      columns: [
        { col: 'name', kind: 'text', get: (it) => it.name, set: (_it, v) => { save.name = v; if (main) main.name = v; } },
        { col: 'money', kind: 'number', get: (it) => it.money, set: (_it, v) => { d.money = v; } },
        { col: 'ownedTrainCount', kind: 'int', min: 0, get: (it) => it.ownedTrainCount, set: (_it, v) => { d.ownedTrainCount = v; } },
      ],
      readonly: [],
    },
    {
      name: 'stations',
      items: stations.map((s) => ({ id: s.id, item: s, label: s.name || s.id })),
      columns: [field('name', 'text')],
      readonly: [
        { col: 'routes', get: (s) => (s.routeIds ?? []).map((id: string) => routeBullet.get(id) ?? id).join(' ') },
        { col: 'lng', get: (s) => s.coords?.[0] },
        { col: 'lat', get: (s) => s.coords?.[1] },
      ],
    },
    {
      name: 'stationGroups',
      items: groups.map((g) => ({ id: g.id, item: g, label: g.name || g.id })),
      columns: [field('name', 'text')],
      readonly: [{ col: 'stations', get: (g) => (g.stationIds ?? []).map((id: string) => stationName.get(id) ?? id).join(' / ') }],
    },
    {
      name: 'routes',
      items: routes.map((r) => ({ id: r.id, item: r, label: `${r.bullet ?? ''} ${r.fullName ?? ''}`.trim() || r.id })),
      columns: [
        field('bullet', 'text'),
        field('fullName', 'text'),
        field('color', 'color'),
        field('textColor', 'color'),
        field('shape', 'enum', { allowed: shapes }),
        field('bordered', 'bool'),
        field('trainType', 'enum', { allowed: trainTypes }),
        field('carsPerTrain', 'int', { min: 1 }),
        field('trainSchedule.highDemand', 'int', { min: 0 }),
        field('trainSchedule.mediumDemand', 'int', { min: 0 }),
        field('trainSchedule.lowDemand', 'int', { min: 0 }),
        field('trainSchedule.veryLowDemand', 'int', { min: 0 }),
      ],
      readonly: [{ col: 'stops', get: (r) => (r.stNodes ?? []).length }],
    },
    {
      name: 'fareGroups',
      items: fares.map((f) => ({ id: f.id, item: f, label: f.name || f.id })),
      columns: [
        field('name', 'text'),
        field('fareSystem', 'enum', { allowed: distinct(fares.map((f) => f.fareSystem)) }),
        field('flatFare', 'number', { min: 0 }),
        field('boardingCharge', 'number', { min: 0 }),
        field('perKmRate', 'number', { min: 0 }),
        field('fareCap', 'number', { min: 0 }),
        field('distanceMode', 'enum', { allowed: distinct(fares.map((f) => f.distanceMode)) }),
        field('transferPolicy', 'enum', { allowed: distinct(fares.map((f) => f.transferPolicy)) }),
        field('zonePricingMode', 'enum', { allowed: distinct(fares.map((f) => f.zonePricingMode)) }),
        field('zoneBaseFare', 'number', { min: 0 }),
        field('zonePerZoneFare', 'number', { min: 0 }),
        field('offPeakFareMultiplier', 'number', { min: 0, optional: true }),
      ],
      readonly: [{ col: 'routes', get: (f) => (f.routeIds ?? []).map((id: string) => routeBullet.get(id) ?? id).join(' ') }],
    },
    {
      name: 'ownedByTrainType',
      items: Object.keys(owned).map((k) => ({ id: k, item: { trainType: k, owned: owned[k] }, label: k })),
      columns: [{ col: 'owned', kind: 'int', min: 0, get: (it) => it.owned, set: (it, v) => { owned[it.trainType] = v; } }],
      readonly: [],
    },
  ];
  return tables;
}

// ---------------------------------------------------------------------------
// Export
// ---------------------------------------------------------------------------

export function editableToCSV(save: MetroSaveData): string {
  const lines: string[] = [];
  lines.push(cell('# Metro Savefile Doctor editable CSV for "' + (save.name ?? '') + '". Edit values, keep the id column and the ## rows as they are, save as CSV (UTF-8), then use IMPORT CSV on the same save. Columns marked [read only] are for reference and ignored on import. Rows cannot be added or removed.'));
  lines.push('');
  for (const t of buildTables(save)) {
    lines.push(cell('## ' + t.name));
    lines.push(['id', ...t.columns.map((c) => c.col), ...t.readonly.map((r) => r.col + READONLY_SUFFIX)].map(cell).join(','));
    for (const it of t.items) {
      const vals = t.columns.map((c) => { const v = c.get(it.item); return v === undefined || v === null ? '' : v; });
      const ro = t.readonly.map((r) => r.get(it.item));
      lines.push([it.id, ...vals, ...ro].map(cell).join(','));
    }
    lines.push('');
  }
  return BOM + lines.join('\r\n') + '\r\n';
}

// ---------------------------------------------------------------------------
// Import
// ---------------------------------------------------------------------------

/** Parse CSV text (RFC 4180 quoting) with the given separator. */
function parseCSV(text: string, sep: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
      else cur += ch;
    } else if (ch === '"' && cur === '') q = true;
    else if (ch === sep) { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cur); rows.push(row); row = []; cur = '';
    } else cur += ch;
  }
  if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
  return rows;
}

function detectSeparator(text: string): string {
  const firstSection = text.split(/\r?\n/).find((l) => /^"?## /.test(l.replace(/^﻿/, '')));
  const idx = text.indexOf('\n', text.indexOf(firstSection ?? '') + 1);
  const header = text.slice(idx + 1, text.indexOf('\n', idx + 1));
  const counts: [string, number][] = [[',', (header.match(/,/g) || []).length], [';', (header.match(/;/g) || []).length], ['\t', (header.match(/\t/g) || []).length]];
  counts.sort((a, b) => b[1] - a[1]);
  return counts[0][1] > 0 ? counts[0][0] : ',';
}

/** Spreadsheets round long numbers when saving (e.g. 681811814685.0905 -> 6.81812E+11). */
function sameAsDisplayed(orig: number, text: string, parsed: number): boolean {
  if (parsed === orig) return true;
  const m = text.trim().replace(/^[-+]/, '').toLowerCase().split('e')[0].replace('.', '').replace(/^0+/, '');
  const digits = Math.max(1, Math.min(17, m.replace(/0+$/, '').length || 1));
  const rounded = Number(orig.toPrecision(digits));
  return Math.abs(rounded - parsed) <= Math.abs(parsed) * 1e-12;
}

function parseNumber(s: string): number | null {
  let t = s.trim().replace(/\s/g, '');
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t)) t = t.replace(/,/g, ''); // 1,234,567.8
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export interface CsvChange { table: string; id: string; label: string; column: string; from: any; to: any }
export interface CsvImportResult {
  changes: CsvChange[];
  errors: string[];
  warnings: string[];
  rowsRead: number;
  /** Apply the changes to the save (only allowed when there are no errors). */
  apply: () => number;
}

export function importEditableCSV(save: MetroSaveData, text: string): CsvImportResult {
  const errors: string[] = [], warnings: string[] = [], changes: (CsvChange & { set: () => void })[] = [];
  text = text.replace(/^﻿/, '');
  if (text.includes('�')) warnings.push('The file has characters that could not be read. Save it from your spreadsheet as CSV (UTF-8).');
  const rows = parseCSV(text, detectSeparator(text)).map((r) => { const x = [...r]; while (x.length && x[x.length - 1].trim() === '') x.pop(); return x; });
  const tables = new Map(buildTables(save).map((t) => [t.name, t]));
  let current: Table | null = null, header: string[] | null = null, rowsRead = 0;
  const seen = new Set<string>();

  rows.forEach((r, i) => {
    const line = i + 1;
    if (!r.length) { current = null; header = null; return; }
    const first = r[0].trim();
    if (first.startsWith('## ')) {
      const name = first.slice(3).trim();
      current = tables.get(name) ?? null; header = null;
      if (!current) errors.push(`Line ${line}: unknown table "${name}".`);
      return;
    }
    if (first.startsWith('#') || !current) return;
    if (!header) {
      header = r.map((h) => h.trim());
      if (header[0] !== 'id') { errors.push(`Line ${line}: the ${current.name} table's first column must be "id".`); current = null; }
      return;
    }
    rowsRead++;
    const id = first;
    const entry = current.items.find((x) => x.id === id);
    if (!entry) { errors.push(`Line ${line}: no ${current.name} item with id "${id}" in this save (rows cannot be added).`); return; }
    const key = current.name + '|' + id;
    if (seen.has(key)) { errors.push(`Line ${line}: ${current.name} "${entry.label}" appears twice.`); return; }
    seen.add(key);
    header.forEach((h, ci) => {
      if (ci === 0 || h.endsWith(READONLY_SUFFIX) || h === '') return;
      const col = current!.columns.find((c) => c.col === h);
      if (!col) { if (!warnings.some((w) => w.includes(`"${h}"`))) warnings.push(`Column "${h}" in ${current!.name} is not editable and was ignored.`); return; }
      const raw = r[ci] ?? '';
      const orig = col.get(entry.item);
      const where = `Line ${line}, ${current!.name} "${entry.label}", ${h}`;
      if (raw.trim() === '') {
        if (orig !== undefined && orig !== null && orig !== '' && !col.optional) warnings.push(`${where}: left blank, kept "${orig}".`);
        return;
      }
      let v: any;
      switch (col.kind) {
        case 'text':
          v = raw;
          break;
        case 'number':
        case 'int': {
          const n = parseNumber(raw);
          if (n === null) { errors.push(`${where}: "${raw}" is not a number.`); return; }
          if (typeof orig === 'number' && sameAsDisplayed(orig, raw, n)) return;
          if (col.kind === 'int' && !Number.isInteger(n)) { errors.push(`${where}: "${raw}" must be a whole number.`); return; }
          if (col.min !== undefined && n < col.min) { errors.push(`${where}: ${n} is below the minimum of ${col.min}.`); return; }
          v = n;
          break;
        }
        case 'bool': {
          const t = raw.trim().toLowerCase();
          if (t !== 'true' && t !== 'false') { errors.push(`${where}: "${raw}" must be TRUE or FALSE.`); return; }
          v = t === 'true';
          break;
        }
        case 'color': {
          const t = raw.trim();
          if (!/^#[0-9a-fA-F]{6}$/.test(t)) { errors.push(`${where}: "${raw}" must be a colour like #1A2B3C.`); return; }
          if (typeof orig === 'string' && orig.toLowerCase() === t.toLowerCase()) return;
          v = t;
          break;
        }
        case 'enum': {
          const t = raw.trim();
          if (!(col.allowed ?? []).includes(t)) { errors.push(`${where}: "${raw}" is not one of ${(col.allowed ?? []).join(', ')}.`); return; }
          v = t;
          break;
        }
      }
      if (v === orig) return;
      changes.push({ table: current!.name, id, label: entry.label, column: h, from: orig, to: v, set: () => col.set!(entry.item, v) });
    });
  });

  if (!rowsRead) errors.push('No data rows found. Is this an editable CSV exported by Metro Savefile Doctor?');
  return {
    changes: changes.map(({ set, ...c }) => c),
    errors,
    warnings,
    rowsRead,
    apply: () => {
      if (errors.length) throw new Error('The CSV has errors; nothing was changed.');
      changes.forEach((c) => c.set());
      syncMetadata(save);
      return changes.length;
    },
  };
}
