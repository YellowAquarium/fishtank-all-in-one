import { MOD_ID, TAG, effectiveLanguage, type OverlaySettings } from './config';
import { namespacedSourceId } from './style/prepare';
import type { ModdingAPI } from '../types/api';
import type { Station } from '../types/game-state';

/** How far the real station may be from the game station and still lend its name. */
export const STATION_NAME_RADIUS_M = 300;
const POLL_MS = 1000;
const LOOKUP_TIMEOUT_MS = 20000;
const STATION_SOURCE_ID = namespacedSourceId(MOD_ID, 'openrailwaymap_stations');
const STATION_SOURCE_LAYER = 'standard_railway_text_stations';
/** OpenRailwayMap station features that are passenger stops. */
const STOP_FEATURES = new Set(['station', 'halt', 'tram_stop']);
/** Stations that no longer exist on the ground are never used. */
const GONE_STATES = new Set(['abandoned', 'razed']);
/** The game names a platformless pocket track this; it is not a station. */
const POCKET_TRACK_NAME = 'Turnaround';

export type RealStation = {
  lon: number;
  lat: number;
  /** The native name (OSM `name`). */
  name: string;
  /** The English name (OSM `name:en`), or null when unknown or absent. */
  nameEn: string | null;
};

type Lookup = { stationId: string; nameWhenPlaced: string; coords: [number, number] };

type MapWithFeatures = {
  getSource: (id: string) => unknown;
  querySourceFeatures?: (sourceId: string, options?: { sourceLayer?: string }) => Array<{
    geometry?: { type?: string; coordinates?: unknown };
    properties?: Record<string, unknown>;
  }>;
};

