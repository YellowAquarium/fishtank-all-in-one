import { readFile, writeFile } from '@tauri-apps/plugin-fs';
import { open as openDialog, save as saveDialog } from '@tauri-apps/plugin-dialog';

export async function pickSaveBytes(): Promise<{ bytes: Uint8Array; path: string } | null> {
  const path = await openDialog({ multiple: false, filters: [{ name: 'Subway Builder save', extensions: ['metro'] }] });
  if (!path || Array.isArray(path)) return null;
  return { bytes: await readFile(path), path };
}

export async function pickOsmText(): Promise<{ text: string; path: string } | null> {
  const path = await openDialog({ multiple: false, filters: [{ name: 'Overpass JSON export', extensions: ['json', 'geojson', 'txt'] }] });
  if (!path || Array.isArray(path)) return null;
  return { text: new TextDecoder('utf-8').decode(await readFile(path)), path };
}

export function overpassQuery(s: number | null, w = 0, n = 0, e = 0): string {
  // s = null gives overpass-turbo's {{bbox}}: the area shown on its map
  const b = s === null ? '{{bbox}}' : `${s},${w},${n},${e}`;
  return `[out:json][timeout:120];
(
  way["railway"~"^(rail|subway|light_rail|narrow_gauge|monorail|platform)$"](${b});
  way["public_transport"="platform"](${b});
  node["railway"~"^(station|halt|stop|switch|buffer_stop)$"](${b});
  relation["route"~"^(train|subway|light_rail|monorail|tram)$"](${b});
);
out geom;`;
}

export async function fetchOverpassText(query: string): Promise<string> {
  const res = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(query),
  });
  if (!res.ok) throw new Error(`Overpass answered ${res.status}. It may be busy; try again in a minute, or use overpass-turbo.eu and open the export.`);
  return res.text();
}

export async function writeBytesAs(bytes: Uint8Array, suggested: string): Promise<string | null> {
  const path = await saveDialog({ defaultPath: suggested.endsWith('.metro') ? suggested : suggested + '.metro', filters: [{ name: 'Subway Builder save', extensions: ['metro'] }] });
  if (!path) return null;
  await writeFile(path, bytes);
  return path;
}
