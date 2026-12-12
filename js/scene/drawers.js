/* Apothecary drawers: one small drawer per item.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= apothecary drawers: one small drawer per item, brass-knobbed, name label and weight ticket on the front =================
var DRW = { W: .14, H: .1, D: .03 };
function buildDrawer(it) {
  var g = new THREE.Group(), obj = { it: it, g: g }, W = DRW.W, H = DRW.H, D = DRW.D;
  g.add(box(W, H, D, M.woodLite, 0, H / 2, D / 2));
  var lab = cardPlane(it, .118, .04); lab.position.set(0, H * .73, D + .0015); g.add(lab);
  var knob = new THREE.Mesh(G.sph, M.brass); knob.scale.set(.0085, .0085, .0085); knob.position.set(W / 2 - .013, H * .27, D + .004); g.add(knob);
  var gauge = new THREE.Mesh(G.box, fillMat(it.color)); gauge.position.set(-W / 2 + .007, H * .1, D + .0025); g.add(gauge);
  // round 17: what is inside shows when the drawer slides out: an open tray with a few packets in the item's colour
  var cg = new THREE.Group(), tm = bodyMat(0x5A3F26), pm = bodyMat(new THREE.Color(it.color).getHex()), pl = bodyMat(new THREE.Color(it.color).lerp(new THREE.Color(0xFFFFFF), .5).getHex()), ci;
  cg.add(box(W - .016, .006, .24, tm, 0, H * .06, -.14)); cg.add(box(.008, H * .55, .24, tm, -(W - .016) / 2, H * .3, -.14)); cg.add(box(.008, H * .55, .24, tm, (W - .016) / 2, H * .3, -.14)); cg.add(box(W - .016, H * .55, .008, tm, 0, H * .3, -.262));
  for (ci = 0; ci < 3; ci++) { var px = (ci - 1) * .037; cg.add(box(.03, H * .46, .05, pm, px, H * .06 + H * .23, -.06 - (ci % 2) * .055)); cg.add(box(.024, H * .12, .002, pl, px, H * .06 + H * .28, -.06 - (ci % 2) * .055 + .0255)); }
  cg.visible = false; g.add(cg); obj.cont = cg;
  obj.apply = function (cur) { var c = clamp(Math.min(cur, 1), 0, 1), gh = Math.max(.001, .05 * c); gauge.visible = c > .01; gauge.scale.set(.006, gh, .004); gauge.position.y = H * .08 + gh / 2; };
  obj.farT = 'drawer';
  finish(obj, g, W, H, D);
  var hit = g.children[g.children.length - 3]; hit.scale.set(W, H, D + .05); hit.position.z = D / 2;
  obj.sh.visible = false; obj.dot.position.set(-W / 2 + .012, H - .012, D + .005); obj.dot.scale.set(.014, .014, .014);
  return obj;
}
function drawerStep(now) {
  var any = false;
  objs.forEach(function (o) {
    if (!o.pull) return;
    var e = now - o.pull, k = e < 260 ? e / 260 : e < 1700 ? 1 : (e < 2000 ? 1 - (e - 1700) / 300 : 0), s = 1 - Math.pow(1 - clamp(k, 0, 1), 3);
    o.g.position.z = o.base + .17 * s; o.ticket.position.z = o.tkz + .17 * s; any = true; if (o.cont) o.cont.visible = s > .02;
    if (e >= 2000) { o.pull = 0; if (o.cont) o.cont.visible = false; o.g.position.z = o.base; o.ticket.position.z = o.tkz; farSyncAll(); }
  });
  if (any) dirty = true;
  return any;
}
T.pull = function (id) {
  var o = byItem[id]; if (!o || o.base == null || o.it.group !== 'small') return;
  var zn = zones.small; if (zn && zn.far && !zn.detail) setZoneDetail(zn, true);
  o.pull = performance.now(); dirty = true;
};
// merge the plain static meshes that are direct children of a group, by material (cabinet shell, glass shelves, drawers, door rack)
function mergeKids(g) {
  var groups = {}, order = [];
  g.children.slice().forEach(function (k) {
    if (!k.isMesh || k.isInstancedMesh || k.children.length || !k.visible) return; var mt = k.material;
    if (!mt || mt.lab || mt === M.hit || (mt.map && mt.map.isCanvasTexture && !mt.userData.mergeOK) || mt.userData.noMerge) return;
    k.updateMatrix(); var key = mt.uuid + (k.receiveShadow ? 'r' : '') + (k.castShadow ? 'c' : '');
    if (!groups[key]) { groups[key] = { mat: mt, rs: k.receiveShadow, cs: k.castShadow, parts: [], ro: k.renderOrder }; order.push(key); }
    groups[key].parts.push({ g: k.geometry, m: k.matrix.clone(), c: null }); g.remove(k);
  });
  order.forEach(function (key) { var gr = groups[key], m = new THREE.Mesh(mergeGeos(gr.parts), gr.mat); m.receiveShadow = gr.rs; m.castShadow = gr.cs; m.renderOrder = gr.ro; g.add(m); });
}
// fridge items: parts that never change with the amount are merged by material (a milk jug drops from ~17 meshes to ~7), found by comparing the item at three fill levels
function mergeStaticItem(o) {
  var g = o.g, P = THREE, lv = [.3, 1, .6], sigs = [], kids = g.children.slice(), groups = {}, order = [];
  function sig(n) { var t = ''; n.traverse(function (m) { m.updateMatrix(); t += (m.visible ? 1 : 0) + ':' + m.matrix.elements.map(function (x) { return Math.round(x * 5000); }).join(',') + (m.isInstancedMesh ? 'c' + m.count : '') + ';'; }); return t; }
  lv.forEach(function (c, i) { o.apply(c); sigs[i] = kids.map(sig); });
  function flat(n, Mp, out) {
    var Mn = Mp.clone().multiply(n.matrix);
    if (n.isMesh) { var mt = n.material; if (n.isInstancedMesh || !mt || mt.lab || mt === M.hit || mt === M.shadow || mt === M.red || !n.visible) return false; out.push({ g: n.geometry, m: Mn, mat: mt }); }
    for (var i = 0; i < n.children.length; i++) if (!flat(n.children[i], Mn, out)) return false;
    return true;
  }
  kids.forEach(function (k, i) {
    if (sigs[0][i] !== sigs[1][i] || sigs[1][i] !== sigs[2][i]) return;
    k.updateMatrix(); var out = [];
    if (!flat(k, new P.Matrix4(), out) || !out.length) return;
    // flat() composes k's own matrix; parts are in the item's frame
    out.forEach(function (q) { var key = q.mat.uuid; if (!groups[key]) { groups[key] = { mat: q.mat, parts: [] }; order.push(key); } groups[key].parts.push({ g: q.g, m: q.m, c: null }); });
    g.remove(k);
  });
  order.forEach(function (key) { var gr = groups[key]; g.add(new P.Mesh(mergeGeos(gr.parts), gr.mat)); });
  o.apply(0);
}
function buildItem(it) {
  var o, lz = lazyOK(it); lazyNow = lz;
  if (it.group === 'small' && it.place === 'pantry') { o = buildDrawer(it); lazyNow = false; o.cur = 0; o.tgt = 0; o.ratio = function () { return it.amount / it.cap; }; o.ticket = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -3 })); o.awake = false; o.lazy = true; objs.push(o); byItem[it.id] = o; o.g.visible = false; o.ticket.visible = false; o.apply(0); drawTicket(o); return o; }
  if (it.place === 'fridge') { var ph = hitsTo; hitsTo = hitsF; o = buildFItem(it); hitsTo = ph; if (it.type !== 'jar' && it.type !== 'bottle') mergeStaticItem(o); if (o.sh) o.sh.visible = false; }
  else if (it.shape === 'box' || it.shape === 'flat') o = buildBox(it);
  else if (it.shape === 'pack') o = buildPack(it);
  else if (it.shape === 'pillow') o = buildPillow(it);
  else if (it.shape === 'roll') o = buildRoll(it);
  else if (it.shape === 'pot') o = buildPot(it);
  else if (it.shape === 'tray') o = buildTray(it);
  else if (it.type === 'bin') o = buildBasketProduce(it);
  else if (it.group === 'wspices' && (it.type === 'jar' || !it.type)) { FSC = .8; o = buildJar(it); FSC = 1; }
  else if (it.type === 'tin' || (it.group === 'flours' && it.cap >= 1000 && it.type === 'jar' && hash(it.id + 'dab') % 2 === 0)) o = buildTin(it, false);
  else if (it.type === 'can') o = buildTin(it, true);
  else if (it.type === 'sack') o = buildSack(it);
  else if (it.type === 'bottle') o = buildBottle(it);
  else if (it.type === 'crate') o = buildCrate(it);
  else o = buildJar(it);
  lazyNow = false;
  o.cur = 0; o.tgt = 0; o.ratio = function () { return it.amount / it.cap; };
  o.ticket = new THREE.Mesh(G.plane, new THREE.MeshBasicMaterial({ transparent: true, polygonOffset: true, polygonOffsetFactor: -3 }));
  o.awake = false; o.lazy = lz;
  objs.push(o); byItem[it.id] = o;
  if (lz) { o.g.visible = false; o.ticket.visible = false; o.apply(0); drawTicket(o); }
  else wakeObj(o);
  return o;
}
// shelf items of the pantry start asleep: no canvases, hidden, drawn by the zone's baked far batch. wakeObj makes the real thing.
var lazyNow = false;
function lazyOK(it) { if (it.place === 'fridge') return true; var c = it.place === 'pantry' && ZC[it.group]; return !!c && !c.noFar; }
function wakeObj(o) {
  if (o.awake) return; o.awake = true;
  o.g.traverse(function (m) { if (m.userData && m.userData.om) { m.material = m.userData.om; m.userData.om = null; } var l = m.material && m.material.lab; if (l) l.wake(); });
  if (o.ticket.userData.om) { o.ticket.material = o.ticket.userData.om; o.ticket.userData.om = null; }
  if (o.wakeTex) o.wakeTex();
  var tk = ticketTex(o); o.ticket.material.map = tk.t; o.ticket.material.needsUpdate = true; drawTicket(o);
  o.apply(o.cur);
}
