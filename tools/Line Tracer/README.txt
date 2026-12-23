LINE TRACER 1.8.0
Builds a quick baseline of real railway lines from OpenStreetMap in Subway Builder saves.

WHAT IT IS FOR
Line Tracer is a quick way to get a baseline of an existing system: the track, stations and
names, roughly where they are in real life, for you to finish by hand in the game. It isn't
meant to give a finished 1:1 recreation, or to replace hand-drawn maps. OpenStreetMap data
only goes so far, so expect to redraw parts of it, big stations and junctions above all.

FILES
Keep these together in one folder:
  Line Tracer.exe
  WebView2Loader.dll
  engine\ (folder with node.exe and engine.mjs: the tracing engine)
  README.txt

HOW TO USE
1. Base save: press "Open .metro..." and pick a save of the city the line is in.
   Choose what to make:
   - New save with only this line: the city and settings are kept, every existing
     track, station, route and train is removed.
   - Add the line to this save: the line is added beside your network. Where it
     crosses existing track, it is raised or lowered by the crossing clearance.

2. Railway data: either
   - press "Copy query", paste it into overpass-turbo.eu, move its map over the area you
     want and choose Export > raw OSM data (there is no need to press Run, which can
     freeze the browser on big areas); then press "Open Overpass export..." here, or
   - type the area (south, west, north, east in decimal degrees) and press Download.
   Keep the area to what you need: a whole region can be slow for Overpass.
   The query asks for everything rail in the area: track of every kind (main lines, yards,
   sidings, metros, trams, funiculars, monorails, preserved and disused lines, lines being
   built), points, signals, crossings, platforms, every train and tram route with all of its
   stops, and the relations that tie them together. Exports are bigger than before.
   Exports made with an older query still open, but some stops in them have no name, so
   copy the new query and export again for the best result.

3. Line and stations: choose "One line" or "Every line in the data".
   One line: pick the route, then the first and last station.
   Every line: tick the routes to build (all are ticked at first). See EVERY LINE below.
   "Trains run on the: Left / Right" sets which track trains use, seen in their direction of
   travel. It is set from your save when you open it (from its track, or else the direction
   last built with); change it if the line runs on the other side. It can be changed after
   planning, right up to "Save as...". One choice covers everything in one go: for a city
   with both, build one side first, then open the new save and add the rest with
   "Add the line to this save".
   "Track and station settings" holds the track type, maximum grade and so on.
   Press "Plan line".

PROGRESS
Long jobs (reading big exports, planning and building every line, writing the save) run
in the background. The right-hand side shows the current step, a progress bar, the time
so far and, once it can judge, the time left. Cancel stops the job; the loaded save and
railway data stay loaded.
As a guide, an export of most of Kanto (160 MB, 605 routes) takes somewhat longer to plan than
in 1.6.0, because all lines are spaced together, and less time to build.

EVERY LINE
- Only track inside the exported area is built. Where a line leaves the area it ends at
  its last station inside it, with a crossover.
- Routes are traced through the mapped track one by one, longest first.
- Shared track is found by the track itself: two routes share a line only where they run
  over the same mapped track, or its up or down partner. Both directions of a line, local
  and rapid services, and through-running all end up on one double track, while lines that
  run side by side on their own tracks stay separate, however close they are.
  Passing loops and platform tracks next to the line are folded into it.
- Each double track runs down the middle of the real up and down tracks.
- Lines that run side by side are spaced together, not one at a time: they keep their real
  left to right order and spread evenly to the game's track spacing, with extra room beside
  platforms. A line leaving another at a junction eases out from it.
- Where lines really do change sides at a shallow angle, or there is no room, the place is
  listed under "Check these" with its coordinates.
- The track type of each stretch comes from the track itself: subway track is Heavy
  metro, light rail, tram and monorail track is Light rail, other track is Commuter rail
  (electrified or not from its tags). Where a through service changes from one to another
  (for example a metro line running onto a private railway) the two are not joined,
  because the game does not allow it, and the end is listed.
- Where a route leaves or joins track already planned, the two are joined with a flat
  junction: the switches are placed and the crossing of the two inner tracks gets its
  crossing signal, as the game builds it. A junction never splits a station or crossover;
  if one would, the platforms are shortened or slid clear of the switch (never below the
  minimum station length), or the junction is moved just outside.
