# White Castle architecture

A static web app, no build step. `index.html` holds the markup and loads plain classic scripts in a fixed order.
The scripts share one page scope (like the single closure they were split from), so a function or variable
declared at the top of one file is visible to the files loaded after it. Behaviour is identical to the old single file.

Pick the one file you need, change only that, and keep to the rules at the bottom.

## Load order and what each file owns

| Layer | File | What is in it |
|---|---|---|
| vendor | `tex/vendor/three.min.js` | three.js r128 (self-hosted, GLTFLoader is loaded later by models-loader) |
| core | `js/core/webgl-guard.js` | survives WebGL context loss on phones, shows a notice |
| core | `js/core/models-loader.js` | **textures/models loader**: WCModels, the Poly Haven glTF library (`tex/models/manifest.json`) |
| data | `js/data/demo.js` | shelf zones (GROUPS), demo stock, sample recipe |
| data | `js/data/catalog.js` | **stock catalog**: ~300 items by cuisine base (CAT_DSL text, one line per item), setup choices, `slug`, `stepFor` |
| ui | `js/ui/svg-art.js` | shared UI state, small helpers, SVG builders per container type |
| ui | `js/ui/render-2d.js` | 2D fallback pantry, `paint`, quantity/label formatting, `toast` |
| scene | `js/scene/tex-registry.js` | `TEX` (names every photo texture) and the `T` handle |
| scene | `js/scene/engine.js` | **core engine**: renderer vars, PBR plumbing, photo-texture loaders |
| scene | `js/scene/textures.js` | procedural textures, masonry tile, label and ticket canvases |
| scene | `js/scene/materials.js` | shared materials and geometries, item-builder contract |
| scene | `js/scene/jars.js` | jars: glass, lids, contents, instanced grains |
| scene | `js/scene/cabinet-stock.js` | cartons, bags, pots, geometry merging |
| scene | `js/scene/fridge-items.js` | **fridge**: item builders and the interior (shelves, drawers, door rack) |
| scene | `js/scene/drawers.js` | apothecary drawers |
| scene | `js/scene/zones.js` | shelving, far-batch LOD, pages, zones, turntables, apothecary wall |
| scene | `js/scene/room-props.js` | sack alcove, static props, hanging herbs |
| scene | `js/scene/cabinet-hosts.js` | openable cabinet doors and drawers holding stock |
| scene | `js/scene/produce.js` | produce baskets |
| scene | `js/scene/shell.js` | **pantry room**: window, stone walls, niches, light |
| scene | `js/scene/models.js` | glTF props placed in the room |
| scene | `js/scene/pantry-room.js` | doorway, door, hallway, the fridge cabinet, `buildScene` |
| scene | `js/scene/camera-shots.js` | camera pose, door shot, home hallway, zoom to a shelf |
| scene | `js/scene/interaction.js` | table spin, shelf tags, live item edits, fridge layout, public `T.*` API |
| ui | `js/ui/room-camera.js` | CSS-room camera and drag, zones map (fallback) |
| ui | `js/ui/sheets.js` | **UI sheets**: item sheet, cook confirm, refresh |
| ui | `js/ui/shelves-ui.js` | shelf tags, bottom rail, zoom header, Back to room |
| ui | `js/ui/add-item.js` | local storage, add / edit / remove items |
| ui | `js/ui/home-doors.js` | Home doors, room open/close shots, 2D fridge |
| ui | `js/ui/router.js` | hash routes (`#pantry`, `#pantry-left`...), history |
| ui | `js/ui/search.js` | scene taps, find an item and fly to it, low list |
| ui | `js/ui/shelf-list.js` | Shelves list sheet and rows |
| ui | `js/ui/home-hub.js` | Home hub (prayer times, Quran/hadith cards), `window.WC`, startup |
| cook | `js/cook/engine.js` | Cook recipe maths (`window.CookEngine`) |
| cook | `js/cook/ui.js` | Cook tab UI (`window.CookUI`) |
| cook | `js/cook/board-scene.js` | 3D chopping board (`window.CookScene`) |
| ui | `js/ui/props-ui.js` | chalkboard / clipboard / book props in the Shop and Cook tabs |
| apartment | `js/apartment/hub.js` | **empty slot** for the apartment hub (not built) |

Styles: `css/base.css` then `css/overrides.css` (order matters, later rules win).
`js/core/*` and `js/cook/*` and `props-ui.js` are self-contained IIFEs that talk through `window.*`.
The other files are plain top-level code in the shared scope.

## Rules for small builders

1. Add `<script src>` tags in `index.html`; order is the dependency order. A file may only run code at load time that uses
   things declared in earlier files. Functions called later (clicks, render loop) can live anywhere.
2. Names are global. Before adding a top-level name, search the repo for it. Do not reuse a name already declared elsewhere.
   (When splitting, three scene names that clashed with UI names were renamed `plate3d`, `h3dOn3d`, `tagLay3d`.)
3. Every file starts with `'use strict';`. No ES module syntax (no import/export); keep it iPhone and Capacitor friendly.
4. Changing a file under `js/` or `css/` ships like before: merge to `main`, Pages publishes, the service worker fetches
   scripts and styles network-first.
5. The apartment hub goes in `js/apartment/` (one file per zone) and is loaded after the pantry scripts.

## Check your change

`node tests/smoke.js <port> <tag>` (serve the repo root on `<port>` first, Playwright and Chrome needed) loads the app on an
iPhone profile, opens the pantry and fridge, and writes screenshots plus console errors to `/tmp/shots`.
Settled views (left wall, fridge, tabs) are pixel-identical before and after the split; idle camera drift makes Home and
the first pantry frame differ slightly between any two runs.

## Theme B (UI chrome)
`css/theme-b.src.css` restyles the 2D chrome (tabs, sheets, buttons, cards, chips, headers) to the apartment look: cream, walnut, brass, olive. It loads last. `§ ` in the source is a placeholder for `html:not(#_) ` (beats older `html.h3d` rules); run `tools/build-theme.sh` to regenerate `css/theme-b.css` after editing. New sheets should use the shared classes (`.sheet`, `.btn-gold`, `.card`, `.chip`, `.icon-btn`, `.s-tag`) and the `--wn --br --ol --sg --paper` variables, not their own colours.
