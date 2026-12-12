(function () {
  'use strict';
  var E = window.CookEngine, T = window.THREE;
  if (!E || !T) return;
  var clamp = E.clamp, hash = E.hash, seeded = E.seeded, esc = E.esc;
  var TXDIR = 'tex/';
  var D2R = Math.PI / 180, PI2 = Math.PI * 2;
  var BT = 2.2;                       // board thickness (cm)
  var MAXAN = 8;

  // ---------- canvas helpers ----------
  function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function ctex(c, rep, srgb) { var t = new T.CanvasTexture(c); if (srgb !== false) t.encoding = T.sRGBEncoding; t.anisotropy = 4; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
  function hex(c) { return '#' + ('000000' + c.toString(16)).slice(-6); }
  function css(col) { return typeof col === 'number' ? hex(col) : col; }
  function shade(col, k) { var c = new T.Color(css(col)); c.multiplyScalar(k); return c; }
  var TC = {};
  function cached(key, fn) { return TC[key] || (TC[key] = fn()); }
  function speckTex(base, n, amp, size) {
    return cached('sp' + base + n + amp + size, function () {
      var c = cv(128, 128), g = c.getContext('2d'), r = seeded(hash(base)), b = new T.Color(base), i;
      g.fillStyle = '#' + b.getHexString(); g.fillRect(0, 0, 128, 128);
      for (i = 0; i < n; i++) { var k = (r() - .5) * 2 * amp, x = r() * 128, y = r() * 128; g.fillStyle = k > 0 ? 'rgba(255,245,220,' + (k * .9) + ')' : 'rgba(30,15,5,' + (-k * .9) + ')'; g.beginPath(); g.arc(x, y, size * (.5 + r()), 0, PI2); g.fill(); }
      return ctex(c, null, true);
    });
  }
  function leafTex(base, rib) {
    return cached('lf' + base + rib, function () {
      var c = cv(128, 256), g = c.getContext('2d'), r = seeded(hash(base)), b = new T.Color(base), i, gr = g.createLinearGradient(0, 0, 128, 0);
      gr.addColorStop(0, '#' + shade(base, .82).getHexString()); gr.addColorStop(.5, '#' + shade(base, 1.12).getHexString()); gr.addColorStop(1, '#' + shade(base, .82).getHexString());
      g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      for (i = 0; i < 500; i++) { g.fillStyle = 'rgba(' + (r() > .5 ? '255,255,200' : '10,40,10') + ',' + (r() * .08) + ')'; g.fillRect(r() * 128, r() * 256, 2 + r() * 3, 2 + r() * 4); }
      g.strokeStyle = rib || 'rgba(230,245,190,.75)'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(64, 0); g.lineTo(64, 256); g.stroke();
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(220,240,170,.5)';
      for (i = 1; i < 9; i++) { var y = i * 26; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(40, y - 14, 8, y - 34); g.moveTo(64, y); g.quadraticCurveTo(88, y - 14, 120, y - 34); g.stroke(); }
      return ctex(c, null, true);
    });
  }
  function sliceTex(kind) {
    return cached('sl' + kind, function () {
      var c = cv(256, 256), g = c.getContext('2d'), r = seeded(7), i, a;
      if (kind === 'tomato') {
        g.fillStyle = '#C5301F'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#E4553B'; g.beginPath(); g.arc(128, 128, 112, 0, PI2); g.fill();
        for (i = 0; i < 4; i++) { a = i * Math.PI / 2 + .6; g.fillStyle = '#EE7A55'; g.beginPath(); g.ellipse(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 52, 40, 26, a, 0, PI2); g.fill();
          for (var k = 0; k < 6; k++) { g.fillStyle = '#F3D9A0'; g.beginPath(); g.ellipse(128 + Math.cos(a) * (36 + k * 7) + (r() - .5) * 8, 128 + Math.sin(a) * (36 + k * 7) + (r() - .5) * 8, 5, 3, a + r(), 0, PI2); g.fill(); } }
        g.fillStyle = '#F4B59A'; g.beginPath(); g.arc(128, 128, 16, 0, PI2); g.fill();
        g.strokeStyle = '#F2A58C'; g.lineWidth = 3; for (i = 0; i < 4; i++) { a = i * Math.PI / 2 + Math.PI / 4 + .6; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); g.stroke(); }
      } else {
        g.fillStyle = '#E6D043'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#F8F3D2'; g.beginPath(); g.arc(128, 128, 118, 0, PI2); g.fill(); g.fillStyle = '#F2DA55'; g.beginPath(); g.arc(128, 128, 106, 0, PI2); g.fill();
        for (i = 0; i < 9; i++) { a = i * PI2 / 9; g.fillStyle = '#F7E57C'; g.beginPath(); g.moveTo(128 + Math.cos(a) * 10, 128 + Math.sin(a) * 10); g.arc(128, 128, 98, a + .05, a + PI2 / 9 - .05); g.closePath(); g.fill(); }
        g.fillStyle = '#FBF4C9'; g.beginPath(); g.arc(128, 128, 8, 0, PI2); g.fill();
      }
      return ctex(c, null, true);
    });
  }
  function onionTex(base, stripe) {
    return cached('on' + base, function () {
      var c = cv(256, 128), g = c.getContext('2d'), r = seeded(11), i;
      g.fillStyle = base; g.fillRect(0, 0, 256, 128);
      for (i = 0; i < 60; i++) { g.strokeStyle = 'rgba(' + stripe + ',' + (.08 + r() * .22) + ')'; g.lineWidth = 1 + r() * 3; g.beginPath(); g.moveTo(r() * 256, 0); g.lineTo(r() * 256, 128); g.stroke(); }
      for (i = 0; i < 80; i++) { g.fillStyle = 'rgba(255,240,210,' + r() * .07 + ')'; g.fillRect(r() * 256, r() * 128, 2, 12 + r() * 30); }
      var t = ctex(c, null, true); t.wrapS = T.RepeatWrapping; return t;
    });
  }
  function weaveTex(base) {
    return cached('wv' + base, function () {
      var c = cv(256, 256), g = c.getContext('2d'), r = seeded(5), i, b = new T.Color(base);
      g.fillStyle = '#' + b.getHexString(); g.fillRect(0, 0, 256, 256);
      for (i = 0; i < 256; i += 2) { g.fillStyle = 'rgba(' + (r() > .5 ? '255,250,235,' : '60,50,35,') + (.05 + r() * .13) + ')'; g.fillRect(i, 0, 1 + (r() > .7 ? 1 : 0), 256); g.fillStyle = 'rgba(' + (r() > .5 ? '255,250,235,' : '60,50,35,') + (.05 + r() * .13) + ')'; g.fillRect(0, i, 256, 1 + (r() > .7 ? 1 : 0)); }
      for (i = 0; i < 40; i++) { g.fillStyle = 'rgba(70,55,35,' + r() * .1 + ')'; g.fillRect(r() * 256, r() * 256, 18 + r() * 40, 1); }
      return ctex(c, [10, 10], true);
    });
  }
  function foldTex() {
    return cached('fold', function () {
      var c = cv(512, 512), g = c.getContext('2d'), r = seeded(21), i;
      g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
      for (i = 0; i < 26; i++) {
        var x = r() * 512, y = r() * 512, a = r() * Math.PI, L = 120 + r() * 300, gr = g.createLinearGradient(x, y, x + Math.cos(a + 1.57) * 26, y + Math.sin(a + 1.57) * 26);
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,' + (.14 + r() * .12) + ')'); gr.addColorStop(.52, 'rgba(0,0,0,' + (.14 + r() * .12) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.save(); g.translate(x, y); g.rotate(a); g.translate(-x, -y); g.fillStyle = gr; g.fillRect(x - L / 2, y - 13, L, 26); g.restore();
      }
      var t = ctex(c, [2, 2], false); return t;
    });
  }
  function oliveTex() {
    return cached('olive', function () {
      var W = 1024, H = 512, c = cv(W, H), g = c.getContext('2d'), r = seeded(33), i, x;
      var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#C7904F'); gr.addColorStop(.5, '#D9A765'); gr.addColorStop(1, '#BC8444');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (i = 0; i < 90; i++) {
        var y0 = r() * H, amp = 10 + r() * 60, f = .002 + r() * .006, ph = r() * 6.3, lw = .8 + r() * 4.5, dark = r() > .45;
        var al = dark ? .25 + r() * .5 : .15 + r() * .25, rgb = dark ? (70 + r() * 40 | 0) + ',' + (34 + r() * 20 | 0) + ',12' : '250,215,150';
        for (var pass = 0; pass < 2; pass++) { g.strokeStyle = 'rgba(' + rgb + ',' + (pass ? al : al * .25) + ')'; g.lineWidth = pass ? lw : lw * 3.2; g.lineJoin = 'round'; g.beginPath();
          for (x = -10; x <= W + 10; x += 8) { var wob = Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 2) * amp * .4 + Math.sin(x * .0016 + y0 * .01) * 70; if (x < -9) g.moveTo(x, y0 + wob); else g.lineTo(x, y0 + wob); }
          g.stroke(); }
      }
      for (i = 0; i < 10; i++) { var cx = r() * W, cy = r() * H; for (var k = 0; k < 7; k++) { g.strokeStyle = 'rgba(80,38,14,' + (.35 - k * .04) + ')'; g.lineWidth = 1.5 + r() * 2; g.beginPath(); g.ellipse(cx, cy, 14 + k * 11, 6 + k * 4.5, (r() - .5) * .3, 0, PI2); g.stroke(); } }
      for (i = 0; i < 3000; i++) { g.fillStyle = 'rgba(70,30,10,' + r() * .12 + ')'; g.fillRect(r() * W, r() * H, 6 + r() * 14, 1); }
      return ctex(c, null, true);
    });
  }
  function chalkTex() {
    return cached('chalk', function () {
      var c = cv(1024, 1024), g = c.getContext('2d'), r = seeded(77), i;
      for (i = 0; i < 40; i++) { var x = r() * 1024, y = r() * 1024, gr = g.createRadialGradient(x, y, 2, x, y, 40 + r() * 120); gr.addColorStop(0, 'rgba(210,205,195,' + (.05 + r() * .06) + ')'); gr.addColorStop(1, 'rgba(210,205,195,0)'); g.fillStyle = gr; g.fillRect(x - 200, y - 200, 400, 400); }
      for (i = 0; i < 160; i++) { g.strokeStyle = 'rgba(225,220,208,' + (.05 + r() * .2) + ')'; g.lineWidth = .5 + r() * 1.4; g.beginPath(); var x0 = r() * 1024, y0 = r() * 1024, a = r() * 6.28, L = 10 + r() * 90; g.moveTo(x0, y0); g.quadraticCurveTo(x0 + Math.cos(a + .6) * L * .5, y0 + Math.sin(a + .6) * L * .5, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L); g.stroke(); }
      for (i = 0; i < 2500; i++) { g.fillStyle = 'rgba(235,230,220,' + (r() * .35) + ')'; g.fillRect(r() * 1024, r() * 1024, 1 + r() * 1.6, 1 + r() * 1.6); }
      return ctex(c, null, true);
    });
  }
  function blobTex() {
    return cached('blob', function () {
      var c = cv(128, 128), g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
      gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.55, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return ctex(c, null, false);
    });
  }

  // ---------- photo texture sets (the same ambientCG packs the pantry uses), loaded once and shared across scenes ----------
  var SETS = {
    wood049: { dir: 'floor', name: 'Wood049', cm: 42 }, wood035: { dir: 'shelfWood', name: 'Wood035', cm: 32 },
    concrete: { dir: 'wallPlaster', name: 'Concrete032', cm: 70 }, marble: { dir: 'counterStone', name: 'Marble014', cm: 30 }
  };
  var TXC = {}, DIRTY = [];
  function loadMap(url, srgb, repeat) {
    var k = url + '|' + repeat; if (TXC[k]) return TXC[k];
    var t = new T.TextureLoader().load(url, function () { DIRTY.forEach(function (f) { f(); }); }, undefined, function () { });
    t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; t.repeat.set(repeat, repeat); if (srgb) t.encoding = T.sRGBEncoding; return (TXC[k] = t);
  }
  function setMaps(key, rep) {
    var s = SETS[key], r = (1 / s.cm) * (rep || 1), base = TXDIR + s.dir + '/' + s.name + '_';
    return { map: loadMap(base + 'Color.jpg', true, r), normalMap: loadMap(base + 'NormalGL.jpg', false, r), roughnessMap: loadMap(base + 'Roughness.jpg', false, r) };
  }
  function applyMaps(m, key, rep) { var s = setMaps(key, rep); m.map = s.map; m.normalMap = s.normalMap; m.roughnessMap = s.roughnessMap; m.needsUpdate = true; return m; }

  // ---------- scene factory ----------
  window.CookScene = { create: function (o) { return new Scene(o); } };

  function Scene(o) {
    var self = this, host = o.host, canvas = o.canvas, labelsEl = o.labels, onPick = o.onPick;
    var HQ = /[?&]hq/.test(location.search);
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: window.WCQ >= 1, alpha: false, preserveDrawingBuffer: false });
    renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .92;
    renderer.shadowMap.enabled = !window.WCMOBILE; renderer.shadowMap.type = T.PCFSoftShadowMap;
    var scene = new T.Scene(), rig = new T.Group(), cam = new T.PerspectiveCamera(30, 1, 5, 600);
    scene.add(rig); rig.add(cam);
    var W = 60, H = 70, cw = 0, ch = 0, dirty = true, alive = true, anim = 0, raf = 0;
    var view = { tilt: 8, yaw: 0, zoom: 1 };
    var style = 'oak', surf = 'slate';
    var key = new T.DirectionalLight(0xFFF1DA, 2.0), hemi = new T.HemisphereLight(0xFFEFD8, 0x6B4A30, .55), fill = new T.DirectionalLight(0xFFE2C0, .35);
    key.position.set(-22, 80, 18); key.castShadow = !window.WCMOBILE; var sm = HQ ? 2048 : 1024; key.shadow.mapSize.set(sm, sm);
    var sc = key.shadow.camera; sc.left = -46; sc.right = 46; sc.top = 52; sc.bottom = -52; sc.near = 20; sc.far = 160; key.shadow.bias = -.0004; key.shadow.normalBias = .12;
    fill.position.set(30, 40, -40);
    scene.add(key, key.target, hemi, fill);
    var env = null;
    (function () {
      try {
        new T.TextureLoader().load(TXDIR + 'hdri/apartment.jpg', function (t) {
          if (!alive) return; t.mapping = T.EquirectangularReflectionMapping; t.encoding = T.sRGBEncoding;
          var pm = new T.PMREMGenerator(renderer); env = pm.fromEquirectangular(t); scene.environment = env.texture; pm.dispose(); t.dispose(); matCache = {}; rebuildAll(); dirty = true; kick();
        }, undefined, function () { });
      } catch (e) { }
    })();

    var chalk = null, surfaceM, surfaceMesh, boardG = null, propsG = new T.Group(), itemsG = new T.Group(), lastLayout = null, lastMeta = null, items = {}, selKey = null, tags = {};
    scene.add(propsG, itemsG);
    var matCache = {};
    function M(k, fn) { return matCache[k] || (matCache[k] = fn()); }
    self.M = M;
    DIRTY.push(function () { dirty = true; kick(); });
    if (window.WCModels) window.WCModels.kicks.push(function () { if (alive) { dirty = true; kick(); } });

    // ---------- surface ----------
    function buildSurface() {
      if (surfaceMesh) { scene.remove(surfaceMesh); surfaceMesh.geometry.dispose(); if (surfaceM) surfaceM.dispose(); }
      var geo, m;
      if (surf === 'slate') {
        geo = new T.PlaneGeometry(220, 220); m = new T.MeshStandardMaterial({ color: 0x8A8A8E, roughness: .9, metalness: 0, envMapIntensity: .25, normalScale: new T.Vector2(1.3, 1.3) });
        applyMaps(m, 'concrete', 1.1); m.color.setRGB(.1, .1, .11);
      } else {
        geo = new T.PlaneGeometry(220, 220, 1, 1); m = new T.MeshStandardMaterial({ map: weaveTex('#D9CDB2'), color: 0xFFFFFF, roughness: .95, bumpMap: foldTex(), bumpScale: 1.6, envMapIntensity: .2 });
        m.map = weaveTex('#D9CDB2').clone(); m.map.repeat.set(26, 26); m.map.needsUpdate = true; m.bumpMap = foldTex().clone(); m.bumpMap.repeat.set(2.4, 2.4); m.bumpMap.needsUpdate = true;
      }
      geo.rotateX(-Math.PI / 2); surfaceMesh = new T.Mesh(geo, m); surfaceMesh.receiveShadow = true; surfaceM = m; scene.add(surfaceMesh);
      if (chalk) { scene.remove(chalk); chalk.geometry.dispose(); chalk.material.dispose(); chalk = null; }
      if (surf === 'slate') { var cg = new T.PlaneGeometry(150, 150); cg.rotateX(-Math.PI / 2); chalk = new T.Mesh(cg, new T.MeshBasicMaterial({ map: chalkTex(), transparent: true, depthWrite: false, opacity: .9, toneMapped: false })); chalk.position.y = .02; chalk.renderOrder = 0; scene.add(chalk); }
    }

    // ---------- board ----------
    function disposeObj(o3) { o3.traverse(function (n) { if (n.geometry && n.geometry.userData.own) n.geometry.dispose(); if (n.isInstancedMesh) n.dispose(); }); }
    function boardShapes(b) {
      var sh = new T.Shape(), hole = null, r = seeded(hash('board' + b.style + Math.round(b.w)));
      if (b.style === 'olive') {
        var N = 16, pts = [], rx = b.w / 2, rz = b.h / 2, i, rr = [];
        for (i = 0; i < N; i++) { var a = i / N * PI2, k = 1 + .045 * Math.sin(a * 2 + 1) + .05 * Math.sin(a * 3 + 2) + (r() - .5) * .05; var sq = 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 3.2) + Math.pow(Math.abs(Math.sin(a)), 3.2), 1 / 3.2); pts.push(new T.Vector2(Math.cos(a) * rx * k * sq * .99, Math.sin(a) * rz * k * sq * .99)); }
        var cur = new T.SplineCurve(pts.concat([pts[0]])); var P = new T.CatmullRomCurve3(pts.map(function (p) { return new T.Vector3(p.x, p.y, 0); }), true, 'centripetal').getPoints(160);
        sh.moveTo(P[0].x, P[0].y); for (i = 1; i < P.length - 1; i++) sh.lineTo(P[i].x, P[i].y); sh.closePath();
      } else {
        var x0 = -b.w / 2, bodyR = x0 + b.bodyW, h2 = b.h / 2, rad = 2.4, hw = b.h * .17, x1 = b.w / 2;
        sh.moveTo(x0 + rad, -h2); sh.lineTo(bodyR - rad, -h2); sh.quadraticCurveTo(bodyR, -h2, bodyR, -h2 + rad);
        sh.lineTo(bodyR, -hw - 2.5); sh.quadraticCurveTo(bodyR + 1, -hw, bodyR + 3.2, -hw); sh.lineTo(x1 - hw, -hw); sh.absarc(x1 - hw, 0, hw, -Math.PI / 2, Math.PI / 2, false); sh.lineTo(bodyR + 3.2, hw);
        sh.quadraticCurveTo(bodyR + 1, hw, bodyR, hw + 2.5); sh.lineTo(bodyR, h2 - rad); sh.quadraticCurveTo(bodyR, h2, bodyR - rad, h2); sh.lineTo(x0 + rad, h2); sh.quadraticCurveTo(x0, h2, x0, h2 - rad); sh.lineTo(x0, -h2 + rad); sh.quadraticCurveTo(x0, -h2, x0 + rad, -h2);
        hole = new T.Path(); hole.absellipse(x1 - hw * .9, 0, 1.2, 1.2, 0, PI2, true); sh.holes.push(hole);
      }
      return sh;
    }
    function buildBoard(b) {
      if (boardG) { scene.remove(boardG); disposeObj(boardG); }
      boardG = new T.Group();
      var shape = boardShapes(b), geo = new T.ExtrudeGeometry(shape, b.style === 'olive' ? { depth: BT - 1.2, bevelEnabled: true, bevelThickness: .6, bevelSize: .75, bevelSegments: 4, curveSegments: 10 } : { depth: BT - .6, bevelEnabled: true, bevelThickness: .3, bevelSize: .32, bevelSegments: 3, curveSegments: 10 });
      geo.rotateX(-Math.PI / 2); geo.translate(0, b.style === 'olive' ? .6 : .3, 0); geo.userData.own = true;
      var topM, sideM;
      if (b.style === 'olive') {
        topM = new T.MeshStandardMaterial({ map: oliveTex().clone(), roughness: .6, envMapIntensity: .5, normalScale: new T.Vector2(.9, .9) });
        topM.map.repeat.set(1 / 52, 1 / 26); topM.map.offset.set(.5, .5); topM.map.needsUpdate = true; topM.map.wrapS = topM.map.wrapT = T.RepeatWrapping;
        topM.normalMap = loadMap(TXDIR + 'floor/Wood049_NormalGL.jpg', false, 1 / 40);
        sideM = new T.MeshStandardMaterial({ color: 0x3A2414, roughness: .8, envMapIntensity: .3 }); applyMaps(sideM, 'wood035', 1); sideM.color.setRGB(.5, .38, .3);
      } else {
        topM = new T.MeshStandardMaterial({ roughness: .62, envMapIntensity: .45, normalScale: new T.Vector2(.45, .45) }); applyMaps(topM, 'wood049', 1); topM.color.setRGB(1.05, .8, .58);
        sideM = topM;
      }
      var mesh = new T.Mesh(geo, [topM, sideM]); mesh.castShadow = true; mesh.receiveShadow = true; boardG.add(mesh);
      boardG.position.set(b.cx, 0, b.cz); scene.add(boardG);
      // the extruded shape's y becomes -z; the shapes are symmetric top/bottom so nothing to flip
    }

    // ---------- items ----------
    var builders = (window.CookScene._builders = window.CookScene._builders || {});
    function ctxFor() { return { T: T, M: M, E: E, speckTex: speckTex, leafTex: leafTex, sliceTex: sliceTex, onionTex: onionTex, setMaps: setMaps, applyMaps: applyMaps, shade: shade, css: css, weaveTex: weaveTex, BT: BT, seeded: seeded, hash: hash, clamp: clamp, env: function () { return !!env; } }; }
    function buildItem(it, meta) {
      var d = it.desc, r = seeded(it.seed), g = new T.Group();
      var fn = builders[d.kind] || builders.pile;
      try { fn(g, d, meta, r, ctxFor()); } catch (e) { if (window.console) console.warn('item build failed', d.kind, e); }
      g.userData.key = it.key;
      var br = d.d * .5, blob = new T.Mesh(new T.CircleGeometry(br * 1.08, 28), new T.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: .9 }));
      blob.material.opacity = d.zone === 'board' || d.zone === 'aroma' ? .18 : .45; blob.rotation.x = -Math.PI / 2; blob.position.y = .03; blob.userData.blob = 1; blob.renderOrder = 1; blob.geometry.userData.own = true; blob.material.userData.own = true; g.add(blob);
      var ring = new T.Mesh(new T.RingGeometry(br * 1.0, br * 1.12, 40), new T.MeshBasicMaterial({ color: 0xF0CD6A, transparent: true, opacity: .9, depthWrite: false }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = .06; ring.visible = false; ring.name = 'ring'; ring.geometry.userData.own = true; ring.material.userData.own = true; g.add(ring);
      g.traverse(function (n) { if (n.isMesh && !n.userData.blob && n.name !== 'ring') n.userData.key = it.key; });
      return g;
    }
    function baseY(zone) { return zone === 'board' || zone === 'aroma' ? BT : 0; }
    function sigOf(it, m) { return [it.desc.kind, it.desc.d.toFixed(1), m.name, m.amt, it.seed, style, surf, env ? 1 : 0].join('|'); }
    function rebuildAll() { if (lastLayout) { Object.keys(items).forEach(function (k) { items[k].sig = ''; }); self.update(lastLayout, lastMeta, false); } }

    self.update = function (layout, meta, animate) {
      lastLayout = layout; lastMeta = meta; W = layout.W; H = layout.H;
      var b = layout.board, bk = [b.style, b.w.toFixed(1), b.h.toFixed(1), b.cz.toFixed(1), b.handle.toFixed(1)].join('|');
      if (self._bk !== bk) { self._bk = bk; buildBoard(b); buildProps(layout); }
      var seen = {}, now = performance.now();
      layout.items.forEach(function (it) {
        seen[it.key] = 1; var m = meta[it.key], sig = sigOf(it, m), st = items[it.key], y = baseY(it.zone), sc = it.d / it.desc.d;
        if (!st) { st = items[it.key] = { key: it.key, g: null, sig: '', x: it.x, z: it.z, y: y, s: animate ? 0.001 : sc, rot: it.rot, lift: 0, liftT: 0 }; }
        if (st.sig !== sig) { if (st.g) { itemsG.remove(st.g); disposeObj(st.g); } st.g = buildItem(it, m); st.sig = sig; itemsG.add(st.g); st.dead = false; }
        st.tx = it.x; st.tz = it.z; st.ty = y; st.ts = sc; st.trot = it.rot; st.it = it; st.meta = m; st.dead = false;
        if (!animate) { st.x = st.tx; st.z = st.tz; st.y = y; st.s = st.ts; st.rot = st.trot; }
        applyXf(st);
      });
      Object.keys(items).forEach(function (k) { if (!seen[k]) { items[k].ts = 0.001; items[k].dead = true; if (!animate) removeItem(k); } });
      syncTags(layout, meta); self.select(selKey);
      if (animate) startAnim(); else { dirty = true; kick(); }
      layoutTags();
    };
    function removeItem(k) { var st = items[k]; if (!st) return; if (st.g) { itemsG.remove(st.g); disposeObj(st.g); } delete items[k]; if (tags[k]) { tags[k].remove(); delete tags[k]; } }
    function applyXf(st) { if (!st.g) return; st.g.position.set(st.x, st.y + st.lift, st.z); st.g.scale.setScalar(Math.max(.001, st.s)); st.g.rotation.y = st.rot; }
    var animT = 0, animOn = false;
    function startAnim() { animT = performance.now(); animOn = true; kick(); }
    function stepAnim(now) {
      var k = Math.min(1, (now - animT) / 420), e = 1 - Math.pow(1 - k, 3), busy = false;
      Object.keys(items).forEach(function (kk) {
        var st = items[kk];
        if (!st.a0) { st.a0 = { x: st.x, z: st.z, s: st.s, rot: st.rot }; }
        st.x = st.a0.x + (st.tx - st.a0.x) * e; st.z = st.a0.z + (st.tz - st.a0.z) * e; st.s = st.a0.s + (st.ts - st.a0.s) * e; st.rot = st.a0.rot + (st.trot - st.a0.rot) * e;
        applyXf(st);
        if (k >= 1) { st.a0 = null; if (st.dead) removeItem(kk); }
      });
      // lift
      Object.keys(items).forEach(function (kk) { var st = items[kk]; if (!st) return; var tgt = kk === selKey ? 1.4 : 0; if (Math.abs(st.lift - tgt) > .01) { st.lift += (tgt - st.lift) * .25; busy = true; applyXf(st); } else if (st.lift !== tgt) { st.lift = tgt; applyXf(st); } });
      layoutTags();
      if (k >= 1) animOn = false;
      return k < 1 || busy;
    }
    self.select = function (k) {
      selKey = k || null;
      Object.keys(items).forEach(function (kk) { var g = items[kk].g; if (g) g.traverse(function (n) { if (n.name === 'ring') n.visible = kk === selKey; }); });
      Object.keys(tags).forEach(function (kk) { tags[kk].classList.toggle('sel', kk === selKey); });
      animOn = animOn || false; kick(); dirty = true;
    };

    // ---------- labels (DOM, projected) ----------
    function syncTags(layout, meta) {
      layout.items.forEach(function (it) {
        var m = meta[it.key], t = tags[it.key];
        if (!t) { t = tags[it.key] = document.createElement('div'); t.className = 'btag'; t.setAttribute('data-k', it.key); labelsEl.appendChild(t); t.addEventListener('click', function () { onPick && onPick(it.key); }); }
        t.innerHTML = '<b>' + esc(m.name) + '</b><i>' + esc(m.amt) + (it.desc.more ? ' x ' + it.desc.more : '') + '</i>' + (m.short ? '<span class="sb">' + esc(m.short) + '</span>' : '');
        t.classList.toggle('sh', !!m.short); t.classList.toggle('sel', it.key === selKey);
      });
      Object.keys(tags).forEach(function (k) { if (!items[k] || items[k].dead) { /* removed after animation */ } });
    }
    var v3 = new T.Vector3();
    function layoutTags() {
      if (!cw) return; var boxes = [], keys = Object.keys(tags);
      keys.sort(function (a, b) { return (items[a] ? items[a].tz : 0) - (items[b] ? items[b].tz : 0); });
      keys.forEach(function (k) {
        var st = items[k], t = tags[k]; if (!st || !st.it) { t.style.display = 'none'; return; } t.style.display = '';
        var rad = st.it.d * .5 * Math.max(.4, st.s / (st.ts || 1)) * .98;
        v3.set(st.x, st.y + st.lift + 0.2, st.z + rad * .86 + .6); v3.project(cam);
        var x = (v3.x * .5 + .5) * cw, y = (-v3.y * .5 + .5) * ch, w = t.offsetWidth || 70, h = t.offsetHeight || 16;
        x = clamp(x, w / 2 + 2, cw - w / 2 - 2);
        for (var i = 0, tries = 0; i < boxes.length && tries < 6; i++) { var bx = boxes[i]; if (Math.abs(bx.x - x) < (bx.w + w) / 2 - 2 && y < bx.y + bx.h && y + h > bx.y) { y = bx.y + bx.h + 1; i = -1; tries++; } }
        y = Math.min(y, ch - h - 2);
        boxes.push({ x: x, y: y, w: w, h: h }); t.style.transform = 'translate(' + (x - w / 2).toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; t.style.left = '0'; t.style.top = '0';
      });
    }

    // ---------- props ----------
    function buildProps(layout) {
      while (propsG.children.length) { var c = propsG.children[0]; propsG.remove(c); disposeObj(c); }
      var b = layout.board, P = builders._props;
      if (P) P(propsG, b, layout, ctxFor(), self);
    }

    // ---------- camera / input ----------
    function fit() {
      var asp = cw / ch, fov = cam.fov * D2R, dW = (W / 2 * 1.03) / (Math.tan(fov / 2) * asp), dH = (H / 2 * 1.03) / Math.tan(fov / 2), d = Math.max(dW, dH) / view.zoom;
      cam.aspect = asp; cam.updateProjectionMatrix();
      var t = Math.max(.4, view.tilt) * D2R; cam.position.set(0, d * Math.cos(t), d * Math.sin(t)); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0); rig.rotation.y = view.yaw * D2R;
      rig.updateMatrixWorld(true);
    }
    self.resize = function () {
      var w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; var pr = Math.min(window.devicePixelRatio || 1, HQ ? 2 : (window.WCQ >= 2 ? 1.5 : window.WCQ == 1 ? 1.3 : 1));
      cw = w; ch = h; renderer.setPixelRatio(pr); renderer.setSize(w, h, false); fit(); dirty = true; kick(); layoutTags();
    };
    self.setStyle = function (b, s) {
      var ns = s !== surf || !surfaceMesh; surf = s; if (b !== style) { style = b; self._bk = ''; }
      if (ns) buildSurface(); matCache = {}; if (lastLayout) { self._bk = ''; var l = lastLayout; Object.keys(items).forEach(function (k) { items[k].sig = ''; }); lastLayout = null; }
      dirty = true; kick();
    };
    self._dbg = function () { return { sm: surfaceM, scene: scene, renderer: renderer }; };
    self.view = view; self.fit = function () { fit(); dirty = true; kick(); layoutTags(); };
    var ptrs = {}, drag = null, pinch0 = 0, zoom0 = 1;
    var ray = new T.Raycaster(), ndc = new T.Vector2();
    canvas.addEventListener('pointerdown', function (e) { canvas.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var ks = Object.keys(ptrs); if (ks.length === 1) drag = { x: e.clientX, y: e.clientY, moved: 0, t0: view.tilt, y0: view.yaw }; else if (ks.length === 2) { var a = ptrs[ks[0]], b2 = ptrs[ks[1]]; pinch0 = Math.hypot(a.x - b2.x, a.y - b2.y); zoom0 = view.zoom; drag = null; } });
    canvas.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; var ks = Object.keys(ptrs);
      if (ks.length === 2 && pinch0) { var a = ptrs[ks[0]], b2 = ptrs[ks[1]]; view.zoom = clamp(zoom0 * Math.hypot(a.x - b2.x, a.y - b2.y) / pinch0, 1, 1.6); self.fit(); return; }
      if (drag) { var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.abs(dx) + Math.abs(dy)); if (drag.moved > 6) { view.yaw = clamp(drag.y0 + dx * .12, -25, 25); view.tilt = clamp(drag.t0 + dy * .18, 0, 35); self.fit(); var h = document.getElementById('bhint'); if (h) h.style.opacity = 0; } }
    });
    function up(e) {
      var wasTap = drag && drag.moved <= 6 && Object.keys(ptrs).length === 1; delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch0 = 0;
      if (wasTap) pick(e.clientX, e.clientY); drag = null;
    }
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', function (e) { delete ptrs[e.pointerId]; drag = null; });
    canvas.addEventListener('wheel', function (e) { e.preventDefault(); view.zoom = clamp(view.zoom * (e.deltaY < 0 ? 1.08 : .93), 1, 1.6); self.fit(); }, { passive: false });
    function pick(cx, cy) {
      var r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, cam);
      var hits = ray.intersectObjects(itemsG.children, true), best = null;
      for (var i = 0; i < hits.length; i++) { if (hits[i].object.userData.key) { best = hits[i].object.userData.key; break; } }
      if (!best) { var p = new T.Vector3(); var pl = new T.Plane(new T.Vector3(0, 1, 0), -BT * .5); if (ray.ray.intersectPlane(pl, p)) { var nd = 1e9; Object.keys(items).forEach(function (k) { var st = items[k]; if (st.dead || !st.it) return; var dd = Math.hypot(p.x - st.x, p.z - st.z) - st.it.d * .5; if (dd < nd) { nd = dd; if (dd < 1.5) best = k; } }); } }
      if (best && onPick) onPick(best); else if (onPick && selKey) onPick(selKey);
    }

    // ---------- render loop (on demand) ----------
    function kick() { if (!raf && alive) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0; if (!alive) return;
      var busy = false; if (animOn || Object.keys(items).some(function (k) { return Math.abs(items[k].lift - (k === selKey ? 1.4 : 0)) > .01; })) { busy = stepAnim(now || performance.now()); dirty = true; }
      if (dirty) { dirty = false; renderer.render(scene, cam); }
      if (busy) kick();
    }
    self.render = function () { dirty = true; frame(performance.now()); };
    self.stats = function () { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; };
    self.dispose = function () {
      alive = false; cancelAnimationFrame(raf);
      Object.keys(items).forEach(function (k) { if (items[k].g) disposeObj(items[k].g); }); items = {};
      if (boardG) disposeObj(boardG); propsG.children.forEach(disposeObj);
      Object.keys(tags).forEach(function (k) { tags[k].remove(); }); tags = {};
      if (env) env.dispose(); renderer.dispose(); renderer.forceContextLoss && renderer.forceContextLoss();
    };
    buildSurface(); self.resize();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { if (alive) self.resize(); }) : null; if (ro) ro.observe(host);
    var disp = self.dispose; self.dispose = function () { if (ro) ro.disconnect(); disp(); };
  }

  // =================== item builders ===================
  var B = window.CookScene._builders = {};
  var DM = new T.Object3D(), GC = {};
  function G(k, fn) { return GC[k] || (GC[k] = fn()); }
  function mk(geo, mat, cast) { var m = new T.Mesh(geo, mat); m.castShadow = cast !== false; m.receiveShadow = true; return m; }
  // fn(i, D) positions the dummy and may return a THREE.Color (instance colour)
  function inst(geo, mat, n, fn) {
    var im = new T.InstancedMesh(geo, mat, n), i, c;
    for (i = 0; i < n; i++) { DM.position.set(0, 0, 0); DM.rotation.set(0, 0, 0); DM.scale.set(1, 1, 1); c = fn(i, DM); DM.updateMatrix(); im.setMatrixAt(i, DM.matrix); if (c) im.setColorAt(i, c); }
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; return im;
  }
  function jit(col, r, k) { var c = new T.Color(col), v = 1 + (r() - .5) * 2 * k; c.multiplyScalar(v); return c; }
  function noiseSphere(seed, amp, w, h) {
    var g = new T.SphereGeometry(1, w || 20, h || 14), p = g.attributes.position, r = seeded(seed), a = [], i;
    for (i = 0; i < 6; i++) a.push([r() * 6, r() * 6, r() * 6, 1 + r() * 2]);
    for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0; a.forEach(function (q) { k += Math.sin(x * q[3] + q[0]) * Math.sin(y * q[3] + q[1]) * Math.sin(z * q[3] + q[2]); }); k = 1 + amp * k / 3; p.setXYZ(i, x * k, y * k, z * k); }
    g.computeVertexNormals(); return g;
  }
  function roundBox(s) {
    return G('rb' + s, function () { var g = new T.BoxGeometry(1, 1, 1, 3, 3, 3), p = g.attributes.position, v = new T.Vector3(), i; for (i = 0; i < p.count; i++) { v.set(p.getX(i), p.getY(i), p.getZ(i)); var l = v.length() || 1, k = .5 / l; v.multiplyScalar(.55 + .45 * k * 1.0); v.x = Math.max(-.5, Math.min(.5, v.x)); v.y = Math.max(-.5, Math.min(.5, v.y)); v.z = Math.max(-.5, Math.min(.5, v.z)); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; });
  }
  function ovalLeaf(a, p, serr, len) {
    var s = new T.Shape(), pts = [], i, N = 14, w;
    for (i = 0; i <= N; i++) { var x = i / N; w = a * Math.sin(Math.PI * Math.pow(x, p)) * (1 + serr * Math.sin(x * 55)); pts.push([x * len, w]); }
    s.moveTo(0, 0); pts.forEach(function (q) { s.lineTo(q[0], q[1]); }); for (i = N; i >= 0; i--) s.lineTo(pts[i][0], -pts[i][1]); s.closePath();
    return s;
  }
  function lobedLeaf() {
    var s = new T.Shape(), i, N = 36, pts = [];
    for (i = 0; i <= N; i++) { var ph = -1.3 + 2.6 * i / N, rr = .5 + .5 * Math.pow(Math.abs(Math.cos(1.5 * ph * 1.35)), .55); rr *= 1 + .07 * Math.sin(ph * 26); pts.push([Math.cos(ph) * rr, Math.sin(ph) * rr * .95]); }
    s.moveTo(0, 0); pts.forEach(function (q) { s.lineTo(q[0], q[1]); }); s.closePath(); return s;
  }
  function heartLeaf() {
    var s = new T.Shape(); s.moveTo(0, 0); s.bezierCurveTo(.1, .45, .5, .5, 1, .02); s.lineTo(1, -.02); s.bezierCurveTo(.5, -.5, .1, -.45, 0, 0); return s;
  }
  function leafGeo(kind) {
    return G('leaf' + kind, function () {
      var sh = kind === 'cori' ? lobedLeaf() : kind === 'spin' ? heartLeaf() : kind === 'mint' ? ovalLeaf(.42, .8, .05, 1) : kind === 'basil' ? ovalLeaf(.5, .75, 0, 1) : kind === 'curry' ? ovalLeaf(.3, .9, 0, 1) : kind === 'bay' ? ovalLeaf(.28, .95, 0, 1) : ovalLeaf(.38, .7, 0, 1);
      var g = new T.ShapeGeometry(sh, 6), p = g.attributes.position, uv = g.attributes.uv, i, minY = 1e9, maxY = -1e9;
      for (i = 0; i < p.count; i++) { minY = Math.min(minY, p.getY(i)); maxY = Math.max(maxY, p.getY(i)); }
      var span = Math.max(.001, maxY - minY);
      for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i); uv.setXY(i, (y - minY) / span, x); p.setZ(i, -(.22 * (y / span) * (y / span) * 1.2 + .1 * x * x)); }
      g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g;
    });
  }
  var LEAFCOL = { cori: '#3F7A2C', mint: '#2F7A40', curry: '#2F6A28', methi: '#4F8A2C', basil: '#2E7A2E', spin: '#245A22', bay: '#8A9A52' };

  // ---------- ceramic bowl ----------
  function bowlGeo(R, h) {
    return G('bowl' + R.toFixed(1) + h.toFixed(1), function () {
      var pts = [[.001, 0], [R * .5, 0], [R * .56, .2], [R * .92, h * .7], [R, h], [R - .1, h + .1], [R * .93, h], [R * .9, h - .1], [R * .56, .62], [R * .3, .46], [.001, .42]].map(function (q) { return new T.Vector2(q[0], q[1]); });
      return new T.LatheGeometry(pts, 36);
    });
  }
  function bowlMat(C, style) {
    return C.M('bowl' + style, function () {
      var m;
      if (style === 0) m = new T.MeshStandardMaterial({ color: 0xEFE8D8, roughness: .22, envMapIntensity: 1, side: T.DoubleSide });
      else if (style === 1) m = new T.MeshStandardMaterial({ color: 0xFFFFFF, map: speckTex('#B4573A', 700, .4, 1.4), roughness: .5, envMapIntensity: .5, side: T.DoubleSide });
      else if (style === 2) { m = new T.MeshStandardMaterial({ roughness: .5, envMapIntensity: .6, side: T.DoubleSide }); C.applyMaps(m, 'marble', 1); m.color.setRGB(.96, .94, .9); }
      else if (style === 3) { m = new T.MeshStandardMaterial({ roughness: .7, envMapIntensity: .4, side: T.DoubleSide }); C.applyMaps(m, 'wood035', 1.6); m.color.setRGB(1.2, .95, .8); }
      else m = new T.MeshStandardMaterial({ color: 0x3A4048, roughness: .28, envMapIntensity: .9, side: T.DoubleSide });
      return m;
    });
  }
  function addBowl(g, C, R, style) {
    var h = R * .5 + .9, b = mk(bowlGeo(R, h), bowlMat(C, style)); g.add(b); return { h: h, R: R };
  }
  function heapMat(C, col) { return C.M('heap' + col, function () { var t = speckTex(col, 900, .35, 1.1); return new T.MeshStandardMaterial({ color: 0xFFFFFF, map: t, bumpMap: t, bumpScale: 1.5, roughness: 1, envMapIntensity: .1 }); }); }
  function domeGeo(seed) { return G('dome' + seed, function () { var g = noiseSphere(seed, .07, 28, 10), p = g.attributes.position, i; for (i = 0; i < p.count; i++) if (p.getY(i) < 0) p.setY(i, 0); g.computeVertexNormals(); return g; }); }
  function heapPoints(r, n, ri, level, mh, jitterY) { var out = [], i; for (i = 0; i < n; i++) { var u = Math.sqrt(r()) * ri * .96, th = r() * PI2, hh = mh * Math.pow(Math.max(0, 1 - (u / ri) * (u / ri)), .75); out.push([Math.cos(th) * u, level + hh + (jitterY || .05) * r(), Math.sin(th) * u]); } return out; }

  B.spice = function (g, d, m, r, C) {
    var ing = m.ing, it = m.it, R = d.d * .5, form = ing.form || (it && it.group === 'wspices' ? 'seed' : 'powder'), col = ing.color || (it && it.color) || '#C98A3C', style = Math.floor(r() * 5), ml = Math.max(1, d.ml);
    if (ing.pantryId === 'salt') { form = 'salt'; col = '#F2EFE6'; }
    if (/pepper/i.test(ing.name)) { col = ing.prep === 'whole' ? '#2A2320' : '#4A4038'; }
    if (form === 'powder' && it && it.id === 'chili') col = '#B0261C';
    var bw = addBowl(g, C, R, style), h = bw.h, f = Math.min(1.2, ml / (Math.PI * R * R * h * .42)), level = .46 + (h - .7) * Math.min(f, 1) * .85;
    var ri = Math.max(R * .42, R * (.3 + .6 * (level - .4) / Math.max(.5, h - .4))), mh = clamp(ri * .28 + (f > 1 ? .5 : .12), .22, ri * .6);
    var n;
    if (form === 'powder') { var hp = mk(domeGeo(hash(ing.name) % 5), heapMat(C, col), true); hp.scale.set(ri * .98, mh, ri * .98); hp.position.y = level; g.add(hp); return; }
    if (form === 'seed' || form === 'salt') {
      var salt = form === 'salt'; n = clamp(Math.round(ml * (salt ? 40 : 16)), 60, 280); var P = heapPoints(r, n, ri, level, mh, .08);
      g.add(inst(G('sd' + salt, function () { return new T.SphereGeometry(1, 6, 4); }), C.M('seedm', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .55, envMapIntensity: .3 }); }), n, function (i, D) {
        var p = P[i]; D.position.set(p[0], p[1], p[2]); D.rotation.set((r() - .5) * .8, r() * PI2, (r() - .5) * .8); if (salt) D.scale.set(.15, .13, .15); else if (/mustard|kalonji|black/i.test(ing.name + (it ? it.id : ''))) D.scale.set(.2, .2, .2); else D.scale.set(.42, .15, .14); return jit(col, r, .14);
      }));
      return;
    }
    n = clamp(Math.round(m.q), 1, 14);
    if (form === 'pods') { var Pp = heapPoints(r, n, ri * .8, level + .1, mh * .5, .3); g.add(inst(G('pod', function () { var s = new T.SphereGeometry(1, 8, 6); s.scale(1, .5, .5); return s; }), C.M('podm', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .6 }); }), n, function (i, D) { D.position.set(Pp[i][0], Pp[i][1] + .25, Pp[i][2]); D.rotation.set((r() - .5) * .5, r() * PI2, (r() - .5) * .4); D.scale.set(.85, .85, .85); return jit('#7C9A4A', r, .12); })); return; }
    if (form === 'cloves') { var Pc = heapPoints(r, n, ri * .8, level + .1, mh * .5, .2); g.add(inst(G('clv', function () { var s = new T.ConeGeometry(.12, .9, 6); s.rotateZ(Math.PI / 2); return s; }), C.M('clvm', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .65 }); }), n, function (i, D) { D.position.set(Pc[i][0], Pc[i][1] + .12, Pc[i][2]); D.rotation.set(0, r() * PI2, (r() - .5) * .5); return jit('#4A2A18', r, .15); }));
      g.add(inst(G('clh', function () { return new T.SphereGeometry(.17, 6, 5); }), C.M('clhm', function () { return new T.MeshStandardMaterial({ color: 0x5A3420, roughness: .6 }); }), n, function (i, D) { D.position.set(Pc[i][0] + .4, Pc[i][1] + .12, Pc[i][2]); D.rotation.y = 0; D.position.applyAxisAngle(new T.Vector3(0, 1, 0), 0); return null; })); return; }
    if (form === 'sticks') { for (var i = 0; i < Math.min(n, 4); i++) { var st = mk(G('stk', function () { return new T.CylinderGeometry(.28, .28, 5.4, 8); }), C.M('stkm', function () { return new T.MeshStandardMaterial({ color: 0x8E5A34, roughness: .85 }); })); st.rotation.z = Math.PI / 2; st.rotation.y = (i - 1) * .35 + r() * .2; st.position.set(0, h + .1 + i * .08, (i - 1.5) * .45); g.add(st); } return; }
    if (form === 'leaf') { g.add(inst(leafGeo('bay'), C.M('baym', function () { return new T.MeshStandardMaterial({ map: leafTex('#8A9A52'), side: T.DoubleSide, roughness: .6 }); }), n, function (i, D) { D.position.set((r() - .5) * ri * .6, h * .55 + i * .04, (r() - .5) * ri * .6); D.rotation.set(0, r() * PI2, (r() - .5) * .2); D.scale.set(4.2, 4.2, 4.2); return jit('#FFFFFF', r, .1); })); return; }
    // flakes (kasuri methi)
    n = clamp(Math.round(ml * 30), 80, 240); var Pf = heapPoints(r, n, ri, level, mh, .12);
    g.add(inst(G('flk', function () { var s = new T.PlaneGeometry(.8, .6); s.rotateX(-Math.PI / 2); return s; }), C.M('flkm', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .9, side: T.DoubleSide }); }), n, function (i, D) { D.position.set(Pf[i][0], Pf[i][1], Pf[i][2]); D.rotation.set((r() - .5) * .8, r() * PI2, (r() - .5) * .8); D.scale.setScalar(.6 + r() * .8); return jit('#7A9040', r, .22); }));
  };

  // ---------- herbs, chilies ----------
  B.herb = function (g, d, m, r, C) {
    var nm = m.ing.name.toLowerCase(), sp = /mint|pudina/.test(nm) ? 'mint' : /curry/.test(nm) ? 'curry' : /methi|fenugreek/.test(nm) ? 'methi' : /basil/.test(nm) ? 'basil' : 'cori';
    var L = d.d * .8, ns = clamp(Math.round(2 + d.f * 8), 3, 14), sz = { cori: 3.4, mint: 2.8, curry: 2.0, methi: 1.8, basil: 3.2 }[sp], nl = { cori: 6, mint: 5, curry: 8, methi: 8, basil: 5 }[sp], leaves = [], stems = [], i, j;
    var lm = C.M('leaf' + sp, function () { return new T.MeshStandardMaterial({ map: leafTex(LEAFCOL[sp]), side: T.DoubleSide, roughness: .5, envMapIntensity: .6 }); });
    for (i = 0; i < ns; i++) {
      var ang = ((i / (ns - 1)) - .5) * 1.05 + (r() - .5) * .18, len = L * (.7 + .3 * r()), y0 = .25 + (i % 3) * .22 + r() * .1, bx = -L * .5, bz = 0;
      stems.push({ x: bx, z: bz, y: y0, ang: ang, len: len });
      for (j = 0; j < nl; j++) {
        var t = .28 + .72 * j / (nl - 1), side = j % 2 ? 1 : -1, px = bx + Math.cos(ang) * len * t, pz = bz + Math.sin(ang) * len * t, tipL = j === nl - 1;
        leaves.push({ x: px, z: pz, y: y0 + .3 + r() * .55 + (1 - t) * .3, yaw: tipL ? ang : ang + side * (.95 + (r() - .5) * .5), s: sz * (1.1 - .4 * t) * (.8 + .4 * r()), roll: (r() - .5) * .35 });
      }
    }
    var sm = C.M('stem' + sp, function () { return new T.MeshStandardMaterial({ color: sp === 'curry' ? 0x4C6B2E : 0x7BA050, roughness: .65 }); });
    g.add(inst(G('stemg', function () { var s = new T.CylinderGeometry(.11, .16, 1, 5); s.rotateZ(-Math.PI / 2); s.translate(.5, 0, 0); return s; }), sm, stems.length, function (i2, D) { var s = stems[i2]; D.position.set(s.x, s.y, s.z); D.rotation.y = -s.ang; D.scale.set(s.len, 1, 1); return null; }));
    g.add(inst(leafGeo(sp), lm, leaves.length, function (i2, D) { var l = leaves[i2]; D.position.set(l.x, l.y, l.z); D.rotation.set(0, -l.yaw, l.roll, 'YXZ'); D.scale.setScalar(l.s); return jit('#FFFFFF', r, .16); }));
    g.rotation.y = 0; var holder = new T.Group(); while (g.children.length) holder.add(g.children[0]); g.add(holder); holder.position.x = L * .08;
  };
  function chiliGeo() {
    return G('chili', function () {
      var s = new T.SphereGeometry(1, 12, 10), p = s.attributes.position, i; s.scale(.7, .62, 4.2);
      for (i = 0; i < p.count; i++) { var z = p.getZ(i), t = (z / 4.2 + 1) / 2, k = 1 - .78 * Math.pow(t, 1.5); p.setX(i, p.getX(i) * k + .45 * Math.pow(z / 4.2, 2)); p.setY(i, p.getY(i) * k); }
      s.computeVertexNormals(); return s;
    });
  }
  B.chili = function (g, d, m, r, C) {
    var n = d.n, R = d.d * .5, red = /red|dried/i.test(m.ing.name), col = red ? '#B3251E' : '#2F7A24';
    var mat = C.M('chm' + col, function () { return new T.MeshStandardMaterial({ color: col, roughness: .34, envMapIntensity: .8 }); });
    g.add(inst(chiliGeo(), mat, n, function (i, D) { var a = (i / n) * Math.PI * 1.3 - .65 + (r() - .5) * .4, rr = Math.min(R * .55, 1 + i * .5); D.position.set(Math.cos(a) * rr * .25 - 1, .5 + (i % 3) * .5, Math.sin(a * 1.6) * rr * .55); D.rotation.y = a * .9 + (r() - .5) * .5; D.scale.setScalar(.95 + r() * .2); return jit('#FFFFFF', r, .1); }));
    g.add(inst(G('chst', function () { var s = new T.CylinderGeometry(.16, .22, .9, 6); s.rotateZ(Math.PI / 2); return s; }), C.M('chstm', function () { return new T.MeshStandardMaterial({ color: 0x2F5A22, roughness: .6 }); }), n, function (i, D) { var a = (i / n) * Math.PI * 1.3 - .65 + (r() - .5) * .4, rr = Math.min(R * .55, 1 + i * .5), yaw = a * .9 + (r() - .5) * .5; r(); D.position.set(Math.cos(a) * rr * .25 - 1, .5 + (i % 3) * .5, Math.sin(a * 1.6) * rr * .55); D.rotation.y = yaw; D.translateZ(-4.1 * .0); return null; }));
  };

  // ---------- whole produce ----------
  var TOMTEX = function () { return speckTex('#C9301F', 260, .18, 7); };
  function onionGeo() { return G('onion', function () { var pts = [], i; for (i = 0; i <= 14; i++) { var t = i / 14, y = -.7 + 1.9 * t, rr = t < .02 ? 0 : Math.sin(Math.PI * Math.pow(t, .72)) * (t > .85 ? 1 - (t - .85) * 2.2 : 1) * .96; pts.push(new T.Vector2(Math.max(.001, rr), y)); } pts[pts.length - 1].x = .02; return new T.LatheGeometry(pts, 24); }); }
  function garlicGeo() { return G('garlic', function () { var s = new T.SphereGeometry(1, 30, 20), p = s.attributes.position, i; for (i = 0; i < p.count; i++) { var x = p.getX(i), y = p.getY(i), z = p.getZ(i), th = Math.atan2(z, x), k = 1 + .08 * Math.cos(th * 6) * (1 - Math.abs(y)), t = y > 0 ? 1 - .7 * Math.pow(y, 2.2) * .8 : 1; p.setXYZ(i, x * k * t, y * (y > 0 ? 1.15 : .8), z * k * t); } s.computeVertexNormals(); return s; }); }
  function cloveGeo() { return G('clove', function () { var s = new T.SphereGeometry(1, 12, 10), p = s.attributes.position, i; s.scale(.42, .34, .72); for (i = 0; i < p.count; i++) { var z = p.getZ(i); if (z > 0) { var k = 1 - .65 * (z / .72); p.setX(i, p.getX(i) * k); p.setY(i, p.getY(i) * k); } } s.computeVertexNormals(); return s; }); }
  function starGeo() { return G('star', function () { var sh = new T.Shape(), i; for (i = 0; i < 10; i++) { var a = i * Math.PI / 5, rr = i % 2 ? .22 : 1; if (i) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(rr, 0); } sh.closePath(); var g = new T.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); return g; }); }
  function lemonGeo() { return G('lemon', function () { var pts = [], i; for (i = 0; i <= 14; i++) { var t = i / 14, y = -1 + 2 * t, rr = Math.sqrt(Math.max(0, 1 - y * y)) * (Math.abs(y) > .9 ? .7 : 1); pts.push(new T.Vector2(Math.max(.001, rr * .8), y * 1.0)); } return new T.LatheGeometry(pts, 22); }); }
  function wholeKind(sh) { return { tomato: 1, onion: 1, potato: 1, lemon: 1, egg: 1, carrot: 1, cauli: 1 }[sh] ? sh : 'generic'; }
  var RLC = {};
  function ringPos(i, n, nat, dd) { var k = n + '|' + nat; var L = RLC[k] || (RLC[k] = E.ringLayout(n, nat)); return [L.pts[i][0], (i >= 8 ? nat * .5 : 0), L.pts[i][1]]; }
  B.whole = function (g, d, m, r, C) {
    var sh = wholeKind(d.shape), n = d.n, nat = d.nat, rad = nat * .5, it = m.it, mat, geo, i;
    if (sh === 'tomato') {
      var nh = n >= 2 ? 1 : 0, nw = n - nh;
      mat = C.M('tom', function () { return new T.MeshPhysicalMaterial({ color: 0xFFFFFF, map: TOMTEX(), roughness: .34, clearcoat: .55, clearcoatRoughness: .3, envMapIntensity: 1 }); });
      var tg = G('tomg', function () { return noiseSphere(5, .025, 28, 20); });
      if (nw) { g.add(inst(tg, mat, nw, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * .8, p[2]); D.rotation.y = r() * PI2; D.scale.set(rad * (.94 + r() * .1), rad * .8, rad * (.94 + r() * .1)); return jit('#FFFFFF', r, .08); }));
        g.add(inst(starGeo(), C.M('calyx', function () { return new T.MeshStandardMaterial({ color: 0x4E8A33, roughness: .6, side: T.DoubleSide }); }), nw, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * 1.58, p[2]); D.rotation.y = r() * PI2; D.scale.setScalar(rad * .38); return null; })); }
      if (nh) { var hp = ringPos(n - 1, n, nat, d.d), hg = new T.Group(); hg.position.set(hp[0], hp[1], hp[2]);
        var dome = mk(G('thalf', function () { var s = new T.SphereGeometry(1, 24, 12, 0, PI2, Math.PI / 2, Math.PI / 2); return s; }), mat); dome.scale.set(rad, rad * .8, rad); dome.position.y = rad * .8; dome.rotation.y = r() * 6;
        var face = mk(G('tface', function () { var s = new T.CircleGeometry(1, 28); s.rotateX(-Math.PI / 2); return s; }), C.M('tface', function () { return new T.MeshStandardMaterial({ map: sliceTex('tomato'), roughness: .25, envMapIntensity: .9 }); }), false); face.scale.set(rad * .985, 1, rad * .985); face.position.y = rad * .8; face.rotation.y = r() * 6; hg.add(dome, face); g.add(hg); }
      return;
    }
    if (sh === 'onion') {
      var red = /red/i.test(m.ing.name) || m.ing.color === 'red', base = red ? '#7E2F57' : '#B67B42';
      mat = C.M('onm' + base, function () { return new T.MeshStandardMaterial({ map: onionTex(base, red ? '70,10,50' : '110,55,15'), roughness: .5, envMapIntensity: .6, side: T.DoubleSide }); });
      g.add(inst(onionGeo(), mat, n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * .66, p[2]); D.rotation.set((r() - .5) * .5, r() * PI2, 0); D.rotation.z = Math.PI / 2 * (i2 % 2) * .0; D.scale.set(rad, rad * .95, rad); return jit('#FFFFFF', r, .08); }));
      g.add(inst(G('onroot', function () { var s = new T.ConeGeometry(.35, .5, 8); return s; }), C.M('onrootm', function () { return new T.MeshStandardMaterial({ color: 0xE8D7B0, roughness: .8 }); }), n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + .15, p[2]); D.rotation.x = Math.PI; return null; }));
      return;
    }
    if (sh === 'potato') {
      mat = C.M('pot', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, map: speckTex('#C7A268', 600, .3, 2.2), bumpMap: speckTex('#C7A268', 600, .3, 2.2), bumpScale: .8, roughness: .85, envMapIntensity: .2 }); });
      g.add(inst(G('potg', function () { return noiseSphere(9, .07, 24, 16); }), mat, n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * .7, p[2]); D.rotation.y = r() * PI2; D.scale.set(rad * (1.1 + r() * .15), rad * .72, rad * (.82 + r() * .12)); return jit('#FFFFFF', r, .1); })); return;
    }
    if (sh === 'lemon') {
      mat = C.M('lem', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, map: speckTex('#EBD23A', 700, .1, 1.2), roughness: .45, envMapIntensity: .7 }); });
      g.add(inst(lemonGeo(), mat, n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * .74, p[2]); D.rotation.set(0, r() * PI2, Math.PI / 2); D.scale.set(rad * .85, rad * 1.12, rad * .85); return null; })); return;
    }
    if (sh === 'egg') { g.add(inst(G('egg', function () { var s = new T.SphereGeometry(1, 20, 14); s.scale(.8, 1, .8); return s; }), C.M('eggm', function () { return new T.MeshStandardMaterial({ color: 0xE9D3B0, roughness: .5 }); }), n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * .74, p[2]); D.rotation.set(Math.PI / 2, 0, r() * PI2); D.scale.setScalar(rad * 1.0); return jit('#FFFFFF', r, .06); })); return; }
    if (sh === 'carrot') { g.add(inst(G('carr', function () { var s = new T.CylinderGeometry(.5, .08, 1, 10); s.rotateZ(Math.PI / 2); return s; }), C.M('carm', function () { return new T.MeshStandardMaterial({ color: 0xE8792A, roughness: .55, envMapIntensity: .5 }); }), n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + 1, p[2]); D.rotation.y = r() * PI2; D.scale.set(10, 1.6, 1.6); return jit('#FFFFFF', r, .08); })); return; }
    if (sh === 'cauli') {
      var cm = C.M('cau', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, map: speckTex('#F2EBD8', 900, .25, 2.2), bumpMap: speckTex('#F2EBD8', 900, .25, 2.2), bumpScale: 1.2, roughness: .85 }); });
      var cn = clamp(18 + n * 4, 18, 40), cg = G('cfl', function () { return noiseSphere(3, .1, 14, 10); });
      g.add(inst(cg, cm, cn, function (i2, D) { var a = r() * PI2, k = Math.sqrt(r()), hh = Math.sqrt(Math.max(0, 1 - k * k)); D.position.set(Math.cos(a) * k * rad * .8, rad * .55 + hh * rad * .85, Math.sin(a) * k * rad * .8); D.scale.setScalar(rad * (.26 + r() * .1)); return jit('#FFFFFF', r, .06); }));
      var cs = mk(G('cst', function () { return new T.CylinderGeometry(.9, 1.2, 1.6, 10); }), C.M('cstm', function () { return new T.MeshStandardMaterial({ color: 0xDCD8B0, roughness: .8 }); })); cs.position.y = .8; g.add(cs);
      g.add(inst(leafGeo('cori'), C.M('cleaf', function () { return new T.MeshStandardMaterial({ map: leafTex('#6A9A48'), side: T.DoubleSide, roughness: .6 }); }), 5, function (i2, D) { var a = i2 / 5 * PI2; D.position.set(Math.cos(a) * rad * .6, 1.2, Math.sin(a) * rad * .6); D.rotation.set(0, -a, .1); D.scale.setScalar(rad * .8); return null; })); return;
    }
    // generic: tinted rounded produce
    var col = (it && it.color) || m.ing.color || '#C9A36A';
    g.add(inst(G('gensp', function () { return new T.SphereGeometry(1, 18, 14); }), C.M('gen' + col, function () { return new T.MeshStandardMaterial({ color: col, roughness: .55, envMapIntensity: .5 }); }), n, function (i2, D) { var p = ringPos(i2, n, nat, d.d); D.position.set(p[0], p[1] + rad * .8, p[2]); D.scale.set(rad, rad * .8, rad); return jit('#FFFFFF', r, .08); }));
  };

  B.aroma = function (g, d, m, r, C) {
    var sh = d.shape, n = d.n, R = d.d * .5, i;
    if (sh === 'garlic') {
      var gm = C.M('garm', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, map: speckTex('#F1E6DC', 260, .12, 3), roughness: .55, envMapIntensity: .5 }); }), nb = m.q >= 5 ? 1 : 0, ncl = nb ? Math.min(6, n) : n;
      if (nb) { var b = mk(garlicGeo(), gm); b.scale.set(2.5, 2.2, 2.5); b.position.set(-R * .15, 1.9, -R * .2); b.rotation.y = r() * 6; g.add(b); var rt = mk(G('grt', function () { return new T.CylinderGeometry(.5, .3, .35, 8); }), C.M('grtm', function () { return new T.MeshStandardMaterial({ color: 0xC9B48C, roughness: .9 }); })); rt.position.set(-R * .15, .1, -R * .2); g.add(rt); }
      g.add(inst(cloveGeo(), gm, ncl, function (i2, D) { var a = i2 * 2.1 + r(), rr = nb ? R * .55 : R * .35 * Math.sqrt(i2 + 1) / Math.sqrt(ncl); D.position.set(Math.cos(a) * rr * (nb ? 1 : 1) + (nb ? R * .25 : 0), .7, Math.sin(a) * rr + (nb ? R * .35 : 0)); D.rotation.set(0, r() * PI2, (r() - .5) * .3); D.scale.setScalar(1.9 + r() * .4); return jit('#FFFFFF', r, .05); }));
      return;
    }
    if (sh === 'ginger') {
      var jm = C.M('gin', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, map: speckTex('#C8A06A', 500, .25, 2), roughness: .8, envMapIntensity: .2 }); }), lump = G('lump', function () { return noiseSphere(14, .12, 14, 10); });
      for (i = 0; i < Math.min(n, 3); i++) { var gg = new T.Group(), parts = [[0, 0, 0, 3, 1.15, 1.2], [2.9, .2, .6, 1.9, .95, 1], [-2.5, .1, -.7, 1.8, .95, 1.05], [.4, .3, -1.9, 1.3, .9, 1.0]];
        parts.forEach(function (q) { var l = mk(lump, jm); l.position.set(q[0], q[4] * .9 + q[1], q[2]); l.scale.set(q[3], q[4], q[5]); l.rotation.y = r() * 6; gg.add(l); });
        gg.position.set((i - (Math.min(n, 3) - 1) / 2) * 0, 0, (i - 1) * 3.4 + 0); gg.rotation.y = i * 1.1 + r(); gg.scale.setScalar(Math.max(.6, 1 - .08 * n)); g.add(gg); }
      return;
    }
    d.nat = NATFB(sh); d.n = Math.min(d.n, 5); B.whole(g, d, m, r, C);
  };
  function NATFB(sh) { return 5.5; }

  B.pile = function (g, d, m, r, C) {
    var sh = d.shape, ing = m.ing, it = m.it, prep = ing.prep, R = d.d * .5 * .95, gm = d.grams, kind = 'cube', size, col, n, mat;
    var PC = { onion: ['#EADBD2', 'ring'], tomato: ['#D2381F', 'cube'], potato: ['#E6CF86', 'cube'], carrot: ['#E8792A', 'cube'], chicken: ['#E6A996', 'cube'], paneer: ['#F8F3E1', 'cube'], peas: ['#6BAE45', 'ball'], cauli: ['#F2EBD8', 'cube'], chana: ['#E3C88E', 'ball'], lemon: ['#EFD84A', 'cube'] };
    var pc = PC[sh] || [(it && it.color) || ing.color || '#C9B38A', 'cube']; col = pc[0]; kind = pc[1]; if (kind === 'ring' && prep !== 'sliced') kind = 'cube';
    if (sh === 'onion' && prep !== 'sliced') col = '#F1E6DE';
    size = { chicken: 2.2, paneer: 2.0, potato: 2.0, tomato: 1.5, onion: 1.0, carrot: 1.1 }[sh] || 1.5; if (kind === 'ball') size = .6; if (kind === 'ring') size = 2.3;
    var pm = { chicken: 14, paneer: 8, potato: 10, tomato: 3, onion: 1, carrot: 1.5, peas: .4 }[sh] || 3; if (kind === 'ring') pm = 6;
    n = clamp(Math.round(gm / pm), 14, kind === 'ball' ? 160 : 110);
    var geo = kind === 'ring' ? G('ringg', function () { var t = new T.TorusGeometry(1, .14, 6, 18); t.rotateX(Math.PI / 2); return t; }) : kind === 'ball' ? G('ballg', function () { return new T.SphereGeometry(1, 8, 6); }) : roundBox('p');
    var sheen = sh === 'chicken' || sh === 'paneer' ? .4 : .6;
    mat = C.M('pile' + col + kind, function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: sheen, envMapIntensity: .6 }); });
    var Hd = R * .55;
    g.add(inst(geo, mat, n, function (i, D) {
      var u = Math.sqrt(r()) * R * .93, th = r() * PI2, hh = Hd * Math.pow(Math.max(0, 1 - (u / R) * (u / R)), .55), s = size * (.8 + r() * .4);
      D.position.set(Math.cos(th) * u, hh * (.35 + .65 * r()) + s * .45, Math.sin(th) * u);
      if (kind === 'ring') { D.rotation.set((r() - .5) * .8, r() * PI2, (r() - .5) * .8); D.scale.setScalar(s * .75); } else { D.rotation.set(r() * 3, r() * 3, r() * 3); if (kind === 'ball') D.scale.setScalar(s); else D.scale.set(s, s * (.7 + r() * .3), s * (.8 + r() * .3)); }
      return jit(col, r, .07);
    }));
  };

  B.leafy = function (g, d, m, r, C) {
    var R = d.d * .5, n = clamp(Math.round(d.grams / 14), 16, 60), lm = C.M('spl', function () { return new T.MeshStandardMaterial({ map: leafTex('#2F6B2A'), side: T.DoubleSide, roughness: .45, envMapIntensity: .7 }); });
    g.add(inst(leafGeo('spin'), lm, n, function (i, D) { var u = Math.sqrt(r()) * R * .8, th = r() * PI2, hh = (R * .35) * (1 - (u / R) * (u / R)); D.position.set(Math.cos(th) * u, .25 + hh * r() + i * .018, Math.sin(th) * u); D.rotation.set(0, r() * PI2, (r() - .5) * .5, 'YXZ'); D.scale.setScalar(R * (.55 + r() * .3)); return jit('#FFFFFF', r, .15); }));
  };

  B.dry = function (g, d, m, r, C) {
    var ing = m.ing, it = m.it, R = d.d * .5, nm = (ing.name + ' ' + (it ? it.id : '')).toLowerCase(), col = (it && it.color) || '#E2B25E', h = R * .55 + .9;
    var gm = C.M('wb', function () { var mm = new T.MeshStandardMaterial({ roughness: .6, envMapIntensity: .45, side: T.DoubleSide }); C.applyMaps(mm, 'wood049', 1); mm.color.setRGB(1.2, .86, .6); return mm; });
    g.add(mk(bowlGeo(R, h), gm));
    var level = h * .78, ri = R * .88, mh = Math.max(.7, ri * .32), kind = /rice|basmati|poha/.test(nm) ? 'rice' : /dal|lentil|moong|masoor|toor|urad/.test(nm) ? 'lens' : /chana|chick|rajma|bean|kabuli/.test(nm) ? 'ball' : 'flour';
    if (kind === 'flour') { var hp = mk(domeGeo(7), heapMat(C, col)); hp.scale.set(ri, mh, ri); hp.position.y = level; g.add(hp); return; }
    var n = 340, P = heapPoints(r, n, ri, level - .05, mh, .1), geo = kind === 'rice' ? G('grice', function () { var s = new T.SphereGeometry(1, 6, 4); s.scale(.62, .17, .17); return s; }) : kind === 'lens' ? G('glens', function () { var s = new T.SphereGeometry(1, 7, 5); s.scale(.3, .14, .3); return s; }) : G('gball', function () { return new T.SphereGeometry(.56, 8, 6); });
    g.add(inst(geo, C.M('grain', function () { return new T.MeshStandardMaterial({ color: 0xFFFFFF, roughness: .5, envMapIntensity: .4 }); }), n, function (i, D) { D.position.set(P[i][0], P[i][1], P[i][2]); D.rotation.set((r() - .5) * .6, r() * PI2, (r() - .5) * .6); if (kind === 'ball') D.scale.setScalar(.9 + r() * .25); return jit(col, r, .12); }));
    var base = mk(G('gbase', function () { var s = new T.CircleGeometry(1, 28); s.rotateX(-Math.PI / 2); return s; }), heapMat(C, col)); base.scale.set(ri * .97, 1, ri * .97); base.position.y = level - .15; g.add(base);
  };

  B.creamy = function (g, d, m, r, C) {
    var ing = m.ing, R = d.d * .5, nm = ing.name.toLowerCase(), ghee = /ghee|butter/.test(nm), col = ghee ? '#EDBB44' : ing.prep === 'paste' ? '#C9BE7A' : '#F7F2E6', style = ghee ? 4 : Math.floor(r() * 3);
    var h = R * .5 + .9, bw = addBowl(g, C, R, style === 4 ? 1 : style), level = h * .72, ri = R * .86;
    var cm = C.M('crm' + col, function () { return new T.MeshStandardMaterial({ color: col, roughness: ghee ? .28 : .35, envMapIntensity: .8 }); });
    var hp = mk(domeGeo(2), cm); hp.scale.set(ri, ghee ? .35 : Math.max(.55, ri * .22), ri); hp.position.y = level; g.add(hp);
    if (!ghee) { var sw = mk(G('swirl', function () { return new T.TorusGeometry(1, .09, 6, 28); }), cm); sw.rotation.x = Math.PI / 2; sw.scale.set(ri * .5, ri * .5, 1); sw.position.y = level + Math.max(.55, ri * .22) * .95; g.add(sw); }
  };

  B.jug = function (g, d, m, r, C) {
    var ing = m.ing, it = m.it, R = d.d * .36, hh = 6.6, glass = /milk|water|juice/i.test(ing.name), ml = Math.max(1, d.ml), lvl = clamp(ml / 240, .16, .86) * hh, col = glass ? '#F8F6F0' : /ghee/i.test(ing.name) ? '#EDBB44' : it && it.id === 'mustard' ? '#D9A62B' : '#E6AE2C';
    var gm = C.M('glass', function () { return new T.MeshPhysicalMaterial({ color: 0xDDEBEA, transparent: true, opacity: .26, roughness: .04, metalness: 0, side: T.DoubleSide, envMapIntensity: 1.6, depthWrite: false }); });
    var pts = [[.001, 0], [R * .98, 0], [R, .15], [R, hh], [R * 1.06, hh + .1], [R * 1.02, hh]].map(function (q) { return new T.Vector2(q[0], q[1]); });
    var jg = G('jug' + R.toFixed(1), function () { return new T.LatheGeometry(pts, 32); }); var jm = mk(jg, gm, false); jm.renderOrder = 2; g.add(jm);
    var lm = C.M('liq' + col, function () { return new T.MeshPhysicalMaterial({ color: col, transparent: true, opacity: .92, roughness: .08, clearcoat: 1, envMapIntensity: 1.4 }); });
    var lq = mk(new T.CylinderGeometry(R * .93, R * .93, lvl, 32), lm); lq.geometry.userData.own = true; lq.position.y = lvl / 2 + .12; g.add(lq);
    var hd = mk(G('jhandle', function () { return new T.TorusGeometry(1, .13, 8, 20, Math.PI); }), C.M('jhm', function () { return new T.MeshPhysicalMaterial({ color: 0xDDEBEA, transparent: true, opacity: .5, roughness: .1, envMapIntensity: 1.2 }); }), false);
    hd.scale.set(R * .5, R * .62, 1); hd.rotation.set(0, 0, Math.PI * .5); hd.position.set(R * 1.0, hh * .55, 0); hd.rotation.y = Math.PI / 2; hd.rotation.set(Math.PI / 2, 0, 0); hd.rotation.z = 0; hd.position.set(R * 1.3, hh * .5, 0); hd.rotation.set(0, 0, -Math.PI / 2 + Math.PI); g.add(hd);
    for (var k = 1; k <= 3; k++) { var tk = mk(G('tick', function () { return new T.BoxGeometry(.9, .06, .09); }), C.M('tickm', function () { return new T.MeshBasicMaterial({ color: 0x6A5A40, transparent: true, opacity: .7 }); }), false); tk.position.set(0, hh * k / 4 * .98, R * .985); tk.rotation.y = 0; g.add(tk); }
    g.rotation.y = 0;
  };
  B.glass = B.jug;

  B.lemon = function (g, d, m, r, C) {
    var n = d.n, rad = 2.9, dd = d.d;
    var dm = C.M('lemd', function () { return new T.MeshStandardMaterial({ color: 0xE9D13A, roughness: .45, envMapIntensity: .6 }); }), fm = C.M('lemf', function () { return new T.MeshStandardMaterial({ map: sliceTex('lemon'), roughness: .3, envMapIntensity: .8 }); });
    var dome = G('lhalf', function () { return new T.SphereGeometry(1, 20, 10, 0, PI2, Math.PI / 2, Math.PI / 2); }), face = G('lface', function () { var s = new T.CircleGeometry(1, 24); s.rotateX(-Math.PI / 2); return s; });
    function P(i) { var rr = (dd * .5 - rad) * Math.sqrt((i + .5) / n), a = i * 2.4; return [Math.cos(a) * rr, Math.sin(a) * rr, r() * 6]; }
    var pos = []; for (var i = 0; i < n; i++) pos.push(P(i));
    g.add(inst(dome, dm, n, function (i2, D) { D.position.set(pos[i2][0], rad * .7, pos[i2][1]); D.rotation.y = pos[i2][2]; D.scale.set(rad, rad * .7, rad * .88); return null; }));
    g.add(inst(face, fm, n, function (i2, D) { D.position.set(pos[i2][0], rad * .7, pos[i2][1]); D.rotation.y = pos[i2][2]; D.scale.set(rad * .985, 1, rad * .865); return null; }));
  };

  // ---------- supplied glTF models (window.WCModels) swapped in for the stylised meshes; the procedural meshes stay when a model is missing ----------
  var WM = window.WCModels;
  function mdlSwap(g, procs, key, mkList, after) {
    if (!WM) return;
    WM.getModel(key, { pr: 3 }).then(function (m) {
      if (!m) return null; var list = mkList(m.userData.size); if (!list.length) return null;
      return WM.cluster(key, list, { center: true, pr: 3 });
    }).then(function (c) {
      if (!c) return; c.scale.setScalar(100); procs.forEach(function (p) { p.visible = false; }); g.add(c);
      c.traverse(function (n) { if (n.isMesh) n.userData.key = g.userData.key; }); if (after) after(c); WM.kick();
    });
  }
  var NAME_MODEL = [[/avocado/, 'food_avocado_01', 0], [/apple/, 'food_apple_01', 0], [/\blime\b|nimbu/, 'food_lime_01', 1], [/kiwi/, 'food_kiwi_01', 0], [/pomegranate|anar/, 'food_pomegranate_01', 0], [/\bpears?\b/, 'food_pears_asian_01', 0], [/sweet potato|shakarkand/, 'sweet_potato', 1], [/lemon/, 'lemon', 1], [/yellow onion|onion/, 'yellow_onion', 0]];
  var Bwhole = B.whole;
  B.whole = function (g, d, m, r, C) {
    var k0 = g.children.length; Bwhole(g, d, m, r, C); if (!WM) return;
    var procs = g.children.slice(k0), nm = ((m.ing && m.ing.name) || '').toLowerCase() + ' ' + (d.shape || ''), n = d.n, nat = d.nat, spec = null, i;
    if (/red/.test(nm) && /onion/.test(nm)) return;
    if (d.shape === 'onion') spec = ['yellow_onion', 0]; else if (d.shape === 'lemon') spec = ['lemon', 1];
    else for (i = 0; i < NAME_MODEL.length && !spec; i++) if (NAME_MODEL[i][0].test(nm) && d.shape !== 'tomato' && d.shape !== 'cauli' && d.shape !== 'carrot' && d.shape !== 'egg' && !(d.shape === 'potato' && NAME_MODEL[i][1] !== 'sweet_potato')) spec = [NAME_MODEL[i][1], NAME_MODEL[i][2]];
    if (!spec) return;
    mdlSwap(g, procs, spec[0], function (sz) {
      var out = [], s0 = nat / (Math.max(sz.x, sz.z) * 100) * (spec[1] ? 1.15 : 1);
      if (spec[0] === 'sweet_potato' || spec[0] === 'lemon' || spec[0] === 'food_lime_01') s0 = nat * 1.25 / (sz.y * 100);
      for (i = 0; i < n; i++) {
        var p = ringPos(i, n, nat, d.d), s = s0 * (.94 + r() * .12), e = { x: p[0] / 100, z: p[2] / 100, s: s, ry: r() * 6.28 };
        if (spec[1]) { e.rz = Math.PI / 2 + (r() - .5) * .25; e.y = p[1] / 100 + sz.x * s * .5 + .0003; } else { e.rx = (r() - .5) * .2; e.rz = (r() - .5) * .2; e.y = p[1] / 100 + sz.y * s * .5 + .0003; }
        out.push(e);
      }
      return out;
    });
  };
  var Baroma = B.aroma;
  B.aroma = function (g, d, m, r, C) {
    var k0 = g.children.length; Baroma(g, d, m, r, C); if (!WM || d.shape !== 'ginger') return;
    var procs = g.children.slice(k0), n = Math.min(d.n, 3);
    mdlSwap(g, procs, 'food_ginger_01', function (sz) {
      var out = [], sc = Math.max(.6, 1 - .08 * d.n) * 8.5 / (Math.max(sz.x, sz.z) * 100);
      for (var i = 0; i < n; i++) out.push({ x: 0, z: (i - 1) * 3.4 / 100, y: sz.y * sc * .5 + .0003, s: sc, ry: i * 1.1 + r() });
      return out;
    });
  };
  var Bdry = B.dry;
  B.dry = function (g, d, m, r, C) {   // dry goods sit in a real wooden bowl
    var k0 = g.children.length; Bdry(g, d, m, r, C); if (!WM || !g.children[k0]) return;
    var bowl = g.children[k0], R = d.d * .5, h = R * .55 + .9;
    WM.getModel('wooden_bowl_02', { pr: 3 }).then(function (o) {
      if (!o) return; var sz = o.userData.size; o.scale.set(2 * R / (sz.x * 100) * 100, h / (sz.y * 100) * 100, 2 * R / (sz.z * 100) * 100);
      o.scale.multiplyScalar(1); bowl.visible = false; g.add(o); o.traverse(function (n) { if (n.isMesh) n.userData.key = g.userData.key; }); WM.kick();
    });
  };

  // ---------- props: knife, wooden spoon, mortar and pestle ----------
  B._props = function (pg, b, layout, C, sc) {
    var M = sc.M, hasGround = layout.items.some(function (i) { return i.desc.prep === 'paste' || i.desc.type === 'spice'; }), env = C.env();
    // knife along the bottom edge of the board
    var bl = new T.Shape(); bl.moveTo(0, .15); bl.quadraticCurveTo(7, 1.9, 17, 1.7); bl.lineTo(17, -1.7); bl.quadraticCurveTo(6, -1.8, 0, .15);
    var bg = new T.ExtrudeGeometry(bl, { depth: .12, bevelEnabled: true, bevelThickness: .03, bevelSize: .05, bevelSegments: 1 }); bg.rotateX(-Math.PI / 2); bg.userData.own = true;
    var blade = new T.Mesh(bg, new T.MeshStandardMaterial({ color: 0xDADCE0, metalness: env ? 1 : .55, roughness: .26, envMapIntensity: 1.3 })); blade.castShadow = true; blade.receiveShadow = true; blade.material.userData.own = true;
    var hs = new T.Shape(); hs.moveTo(17, -1.15); hs.lineTo(24, -1.35); hs.quadraticCurveTo(28.5, -1.4, 28.5, 0); hs.quadraticCurveTo(28.5, 1.4, 24, 1.35); hs.lineTo(17, 1.15); hs.closePath();
    var hg = new T.ExtrudeGeometry(hs, { depth: 1.0, bevelEnabled: true, bevelThickness: .25, bevelSize: .25, bevelSegments: 2 }); hg.rotateX(-Math.PI / 2); hg.userData.own = true;
    var handle = new T.Mesh(hg, new T.MeshStandardMaterial({ color: 0x1C1A19, roughness: .42, envMapIntensity: .5 })); handle.castShadow = true; handle.material.userData.own = true;
    var kg = new T.Group(); kg.add(blade, handle); [19.2, 22.2, 25.2].forEach(function (x) { var rv = new T.Mesh(new T.CylinderGeometry(.34, .34, .08, 12), new T.MeshStandardMaterial({ color: 0xC9A24A, metalness: .9, roughness: .3 })); rv.geometry.userData.own = true; rv.material.userData.own = true; rv.position.set(x, 1.52, 0); kg.add(rv); });
    blade.position.y = .02; kg.position.set(b.cx - b.w / 2 + 6.5, BT, b.cz + b.h / 2 - 2.6); kg.rotation.y = -.06; pg.add(kg);
    // wooden spoon on the right margin
    var sp = new T.Group(), spm = new T.MeshStandardMaterial({ roughness: .7, envMapIntensity: .3 }); C.applyMaps(spm, 'wood035', 1); spm.color.setRGB(1.3, 1.0, .8); spm.userData.own = true;
    var bs = new T.Shape(); bs.absellipse(3.5, 0, 3.6, 2.5, 0, PI2, false); var bgeo = new T.ExtrudeGeometry(bs, { depth: .7, bevelEnabled: true, bevelThickness: .25, bevelSize: .25, bevelSegments: 2 }); bgeo.rotateX(-Math.PI / 2); bgeo.userData.own = true;
    var hs2 = new T.Shape(); hs2.moveTo(6, -.55); hs2.lineTo(23, -.75); hs2.quadraticCurveTo(24.6, 0, 23, .75); hs2.lineTo(6, .55); hs2.closePath();
    var hg2 = new T.ExtrudeGeometry(hs2, { depth: .6, bevelEnabled: true, bevelThickness: .2, bevelSize: .15, bevelSegments: 2 }); hg2.rotateX(-Math.PI / 2); hg2.userData.own = true;
    var s1 = new T.Mesh(bgeo, spm), s2 = new T.Mesh(hg2, spm); s1.castShadow = s2.castShadow = true; s1.receiveShadow = s2.receiveShadow = true; sp.add(s1, s2);
    var cav = new T.Mesh(new T.CircleGeometry(1, 24), new T.MeshStandardMaterial({ color: 0x4A3220, roughness: .9 })); cav.geometry.userData.own = true; cav.material.userData.own = true; cav.rotation.x = -Math.PI / 2; cav.scale.set(2.9, 1.9, 1); cav.position.set(3.5, 1.02, 0); cav.scale.set(2.6, 1.7, 1); sp.add(cav);
    var mrg = layout.W / 2 - (b.cx + b.w / 2); sp.position.set(b.cx + b.w / 2 + mrg / 2 + 1, 0, b.cz + 12); sp.rotation.y = Math.PI / 2 + .1; pg.add(sp);
    if (window.WCModels) {
      var spx = sp.position.x, spz = sp.position.z - 12, spry = sp.rotation.y;
      window.WCModels.getModel('wooden_spoon', { pr: 3 }).then(function (o) {
        if (!o || !sp.parent) return; o.scale.setScalar(100); o.position.set(spx, 0, spz); o.rotation.y = Math.PI + .1; sp.visible = false; pg.add(o); window.WCModels.kick();
      });
      if (mrg > 11) window.WCModels.getModel('brass_pot_02', { pr: 4 }).then(function (o) {
        if (!o || !pg.parent) return; o.scale.setScalar(100 * Math.min(.6, (mrg - 2) / 30)); o.position.set(b.cx + b.w / 2 + mrg / 2 + 1, 0, b.cz - 15); o.rotation.y = -.5; pg.add(o); window.WCModels.kick();
      });
    }
    // mortar and pestle on the left margin
    if (hasGround) {
      var mm = new T.MeshStandardMaterial({ roughness: .5, envMapIntensity: .6, side: T.DoubleSide }); C.applyMaps(mm, 'marble', 1); mm.color.setRGB(.95, .93, .88); mm.userData.own = true;
      var R = 3.6, hh = 3.1, pts = [[.001, 0], [R * .6, 0], [R * .78, .5], [R, hh * .8], [R * 1.02, hh], [R * .86, hh], [R * .8, hh * .85], [R * .5, 1.2], [.001, .9]].map(function (q) { return new T.Vector2(q[0], q[1]); });
      var mg = new T.LatheGeometry(pts, 30); mg.userData.own = true; var mo = new T.Mesh(mg, mm); mo.castShadow = true; mo.receiveShadow = true; var mp = new T.Group(); mp.add(mo);
      var pg2 = new T.CylinderGeometry(.9, 1.5, 10, 14); pg2.userData.own = true; var pe = new T.Mesh(pg2, mm); pe.castShadow = true; pe.rotation.z = Math.PI / 2 - .35; pe.position.set(1.8, hh + 1.2, 0); mp.add(pe);
      var ball = new T.Mesh(new T.SphereGeometry(1.5, 14, 10), mm); ball.geometry.userData.own = true; ball.position.set(-2.4, hh + .15, .4); mp.add(ball);
      var lft = b.cx - b.w / 2, hasDry = layout.items.some(function (i) { return i.zone === 'dry'; }), rz = layout.zones.dry; if (!layout.leftFree) { mp.scale.setScalar(.85); mp.position.set(-layout.W / 2 + 3.6, 0, b.cz - 9); } else mp.position.set(-layout.W / 2 + 2 + (layout.W - 4) * .25, 0, rz.z - 1); pg.add(mp);
    }
  };
})();