- Lines of track types that cannot be joined (for example metro and commuter rail) are
  not joined; that end is left open and listed.
- Where lines cross away from a junction, the later line is raised or lowered by the
  crossing clearance. If there is no room to ramp (a station or crossover too close), it
  tries the other way, and otherwise stays a level crossing; these are listed.
- Every level crossing is at ground level (0 m) on both tracks. The track is held flat
  for 20 m either side of the crossing and ramps to its bridge or tunnel level beyond
  that. A bridge or tunnel too close to a level crossing to ramp stays at grade. A
  junction next to such a crossing is at 0 m as well, so the two lines still meet at
  the same height. The build repeats until no crossing is left off 0 m; with OSM tags
  on a large export this takes a few passes (the progress bar shows each pass). The
  odd crossing right beside a station, junction or switchback may still be a few tens
  of centimetres off; these are listed with their coordinates.
- A level crossing with existing track in the save is only at 0 m if that track is at
  0 m there; the existing track is never changed, and any others are listed.
- Stations at the same real station on different lines (interchanges) form one station
  group, so transfers work.
- Bridges and tunnels use one setting for every line ("All at grade" or "Use OSM tags").
- The result lists every route with what it added, every stretch of track with its
  junctions, and anything to check.

TRACING
Each route is traced from its first stop to its last through the mapped track; loop
lines (such as the Yamanote) go round through stops a third and two thirds of the way.
If a route relation is out of order or has a hole, Line Tracer follows other mapped track
to fill it, and bridges a stretch with no mapped track (up to 2 km) with a straight line.
Real reversals (switchbacks, and stations where the train changes direction) are followed; sharp turns that would only save a little
distance are avoided. Bridged stretches are listed under "Check these".

TRACK TYPE
Line Tracer only builds with the game's own track types. It picks one from the route:
  - Metros (route=subway): Heavy metro.
  - Trams, people movers and light rail (route=tram, monorail or light_rail): Light rail.
  - Commuter and high speed trains (route=train): Commuter rail. The track's
    electrified tags decide between electrified and not electrified; when the tags
    are missing it assumes electrified.
The choice and the reason show above the station list. To use another type, pick it
under "Track type" in the settings. The spacing between the two tracks and the
scissors crossover length follow the chosen type, the same way the game sets them.

4. Stations: names follow the convention (Hepburn, dashes become spaces, every word
   capitalised). You can edit a name or a length. The game works out each station's
   maximum cars from its length and track type when the save loads. "Shift" shows how far the station
   was moved sideways to sit on the real platforms.

5. Bridges, tunnels and crossings: every bridge and tunnel on the stretch is listed
   with its level in metres. 0 keeps it at grade.
   - All at grade: everything at 0 m (right for lines whose real gradient runs straight
     through, such as valley lines).
   - Use OSM tags: bridges at the bridge level, tunnels at the tunnel level, optionally
     only those longer than a set length.
   - Any row can be changed by hand. Crossings with existing track appear in red.
   Stations and crossovers always stay level. Ramps use the maximum grade and spill into
   the neighbouring track when there is no room, as Rise & Run does.

6. Write: give the save a name (this is the name shown in game) and press "Save as...".
   Copy the new file into your Subway Builder saves folder if it isn't saved there.

The preview on the right shows the layout, the elevation profile and a short report:
the steepest piece, the tightest curve (flagged when it is tighter than the track type
allows) and any bridge or tunnel that cannot reach its level.

WHAT IT BUILDS
- Double track: single track in real life is doubled, with the track type's spacing
  and left-hand or right-hand running, whichever you choose.
- Side platform stations, curved where the real platforms curve, with the length taken
  from the real platforms (or the default length when there is no platform data).
- A scissors crossover beside the first and last station so trains can turn back.
- Simplified track: points the line doesn't need are dropped (every line stays within
  0.5 m of the traced one), and consecutive pieces are joined where nothing sits between
  them, up to 995 m each. Only the new track is touched; track already in the save stays
  as it is.

