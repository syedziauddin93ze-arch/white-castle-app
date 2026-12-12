/* Apartment furnishing loader. APT.furnish(zone, scene, centre, onModel) loads the zone's GLB props (APT.furn[zone.id], files in
   apt-models/) into a THREE.Group added to the scene. Called when a zone is tapped; each file is parsed once per open. */
'use strict';
window.APT = window.APT || {};
(function () {
  var A = window.APT, loaderP = null;
  function script(src) { return new Promise(function (ok) { var s = document.createElement('script'); s.src = src; s.onload = function () { ok(true); }; s.onerror = function () { ok(false); }; document.head.appendChild(s); }); }
  function loader() {
    if (loaderP) return loaderP;
    loaderP = (THREE.GLTFLoader ? Promise.resolve(true) : script('tex/vendor/GLTFLoader.js')).then(function () {
      if (!THREE.GLTFLoader) return null;
      return (window.MeshoptDecoder ? Promise.resolve(true) : script('tex/vendor/meshopt_decoder.js')).then(function () {
        var L = new THREE.GLTFLoader(); if (window.MeshoptDecoder && L.setMeshoptDecoder) L.setMeshoptDecoder(window.MeshoptDecoder); return L;
      });
    });
    return loaderP;
  }
  function place(gltf, it, grp) {
    var o = gltf.scene, box = new THREE.Box3().setFromObject(o), sz = box.getSize(new THREE.Vector3()), mx = Math.max(sz.x, sz.y, sz.z) || 1, k = it.s / mx;
    o.traverse(function (n) { [].concat(n.material || []).forEach(function (m) { if (m.metalness > 0.2) m.metalness = 0.2; if (m.roughness < 0.5) m.roughness = 0.6; }); }); // no env map: metal reads black
    var wrap = new THREE.Group(); o.scale.setScalar(k); o.position.set(-(box.min.x + sz.x / 2) * k, -box.min.y * k, -(box.min.z + sz.z / 2) * k);
    wrap.add(o); wrap.position.set(it.x, it.y || 0, it.z); wrap.rotation.y = it.ry || 0; grp.add(wrap);
  }
  // returns the group; calls onModel after each prop lands (so the hub can redraw)
  A.furnish = function (zone, scene, c, onModel) {
    var list = (A.furn || {})[zone.id] || [], grp = new THREE.Group(); grp.position.set(c.x, 0, c.z); scene.add(grp);
    var cache = {};
    loader().then(function (L) {
      if (!L) return;
      list.forEach(function (it) {
        (cache[it.f] = cache[it.f] || new Promise(function (ok, bad) { L.load('apt-models/' + it.f, ok, undefined, bad); }))
          .then(function (g) { if (!grp.parent) return; place({ scene: g.scene.clone(true) }, it, grp); if (onModel) onModel(); }).catch(function () { });
      });
    });
    return grp;
  };
})();
