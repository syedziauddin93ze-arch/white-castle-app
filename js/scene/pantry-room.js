/* Doorway, door leaf, hallway and the glass-door fridge, scene build.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- doorway, door leaf and the hallway outside (seen from outside at the start of the shot) ----------
var hallG, doorHinge, spillM, haloM, hallGlow, hallLantern, fillLight, hemi, hallLights = [], shadowDirty = true, spots = [], qual = { n: 0, sum: 0, last: 0, done: false };
var LZ = 2.33, LEND = 11.8, HHT = 3.4, HALLW = 6.4;
function archShape(hw, topY, pts) {
  var P = THREE, sh = new P.Shape();
  sh.moveTo(-hw, 0); sh.lineTo(hw, 0); sh.lineTo(hw, topY); sh.absarc(0, topY, hw, 0, Math.PI, false); sh.lineTo(-hw, 0);
  return sh;
}
function buildDoorway(wm) {
  var P = THREE;
  hallG = new P.Group(); hallG.position.z = DZ; scene.add(hallG);   // doorway + hallway ride 0.5 m out with the bigger room
  // walnut frame, a deep reveal from inside the room to the hallway face
  var fr = archShape(.66, 2.0), fh = new P.Path(); fh.moveTo(-.5, 0); fh.lineTo(.5, 0); fh.lineTo(.5, 2.0); fh.absarc(0, 2.0, .5, 0, Math.PI, false); fh.lineTo(-.5, 0); fr.holes.push(fh);
  var frame = new P.Mesh(new P.ExtrudeGeometry(fr, { depth: .4, bevelEnabled: false, curveSegments: 22 }), M.wood); frame.position.z = 1.93; hallG.add(frame);
  // outside face of the wall (z = 2.22): hallway plaster with the arched hole; the frame stands proud of it
  var os = new P.Shape(); os.moveTo(-HALLW, 0); os.lineTo(HALLW, 0); os.lineTo(HALLW, HHT); os.lineTo(-HALLW, HHT); os.lineTo(-HALLW, 0);
  var oh = new P.Path(); oh.moveTo(-.66, 0); oh.lineTo(.66, 0); oh.lineTo(.66, 2.0); oh.absarc(0, 2.0, .66, 0, Math.PI, false); oh.lineTo(-.66, 0); os.holes.push(oh);
  var ow = new P.Mesh(new P.ShapeGeometry(os, 24), M.wall); ow.position.z = 2.22; ow.receiveShadow = true; hallG.add(ow);
  // the leaf: arched slab hinged on its left edge, opens outward into the hallway, front painted like the home door
  var ls = new P.Shape(); ls.moveTo(0, 0); ls.lineTo(DOOR_W, 0); ls.lineTo(DOOR_W, 2.0); ls.absarc(DOOR_W / 2, 2.0, DOOR_W / 2, 0, Math.PI, false); ls.lineTo(0, 0);
  var lg = new P.ExtrudeGeometry(ls, { depth: .05, bevelEnabled: false, curveSegments: 22 }); lg.translate(0, 0, -.025);
  var cdoor = cv(416, 1008); drawDoor(cdoor);
  var dt = new P.CanvasTexture(cdoor); dt.anisotropy = ANISO; dt.encoding = P.sRGBEncoding; dt.repeat.set(1 / DOOR_W, 1 / DOOR_H); M.doorC = cdoor; M.doorT = dt;
  var front = new P.Mesh(new P.ShapeGeometry(ls, 22), new P.MeshLambertMaterial({ map: dt, roughness: .6, emissive: 0x241a12, emissiveMap: dt }));
  front.position.z = .0256;
  doorHinge = new P.Group(); doorHinge.position.set(-.52, 0, LZ);
  doorHinge.add(new P.Mesh(lg, [M.woodLite, M.wood])); doorHinge.add(front);
  var knob = mesh(G.sph, M.brass, .86, 1.06, .07); knob.scale.setScalar(.05); doorHinge.add(knob);
  var knobB = mesh(G.sph, M.brass, .86, 1.06, -.07); knobB.scale.setScalar(.045); doorHinge.add(knobB);
  var stem = cylM(.012, .08, M.brass, .86, 1.06, -.04); stem.rotation.x = Math.PI / 2; doorHinge.add(stem);
  doorHinge.add(box(.03, .1, .02, M.brass, .01, 1.7, .03)); doorHinge.add(box(.03, .1, .02, M.brass, .01, .4, .03));
  hallG.add(doorHinge);
        buildHall();
  // light spilling from the pantry across the hallway floor, and a soft halo on the wall around the opening
  spillM = new P.MeshBasicMaterial({ map: spillTex(), blending: P.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
  var sp = new P.Mesh(G.plane, spillM); sp.rotation.x = -Math.PI / 2; sp.scale.set(3.6, 5.2, 1); sp.position.set(0, .02, 2.4 + 2.6); hallG.add(sp);
  haloM = new P.MeshBasicMaterial({ map: radialTex([[0, 'rgba(255,214,130,.9)'], [.4, 'rgba(255,196,100,.35)'], [1, 'rgba(255,180,80,0)']], 128), blending: P.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 });
  var ha = new P.Mesh(G.plane, haloM); ha.scale.set(3.2, 4.0, 1); ha.position.set(0, 1.45, 2.235); hallG.add(ha);
}
var hallOld = [];
function buildHall() {
  var P = THREE, len = LEND - 2, cz = 2 + len / 2, n0 = hallG.children.length, s0 = scene.children.length;
  function pl(w, h, mat, x, y, z, ry, rx, t) { return wplane(w, h, mat, x, y, z, ry, rx, t || 1, null, scene); }
  pl(HALLW * 2, LEND - RH, M.floor, 0, 0, (RH + LEND) / 2, 0, -Math.PI / 2, 1);   // starts where the room floor ends: two coplanar floors fought (flicker in front of the sack arches)
  pl(HALLW * 2, LEND - RH, M.ceil, 0, HHT, (RH + LEND) / 2, 0, Math.PI / 2, 2);
  pl(len, HHT, M.wall, -HALLW, HHT / 2, cz, Math.PI / 2, 0, 1); pl(len, HHT, M.wall, HALLW, HHT / 2, cz, -Math.PI / 2, 0, 1); pl(HALLW * 2, HHT, M.wall, 0, HHT / 2, LEND, Math.PI, 0, 1);
  hallG.add(box(HALLW * 2 - .02, .11, .06, M.wood, 0, .055, LEND - .03)); hallG.add(box(.06, .11, len, M.wood, -HALLW + .03, .055, cz)); hallG.add(box(.06, .11, len, M.wood, HALLW - .03, .055, cz));
  hallG.add(box(5.7, .11, .06, M.wood, -3.55, .055, 2.23)); hallG.add(box(5.7, .11, .06, M.wood, 3.55, .055, 2.23));
  // recessed spots down the hall
  var A = new Acc();
  [[-1.6, 3.4], [1.6, 3.4], [-1.6, 5.6], [1.6, 5.6], [-1.6, 7.8], [1.6, 7.8], [0, 4.5], [0, 6.7]].forEach(function (c) { A.add('disc', G.cyl, c[0], HHT - .008, c[1], 0, 0, 0, .075, .008, .075); A.add('glow', G.plane, c[0], HHT - .015, c[1], Math.PI / 2, 0, 0, .8, .8, 1); });
  A.flush(hallG);
  hallLights = [new P.PointLight(0xFFD9A8, 1.1, 9, 1.2), new P.PointLight(0xFFD9A8, .7, 9, 1.2)];
  hallLights[0].position.set(0, 2.9, 3.6); hallLights[1].position.set(0, 2.9, 7); hallLights.forEach(function (l) { hallG.add(l); });
  var L = makeLantern(.46, false); L.g.position.set(0, HHT, 2.95); hallG.add(L.g); hallLantern = L.g; hallGlow = L.glow; L.glow.scale.set(.8, .8, 1);
  [[-1, 5.2], [1, 5.2], [-1, 7.6], [1, 7.6]].forEach(function (a) {
    var sc = makeLantern(.38, false, true); sc.g.position.set(a[0] * (HALLW - .3), 2.6, a[1]); hallG.add(sc.g);
  });
  hallOld = hallG.children.slice(n0).concat(scene.children.slice(s0));
}

var glowTex;
function makeLantern(sc, withLight, wall) {
  var P = THREE, g = new P.Group(); g.scale.setScalar(sc);
  if (!glowTex) glowTex = radialTex([[0, 'rgba(255,214,130,.85)'], [.35, 'rgba(255,190,90,.35)'], [1, 'rgba(255,170,60,0)']], 128);
  if (wall) g.add(box(.05, .014, .36, M.brass, 0, -.02, -.12));
  else { g.add(cylM(.006, .42, M.dark, 0, -.42, 0)); g.add(box(.1, .014, .1, M.brass, 0, -.02, 0)); }
  var cap = mesh(G.cone, M.brass, 0, -.55, 0); cap.scale.set(.1, .08, .1); g.add(cap);
  var ring = mesh(new P.TorusGeometry(.04, .007, 8, 20), M.brass, 0, -.43, 0); g.add(ring);
  var body = new P.Mesh(new P.CylinderGeometry(.13, .09, .34, 8, 1, true), new P.MeshPhongMaterial({ color: 0xFFC463, emissive: 0xE59A2A, transparent: true, opacity: .62, side: P.DoubleSide, specular: 0xffffff, shininess: 80, depthWrite: false }));
  body.position.y = -.74; g.add(body);
  var core = new P.Mesh(G.sph, new P.MeshBasicMaterial({ color: 0xFFF1B8 })); core.scale.setScalar(.06); core.position.y = -.74; g.add(core);
  var ribs = new P.Mesh(new P.CylinderGeometry(.131, .091, .34, 8, 1, true), new P.MeshBasicMaterial({ color: 0xB8862A, wireframe: true })); ribs.position.y = -.74; g.add(ribs);
  var rt = mesh(new P.TorusGeometry(.13, .01, 6, 8), M.brass, 0, -.57, 0); rt.rotation.x = Math.PI / 2; g.add(rt);
  var rb = mesh(new P.TorusGeometry(.09, .01, 6, 8), M.brass, 0, -.91, 0); rb.rotation.x = Math.PI / 2; g.add(rb);
  var fin = mesh(G.cone, M.brass, 0, -.99, 0); fin.scale.set(.03, .07, .03); fin.rotation.x = Math.PI; fin.position.y = -.91; g.add(fin);
  var glow = new P.Sprite(new P.SpriteMaterial({ map: glowTex, blending: P.AdditiveBlending, depthWrite: false, transparent: true }));
  glow.scale.set(1.5, 1.5, 1); glow.position.y = -.74; g.add(glow);
  var light = null;
  if (withLight) { light = new P.PointLight(0xFFC773, .5, 8, 1.4); light.position.set(0, -.74, 0); g.add(light); }
  return { g: g, glow: glow, light: light };
}
function buildLantern() {
  var L = makeLantern(.8, true);
  L.g.position.set(0, CH, 0); roomG.add(L.g); lantern = L.g; lampLight = L.light; L.g.remove(lampLight); lampLight.position.set(0, CH - .74 * .8, 0); scene.add(lampLight);
  var pool = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: radialTex([[0, 'rgba(255,214,130,.26)'], [.5, 'rgba(255,196,100,.1)'], [1, 'rgba(255,180,80,0)']], 128), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.scale.set(4.2, 4.2, 1); pool.position.set(0, .014, 0); roomG.add(pool);
  var cs = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ map: M.shadow.map, transparent: true, opacity: .3, depthWrite: false })); cs.rotation.x = Math.PI / 2; cs.scale.set(.9, .9, 1); cs.position.set(0, CH - .008, 0); roomG.add(cs);
}

// ---------- the fridge: a tall glass-door cabinet standing at the end of the left wall, inside the pantry ----------
var FX = -RH + .64, FZ = 2.08, FW = .9, FH = 1.9, FD = .62, FOPEN = 112 * D2R;
var F = { g: null, fz: null, fr: null, kz: 0, kf: 0, want: 0, anim: null, body: [] };
var FU = { x: -RH, z: FZ, ry: Math.PI / 2, g: null };
function rrShape(x0, y0, w, h, r) {
  var P = THREE, s = new P.Shape(), H = Math.PI / 2;
  s.moveTo(x0 + r, y0); s.lineTo(x0 + w - r, y0); s.absarc(x0 + w - r, y0 + r, r, -H, 0, false);
  s.lineTo(x0 + w, y0 + h - r); s.absarc(x0 + w - r, y0 + h - r, r, 0, H, false);
  s.lineTo(x0 + r, y0 + h); s.absarc(x0 + r, y0 + h - r, r, H, 2 * H, false);
  s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, 2 * H, 3 * H, false);
  return s;
}
function sheenTex() {
  var c = cv(128, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 128, 256);
  g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.34, 'rgba(255,255,255,0)'); g.addColorStop(.46, 'rgba(255,255,255,.8)'); g.addColorStop(.56, 'rgba(255,255,255,.2)'); g.addColorStop(.7, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 256); return ctex(c);
}
// a door is a black steel frame round a pane of tempered glass; hinged at x = 0 and spanning x = -w .. 0
function makeDoor(w, h, hl, hy, frosted) {
  var P = THREE, D = new P.Group(), t = .036, dp = .05;
  D.add(box(w, t, dp, M.frameB, -w / 2, t / 2, 0)); D.add(box(w, t, dp, M.frameB, -w / 2, h - t / 2, 0));
  D.add(box(t, h - 2 * t, dp, M.frameB, -t / 2, h / 2, 0)); D.add(box(t, h - 2 * t, dp, M.frameB, -w + t / 2, h / 2, 0));
  var gl = null;   // solid door: a walnut slab in the steel frame outside, a white liner inside (the inside stays visible when the door is open)
  D.add(box(w - 2 * t + .006, h - 2 * t + .006, .02, M.wood, -w / 2, h / 2, .018)); D.add(box(w - 2 * t + .006, h - 2 * t + .006, .012, M.liner, -w / 2, h / 2, -.004));
  var gk = .018, gz = -.026;
  D.add(box(w - .02, gk, .012, M.gasket, -w / 2, t + gk / 2, gz)); D.add(box(w - .02, gk, .012, M.gasket, -w / 2, h - t - gk / 2, gz));
  D.add(box(gk, h - 2 * t, .012, M.gasket, -t - gk / 2, h / 2, gz)); D.add(box(gk, h - 2 * t, .012, M.gasket, -w + t + gk / 2, h / 2, gz));
  var hx = -w + .07;
  D.add(cylM(.0125, hl, M.steel, hx, hy, .082));
  [hy + .035, hy + hl - .035].forEach(function (y) { var st = cylM(.008, .05, M.steel, hx, y, .05); st.rotation.x = Math.PI / 2; st.position.z = .025; D.add(st); });
  [.1, h - .1].forEach(function (y) { D.add(cylM(.011, .07, M.steel, -.006, y - .035, .02)); });
  var sh = null;
  D.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
  return D;
}
function buildFridge() {
  var P = THREE, g = new P.Group(), W = FW, H = FH, D = FD, t = .04, ix = W / 2 - t;
  M.frameB = pbr({ color: 0x15171A, metalness: .8, roughness: .36, envMapIntensity: 1.4 });
  M.steelSide = pbr({ color: 0x1E2124, metalness: .7, roughness: .42, envMapIntensity: 1.2 });
  M.glassDoor = pbr({ color: 0x9DB8BD, transparent: true, opacity: .12, roughness: .03, metalness: .15, depthWrite: false, envMapIntensity: 2.6 });
  M.glassFrost = pbr({ color: 0xDDEBF0, transparent: true, opacity: .5, roughness: .55, metalness: 0, depthWrite: false, envMapIntensity: 1.2 });
  M.liner = pbr({ color: 0xF6F6F2, roughness: .65, metalness: 0, emissive: 0xA8AAA6 });
  M.linerF = pbr({ color: 0xE6F2FA, roughness: .6, metalness: 0, emissive: 0x9CBCD0 });
  M.gasket = pbr({ color: 0x2A2B2D, roughness: .8, metalness: 0 });
  M.sheen = new P.MeshBasicMaterial({ map: sheenTex(), transparent: true, opacity: .3, depthWrite: false, blending: P.AdditiveBlending });
  M.plinth = pbr({ color: 0x0E0F10, roughness: .6, metalness: .3 });
  M.ledW = new P.MeshBasicMaterial({ color: 0xFFF3DC, toneMapped: false });
  g.add(box(t, H - .06, D, M.steelSide, -W / 2 + t / 2, .06 + (H - .06) / 2, -D / 2)); g.add(box(t, H - .06, D, M.steelSide, W / 2 - t / 2, .06 + (H - .06) / 2, -D / 2));
  g.add(box(W, t, D, M.steelSide, 0, H - t / 2, -D / 2)); g.add(box(W, H - .06, .02, M.steelSide, 0, .06 + (H - .06) / 2, -D + .01));
  g.add(box(W, .1, D, M.steelSide, 0, .06 + .02, -D / 2));
  g.add(box(W - .06, .06, D - .08, M.plinth, 0, .03, -D / 2 + .01));
  g.add(box(W - 2 * t, .04, D - .02, M.steelSide, 0, 1.40, -D / 2));
  function lp(w, h, mat, x, y, z, ry, rx) { var m = new P.Mesh(G.plane, mat); m.scale.set(w, h, 1); m.position.set(x, y, z); m.rotation.y = ry || 0; m.rotation.x = rx || 0; g.add(m); return m; }
  var zb = -D + .02, dz = -zb, zc = zb / 2;
  [[.10, 1.38, M.liner], [1.42, 1.86, M.linerF]].forEach(function (c) {
    var y0 = c[0], y1 = c[1], hh = y1 - y0, yc = (y0 + y1) / 2, mat = c[2];
    lp(2 * ix, hh, mat, 0, yc, zb + .004, 0, 0);
    lp(dz, hh, mat, -ix + .004, yc, zc, Math.PI / 2, 0); lp(dz, hh, mat, ix - .004, yc, zc, -Math.PI / 2, 0);
    lp(2 * ix, dz, mat, 0, y0 + .004, zc, 0, -Math.PI / 2); lp(2 * ix, dz, mat, 0, y1 - .004, zc, 0, Math.PI / 2);
    lp(2 * ix, hh, M.aoWall, 0, yc, zb + .007, 0, 0);
    [-1, 1].forEach(function (s) { g.add(box(.012, hh - .04, .012, M.ledW, s * (ix - .008), yc, -.05)); });
  });
  var fl1 = new P.PointLight(0xFFF2DC, .7, 2.2, 1.2); fl1.position.set(0, .95, -.2); g.add(fl1);
  var fl2 = new P.PointLight(0xEAF4FF, .4, 1.6, 1.2); fl2.position.set(0, 1.66, -.2); g.add(fl2);
  F.fz = makeDoor(W, .48, .3, .08, true); F.fz.position.set(W / 2, 1.42, 0); g.add(F.fz);
  F.fr = makeDoor(W, 1.36, .62, .5, false); F.fr.position.set(W / 2, .04, 0); g.add(F.fr);
  g.position.set(FX, 0, FZ); g.rotation.y = Math.PI / 2; roomG.add(g); F.g = g; FU.g = g;
  g.traverse(function (o) { if (o.isMesh && o.geometry.type === 'BoxGeometry' && o.material && !o.material.transparent && o.material !== M.hit) o.receiveShadow = true; });
  buildFridgeInterior(g, F.fr);
  mergeKids(g);
  // tap-to-open hit boards in front of the closed doors
  [['freezer', 1.66, .5], ['fridge', .72, 1.4]].forEach(function (a) {
    var m = new P.Mesh(G.box, M.hit); m.scale.set(W, a[2], .1); m.position.set(0, a[1], -.03); m.userData.zone = a[0]; g.add(m); F.body.push(m);
  });
  var fs = new P.Mesh(G.plane, M.shadow); fs.rotation.x = -Math.PI / 2; fs.scale.set(1.5, 1.6, 1); fs.position.set(-RH + .8, .012, FZ); roomG.add(fs);
  // zones: the four compartments take part in the same zoom / dim / rail system as the shelves
  var ff = FD + .04, ZS = {
    freezer: { y0: 1.42, y1: 1.9, tag: 2.02, c: { u: 'fr', fr: 1, fz: ff } },
    fridge: { y0: .5, y1: 1.4, tag: 1.5, c: { u: 'fr', fr: 1, fz: ff } },
    veg: { y0: .1, y1: .5, tag: .38, c: { u: 'fr', fr: 1, fz: ff } },
    door: { y0: .15, y1: 1.2, tag: 0, c: { u: 'fr', fr: 1, lz: 1.43, yaw: 68, pit: -3, cu: -.31 } }
  };
  g.updateMatrixWorld(true);
  Object.keys(ZS).forEach(function (id) {
    var d = ZS[id], cu = d.c.cu != null ? d.c.cu : 0;
    zones[id] = { gid: id, c: d.c, un: FU, g: new P.Group(), zh: [], bb: { u0: cu - .4, u1: cu + .4, y0: d.y0, y1: d.y1 }, fridge: true,
      aw: d.tag ? g.localToWorld(new P.Vector3(0, d.tag, .12)) : null, an: new P.Vector3(1, 0, 0) };
  });
  fridgeFar();
}
F.setOpen = function (kz, kf) {
  F.kz = kz; F.kf = kf;
  if (!F.fz) return;
  F.fz.rotation.y = kz * FOPEN; F.fr.rotation.y = kf * FOPEN;
  if (FIN.g) { FIN.g.visible = kz > .005 || kf > .005; if (FIN.rack) FIN.rack.visible = kf > .005; }
  fSlide(kf); dirty = true; shadowDirty = true;
};
// whole fruit in the herb & fruit crisper (real models; loaded when the fridge is first opened)
var FFRUIT = { asked: false };
function fridgeFruitLoad() {
  var W = window.WCModels; if (FFRUIT.asked || !W || !FIN.dh) return; FFRUIT.asked = true;
  var L = [['food_avocado_01', .25, -.46, 1], ['food_avocado_01', .32, -.44, 2.2], ['food_lime_01', .22, -.38, 0], ['food_lime_01', .28, -.37, 1], ['lemon', .345, -.36, 0], ['food_kiwi_01', .185, -.47, 0], ['food_apple_01', .30, -.51, 0]];
  L.forEach(function (q, i) {
    W.getModel(q[0], { pr: 2 }).then(function (o) {
      if (!o || !FIN.dh) return; o.position.set(q[1], .308, q[2]); o.rotation.y = q[3]; if (q[0] === 'lemon' || q[0] === 'food_lime_01') { o.rotation.z = 0; }
      FIN.dh.add(o); W.pop(o, 300); dirty = true;
    });
  });
}
T.fridgeOpen = function (open, instant) {
  var want = open ? 1 : 0; if (open) fridgeFruitLoad();
  if (HERB.g) HERB.g.visible = !open; /* perf: herbs are off-frame in the open-fridge close-ups */
  if (F.want === want && !F.anim) return;
  F.want = want;
  if (instant || reduced()) { F.anim = null; F.setOpen(want, want); return; }
  F.anim = { t0: performance.now(), z0: F.kz, f0: F.kf, to: want };
};
function fridgeStep(now) {
  var a = F.anim; if (!a) return false;
  var el = now - a.t0, lagZ = a.to ? 0 : 130, lagF = a.to ? 130 : 0;
  var kz = a.z0 + (a.to - a.z0) * eio((el - lagZ) / 620), kf = a.f0 + (a.to - a.f0) * eio((el - lagF) / 620);
  F.setOpen(kz, kf);
  if (el >= 780) { F.setOpen(a.to, a.to); F.anim = null; }
  return true;
}
T.fridgeIsOpen = function () { return F.want === 1; };

