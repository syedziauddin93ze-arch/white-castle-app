'use strict';
window.APT = window.APT || {};

// Hall-local metres. Floor y=0, ceiling 3.4. x -6.4..6.4, z 2.33..11.8.
// Rule: ry=0 faces +z (south), ry=PI/2 faces east, ry=-PI/2 faces west, ry=PI faces north.
APT.props = [
  // ---- LIVING (west, x -6.2..-2, z 4..8.5) ----

  // ---- BOOKS (north wall, east of pantry door) ----
  { f: 'polyhaven_shelf_display-oak_lite.glb', x: 3.4, z: 2.5, ry: 0, s: 2.0, obj: 'books' },
  { f: 'polyhaven_decor_vase-ceramic_lite.glb', x: 3.0, z: 2.5, y: 0.45, ry: 0, s: 0.3, obj: 'books' },

  { f: 'polyhaven_decor_books_lite.glb', x: 3.7, z: 2.5, y: 1.0, ry: 0, s: 0.45, obj: 'books' },
  { f: 'polyhaven_decor_books_lite.glb', x: 3.4, z: 2.5, y: 0.5, ry: 0, s: 0.4, obj: 'books' },
  // ---- PRAYER (north-east) ----
  { f: 'proc_window_arched.glb', x: 5.6, z: 2.36, y: 0.9, ry: 0, s: 1.8, obj: 'window' },

  // ---- DINING (east, x 3..6.2, z 6..9) ----

  // ---- KITCHEN (north wall, west of pantry door, z 2.5) ----
  { f: 'polyhaven_cabinet_wood-modern_lite.glb', x: -4.6, z: 2.5, ry: 0, s: 1.0, obj: 'kitchen' },
  { f: 'polyhaven_plant_table_lite.glb', x: -4.6, z: 2.5, y: 0.95, ry: 0, s: 0.3, obj: 'kitchen' },
  { f: 'polyhaven_decor_vase-tall_lite.glb', x: -4.3, z: 2.5, y: 0.95, ry: 0, s: 0.35, obj: 'kitchen' },
  { f: 'proc_wall_calendar.glb', x: -1.8, z: 2.4, y: 1.5, ry: 0, s: 0.4, obj: 'calendar' },

  // ---- FRONT DOOR (south end wall, centre) ----
  { f: 'proc_welcome_mat.glb', x: 0, z: 10.2, y: 0.01, ry: 0, s: 0.9, obj: 'door' },


  // ---- REALISTIC PBR models (Poly Haven, 1k textures; loaded lazily) ----
  { f: 'ph/electric_stove/electric_stove.gltf', x: -3.6, z: 2.8, ry: 0, s: 0.9, obj: 'kitchen' },
  { f: 'polyhaven_cabinet_wood-modern_lite.glb', x: -5.6, z: 2.6, ry: 0, s: 1.3, obj: 'kitchen' },
  { f: 'ph/wooden_cutting_board/wooden_cutting_board.gltf', x: -4.6, z: 2.5, y: 0.9, ry: 0, s: 0.4, obj: 'kitchen' },
  { f: 'ph/brass_pot_01/brass_pot_01.gltf', x: -2.7, z: 2.5, y: 0.9, ry: 0, s: 0.35, obj: 'kitchen' },
  { f: 'ph/standing_chalkboard_01/standing_chalkboard_01.gltf', x: -5.0, z: 10.3, ry: Math.PI / 2, s: 1.5, obj: 'gym' },
  { f: 'ph/ornate_mirror_01/ornate_mirror_01.gltf', x: 2.8, z: 10.75, y: 0.4, ry: Math.PI, s: 1.5, obj: 'mirror' },
  { f: 'ph/wall_clock/wall_clock.gltf', x: 6.35, z: 4.5, y: 1.9, ry: -Math.PI / 2, s: 0.4 },
  { f: 'polyhaven_plant_floor-tall_lite.glb', x: -2.9, z: 11, ry: 0, s: 1.3 },
  { f: 'polyhaven_plant_floor-02_lite.glb', x: 6.1, z: 4.6, ry: 0, s: 1.4 },
  { f: 'polyhaven_plant_floor-tall_lite.glb', x: 6.1, z: 9.2, ry: 0, s: 1.3 },
  { kind: 'door', x: 0, z: 10.78, ry: Math.PI, w: 1.1, h: 2.2, label: 'Front door', obj: 'door' },

  { f: 'ph/rubber_boots/rubber_boots.gltf', x: 1.6, z: 10.4, ry: Math.PI, s: 0.35, obj: 'door' },
  { f: 'ph/worn_metal_rack/worn_metal_rack.gltf', x: 1.6, z: 10.6, ry: Math.PI, s: 1.0, obj: 'door' },
  { kind: 'mat', x: 5.0, z: 3.9, ry: -Math.PI / 4, w: 0.85, l: 1.35, obj: 'prayer' },
  { kind: 'mat', x: 4.1, z: 3.5, ry: -Math.PI / 4, w: 0.85, l: 1.35, col: ['#6a1f2e', '#e2c778'], obj: 'prayer' },
  { kind: 'rehal', x: 5.7, z: 3.0, y: 0.0, ry: -Math.PI / 4 + 0.2, obj: 'prayer', s: 1.2 },
  { kind: 'tasbih', x: 4.6, z: 3.05, y: 0.0, ry: 0.4, s: 1.5, obj: 'prayer' },
  { kind: 'calig', x: 5.0, z: 2.36, y: 1.65, ry: 0, w: 0.7 },
  // ---- MODERN ARAB LIVING SET (one palette: cream, walnut, brass, terracotta) ----
  // Focal wall is the west wall. Console and TV against it, sofa facing it, rug under both.
  { kind: 'rug', x: -4.55, z: 6.2, ry: Math.PI / 2, w: 2.3, l: 3.2 },
  { kind: 'console', x: -6.17, z: 6.2, ry: Math.PI / 2, s: 1.0, obj: 'tv' },
  { kind: 'tv', x: -6.2, z: 6.2, y: 0.63, ry: Math.PI / 2, s: 1.0, obj: 'tv' },
  { kind: 'sofa', x: -3.35, z: 6.2, ry: -Math.PI / 2, s: 1.0, obj: 'sofa' },
  { kind: 'coffee', x: -4.75, z: 6.2, s: 1.0, obj: 'sofa' },
  { kind: 'pendant', x: -4.75, z: 6.2, y: 2.05, s: 1.3 },
  { kind: 'niche', x: -6.38, z: 4.7, y: 0.45, ry: Math.PI / 2, w: 0.7, h: 1.35 },
  { kind: 'screen', x: -6.38, z: 7.9, y: 0.45, ry: Math.PI / 2, w: 0.9, h: 1.7 },
  { f: 'polyhaven_plant_floor-tall_lite.glb', x: -5.95, z: 3.95, ry: 0, s: 1.7 },
  { kind: 'dining', x: 4.7, z: 7.4, s: 1.0, obj: 'dining' },
  { kind: 'jug', x: 4.5, z: 7.3, y: 0.77, ry: 0, s: 1.0, obj: 'dining' },
  { kind: 'dates', x: 4.95, z: 7.5, y: 0.77, ry: 0, s: 1.0, obj: 'dining' },
  { kind: 'rug', x: 4.7, z: 7.4, ry: 0, w: 2.8, l: 2.8 },
  // ---- DOORS (procedural) ----
  { kind: 'door', x: -6.35, z: 10.2, ry: Math.PI / 2, w: 1.0, h: 2.2, label: 'Bedroom', obj: 'bedroom' },
  { kind: 'door', x: 6.35, z: 10.2, ry: -Math.PI / 2, w: 1.0, h: 2.2, label: 'Washroom', obj: 'washroom' },
  { kind: 'door', x: -3.6, z: 10.75, ry: Math.PI, w: 1.0, h: 2.2, label: 'Garage', obj: 'garage' },

  // ---- GYM (south-west) ----
  { f: 'polyhaven_bench_painted_lite.glb', x: -5.6, z: 10.4, ry: Math.PI / 2, s: 1.2, obj: 'gym' },
  { f: 'proc_yoga_mat.glb', x: -4.5, z: 10.2, y: 0.01, ry: Math.PI / 2, s: 1.5, obj: 'gym' },

  // ---- SCATTERED DECOR (no obj) ----
  { f: 'polyhaven_art_frame-portrait_lite.glb', x: 6.35, z: 6.0, y: 1.5, ry: -Math.PI / 2, s: 0.8 },
];

