/* Round 17: openable cabinet doors and drawers holding stock.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= round 17: every cabinet door and drawer in the three base runs is a real, openable host holding stock =================
function cabZone(zid, px, pz, ry) {
  var zn = zones[zid]; if (zn) return zn;
  var g = new THREE.Group(); g.position.set(px, 0, pz); g.rotation.y = ry; roomG.add(g);
  var bb = { u0: 1e9, u1: -1e9, y0: .1, y1: CT - .045 };
  zn = zones[zid] = { gid: zid, c: { u: zid, fz: CD + .02, fw: .8, pit: -24, dmax: 2.8, vo: -.08 }, un: UNITS[zid], g: g, zh: [], bb: bb, bank: bb, ownBank: true, cab: true, hl: [], list: [] };
  return zn;
}
// one bay: carcass shell with a hollow inside, shelves for the doors, then a host per drawer / door
function cabBay(A, zn, zid, bx, bw, y0, fh, type) {
  var t = .018, SW = bw - .008, DEP = CD - .07, dh = .2, W = bw - .014, specs = [], q;
  A.box('sage', t, fh, DEP, bx - SW / 2 + t / 2, y0 + fh / 2, DEP / 2, 0, 0, 0, 0xB9C4B0); A.box('sage', t, fh, DEP, bx + SW / 2 - t / 2, y0 + fh / 2, DEP / 2, 0, 0, 0, 0xB9C4B0);
  A.box('sage', SW, fh, .02, bx, y0 + fh / 2, .01, 0, 0, 0, 0xD6DFCD);
  A.box('sage', SW, t, DEP, bx, y0 + fh - t / 2, DEP / 2, 0, 0, 0, 0xC4CEBB); A.box('sage', SW, t, DEP, bx, y0 + t / 2, DEP / 2, 0, 0, 0, 0xD6DFCD);
  function shelves(yb, Hi, nl) { var p = Hi / nl, k, ys = [yb + t]; for (k = 1; k < nl; k++) { A.box('sage', SW - 2 * t, .016, DEP - .03, bx, yb + k * p, DEP / 2 + .005, 0, 0, 0, 0xE0E8D8); ys.push(yb + k * p + .008); } return { ys: ys, clr: p - .03 }; }
  if (type === 0) { var s0 = shelves(y0, fh, 3); specs.push({ kind: 'door', yc: y0 + fh / 2, H: fh - .01, lvY: s0.ys, clr: s0.clr }); }
  else if (type === 1) { for (q = 0; q < 3; q++) specs.push({ kind: 'drawer', yc: y0 + (q + .5) * fh / 3, H: fh / 3 - .01 }); }
  else {
    A.box('sage', SW - 2 * t, t, DEP - .02, bx, y0 + fh - dh, DEP / 2 + .005, 0, 0, 0, 0xCDD7C4);
    var s2 = shelves(y0, fh - dh - t / 2, 2); specs.push({ kind: 'door', yc: y0 + (fh - dh) / 2, H: fh - dh - .01, lvY: s2.ys, clr: s2.clr }); specs.push({ kind: 'drawer', yc: y0 + fh - dh / 2, H: dh - .005 });
  }
  zn.bb.u0 = Math.min(zn.bb.u0, bx - bw / 2); zn.bb.u1 = Math.max(zn.bb.u1, bx + bw / 2);
  specs.forEach(function (sp) { sp.bx = bx; sp.bw = bw; sp.W = W; sp.zid = zid; sp.idx = zn.hl.length; sp.name = (CABHOSTS[zid] || [])[sp.idx] || 'Cabinet'; mkCabHost(zn, sp); });
}
function cabFrontAcc(A, w, h, name, isDoor, hi) {
  var fw = .05, BR = 0xCFA445, zz = .014;
  A.box('sage', w, h, .02, 0, 0, 0);
  A.box('sage', w, fw, .012, 0, h / 2 - fw / 2, zz, 0, 0, 0, 0xFFFFFF); A.box('sage', w, fw, .012, 0, -h / 2 + fw / 2, zz, 0, 0, 0, 0xFFFFFF);
  A.box('sage', fw, h - fw * 2, .012, -w / 2 + fw / 2, 0, zz, 0, 0, 0, 0xFFFFFF); A.box('sage', fw, h - fw * 2, .012, w / 2 - fw / 2, 0, zz, 0, 0, 0, 0xFFFFFF);
  A.box('sage', w - fw * 2, h - fw * 2, .004, 0, 0, .012, 0, 0, 0, 0xDDE6D6);
  var pw = Math.min(.22, w - .16), py = isDoor ? (h > .5 ? .1 : .02) : -h * .1;
  A.add('plate', plateGeo(name), 0, py, .0215, 0, 0, 0, pw, pw * 60 / 256, 1);
  if (isDoor) { var kx = -(w / 2 - .06), ky = h > .5 ? h / 2 - .13 : h / 2 - .1; A.add('metalV', G.sph, kx, ky, .045, 0, 0, 0, .016, .016, .016, BR); A.box('metalV', .006, .006, .03, kx, ky, .03, 0, 0, 0, BR); }
  else { var by = h * .22; A.box('metalV', .12, .011, .011, 0, by, .046, 0, 0, 0, BR); [-1, 1].forEach(function (sd) { A.box('metalV', .011, .011, .036, sd * (.06 - .012), by, .028, 0, 0, 0, BR); }); }
}
function mkCabHost(zn, sp) {
  var zf = CD - .012, W = sp.W, H = sp.H, hg = new THREE.Group(), h = { key: sp.zid + '.' + sp.idx, zid: sp.zid, kind: sp.kind, bx: sp.bx, bw: sp.bw, items: [], its: [], lvs: [], k: 0, tgt: 0, t0: 0, from: 0, zones: [], name: sp.name, idx: sp.idx, cab: true, built: false, hy: sp.yc, fw: W, fh: H, g: hg, lvY: sp.lvY, clr: sp.clr };
  zn.g.add(hg); zn.hl.push(h);
  var Af = new Acc(), hb = new THREE.Mesh(G.box, M.hit); hb.userData.drawer = h.key;
  if (sp.kind === 'drawer') {
    hg.position.set(sp.bx, sp.yc, 0); h.pull = .44;
    h.front = new THREE.Group(); hg.add(h.front);
    var fg = new THREE.Group(); fg.position.z = zf; cabFrontAcc(Af, W, H, sp.name, false); Af.flush(fg); h.front.add(fg);
    var tw = W - .06, td = CD - .12, tz = .07 + td / 2, ty = -H / 2 + .045, At = new Acc();
    At.box('woodV', tw, .014, td, 0, ty - .007, tz, 0, 0, 0, 0xD2BB94); At.box('woodV', .014, .08, td, -tw / 2, ty + .03, tz, 0, 0, 0, 0xCDB68E); At.box('woodV', .014, .08, td, tw / 2, ty + .03, tz, 0, 0, 0, 0xCDB68E);
    At.box('woodV', tw, .08, .014, 0, ty + .03, .077, 0, 0, 0, 0xCDB68E); At.box('woodV', tw, .06, .014, 0, ty + .02, zf - .03, 0, 0, 0, 0xCDB68E);
    h.tray = new THREE.Group(); hg.add(h.tray); At.flush(h.tray);
    h.lvY = [ty]; h.xW = tw - .03; h.zF = zf - .11; h.zB = .13; h.fz = zf + .0245;
    h.inner = new THREE.Group(); hg.add(h.inner);
    hb.scale.set(W, H, .06); hb.position.set(0, 0, zf + .01); h.front.add(hb);
  } else {
    hg.position.set(sp.bx, 0, 0); h.pull = 0;
    h.hinge = new THREE.Group(); h.hinge.position.set(sp.bx + W / 2, sp.yc, zf); zn.g.add(h.hinge);
    var door = new THREE.Group(); door.position.set(-W / 2, 0, 0); h.hinge.add(door); h.front = door; h.door = door;
    cabFrontAcc(Af, W, H, sp.name, true); Af.flush(door);
    h.xW = sp.bw - .014 - .04; h.zF = CD - .07 - .08; h.zB = .06; h.fz = .0245;
    h.inner = new THREE.Group(); h.inner.position.set(sp.bx, 0, 0); zn.g.add(h.inner);
    hb.scale.set(W, H, .06); hb.position.set(-W / 2, 0, .01); h.door.add(hb);
  }
  h.hit = hb; PB.hitsD = PB.hitsD || []; PB.hitsD.push(hb);
  h.inner.visible = false; PB.hosts.push(h);
  return h;
}
// which items belong in which host (the catalogue says: it.hi = host index, it.lv = shelf), then build and arrange them the first time a host opens
function cabAssign(zid) {
  var zn = zones[zid]; if (!zn) return;
  zn.hl.forEach(function (h) { h.lvs = []; h.its = []; });
  ITEMS.forEach(function (it) {
    if (it.group !== zid || (it.place || 'pantry') !== 'pantry') return;
    var hi = it.hi == null || it.hi >= zn.hl.length ? zn.hl.length - 1 : it.hi, h = zn.hl[hi], lv = it.lv || 0;
    (h.lvs[lv] = h.lvs[lv] || []).push(it); h.its.push(it);
  });
}
function cabFill(h) {
  var zn = zones[h.zid], gap = .02, SL = TKW + .014;
  h.items.forEach(function (o) { if (o.g.parent) o.g.parent.remove(o.g); if (o.ticket.parent) o.ticket.parent.remove(o.ticket); var k = hits.indexOf(o.hit); if (k >= 0) hits.splice(k, 1); });
  h.items = []; h.built = true;
  var nlv = h.lvY.length, lvl = [], zLim = h.zB;
  h.lvs.forEach(function (arr, li) { if (!arr || !arr.length) return; var L = Math.min(li, nlv - 1); (lvl[L] = lvl[L] || []).push.apply(lvl[L], arr); });
  lvl.forEach(function (arr, L) {
    if (!arr) return;
    var objs0 = arr.map(function (it) {
      var o = byItem[it.id]; if (!o) { o = buildItem(it); o.cur = o.tgt = o.ratio(); o.apply(o.cur); o.dot.visible = isLow(it); }
      o.hit = o.hit || o.g.children.filter(function (c) { return c.userData && c.userData.id === it.id; })[0]; return o;
    });
    var rows = [], cur = [], cw = 0;
    objs0.forEach(function (o) { var sl = Math.max(o.w, SL); if (cur.length && cw + gap + sl > h.xW) { rows.push(cur); cur = []; cw = 0; } cw += (cur.length ? gap : 0) + sl; cur.push(o); });
    if (cur.length) rows.push(cur);
    var zE = h.zF - .048;
    rows.forEach(function (row) {
      var dm = 0, tot = 0, x; row.forEach(function (o) { dm = Math.max(dm, o.d); tot += Math.max(o.w, SL); }); tot += gap * (row.length - 1);
      x = -tot / 2; var zc = zE - dm / 2;
      row.forEach(function (o) {
        var sl = Math.max(o.w, SL), cx = x + sl / 2, tk = o.ticket; x += sl + gap;
        o.g.position.set(cx, h.lvY[L], zc); o.g.rotation.set(0, 0, 0); o.g.scale.setScalar(1); h.inner.add(o.g);
        tk.visible = true; sizeTk(tk); tk.rotation.order = 'YXZ'; tk.rotation.set(-1.0, 0, 0); tk.position.set(cx, h.lvY[L] + TKH / 2 * Math.sin(1.0) + .004, zE + .03); h.inner.add(tk);
        h.items.push(o); o.cabHost = h; o.cabL = L;
      });
      zE -= dm + .075;
    });
  });
  zn.list = []; zn.hl.forEach(function (q) { q.items.forEach(function (o) { zn.list.push(o); }); });
  applyHostOpen(h, h.k); dirty = true;
}
function cabRelayout(zid) { cabAssign(zid); var zn = zones[zid]; if (zn) zn.hl.forEach(function (h) { if (h.built) cabFill(h); }); }
function cabFinish() {
  ['cabB', 'cabL', 'cabR'].forEach(function (zid) {
    var zn = zones[zid]; if (!zn) return; var un = UNITS[zid], bb = zn.bb, uc = (bb.u0 + bb.u1) / 2;
    zn.g.updateMatrixWorld(true);
    zn.aw = zn.g.localToWorld(new THREE.Vector3(uc, bb.y0 + (bb.y1 - bb.y0) * .5, CD + .05)); zn.an = new THREE.Vector3(Math.sin(un.ry), 0, Math.cos(un.ry));
    zonePts[zid] = zn.g.localToWorld(new THREE.Vector3(uc, (bb.y0 + bb.y1) / 2, .35));
    cabAssign(zid);
  });
}
