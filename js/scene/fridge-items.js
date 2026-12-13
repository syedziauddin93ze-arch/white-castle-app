/* Fridge item builders and the fridge interior (shelves, drawers, door rack).
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- fridge item builders (same contract as the pantry ones: obj {g, w, h, d, apply(cur)}) ----------
var hitsTo = null, FSC = 1;
function cardPlane(it, w, h) { var m = new THREE.Mesh(G.plane, labelMat(it, w, h, Math.min(.022, h * .3))); m.scale.set(w, h, 1); return m; }
// a name card leaning back at the front of flat things
function nameCard(it, w, x, y, z) { var c = cardPlane(it, w, w * .36); c.position.set(x, y, z); c.rotation.x = -.42; return c; }
function filmMat() { return M.film || (M.film = new THREE.MeshPhongMaterial({ color: 0xFFFFFF, transparent: true, opacity: .2, specular: 0xffffff, shininess: 120, depthWrite: false })); }
function capMat(col) { var k = 'cap' + col; return M[k] || (M[k] = new THREE.MeshPhongMaterial({ color: col, specular: 0x888888, shininess: 50 })); }
function bodyMat(col) { var k = 'bm' + col; return M[k] || (M[k] = new THREE.MeshPhongMaterial({ color: col, specular: 0x666666, shininess: 40, emissive: new THREE.Color(col).multiplyScalar(.12) })); }

function buildJug(it) {
  var g = new THREE.Group(), obj = { it: it, g: g };
  if (it.id === 'juice') {
    var bw = .075, bh = .17;
    g.add(box(bw, bh, bw, bodyMat(it.color), 0, bh / 2, 0));
    var roof = new THREE.Mesh(new THREE.CylinderGeometry(.012, bw * .7071, .05, 4, 1), bodyMat(it.color)); roof.rotation.y = Math.PI / 4; roof.position.y = bh + .025; g.add(roof);
    g.add(cylM(.012, .018, capMat(0xFFF6DA), 0, bh + .045, 0));
    g.add(box(bw * .96, .008, .012, bodyMat(0xE9E4D6), 0, bh + .052, 0)); g.add(box(.01, .026, .01, capMat(0xFFF6DA), 0, bh + .058, 0));
    g.add(box(bw + .002, .003, bw + .002, bodyMat(0xFFFFFF), 0, bh - .004, 0)); g.add(box(bw + .002, .003, bw + .002, bodyMat(0xFFFFFF), 0, .012, 0));
    g.add(box(.003, bh * .96, .004, bodyMat(0xE9E4D6), bw / 2 - .002, bh / 2, bw / 2 + .0005));
    var lab = cardPlane(it, .062, .07); lab.position.set(0, bh * .55, bw / 2 + .0015); g.add(lab);
    var gz = new THREE.Mesh(G.box, new THREE.MeshBasicMaterial({ color: 0xFFF1CC })); gz.position.set(-bw / 2 + .006, .03, bw / 2 + .002); g.add(gz);
    obj.apply = function (cur) { var c = Math.min(cur, 1); gz.visible = c > .01; gz.scale.set(.008, Math.max(.001, .12 * c), .002); gz.position.y = .03 + .06 * c; };
    return finish(obj, g, bw, bh + .06, bw);
  }
  var r = .072, h = .27;
  g.add(mesh(lathe([[0, 0], [r * .9, 0], [r, .012], [r, .17], [r * .86, .205], [r * .5, .238], [r * .42, .252], [r * .42, .262]], 26), M.glass));
  var fill = new THREE.Mesh(G.cyl, fillMat(it.id === 'milk' ? 0xCFDCEC : it.color)); fill.scale.set(r * .93, .001, r * .93); fill.position.y = .014; g.add(fill);
  if (it.id === 'milk') {   // contrast against the bright fridge glass: blue bands, a darker cap, a slate-blue backing disc behind the jug
    [.052, .19].forEach(function (by) { g.add(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.008, r * 1.008, .02, 26, 1, true), capMat(0x2F6EA8))).position.y = by; });
    var bk = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.5, .3), new THREE.MeshBasicMaterial({ color: 0x5E7488, transparent: true, opacity: .34, depthWrite: false })); bk.position.set(0, .15, -r * 1.25); g.add(bk);
  }
  g.add(cylM(r * .46, .034, capMat(it.id === 'milk' ? 0x1F5C9A : 0x3E7CB1), 0, .258, 0)); g.add(cylM(r * .48, .008, capMat(0x2D5C86), 0, .282, 0));
  for (var q = 0; q < 4; q++) { var rg = mesh(new THREE.TorusGeometry(r * .465, .0022, 5, 20), capMat(0x2D5C86), 0, .247 + q * .009, 0); rg.rotation.x = Math.PI / 2; g.add(rg); }
  var nk = mesh(new THREE.TorusGeometry(r * .43, .004, 5, 20), M.glass, 0, .244, 0); nk.rotation.x = Math.PI / 2; g.add(nk);
  var sm = mesh(new THREE.TorusGeometry(r * 1.001, .0018, 4, 28), M.glass, 0, .17, 0); sm.rotation.x = Math.PI / 2; g.add(sm);
  var hd = new THREE.Mesh(new THREE.TorusGeometry(.042, .011, 7, 16, Math.PI), M.glass); hd.position.set(r * .9 + .02, .152, 0); g.add(hd);
  g.add(mesh(arcGeo(r + .003, .09, -48, 96), labelMat(it, .12, .09, .024), 0, .095, 0));
  g.add(mesh(arcGeo(r * 1.012, .13, -64, 8), M.shine, 0, .1, 0));
  obj.apply = function (cur) { var c = Math.min(cur, 1), fh = .175 * c; fill.visible = fh > .003; fill.scale.y = Math.max(fh, .001); };
  return finish(obj, g, r * 2 + .06, .3, r * 2);
}
var SPECK = null;
function speckTex() {
  if (SPECK) return SPECK; var c = document.createElement('canvas'); c.width = 128; c.height = 64; var x = c.getContext('2d'), r = rnd(31), i;
  x.fillStyle = '#fff'; x.fillRect(0, 0, 128, 64); for (i = 0; i < 110; i++) { x.fillStyle = 'rgba(' + (120 + r() * 40 | 0) + ',' + (90 + r() * 30 | 0) + ',60,' + (.25 + r() * .3) + ')'; x.fillRect(r() * 128, r() * 64, 1 + r() * 1.4, 1 + r() * 1.4); }
  x.fillStyle = 'rgba(255,250,235,.0)'; SPECK = new THREE.CanvasTexture(c); SPECK.encoding = THREE.sRGBEncoding; return SPECK;
}
function buildEggs(it) {
  var g = new THREE.Group(), obj = { it: it, g: g }, COLS = 6, ROWS = 5, N = 30, px = .047, pz = .043;
  g.add(box(.3, .02, .245, bodyMat(0xCDBFA3), 0, .01, 0));
  g.add(box(.3, .012, .012, bodyMat(0xB9AA8C), 0, .026, .122)); g.add(box(.3, .012, .012, bodyMat(0xB9AA8C), 0, .026, -.122));
  var eg = new THREE.SphereGeometry(1, 12, 10), dg = new THREE.CylinderGeometry(.02, .017, .006, 12);
  var em = new THREE.InstancedMesh(eg, new THREE.MeshPhongMaterial({ color: it.color, specular: 0x555555, shininess: 40, emissive: 0x2a2418, map: speckTex() }), N);
  var dm = new THREE.InstancedMesh(dg, bodyMat(0x8E7C5C), N);
  var r = rnd(9), i, ci, ri;
  for (i = 0; i < N; i++) {
    ci = i % COLS; ri = Math.floor(i / COLS);
    var x = (ci - (COLS - 1) / 2) * px, z = (ri - (ROWS - 1) / 2) * pz;
    em.setMatrixAt(i, mat4(x, .02 + .022, z, (r() - .5) * .1, r() * 6, (r() - .5) * .1, .019, .025, .019));
    dm.setMatrixAt(i, mat4(x, .0225, z, 0, 0, 0, 1, 1, 1));
  }
  em.frustumCulled = dm.frustumCulled = false; g.add(dm); g.add(em);
  g.add(nameCard(it, .13, 0, .03, .15));
  obj.apply = function (cur) { em.count = Math.max(0, Math.min(N, Math.round(cur * it.cap))); };
  return finish(obj, g, .31, .07, .25);
}
function buildTub(it) {
  var clear = /^(leftover|leftrice|fruitbox)$/.test(it.id), ice = it.id === 'icecream', g = new THREE.Group(), obj = { it: it, g: g };
  var r = ice ? .08 : clamp(.05 * Math.cbrt(it.cap / 500), .046, .072), h = ice ? .12 : r * 1.3;
  var tp = new THREE.CylinderGeometry(r * 1.07, r * .92, h, 28); tp.translate(0, h / 2, 0);
  g.add(new THREE.Mesh(tp, clear ? M.glass : bodyMat(it.color)));
  var fill = null, gauge = null;
  if (clear) { fill = new THREE.Mesh(G.cyl, fillMat(it.color)); fill.position.y = .006; g.add(fill); }
  g.add(cylM(r * 1.1, h * .12, capMat(new THREE.Color(it.lid).getHex()), 0, h, 0));
  var rr = mesh(new THREE.TorusGeometry(r * 1.1, h * .02, 6, 24), capMat(new THREE.Color(it.lid).getHex()), 0, h, 0); rr.rotation.x = Math.PI / 2; g.add(rr);
  var rc = capMat(new THREE.Color(it.lid).getHex()), ib;
  for (ib = 0; ib < 2; ib++) { var rb = mesh(new THREE.TorusGeometry(r * (1.0 + (ib ? -.04 : .04)) + .002, h * .012, 5, 26), clear ? M.glass : bodyMat(it.color), 0, h * (ib ? .16 : .86), 0); rb.rotation.x = Math.PI / 2; g.add(rb); }
  var ft = mesh(new THREE.TorusGeometry(r * .9, h * .02, 5, 22), clear ? M.glass : bodyMat(it.color), 0, h * .02, 0); ft.rotation.x = Math.PI / 2; g.add(ft);
  g.add(cylM(r * .86, h * .03, rc, 0, h + h * .1, 0)); g.add(box(r * .5, h * .035, h * .08, rc, 0, h + h * .12, r * 1.02));
  var lh2 = Math.max(.04, h * .5), lw2 = .085; g.add(mesh(arcGeo(r * 1.0 + .012, lh2, -lw2 / (r * 1.0 + .012) / D2R / 2, lw2 / (r * 1.0 + .012) / D2R), labelMat(it, lw2, lh2, .02), 0, h * .5, 0));
  if (!clear) {
    var gg = new THREE.CylinderGeometry(r * 1.03 + .004, r * .95 + .004, 1, 6, 1, true, 50 * D2R, 12 * D2R); gg.translate(0, .5, 0);
    gauge = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: new THREE.Color(it.lid), side: THREE.DoubleSide })); gauge.position.y = h * .08; g.add(gauge);
  }
  obj.apply = function (cur) {
    var c = Math.min(cur, 1);
    if (fill) { var fh = h * .84 * c; fill.visible = fh > .004; fill.scale.set(r * .93, Math.max(fh, .001), r * .93); }
    if (gauge) { gauge.visible = c > .01; gauge.scale.y = Math.max(.001, h * .78 * c); }
  };
  return finish(obj, g, r * 2.2, h * 1.2, r * 2.2);
}
function buildBlock(it) {
  var dims = { paneer: [.13, .05, .085], butter: [.1, .04, .055], cheese: [.12, .035, .09] }[it.id] || [.12, .045, .08], w = dims[0], h = dims[1], d = dims[2];
  var g = new THREE.Group(), obj = { it: it, g: g };
  var bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(.5, 0, 0);
  var blk = new THREE.Mesh(bg, bodyMat(it.color)); blk.position.set(-w / 2, h / 2, 0); g.add(blk);
  var band = new THREE.Mesh(bg, bodyMat(it.id === 'paneer' ? 0xE9D9A6 : it.id === 'butter' ? 0xE9A23B : 0xD9473B)); band.scale.set(.2, 1.04, 1.04); band.position.set(.4, 0, 0); blk.add(band);
  g.add(nameCard(it, w * .95, 0, h + .01, d / 2 + .02));
  obj.apply = function (cur) { var k = Math.max(.15, Math.min(1, cur)); blk.scale.set(w * k, h, d); };
  return finish(obj, g, w, h + .05, d);
}
// Blender-modelled meat packs (tex/models/meat.glb): vertex-coloured so no textures to load; swapped in when the file arrives
var MEATG = { tried: 0, list: [], src: null };
function meatKind(it) {
  var n = (it.id + ' ' + it.name).toLowerCase();
  if (/ground|mince|keema/.test(n) || it.id === 'beef') return 'mince';
  if (/chicken|tray|thigh|wing/.test(n)) return 'chicken';
  if (/goat|lamb|mutton|chop/.test(n)) return 'chunks';
  if (/tender|fillet/.test(n)) return 'tenderloin';
  return 'steak';
}
function meatUpgrade(o) {
  if (!MEATG.src || o.up) return; var src = MEATG.src[meatKind(o.it)]; if (!src) return; o.up = 1;
  var m = src.clone(); m.material = MEATG.mat; o.base.visible = false; o.fill.visible = false; if (o.fr) o.fr.visible = false;
  o.g.add(m); o.mesh = m; o.apply(o.cur == null ? 1 : o.cur);
}
function meatLoad() {
  if (MEATG.tried || !window.WCModels || /[?&]nobake\b/.test(location.search)) return; MEATG.tried = 1;
  WCModels.init().then(function (ok) {
    if (!ok || !THREE.GLTFLoader) return;
    new THREE.GLTFLoader().load('tex/models/meat.glb', function (g) {
      MEATG.src = {}; MEATG.mat = new THREE.MeshPhongMaterial({ vertexColors: true, color: 0x7E7E7E, specular: 0x2a2a2a, shininess: 40 });
      g.scene.traverse(function (o) { if (o.isMesh) MEATG.src[o.name.replace(/\.\d+$/, '')] = o; });
      MEATG.list.forEach(meatUpgrade); if (typeof dirty !== 'undefined') dirty = true;
    }, undefined, function () { });
  });
}
function buildMeat(it) {
  var frozen = it.id === 'frozenbeef', g = new THREE.Group(), obj = { it: it, g: g }, w = .2, d = .14;
  var base = box(w, .026, d, bodyMat(0xF2EFE8), 0, .013, 0); g.add(base);
  var bg = new THREE.BoxGeometry(1, 1, 1); bg.translate(.5, 0, 0);
  var meat = new THREE.Mesh(bg, bodyMat(it.color)); meat.position.set(-w / 2 + .012, .026 + .018, 0); g.add(meat);
  var fr = null;
  if (frozen) { fr = new THREE.Mesh(bg, new THREE.MeshPhongMaterial({ color: 0xEAF4FA, transparent: true, opacity: .55, depthWrite: false })); fr.position.copy(meat.position); fr.position.y += .004; g.add(fr); }
  var film = new THREE.Mesh(G.box, filmMat()); film.scale.set(w + .004, .06, d + .004); film.position.y = .026 + .03; g.add(film);
  g.add(nameCard(it, .12, 0, .022, d / 2 + .03));
  obj.base = base; obj.fill = meat; obj.fr = fr; MEATG.list.push(obj); meatLoad(); meatUpgrade(obj);
  obj.apply = function (cur) { var k = Math.max(.12, Math.min(1, cur)); obj.cur = cur; if (obj.mesh) { obj.mesh.scale.set(1, .5 + .5 * k, 1); } meat.scale.set((w - .024) * k, .036, d - .03); if (fr) { fr.scale.set((w - .024) * k + .004, .04, d - .026); } };
  return finish(obj, g, w, .08, d);
}
function pillowGeo(w, h, dep) {
  var geo = new THREE.ExtrudeGeometry(rrShape(-w / 2, 0, w, h, .028), { depth: dep, bevelEnabled: true, bevelThickness: .016, bevelSize: .014, bevelSegments: 3, curveSegments: 6 });
  geo.translate(0, 0, -dep / 2); return geo;
}
function buildBag(it) {
  var g = new THREE.Group(), obj = { it: it, g: g };
  if (it.count) {
    var pk = it.id === 'samosa' ? { w: .11, h: .045, d: .08 } : { w: .15, h: .024, d: .13 }, n = it.cap, packs = [], i;
    for (i = 0; i < n; i++) {
      var pm = new THREE.Mesh(G.box, bodyMat(new THREE.Color(it.color).offsetHSL(0, 0, (i % 2) * .05).getHex())); pm.scale.set(pk.w - (i % 2) * .006, pk.h, pk.d); pm.position.set((i % 2) * .004, pk.h / 2 + i * pk.h, 0); g.add(pm); packs.push(pm);
      var st = new THREE.Mesh(G.box, bodyMat(0xFFF1CC)); st.scale.set(pk.w * .9, pk.h * .3, pk.d * .9); st.position.y = 0; pm.add(st); st.scale.set(.9, .3, .9);
    }
    var lab = nameCard(it, pk.w, 0, pk.h * 1.2, pk.d / 2 + .02); g.add(lab);
    obj.apply = function (cur) { var c = Math.round(cur * it.cap); packs.forEach(function (p, k) { p.visible = k < c; }); lab.position.y = pk.h * (Math.max(1, c)) * .55 + .01; lab.visible = c > 0; };
    return finish(obj, g, pk.w, pk.h * n + .04, pk.d);
  }
  var w = it.id === 'chicken' ? .17 : .14, h = it.id === 'chicken' ? .19 : .16, body = new THREE.Mesh(pillowGeo(w, h, .03), bodyMat(it.color));
  var sg = new THREE.Group(); sg.add(body); g.add(sg);
  var win = new THREE.Mesh(G.plane, labelMat(it, .12, .06, .022)); win.scale.set(.12, .06, 1); win.position.set(0, h * .5, .047); sg.add(win);
  sg.add(box(w * .9, .012, .012, bodyMat(0xFFFFFF), 0, h - .008, .0));
  obj.apply = function (cur) { var c = Math.min(cur, 1); sg.scale.y = .42 + .58 * c; };
  return finish(obj, g, w + .03, h + .02, .07);
}
var PRODUCE = {
  onions: { n: 14, kind: 'sph', sc: [.034, .03, .034] }, tomatoes: { n: 12, kind: 'sph', sc: [.03, .026, .03] }, potatoes: { n: 10, kind: 'sph', sc: [.042, .027, .031] },
  capsicum: { n: 8, kind: 'sph', sc: [.032, .036, .032] }, lemons: { n: 12, kind: 'sph', sc: [.032, .022, .022] }, cucumbers: { n: 7, kind: 'cyl', sc: [.016, .13, .016] }, chilies: { n: 26, kind: 'cone', sc: [.006, .085, .006] }
};
function buildProduce(it) {
  var P = PRODUCE[it.id] || PRODUCE.onions, g = new THREE.Group(), obj = { it: it, g: g }, N = P.n, r = rnd(it.id.length * 31 + 5), i, geo = P.kind === 'sph' ? new THREE.SphereGeometry(1, 12, 9) : P.kind === 'cyl' ? G.cyl : G.cone;
  var tint = new THREE.Color(it.color), inst = new THREE.InstancedMesh(geo, new THREE.MeshPhongMaterial({ color: tint, specular: 0x444444, shininess: 45, emissive: tint.clone().multiplyScalar(.16) }), N);
  var cols = Math.ceil(Math.sqrt(N * 1.3)), l0 = Math.ceil(N * .62), W = .2, Dd = .15;
  for (i = 0; i < N; i++) {
    var layer = i < l0 ? 0 : 1, k = layer ? i - l0 : i, nn = layer ? N - l0 : l0, c = k % Math.ceil(Math.sqrt(nn * 1.4)), rr = Math.floor(k / Math.ceil(Math.sqrt(nn * 1.4))), cc = Math.ceil(Math.sqrt(nn * 1.4)), rows = Math.ceil(nn / cc);
    var x = (c - (cc - 1) / 2) * (W / cc) * 1.1 + (r() - .5) * .018, z = (rr - (rows - 1) / 2) * (Dd / rows) * 1.05 + (r() - .5) * .018, y = P.sc[1] * (P.kind === 'sph' ? 1 : .9) + layer * P.sc[1] * 1.45;
    if (P.kind === 'cyl') inst.setMatrixAt(i, mat4(x, .02 + layer * .036, z * 1.2, Math.PI / 2, 0, (r() - .5) * .5 + Math.PI / 2, P.sc[0], P.sc[1] * (.8 + r() * .3), P.sc[2]));
    else if (P.kind === 'cone') inst.setMatrixAt(i, mat4(x, .008 + layer * .014 + r() * .01, z * 1.3, Math.PI / 2 + (r() - .5) * .3, 0, r() * 3.1, P.sc[0] * (.8 + r() * .5), P.sc[1] * (.7 + r() * .5), P.sc[2] * (.8 + r() * .5)));
    else inst.setMatrixAt(i, mat4(x, y, z, (r() - .5) * .6, r() * 6, (r() - .5) * .6, P.sc[0] * (.92 + r() * .16), P.sc[1] * (.92 + r() * .16), P.sc[2] * (.92 + r() * .16)));
  }
  inst.frustumCulled = false; g.add(inst);
  // plant-marker label: a stick with the name card
  g.add(box(.004, .05, .004, bodyMat(0x8A6A3A), 0, .025, Dd / 2 + .012));
  var card = cardPlane(it, .09, .036); card.position.set(0, .066, Dd / 2 + .016); card.rotation.x = -.3; g.add(card);
  obj.apply = function (cur) { inst.count = Math.max(0, Math.min(N, Math.ceil(Math.min(cur, 1.05) * N - .001))); };
  obj.tkLocal = { y: .02, z: Dd / 2 + .03, w: .085 };
  return finish(obj, g, W + .02, .1, Dd + .04);
}
function bunchGeo(col) {
  var parts = [], r = rnd(77), i, stem = new THREE.CylinderGeometry(.003, .004, .17, 5), leaf = new THREE.PlaneGeometry(.04, .045), lc = new THREE.Color(col), sc = new THREE.Color(0x6F8A4A);
  for (i = 0; i < 5; i++) parts.push({ g: stem, m: mat4((r() - .5) * .012, 0, .02 + (r() - .5) * .02, Math.PI / 2 + (r() - .5) * .08, 0, (r() - .5) * .06), c: sc });
  for (i = 0; i < 34; i++) {
    var t = r(), zl = -.01 - t * .09, spread = .012 + t * .045, a = r() * 6.28;
    parts.push({ g: leaf, m: mat4(Math.cos(a) * spread, Math.sin(a) * spread * .8 + .01, zl, (r() - .5) * 1.2 - 1.0, (r() - .5) * 1.4, r() * 6.28, .8 + r() * .5, .8 + r() * .5, 1), c: lc.clone().offsetHSL((r() - .5) * .03, 0, (r() - .5) * .1) });
  }
  var band = new THREE.TorusGeometry(.011, .0025, 5, 10); parts.push({ g: band, m: mat4(0, 0, .015, 0, 0, 0), c: new THREE.Color(0xD9473B) });
  return mergeGeos(parts);
}
function buildHerb(it) {
  var g = new THREE.Group(), obj = { it: it, g: g }, geo = bunchGeo(it.color), mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x16240e }), n = Math.ceil(it.cap), bs = [], i;
  for (i = 0; i < n; i++) {
    var b = new THREE.Mesh(geo, mt); b.position.set((i - (n - 1) / 2) * .11, .02, 0); b.rotation.x = -.18; g.add(b); bs.push(b);
  }
  g.add(box(.004, .05, .004, bodyMat(0x8A6A3A), 0, .025, .105));
  var card = cardPlane(it, .09, .036); card.position.set(0, .066, .109); card.rotation.x = -.3; g.add(card);
  obj.tkLocal = { y: .02, z: .13, w: .085 };
  obj.apply = function (cur) { var nb = cur * it.cap; bs.forEach(function (b, k) { var f = clamp(nb - k, 0, 1); b.visible = f > .04; b.scale.setScalar(.5 + .5 * f); }); };
  return finish(obj, g, .34, .1, .2);
}
// ---------- fridge interior: glass shelves, drawers, basket, door rack, then the items ----------
var FIN = { g: null, rack: null, bk: null, dv: null, dh: null, pull: { bk: .09, dv: .13, dh: .06 } };
function drawPlateTex(pt) {
  var c = pt.c, x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 72);
  x.clearRect(0, 0, 256, 72);
  g.addColorStop(0, '#FFF0B0'); g.addColorStop(.55, '#D9A24C'); g.addColorStop(1, '#B5782A');
  x.fillStyle = g; rrect(x, 3, 3, 250, 66, 12); x.fill(); x.strokeStyle = '#8A5A12'; x.lineWidth = 4; x.stroke();
  x.fillStyle = '#3B2308'; var pf = 40; do { x.font = '900 ' + pf + 'px Nunito, sans-serif'; pf -= 2; } while (x.measureText(pt.text).width > 226 && pf > 14); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(pt.text, 128, 38);
  pt.t.needsUpdate = true;
}
function plateTex(text) { var pt = { c: cv(256, 72), text: text }; pt.t = ctex(pt.c); drawPlateTex(pt); return pt; }
var plates = [];
function plate3d(parent, text, w, x, y, z, ry) {
  var pt = plateTex(text); plates.push(pt);
  var m = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: pt.t, transparent: true })); m.scale.set(w, w * .28, 1); m.position.set(x, y, z); m.rotation.y = ry || 0; parent.add(m); return m;
}
function glassShelf(par, y, zf, zb, w, mat) {
  var d = zf - zb, zc = (zf + zb) / 2;
  par.add(box(w, .012, d, mat || M.glassSh, 0, y - .006, zc));
  par.add(box(w, .03, .012, M.glassLip, 0, y + .008, zf - .006));
  [-1, 1].forEach(function (s) { par.add(box(.012, .02, d, M.liner, s * (w / 2 + .004), y - .01, zc)); par.add(box(.02, .034, .02, M.brass, s * (w / 2 + .004), y - .004, zf - .01)); });
  var sh = new THREE.Mesh(G.plane, M.shadow); sh.rotation.x = -Math.PI / 2; sh.scale.set(w * .9, d * .8, 1); sh.position.set(0, y + .002, zc); sh.material = M.shelfShadow; par.add(sh);
}
function drawerBody(par, y0, rimH, tint, handleW) {
  var gd = new THREE.Group(), zf = .0, zb = -.575, dd = zf - zb, w = .79;
  gd.add(box(w, .01, dd, tint, 0, y0 + .005, (zf + zb) / 2));
  gd.add(box(w, rimH, .016, M.drawerF, 0, y0 + rimH / 2, zf + .008));
  gd.add(box(.012, rimH * .86, dd, tint, -w / 2 + .006, y0 + rimH * .43, (zf + zb) / 2)); gd.add(box(.012, rimH * .86, dd, tint, w / 2 - .006, y0 + rimH * .43, (zf + zb) / 2));
  gd.add(box(w, rimH * .8, .012, tint, 0, y0 + rimH * .4, zb + .006));
  var hb = cylM(.011, handleW, M.brass, 0, 0, 0); hb.rotation.z = Math.PI / 2; hb.position.set(handleW / 2, y0 + rimH - .028, zf + .026); gd.add(hb);
  [-1, 1].forEach(function (s) { var st = cylM(.006, .022, M.brass, s * (handleW / 2 - .02), y0 + rimH - .028, zf + .014); st.rotation.x = Math.PI / 2; st.position.z = zf + .02; gd.add(st); });
  par.add(gd); return gd;
}
function putF(o, par, x, y, z, opt) {
  opt = opt || {};
  o.g.position.set(x, y, z); if (opt.ry) o.g.rotation.y = opt.ry; par.add(o.g);
  var tk = o.ticket, tw = opt.tw ? opt.tw * .8 : Math.min(.105, (opt.pitch || .14) * .8); tk.material.polygonOffset = false;
  tk.scale.set(tw, tw * .4375, 1);
  if (o.tkLocal) { tk.position.set(x + (opt.ry ? 0 : 0), y + o.tkLocal.y, z + o.tkLocal.z); tk.scale.set(o.tkLocal.w, o.tkLocal.w * .4375, 1); tk.rotation.x = -.3; }
  else { tk.position.set(x, opt.tky, opt.tkz); tk.rotation.y = opt.ry || 0; }
  par.add(tk); o.tkW = tw;
}
function fridgeItems(gid) { return itemsOf(gid); }
function buildFridgeInterior(g, doorMain) {
  var P = THREE;
  M.glassSh = new P.MeshPhongMaterial({ color: 0xD2ECEE, transparent: true, opacity: .4, specular: 0xffffff, shininess: 110, depthWrite: false, side: P.DoubleSide });
  M.glassLip = new P.MeshPhongMaterial({ color: 0xBFE2E6, transparent: true, opacity: .55, specular: 0xffffff, shininess: 120, depthWrite: false });
  M.frostSh = new P.MeshPhongMaterial({ color: 0xDDEFF8, transparent: true, opacity: .5, specular: 0xffffff, shininess: 90, depthWrite: false, side: P.DoubleSide });
  M.drawerF = new P.MeshPhongMaterial({ color: 0xE6F1DE, transparent: true, opacity: .55, specular: 0xffffff, shininess: 90 });
  M.drawerT = new P.MeshPhongMaterial({ color: 0xCFE3C8, transparent: true, opacity: .5, specular: 0xffffff, shininess: 60, depthWrite: false, side: P.DoubleSide });
  M.basketT = new P.MeshPhongMaterial({ color: 0xBFE0F2, transparent: true, opacity: .55, specular: 0xffffff, shininess: 80, depthWrite: false, side: P.DoubleSide });
  M.shelfShadow = new P.MeshBasicMaterial({ map: radialTex([[0, 'rgba(60,70,80,.22)'], [.7, 'rgba(60,70,80,.1)'], [1, 'rgba(60,70,80,0)']], 64), transparent: true, depthWrite: false });
  M.lightBar = new P.MeshBasicMaterial({ color: 0xFFFFFF });
  var fin = new P.Group(); g.add(fin); FIN.g = fin;
  var zf = -.13, zb = -.575, W = .8;
  hitsTo = hitsF;
  // zone plates on the back wall
  plate3d(fin, 'FRIDGE', .15, -.3, 1.33, -.572, 0); plate3d(fin, 'CRISPER', .15, -.3, .47, -.572, 0);
  // ceiling light bars
  fin.add(box(.5, .006, .05, M.lightBar, 0, 1.376, -.06)); fin.add(box(.5, .006, .05, M.lightBar, 0, 1.856, -.06));
  // freezer: frosted shelf, basket
  glassShelf(fin, 1.62, zf, zb, W, M.frostSh);
  var bk = drawerBody(fin, 1.432, .09, M.basketT, .2); FIN.bk = bk;
  // fridge: three glass shelves
  var SA = 1.06, SB = .82, SC = .56;
  glassShelf(fin, SA, zf, zb, W); glassShelf(fin, SB, zf, zb, W); glassShelf(fin, SC, zf, zb, W);
  // crisper drawers
  var dv = drawerBody(fin, .115, .15, M.drawerT, .3), dh = drawerBody(fin, .30, .15, M.drawerT, .3); FIN.dv = dv; FIN.dh = dh;
  // door rack on the inside of the main door
  var rack = new P.Group(); doorMain.add(rack); FIN.rack = rack;
  [.4, .78].forEach(function (ry) {
    rack.add(box(.76, .012, .09, M.glassSh, -.45, ry - .006, -.062)); rack.add(box(.76, .04, .012, M.glassLip, -.45, ry + .01, -.108));
    [-1, 1].forEach(function (s) { rack.add(box(.012, .05, .09, M.liner, -.45 + s * .38, ry + .008, -.062)); });
  });
  plate3d(rack, 'DOOR', .13, -.45, 1.08, -.03, Math.PI);

  // ---- items: every group is laid out by relayoutF, the same general algorithm for the demo items and for items added later ----
  var SA2 = SA + .003, SB2 = SB + .003, SC2 = SC + .003, RZ = -.062, TKZ = -.1135, tkf = zf + .004;
  // bins: every row stands in a clear tray on a small riser (back rows one step higher); the basket, door rack and crisper drawers are the bins themselves
  var isBott = function (it) { return it.type === 'bottle' || it.type === 'jug'; }, isLeft = function (it) { return /leftover|cooked|marinated|curry|rice|dal|fruit|salad|turkey|dough|hummus|baba/.test((it.id + ' ' + it.name).toLowerCase()); };
  FGC = {
    frzM: { par: bk, rows: [[1.442, -.19], [1.442, -.33], [1.442, -.47]], tky: 1.432 + .045, tkz: .0185, W: .7, noTray: true, step: .02, bins: [{ n: 'Meat & fish' }] },
    frzS: { par: fin, rows: [[1.626, -.18], [1.626, -.29], [1.626, -.4], [1.626, -.51]], W: .35, xc: -.19, riser: .012, step: .02, bins: [{ n: 'Bread & snacks' }] },
    frzV: { par: fin, rows: [[1.626, -.18], [1.626, -.29], [1.626, -.4], [1.626, -.51]], W: .35, xc: .19, riser: .012, step: .02, bins: [{ n: 'Veg & desserts' }] },
    shelfA: { par: fin, rows: [[SA2, -.26], [SA2, -.38], [SA2, -.5]], W: .74, riser: .024, step: .03, bins: [{ n: 'Dairy & eggs' }] },
    shelfB: { par: fin, rows: [[SB2, -.26], [SB2, -.38], [SB2, -.5]], W: .74, riser: .024, step: .03, bins: [{ n: 'Yogurt & cheese' }, { n: 'Leftovers', t: isLeft }] },
    shelfC: { par: fin, rows: [[SC2, -.26], [SC2, -.38], [SC2, -.5]], W: .74, riser: .024, step: .03, bins: [{ n: 'Raw meat & fish' }] },
    door: { par: rack, rows: [[.783, RZ], [.403, RZ]], ry: Math.PI, W: .72, xc: -.45, lipAll: true, spill: true, bins: [{ n: 'Sauces, pickles, butter' }, { n: 'Bottles & water', t: isBott }] },
    drawV: { par: dv, rows: [[.123, -.08], [.123, -.2], [.123, -.33], [.123, -.46]], W: .7, noTray: true, step: .03, bins: [{ n: 'Vegetables' }] },
    drawH: { par: dh, rows: [[.308, -.25], [.308, -.45]], W: .7, noTray: true, step: .045, bins: [{ n: 'Herbs & fruit' }] }
  };
  M.binM = new P.MeshPhongMaterial({ color: 0xFFFFFF, vertexColors: true, transparent: true, opacity: .62, specular: 0xffffff, shininess: 110, depthWrite: false, side: P.DoubleSide });
  plate3d(fin, 'BREAD & SNACKS', .15, -.19, 1.84, -.572, 0); plate3d(fin, 'VEG & DESSERTS', .15, .19, 1.84, -.572, 0); plate3d(fin, 'MEAT & FISH', .15, 0, 1.56, -.572, 0);
  [fin, bk, dv, dh, rack].forEach(mergeKids);
  Object.keys(FGC).forEach(relayoutF);
  fin.visible = false; rack.visible = false;   // closed solid door: nothing inside is drawn
  // tags float at the compartment edges; invisible hit boards sit on the back wall (behind every item) and on the door
  function zh(par, w, h, x, y, z, id) { var m = new P.Mesh(G.box, M.hit); m.scale.set(w, h, .02); m.position.set(x, y, z); m.userData.zone = id; par.add(m); zhitsF.push(m); }
  zh(fin, .76, .42, 0, 1.65, -.565, 'freezer'); zh(fin, .76, .86, 0, .93, -.565, 'fridge'); zh(fin, .76, .4, 0, .3, -.565, 'veg'); zh(rack, .78, .95, -.45, .62, -.02, 'door');
  hitsTo = null;
  // keep the rack's glass in step with the hinge side
}
function fSlide(kf) {
  var k = sm01((kf - .6) / .4);
  if (FIN.dv) { FIN.dv.position.z = FIN.pull.dv * k; FIN.dh.position.z = FIN.pull.dh * k; FIN.bk.position.z = FIN.pull.bk * k; }
}
// fridge produce is drawn smaller so a whole crisper fits without paging; the layout and pop animation read o.fs
function scaleF(a, k) { a.fs = k; a.w *= k; a.h *= k; a.d *= k; return a; }
function buildFItem(it) {
  var a;
  switch (it.type) {
    case 'jar': FSC = .78; a = buildJar(it); FSC = 1; return a;
    case 'bottle': FSC = .92; a = buildBottle(it); FSC = 1; return a;
    case 'jug': return buildJug(it);
    case 'eggs': return buildEggs(it);
    case 'tub': return buildTub(it);
    case 'block': return buildBlock(it);
    case 'meat': return buildMeat(it);
    case 'bag': return buildBag(it);
    case 'bin': a = buildProduce(it); return scaleF(a, .62);
    case 'herb': a = buildHerb(it); return scaleF(a, .85);
  }
  return buildJar(it);
}
