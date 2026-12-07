LINE TRACER 1.4.0: SOURCE CODE

Line Tracer builds real railway lines from OpenStreetMap (Overpass) data into Subway
Builder .metro saves. This folder holds everything needed to build the Windows app.

WHAT IS IN HERE
- line-tracer/src/lib/engine.ts: all the railway logic: reading the OSM data, tracing
  routes, stations, shared track, junctions, crossings, elevation and writing the save.
- line-tracer/src/lib/worker.ts: background worker that runs the heavy work.
- line-tracer/src/lib/client.ts: talks to the worker; progress, time left and Cancel.
- line-tracer/src/lib/io.ts: file dialogs, reading and writing files, the Overpass query.
- line-tracer/src/App.svelte: the window (Svelte 4).
- line-tracer/src-tauri: the Tauri 2 desktop shell (Rust), icons and app settings.
- core: the save file library from Metro Savefile Doctor (reads and writes .metro files).

WHAT YOU NEED
- Node.js 20 or later and pnpm 9 or later.
- For the desktop app: Rust (stable) and the Tauri 2 prerequisites for your system. On
  Windows that is the Microsoft C++ Build Tools and WebView2 (already on Windows 10 and 11).
  See https://v2.tauri.app/start/prerequisites/

BUILDING
1. In this folder: pnpm install
2. To try it in a browser while editing: pnpm dev, then open http://localhost:5178
   (file dialogs only work inside the desktop app).
3. To build the desktop app: pnpm tauri:build
   The app ends up in line-tracer/src-tauri/target/release/ (line-tracer-app.exe on
   Windows) along with an installer under bundle/. A normal Windows (MSVC) build does not
   need WebView2Loader.dll; the released exe needs it only because it is cross-compiled.

NOTES
- The only network access is the optional Overpass download; everything else runs on
  your own computer.
- Version numbers are in line-tracer/package.json, line-tracer/src-tauri/tauri.conf.json
  and line-tracer/src-tauri/Cargo.toml; change all three together.
- Licence: MIT, as for Metro Savefile Doctor (github.com/ejfox/metro-savefile-doctor).
