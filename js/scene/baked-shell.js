/* Baked room shell: the walls, floor, ceiling and stone surrounds modelled in Blender at the app's exact positions,
   with the lighting baked into small lightmaps (tex/shell/). The procedural shell stays as the fallback and is hidden once the model arrives.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

var BAKED = { on: false, grp: null, tried: false, k: 3.0 };
// map getter: follow the live photo textures (M.wall etc. swap their .map when the real sets arrive)
function bakedMat(src, lm, dbl) {
  var m = new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: dbl ? THREE.DoubleSide : THREE.FrontSide });
  Object.defineProperty(m, 'map', { get: function () { return M[src] ? M[src].map : null; }, set: function () { }, configurable: true });
  m.lightMap = lm; m.lightMapIntensity = BAKED.k;
  return m;
}
function loadBakedShell(proc) {
  if (BAKED.tried || !window.WCModels || /[?&]nobake\b/.test(location.search)) return;
  BAKED.tried = true;
  WCModels.init().then(function (ok) {
    if (!ok || !THREE.GLTFLoader) return;
    var names = ['floor', 'ceil', 'stones', 'wall_back', 'wall_front', 'wall_left', 'wall_right'], lms = {}, left = names.length, failed = false;
    names.forEach(function (n) {
      new THREE.TextureLoader().load('tex/shell/' + n + '.jpg', function (t) {
        t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 1; lms[n] = t; if (--left === 0) go();
      }, undefined, function () { failed = true; if (--left === 0) go(); });
    });
    function go() {
      if (failed) return;
      new THREE.GLTFLoader().load('tex/shell/shell.glb', function (g) {
        var grp = new THREE.Group(); grp.name = 'bakedShell';
        g.scene.traverse(function (o) {
          if (!o.isMesh) return;
          var n = o.name.replace(/\.\d+$/, '');
          if (!lms[n]) { o.visible = false; return; }              // beams stay the live ones
          var src = n === 'floor' ? 'floor' : n === 'stones' ? 'dressed' : n === 'ceil' ? 'ceil' : 'wall';
          o.material = bakedMat(src, lms[n], n === 'stones');
          o.frustumCulled = false; o.renderOrder = 0;
        });
        grp.add(g.scene); roomG.add(grp);
        (proc || []).forEach(function (p) { p.visible = false; });
        BAKED.on = true; BAKED.grp = grp; if (typeof dirty !== 'undefined') dirty = true;
      }, undefined, function () { });
    }
  });
}
