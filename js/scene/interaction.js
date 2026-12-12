/* Table spin, shelf tags, live item edits, fridge layout, public T.* API.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- table spin: drag on a table turns it, release lets it coast ----------
T.tableAt = function (cx, cy) {
  if (!renderer || !T.on || S) return null;
  var r = canvas.getBoundingClientRect(); ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  camera.updateMatrixWorld(true); raycaster.setFromCamera(ndc, camera);
  var hi = raycaster.intersectObjects(hits, false), zi = raycaster.intersectObjects(zhits, false), a = hi[0], b = zi[0];
  if (a && (!b || a.distance <= b.distance + .02)) { var o = byItem[a.object.userData.id]; return o && o.tbl || null; }
  return b && b.object.userData.table || null;
};
T.tableSpin = function (tb, dx, now) {
  var d = dx * .011, dt = Math.max(.008, (now - (tb.lt || now)) / 1000); tb.lt = now;
  tb.ang = (tb.ang || 0) + d; tb.piv.rotation.y = tb.ang; tb.vel = (tb.vel || 0) * .5 + (d / dt) * .5; tb.drag = true; dirty = true;
};
T.tableRelease = function (tb, now) { tb.drag = false; if (now - (tb.lt || 0) > 120) tb.vel = 0; tb.vel = clamp(tb.vel || 0, -9, 9); };
var _bv = new THREE.Vector3();
// upper-tier / centre tickets on a turntable are signs, not part of the spinning object: they keep facing the camera
function faceTickets(zn, tb) {
  if (!tb.piv || !tb.zn) return;
  tb.piv.updateWorldMatrix(true, false); _bv.copy(camera.position); tb.piv.worldToLocal(_bv);
  var q = function (tk) { tk.rotation.y = Math.atan2(_bv.x - tk.position.x, _bv.z - tk.position.z); };
  var fr = (zn.frames || [])[zn.c.tables.indexOf(tb)]; if (fr) fr.list.forEach(function (o) { if (o.tkB) q(o.ticket); });
  if (zn.far && zn.far.bbm) zn.far.bbm.forEach(function (e) { if (e.o.tbl === tb) q(e.m); });
}
function tableStep(dt) {
  var any = false;
  Object.keys(zones).forEach(function (g) {
    var zn = zones[g]; if (!zn.c.tables) return;
    if (T.on && (dirty || any)) zn.c.tables.forEach(function (tb) { faceTickets(zn, tb); });
    zn.c.tables.forEach(function (tb) {
      if (!tb.piv || tb.drag || !tb.vel || Math.abs(tb.vel) < .03) { if (tb.vel && !tb.drag && Math.abs(tb.vel) < .03) tb.vel = 0; return; }
      tb.ang += tb.vel * dt; tb.vel *= Math.exp(-dt * 1.7); tb.piv.rotation.y = tb.ang; any = true;
    });
  });
  if (any) dirty = true;
}
T.zoomed = function () { return Z.on && Z.fly && Z.fly.out ? null : (Z.on ? Z.gid : null); };
T.zoomTo = function (id, instant) {
  var zn = zones[id]; if (!zn || !T.on || S) return false;
  resize();
  var from = lastPose || camPose(0, 0);
  if (!Z.on) Z.key = '';
  T.fridgeOpen(!!zn.fridge, instant);
  if (!(id === 'produce' || zn.cab) || (PB.open && (hostByKey(PB.open) || {}).zid !== id)) closeAllDrawers(!!instant);
  Z.on = true; Z.gid = id; Z.zoom = 1; Z.cuT = Z.cvT = null; Z.rx = Z.ry = Z.vu = Z.vv = 0; Z.drag = false; farSyncAll();
  Z.cu = (zn.bb.u0 + zn.bb.u1) / 2; Z.cv = (zn.bb.y0 + zn.bb.y1) / 2 + (zn.c.vo || 0); zClamp(zn);
  setDim(id);
  Z.fly = instant || reduced() ? null : { t0: performance.now(), dur: 820, from: from, out: false };
  Z.moved = true; dirty = true;
  if ((id === 'produce' || zn.cab) && !T.noAutoOpen && !PB.open) {
    var fk = null;
    if (zn.cab) { fk = PB.want && hostByKey(PB.want) && hostByKey(PB.want).zid === id ? PB.want : null; if (!fk) { var mid = zn.hl[Math.floor(zn.hl.length / 2)]; fk = mid ? mid.key : null; } }
    else PB.hosts.forEach(function (h) { if (!fk && h.zid === 'produce' && h.items.length) fk = h.key; });
    PB.want = null;
    if (fk) { if (instant) T.drawerOpen(fk); else setTimeout(function () { if (Z.on && Z.gid === id && !PB.open) T.drawerOpen(fk); }, 380); }
  }
  return true;
};
T.zoomRefit = function () {
  var zn = Z.on && zones[Z.gid]; if (!zn) return;
  Z.zoom = 1; Z.cuT = Z.cvT = null; Z.rx = Z.ry = Z.vu = Z.vv = 0; Z.cu = (zn.bb.u0 + zn.bb.u1) / 2; Z.cv = (zn.bb.y0 + zn.bb.y1) / 2 + (zn.c.vo || 0); zClamp(zn);
  Z.fly = reduced() ? null : { t0: performance.now(), dur: 520, from: lastPose || zPose(), out: false };
  Z.moved = true; dirty = true;
};
T.zoomBack = function (instant) {
  if (!Z.on) return;
  setDim(null); T.fridgeOpen(false, instant || S); closeAllDrawers(!!(instant || S));
  if (instant || reduced() || S) { Z.on = false; Z.gid = null; Z.fly = null; farSyncAll(); dimNow(); dirty = true; return; }
  Z.fly = { t0: performance.now(), dur: 760, from: lastPose, out: true }; dirty = true;
};
function zAxis(c, o, d, lo, hi) {   // move c by d inside [lo, hi]; whatever does not fit piles up in o (the raw overshoot)
  if (o !== 0) { if (d * o < 0) { var t = d + o; if (t * o > 0) { o = t; d = 0; } else { d = t; o = 0; } } else { o += d; d = 0; } }
  if (d !== 0) { var n = c + d; if (n < lo) { o += n - lo; n = lo; } else if (n > hi) { o += n - hi; n = hi; } c = n; }
  return [c, o];
}
function zMpp(zn) { var g = zGeom(zn); return 2 * (g.d / Z.zoom) * ZTAN / (g.hv.Hv || ch); }
T.zoomPan = function (dx, dy) {
  if (!Z.on || Z.fly) return;
  var zn = zones[Z.gid], g = zGeom(zn), q = zLim(zn, g), mpp = 2 * (g.d / Z.zoom) * ZTAN / (g.hv.Hv || ch);
  Z.cuT = Z.cvT = null; Z.drag = true; Z.vu = Z.vv = 0;
  var a = zAxis(Z.cu, Z.rx, -dx * mpp, q.cu0 - q.ru, q.cu0 + q.ru), b = zAxis(Z.cv, Z.ry, dy * mpp, q.cv0 - q.rv, q.cv0 + q.rv);
  Z.cu = a[0]; Z.rx = a[1]; Z.cv = b[0]; Z.ry = b[1]; Z.moved = true; dirty = true;
};
// finger lifted: vx, vy in px/s. Returns what the swipe means: a page turn, a move to the shelf above or below, or nothing (the view just coasts)
T.zoomRelease = function (vx, vy) {
  if (!Z.on) return null;
  Z.drag = false; Z.lt = performance.now();
  var zn = zones[Z.gid], mpp = zMpp(zn), px = Z.rx / mpp, py = Z.ry / mpp, out = null;
  var ax = Math.abs(px), ay = Math.abs(py);
  var okX = ax > 70 || (ax > 14 && Math.abs(vx) > 700 && vx * px < 0), okY = ay > 70 || (ay > 14 && Math.abs(vy) > 700 && vy * py > 0);
  if (okX && (!okY || ax >= ay)) out = { page: px > 0 ? 1 : -1 };
  else if (okY) out = { shelf: py > 0 ? 'up' : 'down' };
  if (out) { Z.vu = Z.vv = 0; return out; }
  Z.vu = -vx * mpp; Z.vv = vy * mpp;
  var cap = 2.4; Z.vu = clamp(Z.vu, -cap, cap); Z.vv = clamp(Z.vv, -cap * .7, cap * .7);
  Z.moved = true; dirty = true; return null;
};
T.zoomSettle = function () { Z.rx = Z.ry = 0; Z.vu = Z.vv = 0; Z.drag = false; };
T.zoneNeighbor = function (id, dir, ok) {
  var a = zones[id]; if (!a || !a.bb) return null; var cy = (a.bb.y0 + a.bb.y1) / 2, cu = (a.bb.u0 + a.bb.u1) / 2, best = null, bs = 1e9;
  Object.keys(zones).forEach(function (g) {
    var z = zones[g]; if (g === id || !z.bb || z.un !== a.un || (ok && !ok(g))) return;
    var y = (z.bb.y0 + z.bb.y1) / 2, dy = (y - cy) * (dir === 'up' ? 1 : -1); if (dy <= .05) return;
    var ov = Math.min(a.bb.u1, z.bb.u1) - Math.max(a.bb.u0, z.bb.u0), sc = dy + (ov > 0 ? 0 : 3) + Math.abs((z.bb.u0 + z.bb.u1) / 2 - cu) * .5;
    if (sc < bs) { bs = sc; best = g; }
  });
  return best;
};
T.degPerPx = function () { if (!camera) return .17; var hv = hostView(); return (2 * Math.tan(camera.fov * D2R / 2) / (hv.Hv || ch)) / D2R; };
T.zoomToggle = function () { if (!Z.on) return; T.zoomZoom(Z.zoom > 1.25 ? 1 : ZMAX, true); };
// reveal an item: make sure its page is showing (call before zooming to its shelf)
T.revealItem = function (it) {
  if (zones[it.group] && zones[it.group].cab) { var hk = T.hostOfItem(it); if (hk) { if (Z.on && Z.gid === it.group) { if (PB.open !== hk) T.drawerOpen(hk); } else PB.want = hk; } return; }
  var ag = it.place === 'fridge' ? fgOf(it) : it.group, aa = groupAll(ag), ai = aa.indexOf(it);
  if (ai >= 0 && ag !== 'produce') { var np = Math.floor(ai / pageSize(ag)); if (PAGE[zoneOf(ag)] !== np) { PAGE[zoneOf(ag)] = np; groupsOfZone(zoneOf(ag)).forEach(function (g) { relayout(g); }); } }
};
// glowing ring around an item for a few seconds; pans the zoomed view onto it
var HL = { m: null, t0: 0, on: false, id: null }, _hb = new THREE.Box3(), _hc = new THREE.Vector3(), _hs = new THREE.Vector3();
T.focusItem = function (id) {
  var o = byItem[id]; if (!o || !o.g.parent || !scene) return false;
  scene.updateMatrixWorld(true); _hb.makeEmpty(); o.g.children.forEach(function (c) { if (c.isMesh && c.visible) _hb.expandByObject(c); }); if (_hb.isEmpty()) _hb.setFromObject(o.g);
  _hb.getCenter(_hc); _hb.getSize(_hs);
  if (!HL.m) {
    HL.m = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), new THREE.MeshBasicMaterial({ color: 0xFFD35A, transparent: true, opacity: 0, depthTest: false, depthWrite: false, toneMapped: false, side: THREE.DoubleSide, fog: false }));
    HL.m.renderOrder = 997; HL.m.frustumCulled = false; scene.add(HL.m);
  }
  var r = Math.max(.05, Math.max(_hs.x, _hs.y) * .56); HL.m.position.copy(_hc); HL.m.scale.setScalar(r); HL.m.visible = true; HL.on = true; HL.t0 = performance.now(); HL.id = id;
  if (Z.on && zones[Z.gid]) {
    var zn = zones[Z.gid], un = zn.un, sn = Math.sin(un.ry), co = Math.cos(un.ry);
    Z.cuT = (_hc.x - un.x) * co - (_hc.z - un.z) * sn; Z.cvT = _hc.y; zClamp(zn); Z.moved = true;
  }
  dirty = true; return true;
};
T.clearFocus = function () { if (HL.m) { HL.m.visible = false; HL.on = false; dirty = true; } };
function hlStep(ts) {
  if (!HL.on || !HL.m) return false;
  var k = (ts - HL.t0) / 1000;
  if (k > 5.5) { HL.m.visible = false; HL.on = false; return true; }
  HL.m.material.opacity = Math.min(1, k * 4) * (1 - clamp((k - 4.2) / 1.3, 0, 1)) * (.65 + .35 * Math.sin(k * 7));
  HL.m.lookAt(camera.position); HL.m.scale.setScalar(HL.m.scale.x); return true;
}
T.zoomNudge = function (du, dv) {
  if (!Z.on || Z.fly) return;
  var zn = zones[Z.gid]; Z.cuT = (Z.cuT == null ? Z.cu : Z.cuT) + du; Z.cvT = (Z.cvT == null ? Z.cv : Z.cvT) + dv; zClamp(zn); Z.moved = true;
};
T.zoomZoom = function (f, abs) {
  if (!Z.on) return Z.zoom;
  Z.zoom = clamp(abs ? f : Z.zoom * f, 1, ZMAX); zClamp(zones[Z.gid]); Z.moved = true; dirty = true; return Z.zoom;
};
function zReset() { closeAllDrawers(true); T.fridgeOpen(false, true); Z.on = false; Z.gid = null; Z.fly = null; farSyncAll(); Z.cuT = Z.cvT = null; Z.zoom = 1; setDim(null); dimNow(); }

// dimming: other zones in the unit swap to translucent twins of their materials (shared materials stay untouched)
function twinOf(m) {
  var t = m.userData.twin;
  if (!t) { t = m.clone(); t.transparent = true; t.opacity = m.opacity * Z.dimF; m.userData.twin = t; Z.twins.push({ t: t, o: m.opacity }); }
  return t;
}
function dimZone(zn) {
  if (zn.dim) return; zn.dim = true;
  zn.g.traverse(function (o) { if (o.isMesh && o.material && o.material.visible !== false && !o.userData.om) { o.userData.om = o.material; o.material = twinOf(o.material); } });
}
function undimZone(zn) {
  if (!zn.dim) return; zn.dim = false;
  zn.g.traverse(function (o) { if (o.userData.om) { o.material = o.userData.om; o.userData.om = null; } });
}
function setDim(fg) {
  var un = fg ? zones[fg].un : null;
  if (Z.unit && un !== Z.unit) Object.keys(zones).forEach(function (g) { if (zones[g].un === Z.unit) undimZone(zones[g]); });
  if (!fg) { Z.dimT = 1; if (reduced()) dimNow(); return; }
  fDim(zones[fg].fridge ? fg : null);
  Z.unit = un;
  Object.keys(zones).forEach(function (g) { var z = zones[g]; if (z.un !== un) return; if (g === fg) undimZone(z); else dimZone(z); });
  Z.dimT = DIM; if (reduced()) { Z.dimF = DIM; Z.twins.forEach(function (e) { e.t.opacity = e.o * DIM; }); }
}
function dimNow() {
  Z.dimF = Z.dimT = 1; Z.twins.forEach(function (e) { e.t.opacity = e.o; }); fUndimAll();
  Object.keys(zones).forEach(function (g) { undimZone(zones[g]); }); Z.unit = null; dirty = true;
}
function dimStep(dt) {
  if (Z.dimF === Z.dimT) return;
  Z.dimF += (Z.dimT - Z.dimF) * (1 - Math.exp(-dt * 8)); if (Math.abs(Z.dimT - Z.dimF) < .01) Z.dimF = Z.dimT;
  Z.twins.forEach(function (e) { e.t.opacity = e.o * Z.dimF; }); dirty = true;
  if (Z.dimF === 1 && Z.dimT === 1) { if (fDimOn) fUndimAll(); Object.keys(zones).forEach(function (g) { undimZone(zones[g]); }); Z.unit = null; }
}

// ---------- shelf tags: gold plates (DOM, so they stay crisp and have a 44px hit area) pinned above each zone ----------
var tagLay3d = null, tagMode = null, tv = null, tn = null;
T.tagLayer = function (el) { tagLay3d = el; };
function anchorOf(id) { var z = zones[id]; return z && z.aw ? { p: z.aw, n: z.an, dn: !!z.dn } : null; }
function updateTags() {
  if (!tagLay3d || !camera) return;
  if (!tv) { tv = new THREE.Vector3(); tn = new THREE.Vector3(); }
  var show = !!tagMode && !Z.on && !S, r = hostView().r, i, el, a, vis, sx, sy, face, s;
  camera.updateMatrixWorld(true);
  for (i = 0; i < tagLay3d.children.length; i++) {
    el = tagLay3d.children[i]; vis = false;
    if (show && el.getAttribute('data-place') === tagMode) {
      a = anchorOf(el.getAttribute('data-shelf'));
      if (a) {
        tv.copy(a.p).project(camera);
        sx = (tv.x + 1) / 2 * cw; sy = (1 - tv.y) / 2 * ch;
        face = a.n ? a.n.dot(tn.copy(camera.position).sub(a.p)) : 1;
        if (tv.z < 1 && tv.z > -1 && face > .15 && (!r || (sx > r.left + 36 && sx < r.right - 36 && sy > r.top + 70 && sy < r.bottom - 64)) && Math.abs(sx - cw / 2) < cw * .34) {
          vis = true; s = clamp(2.2 / Math.max(.5, camera.position.distanceTo(a.p)), .8, 1.1);
          el.classList.toggle('dn', !!a.dn); el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,' + (a.dn ? '2px' : '-100%') + ') scale(' + s.toFixed(2) + ')';
        }
      }
    }
    if (el._v !== vis) { el._v = vis; el.style.visibility = vis ? 'visible' : 'hidden'; }
  }
}
T.tagsMode = function (p) { tagMode = p; updateTags(); };
T.tagsUpdate = updateTags;
T.pickAny = function (cx, cy) {
  if (!renderer) return null;
  var r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  camera.updateMatrixWorld(true);
  raycaster.setFromCamera(ndc, camera);
  var open = F.want || F.kf > .02 || F.kz > .02;
  var di = PB.hitsD ? raycaster.intersectObjects(PB.hitsD, false) : [], hi = raycaster.intersectObjects(open ? hits.concat(hitsF) : hits, false), zi = raycaster.intersectObjects(open ? zhits.concat(zhitsF) : zhits.concat(F.body), false), a = hi[0], b = zi[0];
  if (a && (!b || a.distance <= b.distance + .02)) return { id: a.object.userData.id };
  if (di.length && (!b || di[0].distance <= b.distance + .02)) return { drawer: di[0].object.userData.drawer };
  if (b) return { shelf: b.object.userData.zone };
  return null;
};

// ---------- live edits: add / remove / rebuild one item and lay out only its zone ----------
var fDimOn = false, pops = [], FGROUP = { frzM: 1, frzS: 1, frzV: 1, shelfA: 1, shelfB: 1, shelfC: 1, door: 1, drawV: 1, drawH: 1 };
function relayout(gid) { if (ZC[gid]) layoutZone(gid); else if (FGROUP[gid] || RAWF[gid]) relayoutFAll(); else if (gid === 'produce') layoutProduce(); else if (zones[gid] && zones[gid].cab) cabRelayout(gid); }
T.addItem = function (it, quiet) {
  if (!T.built) return;
  var o = byItem[it.id] || buildItem(it);
  var ag = it.place === 'fridge' ? fgOf(it) : it.group, aa = groupAll(ag), ai = aa.indexOf(it); if (ai >= 0 && ag !== 'produce') PAGE[zoneOf(ag)] = Math.floor(ai / pageSize(ag));
  o.cur = 0; o.tgt = 0; o.apply(0); drawTicket(o); o.dot.visible = isLow(it);
  relayout(it.group);
  o.tgt = o.ratio();
  if (!quiet && !reduced()) { o.pop = performance.now(); o.g.scale.setScalar(.01); o.ticket.visible = false; if (pops.indexOf(o) < 0) pops.push(o); }
  dirty = true;
};
T.removeItem = function (id, gid) {
  var o = byItem[id]; if (!o) return;
  if (o.g.parent) o.g.parent.remove(o.g); if (o.ticket.parent) o.ticket.parent.remove(o.ticket);
  o.g.children.forEach(function (c) { if (c.userData && c.userData.id === id) { var i = hits.indexOf(c); if (i >= 0) hits.splice(i, 1); i = hitsF.indexOf(c); if (i >= 0) hitsF.splice(i, 1); } });
  var k = objs.indexOf(o); if (k >= 0) objs.splice(k, 1);
  k = pops.indexOf(o); if (k >= 0) pops.splice(k, 1);
  delete byItem[id]; delete texCache['L' + id]; labels = labels.filter(function (e) { return e.id !== id; });
  relayout(gid); dirty = true;
};
T.rebuildItem = function (it) {
  if (!T.built || !byItem[it.id]) return;
  T.removeItem(it.id, it.group); T.addItem(it, true);
};
function popStep(now) {
  if (!pops.length) return;
  for (var i = pops.length - 1; i >= 0; i--) {
    var o = pops[i], k = (now - o.pop) / 460;
    if (k >= 1) { o.g.scale.setScalar(o.fs || 1); o.ticket.visible = !!o.awake; pops.splice(i, 1); }
    else { var q = k - 1, sc = 1 + 2.70158 * q * q * q + 1.70158 * q * q; o.g.scale.setScalar(Math.max(.01, sc) * (o.fs || 1)); o.ticket.visible = !!o.awake && k > .45; }
  }
  dirty = true;
}
// ---------- fridge layout: rows of items per group; a full row spills into a second row behind it ----------
var FGC = {}, FPLACE = { juice: 'door', butter: 'door' };
function rowW(l) { var t = 0; l.forEach(function (o) { t += sw(o); }); return t + .012 * Math.max(0, l.length - 1); }
function relayoutF(gid) {
  var cfg = FGC[gid]; if (!cfg) return;
  var list = [], rows = [], P = THREE, j, ry = cfg.ry || 0, dir = ry ? -1 : 1;
  if (cfg.rz) cfg.rz.forEach(function (m) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); }); cfg.rz = [];
  pageVisible(gid, groupAll(gid)).forEach(function (it) { list.push(byItem[it.id] || buildItem(it)); });
  cfg.list = list;
  var bins = cfg.bins || [{ n: '' }], parts = bins.map(function () { return []; });
  list.forEach(function (o) { var bi = 0; for (j = 1; j < bins.length; j++) if (bins[j].t && bins[j].t(o.it)) bi = j; parts[bi].push(o); });
  if (cfg.spill && bins.length > 1) { while (parts[0].length > 1 && rowW(parts[0]) > cfg.W) parts[1].push(parts[0].pop()); }
  var nr = cfg.rows.length, R = cfg.riser || 0, step = cfg.step || 0, tray = [], I4 = new P.Matrix4();
  function tp(w, h, d, x, y, z, c) { tray.push({ g: G.box, m: mat4(x, y, z, 0, 0, 0, w, h, d), c: lin(c) }); }
  // rows must not interpenetrate: each row starts behind the previous one's back edge. If the compartment is too shallow the whole group is scaled down a step at a time
  // (and re-packed, so a smaller item can move up into a row) until every row fits; only when that bottoms out are single rows squeezed
  var zlim = cfg.zlim != null ? cfg.zlim : (cfg.par === FIN.rack ? null : -.55), zPrev = null, dPrev = 0, zs = [], sc = 1, tryN;
  function plan() {
    rows = []; zs = []; zPrev = null; dPrev = 0; var over = false;
    parts.forEach(function (pl, bi) { if (!pl.length) return; tiersOf(pl, cfg.W, false).forEach(function (t, ti) { if (t.length) rows.push({ bi: bi, items: t, first: ti === 0 }); }); });
    rows.forEach(function (rw, gi) {
      var t = rw.items, rc0 = cfg.rows[Math.min(gi, nr - 1)], zz = rc0[1] - Math.max(0, gi - (nr - 1)) * .14, dm0 = 0;
      t.forEach(function (o) { dm0 = Math.max(dm0, o.d); });
      if (zPrev !== null && cfg.par !== FIN.rack) { var need = zPrev - dPrev / 2 - dm0 / 2 - .008; if (need < zz) zz = need; }
      if (zlim !== null && zz - dm0 / 2 < zlim) over = true;
      zs.push(zz); zPrev = zz; dPrev = dm0;
    });
    return over;
  }
  for (tryN = 0; tryN < 9; tryN++) {
    list.forEach(function (o) { if (o.w0 == null) { o.w0 = o.w; o.h0 = o.h; o.d0 = o.d; o.fs0 = o.fs || 1; } o.w = o.w0 * sc; o.h = o.h0 * sc; o.d = o.d0 * sc; o.fs = o.fs0 * sc; });
    if (!plan() || sc < .5) break;
    sc *= .9;
  }
  zPrev = null; dPrev = 0; zs = [];
  rows.forEach(function (rw, gi) {
    var t = rw.items, rc0 = cfg.rows[Math.min(gi, nr - 1)], zz = rc0[1] - Math.max(0, gi - (nr - 1)) * .14, dm0 = 0, k0 = 1;
    t.forEach(function (o) { dm0 = Math.max(dm0, o.d); });
    if (zPrev !== null && cfg.par !== FIN.rack) { var need = zPrev - dPrev / 2 - dm0 / 2 - .008; if (need < zz) zz = need; }
    if (zlim !== null && zz - dm0 / 2 < zlim) { k0 = clamp((zz - zlim) * 2 / dm0, .6, 1); if (zz - dm0 * k0 / 2 < zlim) zz = zlim + dm0 * k0 / 2; if (k0 < 1) { dm0 = 0; t.forEach(function (o) { o.w = o.w0 * sc * k0; o.h = o.h0 * sc * k0; o.d = o.d0 * sc * k0; o.fs = o.fs0 * sc * k0; dm0 = Math.max(dm0, o.d); }); } }
    zs.push(zz); zPrev = zz; dPrev = dm0;
  });
  rows.forEach(function (rw, gi) {
    var t = rw.items, n = t.length, rc = cfg.rows[Math.min(gi, nr - 1)], z = zs[gi], lev = gi * step, tot = 0, gap, x, dmax = 0, hmax = 0;
    t.forEach(function (o) { tot += sw(o); dmax = Math.max(dmax, o.d); hmax = Math.max(hmax, o.h); });
    gap = n > 1 ? clamp((cfg.W * .8 - tot) / (n - 1), .012, .09) : 0;
    if (tot + gap * (n - 1) > cfg.W) gap = n > 1 ? Math.max(.004, (cfg.W - tot) / (n - 1)) : 0;
    var rwid = tot + gap * (n - 1), xc = cfg.xc || 0, y0 = rc[0] + (cfg.noTray ? 0 : R + lev + .008), zf = z + dir * (dmax / 2 + .016);
    if (!cfg.noTray) {   // clear tray on a small riser
      var tw = Math.min(cfg.W + .04, rwid + .045), td = dmax + .03, lipH = .04, ty = rc[0] + R + lev;
      tp(tw - .06, R + lev, td - .04, xc, rc[0] + (R + lev) / 2, z, 0x6F98A6);
      tp(tw, .008, td, xc, ty + .004, z, 0x8FBAC8);
      tp(tw, lipH, .006, xc, ty + lipH / 2, z + dir * (td / 2 - .003), 0xA6D2DE); tp(tw, lipH + .02, .006, xc, ty + (lipH + .02) / 2, z - dir * (td / 2 - .003), 0xA6D2DE);
      tp(.006, lipH, td, xc - tw / 2 + .003, ty + lipH / 2, z, 0xA6D2DE); tp(.006, lipH, td, xc + tw / 2 - .003, ty + lipH / 2, z, 0xA6D2DE);
      tp(tw, .006, .01, xc, ty + lipH, z + dir * (td / 2 - .005), 0xFFFFFF);
    }
    x = xc - rwid / 2;
    t.forEach(function (o) {
      var cx = x + sw(o) / 2, tk = o.ticket; x += sw(o) + gap;
      o.g.position.set(cx, y0, z); o.g.rotation.y = ry; o.g.scale.setScalar(o.fs || 1); cfg.par.add(o.g);
      tk.material.polygonOffset = false; tk.rotation.set(0, ry, 0); sizeTk(tk); cfg.par.add(tk);
      // tickets only where they can sit on a lip or the tray edge: the front row of the first bin (and every row of the door rack). Items behind carry no ticket
      // (a ticket for them could only float on top of the items in front); their red dot still shows low stock and a tap still opens the weigh sheet
      o.noTk = !(gi === 0 || cfg.lipAll); tk.material.visible = !o.noTk; if (o.noTk) { tk.position.set(cx, y0, z); return; }
      if (o.tkLocal) { tk.position.set(cx, y0 + o.tkLocal.y, z + o.tkLocal.z); tk.rotation.set(-.3, 0, 0); }
      else if (cfg.noTray && (gi === 0 || cfg.lipAll)) tk.position.set(cx, cfg.lipAll ? rc[0] : cfg.tky, cfg.tkz);
      else tk.position.set(cx, y0 + .018, zf);
    });
  });
  if (tray.length) { var tm = new P.Mesh(mergeGeos(tray), M.binM); cfg.par.add(tm); cfg.rz.push(tm); }
  dirty = true;
}
function relayoutFAll() { Object.keys(FGC).forEach(relayoutF); fridgeFar(); }
// the four compartments are far-batch zones like the pantry shelves: one merged mesh set and one label atlas each; real items only when a compartment is zoomed into
var FZG = { freezer: ['frzM', 'frzS', 'frzV'], fridge: ['shelfA', 'shelfB', 'shelfC'], veg: ['drawV', 'drawH'], door: ['door'] };
function fridgeFar() {
  Object.keys(FZG).forEach(function (zid) {
    var zn = zones[zid]; if (!zn) return;
    var fr = [], list = [];
    FZG[zid].forEach(function (g) { var cfg = FGC[g]; if (!cfg || !cfg.list) return; var f = null; fr.forEach(function (x) { if (x.par === cfg.par) f = x; }); if (!f) { f = { par: cfg.par, list: [] }; fr.push(f); } cfg.list.forEach(function (o) { f.list.push(o); }); });
    fr.forEach(function (f) { f.list.forEach(function (o) { list.push(o); }); });
    zn.frames = fr.length ? fr : null; zn.list = list; zn.far = zn.far || {};
    var det = !!zn.detail;
    list.forEach(function (o) { if (det) { wakeObj(o); o.g.visible = true; o.ticket.visible = true; } else { o.g.visible = false; o.ticket.visible = false; } });
    farBuild(zn);
  });
}
// which compartment an item belongs to, for dimming and counting
function fShelfOf(o) { return ZONE_OF[fgOf(o.it)] || 'fridge'; }
function dimFarZone(zn, on) {
  if (!zn || !zn.far || !zn.far.gs) return;
  zn.far.gs.forEach(function (gg) { gg.traverse(function (m) {
    if (!m.isMesh || !m.material) return;
    if (on) { if (m.material.visible !== false && !m.userData.om) { m.userData.om = m.material; m.material = twinOf(m.material); } }
    else if (m.userData.om) { m.material = m.userData.om; m.userData.om = null; }
  }); });
}
function fDim(focus) {
  ['freezer', 'fridge', 'veg', 'door'].forEach(function (zid) { var zn = zones[zid]; if (!zn) return; var on = !!focus && zid !== focus; if (on !== !!zn.fdim) { zn.fdim = on; dimFarZone(zn, on); } });
  objs.forEach(function (o) {
    if (o.it.place !== 'fridge') return;
    var on = focus && fShelfOf(o) !== focus;
    if (on && !o.dim) { o.dim = true; swapTwins(o.g, true); swapTwins(o.ticket, true); }
    else if (!on && o.dim) { o.dim = false; swapTwins(o.g, false); swapTwins(o.ticket, false); }
  });
  fDimOn = !!focus;
}
function swapTwins(root, on) {
  root.traverse(function (m) {
    if (!m.isMesh || !m.material) return;
    if (on) { if (m.material.visible !== false && !m.userData.om) { m.userData.om = m.material; m.material = twinOf(m.material); } }
    else if (m.userData.om) { m.material = m.userData.om; m.userData.om = null; }
  });
}
function fUndimAll() { fDim(null); }
T.zoneHead = function (id) {
  var p = zonePts[id.replace(/^z-/, '')];
  if (!p) return null;
  var dx = p.x + (p.x > 1 ? .2 : p.x < -1 ? -.2 : 0), dy = p.y - EYE, dz = p.z - (Math.abs(p.x) > 1 ? 0 : BASEZ);
  return { yaw: deg(Math.atan2(dx, -dz)), pitch: deg(Math.atan2(dy, Math.hypot(dx, dz))) };
};
T.pick = function (cx, cy) {
  if (!renderer) return null;
  var r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  camera.updateMatrixWorld(true);
  raycaster.setFromCamera(ndc, camera);
  var hit = raycaster.intersectObjects(F.want ? hits.concat(hitsF) : hits, false);
  return hit.length ? hit[0].object.userData.id : null;
};
var frameN = 0;
T.frame = function (ts) {
  if (!T.on || !renderer) return;
  var dt = Math.min(.05, (ts - lastTs) / 1000 || .016); lastTs = ts;
  resize(); dimStep(dt); popStep(ts); tableStep(dt); drawerStep(performance.now()); farFlush(); lodStep(performance.now()); if (window.WCModels && !(frameN++ % 6)) window.WCModels.update(camera);
  var anim = fridgeStep(performance.now()), k = 1 - Math.exp(-dt * 7);
  if (drawerStep(performance.now())) anim = true;
  if (!qual.done) { qual.n++; qual.sum += dt * 1000; if (qual.n >= 90) { if (qual.sum / qual.n > 36 && window.WCQ > 0) { qual.steps = (qual.steps || 0) + 1; lowQuality(); qual.n = 0; qual.sum = 0; if (qual.steps >= 2) qual.done = true; } else qual.done = true; } }
  for (var i = 0; i < objs.length; i++) {
    var o = objs[i];
    if (o.cur !== o.tgt) {
      if (!o.awake && o.lazy) { o.cur = o.tgt; continue; }
      var d = o.tgt - o.cur;
      if (Math.abs(d) < .002) o.cur = o.tgt; else o.cur += d * k;
      o.apply(o.cur); anim = true;
    }
  }
  if (hlStep(ts)) anim = true;
  var sway = !reduced();
  if (sway && HERB.g) { HERB.g.rotation.z = Math.sin(ts / 2100) * .018; HERB.g.rotation.x = Math.sin(ts / 2900 + 1) * .012; }
  if (sway && lantern) { lantern.rotation.z = Math.sin(ts / 1700) * .018; lantern.rotation.x = Math.sin(ts / 2300) * .012; }
  if (dirty || anim || (sway && ts - lastRender > 66)) {
    if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
    if (cw) renderer.render(scene, camera);
    dirty = false; lastRender = ts;
  }
};
T.ready = function () { return !T.failed && typeof THREE !== 'undefined' && T.init(); };
// debug: every ticket against its item (offset along the shelf, size), ticket-vs-ticket overlap in screen space, ticket-vs-other-item overlap in 3D
T.audit = function (onlyZone) {
  camera.updateMatrixWorld(true); scene.updateMatrixWorld(true);
  var res = { n: 0, drift: [], size: [], tt: [], ti: [] }, rects = [], boxes = [], p = new THREE.Vector3(), q = new THREE.Vector3();
  objs.forEach(function (o) {
    if (!o.ticket.parent || !o.g.parent || !o.ticket.visible || !o.g.visible) return;
    if (onlyZone && (o.it.group !== onlyZone)) return;
    res.n++;
    var tp = o.ticket.parent.worldToLocal(o.ticket.getWorldPosition(p.set(0, 0, 0)).clone()), dx = o.ticket.position.x - o.g.position.x;
    if (o.ticket.parent === o.g.parent && Math.abs(dx) > .012) res.drift.push(o.it.id + ':dx=' + dx.toFixed(3));
    if (Math.abs(o.ticket.scale.x - TKW) > 1e-4) res.size.push(o.it.id + ':' + o.ticket.scale.x.toFixed(3));
    var x0 = 9, x1 = -9, y0 = 9, y1 = -9, ok = true;
    [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].forEach(function (c) { q.set(c[0], c[1], 0).applyMatrix4(o.ticket.matrixWorld).project(camera); if (q.z > 1) ok = false; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); });
    if (ok) rects.push({ id: o.it.id, x0: x0, x1: x1, y0: y0, y1: y1 });
    var bb = new THREE.Box3().setFromObject(o.ticket); bb.expandByScalar(-.003);
    boxes.push({ o: o, bb: bb });
  });
  for (var i = 0; i < rects.length; i++) for (var j = i + 1; j < rects.length; j++) {
    var a = rects[i], b = rects[j];
    if (a.x0 < b.x1 - .004 && b.x0 < a.x1 - .004 && a.y0 < b.y1 - .004 && b.y0 < a.y1 - .004 && Math.abs(a.x1 - a.x0 - (b.x1 - b.x0)) < 1) res.tt.push(a.id + '|' + b.id);
  }
  boxes.forEach(function (t) {
    objs.forEach(function (o) {
      if (o === t.o || !o.g.parent || !o.g.visible) return;
      var hb = null; o.g.children.forEach(function (c) { if (c.userData && c.userData.id === o.it.id) hb = c; });
      if (!hb) return;
      var b2 = new THREE.Box3().setFromObject(hb); b2.expandByScalar(-.012);
      if (t.bb.intersectsBox(b2)) res.ti.push(t.o.it.id + '>' + o.it.id);
    });
  });
  return res;
};
T.stats = function () { return { objs: objs.length, calls: renderer && renderer.info.render.calls, tris: renderer && renderer.info.render.triangles }; };
T.dbg = function () { return { scene: scene, camera: camera, renderer: renderer, S: S }; };
T.debugCam = function () { return { pos: camera.position.toArray(), fov: camera.fov }; };
window.__T = T;