// procedural environment: a dim warm room with a few bright panels, prefiltered once, for metal and glass reflections
function buildEnv() {
  try {
    var P = THREE, es = new P.Scene(), pm = new P.PMREMGenerator(renderer);
    function pan(w, h, x, y, z, rx, ry, col, mul) { var m = new P.Mesh(new P.PlaneGeometry(w, h), new P.MeshBasicMaterial({ color: 0xffffff, side: P.DoubleSide })); m.material.color.setRGB(col[0] * mul, col[1] * mul, col[2] * mul); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); es.add(m); }
    var room = new P.Mesh(new P.BoxGeometry(12, 6, 12), new P.MeshBasicMaterial({ color: 0x20160E, side: P.BackSide })); room.position.y = 3; es.add(room);
    var fl = new P.Mesh(new P.PlaneGeometry(12, 12), new P.MeshBasicMaterial({ color: 0x4A2E1C })); fl.rotation.x = -Math.PI / 2; es.add(fl);
    pan(3, 3, 0, 5.9, 0, Math.PI / 2, 0, [1, .86, .66], 5); pan(2, 2, -2.5, 5.9, -2.5, Math.PI / 2, 0, [1, .86, .66], 4); pan(2, 2, 2.5, 5.9, 2.5, Math.PI / 2, 0, [1, .86, .66], 4);
    pan(2.4, 3.6, -5.9, 3, 0, 0, Math.PI / 2, [.86, .92, 1], 2.4); pan(5, 1.4, 0, 3.4, -5.9, 0, 0, [1, .9, .75], 1.8); pan(5, 1.4, 0, 3.0, 5.9, 0, Math.PI, [1, .9, .75], 1.6);
    var rt = pm.fromScene(es, .03); scene.environment = rt.texture; pm.dispose();
  } catch (e) { console.warn('env map skipped', e); }
}
function buildScene() {
  var P = THREE;
  scene = new P.Scene(); scene.background = new P.Color(0x1B1613);
  initShared();
  grainTilesLoad();
  buildEnv();
  hemi = new P.HemisphereLight(0xFFF0DC, 0x6A4A30, .3); scene.add(hemi);
  fillLight = new P.PointLight(0xFFE2B8, .3, 7, 1.2); fillLight.position.set(0, 2.2, 1.7); scene.add(fillLight);
  // recessed spots: four cast soft shadows onto shelves and counters, one lights the fridge end
  [[-.8, -1.9, -.8, -RH - .2, 1.6, 1], [1.65, -1.9, 1.65, -RH - .2, 1.6, 1], [-1.5, -.6, -RH - .2, -.6, 1.6, 1], [1.5, -.6, RH + .2, -.6, 1.6, 1], [-1.8, 1.8, -RH, 2.08, 1.0, 0]].forEach(function (c) {
    var sp = new P.SpotLight(0xFFE0B4, c[5] ? 1.7 : 1.1, 9, .82, .85, 1);
    sp.position.set(c[0], CH - .08, c[1]); sp.target.position.set(c[2], c[4], c[3]); scene.add(sp); scene.add(sp.target);
    if (c[5] && !LOWQ) { sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024); sp.shadow.bias = -.0004; sp.shadow.normalBias = .02; sp.shadow.camera.near = .5; sp.shadow.camera.far = 7; }
    spots.push(sp);
  });
  roomG = new P.Group(); scene.add(roomG);
  buildRoom(); buildLantern(); buildFridge();
  buildUnits();
  buildProps(); buildHerbs();
  scene.updateMatrixWorld(true);
  startTexLoad(); loadHdri();
  camera = new P.PerspectiveCamera(60, 1, .05, 40); camera.rotation.order = 'YXZ';
  // soft vignette: a dark-edged quad riding on the camera, drawn last (no extra DOM)
  (function () {
    var vm = new P.Mesh(G.plane, new P.MeshBasicMaterial({ map: radialTex([[0, 'rgba(8,4,0,0)'], [.55, 'rgba(8,4,0,0)'], [1, 'rgba(8,4,0,.42)']], 256), transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false }));
    vm.position.z = -.3; vm.renderOrder = 999; vm.frustumCulled = false;
    vm.onBeforeRender = function (r, sc, cam) { var h = 2 * Math.tan(cam.fov * D2R / 2) * .3 * 1.5; vm.scale.set(h * cam.aspect, h, 1); };
    camera.add(vm); scene.add(camera);
  })();
  raycaster = new P.Raycaster(); ndc = new P.Vector2();
  shadowDirty = true;
  T.built = true;
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('800 40px Nunito'), document.fonts.load('900 40px Nunito'), document.fonts.load('700 40px "Reem Kufi"')]).then(function () {
      labels.forEach(function (e) { drawLabel(e.c, e.text, e.fpx, e.style); e.t.needsUpdate = true; }); TKF = 0; FLC = {}; Object.keys(zones).forEach(function (g) { if (zones[g].far) zones[g].far.dirty = true; });
      if (M.doorC) { drawDoor(M.doorC); M.doorT.needsUpdate = true; }
      objs.forEach(function (o) { if (o.tk) o.tk.key = ''; drawTicket(o); });
      if (plateAtlas) drawPlateAtlas();
      plates.forEach(function (pt) { drawPlateTex(pt); });
      dirty = true;
    }, function () {});
  }
}