MEMORY
The tracing work runs in its own process (engine\node.exe), not inside the window, so it is
no longer stopped by the window's fixed memory cap of about 4 GB. It may use up to 80% of
the PC's RAM. Railway data is read from the file a piece at a time and the save is written
straight to disk, so very large exports and saves no longer have to fit in memory as one
block of text. If a job still needs more memory than the PC has, Line Tracer says so
instead of the window crashing; use a smaller area or fewer routes.
Downloads from Overpass are saved to a temporary file (in the Windows temp folder, under
line-tracer) and read from there; each new download replaces the last one.

LIMITS
- Every station has two tracks and two side platforms at the game's narrowest width (4 m).
  For wider platforms, an island platform or more tracks, redraw the station in game.
- No routes or trains are created; draw the route in game.
- Level crossing signals with roads are added by the game the next time you build.
- The download needs internet access; Overpass is sometimes busy, then wait a minute
  or use overpass-turbo.eu.
- Existing track that runs alongside the new line is left alone and listed under
  "Check these".

CHANGES
1.8.0
- Right-hand running: choose which side trains run on in section 3. Until now every line was
  built for left-hand running.
- The side is set from your save when you open it, so new track matches what is there.
- Update: replace Line Tracer.exe, engine\engine.mjs and this file. engine\node.exe is
  the same as in 1.7.0.
1.7.0
- Multi-track corridors: new planner. Shared track comes from the mapped track instead of a
  7 m guess, and all parallel lines are spaced together. On the full Kanto export, track
  lying on top of other track drops from 293 km to 10 km, and kinked joins from 2,278 to 71.
- Fixed: stations longer than 300 m were built as plain track with no platforms. This is why
  Akabane and many large JR stations were missing.
- Fixed: zigzags where one line joins another, and a tiny backwards step in the middle of
  platforms.
- Stations where trains reverse (such as Ohiradai) are now visited.
- The Overpass query now asks for all rail data: trams, funiculars, stop positions, platform
  areas, yards, sidings, preserved and disused lines, crossings, signals, route masters and
  stop areas.
- Routes mapped without stops use the stations or tram stops on the line. Freight lines with
  no stations are built at full length.
- Update: replace Line Tracer.exe, engine\engine.mjs and this file. engine\node.exe is
  the same as in 1.6.0.
1.6.0
- No more "Out of Memory" crashes on big areas: the tracing engine runs in its own process
  without the window's 4 GB memory cap and can use most of the PC's RAM.
- Railway data and saves are streamed: an export is read a piece at a time, repeated data
  is dropped as it is read (about a fifth of the memory for the same export), and the save
  is written straight to the file. Saves are byte for byte the same as 1.5.0 made.
- Keep the new "engine" folder next to Line Tracer.exe.
- "Save as..." now asks where to save before writing, then writes the save directly there.
1.5.0
- The track written to the save is simplified: fewer points and fewer, longer pieces
  (the full Kanto export goes from about 65,000 pieces to about 27,000).
1.4.0
- Level crossings are always at 0 m: the crossing tracks are held flat at ground level
  either side, nearby bridges and tunnels give way, and junctions next to them follow.
- Short platform or siding tracks at the end of a line are folded into the line they
  join, which removes a height step where two lines met.
- Pieces through a level crossing start and end on the flat stretch, so they are
  exactly level.
1.3.0
- Progress bar with time left, and Cancel; heavy work runs in the background so the
  window stays responsive.
- Much faster: the track network and lookups are indexed once, so an export of most of
  Kanto plans and builds in about a minute instead of many hours.
- Every line: only track inside the exported area is built; shared track is matched by
  kind and gauge; side-by-side lines are kept apart; track type comes from the track;
  crossings fall back to level crossings when there is no room to ramp.
- Tracing handles loop lines, switchbacks and out-of-order stop lists.
1.2.0
- "Every line in the data": builds the whole network with shared track built once,
  junctions joined, crossings grade separated and interchanges grouped.
- Routes are traced through the track network, so out-of-order relations and gaps
  no longer stop the plan.
- "Copy query" now copies the {{bbox}} version for overpass-turbo.
1.1.0
- Builds with the game's own track types only, chosen from the route and its
  electrification tags.
- Track spacing and scissors crossover length follow the track type.
- New train icon.
1.0.0
- First release.
