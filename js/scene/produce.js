/* Produce baskets in drawers and hinged cabinets.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= produce: wicker baskets inside pull-out drawers and hinged cabinets under the right-hand worktop =================
var PB = { zone: null, hosts: [], open: null, pull: .36, cg: null, UOFF: .05, ready: false, want: null };
function sqn(c, n) { return (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 2 / n); }
// rolled-rim basket, super-elliptic plan, flared walls; uv in metres so the Wicker photo tile lands at its real scale
function basketGeo(w, d, h) {
  var prof = [[0, 1], [h * .25, 1.012], [h * .6, 1.04], [h, 1.075], [h + .002, 1.1], [h + .016, 1.1], [h + .016, 1.07]], seg = 44, pos = [], uv = [], idx = [], i, j, per = (w + d) * 1.9;
  prof.forEach(function (p) {
    for (j = 0; j <= seg; j++) {
      var a = j / seg * Math.PI * 2; pos.push(sqn(Math.cos(a), 4) * w / 2 * p[1], p[0], sqn(Math.sin(a), 4) * d / 2 * p[1]); uv.push(j / seg * per, p[0] * 1.3);
    }
  });
  for (i = 0; i < prof.length - 1; i++) for (j = 0; j < seg; j++) { var a0 = i * (seg + 1) + j, b0 = (i + 1) * (seg + 1) + j; idx.push(a0, b0, a0 + 1, a0 + 1, b0, b0 + 1); }
  var base = pos.length / 3; pos.push(0, .004, 0); uv.push(0, 0);
  for (j = 0; j <= seg; j++) { var a = j / seg * Math.PI * 2; pos.push(sqn(Math.cos(a), 4) * w / 2, .004, sqn(Math.sin(a), 4) * d / 2); uv.push(Math.cos(a) * w / 2, Math.sin(a) * d / 2); }
  for (j = 0; j < seg; j++) idx.push(base, base + 1 + j + 1, base + 1 + j);
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  var parts = [{ g: g, m: new THREE.Matrix4() }];
  [-1, 1].forEach(function (s) { parts.push({ g: new THREE.TorusGeometry(.04, .007, 5, 12, Math.PI), m: mat4(s * (w / 2 * 1.075 + .004), h * .72, 0, 0, Math.PI / 2, s < 0 ? Math.PI * .5 : -Math.PI * .5, 1, 1, 1) }); });
  return mergeGeos(parts);
}
function dispGeo(g, fn) { var p = g.attributes.position, v = new THREE.Vector3(), i; for (i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); fn(v, i); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; }
function nz3(x, y, z, s) { return Math.sin(x * 3.1 + s) * Math.sin(y * 2.7 + s * 1.7) * .5 + Math.sin(z * 3.9 - s * .6) * Math.sin(x * 2.3 + y * 1.9 + s) * .5; }
function lathePts(a, seg, sx) { return new THREE.LatheGeometry(a.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg || 14); }
function skinTex(kind) {
  var S = 128, c = cv(S, S), x = c.getContext('2d'), r = rnd(kind.length * 17 + 3), i;
  var B = { potato: '#B48A55', onion: '#C48638', garlic: '#EEE6D2', lemon: '#EFD233' }[kind];
  x.fillStyle = B; x.fillRect(0, 0, S, S);
  if (kind === 'potato') {
    for (i = 0; i < 700; i++) { x.fillStyle = 'rgba(' + (90 + r() * 40) + ',' + (60 + r() * 30) + ',30,' + (.08 + r() * .14) + ')'; x.fillRect(r() * S, r() * S, 1 + r() * 3, 1 + r() * 3); }
    for (i = 0; i < 14; i++) { x.fillStyle = 'rgba(70,42,20,.55)'; x.beginPath(); x.ellipse(r() * S, r() * S, 1.5 + r() * 1.5, 1 + r(), r() * 3, 0, 6.3); x.fill(); }
    for (i = 0; i < 9; i++) { x.fillStyle = 'rgba(120,80,40,.18)'; x.beginPath(); x.ellipse(r() * S, r() * S, 8 + r() * 14, 5 + r() * 8, r() * 3, 0, 6.3); x.fill(); }
  } else if (kind === 'onion') {
    for (i = 0; i < 90; i++) { var px = r() * S; x.strokeStyle = r() > .5 ? 'rgba(110,60,20,' + (.12 + r() * .25) + ')' : 'rgba(250,210,140,' + (.1 + r() * .2) + ')'; x.lineWidth = .6 + r() * 1.8; x.beginPath(); x.moveTo(px, 0); x.bezierCurveTo(px + (r() - .5) * 14, S * .3, px + (r() - .5) * 14, S * .7, px + (r() - .5) * 6, S); x.stroke(); }
    var g = x.createLinearGradient(0, 0, 0, S); g.addColorStop(0, 'rgba(60,30,10,.55)'); g.addColorStop(.12, 'rgba(60,30,10,0)'); g.addColorStop(.9, 'rgba(60,30,10,0)'); g.addColorStop(1, 'rgba(80,50,20,.6)'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  } else if (kind === 'garlic') {
    for (i = 0; i < 40; i++) { var qx = r() * S; x.strokeStyle = 'rgba(' + (150 + r() * 40) + ',' + (110 + r() * 30) + ',' + (150 + r() * 40) + ',' + (.18 + r() * .3) + ')'; x.lineWidth = 1 + r() * 2.2; x.beginPath(); x.moveTo(qx, S); x.bezierCurveTo(qx + 6, S * .6, qx - 6, S * .3, qx + (r() - .5) * 8, 0); x.stroke(); }
    var g2 = x.createLinearGradient(0, 0, 0, S); g2.addColorStop(0, 'rgba(120,90,60,.45)'); g2.addColorStop(.1, 'rgba(120,90,60,0)'); g2.addColorStop(.92, 'rgba(100,70,40,0)'); g2.addColorStop(1, 'rgba(100,70,40,.5)'); x.fillStyle = g2; x.fillRect(0, 0, S, S);
  } else {
    for (i = 0; i < 500; i++) { x.fillStyle = 'rgba(' + (200 + r() * 40) + ',' + (150 + r() * 40) + ',20,' + (.2 + r() * .3) + ')'; x.fillRect(r() * S, r() * S, 1, 1 + r()); }
    for (i = 0; i < 60; i++) { x.fillStyle = 'rgba(160,120,10,.35)'; x.beginPath(); x.arc(r() * S, r() * S, .8 + r() * .9, 0, 6.3); x.fill(); }
  }
  var t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
var PK = {};
function produceKind(id) {
  var key = /potato/.test(id) ? 'potato' : /onion/.test(id) ? 'onion' : /garlic/.test(id) ? 'garlic' : /ginger/.test(id) ? 'ginger' : /tomato/.test(id) ? 'tomato' : /lemon|lime/.test(id) ? 'lemon' : 'potato';
  if (PK[key]) return PK[key];
  var K = { key: key }, P = THREE;
  function phong(o) { return new P.MeshPhongMaterial(o); }
  if (key === 'potato') {
    K.geo = dispGeo(new P.SphereGeometry(1, 12, 9), function (v) { var k = 1 + .16 * nz3(v.x, v.y, v.z, 1.3); v.multiplyScalar(k); });
    K.mat = phong({ map: skinTex('potato'), shininess: 10, specular: 0x222018 }); K.sc = [.046, .029, .032]; K.cols = ['#FFFFFF', '#E8D2B0', '#D9B890', '#F3E3C8']; K.N = 46; K.up = 0; K.sp = [.078, .058];
  } else if (key === 'onion') {
    K.geo = dispGeo(lathePts([[0, 0], [.14, .015], [.5, .1], [.82, .3], [.98, .52], [.86, .78], [.5, .98], [.22, 1.14], [.08, 1.3], [0, 1.36]], 14), function (v) { var a = Math.atan2(v.z, v.x); var k = 1 + .025 * Math.sin(a * 6); v.x *= k; v.z *= k; });
    K.mat = phong({ map: skinTex('onion'), shininess: 28, specular: 0x4a3a20 }); K.sc = [.038, .05, .038]; K.cols = ['#FFFFFF', '#F4D9B4', '#E8A9A4', '#D98A9A', '#FFFFFF', '#F7E2C0']; K.N = 56; K.up = 1; K.sp = [.064, .062];
  } else if (key === 'garlic') {
    K.geo = dispGeo(lathePts([[0, 0], [.3, .04], [.78, .2], [1, .45], [.86, .74], [.4, .95], [.13, 1.12], [.06, 1.38], [0, 1.42]], 16), function (v) { var a = Math.atan2(v.z, v.x); var k = 1 + .06 * Math.cos(a * 7); v.x *= k; v.z *= k; });
    K.mat = phong({ map: skinTex('garlic'), shininess: 22, specular: 0x333028 }); K.sc = [.024, .032, .024]; K.cols = ['#FFFFFF', '#F4E8F0', '#EFE0D0', '#FFFFFF']; K.N = 40; K.up = 1; K.sp = [.05, .05];
  } else if (key === 'ginger') {
    var parts = [], rr = rnd(11);
    parts.push({ g: dispGeo(new P.SphereGeometry(1, 10, 8), function (v) { v.x *= 1.5; v.y *= .42; v.z *= .5; var k = 1 + .14 * nz3(v.x, v.y, v.z, 2.1); v.multiplyScalar(k); }), m: new THREE.Matrix4(), c: new THREE.Color('#C9A266') });
    [[.7, .1, .5, .5, .3], [-.5, .06, .55, -.6, .3], [.2, .08, -.55, -.3, .27], [-.8, .05, -.3, .9, .26]].forEach(function (l, i) {
      parts.push({ g: dispGeo(new P.SphereGeometry(1, 8, 6), function (v) { v.x *= 1.1; v.y *= .6; v.z *= .55; v.multiplyScalar(1 + .12 * nz3(v.x, v.y, v.z, i)); }), m: mat4(l[0], l[1], l[2], 0, l[3], 0, l[4] * 1.6, l[4], l[4] * 1.4), c: new THREE.Color('#D2AE74') });
    });
    K.geo = mergeGeos(parts);
    K.mat = phong({ vertexColors: true, shininess: 12, specular: 0x222018 }); K.sc = [.04, .04, .04]; K.cols = ['#FFFFFF', '#F0DCC0', '#E0C8A0']; K.N = 14; K.up = 0; K.sp = [.12, .08];
  } else if (key === 'tomato') {
    var tp = [], tg = dispGeo(new P.SphereGeometry(1, 12, 9), function (v) { v.y *= .84; if (v.y > .5) { var f = (v.y - .5) / .34; v.y -= .12 * f * f * Math.max(0, 1 - Math.hypot(v.x, v.z) * 1.3); } v.multiplyScalar(1 + .03 * nz3(v.x, v.y, v.z, 4)); });
    tp.push({ g: tg, m: new THREE.Matrix4(), c: new THREE.Color('#D3382C') });
    for (var q = 0; q < 5; q++) tp.push({ g: new P.ConeGeometry(.06, .34, 4), m: mat4(Math.sin(q * 1.2566) * .12, .8, Math.cos(q * 1.2566) * .12, Math.PI / 2 - .25, q * 1.2566, 0, 1, 1, .4), c: new THREE.Color('#4E8A34') });
    tp.push({ g: new P.CylinderGeometry(.04, .05, .14, 5), m: mat4(0, .84, 0), c: new THREE.Color('#5A8A3A') });
    K.geo = mergeGeos(tp); K.mat = phong({ vertexColors: true, shininess: 70, specular: 0x777777 }); K.sc = [.034, .034, .034]; K.cols = ['#FFFFFF', '#F8D8C8', '#F0B8A0', '#FFC8B8']; K.N = 44; K.up = 1; K.sp = [.064, .064];
  } else {
    K.geo = dispGeo(lathePts([[0, 0], [.1, .02], [.5, .1], [.85, .28], [1, .5], [.85, .74], [.5, .9], [.12, .98], [0, 1.04]], 14), function (v) { v.multiplyScalar(1 + .02 * nz3(v.x, v.y, v.z, 7)); });
    K.mat = phong({ map: skinTex('lemon'), shininess: 40, specular: 0x555533 }); K.sc = [.03, .066, .03]; K.cols = ['#FFFFFF', '#F2F0C0', '#E8E8A0', '#FFFFFF']; K.N = 44; K.up = 0; K.sp = [.066, .052]; K.side = 1;
  }
  return (PK[key] = K);
}
// a pile: layers shrink upwards, centre first, so a small amount reads as a small heap
function pileLayout(K, bw, bd, seed) {
  var out = [], r = rnd(seed), L = 0, sx = K.sp[0], sz = K.sp[1], ph = K.key === 'ginger' ? .045 : K.sc[1] * (K.key === 'onion' || K.key === 'garlic' || K.key === 'tomato' ? 1.55 : 1.25);
  while (out.length < K.N && L < 7) {
    var uw = bw * .86 * Math.pow(.84, L), ud = bd * .86 * Math.pow(.84, L), nx = Math.max(1, Math.floor(uw / sx)), nzz = Math.max(1, Math.floor(ud / sz)), lay = [], a, b;
    for (a = 0; a < nx; a++) for (b = 0; b < nzz; b++) {
      var x = (a - (nx - 1) / 2) * (uw / Math.max(1, nx)) + (r() - .5) * sx * .35, z = (b - (nzz - 1) / 2) * (ud / Math.max(1, nzz)) + (r() - .5) * sz * .35, off = (L % 2) * sx * .5 * (b % 2 ? 1 : -1) * .5;
      lay.push({ x: x + off, y: .012 + L * ph * .8 + (r() - .5) * .006, z: z, d: Math.hypot(x / uw, z / ud) });
    }
    lay.sort(function (p, q) { return p.d - q.d; }); lay.forEach(function (p) { if (out.length < K.N) out.push(p); }); L++;
  }
  return out;
}
// ---- supplied models for the produce baskets (instanced, capped for triangle budget, built when the drawer is first opened) ----
function produceSpec(it) {
  var id = it.id;
  if (/sweet/.test(id)) return { key: 'sweet_potato', side: 1, sc: 1, max: 14 };
  if (/onion/.test(id)) return { key: 'yellow_onion', sc: 1.15, max: 26 };
  if (/ginger/.test(id)) return { key: 'food_ginger_01', sc: 1, max: 8, flat: 1 };
  if (/lemon/.test(id)) return { key: 'lemon', key2: 'food_lime_01', side: 1, sc: 1.1, max: 20 };
  if (/lime/.test(id)) return { key: 'food_lime_01', side: 1, sc: 1.2, max: 20 };
  return null;
}
function hostOfObj(o) { var f = null; if (PB.hosts) PB.hosts.forEach(function (h) { if (h.items && h.items.indexOf(o) >= 0) f = h; }); return f; }
function swapProduce(obj, it, bw, bd, half, inst) {
  var W = window.WCModels, spec = produceSpec(it); if (!W || !spec) return;
  obj.wantMods = function () {
    if (obj.modAsked) return; obj.modAsked = true;
    W.init().then(function (ok) {
      if (!ok) return;
      return Promise.all([W.getModel(spec.key, { pr: 2 }), spec.key2 ? W.getModel(spec.key2, { pr: 2 }) : null]);
    }).then(function (ms) {
      if (!ms || !ms[0]) return;
      var sz = W.size(spec.key), kf = { key: /onion/.test(it.id) ? 'onion' : spec.flat ? 'ginger' : 'lemon', sc: [sz.x * spec.sc * .5, spec.flat ? .02 : spec.side ? sz.x * spec.sc * .64 : sz.y * spec.sc * .45, sz.z * spec.sc * .5], sp: [Math.max(sz.x, sz.z) * spec.sc * (spec.side ? 1.15 : .96) * (spec.flat ? 1.9 : 1) * (spec.side ? 1.2 : 1), Math.max(sz.x, sz.z) * spec.sc * 1.1 * (spec.flat ? 1.9 : 1)], N: spec.max };
      if (spec.side) kf.sp = [sz.y * spec.sc * 1.0, sz.x * spec.sc * 1.12];
      var pos = pileLayout(kf, bw, bd, hash(it.id) % 5000 + 3), r = rnd(hash(it.id) % 977 + 5), A = [], B = [];
      pos.forEach(function (p, i) {
        var s = spec.sc * (.92 + r() * .16), lime = spec.key2 && i % 4 === 3, key = lime ? spec.key2 : spec.key, z2 = W.size(key) || sz;
        var e = { x: p.x, z: p.z, s: s, ry: r() * 6.28 };
        if (spec.side) { e.rz = Math.PI / 2 + (r() - .5) * .3; e.y = p.y + z2.x * s * .5 + .004; } else if (spec.flat) { e.y = p.y + z2.y * s * .5 + .004; } else { e.rx = (r() - .5) * .25; e.rz = (r() - .5) * .25; e.y = p.y + z2.y * s * .5 + .004; }
        (lime ? B : A).push(e);
      });
      return Promise.all([W.cluster(spec.key, A, { center: true, pr: 2 }), B.length ? W.cluster(spec.key2, B, { center: true, pr: 2 }) : null]);
    }).then(function (cs) {
      if (!cs || !cs[0] || !obj.g.parent && !obj.g) return;
      obj.mods = []; var grp = new THREE.Group(); obj.modG = grp;
      cs.forEach(function (c) { if (c) c.children.forEach(function (im) { obj.mods.push(im); }); if (c) grp.add(c); });
      obj.g.add(grp); obj.modOn = true; var h = hostOfObj(obj); grp.visible = !!h && h.k > .02;
      obj.apply(obj.cur); dirty = true; shadowDirty = true;
    });
  };
  obj.modAsked = false;
}
function gateMods(h, k) { h.items.forEach(function (o) { if (o.wantMods && k > .02) o.wantMods(); if (o.modG) o.modG.visible = k > .02; }); }
var BASKG = {};
function buildBasketProduce(it) {
  var K = produceKind(it.id), half = !!it.halfBasket, bw = half ? .27 : .52, bd = .37, bh = .115, g = new THREE.Group(), obj = { it: it, g: g, K: K };
  var bk = 'b' + bw; var bgeo = BASKG[bk] || (BASKG[bk] = basketGeo(bw, bd, bh));
  var basket = new THREE.Mesh(bgeo, PM.wickerV); basket.castShadow = false; g.add(basket);
  var pos = pileLayout(K, bw, bd, hash(it.id) % 5000 + 3), N = pos.length, inst = new THREE.InstancedMesh(K.geo, K.mat, Math.max(1, N)), d = new THREE.Object3D(), r = rnd(hash(it.id) % 977 + 5), c = new THREE.Color(), i;
  var scale = K.key === 'potato' || K.key === 'onion' ? (half ? .9 : 1) : 1;
  for (i = 0; i < N; i++) {
    var p = pos[i], j = .88 + r() * .26;
    d.position.set(p.x, p.y + K.sc[1] * (K.key === 'ginger' ? .6 : K.key === 'lemon' ? .5 * (K.sc[0] / K.sc[1]) * 2 : .9), p.z);
    if (K.side) d.rotation.set(0, r() * 6.28, Math.PI / 2 + (r() - .5) * .3); else if (K.up) d.rotation.set((r() - .5) * .35, r() * 6.28, (r() - .5) * .35); else d.rotation.set((r() - .5) * .5, r() * 6.28, (r() - .5) * .5);
    d.scale.set(K.sc[0] * j * scale, K.sc[1] * j * scale, K.sc[2] * j * scale);
    if (K.side) { d.position.y = p.y + K.sc[0] * .9; }
    d.updateMatrix(); inst.setMatrixAt(i, d.matrix);
    c.set(K.cols[Math.floor(r() * K.cols.length)]); c.convertSRGBToLinear(); inst.setColorAt(i, c);
  }
  inst.instanceMatrix.needsUpdate = true; if (inst.instanceColor) inst.instanceColor.needsUpdate = true; inst.frustumCulled = false; inst.position.y = .0; g.add(inst);
  var hit = new THREE.Mesh(G.box, M.hit); hit.scale.set(bw + .04, bh + .1, bd + .04); hit.position.y = (bh + .1) / 2; hit.userData.id = it.id; g.add(hit); obj.hit = hit;
  var dot = new THREE.Mesh(G.sph, M.red); dot.scale.set(.02, .02, .02); dot.position.set(0, bh + .13, bd * .3); dot.visible = false; g.add(dot); obj.dot = dot;
  obj.w = bw; obj.h = bh + .08; obj.d = bd; obj.hostLocal = true; obj.nMax = N; obj.half = half;
  obj.apply = function (cur) {
    var f = Math.min(cur, 1.05), n = Math.max(0, Math.min(N, Math.ceil(f * N - .001))); inst.count = n; inst.visible = n > 0 && !obj.modOn;
    if (obj.mods) obj.mods.forEach(function (im) { im.count = Math.max(0, Math.min(im.userData.cap, Math.ceil(f * im.userData.cap - .001))); });
  };
  swapProduce(obj, it, bw, bd, half, inst);
  return obj;
}
// ---- the bank itself ----
function slotLayout() {
  // 4 pull-out drawers (bays 1, 2) then two hinged cabinets (bays 3, 4); a drawer holds one full basket or two half baskets
  return [
    { key: 'D0', kind: 'drawer', bay: 1, row: 1, cap: 1 }, { key: 'D1', kind: 'drawer', bay: 1, row: 0, cap: 1 },
    { key: 'D2', kind: 'drawer', bay: 2, row: 1, cap: 2 }, { key: 'D3', kind: 'drawer', bay: 2, row: 0, cap: 1 },
    { key: 'C3', kind: 'door', bay: 3, cap: 2, shelves: 2 }, { key: 'C4', kind: 'door', bay: 4, cap: 2, shelves: 2 }
  ];
}
function buildProduceBank(cg, u0, u1, y0, fh) {
  var P = THREE, L = u1 - u0, n = Math.max(1, Math.round(L / .62)), bw = L / n, zf = CD - .012, zn;
  PB.cg = cg;
  var g = new P.Group(); cg.add(g);
  var hostsDef = slotLayout(), halfH = fh / 2;
  var prodHosts = hostsDef.map(function (h) {
    h.zid = 'produce';
    var bx = u0 + (h.bay + .5) * bw, hg = new P.Group(); g.add(hg);
    h.g = hg; h.bx = bx; h.bw = bw; h.items = []; h.k = 0; h.tgt = 0; h.t0 = 0; h.from = 0; h.zones = [];
    var woodMat = M.cab, W = bw - .014;
    if (h.kind === 'drawer') {
      var cy = y0 + (h.row + .5) * halfH, H = halfH - .01;
      hg.position.set(bx, cy, 0);
      h.front = new P.Group(); hg.add(h.front);
      h.front.add(box(W, H, .022, woodMat, 0, 0, zf));
      h.front.add(box(W - .08, H - .08, .006, woodMat, 0, 0, zf + .013));        // raised panel
      var bar = cylM(.008, .26, M.steel, 0, 0, 0); bar.rotation.z = Math.PI / 2; bar.position.set(0, H / 2 - .045, zf + .04); h.front.add(bar);
      [-1, 1].forEach(function (s) { var st = cylM(.005, .028, M.steel, s * .12, H / 2 - .045, zf + .02); st.rotation.x = Math.PI / 2; st.position.z = zf + .028; h.front.add(st); });
      // tray: floor + four low walls + steel slide rails
      var tw = W - .06, td = CD - .12, tz = .07 + td / 2, tb = -H / 2 + .045;
      h.tray = new P.Group(); hg.add(h.tray);
      h.tray.add(box(tw, .014, td, M.woodLite, 0, tb, tz)); h.tray.add(box(.014, .075, td, M.woodLite, -tw / 2, tb + .038, tz)); h.tray.add(box(.014, .075, td, M.woodLite, tw / 2, tb + .038, tz)); h.tray.add(box(tw, .075, .014, M.woodLite, 0, tb + .038, .07)); h.tray.add(box(tw, H * .5, .014, M.cab, 0, tb - H * .25 + .02, zf - .025 - 0));
      [-1, 1].forEach(function (s) { h.tray.add(box(.012, .02, td * .9, M.steel, s * (tw / 2 + .012), tb + .06, tz)); });
      h.slotY = tb + .008; h.slotZ = tz; h.slotW = tw; h.panelY = 0; h.fw = W; h.fh = H; h.fz = zf + .0165;
      h.inner = new P.Group(); hg.add(h.inner);
    } else {
      // hinged cabinet: two shelves inside, door on a hinge at the right edge (towards the doorway)
      hg.position.set(bx, 0, 0);
      var Hd = fh - .014, hy = y0 + fh / 2;
      h.hinge = new P.Group(); h.hinge.position.set(bx + W / 2, hy, zf); g.add(h.hinge); hg.visible = true;
      var door = new P.Group(); door.position.set(-W / 2, 0, 0); h.hinge.add(door); h.front = door; h.door = door;
      door.add(box(W, Hd, .022, woodMat, 0, 0, 0)); door.add(box(W - .08, Hd - .08, .006, woodMat, 0, 0, .013));
      var bar2 = cylM(.008, .3, M.steel, 0, 0, 0); bar2.position.set(-W / 2 + .05, 0, .04); door.add(bar2);
      [-.14, .14].forEach(function (dy) { var st = cylM(.005, .028, M.steel, -W / 2 + .05, dy, .028); st.rotation.x = Math.PI / 2; st.position.set(-W / 2 + .05, dy, .028); door.add(st); });
      [0, 1].forEach(function (s) { hg.add(box(W - .03, .016, CD - .1, M.woodLite, 0, y0 + .12 + s * (fh / 2), (CD - .1) / 2 + .03)); });
      h.slotY = [y0 + .128, y0 + .128 + fh / 2]; h.slotZ = (CD - .1) / 2 + .04; h.fw = W; h.fh = Hd; h.fz = .0165; h.hy = hy;
      h.inner = new P.Group(); g.add(h.inner);
    }
    // drawer-front / door hit board (tap to open or close)
    var hb = new P.Mesh(G.box, M.hit); hb.userData.drawer = h.key;
    if (h.kind === 'drawer') { hb.scale.set(W, H, .06); hb.position.set(0, 0, zf + .01); h.front.add(hb); } else { hb.scale.set(W, Hd, .06); hb.position.set(-W / 2, 0, .01); h.door.add(hb); }
    h.hit = hb; PB.hitsD = PB.hitsD || []; PB.hitsD.push(hb);
    return h;
  });
  PB.hosts = PB.hosts.concat(prodHosts);
  var cuC = (u0 + u1) / 2 - PB.UOFF, bb = { u0: u0 + bw - PB.UOFF - .05, u1: u0 + bw * 5 - PB.UOFF + .05, y0: y0, y1: y0 + fh };
  zn = zones.produce = { gid: 'produce', c: { u: 'prodU', fz: CD + .02, fw: .8, pit: -24, dmax: 2.8, vo: -.08 }, un: UNITS.prodU, g: g, zh: [], bb: bb, bank: bb, ownBank: true,
    aw: new P.Vector3(1.38, .55, u0 + bw * 2 + .05), an: new P.Vector3(-1, 0, 0) };
  cg.updateMatrixWorld(true);
  zonePts.produce = cg.localToWorld(new P.Vector3(u0 + bw * 2.5, y0 + fh * .5, .35));
  zn.aw = cg.localToWorld(new P.Vector3(u0 + bw * 2.5, y0 + fh * .72, CD + .05));   // low on the cabinet fronts: at worktop height the tag sat on top of the right-hand carousel
  PB.ready = true;
}
function hostItems() {
  var ORD = ['onions', 'potatoes', 'garlic', 'ginger', 'tomatoes', 'lemons'];
  var list = ITEMS.filter(function (i) { return i.group === 'produce' && (i.place || 'pantry') === 'pantry'; });
  list.sort(function (a, b) { var p = ORD.indexOf(a.id), q = ORD.indexOf(b.id); return (p < 0 ? 99 : p) - (q < 0 ? 99 : q); });
  return list;
}
function dropObj(o) {
  var k = hits.indexOf(o.hit); if (k >= 0) hits.splice(k, 1);
  if (o.g.parent) o.g.parent.remove(o.g); if (o.ticket.parent) o.ticket.parent.remove(o.ticket);
  k = objs.indexOf(o); if (k >= 0) objs.splice(k, 1); delete byItem[o.it.id];
}
function layoutProduce() {
  if (!PB.ready) return;
  var list = hostItems(), li = 0;
  PB.hosts.forEach(function (h) {
    if (h.zid !== 'produce') return;
    h.items.forEach(function (o) { if (o.g.parent) o.g.parent.remove(o.g); if (o.ticket.parent) o.ticket.parent.remove(o.ticket); var k = hits.indexOf(o.hit); if (k >= 0) hits.splice(k, 1); });
    h.items = []; if (h.plateM) { if (h.plateM.parent) h.plateM.parent.remove(h.plateM); h.plateM = null; }
  });
  PB.hosts.forEach(function (h) {
    if (h.zid !== 'produce') return;
    var take = [], cap = h.kind === 'door' ? h.shelves : h.cap;
    while (take.length < cap && li < list.length) take.push(list[li++]);
    var want = h.kind === 'drawer' && cap === 2 && take.length === 2;
    h.items = take.map(function (it) {
      var o = byItem[it.id];
      if (o && !!o.half !== want) { dropObj(o); o = null; }
      it.halfBasket = want;
      if (!o) { o = buildItem(it); o.cur = o.tgt = o.ratio(); o.apply(o.cur); o.dot.visible = isLow(it); }
      return o;
    });
    h.items.forEach(function (o, i) {
      var x;
      if (h.kind === 'drawer') {
        x = o.half ? (i ? 1 : -1) * (h.slotW / 4 + .005) : 0;
        o.g.position.set(x, h.slotY, h.slotZ); h.inner.add(o.g);
        sizeTk(o.ticket); o.ticket.rotation.set(0, 0, 0); o.ticket.position.set(x * 1.12, -h.fh / 2 + TKH / 2 + .03, h.fz + .004); h.front.add(o.ticket);
      } else {
        h.inner.position.set(h.bx, 0, 0); o.g.position.set(0, h.slotY[i], h.slotZ); h.inner.add(o.g);
        x = h.items.length > 1 ? (i ? 1 : -1) * (h.fw / 4 - .02) : 0;
        sizeTk(o.ticket); o.ticket.rotation.set(0, 0, 0); o.ticket.position.set(x, -h.fh / 2 + TKH / 2 + .03, h.fz + .004); h.front.add(o.ticket);
      }
      o.ticket.visible = true;
    });
    if (h.items.length) {
      var nm = h.items.map(function (o) { return o.it.tag || o.it.name; }).join(' & ');
      h.plateM = plate3d(h.front, nm, .3, 0, h.kind === 'door' ? .05 : .035, h.fz + .003, 0);
    }
    applyHostOpen(h, h.k);
  });
  dirty = true;
}
function applyHostOpen(h, k) {
  var e = 1 - Math.pow(1 - k, 3);
  if (h.kind === 'drawer') { var pl = h.pull || PB.pull; h.front.position.z = pl * e; h.tray.position.z = pl * e; h.inner.position.z = pl * e; }
  else { h.hinge.rotation.y = e * 1.95; }
  var vis = k > .002;
  h.inner.visible = vis;
  h.items.forEach(function (o) {
    var hi = hits.indexOf(o.hit);
    if (k > .85 && hi < 0) hits.push(o.hit); else if (k <= .85 && hi >= 0) hits.splice(hi, 1);
  });
}
function hostByKey(k) { for (var i = 0; i < PB.hosts.length; i++) if (PB.hosts[i].key === k) return PB.hosts[i]; return null; }
function resetBankCfg(zn) { zn.bb = zn.bank; zn.c.pit = -24; zn.c.fz = CD + .02; zn.c.fw = .8; zn.c.dmin = null; zn.c.dmax = 2.8; zn.c.vo = -.08; }
function frameHost(h, on) {
  var zn = zones[h.zid] || zones.produce, bk = zn.bank;
  if (on && h.cab) {
    var uc = h.bx, yc = h.hy;
    if (h.kind === 'door') { zn.bb = { u0: uc - .34, u1: uc + .34, y0: yc - h.fh / 2 - .02, y1: yc + h.fh / 2 + .02 }; zn.c.pit = -12; zn.c.fz = CD + .05; zn.c.fw = .9; zn.c.dmin = 1.15; }
    else { zn.bb = { u0: uc - .34, u1: uc + .34, y0: yc - .28, y1: yc + .1 }; zn.c.pit = -66; zn.c.fz = CD + .32; zn.c.fw = .34; zn.c.dmin = .62; zn.c.vo = .3; }
    zn.c.dmax = null; if (h.kind === 'door') zn.c.vo = 0;
  } else if (on) {
    var u = h.bx - PB.UOFF, y = h.kind === 'drawer' ? h.g.position.y : h.hy;
    if (h.kind === 'door') { zn.bb = { u0: u - .34, u1: u + .34, y0: y - .36, y1: y + .36 }; zn.c.pit = -14; zn.c.fz = CD + .05; zn.c.fw = .9; zn.c.dmin = 1.3; } else { zn.bb = { u0: u - .34, u1: u + .34, y0: y - .24, y1: y + .12 }; zn.c.pit = -44; zn.c.fz = CD + .14; zn.c.fw = .66; zn.c.dmin = .9; }
    zn.c.dmax = null; zn.c.vo = 0;
  } else { resetBankCfg(zn); }
  if (Z.on && Z.gid === h.zid) T.zoomRefit();
}
T.drawerKey = function () { return PB.open; };
T.hostList = function () { return PB.hosts.map(function (h) { return { key: h.key, zid: h.zid, kind: h.kind, name: h.name, n: h.its ? h.its.length : (h.items || []).length, built: !!h.built, k: h.k }; }); };
T.hostDbg = function (k) { var h = hostByKey(k); scene.updateMatrixWorld(true); var v = new THREE.Vector3(); return h.items.map(function (o) { o.g.getWorldPosition(v); var a = v.toArray().map(function (x) { return +x.toFixed(3); }); o.ticket.getWorldPosition(v); return { id: o.it.id, w: +o.w.toFixed(3), d: +o.d.toFixed(3), h: +o.h.toFixed(3), g: a, tk: v.toArray().map(function (x) { return +x.toFixed(3); }), tkVis: o.ticket.visible, tkMat: o.ticket.material.visible, map: !!o.ticket.material.map, par: !!o.ticket.parent, sc: o.ticket.scale.x, ren: o.ticket.renderOrder }; }); };
T.camInfo = function () { return { pos: camera.position.toArray().map(function (x) { return +x.toFixed(3); }), rot: [camera.rotation.x, camera.rotation.y, camera.rotation.z].map(function (x) { return +x.toFixed(3); }), fov: camera.fov, Z: { on: Z.on, gid: Z.gid, cu: Z.cu, cv: Z.cv, zoom: Z.zoom, fly: !!Z.fly }, bb: zones[Z.gid] && zones[Z.gid].bb, c: zones[Z.gid] && zones[Z.gid].c }; };
T.buildHosts = function () { PB.hosts.forEach(function (h) { if (h.cab && !h.built) cabFill(h); }); return PB.hosts.length; };
T.hostZone = function (key) { var h = hostByKey(key); return h ? h.zid : null; };
T.hostOfItem = function (it) { var zn = zones[it.group]; if (!zn || !zn.cab) return null; var hi = it.hi == null || it.hi >= zn.hl.length ? zn.hl.length - 1 : it.hi; return zn.hl[hi].key; };
T.want = function (key) { PB.want = key; };
T.drawerOpen = function (key) {
  var h = hostByKey(key); if (!h) return;
  if (h.cab && !h.built) cabFill(h);
  if (PB.open && PB.open !== key) { var o = hostByKey(PB.open); o.tgt = 0; o.t0 = performance.now(); o.from = o.k; }
  PB.open = key; h.tgt = 1; h.t0 = performance.now(); h.from = h.k;
  if (reduced()) { h.k = 1; applyHostOpen(h, 1); PB.hosts.forEach(function (q) { if (q !== h) { q.k = 0; q.tgt = 0; applyHostOpen(q, 0); } }); }
  frameHost(h, true); dirty = true; if (T.onHost) T.onHost();
};
T.drawerClose = function () {
  if (!PB.open) return; var h = hostByKey(PB.open); PB.open = null; h.tgt = 0; h.t0 = performance.now(); h.from = h.k;
  if (reduced()) { h.k = 0; applyHostOpen(h, 0); }
  frameHost(h, false); dirty = true; if (T.onHost) T.onHost();
};
T.drawerToggle = function (key) { if (PB.open === key) T.drawerClose(); else T.drawerOpen(key); };
function closeAllDrawers(instant) {
  PB.open = null;
  PB.hosts.forEach(function (h) { if (instant) { h.k = h.tgt = 0; applyHostOpen(h, 0); } else if (h.k > 0) { h.tgt = 0; h.t0 = performance.now(); h.from = h.k; } });
  Object.keys(zones).forEach(function (g) { var z = zones[g]; if (z.bank) resetBankCfg(z); });
}
function drawerStep(now) {
  var any = false;
  for (var i = 0; i < PB.hosts.length; i++) {
    var h = PB.hosts[i]; if (h.k === h.tgt) continue;
    var t = (now - h.t0) / 450, k = h.from + (h.tgt - h.from) * Math.min(1, Math.max(0, t));
    if (t >= 1) k = h.tgt; h.k = k; applyHostOpen(h, k); gateMods(h, k); any = true;
  }
  return any;
}
