/**
 * Fishtank All-in-One for Subway Builder
 * Bundles Japanese Trains, Singaporean Trains, Strict Snap and Open Overlay in one mod.
 * Each part starts on its own, so one failing does not stop the others.
 *
 * Credits: Japanese Trains by kaicardenas0618 & YellowAquarium; Open Overlay is based on
 * Orbital Surveyor by BarKuperman (https://github.com/BarKuperman/orbital-surveyor).
 */

import { japaneseTrains, singaporeanTrains } from './data/trains';
import { initStrictSnap } from './features/strict-snap';
import { initOpenOverlay } from './open-overlay';
import type { TrainTypeConfig } from './types/trains';

const MOD_ID = 'fishtank-all-in-one';
const MOD_VERSION = 'v1.1.0';
const TAG = '[Fishtank AIO]';

const api = window.SubwayBuilderAPI;

if (!api) {
  console.error(`${TAG} SubwayBuilderAPI not found.`);
} else {
  console.log(`${TAG} ${MOD_VERSION} | API v${api.version}`);

  // Open Overlay registers its own map-ready and game-end hooks.
  try {
    initOpenOverlay();
  } catch (err) {
    console.error(`${TAG} Open Overlay failed to start:`, err);
  }

  let initialized = false;
  const failed: string[] = [];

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
    if (count < trains.length) failed.push(name);
    return count;
  };

  api.hooks.onMapReady(() => {
    if (initialized) return;
    initialized = true;

    const jp = registerPack('Japanese Trains', japaneseTrains);
    const sg = registerPack('Singaporean Trains', singaporeanTrains);

    // Global game rules (from Japanese Trains): late trains may cut dwell to half, stations allowed on grades
    // up to 2.5%, station route bullet rows effectively never hidden.
    if (typeof api.modifyConstants === 'function') {
      try {
        api.modifyConstants({
          DWELL: { DELAY_RECOVERY_MIN_FRACTION: 0.5 },
          STATION_MAX_GRADE_PERCENTAGE: 2.5,
          MARKER_ROUTE_BULLETS: { MAX_ROW_WIDTH_PX: 9999 },
        });
        console.log(`${TAG} Game rules applied.`);
      } catch (err) {
        console.error(`${TAG} Failed to apply game rules:`, err);
        failed.push('Game rules');
      }
    } else {
      console.warn(`${TAG} modifyConstants not available; game rules left at defaults.`);
    }

    try {
      initStrictSnap(api, TAG);
    } catch (err) {
      console.error(`${TAG} Strict Snap failed to start:`, err);
      failed.push('Strict Snap');
    }

    if (failed.length === 0) {
      api.ui.showNotification(`${TAG} ${jp + sg} train(s) loaded (JP ${jp}, SG ${sg}).`, 'success');
      console.log(`${TAG} Initialized successfully.`);
    } else {
      api.ui.showNotification(
        `${MOD_ID}: problem loading ${failed.join(', ')}. Check console for details.`,
        'error'
      );
    }
  });
}
