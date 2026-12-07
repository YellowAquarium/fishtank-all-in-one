import { test } from 'node:test';
import assert from 'node:assert/strict';

const g = globalThis as Record<string, unknown>;
g.window = globalThis;

const { chooseName, distanceMetres, nearestStation, stationsFromTiles, tilesUseEnglish, StationNamer, STATION_NAME_RADIUS_M } = await import('../src/open-overlay/stationNaming');
const { DEFAULT_SETTINGS, normalizeSettings } = await import('../src/open-overlay/config');

const SHINJUKU: [number, number] = [139.7005, 35.6896];

test('distances are in metres', () => {
  // 0.001 degrees of latitude is about 111 m.
  const d = distanceMetres([139.7, 35.0], [139.7, 35.001]);
  assert.ok(d > 110 && d < 112, String(d));
});

test('the nearest station within the radius wins; anything further is ignored', () => {
  const near = { lon: 139.7010, lat: 35.6896, name: '新宿', nameEn: 'Shinjuku' };
  const far = { lon: 139.7100, lat: 35.6896, name: '遠い', nameEn: null };
  assert.equal(nearestStation([far, near], SHINJUKU), near);
  assert.equal(nearestStation([far], SHINJUKU), null);
  assert.equal(STATION_NAME_RADIUS_M, 300);
});

test('English name first, native name otherwise', () => {
  assert.equal(chooseName({ lon: 0, lat: 0, name: '新宿', nameEn: 'Shinjuku' }), 'Shinjuku');
  assert.equal(chooseName({ lon: 0, lat: 0, name: '新宿', nameEn: null }), '新宿');
  assert.equal(chooseName({ lon: 0, lat: 0, name: '新宿', nameEn: '  ' }), '新宿');
});

test('tile names count as English only when the overlay asks for English', () => {
  assert.equal(tilesUseEnglish({ languageMode: 'custom', language: 'en' }), true);
  assert.equal(tilesUseEnglish({ languageMode: 'custom', language: 'en-GB,ja' }), true);
  assert.equal(tilesUseEnglish({ languageMode: 'custom', language: 'ja-Latn,en' }), false);
  assert.equal(tilesUseEnglish({ languageMode: 'off', language: '' }), false);
});

test('only passenger stops that still exist are read from the tiles', () => {
  const point = (feature: string, state = 'present', name = 'X') => ({
    geometry: { type: 'Point', coordinates: [139.7, 35.69] },
    properties: { feature, state, name, localized_name: `${name} (en)` },
  });
  const stations = stationsFromTiles([
    point('station'), point('halt'), point('tram_stop'), point('yard'), point('station', 'razed'), point('station', 'present', ''),
  ], true);
  assert.equal(stations.length, 3);
  assert.equal(stations[0].nameEn, 'X (en)');
  assert.equal(stationsFromTiles([point('station')], false)[0].nameEn, null);
});

test('station naming is on by default and can be turned off', () => {
  assert.equal(DEFAULT_SETTINGS.nameStations, true);
  assert.equal(normalizeSettings({ nameStations: false }).nameStations, false);
  assert.equal(normalizeSettings({}).nameStations, true);
});

type FakeStation = { id: string; name: string; coords: [number, number]; createdAt: number };

function fakeGame(stations: FakeStation[]) {
  const renames: Array<[string, string]> = [];
  const api = {
    hooks: { onBlueprintPlaced: () => undefined },
    gameState: { getStations: () => stations },
    actions: {
      renameStation: (id: string, name: string) => {
        renames.push([id, name]);
        const station = stations.find((s) => s.id === id);
        if (station) station.name = name;
        return true;
      },
    },
  };
  return { api, renames };
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 1200));

test('new stations take the nearest real name; stations from the save are left alone', async () => {
  const stations: FakeStation[] = [{ id: 'old', name: 'Old Street', coords: SHINJUKU, createdAt: 1 }];
  const { api, renames } = fakeGame(stations);
  let asked = '';
  g.fetch = async (url: string) => {
    asked = url;
    return { ok: true, json: async () => ({ stations: [{ lon: 139.7006, lat: 35.6896, name: '新宿', nameEn: 'Shinjuku' }] }) };
  };
  const namer = new StationNamer(api as never);
  namer.setSettings({ ...DEFAULT_SETTINGS, languageMode: 'off' });
  namer.start();
  stations.push({ id: 'new', name: 'Koshu Kaido', coords: SHINJUKU, createdAt: Date.now() + 1 });
  await tick();
  namer.destroy();
  assert.deepEqual(renames, [['new', 'Shinjuku']]);
  assert.match(asked, /\/stations\/near\?lat=35\.689600&lon=139\.700500&radius=300$/);
});

test('a station renamed by the player before the lookup finishes keeps the player\'s name', async () => {
  const stations: FakeStation[] = [];
  const { api, renames } = fakeGame(stations);
  g.fetch = async () => {
    stations[0].name = 'My Own Name';
    return { ok: true, json: async () => ({ stations: [{ lon: 139.7006, lat: 35.6896, name: '新宿', nameEn: 'Shinjuku' }] }) };
  };
  const namer = new StationNamer(api as never);
  namer.setSettings({ ...DEFAULT_SETTINGS });
  namer.start();
  stations.push({ id: 'new', name: 'Koshu Kaido', coords: SHINJUKU, createdAt: Date.now() + 1 });
  await tick();
  namer.destroy();
  assert.deepEqual(renames, []);
});

test('turned off, rebuilt with an old creation time, pocket tracks or nothing nearby: no rename', async () => {
  const stations: FakeStation[] = [];
  const { api, renames } = fakeGame(stations);
  g.fetch = async () => ({ ok: true, json: async () => ({ stations: [] }) });
  const namer = new StationNamer(api as never);
  namer.setSettings({ ...DEFAULT_SETTINGS });
  namer.start();
  stations.push(
    { id: 'rebuilt', name: 'Carried Over', coords: SHINJUKU, createdAt: 5 },
    { id: 'pocket', name: 'Turnaround', coords: SHINJUKU, createdAt: Date.now() + 1 },
    { id: 'lonely', name: 'Station', coords: [0, 0], createdAt: Date.now() + 1 },
  );
  await tick();
  namer.setSettings({ ...DEFAULT_SETTINGS, nameStations: false });
  stations.push({ id: 'off', name: 'Some Road', coords: SHINJUKU, createdAt: Date.now() + 1 });
  g.fetch = async () => ({ ok: true, json: async () => ({ stations: [{ lon: 139.7006, lat: 35.6896, name: '新宿', nameEn: 'Shinjuku' }] }) });
  await tick();
  namer.destroy();
  assert.deepEqual(renames, []);
});
