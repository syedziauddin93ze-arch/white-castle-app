'use strict';
window.APT = window.APT || {};

// Hall-local metres. Floor y=0, ceiling 3.4. x -6.4..6.4, z 2.33..11.8.
// Rule: ry=0 faces +z (south), ry=PI/2 faces east, ry=-PI/2 faces west, ry=PI faces north.
APT.props = [
  // ---- LIVING (west, x -6.2..-2, z 4..8.5) ----
  { f: 'kenney_cabinetTelevisionDoors.glb', x: -6.1, z: 6.2, ry: Math.PI / 2, s: 1.6, obj: 'tv' },
  { f: 'kenney_televisionModern.glb', x: -6.1, z: 6.2, y: 0.55, ry: Math.PI / 2, s: 1.0, obj: 'tv' },
  { f: 'polyhaven_sofa_two-seat_lite.glb', x: -3.4, z: 6.2, ry: -Math.PI / 2, s: 1.9, obj: 'sofa' },
  { f: 'polyhaven_decor_pillows_lite.glb', x: -3.4, z: 6.2, y: 0.45, ry: -Math.PI / 2, s: 0.5, obj: 'sofa' },
  { f: 'polyhaven_table_coffee-rect_lite.glb', x: -4.6, z: 6.2, ry: 0, s: 1.1, obj: 'sofa' },
  { f: 'proc_persian_red_large.glb', x: -4.6, z: 6.2, y: 0.005, ry: 0, s: 3.2 },
  { f: 'polyhaven_chair_arm-classic_lite.glb', x: -4.6, z: 4.4, ry: -0.6, s: 0.9, obj: 'sofa' },
  { f: 'polyhaven_table_side-low_lite.glb', x: -3.2, z: 4.9, ry: 0, s: 0.6 },
  { f: 'polyhaven_decor_vase-brass_lite.glb', x: -3.2, z: 4.9, y: 0.45, ry: 0, s: 0.3 },
  { f: 'polyhaven_plant_floor-02_lite.glb', x: -6.0, z: 4.0, ry: 0, s: 1.3 },
  { f: 'polyhaven_light_pendant-modern_lite.glb', x: -4.6, z: 6.2, y: 2.3, ry: 0, s: 1.0 },
  { f: 'polyhaven_decor_vase-ceramic_lite.glb', x: -4.4, z: 6.4, y: 0.42, ry: 0, s: 0.25 },
  { f: 'polyhaven_art_frame-landscape_lite.glb', x: -6.35, z: 6.2, y: 1.5, ry: Math.PI / 2, s: 0.9 },
  { f: 'polyhaven_art_frame-portrait_lite.glb', x: -6.35, z: 7.8, y: 1.5, ry: Math.PI / 2, s: 0.8 },

  // ---- BOOKS (north wall, east of pantry door) ----
  { f: 'polyhaven_shelf_display-oak_lite.glb', x: 3.4, z: 2.5, ry: 0, s: 2.0, obj: 'books' },
  { f: 'polyhaven_decor_vase-ceramic_lite.glb', x: 3.0, z: 2.5, y: 0.45, ry: 0, s: 0.3, obj: 'books' },

  // ---- PRAYER (north-east) ----
  { f: 'proc_prayer_mat_green.glb', x: 5.0, z: 3.7, ry: -Math.PI / 4, s: 1.6, obj: 'prayer' },
  { f: 'proc_quran_open_on_rehal.glb', x: 5.3, z: 3.1, y: 0.0, ry: 0, s: 0.5, obj: 'prayer' },
  { f: 'proc_dhikr_counter.glb', x: 4.6, z: 3.1, y: 0.0, ry: 0, s: 0.2, obj: 'prayer' },
  { f: 'proc_prayer_cap.glb', x: 4.6, z: 4.0, ry: 0, s: 0.25, obj: 'prayer' },
  { f: 'proc_qibla_marker.glb', x: 5.9, z: 3.9, y: 0.01, ry: -Math.PI / 4, s: 0.6, obj: 'prayer' },
  { f: 'proc_window_arched.glb', x: 5.6, z: 2.36, y: 0.9, ry: 0, s: 1.8, obj: 'window' },
  { f: 'kenney_pottedPlant.glb', x: 6.1, z: 4.6, ry: 0, s: 1.1 },

  // ---- DINING (east, x 3..6.2, z 6..9) ----
  { f: 'proc_persian_navy_medium.glb', x: 4.7, z: 7.4, y: 0, ry: 0, s: 3.0 },
  { f: 'proc_sufrah_floor_cloth.glb', x: 4.7, z: 7.4, y: 0.01, ry: 0, s: 2.4, obj: 'dining' },
  { f: 'proc_low_dining_table.glb', x: 4.7, z: 7.4, y: 0.02, ry: 0, s: 1.6, obj: 'dining' },
  { f: 'proc_floor_cushion.glb', x: 3.6, z: 7.4, ry: Math.PI / 2, s: 0.6, obj: 'dining' },
  { f: 'proc_floor_cushion.glb', x: 5.8, z: 7.4, ry: -Math.PI / 2, s: 0.6, obj: 'dining' },
  { f: 'proc_floor_cushion.glb', x: 4.7, z: 6.4, ry: 0, s: 0.6, obj: 'dining' },
  { f: 'proc_floor_cushion.glb', x: 4.7, z: 8.4, ry: Math.PI, s: 0.6, obj: 'dining' },
  { f: 'proc_water_jug.glb', x: 4.4, z: 7.3, y: 0.42, ry: 0, s: 0.35, obj: 'dining' },
  { f: 'proc_dates_bowl.glb', x: 5.1, z: 7.5, y: 0.42, ry: 0, s: 0.3, obj: 'dining' },
  { f: 'kenney_pottedPlant.glb', x: 6.1, z: 9.2, ry: 0, s: 1.0 },

  // ---- KITCHEN (north wall, west of pantry door, z 2.5) ----
  { f: 'kenney_kitchenFridgeBuiltIn.glb', x: -5.6, z: 2.5, ry: 0, s: 1.9, obj: 'kitchen' },
  { f: 'kenney_kitchenCabinet.glb', x: -4.6, z: 2.5, ry: 0, s: 1.0, obj: 'kitchen' },
  { f: 'kenney_kitchenStove.glb', x: -3.6, z: 2.5, ry: 0, s: 1.0, obj: 'kitchen' },
  { f: 'kenney_hoodModern.glb', x: -3.6, z: 2.5, y: 1.5, ry: 0, s: 0.9, obj: 'kitchen' },
  { f: 'kenney_kitchenSink.glb', x: -2.7, z: 2.5, ry: 0, s: 1.0, obj: 'kitchen' },
  { f: 'kenney_kitchenCoffeeMachine.glb', x: -2.7, z: 2.5, y: 0.9, ry: 0, s: 0.4, obj: 'kitchen' },
  { f: 'proc_wall_calendar.glb', x: -1.8, z: 2.4, y: 1.5, ry: 0, s: 0.4, obj: 'calendar' },

  // ---- FRONT DOOR (south end wall, centre) ----
  { f: 'proc_front_door.glb', x: 0, z: 10.75, ry: Math.PI, s: 2.4, obj: 'door' },
  { f: 'proc_welcome_mat.glb', x: 0, z: 10.2, y: 0.01, ry: 0, s: 0.9, obj: 'door' },
  { f: 'proc_shoe_rack.glb', x: 1.6, z: 10.6, ry: Math.PI, s: 1.1, obj: 'door' },
  { f: 'proc_shoes_pair.glb', x: 1.6, z: 10.6, y: 0.35, ry: Math.PI, s: 0.3, obj: 'door' },
  { f: 'proc_charity_jar.glb', x: 1.6, z: 10.6, y: 0.8, ry: 0, s: 0.2, obj: 'door' },
  { f: 'proc_masjid_bag.glb', x: 2.3, z: 10.2, ry: 0, s: 0.4, obj: 'door' },
  { f: 'proc_coat_hooks.glb', x: -1.5, z: 10.75, y: 1.6, ry: Math.PI, s: 0.5, obj: 'door' },
  { f: 'proc_mirror_arch.glb', x: 2.8, z: 10.75, y: 0.5, ry: Math.PI, s: 1.7, obj: 'mirror' },
  { f: 'kenney_plantSmall2.glb', x: -2.9, z: 11, ry: 0, s: 0.6 },

  // ---- DOORS (procedural) ----
  { kind: 'door', x: -6.35, z: 10.2, ry: Math.PI / 2, w: 1.0, h: 2.2, label: 'Bedroom', obj: 'bedroom' },
  { kind: 'door', x: 6.35, z: 10.2, ry: -Math.PI / 2, w: 1.0, h: 2.2, label: 'Washroom', obj: 'washroom' },
  { kind: 'door', x: -3.6, z: 10.75, ry: Math.PI, w: 1.0, h: 2.2, label: 'Garage', obj: 'garage' },
  { f: 'kenney_plantSmall1.glb', x: -6.1, z: 8.9, ry: 0, s: 0.6 },

  // ---- GYM (south-west) ----
  { f: 'polyhaven_bench_painted_lite.glb', x: -5.6, z: 10.4, ry: Math.PI / 2, s: 1.2, obj: 'gym' },
  { f: 'proc_treadmill.glb', x: -5.1, z: 9.1, ry: 0, s: 1.6, obj: 'gym' },
  { f: 'proc_yoga_mat.glb', x: -4.5, z: 10.2, y: 0.01, ry: Math.PI / 2, s: 1.5, obj: 'gym' },
  { f: 'proc_dumbbell_rack.glb', x: -4.0, z: 10.1, ry: Math.PI / 2, s: 1.0, obj: 'gym' },
  { f: 'proc_kettlebell.glb', x: -3.9, z: 9.0, ry: 0, s: 0.3, obj: 'gym' },

  // ---- SCATTERED DECOR (no obj) ----
  { f: 'polyhaven_art_frame-portrait_lite.glb', x: 6.35, z: 6.0, y: 1.5, ry: -Math.PI / 2, s: 0.8 },
  { f: 'proc_wall_clock_round.glb', x: 6.35, z: 4.5, y: 1.6, ry: -Math.PI / 2, s: 0.3 },
];

APT.objs = {
  tv: { name: 'TV', zone: 'tv', custom: null, d: 2.8, h: 1.0 },
  sofa: {
    name: 'Guest seating', zone: null,
    custom: { name: 'Guest seating', blurb: 'Guest manners and sneeze and yawn cards.', file: 'duas.json', filter: 'Guest seating' },
    d: 2.6, h: 1.0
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