function resize() {
  var w = document.documentElement.clientWidth || window.innerWidth, h = window.innerHeight;
  if (!w || !h || (w === cw && h === ch)) return;
  cw = w; ch = h;
  renderer.setPixelRatio(window.WCPR());
  renderer.setSize(w, h, true); dirty = true;
}

function initInput() {
  if (inputDone) return; inputDone = true;
  var pts = {}, pinch = null;
  host.addEventListener('pointerdown', function (e) {
    pts[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(pts);
    if (ids.length === 2) {
      dragSt = null; swallow = true;
      pinch = { d0: Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y) || 1, z0: Z.on ? Z.zoom : cam.zoomT };
    }
  });
  window.addEventListener('pointermove', function (e) {
    if (!pts[e.pointerId]) return;
    pts[e.pointerId].x = e.clientX; pts[e.pointerId].y = e.clientY;
    var ids = Object.keys(pts);
    if (pinch && ids.length === 2) {
      var d = Math.hypot(pts[ids[0]].x - pts[ids[1]].x, pts[ids[0]].y - pts[ids[1]].y);
      if (Z.on) T.zoomZoom(pinch.z0 * d / pinch.d0, true); else { cam.zoomT = cam.zoom = clamp(pinch.z0 * d / pinch.d0, 1, 2.8); } dirty = true;
    }
  });
  function up(e) {
    delete pts[e.pointerId];
    if (Object.keys(pts).length < 2 && pinch) { pinch = null; setTimeout(function () { swallow = false; }, 150); }
  }
  window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  host.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (Z.on) { T.zoomZoom(Math.exp(-e.deltaY * .0015)); return; }
    cam.zoomT = clamp(cam.zoomT * Math.exp(-e.deltaY * .0015), 1, 2.8); hideHint();
  }, { passive: false });
  host.addEventListener('click', function (e) {
    if (!T.on || e.target.closest('.pad3d,.zui') || e.target.closest('.hint3d')) return;
    sceneTap(e.clientX, e.clientY);
  });
  document.querySelectorAll('[data-zoom]').forEach(function (b) {
    b.addEventListener('click', function () { if (Z.on) { T.zoomZoom(b.getAttribute('data-zoom') === '1' ? 1.25 : 1 / 1.25); return; } cam.zoomT = clamp(cam.zoomT * (b.getAttribute('data-zoom') === '1' ? 1.35 : 1 / 1.35), 1, 2.8); hideHint(); });
  });
}

