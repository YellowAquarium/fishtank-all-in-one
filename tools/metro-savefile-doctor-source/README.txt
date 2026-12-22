Metro Savefile Doctor 1.9.0 (with shortcuts)
=============================================

Keep these three files together in one folder and run "Metro Savefile Doctor.exe":
  Metro Savefile Doctor.exe
  README.txt
  WebView2Loader.dll   (the app needs it to start)
Windows 10 and 11 already include the WebView2 runtime the app uses.

Windows may show a SmartScreen warning because the exe is not signed:
choose "More info", then "Run anyway". If the exe disappears after downloading,
Windows Security removed it: allow it under Virus & threat protection,
Protection history.


SHORTCUTS PANEL
---------------

SAVE RESET (one click, each part can be ticked on or off)
  * Delete running trains: removes every train on the lines and releases the
    signals they were holding. Your owned fleet and route schedules stay.
  * Game time and play time to 0: sets the clock everywhere the save stores it.
  * Clear track-edit popup: removes the "Track edit mode: service paused" popup.
    The save stays paused. "Undo changes" for that edit is no longer available.

REMOVE ROUTES
  Takes every route out of the save and keeps them in a .routes.json file you
  choose. Keep that file; RESTORE ROUTES needs it.

RESTORE ROUTES
  Pick a .routes.json file to put the routes back into a newer version of the
  save. It repairs track segments that were split, and drops signals the game
  removed. If anything else is missing (deleted track, a removed station), it
  lists the problems and changes nothing; RESTORE ANYWAY is there if you
  really want it.

SIMPLIFY TRACK
  Makes the built track lighter without changing how it runs:
  * Points: drops points along running track that the line doesn't need,
    keeping every line within 0.5 m of where it was. Track ends never move.
  * Pieces: joins consecutive running track pieces into one where nothing sits
    between them. A join stays where there is a junction or other track, a
    station or crossover, a change of track type, lane layout or slope, a
    height step, a signal block boundary, or where the joined piece would be
    over 995 m (the game allows 1000 m).
  Curve data and speed limits are kept as the game made them. Routes, signals
  and running trains are moved onto the new pieces. The result is checked
  before it replaces the loaded save, and nothing changes if the check fails.
  Not available while the track-edit popup is open.

3D WORLD
  CONVERT TO 3D WORLD turns the loaded 2D save into a 3D World (beta) save.
  In 2D, a track's height is measured from the street. In 3D it is metres
  above sea level, so every track is fitted to the real ground:
  * Tunnels stay under the street and viaducts stay above it.
  * Tracks that cross keep their order and clearance.
  * Platforms keep the slope they had, normally level.
  * Track stays within its type's maximum grade. In mountains that means deep
    tunnels and high viaducts, as on the real railway.
  How to use it:
  1. Load the save. The CITY MAP list shows the game's built-in cities near
     your network, nearest first.
  2. Press CONVERT TO 3D WORLD. It downloads the terrain (about 18 MB for
     tky_r), then takes about a minute for a very large save.
  3. Read the result. "Check these" lists places that could not be fitted
     fully, with coordinates; COPY FULL REPORT copies the whole list.
  4. Press SAVE AS. The new save is named with _3d at the end. Your 2D file is
     not touched: after converting, saving always asks for a new file.
  Good to know:
  * Needs an internet connection.
  * The game only allows 3D on its built-in cities. A save from a mod map is
    moved to the built-in city you pick. Track outside that city's area is
    converted too, but the game may not show terrain or streets there.
  * Running trains are removed and the track-edit popup is cleared. Routes,
    stations, signals, schedules and money stay the same.
  * It cannot be turned back into a 2D save, so keep the original.
  * Track types from mods are kept within 3.5%, or the steepest grade that
    type already has in the save. Mods must still be installed in the game.
  * 3D World is an experimental part of the game (checked with 1.8.9), so a
    game update may change it.
  Terrain: Mapterhorn, https://mapterhorn.com/attribution

After each shortcut a check line shows missing track, path gaps, missing
signals and stuck signal holds; all zeros means the save is consistent.
Shortcuts are not saved until you press SAVE CHANGES or SAVE AS.


EXPORT PANEL
------------

Exports never change the save; each one asks where to write a new file.

  GEOJSON         Map file with stations (points), routes (lines in their
                  colours) and every track segment. Opens in geojson.io or QGIS.
  KML             Google Earth file with routes (coloured lines) and stations
                  (pins). Track segments are not included.
  KMZ             The same KML, zipped (the format Google Earth prefers).
  STATIONS CSV    One row per station: id, name, longitude, latitude, the
                  routes serving it, station type, build type.
  ROUTES CSV      One row per route: id, name, bullet, colour, active, number
                  of stations, number of track segments.
  TRACKS CSV      One row per track segment: id, track type, length (m),
                  start and end elevation (m), number of points.
  EDITABLE CSV    The values worth editing by hand, as one small CSV you can
                  open in any spreadsheet app, edit and load back with
                  IMPORT CSV (see EDITING IN A SPREADSHEET below).
  ALL DATA CSV    Everything decoded from the save in one CSV file. Too large
                  for most spreadsheet apps; for reading only. Each
                  category of the save (tracks, stations, routes, signals,
                  money, timeConfig and so on) has its own column, and that
                  column lists the category's items one per row:
                    lists: one item per row, written as JSON
                    groups of settings: one "key: value" per row
                    single values (such as money): in the first row
                  Excel holds at most about 32,000 characters in one cell. An
                  item longer than that (a whole route with all its paths, for
                  example) carries on in extra columns on the same row, named
                  like "routes (part 2)"; join the parts in order to get the
                  full item. Large saves give a large file (tky_r: about
                  60 MB, 80 columns, 27,688 rows).