/** Great-circle distance in metres. */
export function distanceMetres(a: [number, number], b: [number, number]): number {
  const rad = Math.PI / 180;
  const dLat = (b[1] - a[1]) * rad;
  const dLon = (b[0] - a[0]) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** The closest candidate within `radius` metres, or null. */
export function nearestStation(candidates: RealStation[], point: [number, number], radius = STATION_NAME_RADIUS_M): RealStation | null {
  let best: RealStation | null = null;
  let bestDistance = Infinity;
  for (const candidate of candidates) {
    const distance = distanceMetres(point, [candidate.lon, candidate.lat]);
    if (distance <= radius && distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

/** English name if there is one, otherwise the native name. */
export function chooseName(station: RealStation): string {
  return (station.nameEn ?? '').trim() || station.name.trim();
}

/** Whether the overlay's tiles carry English names (their localized name is then English, or native when there is none). */
export function tilesUseEnglish(settings: Pick<OverlaySettings, 'languageMode' | 'language'>): boolean {
  const first = effectiveLanguage(settings).split(',')[0]?.trim().toLowerCase() ?? '';
  return first === 'en' || first.startsWith('en-') || first.startsWith('en_');
}

/** Passenger stations from the railway tiles currently loaded on the map. */
export function stationsFromTiles(features: Array<{ geometry?: { type?: string; coordinates?: unknown }; properties?: Record<string, unknown> }>, english: boolean): RealStation[] {
  const stations: RealStation[] = [];
  for (const feature of features) {
    const props = feature.properties ?? {};
    if (!STOP_FEATURES.has(String(props.feature ?? ''))) continue;
    if (GONE_STATES.has(String(props.state ?? ''))) continue;
    const name = typeof props.name === 'string' ? props.name.trim() : '';
    if (!name || feature.geometry?.type !== 'Point') continue;
    const [lon, lat] = (feature.geometry.coordinates ?? []) as number[];
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    const localized = typeof props.localized_name === 'string' ? props.localized_name.trim() : '';
    stations.push({ lon, lat, name, nameEn: english && localized ? localized : null });
  }
  return stations;
}

/**
 * Names newly placed stations after the nearest real station: first from the loaded
 * OpenRailwayMap tiles, then from OpenStreetMap through the proxy's Overpass lookup.
 * Stations that existed when the game loaded, and stations the player renames before
 * the lookup finishes, are never touched.
 */
export class StationNamer {
  private map: MapWithFeatures | null = null;
  private settings: OverlaySettings | null = null;
  private timer: number | null = null;
  private seen = new Set<string>();
  private queue: Lookup[] = [];
  private working = false;
  private seeded = false;
  private readonly startedAt = Date.now();

  constructor(private readonly api: ModdingAPI) {}

  start(): void {
    if (this.timer !== null) return;
    this.timer = window.setInterval(() => this.poll(), POLL_MS);
    // Blueprint stations appear right after placement; check straight away instead of waiting for the next poll.
    try {
      this.api.hooks.onBlueprintPlaced?.(() => window.setTimeout(() => {
        if (this.timer !== null) this.poll();
      }, 50));
    } catch {
      // older game versions: the poll still finds them
    }
    this.poll();
  }

  setMap(map: unknown): void {
    this.map = map as MapWithFeatures;
  }

  setSettings(settings: OverlaySettings): void {
    this.settings = settings;
  }

  destroy(): void {
    if (this.timer !== null) window.clearInterval(this.timer);
    this.timer = null;
    this.queue = [];
    this.map = null;
  }

  private canRename(): boolean {
    return typeof (this.api.actions as unknown as { renameStation?: unknown }).renameStation === 'function';
  }

  private poll(): void {
    if (this.timer === null) return;
    let stations: Station[];
    try {
      stations = this.api.gameState.getStations() ?? [];
    } catch {
      return;
    }
    // Everything present at load is the player's; only stations placed from now on are named.
    if (!this.seeded) {
      for (const station of stations) this.seen.add(station.id);
      this.seeded = true;
      return;
    }
    const enabled = this.settings?.nameStations !== false && this.canRename();
    for (const station of stations) {
      if (this.seen.has(station.id)) continue;
      this.seen.add(station.id);
      if (!enabled) continue;
      // A station rebuilt after a deletion keeps its old creation time (and name); leave it alone.
      if (typeof station.createdAt === 'number' && station.createdAt < this.startedAt) continue;
      if (station.name === POCKET_TRACK_NAME) continue;
      if (!Array.isArray(station.coords) || station.coords.length < 2) continue;
      this.queue.push({ stationId: station.id, nameWhenPlaced: station.name, coords: [station.coords[0], station.coords[1]] });
    }
    if (this.queue.length) void this.work();
  }

  private async work(): Promise<void> {
    if (this.working) return;
    this.working = true;
    try {
      while (this.queue.length) {
        const lookup = this.queue.shift()!;
        try {
          await this.nameStation(lookup);
        } catch (error) {
          console.warn(`${TAG} Station naming failed`, error);
        }
      }
    } finally {
      this.working = false;
    }
  }

  private async nameStation(lookup: Lookup): Promise<void> {
    const real = await this.findRealStation(lookup.coords);
    if (!real) return;
    const name = chooseName(real);
    // Only rename if the station still exists with the name it was placed with (the player may have renamed or removed it).
    const current = this.api.gameState.getStations().find((station) => station.id === lookup.stationId);
    if (!current || current.name !== lookup.nameWhenPlaced || current.name === name) return;
    const renamed = (this.api.actions as unknown as { renameStation: (id: string, name: string) => boolean }).renameStation(lookup.stationId, name);
    if (renamed !== false) console.log(`${TAG} Named station "${lookup.nameWhenPlaced}" -> "${name}"`);
  }

  /** Tiles first; Overpass when the tiles have nothing near, or no English name for a tile match. */
  private async findRealStation(point: [number, number]): Promise<RealStation | null> {
    const english = this.settings ? tilesUseEnglish(this.settings) : false;
    const fromTiles = nearestStation(this.tileStations(english), point);
    if (fromTiles && (english || fromTiles.nameEn)) return fromTiles;
    const fromOverpass = await this.overpassStation(point);
    // Overpass unavailable: a native name from the tiles still beats the road name.
    return fromOverpass ?? fromTiles;
  }

  private tileStations(english: boolean): RealStation[] {
    const map = this.map;
    if (!map || typeof map.querySourceFeatures !== 'function' || !map.getSource(STATION_SOURCE_ID)) return [];
    try {
      return stationsFromTiles(map.querySourceFeatures(STATION_SOURCE_ID, { sourceLayer: STATION_SOURCE_LAYER }), english);
    } catch {
      return [];
    }
  }

  private async overpassStation(point: [number, number]): Promise<RealStation | null> {
    const base = this.settings?.proxyBaseUrl;
    if (!base) return null;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
    try {
      const url = `${base}/stations/near?lat=${point[1].toFixed(6)}&lon=${point[0].toFixed(6)}&radius=${STATION_NAME_RADIUS_M}`;
      const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) return null;
      const payload = await response.json() as { stations?: RealStation[] };
      return nearestStation(Array.isArray(payload.stations) ? payload.stations : [], point);
    } catch {
      return null;
    } finally {
      window.clearTimeout(timer);
    }
  }
}
