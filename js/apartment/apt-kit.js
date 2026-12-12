'use strict';
window.APT = window.APT || {};
// One matching furniture set in the "modern Arab, riad warmth" palette:
// cream plaster, walnut, brass, cream boucle, a touch of terracotta and teal.
// Every piece is built from smooth bevelled shapes. APT.kitProcs[kind](it, THREE) -> Group.
(function (A) {
  var cache = null;
  function noiseTex(P, base, speck, n) {
    var c = document.createElement('canvas'); c.width = c.height = 256; var x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
    for (var i = 0; i < n; i++) { x.fillStyle = speck[i % speck.length]; x.globalAlpha = 0.25; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 0, 6.3); x.fill(); }
    x.globalAlpha = 1; var t = new P.CanvasTexture(c); t.wrapS = t.wrapT = P.RepeatWrapping; t.repeat.set(2, 2); t.encoding = P.sRGBEncoding; t.anisotropy = 4; return t;
  }
  var P = null;
  function mats() {
    if (cache) return cache; var L = new P.TextureLoader();
    function wtex() { var t = L.load('tex/hardwood2_diffuse.jpg'); t.wrapS = t.wrapT = P.RepeatWrapping; t.repeat.set(0.35, 0.35); t.encoding = P.sRGBEncoding; t.anisotropy = 4; return t; }
    cache = {
      walnut: new P.MeshStandardMaterial({ color: 0x4a2f1c, map: wtex(), roughness: 0.5, metalness: 0 }),
      brass: new P.MeshStandardMaterial({ color: 0xc19a4a, roughness: 0.32, metalness: 0.55 }),
      cream: new P.MeshStandardMaterial({ color: 0xf3e8d0, map: noiseTex(P, '#efe6d3', ['#d8ccb4', '#fffaf0', '#cbbf9f'], 2600), roughness: 1, metalness: 0 }),
      plaster: new P.MeshStandardMaterial({ color: 0xe9dcc2, roughness: 0.95, metalness: 0 }),
      terra: new P.MeshStandardMaterial({ color: 0xb4583a, roughness: 0.85, metalness: 0 }),
      stone: new P.MeshStandardMaterial({ color: 0xd9d1c0, roughness: 0.4, metalness: 0 }),
      screen: new P.MeshStandardMaterial({ color: 0x15171a, roughness: 0.15, metalness: 0.3 }),
      glow: new P.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffb860, emissiveIntensity: 0.9, roughness: 0.3, transparent: true, opacity: 0.92 })
    };
    return cache;
  }
  function rshape(w, h, r) { var s = new P.Shape(), x = -w / 2, y = -h / 2; r = Math.min(r, w / 2 - 0.001, h / 2 - 0.001); s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
  // rounded, bevelled box centred on its own origin
  function rb(w, h, d, r, m, x, y, z) {
    var b = Math.min(r, d / 2 - 0.002, 0.04), g = new P.ExtrudeGeometry(rshape(w, h, r), { depth: Math.max(0.002, d - 2 * b), bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - 2 * b) / 2); var o = new P.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); return o;
  }
  function cyl(rt, rb2, h, m, x, y, z, seg) { var o = new P.Mesh(new P.CylinderGeometry(rt, rb2, h, seg || 24), m); o.position.set(x, y, z); return o; }
  function lathe(pts, m, seg) { var o = new P.Mesh(new P.LatheGeometry(pts.map(function (a) { return new P.Vector2(a[0], a[1]); }), seg || 48), m); o.material.side = P.DoubleSide; return o; }
  function leg(m, brass, x, y, z, h) { var g = new P.Group(); g.add(cyl(0.022, 0.014, h, m, 0, h / 2, 0, 16)); g.add(cyl(0.015, 0.015, 0.02, brass, 0, 0.01, 0, 16)); g.position.set(x, y, z); return g; }

  A.kitProcs = {
    sofa: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), W = 2.1, D = 0.92;
      g.add(rb(W - 0.1, 0.1, D - 0.1, 0.03, M.walnut, 0, 0.19, 0));
      g.add(rb(W, 0.22, D, 0.07, M.cream, 0, 0.35, 0));
      g.add(rb(W, 0.5, 0.2, 0.08, M.cream, 0, 0.62, -D / 2 + 0.1));
      g.add(rb(0.22, 0.34, D, 0.07, M.cream, -W / 2 + 0.11, 0.57, 0), rb(0.22, 0.34, D, 0.07, M.cream, W / 2 - 0.11, 0.57, 0));
      [-1, 1].forEach(function (s) { g.add(rb(0.88, 0.14, D - 0.26, 0.06, M.cream, s * 0.45, 0.5, 0.06)); var bk = rb(0.62, 0.38, 0.15, 0.07, M.cream, s * 0.45, 0.72, -D / 2 + 0.3); bk.rotation.x = -0.18; g.add(bk); });
      [[-0.9, -0.38], [0.9, -0.38], [-0.9, 0.38], [0.9, 0.38]].forEach(function (q) { g.add(leg(M.walnut, M.brass, q[0], 0, q[1], 0.14)); });
      g.scale.setScalar(it.s || 1); return g;
    },
    coffee: function (it, p) {
      P = p; var M = mats(), g = new P.Group();
      g.add(lathe([[0.001, 0.4], [0.44, 0.4], [0.46, 0.405], [0.46, 0.44], [0.44, 0.445], [0.001, 0.445]], M.walnut, 56));
      for (var i = 0; i < 3; i++) { var a = i * 2.094 + 0.4, l = leg(M.walnut, M.brass, Math.cos(a) * 0.3, 0, Math.sin(a) * 0.3, 0.4); l.scale.set(1.2, 1, 1.2); g.add(l); }
      var tr = lathe([[0.001, 0.445], [0.2, 0.445], [0.22, 0.455], [0.21, 0.458], [0.001, 0.452]], M.brass, 48); g.add(tr);
      var v = lathe([[0.001, 0.455], [0.035, 0.455], [0.05, 0.5], [0.03, 0.56], [0.02, 0.6], [0.035, 0.63], [0.02, 0.63], [0.015, 0.57], [0.03, 0.5], [0.001, 0.47]], M.brass, 24); v.position.set(0.05, 0, 0); g.add(v);
      g.scale.setScalar(it.s || 1); return g;
    },
    console: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), W = 1.5, D = 0.4;
      g.add(rb(W, 0.05, D, 0.02, M.walnut, 0, 0.6, 0)); g.add(rb(W - 0.06, 0.26, D - 0.04, 0.015, M.walnut, 0, 0.45, 0));
      [-1, 1].forEach(function (s) { g.add(rb(W / 2 - 0.06, 0.2, 0.012, 0.01, M.walnut, s * W / 4, 0.45, D / 2 - 0.016)); var hp = cyl(0.008, 0.008, 0.12, M.brass, s * W / 4, 0.45, D / 2 + 0.01, 10); hp.rotation.z = Math.PI / 2; g.add(hp); });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { g.add(leg(M.walnut, M.brass, q[0] * (W / 2 - 0.08), 0, q[1] * (D / 2 - 0.05), 0.33)); });
      g.scale.setScalar(it.s || 1); return g;
    },
    tv: function (it, p) {
      P = p; var M = mats(), g = new P.Group(); g.add(rb(1.1, 0.64, 0.035, 0.012, M.screen, 0, 0.34, 0)); g.add(cyl(0.02, 0.02, 0.07, M.walnut, 0, 0.035, 0, 12)); g.add(rb(0.34, 0.015, 0.14, 0.005, M.walnut, 0, 0.01, 0)); g.scale.setScalar(it.s || 1); return g;
    },
    // pointed-arch niche in the wall with a brass lantern on a shelf
    niche: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), w = it.w || 0.7, h = it.h || 1.35, sp = w * 0.62;
      var o = new P.Shape(); o.moveTo(-w / 2 - 0.09, 0); o.lineTo(w / 2 + 0.09, 0); o.lineTo(w / 2 + 0.09, h); o.lineTo(-w / 2 - 0.09, h); o.lineTo(-w / 2 - 0.09, 0);
      var a = new P.Path(); a.moveTo(-w / 2, 0.02); a.lineTo(w / 2, 0.02); a.lineTo(w / 2, h * 0.55); a.bezierCurveTo(w / 2, h * 0.75, w * 0.2, h - 0.12, 0, h - 0.03); a.bezierCurveTo(-w * 0.2, h - 0.12, -w / 2, h * 0.75, -w / 2, h * 0.55); a.lineTo(-w / 2, 0.02); o.holes.push(a);
      g.add(new P.Mesh(new P.ExtrudeGeometry(o, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 }), M.plaster));
      var bk = new P.Shape(); bk.moveTo(-w / 2, 0.02); bk.lineTo(w / 2, 0.02); bk.lineTo(w / 2, h * 0.55); bk.bezierCurveTo(w / 2, h * 0.75, w * 0.2, h - 0.12, 0, h - 0.03); bk.bezierCurveTo(-w * 0.2, h - 0.12, -w / 2, h * 0.75, -w / 2, h * 0.55); bk.lineTo(-w / 2, 0.02);
      var back = new P.Mesh(new P.ShapeGeometry(bk, 20), new P.MeshStandardMaterial({ color: 0xc98a62, roughness: 0.95 })); back.position.z = -0.03; g.add(back);
      g.add(rb(w, 0.03, 0.14, 0.01, M.walnut, 0, 0.5, 0.04));
      var lan = new P.Group(); lan.add(lathe([[0.001, 0], [0.05, 0], [0.06, 0.02], [0.001, 0.02]], M.brass, 8)); lan.add(cyl(0.045, 0.045, 0.14, M.glow, 0, 0.09, 0, 8)); lan.add(cyl(0.001, 0.06, 0.05, M.brass, 0, 0.19, 0, 8)); lan.position.set(0, 0.515, 0.05); lan.scale.setScalar(1.3); g.add(lan);
      return g;
    },
    // carved screen: walnut panel with a lattice of round openings over a plaster back
    screen: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), w = it.w || 0.9, h = it.h || 1.7, s = rshape(w, h, 0.03);
      var n = 4, m = 7, dx = (w - 0.16) / (n - 1), dy = (h - 0.2) / (m - 1);
      for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) { var hole = new P.Path(); var cx = -w / 2 + 0.08 + i * dx, cy = -h / 2 + 0.1 + j * dy; hole.absarc(cx, cy, Math.min(dx, dy) * 0.36, 0, Math.PI * 2, true); s.holes.push(hole); }
      var pan = new P.Mesh(new P.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.006, bevelSegments: 1, curveSegments: 14 }), M.walnut); pan.position.set(0, h / 2, 0.02); g.add(pan);
      var bk = new P.Mesh(new P.PlaneGeometry(w, h), M.terra); bk.position.set(0, h / 2, 0.005); g.add(bk);
      g.add(rb(w + 0.04, 0.025, 0.07, 0.01, M.brass, 0, h + 0.012, 0.03)); return g;
    },
    // hanging brass lantern pendant
    pendant: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), drop = it.drop || 0.7;
      g.add(cyl(0.004, 0.004, drop, M.brass, 0, drop / 2 + 0.38, 0, 6));
      g.add(lathe([[0.001, 0.38], [0.02, 0.38], [0.08, 0.34], [0.12, 0.3], [0.001, 0.3]], M.brass, 8));
      g.add(cyl(0.11, 0.09, 0.22, M.glow, 0, 0.19, 0, 8)); 
      [0, 1, 2, 3].forEach(function (i) { var r = cyl(0.007, 0.007, 0.25, M.brass, Math.cos(i * 1.571) * 0.105, 0.19, Math.sin(i * 1.571) * 0.105, 6); g.add(r); });
      g.add(lathe([[0.001, 0.05], [0.09, 0.07], [0.11, 0.08], [0.09, 0.09], [0.001, 0.06]], M.brass, 8));
      g.scale.setScalar(it.s || 1.3); return g;
    },
    rug: function (it, p) {
      P = p; var w = it.w || 2.2, l = it.l || 3.0, g = new P.Group();
      var t = (function () { var c = document.createElement('canvas'); c.width = 512; c.height = 700; var x = c.getContext('2d'); x.fillStyle = '#e7dcc6'; x.fillRect(0, 0, 512, 700); for (var i = 0; i < 9000; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(120,100,70,0.08)' : 'rgba(255,255,255,0.12)'; x.fillRect(Math.random() * 512, Math.random() * 700, 3, 1); }
        x.strokeStyle = '#8a6a44'; x.lineWidth = 10; x.strokeRect(30, 30, 452, 640); x.strokeStyle = '#2f7a78'; x.lineWidth = 4; x.strokeRect(52, 52, 408, 596); x.strokeStyle = '#b4583a'; x.lineWidth = 5; for (var k = 0; k < 3; k++) { var q = 190 - k * 55; x.beginPath(); x.moveTo(256, 350 - q * 1.3); x.lineTo(256 + q, 350); x.lineTo(256, 350 + q * 1.3); x.lineTo(256 - q, 350); x.closePath(); x.stroke(); }
        var tt = new P.CanvasTexture(c); tt.encoding = P.sRGBEncoding; tt.anisotropy = 4; return tt; })();
      var m = new P.Mesh(new P.BoxGeometry(w, 0.018, l), [0, 1, 2, 3, 4, 5].map(function (i) { return new P.MeshStandardMaterial({ map: i === 2 ? t : null, color: i === 2 ? 0xffffff : 0xcbbf9f, roughness: 1 }); })); m.position.y = 0.02; g.add(m); return g;
    },
    // north-wall kitchen run: tall fridge, walnut base cabinets with stone counter, hob, sink tap, upper cabinets
    kitchen: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), x0 = 0.0, bw = 0.6, n = it.n || 5, D = 0.6, H = 0.88;
      var fr = new P.Group(); fr.add(rb(0.72, 1.85, 0.68, 0.03, M.cream, 0, 0.925, 0)); fr.add(rb(0.012, 1.4, 0.03, 0.005, M.brass, 0.3, 1.0, 0.35)); fr.add(rb(0.012, 0.5, 0.03, 0.005, M.brass, 0.3, 0.45, 0.35)); fr.add(rb(0.7, 0.01, 0.01, 0.003, M.walnut, 0, 0.62, 0.345)); fr.position.set(0.0, 0, 0); g.add(fr);
      var ox = 0.36 + bw / 2 + 0.02;
      for (var i = 0; i < n; i++) {
        var c = new P.Group(), cx = ox + i * bw; c.add(rb(bw - 0.01, H - 0.1, D - 0.05, 0.015, M.walnut, 0, 0.45, 0)); c.add(rb(bw - 0.05, 0.62, 0.015, 0.01, M.walnut, 0, 0.5, D / 2 - 0.02)); c.add(rb(0.012, 0.18, 0.02, 0.005, M.brass, 0, 0.78, D / 2 + 0.005)); c.add(rb(bw - 0.01, 0.1, D - 0.1, 0.01, M.walnut, 0, 0.05, -0.02)); c.position.set(cx, 0, D / 2 + 0.02); g.add(c);
      }
      var L = n * bw; var top = rb(L + 0.02, 0.04, D + 0.03, 0.01, M.stone, ox + (L - bw) / 2, H - 0.02, D / 2 + 0.03); g.add(top);
      var hob = rb(0.5, 0.012, 0.4, 0.01, M.screen, ox + 2 * bw, H + 0.006, D / 2 + 0.02); g.add(hob);
      [[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.08], [0.1, 0.08]].forEach(function (q) { var r = new P.Mesh(new P.TorusGeometry(0.045, 0.004, 8, 24), M.brass); r.rotation.x = Math.PI / 2; r.position.set(ox + 2 * bw + q[0], H + 0.016, D / 2 + 0.02 + q[1]); g.add(r); });
      var sx = ox + 4 * bw; g.add(cyl(0.012, 0.012, 0.26, M.brass, sx, H + 0.15, 0.1, 12)); var arm = cyl(0.01, 0.01, 0.16, M.brass, sx, H + 0.27, 0.18, 12); arm.rotation.x = Math.PI / 2; g.add(arm);
      var basin = lathe([[0.001, H - 0.03], [0.17, H - 0.03], [0.2, H + 0.005], [0.001, H + 0.005]], M.stone, 36); basin.position.set(sx, 0.0, D / 2 + 0.02); g.add(basin);
      for (var j = 0; j < 4; j++) { var u = rb(bw - 0.01, 0.7, 0.34, 0.015, M.cream, 0, 0, 0); u.position.set(ox + (j + 1) * bw, 1.62, 0.19); g.add(u); var hh = rb(0.012, 0.16, 0.02, 0.005, M.brass, ox + (j + 1) * bw, 1.4, 0.375); g.add(hh); }
      var hd = new P.Mesh(new P.CylinderGeometry(0.22, 0.34, 0.3, 4, 1, false), M.brass); hd.rotation.y = Math.PI / 4; hd.position.set(ox + 2 * bw, 1.9, 0.25); hd.scale.set(1, 1, 0.8); g.add(hd);
      var tb = new P.Mesh(new P.PlaneGeometry(L + 0.2, 0.5), new P.MeshStandardMaterial({ color: 0xffffff, map: (function () { var c = document.createElement('canvas'); c.width = 512; c.height = 128; var x = c.getContext('2d'); x.fillStyle = '#eadfc8'; x.fillRect(0, 0, 512, 128); for (var a = 0; a < 8; a++) for (var b = 0; b < 2; b++) { x.fillStyle = (a + b) % 2 ? '#2f7a78' : '#c98a62'; x.beginPath(); x.moveTo(a * 64 + 32, b * 64 + 18); x.lineTo(a * 64 + 46, b * 64 + 32); x.lineTo(a * 64 + 32, b * 64 + 46); x.lineTo(a * 64 + 18, b * 64 + 32); x.fill(); x.strokeStyle = '#d6c8a8'; x.lineWidth = 2; x.strokeRect(a * 64 + 1, b * 64 + 1, 62, 62); } var t = new P.CanvasTexture(c); t.encoding = P.sRGBEncoding; return t; })(), roughness: 0.4 })); tb.position.set(ox + (L - bw) / 2, 1.1, 0.011); g.add(tb);
      return g;
    },
    bed: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), W = 1.6, L = 2.0;
      g.add(rb(W + 0.1, 0.22, L + 0.1, 0.04, M.walnut, 0, 0.21, 0)); g.add(rb(W, 0.22, L, 0.07, M.cream, 0, 0.43, 0.02));
      g.add(rb(W + 0.1, 1.05, 0.08, 0.04, M.walnut, 0, 0.62, -L / 2 - 0.04));
      g.add(rb(W - 0.1, 0.5, 0.06, 0.06, M.cream, 0, 0.78, -L / 2 + 0.01));
      [-1, 1].forEach(function (s2) { var pl = rb(0.62, 0.14, 0.4, 0.07, M.cream, s2 * 0.38, 0.62, -L / 2 + 0.3); pl.rotation.x = -0.25; g.add(pl); });
      var th = rb(W + 0.02, 0.03, 0.55, 0.012, new P.MeshStandardMaterial({ color: 0xc98a62, roughness: 1 }), 0, 0.555, 0.5); g.add(th);
      g.add(rb(W, 0.11, 0.3, 0.05, new P.MeshStandardMaterial({ color: 0x2f7a78, roughness: 1 }), 0, 0.57, 0.78));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { g.add(leg(M.walnut, M.brass, q[0] * (W / 2 + 0.02), 0, q[1] * (L / 2 - 0.05), 0.1)); });
      g.scale.setScalar(it.s || 1); return g;
    },
    nightstand: function (it, p) {
      P = p; var M = mats(), g = new P.Group();
      g.add(rb(0.5, 0.04, 0.4, 0.015, M.walnut, 0, 0.5, 0)); g.add(rb(0.46, 0.3, 0.36, 0.012, M.walnut, 0, 0.32, 0)); g.add(rb(0.4, 0.12, 0.012, 0.008, M.walnut, 0, 0.36, 0.19)); g.add(rb(0.08, 0.01, 0.01, 0.003, M.brass, 0, 0.36, 0.2));
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { g.add(leg(M.walnut, M.brass, q[0] * 0.2, 0, q[1] * 0.15, 0.17)); });
      var lamp = new P.Group(); lamp.add(lathe([[0.001, 0], [0.07, 0], [0.09, 0.05], [0.11, 0.14], [0.08, 0.22], [0.05, 0.26], [0.001, 0.26]], M.brass, 32)); lamp.add(lathe([[0.001, 0.26], [0.06, 0.26], [0.13, 0.36], [0.11, 0.5], [0.07, 0.5], [0.001, 0.4]], M.glow, 24)); lamp.position.set(0, 0.52, 0); g.add(lamp);
      g.scale.setScalar(it.s || 1); return g;
    },
    wardrobe: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), W = 1.8, H = 2.1, D = 0.6;
      g.add(rb(W, H, D, 0.02, M.walnut, 0, H / 2 + 0.06, 0)); g.add(rb(W + 0.04, 0.05, D + 0.04, 0.015, M.walnut, 0, H + 0.085, 0)); g.add(rb(W - 0.1, 0.08, D - 0.1, 0.01, M.walnut, 0, 0.04, -0.02));
      for (var i = 0; i < 3; i++) { var x = -W / 3 + i * W / 3; g.add(rb(W / 3 - 0.03, H - 0.16, 0.014, 0.008, M.walnut, x, H / 2 + 0.06, D / 2 + 0.004)); g.add(rb(0.014, 0.3, 0.02, 0.005, M.brass, x + (i === 1 ? 0.0 : (i === 0 ? 0.2 : -0.2)), 1.1, D / 2 + 0.02)); }
      var ln = new P.Mesh(new P.PlaneGeometry(0.02, H - 0.2), M.brass); ln.position.set(-W / 6, H / 2 + 0.06, D / 2 + 0.013); g.add(ln); var l2 = ln.clone(); l2.position.x = W / 6; g.add(l2);
      g.scale.setScalar(it.s || 1); return g;
    },
    bookshelf: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), W = 1.2, H = 2.0, D = 0.34, cols = ['#8a3b2a', '#2f5a58', '#c19a4a', '#e0d4bb', '#5b3a24', '#a1654a', '#37556b'];
      g.add(rb(0.04, H, D, 0.01, M.walnut, -W / 2, H / 2, 0), rb(0.04, H, D, 0.01, M.walnut, W / 2, H / 2, 0), rb(W + 0.04, 0.04, D, 0.01, M.walnut, 0, H, 0), rb(W, 0.03, D - 0.03, 0.01, M.walnut, 0, 0.06, -0.01));
      g.add(rb(W, H, 0.015, 0.005, M.terra, 0, H / 2, -D / 2 + 0.01));
      for (var r = 0; r < 5; r++) { var y = 0.4 + r * 0.4; g.add(rb(W - 0.02, 0.03, D - 0.02, 0.008, M.walnut, 0, y, 0)); if (r === 4) break; var x = -W / 2 + 0.07; var seed = r * 7 + 3; while (x < W / 2 - 0.15) { var bw = 0.03 + ((seed * 13) % 5) * 0.008, bh = 0.22 + ((seed * 7) % 5) * 0.03; seed++; if (r === 2 && x > 0.1) break; var bk = rb(bw, bh, 0.22, 0.004, new P.MeshStandardMaterial({ color: cols[seed % cols.length], roughness: 0.85 }), x + bw / 2, y + 0.015 + bh / 2, 0); g.add(bk); x += bw + 0.004; } }
      var v = lathe([[0.001, 0], [0.04, 0], [0.06, 0.07], [0.04, 0.16], [0.025, 0.2], [0.04, 0.24], [0.001, 0.24]], M.brass, 24); v.position.set(0.3, 1.215, 0.0); g.add(v);
      g.scale.setScalar(it.s || 1); return g;
    },
    // entrance shoe bench: walnut slatted shelf under a cushioned seat, shoes below
    bench: function (it, p) {
      P = p; var M = mats(), g = new P.Group(), W = 1.3, D = 0.38;
      g.add(rb(W, 0.06, D, 0.02, M.walnut, 0, 0.46, 0)); g.add(rb(W - 0.04, 0.07, D - 0.04, 0.03, M.cream, 0, 0.51, 0));
      g.add(rb(0.04, 0.44, D, 0.01, M.walnut, -W / 2 + 0.03, 0.22, 0), rb(0.04, 0.44, D, 0.01, M.walnut, W / 2 - 0.03, 0.22, 0), rb(W - 0.06, 0.03, D - 0.04, 0.01, M.walnut, 0, 0.16, 0));
      for (var i = 0; i < 6; i++) g.add(rb(0.12, 0.012, D - 0.06, 0.004, M.walnut, -W / 2 + 0.16 + i * 0.2, 0.17, 0));
      var shoe = new P.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.5 });
      [-0.3, 0.1, 0.38].forEach(function (x, k) { var sh = rb(0.11, 0.08, 0.28, 0.04, shoe, x, 0.215, 0); g.add(sh); var sh2 = rb(0.11, 0.08, 0.28, 0.04, shoe, x + 0.14, 0.215, 0); g.add(sh2); });
      g.scale.setScalar(it.s || 1); return g;
    },
    // dining set: pedestal table and four chairs, set as one piece
    dining: function (it, p) {
      P = p; var M = mats(), g = new P.Group();
      g.add(lathe([[0.001, 0.72], [0.56, 0.72], [0.58, 0.725], [0.58, 0.76], [0.56, 0.765], [0.001, 0.765]], M.walnut, 56));
      g.add(lathe([[0.001, 0], [0.2, 0], [0.22, 0.02], [0.08, 0.12], [0.07, 0.6], [0.14, 0.72], [0.001, 0.72]], M.walnut, 32));
      for (var i = 0; i < 4; i++) { var a = i * 1.5708 + 0.785, c = new P.Group(); c.add(rb(0.44, 0.05, 0.44, 0.03, M.cream, 0, 0.45, 0)); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (q) { c.add(leg(M.walnut, M.brass, q[0] * 0.19, 0, q[1] * 0.19, 0.43)); }); c.add(rb(0.44, 0.36, 0.04, 0.03, M.walnut, 0, 0.7, -0.21)); c.position.set(Math.cos(a) * 0.9, 0, Math.sin(a) * 0.9); c.rotation.y = -a - Math.PI / 2; g.add(c); }
      g.scale.setScalar(it.s || 1); return g;
    }
  };
  A.kitReset = function () { cache = null; };
})(window.APT);