EDITING IN A SPREADSHEET
------------------------

1. Open your save, press EDITABLE CSV and save the file.
2. Open the CSV in your spreadsheet app and change values. The file is a set
   of stacked tables, each starting with a "## name" row and a header row:
     save              save name, money, owned train count
     stations          station name and station type
     stationGroups     station group names
     routes            bullet, full name, colour, text colour, bullet shape,
                       border, train type, cars per train, and trains in
                       service at high, medium, low and very low demand
     fareGroups        name, fare system, flat fare, boarding charge, per-km
                       rate, fare cap (the maximum distance-based fare),
                       distance mode, transfer policy, zone pricing mode,
                       zone base fare, zone per-zone fare, off-peak multiplier
     ownedByTrainType  owned count for each train type
   Columns marked [read only] are there for reference and are ignored.
   Do not change the id column or the ## rows; rows cannot be added or removed.
3. Save it as CSV (UTF-8 if your app asks).
4. Open the same save in Metro Savefile Doctor and press IMPORT CSV. Every
   change is listed before anything happens. Values that would break the save
   (text where a number belongs, a colour that is not like #1A2B3C, a train
   type or fare setting the save does not use, an id that does not exist) are
   listed as problems, and APPLY stays greyed out until the CSV is fixed.
5. Press APPLY, then SAVE AS (and set SAVE NAME if you changed it in the CSV,
   or change the name in the save table before importing).

Spreadsheet habits are handled: padded empty cells, TRUE/FALSE in capitals,
semicolon or tab separators, a missing UTF-8 mark, and long numbers that the
app rounded when saving (for example money shown as 6.81812E+11 counts as
unchanged, not as a new value). A cell left blank keeps its original value.

Station type: "standard" is the only type in the vanilla game. Other types
come from mods, which register them by id. Any id is accepted, but one that
is not "standard" or already used in the save is listed as a warning so you
can check the spelling. If no mod registers that type when the save loads,
the game treats the station as standard; the id is kept in the save.

For fare system, distance mode, transfer policy and zone pricing mode, only
values already used by a fare group in the save are accepted; to use a
different mode, change it in the game first.

All CSV files are UTF-8 marked for Excel, so Japanese and other non-Latin
names display correctly.


CHANGES IN 1.9.0
----------------

  * New: CONVERT TO 3D WORLD, for turning 2D saves into 3D World saves.


CHANGES IN 1.8.0
----------------

  * SIMPLIFY TRACK: fewer points (within 0.5 m) and fewer track pieces.


CHANGES IN 1.7.0
----------------

  * EDITABLE CSV: the stations table has a new stationType column, for
    setting station types from mods (custom station types) in bulk.


CHANGES IN 1.6.0
----------------

  * New: EDITABLE CSV export and IMPORT CSV, for editing names, fares, route
    settings and owned trains in a spreadsheet and loading them back.


CHANGES IN 1.5.1
----------------

  * ALL DATA CSV is now a single CSV file with one column per category,
    instead of a ZIP of separate tables.


CHANGES IN 1.4.0
----------------

  * New: ALL DATA CSV export.
  * ROUTES CSV, GEOJSON and KML now include route names (they were blank,
    because current saves store a route's name as its full name).
  * CSV files now open in Excel with non-Latin names intact.
  * TRACKS CSV now includes start and end elevation.


CHANGES IN 1.3.0
----------------

  * Saving right after an edit could do nothing: the pop-up message sat on top
    of the save button and caught the click. Messages now show at the top.
  * Game time edits only changed one of the three places the save stores the
    clock. All three are set now.
  * Edits did not reach the save's summary the game shows on its load screen
    (money, time, counts). That summary is updated now.
  * Backups (.bak on open, .backup on save) could fail silently because the
    app was not allowed to write next to the save. It is allowed now.
  * The analysis panel never refreshed after an edit.
  * FIX ORPHANS and FIX EMPTY were removed: on current saves they would have
    deleted every track or every route.
  * Typing in one quick-edit field was wiped when another field was applied.
  * The large save file comparison that ran on every edit (slow on big saves)
    was replaced with a simple change counter.
  * New: SAVE NAME field (the name shown in game) and a SAVE AS button.
  * The file name on the info card shows just the name instead of the full path.
