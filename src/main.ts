/**
 * Fishtank All-in-One for Subway Builder
 * Bundles Japanese Trains, Singaporean Trains, Strict Snap, Layer Hotkeys, Rise & Run and Open Overlay in one mod.
 * Each part starts on its own, so one failing does not stop the others.
 *
 * Credits: Japanese Trains by kaicardenas0618 & YellowAquarium; Open Overlay is based on
 * Orbital Surveyor by BarKuperman (https://github.com/BarKuperman/orbital-surveyor).
 */

import { japaneseTrains, singaporeanTrains } from './data/trains';
import { initStrictSnap } from './features/strict-snap';
import { initLayerHotkeys } from './features/layer-hotkeys';
import { initRiseAndRun } from './features/rise-and-run';
import { initOpenOverlay } from './open-overlay';
import type { TrainTypeConfig } from './types/trains';

const MOD_ID = 'fishtank-all-in-one';
const MOD_VERSION = 'v1.4.6';
const TAG = '[Fishtank AIO]';

const api = window.SubwayBuilderAPI;

if (!api) {
  console.error(`${TAG} SubwayBuilderAPI not found.`);
} else {
  console.log(`${TAG} ${MOD_VERSION} | API v${api.version}`);

  // Rise & Run registers its own map-ready hook and adds its panel then.
  try {
    initRiseAndRun();
  } catch (err) {
    console.error(`${TAG} Rise & Run failed to start:`, err);
  }

  // Open Overlay registers its own map-ready and game-end hooks.
  try {
    initOpenOverlay();
  } catch (err) {
    console.error(`${TAG} Open Overlay failed to start:`, err);
  }

  let initialized = false;
  const failed = new Set<string>();
  const counts = { jp: 0, sg: 0 };

  const registerPack = (name: string, trains: TrainTypeConfig[]): number => {
    let count = 0;
    for (const train of trains) {
      try {
        api.trains.registerTrainType(train);
        count++;
      } catch (err) {
        console.error(`${TAG} [${name}] Failed to register ${train.id}:`, err);
      }
    }
    console.log(`${TAG} [${name}] Registered ${count}/${trains.length} train(s).`);
    if (count < trains.length) failed.add(name);
    else failed.delete(name);
    return count;
  };

  // Trains, tracks and game rules are registered as soon as the mod loads, before the game restores a save.
  // Registering inside onMapReady (which fires after the save is restored) made a freshly opened save show
  // vanilla track widths, speeds and platform spacing until a track segment was built.
  const registerAll = (): void => {
    counts.jp = registerPack('Japanese Trains', japaneseTrains);
    counts.sg = registerPack('Singaporean Trains', singaporeanTrains);

    // Global game rules (from Japanese Trains): late trains may cut dwell to half, platform width no longer affects
    // dwell, stations allowed on grades up to 2.5%, pedestrians walk at 1.7 m/s, station route bullet rows
    // effectively never hidden, terminal headway holds capped at 90 s, steep grades no longer cap train speed
    // (game 1.8.6+, ignored by earlier versions).
    if (typeof api.modifyConstants === 'function') {
      api.modifyConstants({
        DWELL: { DELAY_RECOVERY_MIN_FRACTION: 0.5, PLATFORM_WIDTH_EXPONENT: 0 },
        STATION_MAX_GRADE_PERCENTAGE: 2.5,
        WALKING_SPEED_STRAIGHT_LINE: 1.7,
        WALKING_SPEED_ACCURATE_PATH: 1.7,
        MARKER_ROUTE_BULLETS: { MAX_ROW_WIDTH_PX: 9999 },
        TERMINAL_HOLD_MAX_SECONDS: 90,
        SLOPE_SPEED_LIMITS: { GENTLE_FACTOR: 1, MODERATE_FACTOR: 1, STEEP_FACTOR: 1 },
      });
      console.log(`${TAG} Game rules applied.`);
    } else {
      console.warn(`${TAG} modifyConstants not available; game rules left at defaults.`);
    }

    // Pathfinding rules: waiting between legs is no longer weighted above riding time, departing later than
    // requested costs nothing, stations within 1000 m count as one complex and in-station passages have no
    // level-change time. MAX_TRANSFERS is left at the game default.
    if (typeof api.modifyPathfindingRules === 'function') {
      api.modifyPathfindingRules({
        PERCEIVED_TIME: { WAIT_MULTIPLIER: 1, DEPARTURE_SHIFT_MULTIPLIER: 0 },
        IN_STATION_TRANSFER_MAX_METERS: 1000,
        IN_STATION_TRANSFER_LEVEL_CHANGE_SECONDS: 0,
      });
      console.log(`${TAG} Pathfinding rules applied.`);
    } else {
      console.warn(`${TAG} modifyPathfindingRules not available; pathfinding rules left at defaults.`);
    }
  };

  let earlyDone = false;
  try {
    registerAll();
    earlyDone = true;
  } catch (err) {
    console.warn(`${TAG} Early registration failed, retrying when the map is ready:`, err);
  }

  api.hooks.onMapReady(() => {
    if (initialized) return;
    initialized = true;

    if (!earlyDone) {
      try {
        registerAll();
      } catch (err) {
        console.error(`${TAG} Failed to apply game rules:`, err);
        failed.add('Game rules');
      }
    }

    try {
      initStrictSnap(api, TAG);
    } catch (err) {
      console.error(`${TAG} Strict Snap failed to start:`, err);
      failed.add('Strict Snap');
    }

    try {
      initLayerHotkeys(api, TAG);
    } catch (err) {
      console.error(`${TAG} Layer Hotkeys failed to start:`, err);
      failed.add('Layer Hotkeys');
    }

    if (failed.size === 0) {
      api.ui.showNotification(
        `${TAG} ${counts.jp + counts.sg} train(s) loaded (JP ${counts.jp}, SG ${counts.sg}).`,
        'success'
      );
      console.log(`${TAG} Initialized successfully.`);
    } else {
      api.ui.showNotification(
        `${MOD_ID}: problem loading ${[...failed].join(', ')}. Check console for details.`,
        'error'
      );
    }
  });
}
