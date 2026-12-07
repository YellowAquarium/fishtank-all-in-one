LINE TRACER 1.4.0
Builds real railway lines from OpenStreetMap into Subway Builder saves.

FILES
Keep these three files together in one folder:
  Line Tracer.exe
  WebView2Loader.dll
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
   The data must contain the route relation (for example "JR Ome Line (westbound)"),
   its track, the stations and the platforms.

3. Line and stations: choose "One line" or "Every line in the data".
   One line: pick the route, then the first and last station.
   Every line: tick the routes to build (all are ticked at first). See EVERY LINE below.
   "Track and station settings" holds the track type, maximum grade and so on.
   Press "Plan line".

PROGRESS
Long jobs (reading big exports, planning and building every line, writing the save) run
in the background. The right-hand side shows the current step, a progress bar, the time
so far and, once it can judge, the time left. Cancel stops the job; the loaded save and
railway data stay loaded.
As a guide, an export of most of Kanto (160 MB, 605 routes) plans in about half a minute,
builds in about 20 seconds and writes in about 10 seconds on a recent PC.

EVERY LINE
- Only track inside the exported area is built. Where a line leaves the area it ends at
  its last station inside it, with a crossover.
- Routes are traced through the mapped track one by one, longest first.
- Track that an earlier route already covers is not built again. Both directions of a
  line, local and rapid services, and through-running all end up on one double track.
  Passing loops and platform tracks next to the line are folded into it. Only track of
  the same kind and gauge counts as shared, so lines that run side by side but are
  separate in real life (for example Keikyu beside JR) stay separate.
- Lines that run side by side are moved apart to normal track spacing, so their tracks
  do not overlap. In the densest areas this is not always possible; those places get
  level crossings and the count is shown in the preview.
- The track type of each stretch comes from the track itself: subway track is Heavy
  metro, light rail, tram and monorail track is Light rail, other track is Commuter rail
  (electrified or not from its tags). Where a through service changes from one to another
  (for example a metro line running onto a private railway) the two are not joined,
  because the game does not allow it, and the end is listed.
- Where a route leaves or joins track already planned, the two are joined with a flat
  junction: the switches are placed and the crossing of the two inner tracks gets its
  crossing signal, as the game builds it. A junction never splits a station or crossover;
  if one would, it is moved just outside and listed under "Check these".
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
Real reversals (switchbacks) are followed; sharp turns that would only save a little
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
  and left-hand running.
- Side platform stations, curved where the real platforms curve, with the length taken
  from the real platforms (or the default length when there is no platform data).
- A scissors crossover beside the first and last station so trains can turn back.

LIMITS
- No routes or trains are created; draw the route in game.
- Level crossing signals with roads are added by the game the next time you build.
- The download needs internet access; Overpass is sometimes busy, then wait a minute
  or use overpass-turbo.eu.
- Existing track that runs alongside the new line is left alone and listed under
  "Check these".

CHANGES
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
