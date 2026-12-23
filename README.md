# Fishtank All-in-One

All Subway Builder mods I have created or contributed to, in one single download.

**Do not install this alongside the individual mods below.** Remove Japanese Trains, Singaporean Trains, Strict Snap, Layer Hotkeys, Rise & Run and Open Overlay first, otherwise every train is registered twice and the game rules are applied twice. Saves built with the individual mods keep working, since all train and track ids are unchanged, and Open Overlay keeps its saved panel settings.

## Included

<details>
<summary>Japanese Trains (v5.7.5)</summary>

A train pack containing Japanese trains, by [kaicardenas0618](https://github.com/kaicardenas0618) and YellowAquarium. Full train and track lists, the capacity formula and timing rules are in the original repo: https://github.com/kaicardenas0618/japanese-trains

</details>

<details>
<summary>Singaporean Trains (v1.5.1)</summary>

A train pack containing Singaporean MRT, LRT and RTS Link trains. Full train lists are in the original repo: https://github.com/YellowAquarium/singaporean-trains

</details>

<details>
<summary>Strict Snap (v1.1.0)</summary>

Click the magnet button in the top toolbar to toggle a 10x increase in track and route-waypoint snapping strength (10 px to 100 px), or hold Alt to apply it only while the key is held. The button starts off each time the game is launched. Original repo: https://github.com/YellowAquarium/strict-snap

- The game already uses Alt as the road snap toggle, so road snapping flips while Alt is held. To avoid this, change `SNAP_HOLD_KEY` at the top of `src/features/strict-snap.ts` (for example to `Control`) and rebuild.
- The tutorial uses a fixed 30 px track snap radius and ignores this setting.

</details>

<details>
<summary>Layer Hotkeys (v1.0.0)</summary>

Switch the Track Visualization map layer from the keyboard:

<table style="width: auto">
<tr><th>Hotkey</th><th>Layer</th></tr>
<tr><td>Ctrl+1</td><td>Default Tracks</td></tr>
<tr><td>Ctrl+2</td><td>Track Speeds</td></tr>
<tr><td>Ctrl+3</td><td>Track Elevations</td></tr>
<tr><td>Ctrl+4</td><td>Track Types</td></tr>
<tr><td>Ctrl+5</td><td>Track TPH</td></tr>
</table>

- Only one layer shows at a time, the same as the game's own panel.
- Pressing the hotkey of the layer already showing goes back to Default Tracks.
- The number pad keys work too, and Cmd works instead of Ctrl on a Mac.
- Keypresses are ignored while typing in a text box.
- The speed, elevation and TPH colours are rebuilt through a game function that isn't part of the official mod API. If a game update renames it, the hotkeys still switch layers, but those colours may only appear after your next track edit.

</details>

<details>
<summary>Rise & Run (v1.2.0)</summary>

Raise, lower or slope a stretch of existing track, live in game. Track either side of the stretch is ramped to meet it, at one constant grade that spills over into the next segments until it fits the grade limit. Open it with the trending-up button in the top toolbar.

1. **Select by**
   - **Track:** pick a start and an end on one track (click near a joint between segments). With **Include parallel tracks** on, tracks of the same type running alongside (within 30 m) are edited too.
   - **Stations:** pick two stations; every track running between them is edited, including both stations.
   - **Area:** press **Draw** and drag a box on the map; every node (a joint or track end) inside it is set to one height. Good for yards and big junctions. **Only heights (m)** limits it to nodes between two heights, for example from -4 to leave a subway under the yard alone. The box also works when the map is turned or tilted.
2. **Edit**
   - **One height:** the whole stretch goes to one height.
   - **Slope start to end:** a height at each end with a constant slope between. In station mode both stations stay flat at their own end heights. Area always uses one height.
3. Optionally set **Max grade (%)**. The track type's own limit (`maxSlopePercentage`) always applies; your value can only be stricter.
4. Press **Preview**. The stretch is highlighted cyan and the ramps orange; warnings show as red dots and in the panel.
5. Press **Apply**. If there are warnings, Apply stays greyed out until you tick **Apply anyway**. **Undo** reverts the last edit.

While picking, clicks on the map go to Rise & Run only, so they never draw track or open panels. While drawing a box, the wheel and the other mouse buttons still move the map. Press Esc to cancel a pick or a box.

**Ramps:** every track leaving the edited stretch gets a ramp. The ramp takes the next segment; if reaching that segment's far end would be steeper than the limit, it takes the next one too, and so on. The whole ramp then gets one constant grade from the new height to the existing height at its far end. Example: 8 m of change with a 3% limit does not fit on a 200 m segment, so the ramp also takes the following 600 m segment, and all 800 m run at 1%.

**Checks:**
- Too steep inside the stretch: refused; change the heights or pick a longer stretch.
- Junctions and track ends: a ramp stops at a junction or the end of the track and warns if it is still steeper than the limit there.
- Stations: stations that are flat stay flat unless you accept the warning; stations that are already sloped can be re-sloped freely.
- Area: track that crosses the box without a node inside it is not changed. Clearance where tracks cross is not checked, so look over crossings after a big edit.
- Loops: track that leaves the stretch and comes back is sloped from one edited point to the other, and warns if that is steeper than the limit.

**Notes:**
- Heights are in metres, the unit the game stores, even when the game shows feet.
- After an edit the game is refreshed so grade speed limits, speeds, stations and the simulation update. Nothing is built or charged.
- The game's own Undo does not cover these edits; use the Undo in the panel.
- Needs Subway Builder 1.8.3 or newer; tested against 1.8.4.
- The panel grows with its content, up to 900 px or the bottom of the screen. The game offers mods no way to resize floating panels, so Rise & Run sets the height of the panel's box directly; the size shown in the panel header is the game's own number and does not follow these changes.
- `PICK_RADIUS_PX`, `PARALLEL_MAX_M`, `PARALLEL_MAX_ANGLE`, `PARALLEL_SAME_TYPE`, `MAX_RAMP_M`, `PANEL_MAX_HEIGHT` and `BUTTON_ICON` at the top of `src/features/rise-and-run.js` change the pick distance, the parallel track search, the longest ramp, the tallest the panel grows and the button icon.

</details>

<details>
<summary>Open Overlay (v1.2.13)</summary>

Streams the full OpenRailwayMap vector dataset (tracks, platforms, stations, signals, speeds, electrification, gauges, operators, routes and more) from [openrailwaymap.app](https://openrailwaymap.app), plus optional satellite imagery, onto the game map through a small local proxy. It is based on [Orbital Surveyor](https://github.com/BarKuperman/orbital-surveyor) by [BarKuperman](https://github.com/BarKuperman), whose local proxy streaming approach and satellite imagery it follows. Open the **Open Overlay** panel in game to switch it on. The full guide (panel sections, proxy settings, satellite providers, Google API key setup, fair use and troubleshooting) is in the original repo: https://github.com/YellowAquarium/open-overlay

**The overlay needs its proxy running.** Install [Node.js](https://nodejs.org/) 18 or newer, then either:

- **Start it with the game (recommended).** In Steam, right-click Subway Builder → *Properties* → *Launch Options*, and paste (with the real path to this mod's folder):
  - Windows: `wscript "C:\full\path\to\mods\fishtank-all-in-one\start-with-game.vbs" %command%`
  - macOS / Linux: `"/full/path/to/mods/fishtank-all-in-one/start-with-game.sh" %command%`

  The proxy then runs in the background and stops by itself when the game closes. Its log goes to `logs/proxy.log` in the mod folder.
- **Start it by hand.** Double-click `start-proxy-windows.cmd`, `start-proxy-macos.command` or `start-proxy-linux.sh` and leave the window open while you play (on macOS/Linux you may need `chmod +x` first).

The proxy listens on `http://127.0.0.1:8788`; ports 8790 to 8792 serve the same tiles again, so the game can download more of them at once. Copy `.env.example` to `.env` next to `proxy.js` to change its settings.

**Shortcuts:** Ctrl+T turns the railway overlay on or off, and Ctrl+M the satellite imagery (not while typing in a text box).

**Station naming:** new stations you build are renamed after the nearest real railway station, halt or tram stop in OpenStreetMap within 300 m, as soon as they are placed (blueprints included). The name comes from the OpenRailwayMap data already loaded on the map, or else from an [Overpass API](https://overpass-api.de) lookup made by the proxy and cached for a day. It uses the English name when there is one, otherwise the native name. Stations from your save, stations rebuilt where a station was deleted, pocket tracks and any station you rename before the lookup finishes are left alone. It is on by default; turn it off with *Name new stations after real stations* in the panel. Please follow the [Overpass API usage policy](https://dev.overpass-api.de/overpass-doc/en/preface/commons.html), or set `OVERPASS_URL` in `.env` to your own server.

**Disk cache:** tiles you have looked at are saved to disk (railway data up to 25 GB, keyless Google imagery up to 50 GB), so they load instantly next time and still show when the servers can't be reached. The cache is kept outside the mods folder, so updating the mod doesn't delete it:

- Windows: `%LOCALAPPDATA%\OpenOverlay\cache`
- macOS: `~/Library/Caches/OpenOverlay`
- Linux: `~/.cache/open-overlay`

The *Proxy* section of the panel shows how much is saved and has a *Clear* button for each cache. To keep the cache somewhere else, set `OPEN_OVERLAY_CACHE_DIR` in `.env`.

Railway data © [OpenRailwayMap](https://openrailwaymap.app) and © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL). The credit line is shown on the map whenever the overlay is on.

</details>

## Tools

Two Windows apps for working on Subway Builder saves outside the game. They are in the `tools` folder; the game ignores that folder. Keep each app's three files together in its own folder, and see its `README.txt` for the full guide.

- **Metro Savefile Doctor (v1.9.0):** opens a `.metro` save to check and edit it. Shortcuts reset a save (remove running trains, set the clock to 0, clear the track-edit popup) and take routes out of a save and put them back into a newer version of it. Stations, routes and tracks export to CSV, and an editable CSV lets you change names, fares, owned trains and more in a spreadsheet and import them back. It can also make track lighter without changing how it runs, and turn a 2D save into a 3D World save. A modified version of ejfox's [Metro Savefile Doctor](https://github.com/ejfox/metro-savefile-doctor); its source is in `tools/metro-savefile-doctor-source`.
- **Line Tracer (v1.8.0):** builds a quick baseline of real railway lines from OpenStreetMap data, for you to finish by hand in the game, either as a new save with only the lines or added to an existing save: stations and platforms, shared multi-track corridors, bridges and tunnels, level crossings and junctions, one line or every line in the data, with left-hand or right-hand running. Keep the `engine` folder next to `Line Tracer.exe`; start with `START HERE.txt`. Its source is in `tools/line-tracer-source`.

Windows may show a SmartScreen warning because the apps are not signed: choose *More info*, then *Run anyway*.

Line Tracer's `engine/node.exe` (87 MB) is only in the release zip, not in this repository. To build the release yourself, copy it from the [Line Tracer release](https://github.com/YellowAquarium/line-tracer/releases) into `tools/Line Tracer/engine` first.

Both apps contain code from EJ Fox's Metro Savefile Doctor, which is MIT licensed; its licence notice is in `LICENSE-metro-savefile-doctor.txt` in each app's folder, in `tools/line-tracer-source` and in `tools/metro-savefile-doctor-source`.

### Metro Savefile Doctor source

`tools/metro-savefile-doctor-source` is the source of the modified Metro Savefile Doctor. It is in this repository only, not in the release zip.

- `web/`: the app's window. `convert3d.js` is the 2D to 3D World conversion, `panel3d.js` is its section in the app, and `main.js` holds everything else.
- `src-tauri/`: the Windows app around it (Tauri 2, Rust).
- `test/`: runs the 3D conversion outside the app.

`main.js` is the compiled window code of version 1.8.0, formatted for reading, because the original source of the earlier changes was not kept; everything new since 1.9.0 is normal source. To build it, see the `README.md` in that folder. EJ Fox's original source is at [ejfox/metro-savefile-doctor](https://github.com/ejfox/metro-savefile-doctor).

## Game changes

Besides the trains and the overlay, the mod changes these game settings:

- Delay recovery: late trains can cut their dwell time to half
- Platform width: platform width no longer affects dwell time (exponent 0.4 to 0)
- Maximum station grade: 2.5%
- Route bullets: the route bullet display limit at stations is uncapped
- Snapping: a toolbar button toggles 10x snapping strength, or hold Alt to apply it while held (10 px to 100 px)
- Waiting: waiting between trains is no longer weighted above riding time for passenger route choice (wait multiplier 1.37 to 1)
- Departure shift: leaving later than requested no longer counts against a route for passenger route choice (departure shift multiplier 0.4 to 0)
- In-station transfers: stations within 1000 m of each other count as one complex (game default 300 m), and walking passages between them have no level change time (20 s to 0)
- Walking speed: pedestrians walk at 1.7 m/s (game default 1.5 m/s)
- Steep slopes: steep grades no longer slow trains below their top speed (game 1.8.6 and later; ignored by earlier versions)
- Terminal hold limit: trains held at a terminus for headway regulation wait at most 90 s on top of their stop and turnaround time (game default 600 s)
- Layer hotkeys: Ctrl+1 to Ctrl+5 switch the track visualisation map layer
- Station naming: new stations are named after the nearest real station (Open Overlay; on by default)
- Track elevation editing: the Rise & Run panel raises, lowers or slopes a stretch of existing track

Trains, tracks and these settings are applied as soon as the mod loads, before a save is opened, so modded values show correctly on the first load of a save.

## Building

```
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

`dist/` then holds the installable mod: `index.js`, `manifest.json`, the Open Overlay proxy (`proxy.js`, `disk-cache.js`, `mlt-convert.js`, launchers, `.env.example`), the `tools` folder, `README.md` and `LICENSE`.

| Folder | Contents |
| --- | --- |
| `src/data/japanese-trains/` | Japanese Trains city JSON files |
| `src/data/singaporean-trains/` | Singaporean Trains line JSON files |
| `src/features/strict-snap.ts` | Strict Snap |
| `src/features/layer-hotkeys.ts` | Layer Hotkeys |
| `src/features/rise-and-run.js` | Rise & Run |
| `src/open-overlay/` | Open Overlay mod code |
| `proxy/` | Open Overlay proxy, its disk cache and tile converter, and launchers (`proxy/converter/` holds the converter source) |
| `tools/` | Metro Savefile Doctor and Line Tracer (Windows apps), and the source of both |
| `tests/` | Open Overlay tests and the Rise & Run engine test |

## Credits

- [kaicardenas0618](https://github.com/kaicardenas0618): [Japanese Trains](https://github.com/kaicardenas0618/japanese-trains)
- [BarKuperman](https://github.com/BarKuperman): [Orbital Surveyor](https://github.com/BarKuperman/orbital-surveyor), the base for Open Overlay
- [ejfox](https://github.com/ejfox): [Metro Savefile Doctor](https://github.com/ejfox/metro-savefile-doctor), the base for the modified Metro Savefile Doctor and the save file library in Line Tracer
