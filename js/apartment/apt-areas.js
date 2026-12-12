'use strict';
window.APT = window.APT || {};

// Per-area looks for the hall. Hall-local metres: x -6.4..6.4 (west to east),
// z 2.33 (north wall) .. 11.8 (south wall), y up, ceiling 3.4.
// Builds geometry and materials only: no lights, no renderer calls.
APT.buildAreas = function (THREE, M) {
  M = M || {};

  var TILE = 0.6;                       // metres per texture tile
  var PO = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 };
  var loader = new THREE.TextureLoader();
  var group = new THREE.Group();
  group.name = 'APT_areas';

  // Shared materials from the caller: fall back to plain colours when absent.
  // Flag them so disposeGroup never frees them.
  var woodMat = M.wood || null;
  var limeMat = M.lime || null;
  if (woodMat) { woodMat.userData = woodMat.userData || {}; woodMat.userData.shared = true; }
  if (limeMat) { limeMat.userData = limeMat.userData || {}; limeMat.userData.shared = true; }

  function std(params) {
    return new THREE.MeshStandardMaterial(Object.assign({}, PO, params));
  }

  function tex(url, isColor, rx, ry) {
    var t = loader.load(url);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    if (isColor && THREE.sRGBEncoding !== undefined) t.encoding = THREE.sRGBEncoding;
    t.repeat.set(rx || 1, ry || 1);
    return t;
  }

  function add(mesh) {
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    group.add(mesh);
    return mesh;
  }

  // Horizontal floor patch, lying flat just above the existing floor.
  function floorPatch(x0, x1, z0, z1, makeMat) {
    var w = x1 - x0;
    var d = z1 - z0;
    var mat = makeMat(w / TILE, d / TILE);
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set((x0 + x1) / 2, 0.012, (z0 + z1) / 2);
    return add(mesh);
  }

  // Vertical wall skin / dado panel. rotY turns the plane's +Z normal into the room.
  function panel(w, h, mat, x, y, z, rotY) {
    var mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    return add(mesh);
  }

  function trim(w, h, d, x, y, z, mat) {
    var mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    return add(mesh);
  }

  // Material factories (repeat is passed in so one tile is about 0.6 m).
  function tileMat(color, rx, ry) {
    return std({
      color: color,
      map: tex('tex/tile/Tiles009_Color.jpg', true, rx, ry),
      normalMap: tex('tex/tile/Tiles009_NormalGL.jpg', false, rx, ry),
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: tex('tex/tile/Tiles009_Roughness.jpg', false, rx, ry)
    });
  }

  function hardwoodMat(rx, ry, col) {
    return std({
      color: col === undefined ? 0xffffff : col,
      map: tex('tex/hardwood2_diffuse.jpg', true, rx, ry),
      bumpMap: tex('tex/hardwood2_bump.jpg', false, rx, ry),
      bumpScale: 0.5,
      roughnessMap: tex('tex/hardwood2_roughness.jpg', false, rx, ry),
      roughness: 1
    });
  }

  function concreteMat(color, rx, ry) {
    return std({
      color: color,
      map: tex('tex/wallPlaster/Concrete032_Color.jpg', true, rx, ry),
      normalMap: tex('tex/wallPlaster/Concrete032_NormalGL.jpg', false, rx, ry),
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: tex('tex/wallPlaster/Concrete032_Roughness.jpg', false, rx, ry),
      roughness: 0.9
    });
  }

  function plainMat(color, roughness) {
    return std({ color: color, roughness: roughness === undefined ? 0.9 : roughness });
  }

  // ---------- FLOOR PATCHES ----------

  // Living: warm hardwood.
  floorPatch(-6.35, -1.6, 3.4, 8.9, function (rx, ry) { return hardwoodMat(rx, ry, 0x4a3223); });

  // Dining: terracotta-tinted tile.
  floorPatch(2.3, 6.35, 5.6, 9.2, function (rx, ry) { return hardwoodMat(rx, ry, 0x4a3223); });

  // Prayer corner: soft green tile.
  floorPatch(3.2, 6.35, 2.4, 5.2, function (rx, ry) { return tileMat(0xE6DCC6, rx, ry); });

  // Gym: raw concrete.
  floorPatch(-6.35, -3.2, 8.9, 10.8, function (rx, ry) { return concreteMat(0xBDB8AE, rx, ry); });

  // Entrance: neutral cream tile.
  floorPatch(-1.9, 1.9, 9.8, 10.8, function (rx, ry) { return tileMat(0xEEE3CF, rx, ry); });

  // ---------- WALL SKINS AND DADOS ----------

  // Living west wall: warm cream plaster with a thin zellige band at the base.
  panel(5.5, 3.4, plainMat(0xEFE4CE, 0.95), -6.38, 1.7, 6.15, Math.PI / 2);
  panel(5.5, 0.26, tileMat(0xB85C38, 5.5 / TILE, 0.26 / TILE), -6.37, 0.13, 6.15, Math.PI / 2);
  trim(0.03, 0.025, 5.5, -6.36, 0.27, 6.15, plainMat(0x2f7a78, 0.4));

  // Dining east wall: cream plaster with the same band.
  panel(3.6, 3.4, plainMat(0xEFE4CE, 0.95), 6.38, 1.7, 7.4, -Math.PI / 2);
  panel(3.6, 0.26, tileMat(0xB85C38, 3.6 / TILE, 0.26 / TILE), 6.37, 0.13, 7.4, -Math.PI / 2);
  trim(0.03, 0.025, 3.6, 6.36, 0.27, 7.4, plainMat(0x2f7a78, 0.4));

  // Prayer corner: north wall (z=2.35, faces south), x 3.2..6.35.
  panel(3.15, 3.4, plainMat(0xEFE4CE, 0.95), 4.775, 1.7, 2.35, 0);
  // Prayer corner: east wall (x=6.38, faces west), z 2.4..5.2.
  panel(2.8, 3.4, plainMat(0xEFE4CE, 0.95), 6.38, 1.7, 3.8, -Math.PI / 2);

  // Thin gold trim line at y 2.2 along both prayer corner walls.
  var goldMat = new THREE.MeshStandardMaterial(Object.assign({}, PO, {
    color: 0xC19A4A, metalness: 0.55, roughness: 0.35
  }));
  trim(3.15, 0.03, 0.03, 4.775, 2.2, 2.365, goldMat);
  trim(0.03, 0.03, 2.8, 6.36, 2.2, 3.8, goldMat);

  // Gym west wall (x=-6.38, faces east), z 8.9..10.8.
  panel(2.85, 3.4, plainMat(0xEFE4CE, 0.95), -6.38, 1.7, 10.325, Math.PI / 2);
  // Gym south wall (z=10.8, faces north), x -6.35..-3.2.
  panel(3.15, 3.4, plainMat(0xEFE4CE, 0.95), -4.775, 1.7, 10.8, Math.PI);

  // Entrance south wall (z=10.8, faces north), x -1.9..1.9.
  panel(3.8, 3.4, plainMat(0xEFE3CC), 0, 1.7, 10.8, Math.PI);

  return group;
};

// Disposes everything the group owns. Shared caller materials (M.wood, M.lime)
// are skipped via userData.shared.
APT.disposeGroup = function (g) {
  g.traverse(function (o) {
    if (o.geometry) o.geometry.dispose();
    [].concat(o.material || []).forEach(function (m) {
      if (!m || (m.userData && m.userData.shared)) return;
      ['map', 'normalMap', 'roughnessMap', 'bumpMap'].forEach(function (k) {
        if (m[k]) m[k].dispose();
      });
      m.dispose();
    });
  });
};
