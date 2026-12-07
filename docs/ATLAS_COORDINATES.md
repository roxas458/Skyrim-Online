# Atlas coordinate provenance

Reference catalogue: https://skyrimmap.ru/ (Russian names and geography; numeric coordinates not available through the catalogue retrieval).

Numerical data: https://skyrimmap.com/data/skyrim.json, from the public map application https://skyrimmap.com/map. Attribution: Unofficial Elder Scrolls Pages (UESP), https://uesp.net/, adapted by Skyrim Map, https://skyrimmap.com/about. Coordinate dataset and raster attribution: CC BY-SA 2.5, https://creativecommons.org/licenses/by-sa/2.5/. Changes: select records matching existing game IDs, convert world-space numbers to percent positions on the existing raster, retain legacy positions for save migration. The derived coordinate data in public/data/atlas-coordinates.js is distributed under CC BY-SA 2.5. No map descriptions or scripts copied.

The public source map script exposes the content size 7168×5888 and bounds minX −233600, maxX 225425, minY −168372, maxY 208900. Source tiles have right/bottom padding to 8192; the game's raster uses the unpadded content. x = 100 × (X − minX)/(maxX − minX); y = 100 × (maxY − Y)/(maxY − minY). Both image resolutions use this same projection. Source calibration and coordinate records were inspected through the read-only source audit in draft PR #19; the production update does not request external coordinate data at runtime.

178 confirmed source matches, 25 authored locations, 3 unresolved names (nchuandzel, dawnstarlighthouse, sheelung). The unresolved entries are deliberately kept playable and marked unverified. For two overlapping fan positions, a small game-design relocation is made; real source markers are never spread apart artificially. Existing gameplay hold assignments remain unchanged. Roads, regional boundaries and wildlife habitats are still authored approximations.


## 0.43.3 additional source records

142 more source-backed entries in public/data/atlas-expansion-2.js, with stable source identifiers, source-world coordinates and Russian game-localized display names. All are exterior sites; no new canonical room layouts or NPC populations are implied. The new records use the same bounds and CC BY-SA 2.5 attribution. The original 206 IDs and positions are unchanged. The atlas revision remains 2; no second coordinate migration is required. Candidate points closer than 0.8 map distance to existing or already accepted points were excluded to reduce ambiguous location detection. The atlas contains 320 source-backed points, 25 fan-created points, and 3 unverified points.
