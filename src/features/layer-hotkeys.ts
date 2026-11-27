/**
 * Layer Hotkeys 1.0.0, packaged into Fishtank All-in-One.
 * Ctrl+1 to Ctrl+5 (Cmd on Mac, number pad too) switch the Track Visualization map layer:
 * Default Tracks, Track Speeds, Track Elevations, Track Types and Track TPH.
 */

import type { ModdingAPI } from '../types/api';

// Order matches the Track Visualization panel.
const HOTKEY_LAYERS = ['tracks', 'trackSpeeds', 'trackElevations', 'trackTypes', 'trackTph'];
// Every layer the game treats as a track visualization; only one is shown at a time.
const ALL_TRACK_VIZ = ['tracks', 'trackElevations', 'trackTypes', 'trackSpeeds', 'trackCant', 'trackTph', 'trackOwners'];

type StoreWindow = typeof globalThis & {
  __subwayBuilder_storeCallbacks__?: { getState?: () => { regenerateTrackVizGeojson?: () => void } };
  __fishtankLayerHotkeysListener__?: (e: KeyboardEvent) => void;
};

export function initLayerHotkeys(api: ModdingAPI, tag: string): void {
  const g = globalThis as StoreWindow;

  const regenerateTrackViz = (): void => {
    // The game rebuilds a visualization's map data only when it is switched on through its own panel;
    // setMultipleLayerVisibility alone does not, so ask the store to rebuild it. This store access point
    // is not part of the documented mod API.
    try {
      g.__subwayBuilder_storeCallbacks__?.getState?.()?.regenerateTrackVizGeojson?.();
    } catch (err) {
      console.warn(`${tag} [Layer Hotkeys] Could not refresh track visualization:`, err);
    }
  };

  const showLayer = (layer: string): void => {
    const known = new Set(api.ui.getAvailableLayers());
    if (!known.has(layer)) return;
    // Pressing the hotkey of the layer already shown goes back to Default Tracks.
    const target = layer !== 'tracks' && api.ui.getLayerVisibility(layer) ? 'tracks' : layer;
    const update: Record<string, boolean> = {};
    for (const key of ALL_TRACK_VIZ) if (known.has(key)) update[key] = key === target;
    api.ui.setMultipleLayerVisibility(update);
    regenerateTrackViz();
  };

  const isTyping = (target: EventTarget | null): boolean => {
    const el = target as HTMLElement | null;
    if (!el || !el.tagName) return false;
    const t = el.tagName;
    return t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT' || el.isContentEditable;
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.repeat) return;
    if (isTyping(e.target)) return;
    const m = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if (!m) return;
    e.preventDefault();
    e.stopPropagation();
    showLayer(HOTKEY_LAYERS[Number(m[1]) - 1]);
  };

  // Remove the previous listener on hot reload.
  if (g.__fishtankLayerHotkeysListener__) {
    window.removeEventListener('keydown', g.__fishtankLayerHotkeysListener__, true);
  }
  g.__fishtankLayerHotkeysListener__ = onKeyDown;
  window.addEventListener('keydown', onKeyDown, true);

  console.log(`${tag} Layer Hotkeys ready: Ctrl+1 to Ctrl+5 switch the track visualization layer.`);
}
