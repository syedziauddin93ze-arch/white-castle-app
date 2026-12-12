/* ================= WCModels: shared Poly Haven glTF library (pantry, fridge and Cook board scenes) =================
   manifest: tex/models/manifest.json  { library:{ key:{dir,file,height,ry?,y?,env?} }, plants:[], bottles:[], decor:[] }
   getModel(key[,opts]) -> Promise<Object3D|null>: cached, normalised (base on y=0, centred on x/z, `height` metres), clone shares geometry+materials
   getNodes(key)        -> Promise<Object3D[]>: the individual child nodes (bottle variants, tea cups, books), each normalised the same way
   cluster(key, list)   -> Promise<Group|null>: InstancedMesh copies, list = [{x,y,z,ry,rx,rz,s}] (one draw call per sub-mesh)
   A missing model resolves null: callers keep their procedural stand-in. */
(function () {
  var P = window.THREE; if (!P) return;
  var W = window.WCModels = { base: 'tex/models/', man: null, lib: {}, recs: {}, wait: {}, q: [], run: 0, MAXRUN: window.WCMOBILE ? 2 : 3, loaded: 0, failed: 0, bytes: 0, tick: [], lods: [] };
  var mp = null;
  function xhr(url, ok, bad) { try { var r = new XMLHttpRequest(); r.open('GET', url); r.onload = function () { if ((r.status === 200 || (r.status === 0 && r.responseText)) ) { try { ok(JSON.parse(r.responseText)); } catch (e) { bad(); } } else bad(); }; r.onerror = bad; r.send(); } catch (e) { bad(); } }
  function loadScript(src, ok, bad) { var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = bad; document.head.appendChild(sc); }
  W.scriptBase = 'tex/vendor/';
  W.init = function () {
    if (mp) return mp;
    mp = new Promise(function (res) {
      xhr(W.base + 'manifest.json', function (j) {
        W.man = j; W.lib = j.library || {};
        if (!Object.keys(W.lib).length) { res(false); return; }
        if (P.GLTFLoader) res(true); else loadScript(W.scriptBase + 'GLTFLoader.js', function () { res(!!P.GLTFLoader); }, function () { res(false); });
      }, function () { res(false); });
    });
    return mp;
  };
  W.has = function (key) { return !!W.recs[key] && W.recs[key] !== 'fail'; };
  W.kicks = []; W.kick = function () { for (var i = 0; i < W.kicks.length; i++) W.kicks[i](); };
  // ---- material conversion: everything becomes a MeshStandardMaterial that keeps the PBR maps. Poly Haven "arm" = AO(R)/rough(G)/metal(B): one texture, three slots
  function cvtMat(m, key, ent) {
    var n = m;
    if (!m.isMeshStandardMaterial) {
      n = new P.MeshStandardMaterial({ color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, normalMap: m.normalMap || null, alphaMap: m.alphaMap || null, transparent: !!m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest || 0, roughness: .8, metalness: 0 });
    }
    var rm = n.roughnessMap || n.metalnessMap;
    if (rm) {
      var arm = /_arm_/.test((rm.image && rm.image.src) || '') || !!n.aoMap;
      n.roughnessMap = rm; n.metalnessMap = n.metalnessMap || rm;
      if (arm) { n.aoMap = rm; n.aoMapIntensity = 1; }
    }
    if (n.map) { n.map.encoding = P.sRGBEncoding; n.map.anisotropy = window.WCQ >= 2 ? 4 : window.WCQ == 1 ? 2 : 1; }
    if (n.normalMap) n.normalMap.anisotropy = window.WCMOBILE ? 1 : 4;
    n.side = P.DoubleSide;
    if (n.alphaTest > 0 || (n.map && /leaves|seal|ftero|label/.test(n.name || ''))) { n.alphaTest = Math.max(n.alphaTest || 0, .5); n.transparent = false; }
    var nm = (n.name || ''), metal = n.metalnessMap && n.metalness > .5;
    // KHR_materials_transmission is not in r128: fake the glass bottle and the wine with plain transparency
    if (/glass_/.test(nm)) { n.transparent = true; n.opacity = .62; n.depthWrite = false; n.roughness = Math.min(n.roughness, .15); n.envMapIntensity = 1.3; n.side = P.DoubleSide; n.userData.env = 'glass'; }
    else if (/wine_red/.test(nm)) { n.transparent = true; n.opacity = .9; n.depthWrite = false; }
    n.userData.env = n.userData.env || (metal ? 'modelMetal' : 'model');
    n.envMapIntensity = metal ? 1.0 : .8;
    n.userData.shared = true; n.needsUpdate = true;
    return n;
  }
  function prep(root, key, ent) {
    root.traverse(function (o) {
      if (!o.isMesh) return; o.castShadow = !window.WCMOBILE && !/pebbles/.test(o.name); o.receiveShadow = !window.WCMOBILE;
      if (o.geometry && o.geometry.attributes.uv && !o.geometry.attributes.uv2) o.geometry.setAttribute('uv2', o.geometry.attributes.uv);
      if (Array.isArray(o.material)) o.material = o.material.map(function (m) { return cvtMat(m, key, ent); }); else o.material = cvtMat(o.material, key, ent);
    });
  }
  function wrapNorm(root, k, ry) {
    var w = new P.Group(); root.scale.multiplyScalar(k); w.add(root); if (ry) w.rotation.y = ry;
    root.updateMatrixWorld(true);
    var bb = new P.Box3().setFromObject(root), c = bb.getCenter(new P.Vector3());
    root.position.x -= c.x; root.position.z -= c.z; root.position.y -= bb.min.y;
    var o = new P.Group(); o.add(w); o.updateMatrixWorld(true); return o;
  }
  function pump() {
    while (W.run < W.MAXRUN && W.q.length) {
      W.q.sort(function (a, b) { return a.pr - b.pr; });
      var j = W.q.shift(); W.run++;
      (function (j) { j.go(function () { W.run--; pump(); }); })(j);
    }
  }
  function fetchRec(key, pr) {
    if (W.recs[key]) return Promise.resolve(W.recs[key]);
    if (W.wait[key]) { W.wait[key].job.pr = Math.min(W.wait[key].job.pr, pr); return W.wait[key].p; }
    var job = { pr: pr, go: null };
    var p = W.init().then(function (ok) {
      var ent = W.lib[key]; if (!ok || !ent) { W.recs[key] = 'fail'; return 'fail'; }
      return new Promise(function (res) {
        job.go = function (done) {
          new P.GLTFLoader().load(W.base + ent.dir + '/' + ent.file, function (g) {
            try {
              var root = g.scene; prep(root, key, ent); if (ent.rx) root.rotation.x = ent.rx; root.updateMatrixWorld(true);
              var bb0 = new P.Box3().setFromObject(root), sz = bb0.getSize(new P.Vector3());
              var k = (ent.height || sz.y) / Math.max(sz.y, 1e-6);
              // nodes first (they need the untouched hierarchy), then the whole thing
              var nodes = []; var kids = root.children.slice();
              if (kids.length === 1 && kids[0].children.length > 1 && !kids[0].isMesh) kids = kids[0].children.slice();
              kids.forEach(function (c) { var cl = c.clone(true); cl.position.set(0, 0, 0); cl.rotation.set(0, 0, 0); cl.quaternion.identity(); cl.updateMatrix(); nodes.push(wrapNorm(cl, k, ent.ry || 0)); nodes[nodes.length - 1].userData.name = c.name; });
              var whole = wrapNorm(root, k, ent.ry || 0); if (ent.y) whole.position.y += ent.y;
              var tris = 0; root.traverse(function (o) { if (o.isMesh) tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; });
              W.recs[key] = { whole: whole, nodes: nodes, k: k, size: sz.clone().multiplyScalar(k), tris: tris, ent: ent };
              W.loaded++; res(W.recs[key]);
            } catch (e) { console.warn('model prep failed', key, e); W.recs[key] = 'fail'; W.failed++; res('fail'); }
            done(); W.kick();
          }, undefined, function () { W.recs[key] = 'fail'; W.failed++; res('fail'); done(); });
        };
        W.q.push(job); pump();
      });
    });
    W.wait[key] = { p: p, job: job };
    return p;
  }
  // the pop-in: grows from 0.88 to full size (shared materials cannot fade per instance)
  W.pop = function (o, ms) {
    var s = o.scale.clone(), t0 = performance.now(); ms = ms || 320; o.scale.copy(s).multiplyScalar(.88);
    (function f() { var k = Math.min(1, (performance.now() - t0) / ms), e = 1 - Math.pow(1 - k, 3); o.scale.copy(s).multiplyScalar(.88 + .12 * e); W.kick(); if (k < 1) requestAnimationFrame(f); })();
  };
  W.getModel = function (key, opts) {
    opts = opts || {};
    return fetchRec(key, opts.pr == null ? 5 : opts.pr).then(function (r) {
      if (r === 'fail') return null;
      var o = r.whole.clone(true); o.userData.modelKey = key; o.userData.size = r.size;
      if (opts.scale) o.scale.multiplyScalar(opts.scale);
      return o;
    });
  };
  W.getNodes = function (key, opts) {
    return fetchRec(key, (opts && opts.pr) == null ? 5 : opts.pr).then(function (r) { return r === 'fail' ? [] : r.nodes.map(function (n) { var c = n.clone(true); c.userData.modelKey = key; c.userData.name = n.userData.name; return c; }); });
  };
  W.node = function (key, i, opts) { return W.getNodes(key, opts).then(function (a) { return a.length ? a[i % a.length] : null; }); };
  W.size = function (key) { var r = W.recs[key]; return r && r !== 'fail' ? r.size : null; };
  // InstancedMesh copies of a (possibly multi-part) model; list items {x,y,z,ry,rx,rz,s}
  W.cluster = function (key, list, opts) {
    opts = opts || {};
    return fetchRec(key, opts.pr == null ? 4 : opts.pr).then(function (r) {
      if (r === 'fail' || !list.length) return null;
      var g = new P.Group(), whole = r.whole, parts = [];
      whole.updateMatrixWorld(true);
      whole.traverse(function (o) { if (o.isMesh) parts.push(o); });
      var m = new P.Matrix4(), e = new P.Euler(), q = new P.Quaternion(), v = new P.Vector3(), s3 = new P.Vector3();
      parts.forEach(function (pm) {
        var im = new P.InstancedMesh(pm.geometry, pm.material, list.length), rel = opts.center ? new P.Matrix4().makeTranslation(0, -r.size.y / 2, 0).multiply(pm.matrixWorld) : pm.matrixWorld; im.userData.cap = list.length;
        list.forEach(function (it, i) {
          e.set(it.rx || 0, it.ry || 0, it.rz || 0); q.setFromEuler(e); var s = it.s || 1; v.set(it.x || 0, it.y || 0, it.z || 0); s3.set(s * (it.sx || 1), s * (it.sy || 1), s * (it.sz || 1));
          m.compose(v, q, s3); m.multiply(rel); im.setMatrixAt(i, m);
        });
        im.instanceMatrix.needsUpdate = true; im.castShadow = opts.shadow !== false; im.receiveShadow = true; im.frustumCulled = false; g.add(im);
      });
      g.userData.modelKey = key; g.userData.size = r.size; return g;
    });
  };
  // distance LOD: small props switch off beyond `far` metres from the camera
  W.addLod = function (o, far) { W.lods.push({ o: o, far: far }); };
  W.update = function (cam) {
    if (!W.lods.length) return; var p = cam.position, v = new P.Vector3();
    W.lods.forEach(function (l) { l.o.getWorldPosition(v); l.o.visible = v.distanceTo(p) < l.far; });
  };
})();
