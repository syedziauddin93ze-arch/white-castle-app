/* Shelving, far-batch LOD, pages, zones, turntables, apothecary wall.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- shelving: rows stand shoulder to shoulder, small jars get a raised second row behind ----------
var DEPTH = .5, CT = .92, CD = .6, PM = {}, plateAtlas = null, PLATE_N = 64, plateNames = [];
function boxGeo(w, h, d) {
  var g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv, sc = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]], f, i, k;
  for (f = 0; f < 6; f++) for (i = 0; i < 4; i++) { k = f * 4 + i; uv.setXY(k, uv.getX(k) * sc[f][0], uv.getY(k) * sc[f][1]); }
  // end grain: the two faces across the longest axis are darker (read as sawn ends on wood materials that use vertex colours)
  var ax = w >= h && w >= d ? 0 : h >= d ? 1 : 2, cl = new Float32Array(72);
  for (k = 0; k < 24; k++) { var e = Math.floor(k / 4 / 2) === ax ? .52 : 1; cl[k * 3] = e; cl[k * 3 + 1] = e * .97; cl[k * 3 + 2] = e * .94; }
  g.setAttribute('color', new THREE.BufferAttribute(cl, 3));
  return g;
}
function Acc() { this.p = {}; }
Acc.prototype.add = function (mk, geo, x, y, z, rx, ry, rz, sx, sy, sz, col) {
  (this.p[mk] = this.p[mk] || []).push({ g: geo, m: mat4(x, y, z, rx, ry, rz, sx === undefined ? 1 : sx, sy === undefined ? 1 : sy, sz === undefined ? 1 : sz), c: col === undefined || col === null ? null : lin(col) });
};
Acc.prototype.box = function (mk, w, h, d, x, y, z, rx, ry, rz, col) { this.add(mk, boxGeo(w, h, d), x, y, z, rx, ry, rz, 1, 1, 1, col); };
var NOSH = { aoV: 1, shadow: 1, plate: 1, led: 1, disc: 1, glow: 1 };
Acc.prototype.flush = function (parent) {
  for (var k in this.p) if (this.p[k].length) { var m = new THREE.Mesh(mergeGeos(this.p[k]), PM[k]); m.frustumCulled = true; if (!NOSH[k]) m.castShadow = m.receiveShadow = true; parent.add(m); }
  this.p = {};
};
function plasterBump() {   // almost flat: a faint orange-peel only
  var c = cv(256, 256), x = c.getContext('2d'), r = rnd(31), i;
  x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256);
  for (i = 0; i < 1800; i++) { var v = Math.floor(116 + r() * 24); x.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.5)'; x.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  return ctex(c, [.8, .8], true);
}
// over/under basket weave: 8 x 8 cells in 256 px; each strand is shaded like a round cane (colour + matching height map)
function wickerTex(bump) {
  var S = 256, n = 8, cs = S / n, c = cv(S, S), x = c.getContext('2d'), r = rnd(bump ? 41 : 42), i, j;
  x.fillStyle = bump ? '#101010' : '#5A3C1C'; x.fillRect(0, 0, S, S);
  for (i = 0; i < n; i++) for (j = 0; j < n; j++) {
    var horiz = (i + j) % 2 === 0, X = i * cs, Y = j * cs, tone = .82 + r() * .3, g;
    if (horiz) { g = x.createLinearGradient(0, Y, 0, Y + cs); } else { g = x.createLinearGradient(X, 0, X + cs, 0); }
    if (bump) { g.addColorStop(0, '#303030'); g.addColorStop(.5, '#f0f0f0'); g.addColorStop(1, '#303030'); }
    else { var k = function (a) { return 'rgb(' + Math.round(a[0] * tone) + ',' + Math.round(a[1] * tone) + ',' + Math.round(a[2] * tone) + ')'; }; g.addColorStop(0, k([118, 80, 40])); g.addColorStop(.45, k([218, 172, 104])); g.addColorStop(.6, k([226, 182, 116])); g.addColorStop(1, k([112, 76, 38])); }
    x.fillStyle = g; if (horiz) x.fillRect(X, Y + 1, cs, cs - 2); else x.fillRect(X + 1, Y, cs - 2, cs);
    if (!bump) { x.strokeStyle = 'rgba(70,40,12,.25)'; x.lineWidth = 1; for (var q = 0; q < 3; q++) { x.beginPath(); if (horiz) { var yy = Y + 4 + r() * (cs - 8); x.moveTo(X, yy); x.lineTo(X + cs, yy + (r() - .5)); } else { var xx = X + 4 + r() * (cs - 8); x.moveTo(xx, Y); x.lineTo(xx + (r() - .5), Y + cs); } x.stroke(); } }
  }
  return ctex(c, [4, 4], !!bump);
}
function drawPlateCell(x, w, h, text) {
  var g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#FFF0B0'); g.addColorStop(.55, '#D9A24C'); g.addColorStop(1, '#B5782A');
  x.fillStyle = g; rrect(x, 3, 3, w - 6, h - 6, 10); x.fill(); x.strokeStyle = '#8A5A12'; x.lineWidth = 3; x.stroke();
  x.fillStyle = '#3B2308'; x.textAlign = 'center'; x.textBaseline = 'middle';
  var fs = 30; do { x.font = '900 ' + fs + 'px Nunito, sans-serif'; fs -= 2; } while (x.measureText(text).width > w - 24 && fs > 12);
  x.fillText(text, w / 2, h / 2 + 2);
}
function drawPlateAtlas() {
  var c = plateAtlas.c, x = c.getContext('2d'), h = c.height / PLATE_N;
  x.clearRect(0, 0, c.width, c.height);
  plateNames.forEach(function (n, i) { x.save(); x.translate(0, i * h); drawPlateCell(x, c.width, h, n); x.restore(); });
  plateAtlas.t.needsUpdate = true;
}
function plateGeo(name) {
  if (!plateAtlas) { var c = cv(256, 60 * PLATE_N); plateAtlas = { c: c, t: ctex(c) }; PM.plate = new THREE.MeshBasicMaterial({ map: plateAtlas.t, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }); }
  var i = plateNames.indexOf(name); if (i < 0) { i = plateNames.length; plateNames.push(name); drawPlateAtlas(); }
  var g = new THREE.PlaneGeometry(1, 1), uv = g.attributes.uv, v0 = 1 - (i + 1) / PLATE_N, v1 = 1 - i / PLATE_N;
  for (var k = 0; k < 4; k++) uv.setXY(k, uv.getX(k), uv.getY(k) ? v1 : v0);
  return g;
}
function initPM() {
  var P = THREE;
  PM.wood = M.wood.clone(); PM.wood.userData.wd = 1; PM.wood.map = quarter(M.wood.map); PM.wood.roughnessMap = quarter(M.wood.roughnessMap); PM.wood.bumpMap = quarter(M.wood.bumpMap); PM.wood.vertexColors = true;
  PM.woodLite = M.woodLite.clone(); PM.woodLite.userData.wd = 1; PM.woodLite.vertexColors = true; PM.stone = M.stone; PM.stone.userData.wd = 1; PM.cab = M.cab; PM.steel = M.steel; PM.steel.userData.wd = 1; PM.splash = M.splash;
  PM.aoV = M.aoV; PM.shadow = M.shadow; PM.brass = M.brass;
  PM.glow = new P.MeshBasicMaterial({ map: radialTex([[0, 'rgba(255,226,170,.9)'], [.25, 'rgba(255,205,130,.38)'], [1, 'rgba(255,190,100,0)']], 128), blending: P.AdditiveBlending, transparent: true, depthWrite: false, opacity: .55, toneMapped: false, fog: false });
  PM.led = new P.MeshBasicMaterial({ color: 0xFFE2B0, toneMapped: false }); PM.disc = new P.MeshBasicMaterial({ color: 0xFFF4DA, toneMapped: false });
  PM.metalV = pbr({ vertexColors: true, metalness: .85, roughness: .34, envMapIntensity: 1.1 }); PM.metalV.userData.env = 'metal';
  PM.matteV = new P.MeshLambertMaterial({ vertexColors: true, emissive: 0x120e08 });
  PM.sage = pbr({ map: M.cab.map, vertexColors: true, color: 0xFFFFFF, roughness: .6, metalness: 0 });
  PM.cork = pbr({ map: corkTex(), bumpMap: corkTex(1), bumpScale: 1.4, color: 0xFFFFFF, roughness: .95, metalness: 0 });
  PM.brassCap = pbr({ vertexColors: true, color: 0xFFFFFF, metalness: .9, roughness: .42, envMapIntensity: 1.2, emissive: 0x3a2608 }); PM.brassCap.userData.env = 'metal';
  PM.steelCap = pbr({ vertexColors: true, color: 0xFFFFFF, metalness: .85, roughness: .36, envMapIntensity: 1.1 }); PM.steelCap.userData.env = 'metal';
  PM.woodV = pbr({ map: M.woodLite.map, roughnessMap: M.woodLite.roughnessMap, bumpMap: M.woodLite.bumpMap, bumpScale: 2, vertexColors: true, roughness: .95, metalness: 0 });
  PM.butcher = pbr({ map: M.woodLite.map, roughnessMap: M.woodLite.roughnessMap, bumpMap: M.woodLite.bumpMap, bumpScale: 1, vertexColors: true, roughness: .8, metalness: 0 });
  PM.garlic = pbr({ map: skinTex('garlic'), vertexColors: true, color: 0xFFFFFF, roughness: .78, metalness: 0, emissive: 0x15110c });
  PM.onion = pbr({ map: skinTex('onion'), vertexColors: true, color: 0xFFFFFF, roughness: .55, metalness: 0, emissive: 0x100804 });
  PM.tinFar = pbr({ vertexColors: true, metalness: .5, roughness: .32, envMapIntensity: 1.2, emissive: 0x16140f }); PM.tinFar.userData.env = 'metal';
  PM.glaze = pbr({ vertexColors: true, roughness: .28, metalness: 0, envMapIntensity: 1.0 }); PM.glaze.userData.env = 'stone';
  PM.wickerV = pbr({ map: wickerTex(), bumpMap: wickerTex(1), bumpScale: 1.6, vertexColors: true, side: P.DoubleSide, roughness: .85, metalness: 0, emissive: 0x1a1208 });
}
var PLW = .14, PSC = PLW / TKW;
function sw(o) { return o.pl ? Math.max(o.w, PLW + .01) : Math.max(o.w, TKW + .012); }   // slot width: never narrower than one ticket, so tickets never overlap
function rowPos(list, cx) {
  var gap = .012, tot = 0, xs = [], x;
  list.forEach(function (o) { tot += sw(o); }); tot += gap * Math.max(0, list.length - 1);
  x = cx - tot / 2; list.forEach(function (o) { xs.push(x + sw(o) / 2); x += sw(o) + gap; });
  return { xs: xs, total: tot };
}
// oak shelves set into the stone niche: thick boards resting in the reveal, a warm LED hidden under every front lip
function buildUnit(W, H, boards) {
  var u = new THREE.Group(), A = new Acc(), OAK = 0xE6C494, LIP = 0xCFA878;
  A.add('shadow', G.plane, 0, CT + .006, DEPTH * .6, -Math.PI / 2, 0, 0, W * .95, .9, 1);
  boards.forEach(function (b) {
    if (b.ct) return;
    var y = b.y, L = b.L ? b.L + .06 : W - .08, bcx = b.cx || 0, bt = b.cap ? .06 : .045;
    A.add('aoV', G.plane, bcx, y - bt - .11, .006, 0, 0, 0, L, .22, 1);
    A.box('woodLite', L, bt, DEPTH, bcx, y - bt / 2, DEPTH / 2, 0, 0, 0, OAK);
    A.box('woodLite', L + .02, bt * .55, .03, bcx, y - bt * .72, DEPTH + .004, 0, 0, 0, LIP);
    if (!b.cap) A.box('led', L - .06, .008, .02, bcx, y - bt - .004, DEPTH - .05);
  });
  A.flush(u);
  return u;
}
function place(o, unit, x, y, z) { o.g.position.set(x, y, z); o.g.scale.setScalar(1); unit.add(o.g); }
// ---------- far batch: every shelf zone is also drawn as a handful of merged meshes (one atlas holds all its labels and tickets) ----------
// Zones that are not zoomed into show only this; the real jars (with textures, grain LOD, fill animation) are made when the zone is entered.
var FG = null, FARM = null, FLC = {};
var FAC = { W: 1024, CW: 128, LH: 88, TH: 54, COLS: 8 };
function farInit() {
  if (FG) return;
  var P = THREE;
  FG = { cyl: new P.CylinderGeometry(1, 1, 1, 10, 1, false), plane: new P.PlaneGeometry(1, 1), sph: new P.SphereGeometry(1, 6, 4), jar: {}, arcs: {}, arc: function (r, h, a, l) { var k = [r, h, a, l].join(); return FG.arcs[k] || (FG.arcs[k] = new P.CylinderGeometry(r, r, h, 3, 1, true, a * D2R, l * D2R)); } };
  FG.cyl.translate(0, .5, 0); FG.box = new P.BoxGeometry(1, 1, 1); FG.box.translate(0, .5, 0);
  FARM = {
    glass: new P.MeshPhongMaterial({ color: 0x9ED8CA, transparent: true, opacity: .13, specular: 0xffffff, shininess: 110, side: P.DoubleSide, depthWrite: false }), metal: PM.metalV, matte: PM.matteV, shine: M.shine,
    fill: new P.MeshLambertMaterial({ vertexColors: true, emissive: 0x16110a }),
    grain: new P.MeshLambertMaterial({ vertexColors: true, emissive: 0x16110a }),
    shadow: M.shadow
  };
  (function () { var bt = M.burlap.map.clone(); bt.needsUpdate = true; bt.wrapS = bt.wrapT = P.RepeatWrapping; bt.repeat.set(3.2, 2.6); FARM.burlap = new P.MeshLambertMaterial({ map: bt, vertexColors: true, emissive: 0x2a2214, side: P.DoubleSide }); if (REAL.hessian) adopt([{ m: FARM.burlap }], REAL.hessian, Object.assign({}, TEX.hessian, { keep: false })); })();
  // far glass: fresnel rim so the jars read as glass from a distance (thick double wall + brighter, tinted edges)
  FARM.glass.onBeforeCompile = function (sh) {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', 'float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.7);\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.66,0.8,0.78), fr * 0.5);\n gl_FragColor.a = clamp(gl_FragColor.a * (0.7 + 5.0 * fr), 0.0, 0.8);\n#include <dithering_fragment>');
  };
  // baked-looking grain for the merged view: a cheap object-space speckle on the contents (no textures)
  FARM.grain.onBeforeCompile = function (sh) {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGP;\nfloat gh(vec3 p){return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453);}')
      .replace('#include <color_fragment>', '#include <color_fragment>\n float gn = gh(floor(vGP*vec3(120.0))); float gn2 = gh(floor(vGP*vec3(52.0))+3.1); diffuseColor.rgb *= 0.55 + 0.7*gn + 0.35*gn2;');
  };
  FG.sacks = {}; FG.sack = function (seed) { return FG.sacks[seed] || (FG.sacks[seed] = sackBody(1, seed)); }; FG.cuffs = {}; FG.cuff = function (seed) { return FG.cuffs[seed] || (FG.cuffs[seed] = sackCuffGeo(seed)); };
  FG.dome = lathe([[.86, 0], [.7, .045], [.4, .085], [0, .1]], 14);
}
function remapUV(g, u0, u1, vb, vt) { var uv = g.attributes.uv, i; for (i = 0; i < uv.count; i++) uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), vb + uv.getY(i) * (vt - vb)); return g; }
function farGlassGeo(r, h, hb) {
  var k = r.toFixed(4) + h.toFixed(4); if (FG.jar[k]) return FG.jar[k];
  return (FG.jar[k] = lathe([[0, 0], [r * .9, 0], [r, h * .1], [r, hb], [r * .82, hb + h * .07], [r * .77, h * .93]], 12));
}
function farLabelCell(it) {
  var e = texCache['L' + it.id]; if (!e) return null;
  var key = it.id + '|' + e.text, c = FLC[key];
  if (!c) {
    var W = 128, H = clamp(Math.round(128 * e.h / e.w), 48, 160), s = cv(W, H); drawLabel(s, e.text, Math.round(e.fm * (W / e.w)), e.style);
    c = FLC[key] = s; if (e.style === 'slate') s.slate = 1;
  }
  return c;
}
// generic far shape for fridge items: the item's own meshes are merged (vertex colours from their materials) with the fill state at the current amount; labels go to the atlas
var BAKE_SKIP = null;
function bakeObj(o, B, Mi) {
  var P = THREE, labs = [], r = Math.min(1, Math.max(0, o.ratio()));
  o.apply(r);
  function rec(node, Mp) {
    var Mn;
    if (node === o.g) Mn = new P.Matrix4(); else { if (!node.visible) return; node.updateMatrix(); Mn = Mp.clone().multiply(node.matrix); }
    if (node.isMesh) {
      var mt = node.material;
      if (mt && mt.visible !== false && mt !== M.hit && mt !== M.shadow && mt !== M.red) {
        if (mt.lab) labs.push({ g: node.geometry, m: Mn, e: mt.lab });
        else {
          var col = mt.color ? mt.color.clone() : new P.Color(1, 1, 1), bk = mt.transparent ? B.glass : B.matte, k, mm = new P.Matrix4();
          if (node.isInstancedMesh) { for (k = 0; k < node.count; k++) { node.getMatrixAt(k, mm); bk.push({ g: node.geometry, m: Mi.clone().multiply(Mn).multiply(mm), c: mt.transparent ? null : col }); } }
          else bk.push({ g: node.geometry, m: Mi.clone().multiply(Mn), c: mt.transparent ? null : col });
        }
      }
    }
    node.children.forEach(function (c) { rec(c, Mn); });
  }
  rec(o.g, null);
  o.apply(o.cur);
  return labs;
}
function farBuild(zn) {
  if (!FG) farInit();
  var far = zn.far || (zn.far = {}), list = zn.list || [], P = THREE, i;
  if (far.gs) far.gs.forEach(function (gg) { if (gg.parent) gg.parent.remove(gg); });
  if (far.meshes) far.meshes.forEach(function (m) { m.geometry.dispose(); });
  var n = list.length, cols = FAC.COLS, rowsL = Math.ceil(n / cols), rowsT = Math.ceil(n / cols), need = Math.max(64, rowsL * FAC.LH + rowsT * FAC.TH), H = 64;
  while (H < need) H *= 2;
  if (!far.c || far.c.height !== H) { far.c = cv(FAC.W, H); if (far.t) far.t.dispose(); far.t = ctex(far.c); far.t.generateMipmaps = true; if (!far.mat) far.mat = new P.MeshBasicMaterial({ transparent: true, alphaTest: .35, polygonOffset: true, polygonOffsetFactor: -3 }); far.mat.map = far.t; far.mat.needsUpdate = true; }
  var x = far.c.getContext('2d'), W = FAC.W, yT0 = rowsL * FAC.LH;
  x.clearRect(0, 0, W, H);
  var frames = zn.frames || [{ par: zn.g, list: list }], base = 0, Bs = [], B, Mi = new P.Matrix4();
  frames.forEach(function () { Bs.push({ cork: [], glass: [], metal: [], tin: [], matte: [], fill: [], grain: [], shadow: [], atlas: [], shine: [], burlap: [], wood: [] }); });
  frames.forEach(function (fr, fi) { B = Bs[fi]; fr.list.forEach(function (o, i0) { var idx = base + i0;
    var it = o.it, col = idx % cols, row = Math.floor(idx / cols), lx = col * FAC.CW, ly = row * FAC.LH, tx = col * FAC.CW, ty = yT0 + row * FAC.TH;
    var lc = farLabelCell(it); if (lc) x.drawImage(lc, 0, 0, lc.width, lc.height, lx, ly, FAC.CW, FAC.LH);
    x.save(); x.translate(tx, ty); x.scale(FAC.CW / TCW, FAC.TH / TCH); paintTicket(x, it, o.pl); x.restore();
    o.g.updateMatrix(); Mi.copy(o.g.matrix);
    function M4(px, py, pz, rx, ry, rz, sx, sy, sz) { return Mi.clone().multiply(mat4(px, py, pz, rx, ry, rz, sx, sy, sz)); }
    var ratio = Math.min(1, Math.max(0, o.ratio())), low = isLow(it), T = o.farT, e = texCache['L' + it.id];
    // contact shadow
    if (!o.tbl && !o.rail && T !== 'drawer') B.shadow.push({ g: G.plane, m: M4(0, .004, 0, -Math.PI / 2, 0, 0, o.w * 1.9, o.d * 1.9, 1) });
    var lab = o.labG, lg, bakeLabs = null;
    if (T === 'jar') {
      var r = o.jr, h = o.jh, hb = o.jhb, fh = (hb * .97 - h * .045) * ratio, lr = r * .83, lh = h * .085;
      B.glass.push({ g: window.WCQ < 1 ? farGlassGeo(r, h, hb) : jarFarGeo(r, h, hb), m: Mi.clone() }); B.shine.push({ g: FG.arc(r * 1.012, hb * .8, -62, 7), m: M4(0, hb * .5 + h * .03, 0, 0, 0, 0, 1, 1, 1) });
      if (fh > .004) B[o.K.kind === 'cream' || window.WCQ < 1 ? 'fill' : 'grain'].push({ g: FG.cyl, m: M4(0, h * .07, 0, 0, 0, 0, r * .885, fh, r * .885), c: lin(o.K.col).multiplyScalar(.82) });
      B.matte.push({ g: FG.cyl, m: M4(0, h * .925, 0, 0, 0, 0, r * .8, h * .03, r * .8), c: lin(0x6A4A28) });
      var lk0 = lidKind(it), lbk = lk0 === 'cork' ? B.cork : lk0 === 'wood' ? B.wood : B.metal;
      if (window.WCQ < 1) lbk.push({ g: FG.cyl, m: M4(0, h * .935, 0, 0, 0, 0, lr, lh, lr), c: lin(lidColor(it)) }); else lbk.push({ g: lidFarGeo(r, h), m: Mi.clone(), c: lin(lidColor(it)) });
    } else if (T === 'tin' || T === 'can') {
      var tr = o.fr, th = o.fh2;
      B[T === 'can' ? 'metal' : 'tin'].push({ g: FG.cyl, m: M4(0, 0, 0, 0, 0, 0, tr, th * .98, tr), c: lin(T === 'can' ? it.color : 0xF2F0EA) });
      B[T === 'can' ? 'metal' : 'tin'].push({ g: FG.cyl, m: M4(0, th * .98, 0, 0, 0, 0, tr * 1.04, th * .17, tr * 1.04), c: lin(T === 'can' ? 0xCFCFCF : 0xE4E2DC) });
    } else if (T === 'bottle') {
      var br = o.fr, bh = o.fh2;
      B.glass.push({ g: farGlassGeo(br, bh, bh * .6), m: Mi.clone() });
      if (ratio > .02) B.fill.push({ g: FG.cyl, m: M4(0, bh * .03, 0, 0, 0, 0, br * .92, bh * .52 * ratio, br * .92), c: lin(it.color) });
      B.metal.push({ g: FG.cyl, m: M4(0, bh * .9, 0, 0, 0, 0, br * .42, bh * .07, br * .42), c: lin(0xC9962E) });
    } else if (T === 'sack') {
      var sy = o.fh2 * (.42 + .58 * ratio), rw = o.fr;
      var bc = sackColor(it), sd = o.seed || it.id.length * 7 + 3, tp = sackTagPose(rw, sy, sd);
      B.burlap.push({ g: FG.sack(sd), m: M4(0, 0, 0, 0, 0, 0, rw, sy, rw * .74), c: bc });
      B.burlap.push({ g: FG.cuff(sd), m: M4(0, sy * .99, 0, 0, 0, 0, rw, rw, rw * .74), c: bc });
      if (ratio > .02) B.fill.push({ g: FG.dome, m: M4(0, sy * .97 - rw * .05, 0, 0, 0, 0, rw, rw, rw * .74), c: lin(it.color) });
      B.atlas.push({ g: remapUV(new P.PlaneGeometry(.16, .112), (lx + 1) / W, (lx + FAC.CW - 1) / W, 1 - (ly + FAC.LH - 1) / H, 1 - (ly + 1) / H), m: M4(0, tp.y, tp.z, -.06, 0, tp.rz, 1, 1, 1) });
      var ty0 = tp.y + .112 * .5 * .78, ty1 = sy * .99 - rw * .1; B.matte.push({ g: FG.cyl, m: M4(-Math.sin(tp.rz) * .03, ty0, tp.z - .002, 0, 0, 0, .0016, Math.max(.005, ty1 - ty0), .0016), c: lin(0xB8955E) });
      if (ratio > 1) B.matte.push({ g: FG.cyl, m: M4(0, sy, 0, 0, 0, 0, rw * .62, .08, rw * .5), c: lin(it.color) });
    } else if (T === 'drawer') {
      var gh2 = .05 * ratio;
      B.wood.push({ g: boxGeo(DRW.W, DRW.H, DRW.D), m: M4(0, DRW.H / 2, DRW.D / 2, 0, 0, 0, 1, 1, 1), c: lin(0xE6D6C6) });
      B.metal.push({ g: FG.sph, m: M4(DRW.W / 2 - .013, DRW.H * .27, DRW.D + .004, 0, 0, 0, .0085, .0085, .0085), c: lin(0xC9962E) });
      if (gh2 > .003) B.matte.push({ g: FG.box, m: M4(-DRW.W / 2 + .007, DRW.H * .08, DRW.D + .0025, 0, 0, 0, .006, gh2, .004), c: lin(it.color) });
      B.atlas.push({ g: remapUV(new P.PlaneGeometry(.118, .04), (lx + 1) / W, (lx + FAC.CW - 1) / W, 1 - (ly + FAC.LH - 1) / H, 1 - (ly + 1) / H), m: M4(0, DRW.H * .73, DRW.D + .0015, 0, 0, 0, 1, 1, 1) });
    } else if (T === 'crate') {
      B.matte.push({ g: FG.box, m: M4(0, 0, 0, 0, 0, 0, o.w, .13 * CK, o.d), c: lin(0x2F6FA3) });
      for (var bi = 0; bi < 6; bi++) B.fill.push({ g: FG.cyl, m: M4((bi % 3 - 1) * .125 * CK, .02 * CK, (Math.floor(bi / 3) - .5) * .11 * CK, 0, 0, 0, .042 * CK, .31 * CK, .042 * CK), c: lin(0x8CC4E8) });
    } else {
      bakeLabs = bakeObj(o, B, Mi);
    }
    if (lab) {
      var la = lab.w / lab.r / D2R, lgeo = new P.CylinderGeometry(lab.r, lab.r, lab.h, 6, 1, true, -la / 2 * D2R, la * D2R);
      B.atlas.push({ g: remapUV(lgeo, (lx + 1) / W, (lx + FAC.CW - 1) / W, 1 - (ly + FAC.LH - 1) / H, 1 - (ly + 1) / H), m: M4(0, lab.y, 0, 0, 0, 0, 1, 1, 1) });
    }
    if (bakeLabs) bakeLabs.forEach(function (l) { B.atlas.push({ g: remapUV(l.g.clone(), (lx + 1) / W, (lx + FAC.CW - 1) / W, 1 - (ly + FAC.LH - 1) / H, 1 - (ly + 1) / H), m: Mi.clone().multiply(l.m) }); });
    // ticket: same transform as the real one
    var tk = o.ticket; tk.updateMatrix();
    if (o.tkB && fr.par !== zn.g) { (B.bb = B.bb || []).push({ o: o, g: remapUV(new P.PlaneGeometry(1, 1), (tx + 1) / W, (tx + FAC.CW - 1) / W, 1 - (ty + FAC.TH - 1) / H, 1 - (ty + 1) / H) }); }
    else if (!o.noTk) B.atlas.push({ g: remapUV(new P.PlaneGeometry(1, 1), (tx + 1) / W, (tx + FAC.CW - 1) / W, 1 - (ty + FAC.TH - 1) / H, 1 - (ty + 1) / H), m: tk.matrix.clone() });
    if (low) { if (T === 'drawer') B.matte.push({ g: FG.sph, m: M4(-DRW.W / 2 + .012, DRW.H - .012, DRW.D + .005, 0, 0, 0, .014, .014, .014), c: lin(0xFF3B2A) }); else if (T === 'sack') B.matte.push({ g: FG.sph, m: M4(0, o.fh2 * (.42 + .58 * ratio) * .99 + o.fr * .14 + .016, o.fr * .74 * .86, 0, 0, 0, .014, .014, .014), c: lin(0xFF3B2A) }); else B.matte.push({ g: FG.sph, m: M4(0, o.h + .012, o.d * .18, 0, 0, 0, .02, .02, .02), c: lin(0xFF3B2A) }); }
  }); base += fr.list.length; });
  far.t.needsUpdate = true;
  far.gs = []; far.meshes = []; far.bbm = [];
  var mats = { cork: PM.cork, wood: PM.woodV, tin: PM.tinFar, burlap: FARM.burlap, shine: FARM.shine, glass: FARM.glass, metal: FARM.metal, matte: FARM.matte, fill: FARM.fill, grain: FARM.grain, shadow: FARM.shadow, atlas: far.mat };
  frames.forEach(function (fr, fi) {
    var gf = new P.Group(); far.gs.push(gf);
    (Bs[fi].bb || []).forEach(function (e) {   // tickets that must keep facing the viewer while a turntable spins: own meshes, turned in tableStep
      var m = new P.Mesh(e.g, far.mat), tk = e.o.ticket; m.position.copy(tk.position); m.scale.copy(tk.scale); m.rotation.order = 'YXZ'; m.rotation.set(tk.rotation.x, tk.rotation.y, 0);
      gf.add(m); far.meshes.push(m); (far.bbm = far.bbm || []).push({ m: m, o: e.o });
    });
    Object.keys(Bs[fi]).forEach(function (k) {
      if (k === 'bb' || !Bs[fi][k].length) return;
      var m = new P.Mesh(mergeGeos(Bs[fi][k]), mats[k]); if (k === 'shadow') m.renderOrder = -1; gf.add(m); far.meshes.push(m);
    });
    gf.visible = !zn.detail; gf.traverse(function (o) { if (o.isMesh && !o.isInstancedMesh) o.frustumCulled = true; }); fr.par.add(gf);
  });
  far.g = far.gs[0]; far.dirty = false; dirty = true;
}
function farSync(zn) { var on = !!(Z.on && Z.gid === zn.gid); setZoneDetail(zn, on); }
function setZoneDetail(zn, on) {
  if (!zn.far) return;
  var chg = !!zn.detail !== on; zn.detail = on;
  (zn.list || []).forEach(function (o) {
    if (on) { wakeObj(o); o.g.visible = true; o.ticket.visible = true; }
    else { o.g.visible = false; o.ticket.visible = false; }
  });
  if (on) { if (zn.far.gs) zn.far.gs.forEach(function (gg) { gg.visible = false; }); if (chg) zn.list.forEach(function (o) { o.cur = 0; o.apply(0); o.tgt = 0; setTimeout(function () { if (zn.detail) { o.tgt = o.ratio(); dirty = true; } }, 140); }); }
  else { if (zn.far.dirty || !zn.far.gs) farBuild(zn); zn.far.gs.forEach(function (gg) { gg.visible = true; }); }
  dirty = true;
}
function farSyncAll() { Object.keys(zones).forEach(function (g) { if (zones[g].far) farSync(zones[g]); }); }
function farFlush() {
  var n = 0; Object.keys(zones).forEach(function (g) { var zn = zones[g]; if (n < 2 && zn.far && zn.far.dirty && !zn.detail) { farBuild(zn); n++; } });
}
// ---------- pages: a shelf shows one page of items at a time (keeps the room light on phones); the zoom header pages through the rest ----------
var PAGE = {}, ZONE_OF = { frzM: 'freezer', frzS: 'freezer', frzV: 'freezer', shelfA: 'fridge', shelfB: 'fridge', shelfC: 'fridge', door: 'door', drawV: 'veg', drawH: 'veg' };
// fridge items keep their stored group (frz1, shelfC ...); where they stand is decided here by name, so the freezer reads as three bins, raw meat sits apart, and the door has a sauce bin and a bottle bin
var RAWF = { frz1: 1, frz2: 1, shelfA: 1, shelfB: 1, shelfC: 1, door: 1, drawV: 1, drawH: 1 };
function fgOf(it) {
  if (FPLACE[it.id]) return FPLACE[it.id];
  var g = it.group, nm = (it.id + ' ' + it.name).toLowerCase();
  if (g === 'frz1' || g === 'frz2') {
    if (/paratha|roti|chapati|naan|samosa|roll|nugget|fries|pizza|dough|pastry|bread|chips|cutlet|snack/.test(nm)) return 'frzS';
    if (/beef|lamb|mutton|goat|chicken|kebab|fish|shrimp|prawn|meat|turkey/.test(nm)) return 'frzM';
    return 'frzV';
  }
  if (g === 'shelfC' && !(it.type === 'meat' || (/chicken|beef|lamb|goat|fish|steak|mince|bacon|sausage|strips|meat/.test(nm) && !/cooked|salad|fruit/.test(nm)))) return 'shelfB';
  return g;
}
// rough slot width of one item (metres, with its gap) used to decide whether a group still fits its bins without paging
function fSlot(it) { var t = it.type; return t === 'eggs' ? .33 : t === 'meat' ? .22 : t === 'jug' ? (it.id === 'juice' ? .12 : .21) : t === 'tub' ? .15 : t === 'block' ? .13 : t === 'bag' ? .16 : t === 'herb' ? .12 : t === 'bin' ? .14 : .115; }
var FCAPW = { frzM: 1.9, frzS: 1.2, frzV: 1.2, shelfA: 2.0, shelfB: 2.0, shelfC: 2.0, door: 1.38, drawV: 2.7, drawH: 1.4 };
function zoneOf(g) { return ZONE_OF[g] || g; }
function pageSize(g) { if (g === 'produce' || g === 'small' || g === 'cabB' || g === 'cabL' || g === 'cabR') return 9999; if (ZC[g] && !ZC[g].noFar) return window.WCQ >= 1 ? 9999 : 18; if (ZONE_OF[g] && window.WCQ >= 1) { var fa = groupAll(g), ft = 0; fa.forEach(function (it) { ft += fSlot(it); }); var fc = FCAPW[g] || 1.2; return ft <= fc ? 9999 : Math.max(3, Math.floor(fa.length * fc / ft)); } var q = window.WCQ >= 2 ? 1 : window.WCQ === 1 ? .85 : .65, b; if (ZONE_OF[g]) b = 8; else { var c = ZC[g]; if (!c) b = 12; else if (c.floor) b = 12; else if (g === 'gspices' || g === 'wspices') b = 12; else b = c.u === 'back' ? 8 : 6; } return Math.max(3, Math.round(b * q)); }
function pageSlice(g, all) { var ps = pageSize(g); if (all.length <= ps) return all; var pg = Math.min(PAGE[zoneOf(g)] || 0, Math.ceil(all.length / ps) - 1); return all.slice(pg * ps, (pg + 1) * ps); }
function groupAll(g) { return ZONE_OF[g] ? ITEMS.filter(function (it) { return it.place === 'fridge' && fgOf(it) === g; }) : ITEMS.filter(function (i) { return i.group === g; }); }
function groupsOfZone(z) { var r = []; Object.keys(ZONE_OF).forEach(function (g) { if (ZONE_OF[g] === z) r.push(g); }); return r.length ? r : [z]; }
function unbuild(it) {
  var o = byItem[it.id]; if (!o) return;
  if (o.g.parent) o.g.parent.remove(o.g); if (o.ticket.parent) o.ticket.parent.remove(o.ticket);
  o.g.traverse(function (c) { if (c.userData && c.userData.id === it.id) { var i = hits.indexOf(c); if (i >= 0) hits.splice(i, 1); i = hitsF.indexOf(c); if (i >= 0) hitsF.splice(i, 1); } });
  if (o.hit) { var k0 = hits.indexOf(o.hit); if (k0 >= 0) hits.splice(k0, 1); k0 = hitsF.indexOf(o.hit); if (k0 >= 0) hitsF.splice(k0, 1); }
  var k = objs.indexOf(o); if (k >= 0) objs.splice(k, 1); k = pops.indexOf(o); if (k >= 0) pops.splice(k, 1);
  try { if (o.ticket.material.map) o.ticket.material.map.dispose(); o.ticket.material.dispose(); } catch (e) { }
  delete byItem[it.id]; delete texCache['L' + it.id]; labels = labels.filter(function (e) { return e.id !== it.id; });
}
function pageVisible(g, all) { var vis = pageSlice(g, all), keep = {}; vis.forEach(function (it) { keep[it.id] = 1; }); all.forEach(function (it) { if (!keep[it.id] && byItem[it.id]) unbuild(it); }); return vis; }
T.pageInfo = function (z) {
  var zb = zones[z]; if (zb && zb.cab) { var oh = PB.open ? hostByKey(PB.open) : null; return { page: oh && oh.zid === z ? oh.idx : Math.floor(zb.hl.length / 2), pages: zb.hl.length }; }
  var ps = 0, mx = 0; groupsOfZone(z).forEach(function (g) { var n = groupAll(g).length, p = Math.ceil(n / pageSize(g)); if (p > mx) mx = p; }); return { page: Math.min(PAGE[z] || 0, Math.max(0, mx - 1)), pages: Math.max(1, mx) }; };
T.pageGo = function (z, d) {
  var zb = zones[z]; if (zb && zb.cab) { var inf0 = T.pageInfo(z), nx = Math.max(0, Math.min(inf0.pages - 1, inf0.page + d)); if (nx === inf0.page && PB.open) return false; T.drawerOpen(zb.hl[nx].key); return true; }
  var inf = T.pageInfo(z), np = Math.max(0, Math.min(inf.pages - 1, inf.page + d)); if (np === inf.page) return false;
  PAGE[z] = np; groupsOfZone(z).forEach(function (g) { relayout(g); });
  if (Z.on && ZC[z]) T.zoomRefit(); dirty = true; return true;
};
function itemsOf(gid) { return pageVisible(gid, groupAll(gid)).map(function (it) { return byItem[it.id] || buildItem(it); }); }

// ---------- zones: every shelf zone owns a Group inside its unit and is laid out from its item list.
// Rows fill the board edge to edge; when a row is full the rest climb a stepped riser behind it (tier 1, tier 2 ...). ----------
var zones = {}, zhits = [], zhitsF = [], RIS = .085;
var UNITS = {
  back: { W: 1.9, H: 2.9, x: -.8, z: -RH - REC, ry: 0, top: 2.62, kind: 'back', wall: 'back', c: -.8 },
  back2: { W: 2.0, H: 2.9, x: 1.65, z: -RH - REC, ry: 0, top: 2.62, kind: 'back2', wall: 'back', c: 1.65 },
  left: { W: 1.9, H: 2.9, x: -RH - REC, z: -1.75, ry: Math.PI / 2, top: 2.62, kind: 'left', wall: 'left', c: -1.75 },
  left2: { W: 1.8, H: 2.9, x: -RH - REC, z: .55, ry: Math.PI / 2, top: 2.62, kind: 'left2', wall: 'left', c: .55 },
  right: { W: 1.9, H: 2.9, x: RH + REC, z: -1.75, ry: -Math.PI / 2, top: 2.62, kind: 'right', wall: 'right', c: -1.75 },
  right2: { W: 1.8, H: 2.9, x: RH + REC, z: .55, ry: -Math.PI / 2, top: 2.62, kind: 'right2', wall: 'right', c: .55 },
  bayL: { W: 1.9, H: .1, x: 1.95, z: RH, ry: Math.PI, top: 0, kind: 'bay', noBuild: true, wall: 'front', c: 1.95, sack: 1 },   // sack alcove RIGHT of the door (the rice sacks)
  bayR: { W: 1.15, H: .1, x: -1.55, z: RH, ry: Math.PI, top: 0, kind: 'bay', noBuild: true, wall: 'front', c: -1.55, sack: 1 },   // sack alcove LEFT of the door (sugar, salt, potatoes)
  prodU: { W: 1.5, H: 1, x: RH, z: .05, ry: -Math.PI / 2, top: 0, kind: 'prod', noBuild: true },   // frame of the produce drawers (counter in front of the right wall)
  cabB: { W: 4.8, H: 1, x: 0, z: -RH, ry: 0, top: 0, kind: 'cab', noBuild: true },                   // round 17: the base cabinets, one frame per wall run
  cabL: { W: 6, H: 1, x: -RH, z: 0, ry: Math.PI / 2, top: 0, kind: 'cab', noBuild: true },
  cabR: { W: 6, H: 1, x: RH, z: 0, ry: -Math.PI / 2, top: 0, kind: 'cab', noBuild: true }
};
var TBL = { R0: .17, R1: .1, R2: .035 };
var ZC = {
  flours: { u: 'back', y: CT, rows: [CT], ct: 1, pl: 1, cx: 0, L: 1.75, fw: .46, plate: 'Flours' }, grains: { u: 'back', y: 1.3, rows: [1.64, 1.3], pl: 1, L: 1.75, cx: 0, plate: 'Grains & millets' },
  lentils: { u: 'back', y: 1.98, rows: [2.32, 1.98], pl: 1, L: 1.78, cx: 0, plate: 'Lentils & dals' },
  oils: { u: 'left2', y: 1.9, rows: [2.3, 1.9], pl: 1, cx: 0, L: 1.0, plate: 'Oils & ghee' },
  small: { u: 'back2', kind: 'drawers', y: 1.3, cols: 6, nrows: 8, x0: -.98, W: .9, y0: 1.3, py: .115, fw: .9, dmax: 2.2, plate: 'Small items' },
  canned: { u: 'back2', y: 1.3, rows: [1.98, 1.64, 1.3], pl: 1, cx: .52, L: .9, plate: 'Canned' },
  sacksL: { u: 'bayL', floor: true, bay: true, fz: .8, fw: 2.2, dmax: 2.7, dmin: 1.9, pit: -30 }, sacksR: { u: 'bayR', floor: true, bay: true, fz: .8, fw: 1.4, dmax: 2.7, dmin: 1.9, pit: -30 },
  snacks: { u: 'left', y: 1.3, rows: [1.64, 1.3], bin: 1, pl: 1, cx: 0, L: 1.7, plate: 'Biscuits & snacks' }, tea: { u: 'left', y: 1.98, rows: [1.98], pl: 1, cx: 0, L: 1.7, plate: 'Tea & coffee' },
  sauces: { u: 'left2', y: CT, kind: 'table', ct: 1, px: -.34, fw: 1.5, dmax: 2.6, plate: 'Sauces & pickles', tables: [{ x: -.42, z: .3, tiers: [{ R: .17, dy: 0 }] }, { x: .42, z: .3, tiers: [{ R: .17, dy: 0 }] }] },
  gspices: { u: 'right', y: CT, kind: 'table', ct: 1, px: -.34, fw: 1.6, dmax: 2.6, plate: 'Ground spices', tables: [{ x: -.46, z: .34, tiers: [{ R: .21, dy: 0 }, { R: .108, dy: .1 }, { R: .035, dy: .2 }] }, { x: .46, z: .34, tiers: [{ R: .21, dy: 0 }, { R: .108, dy: .1 }, { R: .035, dy: .2 }] }] },
  wspices: { u: 'right', y: 1.5, rows: [2.4, 2.1, 1.8, 1.5], pl: 1, cx: 0, L: 1.75, plate: 'Whole spices' },
  baking: { u: 'right2', y: 1.3, rows: [1.98, 1.64, 1.3], bin: 1, pl: 1, cx: 0, L: 1.7, plate: 'Baking & dry fruit' }
};
function tiersOf(list, L, stagger) {
  var gap = .012, avg = 0, cur = 0, tiers = [[]];
  list.forEach(function (o) { avg += sw(o); }); avg = list.length ? avg / list.length : .1;
  list.forEach(function (o) {
    var t = tiers[tiers.length - 1], lim = L - (stagger && (tiers.length - 1) % 2 ? avg : 0), nw = cur + (t.length ? gap : 0) + sw(o);
    if (nw > lim && t.length) { tiers.push([o]); cur = sw(o); } else { t.push(o); cur = nw; }
  });
  return tiers;
}
function zhit(zn, w, h, d, x, y, z) {
  var m = new THREE.Mesh(G.box, M.hit); m.scale.set(w, h, d); m.position.set(x, y, z); m.userData.zone = zn.gid;
  zn.g.add(m); zhits.push(m); zn.zh.push(m);
}
// ---------- turntables: lazy Susans and spice carousels. Every table is a pivot Group; its items, tickets and far batch all ride on it. ----------
function layoutTables(zn, bb) {
  var c = zn.c, list = zn.list, tbs = c.tables, nT = tbs.length, per = Math.ceil(list.length / nT), frames = [], slot = .105, aw = 0;
  list.forEach(function (o) { aw += o.w; }); if (list.length) slot = clamp(aw / list.length + .01, .09, .105);
  zn.piv = []; zn.frames = frames;
  tbs.forEach(function (tb, ti) {
    var its = list.slice(ti * per, (ti + 1) * per), piv = new THREE.Group(), A = new Acc(), tiers = tb.tiers, caps = [], tot = 0, counts, rem, k, i, base0 = .03;
    piv.position.set(tb.x, CT, tb.z); piv.rotation.y = tb.ang || 0; zn.g.add(piv); zn.piv.push(piv); tb.piv = piv; tb.zn = zn;
    tiers.forEach(function (tr) { var n = tr.R < .05 ? 1 : Math.max(1, Math.floor(2 * Math.PI * tr.R / slot)); caps.push(n); tot += n; });
    counts = caps.map(function (cp) { return Math.min(cp, Math.floor(its.length * cp / tot)); });
    rem = its.length - counts.reduce(function (s, v) { return s + v; }, 0);
    for (k = 0; rem > 0 && k < 40; k++) { if (counts[k % tiers.length] < caps[k % tiers.length]) { counts[k % tiers.length]++; rem--; } }
    for (k = 0; rem > 0 && k < 200; k++) { if (tiers[k % tiers.length].R >= .05) { counts[k % tiers.length]++; rem--; } }   // never leave an item off the table (an orphan would draw its ticket at full size)
    A.add('woodV', G.cyl, 0, 0, 0, 0, 0, 0, tiers[0].R + .09, base0, tiers[0].R + .09, 0x6B4A2C);
    A.add('metalV', G.cyl, 0, base0 - .004, 0, 0, 0, 0, tiers[0].R + .097, .008, tiers[0].R + .097, 0xC9962E);
    var idx = 0, maxTop = 0;
    tiers.forEach(function (tr, kt) {
      var by = base0 + tr.dy + .012, n = counts[kt];
      if (tr.dy > 0) { A.add('metalV', G.cyl, 0, base0, 0, 0, 0, 0, .016, tr.dy, .016, 0x4A4C4F); }
      A.add('metalV', G.cyl, 0, base0 + tr.dy, 0, 0, 0, 0, tr.R + .035, .012, tr.R + .035, 0xA9ACAF);
      for (i = 0; i < n; i++) {
        var o = its[idx++]; if (!o) break;
        var a = n === 1 ? 0 : (i / n) * Math.PI * 2 + kt * .5, rr = n === 1 ? 0 : tr.R, tk = o.ticket;
        o.g.position.set(rr * Math.sin(a), by, rr * Math.cos(a)); o.g.rotation.y = a; o.g.scale.setScalar(1); piv.add(o.g); o.tbl = tb; o.tkB = true;   // every ticket on a turntable is a sign that keeps facing the viewer (tier 0 used to spin round with the table)
        tk.visible = true; sizeTk(tk); tk.rotation.order = 'YXZ';
        if (kt === 0) { var Rr = rr + o.d / 2 + .03; tk.position.set(Rr * Math.sin(a), by + TKH / 2 * Math.sin(1.0) + .004, Rr * Math.cos(a)); tk.rotation.set(-1.0, a, 0); }
        else { var Rt = rr + o.d / 2 + .006; tk.position.set(Rt * Math.sin(a), by + o.h * .84, Rt * Math.cos(a)); tk.rotation.set(-.1, a, 0); o.tkB = true; }
        piv.add(tk); maxTop = Math.max(maxTop, by + o.h); if (o.sh) o.sh.visible = false;
      }
    });
    A.flush(piv);
    frames.push({ par: piv, list: its });
    var hm = new THREE.Mesh(G.box, M.hit); hm.scale.set(tiers[0].R * 2 + .3, maxTop + .04, tiers[0].R * 2 + .3); hm.position.set(tb.x, CT + (maxTop + .04) / 2, tb.z); hm.userData.zone = zn.gid; hm.userData.table = tb;
    zn.g.add(hm); zhits.push(hm); zn.zh.push(hm);
    bb.u0 = Math.min(bb.u0, tb.x - tiers[0].R - .1); bb.u1 = Math.max(bb.u1, tb.x + tiers[0].R + .1); bb.y1 = Math.max(bb.y1, CT + maxTop + .05);
  });
  bb.y0 = CT - .1;
  return .55;
}
// ---------- apothecary wall: a cabinet of 6 x 8 small drawers (empty ones stay as plain fronts) ----------
function layoutDrawers(zn, bb) {
  var c = zn.c, list = zn.list, cols = c.cols, nrows = c.nrows, px = c.W / cols, py = c.py, cx = c.x0 + c.W / 2, H = nrows * py, ymid = c.y0 + H / 2, zf = DEPTH - .03, A = new Acc(), i, r, k;
  A.box('woodV', c.W + .08, H + .08, .46, cx, ymid, .23, 0, 0, 0, 0x4A3220);
  A.box('woodV', c.W + .11, .035, .5, cx, c.y0 + H + .05, .25, 0, 0, 0, 0x6B4A2C);
  A.box('woodV', c.W + .11, .035, .5, cx, c.y0 - .05, .25, 0, 0, 0, 0x6B4A2C);
  for (i = 0; i < cols * nrows; i++) {
    if (i < list.length) continue;
    var col = i % cols, row = Math.floor(i / cols), x = c.x0 + (col + .5) * px, y = c.y0 + (nrows - 1 - row) * py + (py - DRW.H) / 2;
    A.add('woodV', boxGeo(DRW.W, DRW.H, DRW.D), x, y + DRW.H / 2, zf - DRW.D / 2, 0, 0, 0, 1, 1, 1, 0xCDBBA6);
    A.add('metalV', G.sph, x + DRW.W / 2 - .013, y + DRW.H * .27, zf + .004, 0, 0, 0, .0085, .0085, .0085, 0xC9962E);
    A.add('metalV', G.box, x, y + DRW.H * .68, zf + .001, 0, 0, 0, .1, .03, .002, 0xB89654);
  }
  A.flush(zn.g);
  list.forEach(function (o, idx) {
    var col = idx % cols, row = Math.floor(idx / cols); if (row >= nrows) return;
    var x = c.x0 + (col + .5) * px, y = c.y0 + (nrows - 1 - row) * py + (py - DRW.H) / 2, tk = o.ticket;
    o.base = zf - DRW.D; o.tkz = zf + .003; o.g.position.set(x, y, o.base); o.g.rotation.set(0, 0, 0); o.g.scale.setScalar(1); zn.g.add(o.g);
    tk.visible = true; sizeTk(tk); tk.rotation.set(0, 0, 0); tk.position.set(x - .004, y + DRW.H * .27, o.tkz); zn.g.add(tk);
  });
  zhit(zn, c.W + .1, H + .1, .08, cx, ymid, zf - .12);
  bb.u0 = c.x0 - .04; bb.u1 = c.x0 + c.W + .04; bb.y0 = c.y0 - .06; bb.y1 = c.y0 + H + .06;
  return zf + .05;
}
