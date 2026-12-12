/* Sack alcove, static props, hanging herbs, room shell pieces.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- sack alcove: an arched recess low in the stone with a slatted pallet. One row, a gap between sacks, name plate on the pallet's front board ----------
function layoutBay(zn, bb) {
  var c = zn.c, list = zn.list, W = zn.un.W, A = new Acc(), n = list.length, PY = .07, i, tot = 0, gap = .06, pz = REC - .015;
  list.forEach(function (o) { tot += o.w; }); tot += gap * Math.max(0, n - 1);
  var sc = tot > W - .14 ? (W - .14) / tot : 1;   // squeeze the gaps, never the sacks
  if (sc < 1) { gap = Math.max(.01, (W - .14 - (tot - gap * Math.max(0, n - 1))) / Math.max(1, n - 1)); }
  // pallet: three stringers and deck slats, a front board for the plates
  [-1, 0, 1].forEach(function (q) { A.box('woodV', .07, .045, pz - .02, q * (W / 2 - .08), .0225, pz / 2 + .01, 0, 0, 0, 0xC2A06E); });
  for (i = 0; i < Math.floor((pz - .03) / .105); i++) A.box('woodV', W - .1, .024, .09, 0, .045 + .012, .06 + i * .105, 0, 0, 0, i % 2 ? 0xDDBB88 : 0xCDAA78);
  A.box('woodV', W - .1, .075, .02, 0, .0375, pz - .005, 0, 0, 0, 0xD4B07E);
  A.flush(zn.g);
  var x = -(tot * Math.min(1, sc) + (sc < 1 ? 0 : 0)) / 2, topY = 0, row = [];
  if (sc < 1) { var t2 = 0; list.forEach(function (o) { t2 += o.w; }); t2 += gap * Math.max(0, n - 1); x = -t2 / 2; }
  list.forEach(function (o, j) {
    var cx = x + o.w / 2, tk = o.ticket, tsc = PSC;
    place(o, zn.g, cx, PY, pz - .02 - o.d / 2 - .02); o.g.rotation.set(0, (hashI(o.it.id) - .5) * .12, 0);
    tk.visible = true; sizeTk(tk, tsc); tk.rotation.set(0, 0, 0); tk.position.set(cx, .0375 + .01, pz + .007); zn.g.add(tk);
    x += o.w + gap; topY = Math.max(topY, PY + o.h);
  });
  bb.u0 = -W / 2; bb.u1 = W / 2; bb.y0 = 0; bb.y1 = Math.max(.82, Math.min(topY + .08, 1.1));
  c.fz = REC * 1.2; c.bayDepth = REC + .3;
  zhit(zn, W, bb.y1, REC + .2, 0, bb.y1 / 2, (REC + .2) / 2);
  return REC + .2;
}
function hashI(id) { return (hash(id + 'sk') % 1000) / 1000; }
function layoutZone(gid) {
  var c = ZC[gid], un = UNITS[c.u], zn = zones[gid];
  if (!zn) { zn = zones[gid] = { gid: gid, c: c, un: un, g: new THREE.Group(), zh: [] }; un.g.add(zn.g); }
  while (zn.g.children.length) zn.g.remove(zn.g.children[0]);
  zn.zh.forEach(function (m) { var i = zhits.indexOf(m); if (i >= 0) zhits.splice(i, 1); }); zn.zh = [];
  var list = zn.list = itemsOf(gid), bb = { u0: 1e9, u1: -1e9, y0: 1e9, y1: -1e9 }, y = c.y || 0, az = DEPTH - .1;
  list.forEach(function (o) { var pl = !!c.pl || !!c.bay; if (o.pl !== pl) { o.pl = pl; o.farKey = null; if (o.tk) o.tk.key = ''; } });
  zn.frames = null; zn.piv = null;
  if (c.kind === 'table') { az = layoutTables(zn, bb); }
  else if (c.kind === 'drawers') { az = layoutDrawers(zn, bb); }
  else if (c.bay) { az = layoutBay(zn, bb); }
  else if (!c.floor) {
    var L = c.L || un.W - .16, cx = c.cx || 0, rowsY = (c.rows || [c.y]).slice().sort(function (p, q) { return q - p; }), nr = rowsY.length, greedy = tiersOf(list, L, false), rl = greedy, zEdge = DEPTH - .05, avgH = 0, ris, minY = rowsY[nr - 1], maxY = rowsY[0];
    if (c.perRow && list.length > c.perRow) {   // fixed row length (can riser, oil tray): equal rows, stepped
      var pc = Math.ceil(list.length / Math.ceil(list.length / c.perRow)), pb = [], q1;
      for (q1 = 0; q1 < list.length; q1 += pc) pb.push(list.slice(q1, q1 + pc));
      rl = pb;
    } else if (greedy.length > 1 && greedy.length <= nr) {   // fits the boards: spread evenly instead of one full row and a stub
      var per = Math.ceil(list.length / greedy.length), bal = [], q0;
      for (q0 = 0; q0 < list.length; q0 += per) bal.push(list.slice(q0, q0 + per));
      if (!bal.some(function (tt) { return rowPos(tt, 0).total > L; })) rl = bal;
    }
    list.forEach(function (o) { avgH += o.h; }); avgH = list.length ? avgH / list.length : .2; ris = c.ris || (avgH < .25 ? clamp(avgH * .62, RIS, .12) : RIS);
    var isRail = !!c.rail, RA = isRail || c.bin ? new Acc() : null, RZ0 = .24;
    rl.forEach(function (t, ri) {
      var bi = Math.min(ri, nr - 1), k = Math.max(0, ri - (nr - 1)), y = rowsY[bi], rp = rowPos(t, cx), ty = y + k * ris + (c.tray ? .03 : 0), zmin = 9, zmax = 0, ctRow = c.ct && y === CT;
      if (k === 0) zEdge = DEPTH - .05;
      t.forEach(function (o, j) {
        var x = rp.xs[j], z = isRail ? RZ0 : k === 0 ? zEdge - o.d / 2 : Math.max(.06 + o.d / 2, zEdge - o.d / 2), tk = o.ticket, by = isRail ? y - o.h - .05 : ty + (c.bin && k === 0 ? .012 : 0);
        place(o, zn.g, x, by, z); zmin = Math.min(zmin, z - o.d / 2); zmax = Math.max(zmax, z + o.d / 2);
        tk.visible = true; tk.rotation.set(0, 0, 0);
        var tsc = o.pl ? PSC : 1; sizeTk(tk, tsc);
        if (isRail) {   // hanging bottle: a wire from the lid to the rail, the weight tag hangs under the bottle
          o.rail = true; if (o.sh) o.sh.visible = false;
          tk.position.set(x, by - TKH / 2 - .004, z + o.d / 2 + .002);
          RA.add('metalV', G.cyl, x, y - .058, RZ0, 0, 0, 0, .0016, .058, .0016, 0x8A8C8E); RA.add('metalV', G.ring, x, y - .006, RZ0, 0, 0, 0, .011, .011, .011, 0xC9962E);
        } else if (k === 0) {
          if (ctRow) { tk.rotation.x = -1.0; tk.position.set(x, y + TKH * tsc / 2 * Math.sin(1.0) + .004, (zEdge + CD) / 2 + .02); }   // worktop: the ticket lies on the stone in front of its item
          else tk.position.set(x, y - TKH * tsc / 2 - .003, DEPTH + .0215);                                         // shelf: on the front edge of the board, right under the item
        } else { tk.position.set(x, ty + o.h * .84, z + o.d / 2 + .006); tk.rotation.x = -.1; }                  // raised rows: a tag on the lid / neck of the item itself
        zn.g.add(tk);
        bb.u0 = Math.min(bb.u0, x - o.w / 2); bb.u1 = Math.max(bb.u1, x + o.w / 2); bb.y1 = Math.max(bb.y1, isRail ? y + .04 : ty + o.h * 1.05 + .03);
      });
      if (isRail && t.length) {   // the rail itself: a brass rod on two wall brackets
        var xa = rp.xs[0] - .08, xb = rp.xs[t.length - 1] + .08;
        RA.add('metalV', G.cyl, xa, y, RZ0, 0, 0, -Math.PI / 2, .006, xb - xa, .006, 0xC9962E);
        [xa + .03, xb - .03].forEach(function (bx) { RA.box('metalV', .012, .012, RZ0, bx, y - .004, RZ0 / 2, 0, 0, 0, 0x2A2C2E); RA.box('metalV', .03, .09, .008, bx, y, .004, 0, 0, 0, 0x2A2C2E); });
      }
      if (c.bin && k === 0 && t.length) {   // open wooden bin / basket the row stands in
        var bw = rp.total + .05, bzf = DEPTH - .035, bzb = zmin - .022, bd = bzf - bzb, bzc = (bzf + bzb) / 2, bh = .042;
        RA.box('woodV', bw, .012, bd, cx, y + .006, bzc, 0, 0, 0, 0x8A6A3E);
        RA.box('woodV', bw, bh, .012, cx, y + bh / 2, bzf - .006, 0, 0, 0, 0xA37F4C); RA.box('woodV', bw, bh * 1.2, .012, cx, y + bh * .6, bzb + .006, 0, 0, 0, 0x9A7444);
        [-1, 1].forEach(function (sd) { RA.box('woodV', .012, bh, bd, cx + sd * (bw / 2 - .006), y + bh / 2, bzc, 0, 0, 0, 0x9A7444); });
        RA.box('metalV', bw * .96, .008, .008, cx, y + bh + .002, bzf - .006, 0, 0, 0, 0x6B4A2C);
      }
      if (k > 0) {
        var zend = zmax + .02, hh = k * ris;
        zn.g.add(box(rp.total + .06 - .006 * k, hh, zend - .02, M.woodLite, 0, y + hh / 2, (zend + .02) / 2));
        var rs = new THREE.Mesh(G.plane, M.shadow); rs.rotation.x = -Math.PI / 2; rs.scale.set(rp.total, .1, 1); rs.position.set(0, ty - ris + .004, zend + .04); zn.g.add(rs);
      }
      zEdge = zmin - .015;
    });
    if (RA) RA.flush(zn.g);
    if (!list.length) { bb.u0 = -.4; bb.u1 = .4; bb.y1 = maxY + .3; }
    if (bb.u1 - bb.u0 < 1.1) { var cu0 = (bb.u0 + bb.u1) / 2; bb.u0 = cu0 - .55; bb.u1 = cu0 + .55; }
    bb.y0 = minY - .1; bb.y1 = Math.max(bb.y1, maxY + .22);
    var topH = Math.min(maxY + (c.hh || .26), un.top - .06);
    rowsY.forEach(function (ry) { zhit(zn, L, .16, .14, cx, ry - .05, DEPTH - .03); });
    zhit(zn, c.L ? L + .1 : un.W - .2, topH - (minY - .08), .08, cx, (topH + minY - .08) / 2, .05);
    if (c.tray) { var tw = L + .04; zn.g.add(box(tw, .03, .34, M.woodLite, cx, CT + .015, DEPTH - .05 - .17)); zn.g.add(box(tw, .055, .02, M.woodLite, cx, CT + .0275, DEPTH - .05 + .0)); zn.g.add(box(.02, .055, .34, M.woodLite, cx - tw / 2, CT + .0275, DEPTH - .22)); zn.g.add(box(.02, .055, .34, M.woodLite, cx + tw / 2, CT + .0275, DEPTH - .22)); }
  } else {
    var rows = tiersOf(list, un.W - .3, false), off = 0, zc0 = CD + .12, zEnd = zc0;
    rows.forEach(function (t) {
      var rp = rowPos(t, 0), dm = 0; t.forEach(function (o) { dm = Math.max(dm, o.d); });
      t.forEach(function (o, j) {
        var x = rp.xs[j], z = zc0 + off + o.d / 2, tk = o.ticket;
        place(o, zn.g, x, 0, z);
        tk.visible = true; sizeTk(tk); tk.position.set(x, TKH / 2 * Math.sin(1.05) + .003, z + o.d / 2 + .05); tk.rotation.set(-1.05, 0, 0); zn.g.add(tk);
        bb.u0 = Math.min(bb.u0, x - o.w / 2); bb.u1 = Math.max(bb.u1, x + o.w / 2); bb.y1 = Math.max(bb.y1, o.h * 1.05); zEnd = Math.max(zEnd, z + o.d / 2 + .2);
      });
      off += dm + .12;
    });
    if (!list.length) { bb.u0 = -.4; bb.u1 = .4; bb.y1 = .5; }
    bb.y0 = 0; az = zc0 + .1;
    zhit(zn, bb.u1 - bb.u0 + .12, .06, zEnd - CD, (bb.u0 + bb.u1) / 2, .03, (zEnd + CD) / 2);
  }
  if (!c.noFar) {
    zn.far = zn.far || {}; var det = !!zn.detail;
    zn.list.forEach(function (o) { if (det) { wakeObj(o); o.g.visible = true; o.ticket.visible = true; } else { o.g.visible = false; o.ticket.visible = false; } });
    farBuild(zn);
  }
  zn.bb = bb;
  zn.anchor = new THREE.Vector3((bb.u0 + bb.u1) / 2, bb.y1 + .05, az);
  // shelf zones: the name tag hangs under the zone's last board (below the gram tickets) instead of floating over the row above
  zn.dn = !c.floor && !c.rail && ((!c.kind && typeof minY === 'number') || c.kind === 'table') && list.length > 0;
  if (zn.dn) { if (c.ct) zn.anchor.set((bb.u0 + bb.u1) / 2, CT - .05, CD + REC + .015); else zn.anchor.set((bb.u0 + bb.u1) / 2, minY - TKH * (c.pl ? PSC : 1) - .012, DEPTH + .03); }
  un.g.updateMatrixWorld(true);
  zn.aw = un.g.localToWorld(zn.anchor.clone());
  zn.an = new THREE.Vector3(Math.sin(un.ry), 0, Math.cos(un.ry));
  zonePts[gid] = un.g.localToWorld(new THREE.Vector3((bb.u0 + bb.u1) / 2, (bb.y0 + bb.y1) / 2 + .12, c.bay ? (c.bayDepth || 1.2) * .5 : DEPTH * .5));
  return zn;
}
function buildUnits() {
  Object.keys(UNITS).forEach(function (k) {
    var un = UNITS[k], boards = [];
    Object.keys(ZC).forEach(function (gid) { var c = ZC[gid]; if (c.u === k && !c.floor && c.kind !== 'drawers' && !c.rail) { var rr = (c.rows || [c.y]).slice().sort(function (p, q) { return q - p; }); rr.forEach(function (yy, ii) { boards.push({ y: yy, name: '', ct: !!c.ct && yy === CT, px: c.px, L: c.L, cx: c.cx }); }); } });
    if (un.noBuild) { un.g = new THREE.Group(); un.g.position.set(un.x, 0, un.z); un.g.rotation.y = un.ry; roomG.add(un.g); return; }
    boards.sort(function (a, b) { return a.y - b.y; }); boards.push({ y: un.top, name: '', cap: true });
    boards.forEach(function (b) { if (b.ct) { b.skip = true; } });
    un.g = buildUnit(un.W, un.H, boards); un.g.position.set(un.x, 0, un.z); un.g.rotation.y = un.ry; roomG.add(un.g);
    topShelfProps(un.g, un.top, un.kind);
    if (un.kind === 'left2') sauceNicheProps(un.g);
  });
  scene.updateMatrixWorld(true);
  Object.keys(ZC).forEach(layoutZone);
}

// a dry bulb (unit size, root end at -y, neck at +y): garlic gets seven clove lobes, onion stays smooth with a pointed neck. uv: skin streaks run neck to root
function bulbGeo(kind) {
  var g = kind === 'garlic' ? [[0, -.92], [.38, -.88], [.78, -.6], [.98, -.15], [.95, .25], [.72, .6], [.38, .86], [.13, 1.0], [.08, 1.25], [.05, 1.42]] : [[0, -.95], [.45, -.88], [.85, -.5], [1, -.02], [.9, .42], [.55, .75], [.2, .95], [.08, 1.15], [.04, 1.35]];
  var geo = lathe(g.map(function (q) { return [Math.max(.001, q[0]), q[1]]; }), 28), pa = geo.attributes.position, i;
  if (kind === 'garlic') for (i = 0; i < pa.count; i++) {
    var x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x), k = 1 + .1 * Math.pow(Math.abs(Math.cos(a * 3.5)), .6) * Math.max(0, 1 - Math.abs(y - .05) * 1.1) - .05;
    pa.setX(i, x * k); pa.setZ(i, z * k);
  }
  geo.computeVertexNormals(); return geo;
}
// ---------- non-interactive props, merged by finish so the draw calls stay low ----------
function buildProps() {
  var P = THREE, PA = new Acc(), r = rnd(1234), i, k;
  function sph(mk, x, y, z, sx, sy, sz, col, rx, ry, rz) { PA.add(mk, SPH, x, y, z, rx || 0, ry || 0, rz || 0, sx, sy, sz, col); }
  function cyl(mk, x, y, z, rr, hh, col, rx, ry, rz) { PA.add(mk, G.cyl, x, y, z, rx || 0, ry || 0, rz || 0, rr, hh, rr, col); }
  var SPH = new P.SphereGeometry(1, 14, 10), CONE = G.cone;
  var COPPER = 0xB8662E, BRASS = 0xD9A24C, STEEL = 0xD6D8DA;
  function bottle(x, y, z, col, h, rr) {
    PA.add('metalV', lathe([[0, 0], [rr, 0], [rr * 1.02, h * .55], [rr * .55, h * .72], [rr * .32, h * .78], [rr * .32, h * .96], [rr * .4, h]], 16), x, y, z, 0, 0, 0, 1, 1, 1, col);
  }
  function fruit(x, y, z, rr, col) { sph('matteV', x, y + rr * .92, z, rr, rr * .92, rr, col, 0, r() * 6, 0); }
  var CY = CT + .02;
  // each procedural prop a supplied model can replace is built into its own group (DEC.repl[id]) that is hidden when the model arrives
  function repl(id, fn) { var PA0 = PA, g = new P.Group(); roomG.add(g); PA = new Acc(); fn(); PA.flush(g); PA = PA0; DEC.repl[id] = g; if (DEC.hid[id]) g.visible = false; }
  // cutting board with fruit, back left
  repl('props:board', function () {
    PA.box('woodV', .42, .022, .27, 1.55, CY, -2.62, 0, .12, 0, 0xFFFFFF);
    fruit(1.47, CY + .006, -2.62, .045, 0xE8841C); fruit(1.57, CY + .006, -2.58, .04, 0xE8841C); fruit(1.65, CY + .006, -2.66, .042, 0xB8232F); fruit(1.53, CY + .006, -2.7, .036, 0x8FB43A);
  });
  repl('props:bottlesL', function () { bottle(2.3, CY, -2.7, 0x8A9A3A, .26, .035); bottle(2.4, CY, -2.74, 0xB87A22, .22, .03); });
  // (no appliances in a pantry: the stand mixer and the toaster oven are gone)
  // bread bin left, oil cruets, kettle
  PA.box('woodV', .36, .2, .26, -1.68 - DZ, CY + .1, -1.08, 0, Math.PI / 2, 0, 0xE0C8A8); PA.box('metalV', .02, .1, .2, -1.52 - DZ, CY + .09, -1.08, 0, 0, 0, 0xB7BABD);
  PA.add('metalV', lathe([[0, 0], [.09, 0], [.11, .08], [.095, .2], [.05, .26], [0, .27]], 18), -1.9 - DZ, CY, -1.1 + .12, 0, 0, 0, 1, 1, 1, 0xC9962E);
  // right counter near the door: copper bowl of fruit, bottles, a wicker tray
  repl('props:bowlR', function () {
    PA.add('metalV', lathe([[0, 0], [.07, 0], [.14, .06], [.17, .1], [.16, .11]], 20), 2.66, CY, 1.42, 0, 0, 0, 1, 1, 1, COPPER);
    fruit(2.66, CY + .06, 1.42, .05, 0xE8841C); fruit(2.62, CY + .06, 1.48, .045, 0xB8232F); fruit(2.7, CY + .06, 1.36, .045, 0x8FB43A); fruit(2.68, CY + .09, 1.44, .04, 0xE8B41C);
  });
  repl('props:bottlesR', function () { bottle(2.85, CY, 1.12, 0x4F6A2A, .3, .04); bottle(2.8, CY, 1.02, 0x6B3B1F, .26, .033); bottle(2.88, CY, .99, 0xB8862A, .22, .03); });
  // hanging string of dried red chilies, a garlic braid (on the stone pier between the two bays) and an onion braid (right of the right bay): tappable
  function hangHit(id, x, y, z, w, h, d) {
    var m = new P.Mesh(G.box, M.hit); m.scale.set(w, h, d); m.position.set(x, y, z); m.userData.id = id; m.userData.hang = 1; roomG.add(m); hits.push(m);
  }
  (function () {
    var wz = -RH + .04, top = 2.6, cx = .33, gx = .5, ox = 2.84;
    cyl('matteV', cx, top - 1.0, wz, .004, 1.0, 0x6B4A2A);
    PA.box('metalV', .05, .02, .02, cx, top + .01, wz + .005, 0, 0, 0, BRASS);
    for (i = 0; i < 22; i++) {
      var side = i % 2 ? 1 : -1, y = top - .08 - i * .043;
      PA.add('matteV', CONE, cx + side * .02, y, wz + .012 + (r() - .5) * .01, Math.PI, 0, side * (.28 + r() * .1), .016, .11, .016, i % 3 ? 0xB8232F : 0xD43A2F);
    }
    var GB = bulbGeo('garlic'), OB = bulbGeo('onion'), ROOT = new P.ConeGeometry(.5, 1, 5, 1);
    function plait(x, y0, y1, z, col) {   // two straw strands twisted round each other
      for (var s2 = 0; s2 < 2; s2++) {
        var pts = []; for (var q = 0; q <= 40; q++) { var t = q / 40, a = t * 22 + s2 * Math.PI; pts.push(new P.Vector3(x + Math.cos(a) * .012, y0 + (y1 - y0) * t, z + Math.sin(a) * .008)); }
        PA.add('matteV', new P.TubeGeometry(new P.CatmullRomCurve3(pts), 60, .008, 5, false), 0, 0, 0, 0, 0, 0, 1, 1, 1, col);
      }
    }
    function bulb(key, geo, x, y, z, s, side, col) {
      var rz = side * (.55 + r() * .25), ry = r() * 6.28;
      PA.add(key, geo, x + side * s * .9, y, z, r() * .2, ry, rz, s, s * 1.02, s, col);
      // roots: a short dry tuft under the bulb, opposite the neck
      for (var q = 0; q < 4; q++) PA.add('matteV', ROOT, x + side * s * .9 + Math.sin(rz) * s * 1.05 + (r() - .5) * s * .4, y - Math.cos(rz) * s * 1.05, z + (r() - .5) * s * .4, Math.PI + (r() - .5) * .6, 0, (r() - .5) * .6 + rz, s * .07, s * .45, s * .07, 0xC9B48A);
    }
    plait(gx, top - .9, top + .005, wz + .018, 0xC8B07A);
    PA.box('metalV', .05, .02, .02, gx, top + .01, wz + .005, 0, 0, 0, BRASS);
    for (i = 0; i < 10; i++) bulb('garlic', GB, gx, top - .1 - i * .083, wz + .03 + (i % 3) * .006, .036 + r() * .008, i % 2 ? 1 : -1, i % 4 === 1 ? 0xF3E6EE : 0xFFFFFF);
    bulb('garlic', GB, gx - .03, top - .94, wz + .035, .042, 1, 0xFFFFFF);
    plait(ox, top - .75, top + .005, wz + .02, 0xB8955E);
    PA.box('metalV', .05, .02, .02, ox, top + .01, wz + .005, 0, 0, 0, BRASS);
    for (i = 0; i < 7; i++) bulb('onion', OB, ox, top - .12 - i * .095, wz + .04, .05 + r() * .008, i % 2 ? 1 : -1, i % 3 ? 0xFFFFFF : 0xE8C8B0);
    hangHit('driedchili', cx, top - .52, wz + .03, .13, 1.0, .14); hangHit('garlic', gx + .02, top - .5, wz + .03, .17, .98, .14); hangHit('onions', ox, top - .45, wz + .04, .17, .85, .14);
  })();
  // wall clock above the back unit
  (function () {
    var cc = cv(128, 128), x = cc.getContext('2d');
    x.fillStyle = '#F3EBDD'; x.beginPath(); x.arc(64, 64, 64, 0, 6.3); x.fill();
    for (var q = 0; q < 12; q++) { var a = q * Math.PI / 6; x.strokeStyle = '#2A2623'; x.lineWidth = q % 3 ? 2 : 4; x.beginPath(); x.moveTo(64 + Math.sin(a) * 50, 64 - Math.cos(a) * 50); x.lineTo(64 + Math.sin(a) * 58, 64 - Math.cos(a) * 58); x.stroke(); }
    x.strokeStyle = '#2A2623'; x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 - 26, 64 - 20); x.stroke(); x.lineWidth = 3; x.beginPath(); x.moveTo(64, 64); x.lineTo(64 + 24, 64 - 34); x.stroke();
    x.fillStyle = '#B8862A'; x.beginPath(); x.arc(64, 64, 4, 0, 6.3); x.fill();
    var face = new P.Mesh(new P.CircleGeometry(.5, 48), new P.MeshBasicMaterial({ map: ctex(cc) }));
    face.scale.set(.3, .3, 1); face.position.set(.4, 2.86, -RH + .034); roomG.add(face);   // a true disc: no square plane (and no transparent corners) behind the round face
    var ring = new P.Mesh(new P.TorusGeometry(.152, .015, 8, 32), M.brass); ring.position.set(.4, 2.86, -RH + .038); roomG.add(ring);
  })();
  // (the window is built in buildWindow)
  // framed geometric plate on the right wall, near the door
  (function () {
    var cc = cv(128, 128), x = cc.getContext('2d');
    x.fillStyle = '#1F2D2A'; x.fillRect(0, 0, 128, 128);
    x.strokeStyle = '#EDB041'; x.lineWidth = 2;
    [0, 1].forEach(function (q) { x.beginPath(); for (var a = 0; a < 4; a++) { var th = a * Math.PI / 2 + q * Math.PI / 4; var px = 64 + Math.cos(th) * 50, py = 64 + Math.sin(th) * 50; if (!a) x.moveTo(px, py); else x.lineTo(px, py); } x.closePath(); x.stroke(); });
    x.beginPath(); for (var a = 0; a < 8; a++) { var th = a * 3 * Math.PI / 4; var px = 64 + Math.cos(th) * 40, py = 64 + Math.sin(th) * 40; if (!a) x.moveTo(px, py); else x.lineTo(px, py); } x.closePath(); x.stroke();
    x.beginPath(); x.arc(64, 64, 14, 0, 6.3); x.fillStyle = '#EDB041'; x.fill(); x.beginPath(); x.arc(64, 64, 58, 0, 6.3); x.stroke(); x.beginPath(); x.arc(64, 64, 26, 0, 6.3); x.stroke();
    var pm = new P.Mesh(G.plane, new P.MeshBasicMaterial({ map: ctex(cc) })); pm.scale.set(.46, .46, 1); pm.position.set(RH - .025, 1.7, 2.12); pm.rotation.y = -Math.PI / 2; roomG.add(pm);
    PA.box('woodV', .04, .54, .54, RH - .01, 1.7, 2.12, 0, 0, 0, 0xB89878); PA.box('metalV', .02, .02, .02, RH - .03, 1.99, 2.12, 0, 0, 0, BRASS);
  })();
  PA.flush(roomG);
}
// ---------- dried herbs: bunches tied with string, hung from a wooden rail that hangs on two chains from the ceiling (one merged mesh, swings a hair) ----------
var HERB = { g: null };
function buildHerbs() {
  var P = THREE, A = new Acc(), B = new Acc(), r = rnd(9001), g = new P.Group(), RY = 3.22, RZ = -2.5, i, j;
  var SPH = new P.SphereGeometry(1, 7, 5), TYPES = [
    { n: 30, sc: [.046, .01, .038], cols: [0x7C8A48, 0x6E7E40, 0x8A9650], len: .26, spread: .07 },     // coriander: broad lacy leaves
    { n: 34, sc: [.032, .011, .032], cols: [0x5E7A3C, 0x526B34, 0x6A8444], len: .24, spread: .06 },     // mint: small round leaves
    { n: 36, sc: [.016, .008, .04], cols: [0x42603A, 0x385232, 0x4A6C3C], len: .3, spread: .055 },    // curry leaf: narrow sprigs
    { n: 20, sc: [.02, .008, .06], cols: [0x8A8E4A, 0x7A8040, 0x9A9A54], len: .28, spread: .05 }      // bay: long olive leaves
  ], XS = [-1.5, -1.05, -.6, .72, 1.17, 1.62], KI = [0, 1, 2, 3, 1, 0], HID = ['coriander', 'mint', 'c_curryleaves_drawH', 'bayleaf', 'c_parsley_drawH', 'c_springonions_drawH'];
  // rail and the two chains to the ceiling (static)
  B.add('woodV', G.cyl, 0, RY, RZ, 0, 0, -Math.PI / 2, .014, 3.5, .014, 0x8A6A44);
  [-1.7, 1.78].forEach(function (x) { B.add('metalV', G.cyl, x, RY, RZ, 0, 0, 0, .0035, CH - RY, .0035, 0x4A4C4F); B.add('metalV', G.ring, x, RY + .012, RZ, 0, 0, 0, .014, .014, .014, 0xC9962E); });
  B.flush(roomG);
  XS.forEach(function (x, bi) {
    var T = TYPES[KI[bi]], top = -.04, len = T.len;
    A.add('matteV', G.cyl, x, -.03, RZ - RZ, 0, 0, 0, .0016, .03, .0016, 0xD8C49A);               // string from the rail to the tie
    A.add('matteV', G.cyl, x, top - .04, 0, 0, 0, 0, .0075, .045, .0075, 0xC8AE80);                // the tie (string wound round the stems)
    for (j = 0; j < 7; j++) { var a = j / 7 * 6.28 + r(), d = .006 + r() * .006; A.add('matteV', G.cyl, x + Math.cos(a) * d * 2.5, top - len, Math.sin(a) * d * 2.5, Math.sin(a) * .1, 0, -Math.cos(a) * .1, .0025, len - .04, .0025, 0x9A8458); }   // stems fan out downward
    for (j = 0; j < T.n; j++) {
      var t = (j + r()) / T.n, ang = r() * 6.28, rad = .012 + t * T.spread, yy = top - .06 - len * (.08 + .92 * t);
      A.add('matteV', SPH, x + Math.cos(ang) * rad, yy, Math.sin(ang) * rad, (r() - .5) * 1.1, ang, (r() - .5) * .9, T.sc[0], T.sc[1], T.sc[2], T.cols[j % 3]);
    }
  });
  XS.forEach(function (x, bi) { if (window.WC && WC.byId && !WC.byId(HID[bi])) return; var hm = new P.Mesh(G.box, M.hit); hm.scale.set(.17, KI[bi] === 3 ? .4 : .34, .17); hm.position.set(x, -.2, 0); hm.userData.id = HID[bi]; hm.userData.hang = 1; g.add(hm); hits.push(hm); });
  A.flush(g); g.position.set(0, RY, RZ); roomG.add(g); HERB.g = g; g.traverse(function (o) { if (o.isMesh) o.frustumCulled = true; });
  g.children.forEach(function (m) { m.castShadow = false; });
}
function sauceNicheProps(u) {
  var A = new Acc(), P = THREE, r = rnd(77), y = 1.5, zd = .16, i, COPPER = 0xB8662E, BRASS = 0xD9A24C;
  A.box('woodLite', 1.62, .035, zd, 0, y - .0175, zd / 2, 0, 0, 0, 0xD9B488);
  [-.62, .62].forEach(function (x) { A.box('woodLite', .03, .12, .03, x, y - .1, .03, 0, 0, 0, 0xB08858); A.box('woodLite', .03, .03, zd - .02, x, y - .05, zd / 2, 0, 0, 0, 0xB08858); });
  A.add('aoV', G.plane, 0, y - .1, .004, 0, 0, 0, 1.6, .2, 1);
  // stoneware crocks (glazed tops, bare stoneware feet), a copper pot, a stack of plates, a mortar
  function crock(x, rr, hh, glaze) {
    A.add('glaze', lathe([[0, 0], [rr * .9, 0], [rr, hh * .1], [rr * 1.04, hh * .55], [rr * .92, hh * .88], [rr * .7, hh * .95], [rr * .72, hh], [0, hh]], 22), x, y, zd * .5, 0, 0, 0, 1, 1, 1, glaze);
    A.add('matteV', new P.CylinderGeometry(rr * .91, rr * .9, hh * .12, 22), x, y + hh * .06, zd * .5, 0, 0, 0, 1, 1, 1, 0xD8C8A8);
    A.add('woodV', G.cyl, x, y + hh, zd * .5, 0, 0, 0, rr * .74, hh * .07, rr * .74, 0xC9A070);
  }
  crock(-.7, .06, .17, 0x6B4A30); crock(-.53, .05, .14, 0x2F4A5A); crock(.36, .055, .2, 0xE8DCC4);
  A.add('metalV', lathe([[0, 0], [.07, 0], [.075, .09], [.08, .095]], 20), -.28, y, zd * .5, 0, 0, 0, 1, 1, 1, COPPER);
  A.add('metalV', new P.TorusGeometry(.03, .006, 5, 10, Math.PI), -.28 + .1, y + .07, zd * .5, 0, 0, -Math.PI / 2, 1, 1, 1, COPPER);
  for (i = 0; i < 5; i++) A.add('glaze', lathe([[0, 0], [.07, 0], [.095, .012], [.1, .016]], 22), -.02, y + i * .016, zd * .5, 0, 0, 0, 1, 1, 1, i % 2 ? 0xF2EBDD : 0xE9E0CE);
  A.add('matteV', lathe([[0, 0], [.04, 0], [.055, .03], [.06, .07], [.052, .075], [0, .05]], 16), .14, y, zd * .5, 0, 0, 0, 1, 1, 1, 0x8C8780);
  A.add('woodV', G.cyl, .15, y + .05, zd * .5, 0, 0, -.5, .012, .11, .012, 0xC9A070);
  A.add('glaze', lathe([[0, 0], [.03, 0], [.04, .05], [.035, .1], [.02, .13], [.022, .15]], 16), .58, y, zd * .5, 0, 0, 0, 1, 1, 1, 0x7A8A6A);
  A.add('glaze', lathe([[0, 0], [.035, 0], [.045, .06], [.04, .12], [.022, .16], [.024, .18]], 16), .7, y, zd * .5, 0, 0, 0, 1, 1, 1, 0x9A5A3A);
  // brass rail under the shelf with a few hanging utensils
  var ry = y - .17, rz = .05;
  A.add('metalV', G.cyl, 0, ry, rz, 0, 0, Math.PI / 2, .007, 1.2, .007, BRASS);
  [-.6, .6].forEach(function (x) { A.add('metalV', G.cyl, x, ry, .0, Math.PI / 2, 0, 0, .006, rz, .006, BRASS); });
  [[-.42, .2, 'ladle'], [-.3, .24, 'spoon'], [-.18, .22, 'whisk'], [.2, .26, 'ladle'], [.32, .2, 'spatula']].forEach(function (u2) {
    var x = u2[0], L = u2[1], kd = u2[2];
    A.add('metalV', new P.TorusGeometry(.012, .002, 4, 10), x, ry - .008, rz, 0, Math.PI / 2, 0, 1, 1, 1, BRASS);
    if (kd === 'whisk') { for (var q = 0; q < 6; q++) A.add('metalV', new P.TorusGeometry(.03, .0015, 3, 12, Math.PI), x, ry - .02 - L * .55, rz, q * .5, Math.PI / 2, Math.PI / 2, 1, 2.2, 1, 0xC9CBCD); A.add('woodV', G.cyl, x, ry - .02 - L * .5, rz, 0, 0, 0, .008, L * .5, .008, 0x8A5A30); return; }
    A.add(kd === 'spoon' || kd === 'spatula' ? 'woodV' : 'metalV', G.cyl, x, ry - .02 - L, rz, 0, 0, 0, .005, L, .005, kd === 'ladle' ? COPPER : 0xA87848);
    if (kd === 'ladle') A.add('metalV', lathe([[0, 0], [.03, .004], [.04, .025], [.041, .03]], 14), x, ry - .02 - L - .03, rz + .005, 0, 0, 0, 1, 1, 1, COPPER);
    else if (kd === 'spoon') A.add('woodV', G.sph, x, ry - .02 - L - .02, rz, 0, 0, 0, .022, .035, .008, 0xA87848);
    else A.box('woodV', .045, .06, .006, x, ry - .02 - L - .02, rz, 0, 0, 0, 0xA87848);
  });
  A.flush(u);
}
function topShelfProps(u, y, kind) {
  var A = new Acc(), r = rnd(55), P = THREE, i, SPH = new P.SphereGeometry(1, 12, 9), COPPER = 0xB8662E, STEEL = 0xD6D8DA, BRASS = 0xD9A24C;
  function pot(mk, x, yy, z, rr, hh, col) {
    A.add(mk, lathe([[0, 0], [rr * .8, 0], [rr, hh * .08], [rr * 1.02, hh * .9], [rr * 1.08, hh]], 20), x, yy, z, 0, 0, 0, 1, 1, 1, col);
    A.add(mk, new P.TorusGeometry(rr * 1.07, hh * .035, 5, 20), x, yy + hh, z, Math.PI / 2, 0, 0, 1, 1, 1, col);
    A.add(mk, new P.TorusGeometry(hh * .3, hh * .045, 5, 10, Math.PI), x + rr * 1.1 + hh * .26, yy + hh * .7, z, 0, 0, -Math.PI / 2, 1, 1, 1, 0x3a2a1c);
  }
  function cyl(mk, x, yy, z, rr, hh, col, rx, ry, rz) { A.add(mk, G.cyl, x, yy, z, rx || 0, ry || 0, rz || 0, rr, hh, rr, col); }
  function basket(x, z, rr, hh) { A.add('wickerV', new P.CylinderGeometry(rr, rr * .84, hh, 22, 1, true), x, y + hh / 2, z, 0, 0, 0, 1, 1, 1, 0xFFFFFF); cyl('wickerV', x, y + .004, z, rr * .84, .02, 0xD9B070); A.add('wickerV', new P.TorusGeometry(rr, .014, 6, 24), x, y + hh, z, Math.PI / 2, 0, 0, 1, 1, 1, 0xC9A060); }
  var z0 = DEPTH * .5;
  function repl(id, fn) { var A0 = A, g = new P.Group(); u.add(g); A = new Acc(); fn(); A.flush(g); A = A0; DEC.repl[kind + ':' + id] = g; if (DEC.hid[kind + ':' + id]) g.visible = false; }
  if (kind === 'back') {
    basket(-.8, z0, .17, .2); basket(-.52, z0 + .02, .13, .15);
    repl('pot', function () { pot('metalV', -.2, y, z0, .08, .1, COPPER); });
    for (i = 0; i < 6; i++) cyl('metalV', .2, y + i * .014, z0, .125 - i * .004, .012, STEEL);
    repl('jar', function () { cyl('woodV', .6, y, z0, .12, .16, 0xE8D4B8); });
    repl('bowl', function () { A.add('metalV', lathe([[0, 0], [.05, 0], [.075, .015], [.085, .07], [.075, .075], [.06, .07], [0, .06]], 18), .82, y, z0, 0, 0, 0, 1, 1, 1, 0x8F8C86); });
  } else if (kind === 'left') {
    cyl('woodV', -.3, y + .025, z0, .025, .4, 0xE0B98A, 0, 0, Math.PI / 2); cyl('woodV', -.3, y + .025, z0, .033, .08, 0xB98A55, 0, 0, Math.PI / 2);
    repl('pot', function () { pot('metalV', .1, y, z0, .08, .1, COPPER); }); basket(.4, z0, .15, .17);
  } else {
    A.add('matteV', lathe([[0, 0], [.045, 0], [.062, .1], [.068, .105], [.068, .12], [0, .12]], 16), -.2, y, z0, 0, 0, 0, 1, 1, 1, 0xB8663A);
    for (i = 0; i < 16; i++) { var a = r() * 6.28, d = r() * .05; A.add('matteV', SPH, -.2 + Math.cos(a) * d, y + .15 + r() * .07, z0 + Math.sin(a) * d, 0, 0, 0, .03, .022, .03, i % 3 ? 0x4F8A3A : 0x6FAE4E); }
    repl('pot', function () { pot('metalV', .2, y, z0, .07, .09, STEEL); }); basket(.48, z0, .14, .16);
  }
  A.flush(u);
}

// ---------- room ----------
function wplane(w, h, mat, x, y, z, ry, rx, tw, th, par) {
  var g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, i;
  for (i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / (tw || 1), uv.getY(i) * h / (th || tw || 1));
  g.setAttribute('uv2', new THREE.BufferAttribute(uv.array, 2));
  var m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.rotation.y = ry || 0; m.rotation.x = rx || 0; m.receiveShadow = true; (par || roomG).add(m); return m;
}
// a run of painted-sage cabinets under a butcher-block top that runs back into the niches (u along the wall, z out of it)
function buildCounter(px, pz, ry, u0, u1, seed, skip, bk, dead) {
  var g = new THREE.Group(), A = new Acc(), L = u1 - u0, uc = (u0 + u1) / 2, y0 = .1, fh = CT - .045 - y0, n = Math.max(1, Math.round(L / .62)), bw = L / n, i, q;
  var BR = 0xCFA445, BLK = 0xE9D3AE, zf = CD - .012;
  g.position.set(px, 0, pz); g.rotation.y = ry; roomG.add(g);
  A.box('stone', L, .045, CD + REC, uc, CT - .0225, (CD - REC) / 2, 0, 0, 0, 0xFFFFFF);
  A.add('stone', G.cyl, uc + L / 2, CT - .0225, CD, 0, 0, Math.PI / 2, .0225, L, .0225, 0xFFFFFF);
  if (!bk) A.box('sage', L - .02, fh, CD - .07, uc, y0 + fh / 2, (CD - .07) / 2, 0, 0, 0, 0xB9C4B0);
  A.box('matteV', L - .04, y0, CD - .14, uc, y0 / 2, (CD - .14) / 2 + .04, 0, 0, 0, 0x2A241C);
  A.add('shadow', G.plane, uc, .006, CD + .12, -Math.PI / 2, 0, 0, L * 1.02, .5, 1);
  A.add('aoV', G.plane, uc, CT - .045 - .07, CD - .002, 0, 0, 0, L, .14, 1);
  function front(bx, yc, w, h) {
    var fw = .05;
    A.box('sage', w, h, .02, bx, yc, zf);
    A.box('sage', w, fw, .012, bx, yc + h / 2 - fw / 2, zf + .014, 0, 0, 0, 0xFFFFFF); A.box('sage', w, fw, .012, bx, yc - h / 2 + fw / 2, zf + .014, 0, 0, 0, 0xFFFFFF);
    A.box('sage', fw, h - fw * 2, .012, bx - w / 2 + fw / 2, yc, zf + .014, 0, 0, 0, 0xFFFFFF); A.box('sage', fw, h - fw * 2, .012, bx + w / 2 - fw / 2, yc, zf + .014, 0, 0, 0, 0xFFFFFF);
    A.box('sage', w - fw * 2, h - fw * 2, .004, bx, yc, zf + .012, 0, 0, 0, 0xDDE6D6);
  }
  function knob(x, y) { A.add('metalV', G.sph, x, y, zf + .045, 0, 0, 0, .016, .016, .016, BR); A.box('metalV', .006, .006, .03, x, y, zf + .03, 0, 0, 0, BR); }
  function bar(x, y, w) { A.box('metalV', w, .011, .011, x, y, zf + .046, 0, 0, 0, BR); [-1, 1].forEach(function (sd) { A.box('metalV', .011, .011, .036, x + sd * (w / 2 - .012), y, zf + .028, 0, 0, 0, BR); }); }
  var zn0 = bk ? cabZone(bk, px, pz, ry) : null;
  for (i = 0; i < n; i++) {
    var bx = u0 + (i + .5) * bw, type = (i + seed) % 3, W = bw - .014;
    var isDead = !!(bk && dead && dead.indexOf(i) >= 0);   // a blind corner bay: it faces the end of the neighbouring run, so it keeps a plain front and no hosts
    if (bk && ((skip && skip.indexOf(i) >= 0) || isDead)) A.box('sage', bw, fh, CD - .07, bx, y0 + fh / 2, (CD - .07) / 2, 0, 0, 0, 0xB9C4B0);   // the produce bays keep their solid block
    if (skip && skip.indexOf(i) >= 0) continue;
    if (bk && !isDead) { cabBay(A, zn0, bk, bx, bw, y0, fh, type); continue; }
    if (type === 0) { front(bx, y0 + fh / 2, W, fh - .01); knob(bx + (i % 2 ? -1 : 1) * (W / 2 - .06), y0 + fh - .13); }
    else if (type === 1) { for (q = 0; q < 3; q++) { var dy = y0 + (q + .5) * fh / 3; front(bx, dy, W, fh / 3 - .01); bar(bx, dy + fh / 6 - .07, .12); } }
    else { var dh = .2; front(bx, y0 + fh - dh / 2, W, dh - .005); bar(bx, y0 + fh - dh / 2 + .02, .12); front(bx, y0 + (fh - dh) / 2, W, fh - dh - .01); knob(bx + (i % 2 ? -1 : 1) * (W / 2 - .06), y0 + fh - dh - .1); }
  }
  A.flush(g);
  if (bk) { zn0.bb.y0 = y0; zn0.bb.y1 = y0 + fh; }
  return g;
}
