# Line Tracer

Line Tracer is a Windows app that builds a quick baseline of real railway lines from OpenStreetMap data in Subway Builder saves (.metro files).

**It is a starting point, not a finished recreation.** It puts the track, stations and names of an existing system roughly where they are in real life, for you to finish by hand in the game. It isn't meant to give a 1:1 copy or to replace hand-drawn maps: OpenStreetMap data only goes so far, so expect to redraw parts of it, big stations and junctions above all.

How to use the app, and the full list of changes, is in README.txt (the file shipped with each release).

## About this source

The engine is readable TypeScript again from 1.7.0. The 1.5.0 source was lost, so 1.6.0 shipped with a compiled engine recovered from the exe; 1.7.0 goes back to the 1.4.0 source, with the later changes put back in and a new planner. The window script is still the built (compiled) code from the 1.5.0 exe, formatted for reading; the original Svelte files are not part of this tree.

The two scripts in `tools/` were used for that: `extract_exe_assets.py` pulls the window files out of a Tauri exe, and `extract_exe_icon.py` pulls out its icon.

## Layout

- `frontend/`: the window (`index.html`, `assets/index-RPBPBMlM.js`, the style sheet)
- `engine/src/engine.ts`: reads the railway data, traces routes, plans stations and builds track
- `engine/src/network.ts`: the planner for every line: shared track, up and down pairs, junctions, and the spacing of parallel lines
- `engine/src/worker.ts`: the engine's requests and replies
- `engine/src/metro-loader.ts`: reads .metro saves
- `engine/src/simplify.js`: track simplification from 1.5.0, recovered from the compiled app
- `engine/host.mjs`: runs the engine as its own process, reads the files and talks to the window
- `engine/osm-stream.mjs`: reads Overpass exports a piece at a time
- `engine/save-writer.mjs`: writes .metro saves straight to disk (the same bytes as before)
- `engine/codec.mjs`: the message format between the window and the engine
- `src-tauri/`: the app shell (Rust, Tauri 2)

From 1.6.0 the engine runs in its own Node.js process instead of inside the window, so it is not held to the window's memory cap of about 4 GB. The app sets its memory limit to 80% of the PC's RAM.

## Building

Built from Linux for Windows:

```
npm install
npm run build:engine
cd src-tauri
cargo build --release --target x86_64-pc-windows-gnu
```

The Windows build needs mingw-w64 and the `x86_64-pc-windows-gnu` Rust target.

Then put together one folder with:

- `Line Tracer.exe`: `src-tauri/target/x86_64-pc-windows-gnu/release/line-tracer.exe`, renamed
- `WebView2Loader.dll`: from the same folder
- `engine/engine.mjs`: from `dist-engine/`
- `engine/node.exe`: from the official Node.js 22 Windows x64 zip (nodejs.org), with its licence as `engine/node-LICENSE.txt`
- `README.txt`
