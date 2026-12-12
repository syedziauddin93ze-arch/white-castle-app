'use strict';
window.APT = window.APT || {};
// Rooms behind the hall doors. Hall-local metres (same frame as apt-layout.js).
// door: where the camera stands in the hall to go in (stand) and where it lands inside (inside).
// yawIn: camera yaw looking into the room. bounds: x0,x1,z0,z1 of the room floor.
APT.rooms = {
  bedroom: {
    name: 'Bedroom', bounds: { x0: -10.0, x1: -6.4, z0: 8.4, z1: 12.0 }, floor: 'hardwood2', wall: 'plaster', wallColor: 0xe9dcc3,
    stand: { x: -4.9, z: 10.2 }, inside: { x: -7.1, z: 10.2 }, yawIn: Math.PI / 2,
    props: [
      { f: 'ph/old_bed_frame/old_bed_frame.gltf', x: -8.9, z: 9.8, ry: Math.PI / 2, s: 2.2, obj: 'bed' },
      { f: 'ph/painted_wooden_nightstand/painted_wooden_nightstand.gltf', x: -9.6, z: 11.2, ry: Math.PI / 2, s: 0.6, obj: 'bed' },
      { f: 'ph/desk_lamp_arm_01/desk_lamp_arm_01.gltf', x: -9.6, z: 11.2, y: 0.55, ry: Math.PI / 2, s: 0.4, obj: 'bed' },
      { f: 'ph/painted_wooden_cabinet_02/painted_wooden_cabinet_02.gltf', x: -8.0, z: 8.65, ry: 0, s: 1.9, obj: 'wardrobe' },
      { f: 'ph/ornate_mirror_01/ornate_mirror_01.gltf', x: -8.6, z: 11.95, y: 0.3, ry: Math.PI, s: 1.6, obj: 'mirror' },
      { f: 'polyhaven_plant_floor-02_lite.glb', x: -7.0, z: 11.6, ry: 0, s: 1.2 }
    ],
    objs: {
      bed: { name: 'Bed', blurb: 'Sleeping and waking duas, and the bedtime routine.', file: 'duas.json', filter: 'bedroom', objs: ['bed', 'bed routine', 'bedside prompt'], d: 3.0 },
      wardrobe: { name: 'Wardrobe', blurb: 'Dressing duas.', file: 'duas.json', filter: 'bedroom', objs: ['wardrobe'], d: 2.6 },
      mirror: { name: 'Mirror', blurb: 'The dua when you look in the mirror.', file: 'duas.json', filter: 'bedroom', objs: ['mirror'], d: 2.2 }
    }
  }
};

APT.rooms.washroom = {
  name: 'Washroom', bounds: { x0: 6.4, x1: 10.0, z0: 8.4, z1: 12.0 }, floor: 'tile', wall: 'tile', wallColor: 0xe6efec,
  stand: { x: 4.9, z: 10.2 }, inside: { x: 7.1, z: 10.2 }, yawIn: -Math.PI / 2,
  props: [
    { kind: 'basin', x: 8.6, z: 8.8, ry: 0, s: 1.0, obj: 'sink' },
    { f: 'ph/ornate_mirror_01/ornate_mirror_01.gltf', x: 8.6, z: 8.45, y: 1.25, ry: 0, s: 0.9, obj: 'sink' },
    { f: 'ph/wooden_bucket_01/wooden_bucket_01.gltf', x: 9.4, z: 9.0, ry: 0, s: 0.35, obj: 'sink' },
    { f: 'ph/worn_metal_rack/worn_metal_rack.gltf', x: 9.8, z: 10.9, ry: -Math.PI / 2, s: 1.6, obj: 'laundry' },
    { f: 'polyhaven_plant_floor-02_lite.glb', x: 7.0, z: 11.6, ry: 0, s: 1.1 }
  ],
  objs: {
    sink: { name: 'Wudu sink', blurb: 'Wudu duas and sunnahs.', file: 'duas.json', filter: 'washroom', objs: ['wudu sink', 'miswak at the sink', 'wash basin stand', 'bucket and mug', 'washroom door sign'], d: 2.4 },
    laundry: { name: 'Laundry and cleaning', blurb: 'Cleaning and laundry.', file: 'duas.json', filter: 'washroom', objs: ['laundry and cleaning corner', 'hair and nail kit'], d: 2.6 }
  }
};

// Sealed shell: floor, ceiling and four walls facing inward. Returns a Group (caller disposes).
APT.buildRoomShell = function (THREE, def, H) {
  var b = def.bounds, w = b.x1 - b.x0, d = b.z1 - b.z0, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2, g = new THREE.Group(), L = new THREE.TextureLoader();
  function tx(url, rx, ry, col) { var t = L.load(url); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 4; if (col && THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding; return t; }
  var fl = def.floor === 'tile' ? 'tex/tile/Tiles009_Color.jpg' : 'tex/hardwood2_diffuse.jpg';
  var floorM = new THREE.MeshStandardMaterial({ map: tx(fl, w / 0.8, d / 0.8, true), roughness: 0.7, metalness: 0 });
  var wallM = new THREE.MeshStandardMaterial({ color: def.wallColor, map: def.wall === 'plaster' ? null : def.wall === 'tile' ? tx('tex/tile/Tiles009_Color.jpg', w / 0.6, 1.4 / 0.6 * 2, true) : tx('tex/wallPlaster/Concrete032_Color.jpg', w / 1.5, 2, true), roughness: 0.9, metalness: 0, side: THREE.FrontSide });
  var ceilM = new THREE.MeshStandardMaterial({ color: 0xf4ece0, roughness: 1, metalness: 0 });
  function pl(pw, ph, m, x, y, z, rx, ry) { var o = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph), m); o.position.set(x, y, z); o.rotation.set(rx, ry, 0); g.add(o); }
  pl(w, d, floorM, cx, 0.003, cz, -Math.PI / 2, 0);
  pl(w, d, ceilM, cx, H, cz, Math.PI / 2, 0);
  pl(w, H, wallM, cx, H / 2, b.z0, 0, 0);               // north wall, faces +z
  pl(w, H, wallM, cx, H / 2, b.z1, 0, Math.PI);         // south wall, faces -z
  pl(d, H, wallM, b.x0, H / 2, cz, 0, Math.PI / 2);     // west wall, faces +x
  pl(d, H, wallM, b.x1, H / 2, cz, 0, -Math.PI / 2);    // east wall, faces -x
  g.userData.shell = true; return g;
};
