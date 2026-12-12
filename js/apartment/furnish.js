/* GLB loader helper for the apartment. APT.glb(file) -> Promise of a parsed glTF (cached until APT.glbReset()).
   Files live in apt-models/. Uses the vendored GLTFLoader and, for compressed files, the MIT meshopt decoder (loaded on demand). */
'use strict';
window.APT = window.APT || {};
(function () {
  var A = window.APT, loaderP = null, cache = {};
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
  A.glb = function (file) {
    return cache[file] || (cache[file] = loader().then(function (L) {
      if (!L) throw new Error('no loader');
      return new Promise(function (ok, bad) { L.load('apt-models/' + file, ok, undefined, bad); });
    }));
  };
  A.glbReset = function () { cache = {}; };
})();
