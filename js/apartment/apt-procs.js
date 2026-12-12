'use strict';
window.APT = window.APT || {};
// Detailed procedural props (smooth lathe/extrude shapes, canvas textures). APT.procs[kind](it, THREE, M) -> Group.
(function (A) {
  var fontP = null;
  function font() { if (!fontP) { try { var f = new FontFace('AptAmiri', 'url(fonts/amiri-arabic-400-normal.woff2)'); fontP = f.load().then(function (ff) { document.fonts.add(ff); return true; }).catch(function () { return false; }); } catch (e) { fontP = Promise.resolve(false); } } return fontP; }
  function tex(P, w, h, draw) { var c = document.createElement('canvas'); c.width = w; c.height = h; var x = c.getContext('2d'); draw(x, w, h); var t = new P.CanvasTexture(c); t.encoding = P.sRGBEncoding; t.anisotropy = 4; t._c = c; t._d = draw; return t; }
  function box(P, w, h, d, m, x, y, z) { var o = new P.Mesh(new P.BoxGeometry(w, h, d), m); o.position.set(x, y, z); return o; }
  function wood(P, col) { return new P.MeshStandardMaterial({ color: col || 0x5a3920, roughness: 0.55, metalness: 0 }); }
  var P0 = {};

  // framed Arabic calligraphy: it.text (default Bismillah), it.w width in metres
  A.procs = {
    calig: function (it, P) {
      var w = it.w || 0.7, h = w * 0.62, g = new P.Group(), fr = wood(P, 0x3d2614), gold = new P.MeshStandardMaterial({ color: 0xb58a2e, roughness: 0.4, metalness: 0.5 });
      var T = it.text || 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';
      function draw(x, W, H) { x.fillStyle = '#f4ead4'; x.fillRect(0, 0, W, H); x.strokeStyle = '#b58a2e'; x.lineWidth = 6; x.strokeRect(18, 18, W - 36, H - 36); x.fillStyle = '#2b1d10'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl'; x.font = '110px AptAmiri, "Geeza Pro", serif'; x.fillText(T, W / 2, H / 2 + 6, W - 90); }
      var t = tex(P, 1024, 640, draw); font().then(function () { draw(t._c.getContext('2d'), 1024, 640); t.needsUpdate = true; if (A.hubKick) A.hubKick(); });
      var art = new P.Mesh(new P.PlaneGeometry(w, h), new P.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0 })); art.position.z = 0.022; g.add(art);
      var b = 0.045; g.add(box(P, w + 2 * b, b, 0.05, fr, 0, h / 2 + b / 2, 0.02), box(P, w + 2 * b, b, 0.05, fr, 0, -h / 2 - b / 2, 0.02), box(P, b, h, 0.05, fr, -w / 2 - b / 2, 0, 0.02), box(P, b, h, 0.05, fr, w / 2 + b / 2, 0, 0.02));
      g.add(box(P, w + 2 * b, 0.012, 0.012, gold, 0, h / 2 + 0.003, 0.048), box(P, w + 2 * b, 0.012, 0.012, gold, 0, -h / 2 - 0.003, 0.048));
      g.add(box(P, w, h, 0.03, fr, 0, 0, 0)); g.position.y = it.y || 1.5; var o = new P.Group(); o.add(g); return o;
    },
    // prayer rug: woven look with arched mihrab, border and fringe
    mat: function (it, P) {
      var w = it.w || 0.8, l = it.l || 1.3, g = new P.Group(), col = it.col || ['#1f6b4b', '#e2c778'];
      var t = tex(P, 512, 800, function (x, W, H) {
        x.fillStyle = col[0]; x.fillRect(0, 0, W, H); for (var i = 0; i < 6000; i++) { x.fillStyle = 'rgba(255,255,255,' + (Math.random() * 0.06) + ')'; x.fillRect(Math.random() * W, Math.random() * H, 2, 6); }
        x.strokeStyle = col[1]; x.lineWidth = 14; x.strokeRect(26, 26, W - 52, H - 52); x.lineWidth = 4; x.strokeRect(54, 54, W - 108, H - 108);
        x.lineWidth = 8; x.beginPath(); x.moveTo(110, H - 110); x.lineTo(110, 380); x.quadraticCurveTo(110, 150, W / 2, 130); x.quadraticCurveTo(W - 110, 150, W - 110, 380); x.lineTo(W - 110, H - 110); x.stroke();
        x.fillStyle = col[1]; x.beginPath(); x.arc(W / 2, 330, 26, 0, 6.3); x.fill();
        for (var k = 0; k < 7; k++) { x.beginPath(); x.moveTo(W / 2, 150 + k * 14); x.lineTo(W / 2 - 18 - k * 4, 176 + k * 14); x.lineTo(W / 2 + 18 + k * 4, 176 + k * 14); x.closePath(); x.globalAlpha = 0.5; x.fill(); x.globalAlpha = 1; }
      });
      var m = new P.Mesh(new P.BoxGeometry(w, 0.02, l), [0, 1, 2, 3, 4, 5].map(function (i) { return new P.MeshStandardMaterial({ map: i === 2 ? t : null, color: i === 2 ? 0xffffff : 0x174f38, roughness: 0.95, metalness: 0 }); })); m.position.y = 0.014; g.add(m);
      var fm = new P.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 1 });
      for (var s = -1; s <= 1; s += 2) for (var i2 = 0; i2 < 22; i2++) { var f = new P.Mesh(new P.CylinderGeometry(0.003, 0.003, 0.05, 6), fm); f.rotation.x = Math.PI / 2; f.position.set(-w / 2 + 0.02 + i2 * (w - 0.04) / 21, 0.012, s * (l / 2 + 0.025)); g.add(f); }
      return g;
    },
    // folding Quran stand with an open book
    rehal: function (it, P) {
      var g = new P.Group(), wd = wood(P, 0x6b4426), s = it.s || 1;
      function board(ang, z) { var b = box(P, 0.36, 0.30, 0.012, wd, 0, 0.19, z); b.rotation.x = ang; return b; }
      g.add(board(-0.38, 0.05), board(0.38, -0.05));
      var pg = tex(P, 512, 360, function (x, W, H) { x.fillStyle = '#f6efdc'; x.fillRect(0, 0, W, H); x.strokeStyle = '#b58a2e'; x.lineWidth = 4; x.strokeRect(14, 14, W / 2 - 24, H - 28); x.strokeRect(W / 2 + 10, 14, W / 2 - 24, H - 28); x.fillStyle = '#3a2a18'; for (var i = 0; i < 9; i++) { x.fillRect(34, 40 + i * 30, W / 2 - 64, 3); x.fillRect(W / 2 + 30, 40 + i * 30, W / 2 - 64, 3); } x.fillStyle = '#d9cdae'; x.fillRect(W / 2 - 2, 14, 4, H - 28); });
      var book = new P.Mesh(new P.PlaneGeometry(0.30, 0.21), new P.MeshStandardMaterial({ map: pg, roughness: 0.9 })); book.position.set(0, 0.2, 0.066); book.rotation.x = -0.38; g.add(book);
      g.add(box(P, 0.04, 0.02, 0.2, wd, -0.12, 0.02, 0), box(P, 0.04, 0.02, 0.2, wd, 0.12, 0.02, 0)); g.scale.setScalar(s); return g;
    },
    // 33-bead tasbih in a loop on the floor/table
    tasbih: function (it, P) {
      var g = new P.Group(), m = new P.MeshStandardMaterial({ color: 0x2a6a58, roughness: 0.25, metalness: 0.1 }), gold = new P.MeshStandardMaterial({ color: 0xb58a2e, roughness: 0.35, metalness: 0.5 });
      var geo = new P.SphereGeometry(0.009, 16, 12);
      for (var i = 0; i < 33; i++) { var a = i / 33 * Math.PI * 2, b = new P.Mesh(geo, m); b.position.set(Math.cos(a) * 0.07, 0.009, Math.sin(a) * 0.05); g.add(b); }
      var tg = new P.Mesh(new P.CylinderGeometry(0.006, 0.01, 0.05, 12), gold); tg.rotation.z = Math.PI / 2; tg.position.set(0.085, 0.009, 0.0); g.add(tg); return g;
    },
    // carved-wood jharokha: arched frame, lattice, small sill, brass finial
    jharokha: function (it, P) {
      var g = new P.Group(), w = it.w || 1.1, h = it.h || 1.8, wd = wood(P, it.col || 0x4a2a14), br = new P.MeshStandardMaterial({ color: 0xb58a2e, roughness: 0.35, metalness: 0.5 });
      var sh = new P.Shape(); sh.moveTo(-w / 2 - 0.12, 0); sh.lineTo(w / 2 + 0.12, 0); sh.lineTo(w / 2 + 0.12, h * 0.62); sh.absarc(0, h * 0.62, w / 2 + 0.12, 0, Math.PI, false); sh.lineTo(-w / 2 - 0.12, 0);
      var hole = new P.Path(); hole.moveTo(-w / 2, 0.08); hole.lineTo(w / 2, 0.08); hole.lineTo(w / 2, h * 0.62); hole.absarc(0, h * 0.62, w / 2, 0, Math.PI, false); hole.lineTo(-w / 2, 0.08); sh.holes.push(hole);
      var fr = new P.Mesh(new P.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 28 }), wd); g.add(fr);
      var gm = new P.MeshStandardMaterial({ color: 0xcfe0e6, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.35 }); var gl = new P.Mesh(new P.PlaneGeometry(w, h * 0.62 + w / 2), gm); gl.position.set(0, (h * 0.62 + w / 2) / 2 + 0.04, 0.05); g.add(gl);
      for (var i = -3; i <= 3; i++) g.add(box(P, 0.014, h * 0.62 + w / 2 - 0.1, 0.02, wd, i * w / 7, (h * 0.62 + w / 2) / 2 + 0.04, 0.1));
      for (var j = 1; j <= 5; j++) g.add(box(P, w, 0.014, 0.02, wd, 0, 0.08 + j * (h * 0.62 - 0.08) / 5, 0.1));
      g.add(box(P, w + 0.5, 0.06, 0.34, wd, 0, 0.0, 0.1)); var fin = new P.Mesh(new P.SphereGeometry(0.035, 16, 12), br); fin.position.set(0, h * 0.62 + w / 2 + 0.14, 0.06); g.add(fin);
      return g;
    },
    // water jug (smooth lathe, glazed) and dates bowl
    jug: function (it, P) {
      var pts = [[0.001, 0], [0.07, 0], [0.095, 0.05], [0.105, 0.12], [0.09, 0.2], [0.055, 0.25], [0.045, 0.29], [0.06, 0.31], [0.055, 0.315], [0.04, 0.3], [0.001, 0.12]].map(function (a) { return new P.Vector2(a[0], a[1]); });
      var m = new P.Mesh(new P.LatheGeometry(pts, 48), new P.MeshStandardMaterial({ color: 0x2f5f7a, roughness: 0.18, metalness: 0, side: P.DoubleSide }));
      var h = new P.Mesh(new P.TorusGeometry(0.07, 0.01, 12, 32, Math.PI), m.material); h.position.set(0.09, 0.19, 0); h.rotation.z = -Math.PI / 2; var g = new P.Group(); g.add(m, h); g.scale.setScalar(it.s || 1); return g;
    },
    dates: function (it, P) {
      var g = new P.Group(), bowl = new P.Mesh(new P.LatheGeometry([[0.001, 0], [0.05, 0], [0.11, 0.05], [0.125, 0.07], [0.12, 0.072], [0.1, 0.055], [0.001, 0.02]].map(function (a) { return new P.Vector2(a[0], a[1]); }), 40), wood(P, 0x7a5030)); bowl.material.side = P.DoubleSide; g.add(bowl);
      var dm = new P.MeshStandardMaterial({ color: 0x4a2a14, roughness: 0.35, metalness: 0 }), geo = new P.SphereGeometry(0.02, 14, 10);
      for (var i = 0; i < 26; i++) { var a = i * 2.4, r = Math.sqrt(i / 26) * 0.085, d = new P.Mesh(geo, dm); d.scale.set(1, 0.7, 0.7); d.position.set(Math.cos(a) * r, 0.045 + (i % 3) * 0.012, Math.sin(a) * r); d.rotation.y = a; g.add(d); }
      g.scale.setScalar(it.s || 1); return g;
    }
  };
})(window.APT);
