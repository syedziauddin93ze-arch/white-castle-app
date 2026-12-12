/* Window opening and the masonry shell (walls, niches, light).
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= window: a real opening through the back wall (deep reveal, sill, casing, glazing bars), daylight panorama behind it, light on the room =================
var WIN = { x: -2.41, w: .68, y0: 1.42, y1: 2.42, d: .4, z: -RH };
// ================= masonry shell (round 15): thick stone walls, splayed recesses (niches) cut into them, lime-plaster backs, warm light =================
var WF = { back: { px: 0, pz: -RH, ry: 0 }, left: { px: -RH, pz: 0, ry: Math.PI / 2 }, right: { px: RH, pz: 0, ry: -Math.PI / 2 }, front: { px: 0, pz: FRONT, ry: Math.PI } };
var LOC = { back: 1, left: -1, right: 1, front: -1 };   // wall-local u = LOC * world coordinate along the wall
var NICHES = [], BAYTOP = 3.04;
function addNiche(o) {
  var s = LOC[o.wall], a = s * (o.c - o.W / 2), b = s * (o.c + o.W / 2);
  o.u0 = Math.min(a, b); o.u1 = Math.max(a, b); o.depth = o.depth || REC; if (o.s == null) o.s = SPL; NICHES.push(o); return o;
}
function registerNiches() {
  NICHES = [];
  Object.keys(UNITS).forEach(function (k) {
    var un = UNITS[k]; if (!un.wall) return;
    if (un.sack) addNiche({ wall: un.wall, c: un.c, W: un.W, y0: .002, y1: 1.2, kind: 'arch', rk: .4, glow: .55, id: k });
    else addNiche({ wall: un.wall, c: un.c, W: un.W, y0: CT, y1: BAYTOP, kind: 'rect', glow: 1, id: k });
  });
  addNiche({ wall: 'back', c: WIN.x, W: WIN.w, y0: WIN.y0, y1: WIN.y1, kind: 'rect', s: 0, depth: 0, noRev: 1, noBack: 1, id: 'win' });
  addNiche({ wall: 'front', c: 0, W: 1.2, y0: .002, y1: 2.6, kind: 'arch', rk: 1, s: 0, depth: .4, noBack: 1, id: 'door', dressed: 1 });
}
function nicheOutline(n) {
  var u0 = n.u0, u1 = n.u1, y0 = n.y0, y1 = n.y1, s = n.s, f = [], b = [], i, a, N = 18, uc = (u0 + u1) / 2, hw = (u1 - u0) / 2;
  if (n.kind === 'arch') {
    var rise = hw * (n.rk || .5), ya = y1 - rise;
    f.push([uc - hw - s, y0], [uc - hw - s, ya]); for (i = 1; i < N; i++) { a = Math.PI - i / N * Math.PI; f.push([uc + Math.cos(a) * (hw + s), ya + Math.sin(a) * (rise + s)]); }
    f.push([uc + hw + s, ya], [uc + hw + s, y0]);
    b.push([uc - hw, y0], [uc - hw, ya]); for (i = 1; i < N; i++) { a = Math.PI - i / N * Math.PI; b.push([uc + Math.cos(a) * hw, ya + Math.sin(a) * rise]); }
    b.push([uc + hw, ya], [uc + hw, y0]);
  } else {
    f = [[u0 - s, y0], [u0 - s, y1 + s], [u1 + s, y1 + s], [u1 + s, y0]]; b = [[u0, y0], [u0, y1], [u1, y1], [u1, y0]];
  }
  return { f: f, b: b };
}
// the reveal: the wall's thickness seen through the opening, splayed so the shelves stay visible from the side
function revealGeo(ol, depth) {
  var pos = [], uv = [], f = ol.f, b = ol.b, i, k, cx = 0, cy = 0;
  for (k = 0; k < b.length; k++) { cx += b[k][0]; cy += b[k][1]; } cx /= b.length; cy /= b.length; cy -= .2;
  function tri(A, B, C, steep, tw) {
    var nx = (B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), ny = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), nz = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]);
    var mx = (A[0] + B[0] + C[0]) / 3, my = (A[1] + B[1] + C[1]) / 3, mz = (A[2] + B[2] + C[2]) / 3;
    if (nx * (cx - mx) + ny * (cy - my) + nz * (-depth / 2 - mz) < 0) { var t = B; B = C; C = t; }
    [A, B, C].forEach(function (P) { pos.push(P[0], P[1], P[2]); if (steep) uv.push(-P[2], P[1]); else uv.push(P[0], -P[2]); });
  }
  for (i = 0; i < f.length - 1; i++) {
    var A = [f[i][0], f[i][1], 0], B = [f[i + 1][0], f[i + 1][1], 0], C = [b[i + 1][0], b[i + 1][1], -depth], D = [b[i][0], b[i][1], -depth];
    var steep = Math.abs(f[i + 1][1] - f[i][1]) > Math.abs(f[i + 1][0] - f[i][0]) * .8;
    tri(A, B, C, steep); tri(A, C, D, steep);
  }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
  return g;
}
function backGeo(b, depth) {
  var sh = new THREE.Shape(); b.forEach(function (p, i) { if (i) sh.lineTo(p[0], p[1]); else sh.moveTo(p[0], p[1]); }); sh.closePath();
  var g = new THREE.ShapeGeometry(sh, 8); g.translate(0, 0, -depth + .003); return g;
}
function surroundGeo(n, all, out) {
  var T = .16, PR = .016, GAP = .007, s = n.s, u0 = n.u0 - s, u1 = n.u1 + s, uc = (u0 + u1) / 2, hw = (u1 - u0) / 2, r = rnd(hash(n.id + 'sur'));
  function blk(q) {   // q: 4 corners [u,y] (inner-left, outer-left, outer-right, inner-right) -> a slab standing PR proud of the wall face
    var pos = [], uv = [], ou = r() * 3, ov = r() * 3, z1 = PR * (.8 + r() * .5), i;
    function v(p, z) { pos.push(p[0], p[1], z); uv.push(p[0] + ou, p[1] + ov); }
    var ar = 0; for (i = 0; i < 4; i++) { var qa = q[i], qb = q[(i + 1) % 4]; ar += qa[0] * qb[1] - qb[0] * qa[1]; }
    if (ar < 0) q = q.slice().reverse();   // counter-clockwise in (u, y): the face looks out of the wall
    function quad(a, b, c, d, za, zb, zc, zd) { v(a, za); v(b, zb); v(c, zc); v(a, za); v(c, zc); v(d, zd); }
    quad(q[0], q[1], q[2], q[3], z1, z1, z1, z1);
    for (i = 0; i < 4; i++) { var a = q[i], b = q[(i + 1) % 4]; quad(b, a, a, b, z1, z1, 0, 0); }
    var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals();
    out.push({ g: g, m: new THREE.Matrix4() });
  }
  // free width beside the opening at height band [ya, yb] on side sd (-1 left, +1 right): half the pier to the next opening, or the wall end
  function room(sd, ya, yb) {
    var edge = sd < 0 ? u0 : u1, best = sd < 0 ? edge + RH : RH - edge;
    all.forEach(function (m) { if (m === n || m.wall !== n.wall) return; var mu0 = m.u0 - m.s, mu1 = m.u1 + m.s; if (m.y1 + m.s < ya || m.y0 > yb) return; if (sd < 0 && mu1 <= edge) best = Math.min(best, (edge - mu1) / 2); if (sd > 0 && mu0 >= edge) best = Math.min(best, (mu0 - edge) / 2); });
    return best - .012;
  }
  var ytop;
  if (n.kind === 'arch') {
    var rise = hw * (n.rk || .5) / (hw - s) * (hw - s) + 0, ri = (n.u1 - n.u0) / 2 * (n.rk || .5) + s, ya = n.y1 - (n.u1 - n.u0) / 2 * (n.rk || .5), L = Math.PI * (hw + T / 2), NV = Math.max(7, Math.round(L / .2)) | 1, i;
    for (i = 0; i < NV; i++) {
      var a0 = Math.PI - i / NV * Math.PI, a1 = Math.PI - (i + 1) / NV * Math.PI, g0 = GAP / (hw + T / 2), key = i === (NV - 1) / 2 ? .05 : 0;
      var ia = a0 - g0, ib = a1 + g0;
      blk([[uc + Math.cos(ia) * hw, ya + Math.sin(ia) * ri], [uc + Math.cos(ia) * (hw + T + key), ya + Math.sin(ia) * (ri + T + key)], [uc + Math.cos(ib) * (hw + T + key), ya + Math.sin(ib) * (ri + T + key)], [uc + Math.cos(ib) * hw, ya + Math.sin(ib) * ri]]);
    }
    ytop = ya;
  } else {
    // lintel in three stones (a flat arch with a keystone), then the jambs below it
    var ly0 = n.y1 + s + GAP, lh = Math.min(.2, CH - .04 - ly0), ext = Math.max(.04, Math.min(.12, room(-1, ly0, ly0 + lh), room(1, ly0, ly0 + lh))), lu0 = u0 - ext, lu1 = u1 + ext, k0 = uc - .13, k1 = uc + .13;
    if (lh > .08) {
      blk([[lu0, ly0], [lu0, ly0 + lh], [k0 - GAP - .03, ly0 + lh], [k0 - GAP, ly0]]);
      blk([[k0, ly0], [k0 - .03, ly0 + lh + .015], [k1 + .03, ly0 + lh + .015], [k1, ly0]]);
      blk([[k1 + GAP, ly0], [k1 + GAP + .03, ly0 + lh], [lu1, ly0 + lh], [lu1, ly0]]);
    }
    ytop = n.y1 + s;
  }
  // quoins: alternating long and short dressed stones up both jambs (only where the pier leaves room for them)
  var yb = n.kind === 'arch' ? n.y0 : n.y0, hgt = ytop - yb, nq = Math.max(1, Math.round(hgt / .26)), qh = hgt / nq;
  [-1, 1].forEach(function (sd) {
    for (var j = 0; j < nq; j++) {
      var ya2 = yb + j * qh + GAP / 2, yb2 = yb + (j + 1) * qh - GAP / 2, want = (j + (sd > 0 ? 1 : 0)) % 2 ? .2 : .13, w = Math.min(want, room(sd, ya2, yb2));
      if (w < .07) continue;
      if (sd < 0) blk([[u0, ya2], [u0 - w, ya2], [u0 - w, yb2], [u0, yb2]]); else blk([[u1, ya2], [u1, yb2], [u1 + w, yb2], [u1 + w, ya2]]);
    }
  });
}
function buildWalls() {
  var P = THREE, ident = new P.Matrix4(), SUR = [];
  ['back', 'left', 'right', 'front'].forEach(function (w) {
    var F = WF[w], g = new P.Group(), sh = new P.Shape(), rev = [], bak = [], A = new Acc();
    g.position.set(F.px, 0, F.pz); g.rotation.y = F.ry; g.name = 'wall-' + w; roomG.add(g);
    sh.moveTo(-RH, 0); sh.lineTo(RH, 0); sh.lineTo(RH, CH); sh.lineTo(-RH, CH); sh.closePath();
    NICHES.forEach(function (n) {
      if (n.wall !== w) return;
      var ol = nicheOutline(n), hole = new P.Path();
      ol.f.forEach(function (p, i) { if (i) hole.lineTo(p[0], p[1]); else hole.moveTo(p[0], p[1]); }); hole.closePath(); sh.holes.push(hole);
      if (!n.noRev) rev.push({ g: revealGeo(ol, n.depth), m: ident });
      if (!n.noBack) bak.push({ g: backGeo(ol.b, n.depth), m: ident });
      if (n.glow) {   // the hidden warm light: a wash on the niche back under the lintel and a bright lip under it
        var uc = (n.u0 + n.u1) / 2;
        A.add('glow', G.plane, uc, n.y1 - .32, -n.depth + .02, 0, 0, 0, (n.u1 - n.u0) * 1.05, .9 * n.glow + .2, 1);
        A.add('aoV', G.plane, uc, n.y1 - .12, -n.depth + .02, 0, 0, 0, n.u1 - n.u0, .24, 1);
      }
    });
    NICHES.forEach(function (n) { if (n.wall === w && (!n.noRev || n.dressed) && n.id !== 'win') { var sur = []; surroundGeo(n, NICHES, sur); g.updateMatrix(); sur.forEach(function (q) { q.m = g.matrix.clone(); SUR.push(q); }); } });
    var wg = new P.ShapeGeometry(sh, 24), wm = new P.Mesh(wg, M.wall); wm.receiveShadow = true; g.add(wm);
    if (rev.length) { var rm = new P.Mesh(mergeGeos(rev), M.wall); rm.receiveShadow = true; g.add(rm); }
    if (bak.length) { var bm = new P.Mesh(mergeGeos(bak), M.lime); bm.receiveShadow = true; g.add(bm); }
    A.flush(g);
  });
  if (SUR.length) { var sm = new P.Mesh(mergeGeos(SUR), M.dressed); sm.receiveShadow = sm.castShadow = true; sm.name = 'dressed'; roomG.add(sm); }
}
function sunPatchTex() {
  var c = cv(128, 192), x = c.getContext('2d');
  x.clearRect(0, 0, 128, 192); x.filter = 'blur(3px)';
  x.fillStyle = 'rgba(255,236,190,1)';
  for (var i = 0; i < 2; i++) for (var j = 0; j < 3; j++) x.fillRect(16 + i * 48, 14 + j * 58, 40, 50);
  x.filter = 'none';
  return ctex(c);
}
function leafGeo(len, wid, curl) {
  var seg = 4, pos = [], uv = [], idx = [], i;
  for (i = 0; i <= seg; i++) {
    var t = i / seg, w = Math.sin(Math.PI * Math.pow(t, .8)) * wid, y = t * len * Math.cos(curl * t), z = -Math.sin(curl * t) * t * len * .55;
    pos.push(-w, y, z, w, y, z); uv.push(0, t, 1, t);
  }
  for (i = 0; i < seg; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// procedural fallback plant: terracotta pot, rosette of curved leaves (one merged mesh)
function plantProc(h, seed) {
  var g = new THREE.Group(), r = rnd(seed || 9), parts = [], i, lg = leafGeo(1, .17, .9), pot = lathe([[0, 0], [.34, 0], [.42, .04], [.5, 1], [.54, 1.02], [.54, 1.12], [.48, 1.12], [.46, 1.0], [0, .96]], 18);
  var potH = h * .3, leafH = h * .8;
  parts.push({ g: pot, m: mat4(0, 0, 0, 0, 0, 0, potH * .5, potH, potH * .5), c: new THREE.Color('#B5663A') });
  parts.push({ g: new THREE.CylinderGeometry(.9, .9, .03, 14), m: mat4(0, potH * .9, 0, 0, 0, 0, potH * .21, 1, potH * .21), c: new THREE.Color('#3B2A1C') });
  for (i = 0; i < 22; i++) {
    var a = i / 22 * 6.283 + r() * .4, tilt = .25 + r() * .75, L = leafH * (.6 + r() * .55);
    parts.push({ g: lg, m: mat4(Math.cos(a) * .012, potH * .95, Math.sin(a) * .012, tilt, -a + Math.PI / 2, 0, L * .42, L, L * .42), c: new THREE.Color().setHSL(.27 + r() * .06, .5, .2 + r() * .12) });
  }
  var mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, emissive: 0x0d1a08 });
  var gg = mergeGeos(parts), m = new THREE.Mesh(gg, mt); m.frustumCulled = false; g.add(m);
  g.userData.size = h; return g;
}
var WINPLANT = null;
function buildWindow() {
  var P = THREE, x0 = WIN.x - WIN.w / 2, x1 = WIN.x + WIN.w / 2, h = WIN.y1 - WIN.y0, yc = (WIN.y0 + WIN.y1) / 2, d = WIN.d, z0 = WIN.z, W = WIN.w, i;
  M.reveal = pbr({ color: 0xEADFCB, roughness: .9, metalness: 0, emissive: 0x2a2418 });
  M.sash = pbr({ color: 0xEFE8DA, roughness: .55, metalness: 0, emissive: 0x1a1710 });
  M.winGlass = pbr({ color: 0xD4E9F0, transparent: true, opacity: .1, roughness: .02, metalness: 0, depthWrite: false, envMapIntensity: 2.2 }); M.winGlass.userData.env = 'glass';
  // reveal (the wall's thickness)
  roomG.add(box(.03, h, d, M.reveal, x0 + .015, yc, z0 - d / 2)); roomG.add(box(.03, h, d, M.reveal, x1 - .015, yc, z0 - d / 2));
  roomG.add(box(W, .03, d, M.reveal, WIN.x, WIN.y1 - .015, z0 - d / 2)); roomG.add(box(W, .03, d, M.reveal, WIN.x, WIN.y0 + .015, z0 - d / 2));
  // casing on the room side
  var cw = .06;
  roomG.add(box(cw, h + cw * 2, .028, M.wood, x0 - cw / 2, yc, z0 + .014)); roomG.add(box(cw, h + cw * 2, .028, M.wood, x1 + cw / 2, yc, z0 + .014));
  roomG.add(box(W + cw * 2, cw, .028, M.wood, WIN.x, WIN.y1 + cw / 2, z0 + .014));
  // sill board with a nose, apron underneath
  roomG.add(box(W + .2, .038, .36, M.wood, WIN.x, WIN.y0 - .019 + .0, z0 - d + .18 + .0 - 0.0));
  roomG.add(box(W + .12, .06, .03, M.wood, WIN.x, WIN.y0 - .07, z0 + .03));
  // sash set back in the reveal: frame + glazing bars + glass
  var sz = z0 - d * .62, fw = .045;
  roomG.add(box(fw, h - .03, .05, M.sash, x0 + .015 + fw / 2, yc, sz)); roomG.add(box(fw, h - .03, .05, M.sash, x1 - .015 - fw / 2, yc, sz));
  roomG.add(box(W - .06, fw, .05, M.sash, WIN.x, WIN.y1 - .015 - fw / 2, sz)); roomG.add(box(W - .06, fw * 1.2, .05, M.sash, WIN.x, WIN.y0 + .015 + fw * .6, sz));
  var iw = W - .06 - fw * 2, ih = h - .03 - fw * 2.2;
  roomG.add(box(.022, ih, .036, M.sash, WIN.x, yc, sz));
  [-1, 1].forEach(function (s) { roomG.add(box(iw, .022, .036, M.sash, WIN.x, yc + s * ih / 6.0 * 1.0, sz)); });
  var gl = new P.Mesh(G.plane, M.winGlass); gl.scale.set(iw + .02, ih + .02, 1); gl.position.set(WIN.x, yc, sz - .004); roomG.add(gl);
  // the outdoors: an inverted panorama sphere, bright and a little soft, drawn first
  var url = (/[?&]win=(\w+)/.exec(location.search) || [0, 'park'])[1];
  var sm = new P.MeshBasicMaterial({ color: 0xffffff, side: P.BackSide, depthWrite: false, fog: false, toneMapped: false });
  sm.color.setRGB(1.75, 1.75, 1.7);
  sm.onBeforeCompile = function (sh) { sh.fragmentShader = sh.fragmentShader.replace('vec4 texelColor = texture2D( map, vUv );', 'vec4 texelColor = texture2D( map, vUv, 1.6 );'); };
  var sky = new P.Mesh(new P.SphereGeometry(30, 48, 24), sm); sky.position.set(WIN.x, 1.7, z0 - 3); sky.rotation.y = url === 'park' ? 2.6 : 0.4; sky.rotation.x = url === 'forest' ? 0 : -.1; sky.renderOrder = -10; sky.frustumCulled = false; roomG.add(sky);
  tLoad(TXDIR_H + url + '.jpg', function (t) { t.encoding = P.sRGBEncoding; t.wrapS = P.RepeatWrapping; t.anisotropy = 4; sm.map = t; sm.needsUpdate = true; dirty = true; }, function () { sm.color.setRGB(.6, .78, 1); });
  // daylight: a soft spot from the opening onto the counter and floor, and the window's bars baked as a light patch on the floor
  var sp = new P.SpotLight(0xFFF0D2, 1.5, 6.5, .5, .95, 1.2); sp.position.set(WIN.x, yc + .1, z0 - .1); sp.target.position.set(WIN.x + .25, 0, z0 + 1.45); roomG.add(sp); roomG.add(sp.target); WIN.light = sp;
  var pt = new P.Mesh(G.plane, new P.MeshBasicMaterial({ map: sunPatchTex(), transparent: true, opacity: .32, blending: P.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, toneMapped: false }));
  pt.rotation.x = -Math.PI / 2; pt.scale.set(.82, 1.0, 1); pt.position.set(WIN.x + .1, .008, z0 + 1.0); pt.rotation.z = .0; roomG.add(pt);
  // plant on the sill (replaced by a supplied model when one is listed)
  WINPLANT = plantProc(.42, 21); WINPLANT.position.set(WIN.x + .03, WIN.y0, z0 - .06); roomG.add(WINPLANT); DEC.repl.sillplant = WINPLANT;
}
