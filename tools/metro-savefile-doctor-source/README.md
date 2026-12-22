# Metro Savefile Doctor (fork)

The source of the modified Metro Savefile Doctor, a Windows app (Tauri 2) for checking and editing Subway Builder saves. See `README.txt` for the user guide and the list of changes.

It is based on [Metro Savefile Doctor](https://github.com/ejfox/metro-savefile-doctor) by EJ Fox, which is MIT licensed; the notice is in `LICENSE-metro-savefile-doctor.txt`.

## What is here

| Path | Contents |
|---|---|
| `web/main.js` | The window: loading, saving, editing, exports, shortcuts |
| `web/panel3d.js` | The 3D WORLD section: terrain download, progress, result |
| `web/convert3d.js` | The 2D to 3D World conversion |
| `web/cities.js` | The game's built-in cities |
| `web/index.html`, `web/*.css` | The page and its styles |
| `src-tauri/` | The desktop shell (Rust), icons, permissions |
| `test/` | Runs the conversion outside the app |

`web/main.js` is the built (compiled) window code from version 1.8.0, formatted for reading: the original source of the 1.3.0 to 1.8.0 changes was not kept, so names are short. Everything added from 1.9.0 on is normal, readable source in its own file. The readable source of version 1.2.0, which this fork started from, is in EJ Fox's repository.

## Building

You need Node.js 20 or newer, and Rust with the [Tauri 2 prerequisites](https://v2.tauri.app/start/prerequisites/).

1. `npm install`
2. `npm run build:window`
3. `cd src-tauri`, then `cargo build --release`

On Windows this gives `src-tauri/target/release/metro-savefile-doctor-app.exe`; rename it to `Metro Savefile Doctor.exe`.

To build the Windows app on Linux, install mingw-w64 and run `cargo build --release --target x86_64-pc-windows-gnu`. That build also needs `WebView2Loader.dll`, which appears next to the exe, in the same folder as the app.

The version number is in `package.json`, `src-tauri/Cargo.toml` and `src-tauri/tauri.conf.json`.

## Terrain

The 3D conversion downloads heights from [Mapterhorn](https://mapterhorn.com), the same source the game uses; see https://mapterhorn.com/attribution for the data sources.
