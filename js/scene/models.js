/* Supplied glTF models placed in the room (via WCModels).
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= supplied glTF models (tex/models/manifest.json via WCModels): plants, bottles, decor. A missing manifest or model keeps the procedural stand-in =================
var MODELS = { man: null, placed: [], ents: [], pend: 0, W: window.WCModels };
var DEC = { repl: {}, hid: {} };
function decHide(id) { DEC.hid[id] = 1; if (DEC.repl[id]) DEC.repl[id].visible = false; }
function decParent(e) { return e.on && UNITS[e.on] && UNITS[e.on].g ? UNITS[e.on].g : roomG; }
// manifest positions were authored for the 4 m room: back-wall pieces move out with the back wall, side-counter pieces with their wall, hallway pieces with the door wall
function decZ(z) { return z < -1.5 ? z - DZ : z > 2.2 ? z + DZ : z; }
function decPos(e) {
  var a = e.at || [0, 0, 0]; if (e.on && UNITS[e.on]) return [a[0], UNITS[e.on].top + a[1], a[2]];
  var x = a[0], y = a[1], z = a[2];
  if (e.key === 'brass_pan_01') return [WIN.x, 2.85, -RH + .04];
  if (y > 1.3 && y < 1.5 && z < -1.5) return [x < -1.5 ? -2.58 + (x + 1.72) * .8 : x, y, -RH + .2];   // sill plants stand in the window opening
  if (y < 1 && y > .9 && z < -1.5) return [x + 3.0, y, -2.65];                                         // back counter bits go left of the bays
  if (y < 1 && y > .9 && z > 1.5) return [x + DZ, y, z - .4];
  if (y === .94 && z > .9 && z < 1.2 && x < -1.5) return [x - DZ, y, 1.38];
  if (y === 0 && z > 2.2) return [2.75, 0, 2.3];
  if (z >= -1.5 && z <= 2.2 && Math.abs(x) > 1.4) x += x < 0 ? -DZ : DZ;
  return [x, y, decZ(z)];
}
function decFinish(e, o) {
  var P = THREE, W = window.WCModels, g = new P.Group(), p = decPos(e), s = e.scale || 1;
  if (e.height && o.userData.size) s *= e.height / o.userData.size.y;
  o.scale.multiplyScalar(s);
  if (e.rx || e.rz || e.ry) { o.rotation.order = 'YXZ'; o.rotation.set(e.rx || 0, e.ry || 0, e.rz || 0); }
  g.add(o); o.updateMatrixWorld(true);
  if (e.rest || e.wallz != null) { var bb = new P.Box3().setFromObject(o); o.position.y -= bb.min.y; if (e.wallz != null) o.position.z += decZ(e.wallz) - bb.min.z - p[2]; }
  g.position.set(p[0], p[1], p[2]); decParent(e).add(g);
  if (e.far) W.addLod(g, e.far);
  if (e.repl) [].concat(e.repl).forEach(decHide);
  MODELS.placed.push(g); W.pop(g, 360); dirty = true; shadowDirty = true; return g;
}
// a wooden bowl heaped with the real fruit
function fruitBowl(e) {
  var W = window.WCModels, P = THREE, bowl = new P.Group(), pr = e.pr == null ? 3 : e.pr;
  var parts = [['wooden_bowl_01', null, 0, 0, 0, 0, 1], ['food_apple_01', null, -.055, .035, .02, 1.2, 1], ['food_lime_01', null, .05, .04, .05, 2, 1], ['food_pomegranate_01', null, .045, .03, -.05, 0, 1], ['food_pears_asian_01', 2, -.035, .03, -.065, .5, 1.05], ['food_kiwi_01', null, -.02, .03, .07, .8, 1], ['food_avocado_01', null, .0, .05, -.01, 2.6, 1], ['food_apple_01', null, .0, .075, .03, 3, 1], ['bananas', 0, -.01, .085, -.005, 1, .8]];
  return Promise.all(parts.map(function (q) { return (q[1] == null ? W.getModel(q[0], { pr: pr }) : W.node(q[0], q[1], { pr: pr })); })).then(function (ms) {
    if (!ms[0]) return null;
    ms.forEach(function (m, i) { if (!m) return; var q = parts[i]; m.position.set(q[2], q[3], q[4]); m.rotation.y = q[5]; m.scale.multiplyScalar(q[6]); bowl.add(m); });
    bowl.userData.size = ms[0].userData.size || new P.Vector3(.3, .09, .3); return bowl;
  });
}
function placeEnt(e) {
  var W = window.WCModels, P = THREE, pr = e.pr == null ? 5 : e.pr; MODELS.pend++;
  var done = function (o) { MODELS.pend--; if (o) { var g = decFinish(e, o); if (e.after) e.after(g); } };
  var bad = function () { MODELS.pend--; };
  var pm = e.special === 'fruitbowl' ? fruitBowl(e) : e.node != null ? W.node(e.key, e.node, { pr: pr }) : W.getModel(e.key, { pr: pr });
  pm.then(done, bad);
}
function placeModels() {
  var man = MODELS.man; if (!man) return;
  ['plants', 'bottles', 'decor'].forEach(function (kind) {
    (man[kind] || []).forEach(function (e) {
      if (!e || (!e.key && !e.special)) return; e.kind = kind;
      if (e.key === 'planter_pot_clay' && e.herb) e.after = function (g) { var h = plantProc(e.herb, 7); h.position.set(0, e.herb * .0 + .13, 0); g.add(h); };
      MODELS.ents.push(e); placeEnt(e);
      // the teapot (node 5) was placed without its lid, so it read as an open bowl: the lid (node 9) goes on top
      if (e.key === 'tea_set_01' && e.node === 5) { var lid = Object.assign({}, e, { node: 9, at: [e.at[0], e.at[1] + .115, e.at[2]], repl: null }); MODELS.ents.push(lid); placeEnt(lid); }
    });
  });
}
function loadModels() {
  var W = window.WCModels; if (!W || MODELS.started) return; MODELS.started = true;
  W.kicks.push(function () { dirty = true; shadowDirty = true; });
  W.init().then(function (ok) { if (!ok) return; MODELS.man = W.man; placeModels(); });
}
T.models = MODELS;
var TXDIR_H = 'tex/hdri/';
function buildRoom() {
  var P = THREE, RW2 = RH * 2;
  registerNiches();
  var nProc = roomG.children.length;
  wplane(RW2, RW2, M.floor, 0, 0, 0, 0, -Math.PI / 2, 1);
  wplane(RW2, RW2, M.ceil, 0, CH, 0, 0, Math.PI / 2, 2);
  buildWalls();
  var procShell = roomG.children.slice(nProc);
  loadBakedShell(procShell);
  // painted cabinets round the three shelf walls; the right-hand run carries the produce drawers
  buildCounter(0, -RH, 0, -2.4, 2.4, 0, null, 'cabB');   // the two corner bays sat under the side runs; the back run now stops where they begin
  buildCounter(-RH, 0, Math.PI / 2, -1.55, RH, 1, null, 'cabL', [6]);
  buildCounter(RH, 0, -Math.PI / 2, -RH, -1.38, 3, null, 'cabR', [0]);
  var cgR = buildCounter(RH, 0, -Math.PI / 2, -1.38, 1.72, 2, [1, 2, 3, 4], 'cabR');
  buildProduceBank(cgR, -1.38, 1.72, .1, CT - .045 - .1);
  cabFinish();
  buildDoorway(M.wall);
  buildWindow(); loadModels();
  layoutProduce();
  var A = new Acc();
  // exposed oak beams across the ceiling, recessed spots between them
  [-2.25, -.75, .75, 2.25].forEach(function (z) { A.box('woodLite', RW2, .2, .17, 0, CH - .1, z, 0, 0, 0, 0xA07650); A.box('woodLite', RW2, .05, .22, 0, CH - .225, z, 0, 0, 0, 0x8A6540); });
  var sp = [[-1.5, -1.5], [1.5, -1.5], [-1.5, 0], [1.5, 0], [-1.5, 1.5], [1.5, 1.5], [0, -1.5], [0, 1.5]];
  sp.forEach(function (c) { A.add('disc', G.cyl, c[0], CH - .008, c[1], 0, 0, 0, .075, .008, .075); A.add('glow', G.plane, c[0], CH - .015, c[1], Math.PI / 2, 0, 0, .7, .7, 1); });
  // contact shading where the walls meet the ceiling
  A.add('aoV', G.plane, 0, CH - .15, -RH + .01, 0, 0, 0, RW2, .3, 1); A.add('aoV', G.plane, -RH + .01, CH - .15, 0, 0, Math.PI / 2, 0, RW2, .3, 1); A.add('aoV', G.plane, RH - .01, CH - .15, 0, 0, -Math.PI / 2, 0, RW2, .3, 1); A.add('aoV', G.plane, 0, CH - .15, FRONT - .01, 0, Math.PI, 0, RW2, .3, 1);
  A.flush(roomG);
}
