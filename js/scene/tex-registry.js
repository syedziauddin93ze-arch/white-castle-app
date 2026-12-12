/* Texture registry (TEX) and the global T handle for the 3D scene.
   TEX names every photo texture. Next files add to T: scene/engine.js onward.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ===== real 3D pantry (three.js r128). Falls back to the CSS 3D room when THREE or WebGL is missing =====
// ===== TEX: the one place that names every photo texture (Round 7 realism) =====
// NOTE for new materials: drop an ambientCG pack into tex/<surface>/ (files <Name>_Color.jpg, _NormalGL.jpg, _Roughness.jpg,
// _Displacement.jpg, _AmbientOcclusion.jpg, _Metalness.jpg - any may be missing) and add  "<surface>": "<Name>"  to tex/manifest.json
// (value may also be {"name":"<Name>","ext":"jpg","tile":[1,1]}). A listed set wins over the built-in files below; anything missing or
// failing keeps the procedural placeholder. Surfaces: floor, shelfWood, trimWood, counterStone, wallPlaster, wallBrick, tile, wicker, burlap, metal.
// tile = metres of world covered by ONE repeat of the photo [along grain/x, across/y]; tint = sRGB multiply colour for the built-in photos.
// Per-surface settings: tile = metres of world per ONE repeat [u, v] (UVs are world metres: walls via wplane, boxes via boxGeo);
// tint = sRGB multiply colour (number) or gain [r,g,b] in linear (can exceed 1); rough = roughness multiplier (times the Roughness map);
// nscale = normalScale; maps = which ambientCG files exist in the folder (so no 404 spam); rot = turn the photo 90 degrees.
var TEX = {
  manifest: 'tex/manifest.json',
  hdri: 'tex/hdri/apartment.jpg',                       // alternatives: tex/hdri/workshop.jpg, tex/hdri/lobby.jpg (override with ?hdri=workshop)
  hdriEnv: { diffuse: .5, metal: 1.0, glass: 1.4, stone: .9 },   // envMapIntensity per material class once the HDRI is in
  // Wood049: warm wide-grain board. Planks (14 cm) + butt joints are composed from it at load time (see plankFloor), 2.24 m = 16 planks per repeat
  floor:        { dir: 'tex/floor',        maps: ['Color', 'NormalGL', 'Roughness'], tile: [2.24, 2.24], planks: .14, tint: 0xFFEDD9, rough: .85, nscale: .55 },
  // shelf boards / frames: straight-grain Wood049 tinted to walnut; posts, door and trim: darker distressed Wood035
  shelfBoards:  { dir: 'tex/floor',        maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.1, 1.1], tint: 0xCB9376, rough: .85, nscale: .6 },
  shelfWood:    { dir: 'tex/shelfWood',    maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.0, 1.0], tint: 0xFFEDD7, rough: .95, nscale: .7 },
  trimWood:     { dir: 'tex/trimWood',     maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.0, 1.0], tint: 0xBE9E8C, rough: .95, nscale: .6 },
  cabFront:     { dir: 'tex/trimWood',     maps: ['Color', 'NormalGL', 'Roughness'], tile: [.9, .9], tint: 0x74757C, rough: .8, nscale: .5 },
  counterStone: { dir: 'tex/counterStone', maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.3, 1.3], tint: 0xFFFFFF, rough: .75, nscale: .35 },
  wallPlaster:  { dir: 'tex/wallPlaster',  maps: ['Color', 'NormalGL', 'Roughness', 'AmbientOcclusion'], tile: [2.4, 2.4], tint: 0xFFFFFF, rough: 1, nscale: .9, blocks: 1 },
  cork:         { dir: 'tex/cork',         maps: ['Color', 'NormalGL', 'Roughness'], tile: [.14, .14], tint: [1.7, 1.38, 1.0], rough: 1, nscale: .8 },
  tile:         { dir: 'tex/tile',         maps: ['Color', 'NormalGL', 'Roughness', 'AmbientOcclusion'], tile: [1.2, .6], tint: 0xFFFFFF, rough: .9, nscale: .7 },
  wicker:       { dir: 'tex/wicker',       maps: ['Color', 'NormalGL', 'Roughness', 'AmbientOcclusion'], tile: [.3, .3], tint: [2.3, 2.2, 2.1], rough: 1, nscale: 1 },
  burlap:       { dir: 'tex/burlap',       maps: ['Color', 'NormalGL', 'Roughness', 'AmbientOcclusion'], tile: [.3, .3], sackTile: [.28, .28], tint: 0xF4E0C8, rough: 1, nscale: .8 },
  metal:        { dir: 'tex/metal',        maps: ['Color', 'NormalGL', 'Roughness', 'Metalness'], tile: [.5, .5], tint: 0xFFFFFF, rough: 1, nscale: .5 },
  metal2:       { dir: 'tex/metal2',       maps: ['Color', 'NormalGL', 'Roughness', 'Metalness'], tile: [.45, .45], tint: [1.5, 1.5, 1.6], rough: 1, nscale: .5 },
  // round 16: real CC0 sets from Poly Haven (tex/ph/<id>/, see tex/ph/LICENSES.txt). manifest entries carry {name, lo}: lo = the 512 px set used at Balanced / Light
  stoneWall:    { dir: 'tex/ph/large_sandstone_blocks_01', maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.45, 1.45], tint: 0xF4DCC2, rough: 1, nscale: 1.1 },
  nichePlaster: { dir: 'tex/ph/white_plaster_rough_01',    maps: ['Color', 'NormalGL'], tile: [1.3, 1.3], tint: 0xF2DFC2, rough: .95, nscale: .7 },
  hessian:      { dir: 'tex/ph/hessian_230',               maps: ['Color', 'NormalGL'], tile: [.286, .4], tint: null, rough: 1, nscale: 1.2 },
  cabPaint:     { dir: 'tex/ph/distressed_painted_planks', maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.25, 1.25], tint: [.315, .405, .25], rough: .95, nscale: .8 },
  butcher:      { dir: 'tex/ph/oak_veneer_01',             maps: ['Color', 'NormalGL', 'Roughness'], tile: [1.2, 1.2], strips: .048, tint: 0xFFFFFF, rough: .9, nscale: .45 }
};
window.TEX = TEX;

var T = { on: false, failed: false, built: false, mode: 'home', homeOn: false };