APT.objs = {
  tv: { name: 'TV', zone: 'tv', custom: null, d: 2.8, h: 1.0 },
  sofa: {
    name: 'Guest seating', zone: null,
    custom: { name: 'Guest seating', blurb: 'Guest manners and sneeze and yawn cards.', file: 'duas.json', filter: 'Guest seating' },
    d: 2.6, h: 1.0, appr: [-1, 0.5]
  },
  books: { name: 'Books', zone: 'books', custom: null, d: 2.4, h: 1.2 },
  prayer: { name: 'Prayer corner', zone: 'prayer', custom: null, d: 2.2, h: 0.9 },
  dining: { name: 'Dining', zone: 'dining', custom: null, d: 2.6, h: 0.8 },
  kitchen: { name: 'Kitchen', zone: 'kitchen', custom: null, d: 2.8, h: 1.2 },
  door: { name: 'Front door', zone: 'door', custom: null, d: 2.6, h: 1.2 },
  bedroom: { name: 'Bedroom', zone: 'bedroom', custom: null, d: 2.4, h: 1.2 },
  washroom: { name: 'Washroom', zone: 'washroom', custom: null, d: 2.4, h: 1.2 },
  garage: { name: 'Garage', zone: 'garage', custom: null, d: 2.6, h: 1.2 },
  gym: { name: 'Gym', zone: 'gym', custom: null, d: 2.6, h: 1.0 },
  mirror: {
    name: 'Mirror', zone: null,
    custom: { name: 'Mirror', blurb: 'The dua when you look in the mirror.', file: 'duas.json', filter: 'bedroom', objs: ['mirror'] },
    d: 2.0, h: 1.2
  },
  calendar: {
    name: 'Wall calendar', zone: null,
    custom: { name: 'Wall calendar', blurb: 'Seasons and the Islamic calendar.', file: 'duas.json', filter: 'Wall calendar and seasons' },
    d: 1.8, h: 1.4
  },
  window: {
    name: 'Window', zone: null,
    custom: { name: 'Window', blurb: 'Weather and the view.', file: 'duas.json', filter: 'Window and weather' },
    d: 2.2, h: 1.2
  },
};
