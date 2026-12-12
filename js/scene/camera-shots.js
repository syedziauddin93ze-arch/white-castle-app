/* Camera pose, the continuous door shot, home hallway view, zoom to a shelf.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- camera pose: one description used by the settled view and by the door shot ----------
// Hv/px/py: the projection is the one the room3d box would have (height Hv, optical axis at px,py) drawn on the full-viewport canvas
function hostView() { return hostViewOf(host); }
function hostViewOf(h) {
  var r = h.getBoundingClientRect(), H = ch;
  if (r.height < 60 || r.width < 60) return { Hv: H, px: cw / 2, py: H / 2, r: null };
  return { Hv: r.height, px: r.left + r.width / 2, py: r.top + r.height / 2, r: r };
}
function camPose(sy, sp) {
  var ay = Math.abs(wrapYaw(cam.yaw)), back = clamp((ay - 95) / 70, 0, 1), sm = back * back * (3 - 2 * back);
  var fov = 60 + (400 - cam.P) / 70 * 15;
  fov = 2 * Math.atan(Math.tan(fov * D2R / 2) / cam.zoom) / D2R;
  var hv = hostView();
  return {
    x: .8 * Math.sin(cam.yaw * D2R) * (1 - sm), y: EYE, z: BASEZ * (1 - Math.abs(Math.sin(cam.yaw * D2R))) * (1 - sm) - .1 * sm + (cam.ez - EZ) * .0027,
    yaw: cam.yaw + (sy || 0), pitch: cam.pitch + (sp || 0), fov: fov, Hv: hv.Hv, px: hv.px, py: hv.py, r: hv.r
  };
}
function applyPose(p) {
  resize();
  camera.position.set(p.x, p.y, p.z);
  camera.rotation.set(p.pitch * D2R, -p.yaw * D2R, 0);
  camera.fov = p.fov; camera.aspect = cw / p.Hv;
  camera.setViewOffset(cw, p.Hv, cw / 2 - p.px, p.Hv / 2 - p.py, cw, ch);
  lastPose = p; dirty = true;
  if (tagMode) updateTags();
}
function clipTo(r) {
  var v = r ? 'inset(' + Math.max(0, r.top).toFixed(1) + 'px ' + Math.max(0, cw - r.right).toFixed(1) + 'px ' + Math.max(0, ch - r.bottom).toFixed(1) + 'px ' + Math.max(0, r.left).toFixed(1) + 'px)' : 'inset(0px)';
  if (v !== clipTo.v) { clipTo.v = v; canvas.style.clipPath = v; }
}
T.setCam = function (sy, sp) {
  if (!camera) return;
  if (S) { tickShot(performance.now()); if (S) return; }
  if (Z.on) { zStep(sy, sp); return; }
  var p = camPose(sy, sp);
  applyPose(p); clipTo(p.r);
};

// ---------- the continuous door shot ----------
var S = null, DUR = 2.0, lastPose = null, snapEnd = null, snapFrom = null;
function sm01(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
function eio(k) { k = clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
function eio5(k) { k = clamp(k, 0, 1); return k < .5 ? 16 * k * k * k * k * k : 1 - Math.pow(-2 * k + 2, 5) / 2; }
function lerp(a, b, k) { return a + (b - a) * k; }
function shotVisuals(tt) {
  var o = eio((tt - .25) / .8), pass = 1 - sm01((tt - .95) / .7);
  if (doorHinge) doorHinge.rotation.y = -o * 100 * D2R;
  if (spillM) spillM.opacity = .8 * o * (.3 + .7 * pass);
  if (haloM) haloM.opacity = .5 * o * pass;
  if (hallGlow) hallGlow.material.opacity = .2 + .8 * pass;
  if (lampLight) lampLight.intensity = .14 + .36 * o;
  if (fillLight) fillLight.intensity = .12 + .18 * o;
  dirty = true;
}
// pose along the shot at time tt in [0, DUR]; the start is the live home hallway camera
function startPose() { return homePose(0, 0, 0); }
function shotPose(tt, a, b) {
  var kk = (tt - .25) / 1.75, s = .5 * eio5(kk) + .5 * (1 - Math.cos(Math.PI * clamp(kk, 0, 1))) / 2, w = eio((tt - .6) / 1.0), xk = sm01(kk * 1.7);
  return {
    x: lerp(a.x, b.x, xk), y: lerp(a.y, b.y, s), z: lerp(a.z, b.z, s), yaw: lerp(a.yaw, b.yaw, s), pitch: lerp(a.pitch, b.pitch, s), fov: lerp(a.fov, b.fov, s),
    Hv: lerp(a.Hv, b.Hv, w), px: lerp(a.px, b.px, w), py: lerp(a.py, b.py, w), r: null
  };
}
function mixPose(a, b, k) {
  var dy = wrapYaw(b.yaw - a.yaw);
  return { x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: lerp(a.z, b.z, k), yaw: a.yaw + dy * k, pitch: lerp(a.pitch, b.pitch, k), fov: lerp(a.fov, b.fov, k), Hv: lerp(a.Hv, b.Hv, k), px: lerp(a.px, b.px, k), py: lerp(a.py, b.py, k), r: null };
}
// call once, with the room laid out the way it will be settled (forward) or while it is still settled (back), before the shot
T.snap = function () { resize(); snapEnd = camPose(0, 0); snapFrom = lastPose && T.on ? lastPose : snapEnd; };
T.shot = function (dir, rect, done, opts) {
  if (!renderer) return false;
  opts = opts || {};
  resize();
  if (!snapEnd) T.snap();
  S = { dir: dir, rect: rect, done: done, fade: opts.fade, t0: 0, rm: !!opts.reduced, a: startPose(), b: snapEnd, from: snapFrom, skip: false, dur: DUR, pose: shotPose, vis: shotVisuals };
  if (dir > 0) { canvas.style.transition = 'none'; canvas.style.clipPath = 'inset(0px)'; clipTo.v = 'inset(0px)'; void canvas.offsetWidth; shotVisuals(S.rm ? DUR : 0); }
  else { canvas.style.transition = 'clip-path .25s ease'; canvas.style.clipPath = 'inset(0px)'; clipTo.v = 'inset(0px)'; }
  dirty = true;
  return true;
};
T.shotActive = function () { return !!S; };
T.skip = function () { if (S) S.skip = true; };
function tickShot(now) {
  if (!S) return;
  if (!S.t0) S.t0 = now;
  var D = S.dur || DUR, span = S.rm ? .3 : D, el = Math.min(D, (now - S.t0) / 1000 * (D / span)), p, op, tt;
  if (S.skip) el = D;
  if (T.hold != null) el = Math.min(D, T.hold);
  if (S.rm) {
    // reduced motion: no travelling, the picture dips through the page colour while the chrome cross-fades
    var k = sm01(el / D);
    canvas.style.opacity = String(Math.abs(k * 2 - 1));
    if (S.dir > 0) { p = k < .5 ? S.a : S.b; tt = k < .5 ? 0 : D; } else { p = k < .5 ? S.from : S.a; tt = k < .5 ? D : 0; }
    op = S.dir > 0 ? k : 1 - k;
  } else {
    tt = S.dir > 0 ? el : D - el; p = S.pose(tt, S.a, S.b);
    if (S.dir < 0) p = mixPose(S.from, p, sm01(el / .45));
    op = S.dir > 0 ? sm01(el / .3) : 1 - sm01((el - (D - .3)) / .3);
  }
  if (S.fade) S.fade(op);
  S.vis(tt);
  applyPose(p);
  if (el >= D) {
    var d = S.done, dir = S.dir; S = null;
    canvas.style.opacity = '';
    if (dir > 0) { T.endTs = performance.now(); canvas.style.transition = 'clip-path .35s ease'; setTimeout(function () { if (canvas && !S) canvas.style.transition = ''; }, 500); }
    if (d) d();
  }
}
// ---------- the home screen is this hallway: camera outside, facing the wall with both doors ----------
var HOME = { fov: 50, eye: 1.55, hx: 0 };
var hLoop = false, hLast = 0, ptr = { x: 0, y: 0, tx: 0, ty: 0 }, projCam = null;
function homeMetrics() {
  var colW = Math.min(cw, 420), f = ch / (2 * Math.tan(HOME.fov * D2R / 2));
  var ppm = Math.min(colW / 3.2, ch * .44 / 2.52);
  var floorY = Math.min(ch * .68, 118 + 2.52 * ppm + 30);
  return { f: f, ppm: ppm, d: f / ppm, floorY: floorY, py: floorY - HOME.eye * ppm };
}
function homePose(dx, dy, dyaw) {
  var m = homeMetrics();
  return { x: HOME.hx + (dx || 0), y: HOME.eye + (dy || 0), z: 2.22 + DZ + m.d, yaw: dyaw || 0, pitch: 0, fov: HOME.fov, Hv: ch, px: cw / 2, py: m.py, r: null };
}
// screen rectangles of the two doors and the floor line, from the undrifted home camera
T.homeRects = function () {
  if (!renderer) return null;
  resize();
  if (!projCam) { projCam = new THREE.PerspectiveCamera(50, 1, .05, 40); projCam.rotation.order = 'YXZ'; }
  var p = homePose(0, 0, 0);
  projCam.position.set(p.x, p.y, p.z); projCam.rotation.set(0, 0, 0);
  projCam.fov = p.fov; projCam.aspect = cw / p.Hv; projCam.setViewOffset(cw, p.Hv, cw / 2 - p.px, p.Hv / 2 - p.py, cw, ch);
  projCam.updateMatrixWorld(true);
  function P(x, y, z) { var v = new THREE.Vector3(x, y, z).project(projCam); return [(v.x + 1) / 2 * cw, (1 - v.y) / 2 * ch]; }
  var a = P(-.52, 2.52, 2.33 + DZ), b = P(.52, 0, 2.33 + DZ);
  return { pantry: { l: a[0], t: a[1], w: b[0] - a[0], h: b[1] - a[1] }, floorY: homeMetrics().floorY };
};
T.homePick = function (cx, cy) {
  if (!renderer || !T.homeOn) return null;
  var r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  camera.updateMatrixWorld(true);
  raycaster.setFromCamera(ndc, camera);
  var hit = raycaster.intersectObjects(homeHits, false);
  return hit.length ? hit[0].object.userData.door : null;
};
function hallSway(ts) {
  if (hallLantern && !reduced()) { hallLantern.rotation.z = Math.sin(ts / 1900) * .03; hallLantern.rotation.x = Math.sin(ts / 2500) * .02; }
}
function homeTick(ts) {
  if (!hLoop) return;
  if (T.mode !== 'home' || !T.homeOn) { hLoop = false; return; }
  requestAnimationFrame(homeTick);
  if (S) return;
  var rm = reduced();
  if (rm ? !dirty : ts - hLast < 30) return;
  hLast = ts;
  if (!rm) {
    ptr.x += (ptr.tx - ptr.x) * .06; ptr.y += (ptr.ty - ptr.y) * .06;
    var t = ts / 1000;
    applyPose(homePose(Math.sin(t * .38) * .05 + ptr.x * .12, Math.sin(t * .31) * .012 - ptr.y * .03, Math.sin(t * .27) * .25 + ptr.x * .5));
    hallSway(ts);
  } else applyPose(homePose(0, 0, 0));
  if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
  if (cw) renderer.render(scene, camera);
  dirty = false; lastRender = ts;
}
T.homeStart = function () {
  if (!renderer) return;
  T.mode = 'home'; T.homeOn = true; T.on = false; T.fOn = false;
  canvas.style.display = 'block'; canvas.style.opacity = ''; canvas.style.transition = ''; canvas.style.clipPath = 'inset(0px)'; clipTo.v = 'inset(0px)';
  if (roomG) roomG.visible = false;
  F.setOpen(0, 0); shotVisuals(0); dirty = true;
  if (!hLoop) { hLoop = true; requestAnimationFrame(homeTick); }
};
window.addEventListener('pointermove', function (e) {
  if (!T.homeOn || e.pointerType === 'touch') return;
  ptr.tx = (e.clientX / (window.innerWidth || 1) - .5) * 2; ptr.ty = (e.clientY / (window.innerHeight || 1) - .5) * 2;
});
window.addEventListener('resize', function () { if (T.homeOn) { dirty = true; if (T.onResize) T.onResize(); } });
window.addEventListener('orientationchange', function () { setTimeout(function () { if (T.homeOn) { dirty = true; if (T.onResize) T.onResize(); } }, 250); });

// ---------- zoom to a shelf: one camera move (position, heading, fov), then limited panning. Other zones in the unit dim ----------
var Z = { on: false, gid: null, fly: null, cu: 0, cv: 0, rx: 0, ry: 0, vu: 0, vv: 0, drag: false, lt: 0, cuT: null, cvT: null, zoom: 1, moved: true, key: '', dimF: 1, dimT: 1, unit: null, twins: [] };
var ZF = 50, ZTAN = Math.tan(ZF * D2R / 2), DIM = .35, ZMAX = 1.7;
function zGeom(zn) {
  var hv = hostView(), asp = cw / (hv.Hv || ch), bb = zn.bb, bbW = bb.u1 - bb.u0 + .1, bbH = bb.y1 - bb.y0;
  var d = Math.max(bbH * .64 / ZTAN, Math.min(bbW, zn.c.fw || (zn.c.floor ? .8 : .56)) / (2 * ZTAN * asp));
  return { d: clamp(d, zn.c.dmin || .72, zn.c.dmax || 1.7), asp: asp, hv: hv, bbW: bbW, bbH: bbH };
}
function zLim(zn, g) {
  var d = g.d / Z.zoom, visW = 2 * d * ZTAN * g.asp, visH = 2 * d * ZTAN, bb = zn.bb, cu0 = (bb.u0 + bb.u1) / 2, cv0 = (bb.y0 + bb.y1) / 2 + (zn.c.vo || 0);
  return { cu0: cu0, cv0: cv0, ru: Math.max(.05, (g.bbW - visW) / 2 + .03), rv: Math.max(.05, (g.bbH - visH * .6) / 2), d: d };
}
function zClamp(zn) {
  var g = zGeom(zn), q = zLim(zn, g);
  Z.cu = clamp(Z.cu, q.cu0 - q.ru, q.cu0 + q.ru); Z.cv = clamp(Z.cv, q.cv0 - q.rv, q.cv0 + q.rv);
  if (Z.cuT != null) { Z.cuT = clamp(Z.cuT, q.cu0 - q.ru, q.cu0 + q.ru); Z.cvT = clamp(Z.cvT, q.cv0 - q.rv, q.cv0 + q.rv); }
  return g;
}
function zPose() {
  var zn = zones[Z.gid], g = zClamp(zn), d = g.d / Z.zoom, un = zn.un, c = zn.c, cuu = Z.cu + zRes(Z.rx), cvv = Z.cv + zRes(Z.ry), pit = c.pit != null ? c.pit : c.floor ? -28 : -7, fz = c.fz != null ? c.fz : c.floor ? CD + .3 : DEPTH - .1;
  var ly = cvv + d * Math.tan(-pit * D2R), lz = c.lz != null ? c.lz - (g.d - d) * .8 : fz + d, s = Math.sin(un.ry), co = Math.cos(un.ry);
  return { x: un.x + cuu * co + lz * s, y: ly, z: un.z - cuu * s + lz * co, yaw: -un.ry / D2R + (c.yaw || 0), pitch: pit, fov: ZF, Hv: g.hv.Hv, px: g.hv.px, py: g.hv.py, r: g.hv.r };
}
// rubber band: the view follows the finger past the edge with growing resistance, then springs back
function zRes(raw) { var L = .09; return raw < 0 ? -L * (1 - Math.exp(raw / L)) : L * (1 - Math.exp(-raw / L)); }
function zInertia() {
  var now = performance.now(), dt = Math.min(.05, (now - (Z.lt || now)) / 1000); Z.lt = now;
  if (!dt || Z.drag || !Z.on) return;
  var zn = zones[Z.gid];
  if (Math.abs(Z.vu) > .003 || Math.abs(Z.vv) > .003) {
    var nu = Z.cu + Z.vu * dt, nv = Z.cv + Z.vv * dt; Z.cu = nu; Z.cv = nv; zClamp(zn);
    var lu = nu - Z.cu, lv = nv - Z.cv;
    if (Math.abs(lu) > 1e-5) { Z.rx += lu * .5; Z.vu *= Math.exp(-dt * 9); }
    if (Math.abs(lv) > 1e-5) { Z.ry += lv * .5; Z.vv *= Math.exp(-dt * 9); }
    var f = Math.exp(-dt * 2.15), zb = .025 * dt; Z.vu *= f; Z.vv *= f; Z.moved = true;
    Z.vu = Math.abs(Z.vu) <= zb ? 0 : Z.vu - (Z.vu > 0 ? zb : -zb); Z.vv = Math.abs(Z.vv) <= zb ? 0 : Z.vv - (Z.vv > 0 ? zb : -zb);
  } else { Z.vu = Z.vv = 0; }
  if (Z.rx || Z.ry) {
    var sp = Math.exp(-dt * 10); Z.rx *= sp; Z.ry *= sp; if (Math.abs(Z.rx) < .0004) Z.rx = 0; if (Math.abs(Z.ry) < .0004) Z.ry = 0; Z.moved = true;
  }
}
function zStep(sy, sp) {
  var hv = hostView(), key = (hv.r ? hv.r.top.toFixed(0) + ',' + hv.r.height.toFixed(0) : '') + cw + ch, p;
  if (key !== Z.key) { Z.key = key; Z.moved = true; }
  if (!Z.fly) zInertia(); else Z.lt = performance.now();
  if (Z.cuT != null) {
    Z.cu += (Z.cuT - Z.cu) * .22; Z.cv += (Z.cvT - Z.cv) * .22; Z.moved = true;
    if (Math.abs(Z.cuT - Z.cu) < .002 && Math.abs(Z.cvT - Z.cv) < .002) { Z.cu = Z.cuT; Z.cv = Z.cvT; Z.cuT = Z.cvT = null; }
  }
  if (Z.fly) {
    var f = Z.fly, k = f.dur ? (performance.now() - f.t0) / f.dur : 1;
    p = mixPose(f.from, f.out ? camPose(sy, sp) : zPose(), eio(k)); p.r = hv.r;
    if (k >= 1) { Z.fly = null; Z.moved = true; if (f.out) { Z.on = false; Z.gid = null; p = camPose(sy, sp); farSyncAll(); } }
  } else if (Z.moved) { p = zPose(); Z.moved = false; } else return;
  applyPose(p); clipTo(p.r);
}
T.stat = function () { var i = renderer ? renderer.info : null; return { objs: objs.length, tex: i && i.memory.textures, geo: i && i.memory.geometries, calls: i && i.render.calls, tris: i && i.render.triangles, prog: i && i.programs && i.programs.length }; };
// debug: pairwise footprint/height intersection of items inside every zone (world space), plus items poking through the board above
T.sizes = function (gid) { var zn = zones[gid]; return zn ? (zn.list || []).map(function (o) { return [o.it.id, o.farT, +o.w.toFixed(3), +o.d.toFixed(3), +o.h.toFixed(3), !!o.tbl, o.g.parent ? 1 : 0].join(' '); }) : []; };
T.dump = function (gid, k) { var zn = zones[gid], out = []; if (!zn) return out; var piv = (zn.piv || [])[k || 0]; if (!piv) return out; piv.traverse(function (o) { if (o.isMesh && o.parent === piv) out.push({ geo: o.geometry.type, mat: o.material.type, vis: o.visible, pos: o.position.toArray().map(function (v) { return +v.toFixed(3); }), sc: o.scale.toArray().map(function (v) { return +v.toFixed(3); }), ro: o.renderOrder, op: o.material.opacity, tr: o.material.transparent, wire: !!(o.material.map) }); }); return out; };
T.pickAll = function (cx, cy) {   // debug: every mesh under a screen point, nearest first
  var r = canvas.getBoundingClientRect(), v = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), rc = new THREE.Raycaster();
  camera.updateMatrixWorld(true); rc.setFromCamera(v, camera);
  return rc.intersectObjects(scene.children, true).slice(0, 8).map(function (h) { var o = h.object, m = o.material || {}; return { d: +h.distance.toFixed(2), type: o.geometry && o.geometry.type, mat: m.type, col: m.color && m.color.getHexString(), map: !!m.map, vis: o.visible, par: o.parent && (o.parent.name || o.parent.type), pos: o.position.toArray().map(function (q) { return +q.toFixed(2); }), sc: o.scale.toArray().map(function (q) { return +q.toFixed(2); }), uid: o.userData && Object.keys(o.userData).join() }; });
};
T.nearBox = function (x0, x1, y0, y1, z0, z1) {   // debug: visible meshes whose world box meets the given box
  scene.updateMatrixWorld(true); var out = [], bx = new THREE.Box3(), q = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1));
  scene.traverseVisible(function (o) { if (!o.isMesh || !o.geometry) return; o.geometry.computeBoundingBox(); if (!o.geometry.boundingBox) return; bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (!bx.intersectsBox(q)) return; var m = o.material || {}; var sz = bx.getSize(new THREE.Vector3()); out.push({ g: o.geometry.type, mat: m.type, col: m.color && m.color.getHexString(), bl: m.blending, tr: m.transparent, op: m.opacity, ro: o.renderOrder, sz: [sz.x, sz.y, sz.z].map(function (v) { return +v.toFixed(2); }), c: bx.getCenter(new THREE.Vector3()).toArray().map(function (v) { return +v.toFixed(2); }), uid: Object.keys(o.userData || {}).join() }); });
  return out;
};
T.scn = function () { return scene; };
T.overlap = function (tol) {
  tol = tol == null ? .006 : tol; scene.updateMatrixWorld(true); var out = [], V = new THREE.Vector3();
  Object.keys(zones).forEach(function (gid) {
    var zn = zones[gid], L = (zn.list || []).filter(function (o) { return o.g && o.w; }), tbl = zn.c && zn.c.kind === 'table', A = [];
    L.forEach(function (o) { o.g.getWorldPosition(V); var qy = new THREE.Euler().setFromQuaternion(o.g.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y, sw90 = Math.abs(Math.sin(qy)) > .7; A.push({ id: o.it.id, x: V.x, y: V.y, z: V.z, hw: (sw90 ? o.d : o.w) / 2, hd: (sw90 ? o.w : o.d) / 2, h: o.h }); });
    for (var i = 0; i < A.length; i++) for (var j = i + 1; j < A.length; j++) {
      var a = A[i], b = A[j], oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y); if (oy <= .01) continue;
      var pen;
      if (tbl) pen = (Math.max(a.hw, a.hd) + Math.max(b.hw, b.hd)) - Math.hypot(a.x - b.x, a.z - b.z);
      else pen = Math.min((a.hw + b.hw) - Math.abs(a.x - b.x), (a.hd + b.hd) - Math.abs(a.z - b.z));
      if (pen > tol) out.push({ zone: gid, a: a.id, b: b.id, pen: +pen.toFixed(3), pa: [a.x, a.y, a.z, a.hw, a.hd, a.h].map(function (v) { return +v.toFixed(2); }), pb: [b.x, b.y, b.z, b.hw, b.hd, b.h].map(function (v) { return +v.toFixed(2); }) });
    }
  });
  return out;
};
T.drawn = function () {   // debug: visible meshes in the frustum, grouped by what owns them
  camera.updateMatrixWorld(true); scene.updateMatrixWorld(true); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  var res = {}, zg = {}; Object.keys(zones).forEach(function (g) { zg[zones[g].g.uuid] = g; });
  scene.traverseVisible(function (o) {
    if (!o.isMesh || !o.material || o.material.visible === false || (!o.isInstancedMesh && o.frustumCulled && !_fr.intersectsObject(o))) return;
    var p = o, k = null; while (p) { if (zg[p.uuid]) { k = 'zone:' + zg[p.uuid]; break; } p = p.parent; }
    if (!k) { p = o.parent; k = 'root:' + (p && p.name || (p && p.type) || '?') + ':' + (o.material.type || ''); }
    res[k] = (res[k] || 0) + 1; var gg = o.geometry, tc = gg.index ? gg.index.count / 3 : gg.attributes.position.count / 3; res['tri ' + k] = (res['tri ' + k] || 0) + Math.round(o.isInstancedMesh ? tc * o.count : tc);
  });
  return res;
};