T.init = function () {
  if (T.failed) return false;
  if (typeof THREE === 'undefined') { T.failed = true; return false; }
  if (renderer) return true;
  try {
    host = $('#room3d');
    renderer = new THREE.WebGLRenderer({ antialias: window.WCQ >= 1, alpha: false, powerPreference: 'high-performance' });
    shimMaterials(); ANISO = window.WCQ >= 2 ? Math.min(8, renderer.capabilities.getMaxAnisotropy() || 4) : window.WCQ == 1 ? 4 : 1;
    renderer.outputEncoding = THREE.sRGBEncoding; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
    renderer.shadowMap.enabled = !LOWQ; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
    canvas = renderer.domElement;
    // full-viewport layer between the zellige wall and the app: room chrome and the home screen sit above it
    canvas.style.cssText = 'position:fixed;left:0;top:0;display:none;touch-action:none;z-index:0;clip-path:inset(0px)';
    document.body.insertBefore(canvas, document.querySelector('.app'));
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
    buildScene();
    try { renderer.compile(scene, camera); } catch (e) { }
    initInput();
  } catch (err) {
    T.failed = true; renderer = null; console.warn('3D pantry unavailable', err);
    if (canvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
    return false;
  }
  return true;
};
T.enter = function (noFill) {
  if (!T.init()) { T.on = false; return false; }
  T.on = true; T.mode = 'pantry'; T.homeOn = false; if (roomG) roomG.visible = true; zReset(); shadowDirty = true; qual.n = 0; qual.sum = 0; qual.done = !!window.__hq || /[?&]hq\b/.test(location.search);
  host.classList.add('t3');
  objs.forEach(function (o) {
    if (noFill) { o.cur = o.tgt = o.ratio(); o.apply(o.cur); } else { o.cur = 0; o.tgt = 0; o.apply(0); }
    drawTicket(o); o.dot.visible = isLow(o.it);
  });
  if (!noFill) setTimeout(function () { if (T.on) objs.forEach(function (o) { o.tgt = o.ratio(); }); dirty = true; }, 450);
  canvas.style.opacity = ''; canvas.style.display = 'block'; shotVisuals(DUR);
  dirty = true;
  return true;
};
T.leave = function () {
  T.on = false; S = null; clipTo.v = ''; zReset(); tagMode = null; updateTags(); if (host) host.classList.remove('t3');
  if (canvas) { canvas.style.opacity = ''; canvas.style.transition = ''; canvas.style.clipPath = 'inset(0px)'; if (h3dOn3d()) T.homeStart(); else canvas.style.display = 'none'; }
};
T.fOn = false; T.fenter = function () { return false; }; T.fleave = function () { };
function lowQuality() {
  LOWQ = true; window.WCSETQ(Math.max(0, window.WCQ - 1)); renderer.shadowMap.enabled = false; spots.forEach(function (sp) { sp.castShadow = false; });
  scene.traverse(function (o) { if (o.material) [].concat(o.material).forEach(function (m) { m.needsUpdate = true; }); });
  cw = 0; resize();
}
T.lowQuality = lowQuality;
T.homeStop = function () { T.homeOn = false; hLoop = false; if (canvas) canvas.style.display = 'none'; };
function h3dOn3d() { return document.documentElement.classList.contains('h3d'); }
T.refresh = function (animate) {
  if (!T.built) return;
  objs.forEach(function (o) {
    drawTicket(o); o.dot.visible = isLow(o.it);
    if (animate) o.tgt = o.ratio();
  });
  dirty = true;
};
