# Fishtank All-in-One

All Subway Builder mods I have created or contributed to, in one single download.

**Do not install this alongside the individual mods below.** Remove Japanese Trains, Singaporean Trains, Strict Snap and Open Overlay first, otherwise every train is registered twice and the game rules are applied twice. Saves built with the individual mods keep working, since all train and track ids are unchanged, and Open Overlay keeps its saved panel settings.

## Included

<details>
<summary>Japanese Trains (v5.5.1)</summary>

A train pack containing Japanese trains, by [kaicardenas0618](https://github.com/kaicardenas0618) and YellowAquarium. Full train and track lists, the capacity formula and timing rules are in the original repo: https://github.com/kaicardenas0618/japanese-trains

</details>

<details>
<summary>Singaporean Trains (v1.3.0)</summary>

A train pack containing Singaporean MRT, LRT and RTS Link trains. Full train lists are in the original repo: https://github.com/YellowAquarium/singaporean-trains

</details>

<details>
<summary>Strict Snap (v1.1.0)</summary>

Click the magnet button in the top toolbar to toggle a 10x increase in track and route-waypoint snapping strength (10 px to 100 px), or hold Alt to apply it only while the key is held. The button starts off each time the game is launched. Original repo: https://github.com/YellowAquarium/strict-snap

- The game already uses Alt as the road snap toggle, so road snapping flips while Alt is held. To avoid this, change `SNAP_HOLD_KEY` at the top of `src/features/strict-snap.ts` (for example to `Control`) and rebuild.
- The tutorial uses a fixed 30 px track snap radius and ignores this setting.

</details>

<details>
<summary>Open Overlay (v1.0.0)</summary>

Streams the full OpenRailwayMap vector dataset (tracks, platforms, stations, signals, speeds, electrification, gauges, operators, routes and more) from [openrailwaymap.app](https://openrailwaymap.app), plus optional satellite imagery, onto the game map through a small local proxy. It is based on [Orbital Surveyor](https://github.com/BarKuperman/orbital-surveyor) by [BarKuperman](https://github.com/BarKuperman), whose local proxy streaming approach and satellite imagery it follows. Open the **Open Overlay** panel in game to switch it on. The full guide (panel sections, proxy settings, satellite providers, Google API key setup, fair use and troubleshooting) is in the original repo: https://github.com/YellowAquarium/open-overlay

**The overlay needs its proxy running.** Install [Node.js](https://nodejs.org/) 18 or newer, then either:

- **Start it with the game (recommended).** In Steam, right-click Subway Builder → *Properties* → *Launch Options*, and paste (with the real path to this mod's folder):
  - Windows: `wscript "C:\full\path\to\mods\fishtank-all-in-one\start-with-game.vbs" %command%`
  - macOS / Linux: `"/full/path/to/mods/fishtank-all-in-one/start-with-game.sh" %command%`

  The proxy then runs in the background and stops by itself when the game closes. Its log goes to `logs/proxy.log` in the mod folder.
- **Start it by hand.** Double-click `start-proxy-windows.cmd`, `start-proxy-macos.command` or `start-proxy-linux.sh` and leave the window open while you play (on macOS/Linux you may need `chmod +x` first).

The proxy listens on `http://127.0.0.1:8788`. Copy `.env.example` to `.env` next to `proxy.js` to change its settings.

Railway data © [OpenRailwayMap](https://openrailwaymap.app) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL). The credit line is shown on the map whenever the overlay is on.

</details>

## Game changes

Besides the trains and the overlay, the mod changes these game settings:

- delay recovery fraction 0.5 (late trains may cut their dwell to half)
- max station grade 2.5%
- route bullet display limit uncapped
- toolbar button (or Alt hold) toggles 10x snapping strength

## Building

```
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

`dist/` then holds the installable mod: `index.js`, `manifest.json`, the Open Overlay proxy (`proxy.js`, launchers, `.env.example`), `README.md` and `LICENSE`.

| Folder | Contents |
| --- | --- |
| `src/data/japanese-trains/` | Japanese Trains city JSON files |
| `src/data/singaporean-trains/` | Singaporean Trains line JSON files |
| `src/features/strict-snap.ts` | Strict Snap |
| `src/open-overlay/` | Open Overlay mod code |
| `proxy/` | Open Overlay proxy and launchers |
| `tests/` | Open Overlay tests |

## Credits

- [YellowAquarium](https://github.com/YellowAquarium): Fishtank All-in-One, Japanese Trains, Singaporean Trains, Strict Snap, Open Overlay
- [kaicardenas0618](https://github.com/kaicardenas0618): [Japanese Trains](https://github.com/kaicardenas0618/japanese-trains)
- [BarKuperman](https://github.com/BarKuperman): [Orbital Surveyor](https://github.com/BarKuperman/orbital-surveyor), the base for Open Overlay
