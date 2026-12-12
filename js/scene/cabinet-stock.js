/* Round 17 cabinet stock shapes (cartons, bags, pots) and geometry merging.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= round 17: cabinet stock shapes. Cartons (standing or lying flat), pillow bags, wrap-roll cartons, pots and pans, stacked trays =================
function metalMatC(col) { var k = 'mt' + col; return M[k] || (M[k] = new THREE.MeshPhongMaterial({ color: col, specular: 0xdddddd, shininess: 90, side: THREE.DoubleSide })); }
function shapeF(it, ref, lo, hi) { return it.count ? 1 : clamp(Math.cbrt(it.cap / ref), lo, hi); }
function buildBox(it) {
  var flat = it.shape === 'flat', f = shapeF(it, 500, .8, 1.3), g = new THREE.Group(), obj = { it: it, g: g };
  var w = .105 * f, h = flat ? .042 * f : .17 * f, d = flat ? .15 * f : .056 * f, bm = bodyMat(it.color), lite = bodyMat(new THREE.Color(it.color).lerp(new THREE.Color(0xFFFFFF), .78).getHex());
  g.add(box(w, h, d, bm, 0, h / 2, 0));
  if (flat) {
    g.add(box(w * .92, .002, d * .52, lite, 0, h + .0005, -d * .06));          // printed panel
    var lb = cardPlane(it, w * .88, w * .88 * .5); lb.rotation.x = -Math.PI / 2; lb.position.set(0, h + .0022, -d * .06); g.add(lb);
  } else {
    g.add(box(w + .002, .008, d + .002, lite, 0, h - .004, 0)); g.add(box(w + .002, .006, d + .002, lite, 0, .003, 0));   // flap and base lines
    g.add(box(w * .9, h * .5, .002, lite, 0, h * .52, d / 2 + .0006));        // printed panel
    var lb2 = cardPlane(it, w * .84, h * .4); lb2.position.set(0, h * .52, d / 2 + .002); g.add(lb2);
    g.add(box(.003, h * .9, d + .002, lite, w / 2 + .0005, h * .5, 0));        // side glue flap
  }
  obj.apply = function (cur) { };
  return finish(obj, g, w, h, d);
}
function buildPillow(it) {
  var f = shapeF(it, 1000, .78, 1.35), g = new THREE.Group(), obj = { it: it, g: g };
  var w = .15 * f, d = .2 * f, h = .058 * f, bm = bodyMat(it.color), lite = bodyMat(new THREE.Color(it.color).lerp(new THREE.Color(0xFFFFFF), .5).getHex());
  var pil = new THREE.Mesh(G.sph, bm); pil.scale.set(w / 2, h * .62, (d - .03) / 2); pil.position.y = h * .5; g.add(pil);
  g.add(box(w, h * .34, .014, bm, 0, h * .17, d / 2 - .007)); g.add(box(w, h * .34, .014, bm, 0, h * .17, -d / 2 + .007));   // crimped ends
  g.add(box(w * .96, .004, .005, lite, 0, h * .32, d / 2 - .002)); g.add(box(w * .96, .004, .005, lite, 0, h * .32, -d / 2 + .002));
  var lb = cardPlane(it, w * .74, w * .74 * .38); lb.rotation.x = -Math.PI / 2 + .12; lb.position.set(0, h * 1.08, -d * .04); g.add(lb);
  obj.apply = function (cur) { };
  return finish(obj, g, w, h * 1.15, d);
}
// a standing paper / poly bag: flour, sugar, rice. Folded top, printed front
function buildPack(it) {
  var f = shapeF(it, 1000, .8, 1.25), g = new THREE.Group(), obj = { it: it, g: g };
  var w = .105 * f, d = .06 * f, h = .165 * f, bm = bodyMat(it.color), lite = bodyMat(new THREE.Color(it.color).lerp(new THREE.Color(0xFFFFFF), .8).getHex()), dk = bodyMat(new THREE.Color(it.color).multiplyScalar(.82).getHex());
  g.add(box(w, h * .9, d, bm, 0, h * .45, 0));
  var bl = new THREE.Mesh(G.sph, bm); bl.scale.set(w / 2, h * .3, d / 2 * 1.05); bl.position.y = h * .5; g.add(bl);          // the belly of the bag
  g.add(box(w * 1.01, h * .1, d * .7, dk, 0, h * .93, 0)); g.add(box(w * 1.02, .006, d * .74, lite, 0, h * .985, 0));          // folded, taped top
  g.add(box(w * .86, h * .42, .002, lite, 0, h * .5, d / 2 + .0006));
  var lb = cardPlane(it, w * .8, h * .38); lb.position.set(0, h * .5, d / 2 + .002); g.add(lb);
  obj.apply = function (cur) { };
  return finish(obj, g, w, h, d * 1.1);
}
function buildRoll(it) {
  var g = new THREE.Group(), obj = { it: it, g: g };
  var w = .27, h = .058, d = .058, bm = bodyMat(it.color), lite = bodyMat(new THREE.Color(it.color).lerp(new THREE.Color(0xFFFFFF), .5).getHex());
  g.add(box(w, h, d, bm, 0, h / 2, 0));
  g.add(box(w + .004, h * .22, d + .004, lite, 0, h * .78, 0));
  g.add(box(w * .96, .004, .006, metalMatC(0xB8BCC2), 0, h * .96, d / 2 - .004));                 // tear-off edge
  [-1, 1].forEach(function (sd) { g.add(box(.004, h * .8, d * .8, lite, sd * (w / 2 + .0005), h * .5, 0)); });
  var lb = cardPlane(it, w * .62, h * .5); lb.position.set(0, h * .42, d / 2 + .0016); g.add(lb);
  obj.apply = function (cur) { };
  return finish(obj, g, w, h, d);
}
function buildPot(it) {
  var g = new THREE.Group(), obj = { it: it, g: g }, nm = it.name.toLowerCase(), pan = /tawa|griddle|frying/.test(nm), wok = /kadai|wok/.test(nm);
  var r = pan ? .085 : wok ? .09 : .072, h = pan ? .032 : wok ? .08 : .1, col = new THREE.Color(it.color).getHex(), mm = metalMatC(col), dk = metalMatC(0x2A2420), W;
  var prof = pan ? [[0, 0], [r * .92, 0], [r, h], [r * .96, h]] : wok ? [[0, 0], [r * .4, .004], [r * .85, h * .5], [r, h], [r * .96, h]] : [[0, 0], [r, 0], [r * 1.0, h], [r * .94, h]];
  g.add(mesh(lathe(prof, 28), mm));
  g.add(mesh(new THREE.CircleGeometry(r * .9, 24).rotateX(-Math.PI / 2), mm, 0, pan ? h * .3 : wok ? h * .4 : .004, 0));
  if (pan) { g.add(box(.09, .012, .022, dk, r + .04, h * .8, 0)); W = (r + .085) * 2; }
  else if (wok) { [-1, 1].forEach(function (sd) { g.add(box(.035, .012, .02, dk, sd * (r + .012), h * .92, 0)); }); W = (r + .03) * 2; }
  else {
    [-1, 1].forEach(function (sd) { g.add(box(.034, .014, .022, dk, sd * (r + .014), h * .86, 0)); });
    var lid = new THREE.Mesh(lathe([[0, h], [r * .98, h], [r * 1.02, h + .006], [r * .9, h + .016], [r * .4, h + .03], [0, h + .034]], 24), mm); g.add(lid);
    g.add(mesh(G.sph, dk, 0, h + .04, 0)); g.children[g.children.length - 1].scale.set(.012, .012, .012); W = (r + .032) * 2;
  }
  if (pan) g.children.forEach(function (c) { c.position.x -= .043; });
  obj.apply = function (cur) { };
  return finish(obj, g, W, h + (pan || wok ? .01 : .05), r * 2);
}
function buildTray(it) {
  var g = new THREE.Group(), obj = { it: it, g: g }, N = Math.max(1, Math.round(it.cap)), w = .17, d = .125, th = .02, col = new THREE.Color(it.color).getHex(), mm = metalMatC(col), dk = metalMatC(new THREE.Color(it.color).multiplyScalar(.55).getHex()), tr = [], rack = /rack/i.test(it.name);
  for (var i = 0; i < N; i++) {
    var t = new THREE.Group(); t.position.y = i * (th + .004);
    if (rack) { for (var q = 0; q < 6; q++) t.add(box(w, .004, .006, mm, 0, th * .6, -d / 2 + (q + .5) * d / 6)); t.add(box(.006, th * .6, d, dk, -w / 2 + .003, th * .3, 0)); t.add(box(.006, th * .6, d, dk, w / 2 - .003, th * .3, 0)); }
    else {
      t.add(box(w, .004, d, dk, 0, .002, 0));
      t.add(box(w, th, .005, mm, 0, th / 2, d / 2 - .0025)); t.add(box(w, th, .005, mm, 0, th / 2, -d / 2 + .0025));
      t.add(box(.005, th, d, mm, -w / 2 + .0025, th / 2, 0)); t.add(box(.005, th, d, mm, w / 2 - .0025, th / 2, 0));
      t.add(box(w - .01, .002, d - .01, dk, 0, .005, 0));
    }
    g.add(t); tr.push(t);
  }
  obj.apply = function (cur) { var n = clamp(Math.round(cur * N), 1, N); tr.forEach(function (t, i) { t.visible = i < n; }); };
  return finish(obj, g, w, N * (th + .004), d);
}
// ---------- geometry merging (static props, bunches) ----------
function mergeGeos(parts) {
  var pos = [], nor = [], uv = [], col = [], nm = new THREE.Matrix3(), v = new THREE.Vector3();
  parts.forEach(function (p) {
    var g = p.g.index ? p.g.toNonIndexed() : p.g, pa = g.attributes.position, na = g.attributes.normal, ua = g.attributes.uv, ca = g.attributes.color, c = p.c || null;
    nm.getNormalMatrix(p.m);
    for (var i = 0; i < pa.count; i++) {
      v.fromBufferAttribute(pa, i).applyMatrix4(p.m); pos.push(v.x, v.y, v.z);
      if (na) { v.fromBufferAttribute(na, i).applyMatrix3(nm).normalize(); nor.push(v.x, v.y, v.z); } else nor.push(0, 1, 0);
      if (ua) uv.push(ua.getX(i), ua.getY(i)); else uv.push(0, 0);
      if (ca) { var cr = ca.getX(i), cg = ca.getY(i), cb = ca.getZ(i); if (c) col.push(c.r * cr, c.g * cg, c.b * cb); else col.push(cr, cg, cb); } else if (c) col.push(c.r, c.g, c.b); else col.push(1, 1, 1);
    }
  });
  var out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); out.setAttribute('uv2', new THREE.Float32BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
var _q, _e, _v3, _s3;
function mat4(x, y, z, rx, ry, rz, sx, sy, sz) {
  if (!_q) { _q = new THREE.Quaternion(); _e = new THREE.Euler(); _v3 = new THREE.Vector3(); _s3 = new THREE.Vector3(); }
  _e.set(rx || 0, ry || 0, rz || 0); _q.setFromEuler(_e); _v3.set(x || 0, y || 0, z || 0); _s3.set(sx === undefined ? 1 : sx, sy === undefined ? (sx === undefined ? 1 : sx) : sy, sz === undefined ? (sx === undefined ? 1 : sx) : sz);
  return new THREE.Matrix4().compose(_v3, _q, _s3);
}
