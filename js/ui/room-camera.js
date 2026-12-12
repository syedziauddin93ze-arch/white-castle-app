/* CSS-room camera, drag to look, zones map (fallback navigation).
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---- camera: the eye sits inside the box (z = ez, door side is +z); yaw 0 faces the back wall ----
var EZ = 230, PP = 400, PITCH_MAX = 40, EY = 60, HALF_H = 500;
var cam = { yaw: 0, pitch: 0, ez: EZ, P: PP, zoom: 1, zoomT: 1 };
window.__cam = cam;
var headTw = null, dollyTw = null, vYaw = 0, vPitch = 0;
var camLoop = false, camLast = 0, interacted = false, dragSt = null, lastChip = '', swallow = false;
function wrapYaw(y) { y = y % 360; if (y > 180) y -= 360; if (y < -180) y += 360; return y; }
function clampP(p) { return Math.max(-PITCH_MAX, Math.min(PITCH_MAX, p)); }
function ease(k) { return 1 - Math.pow(1 - k, 3); }
function easeIO(k) { return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; }
function applyCam(sy, sp) {
  if (T.on) { T.setCam(sy, sp); if (!camLoop) T.frame(performance.now()); return; }
  var r = $('#room3d'), c = $('#walls');
  if (!r || !c) return;
  r.style.perspective = cam.P.toFixed(1) + 'px';
  // turning toward the door steps the eye back into the room so the doorway fits in view
  var ay = Math.abs(wrapYaw(cam.yaw)), back = Math.max(0, Math.min(1, (ay - 95) / 70)), ez = cam.ez - back * back * (3 - 2 * back) * 330;
  c.style.transform = 'translateZ(' + cam.P.toFixed(1) + 'px) rotateX(' + (cam.pitch + (sp || 0)).toFixed(2) + 'deg) rotateY(' + (cam.yaw + (sy || 0)).toFixed(2) + 'deg) translate3d(0,' + (-EY) + 'px,' + (-ez).toFixed(1) + 'px)';
}
function chipFor() {
  var y = Math.abs(wrapYaw(cam.yaw));
  if (cam.pitch < -24) return 'floor';
  if (y <= 34) return 'back';
  if (y > 125) return 'door';
  return wrapYaw(cam.yaw) < 0 ? 'left' : 'right';
}
function syncWalls() {
  var cur = chipFor();
  if (cur === lastChip) return;
  lastChip = cur;
  document.querySelectorAll('[data-wall-chip]').forEach(function (c) {
    c.setAttribute('aria-pressed', c.getAttribute('data-wall-chip') === cur ? 'true' : 'false');
  });
}
function camTick(ts) {
  if (!camLoop) return;
  var dt = Math.min(0.05, (ts - camLast) / 1000 || 0.016);
  camLast = ts;
  if (dollyTw) {
    var k = Math.min(1, (ts - dollyTw.t0) / dollyTw.d), e = dollyTw.io ? easeIO(k) : ease(k);
    cam.ez = dollyTw.e0 + (dollyTw.e1 - dollyTw.e0) * e;
    cam.P = dollyTw.p0 + (dollyTw.p1 - dollyTw.p0) * e;
    if (k >= 1) dollyTw = null;
  }
  if (headTw) {
    var kh = Math.min(1, (ts - headTw.t0) / headTw.d), eh = easeIO(kh);
    cam.yaw = headTw.y0 + headTw.dy * eh;
    cam.pitch = headTw.p0 + headTw.dp * eh;
    if (kh >= 1) { headTw = null; cam.yaw = wrapYaw(cam.yaw); }
  } else if (!dragSt || !dragSt.moved) {
    if (Math.abs(vYaw) > 0.05 || Math.abs(vPitch) > 0.05) {
      cam.yaw = wrapYaw(cam.yaw + vYaw * dt);
      var np = cam.pitch + vPitch * dt;
      if (Math.abs(np) > PITCH_MAX) { vPitch *= Math.exp(-dt * 14); np = Math.max(-PITCH_MAX - 7, Math.min(PITCH_MAX + 7, np)); }
      cam.pitch = np;
      var f = Math.exp(-dt * 2.2), cb = 4 * dt;
      vYaw *= f; vPitch *= f;
      vYaw = Math.abs(vYaw) <= cb ? 0 : vYaw - (vYaw > 0 ? cb : -cb); vPitch = Math.abs(vPitch) <= cb ? 0 : vPitch - (vPitch > 0 ? cb : -cb);
    }
    if (Math.abs(cam.pitch) > PITCH_MAX) { cam.pitch += (clampP(cam.pitch) - cam.pitch) * (1 - Math.exp(-dt * 11)); if (Math.abs(Math.abs(cam.pitch) - PITCH_MAX) < .02) cam.pitch = clampP(cam.pitch); }
  }
  var sy = 0, sp = 0;
  if (Math.abs(cam.zoomT - cam.zoom) > .002) cam.zoom += (cam.zoomT - cam.zoom) * (1 - Math.exp(-dt * 6)); else cam.zoom = cam.zoomT;
  if (!interacted && !reduced()) { var swk = T.on ? Math.max(0, Math.min(1, (ts - (T.endTs || 0)) / 1200)) : 1; sy = Math.sin(ts / 2300) * 1.3 * swk; sp = Math.sin(ts / 3100) * 0.6 * swk; }
  applyCam(sy, sp);
  syncWalls();
  if (T.on) T.frame(ts);
  requestAnimationFrame(camTick);
}
function startCam() {
  if (camLoop) return;
  camLoop = true;
  camLast = performance.now();
  requestAnimationFrame(camTick);
}
function stopCam() { camLoop = false; }
function resetCam() {
  cam.yaw = 0; cam.pitch = T.on ? -4 : 9; cam.ez = EZ; cam.P = PP; cam.zoom = cam.zoomT = 1;
  headTw = null; dollyTw = null; vYaw = vPitch = 0; interacted = false; lastChip = '';
  var h = $('#hint3d'); if (h) h.classList.remove('gone');
  clearTimeout(resetCam.t);
  resetCam.t = setTimeout(hideHint, 5200);
  applyCam(0, 0); syncWalls();
}
function hideHint() { var h = $('#hint3d'); if (h) h.classList.add('gone'); }
function dolly(e1, p1, ms, io) {
  if (reduced()) { cam.ez = e1; cam.P = p1; dollyTw = null; applyCam(0, 0); return; }
  dollyTw = { e0: cam.ez, e1: e1, p0: cam.P, p1: p1, t0: performance.now(), d: ms, io: !!io };
}
function lookAt(yaw, pitch, ms) {
  if (T.on && T.zoomed()) leaveZoom(true);
  interacted = true; hideHint();
  vYaw = vPitch = 0;
  var dy = wrapYaw(yaw - cam.yaw), p1 = clampP(pitch);
  if (reduced() || !ms) { cam.yaw = wrapYaw(yaw); cam.pitch = p1; headTw = null; applyCam(0, 0); syncWalls(); return; }
  headTw = { y0: cam.yaw, dy: dy, p0: cam.pitch, dp: p1 - cam.pitch, t0: performance.now(), d: ms };
  startCam();
}
function deg(r) { return r * 180 / Math.PI; }
function headingTo(x, y, z) {
  var dx = x, dy = y - EY, dz = z - EZ;
  return { yaw: deg(Math.atan2(dx, -dz)), pitch: deg(Math.atan2(-dy, Math.hypot(dx, dz))) };
}
function wallHead(name) {
  if (T.on) {
    cam.zoomT = 1;
    if (name === 'back') return { yaw: 0, pitch: -4 };
    if (name === 'left') return { yaw: -90, pitch: -4 };
    if (name === 'right') return { yaw: 90, pitch: -4 };
    if (name === 'door') return { yaw: 180, pitch: 0 };
    if (name === 'floor') return { yaw: cam.yaw, pitch: -PITCH_MAX };
    return null;
  }
  if (name === 'back') return { yaw: 0, pitch: 5 };
  if (name === 'left') return headingTo(-450, EY, 0);
  if (name === 'right') return headingTo(450, EY, 0);
  if (name === 'door') return { yaw: 180, pitch: 0 };
  if (name === 'floor') return { yaw: cam.yaw, pitch: -PITCH_MAX };
  return null;
}
function goWall(name, smooth) {
  var h = wallHead(name);
  if (!h) return;
  lookAt(h.yaw, h.pitch, smooth ? 600 : 0);
}
// heading to the middle of a shelf or zone, found from its position on its wall plane
function zoneHead(el) {
  var wall = el.closest('.pwall');
  if (!wall) return null;
  var x = el.offsetWidth / 2, y = el.offsetHeight / 2, n = el;
  while (n && n !== wall) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  var u = x - 450, v = y - HALF_H;
  if (wall.classList.contains('pwall-back')) return headingTo(u, v, -450);
  if (wall.classList.contains('pwall-left')) return headingTo(-450, v, -u);
  if (wall.classList.contains('pwall-right')) return headingTo(450, v, u);
  return null;
}
function goZone(id) {
  if (T.on) {
    var th = T.zoneHead(id);
    if (th) { cam.zoomT = /spices/.test(id) ? 2 : 1.6; lookAt(th.yaw, th.pitch, 700); }
    return;
  }
  var el = document.getElementById(id);
  var h = el && zoneHead(el);
  if (h) lookAt(h.yaw, h.pitch * 0.85, 600);
}
function turn(dyaw, dpitch) {
  if (T.on && T.zoomed()) { T.zoomNudge(dyaw / 22 * .2, dpitch / 14 * .12); return; }
  lookAt(cam.yaw + dyaw, cam.pitch + dpitch, 280);
}

// drag to look: 6px threshold separates a tap (container opens its sheet) from a drag
(function () {
  var R = $('#room3d'), K = 0.17;
  function softP(rp) { var L = 12, ex = Math.abs(rp) - PITCH_MAX; return ex <= 0 ? rp : (rp < 0 ? -1 : 1) * (PITCH_MAX + L * (1 - Math.exp(-ex / L))); }
  function evT(e) { var t = e.timeStamp, p = performance.now(); return (t > 0 && Math.abs(p - t) < 4000) ? t : p; }   // when the finger really moved (not when a busy frame got round to handling it)
  function velOf(smp, now) {   // px/s from the last ~120ms of finger travel (weighted least squares, newest samples count most); a pause before lifting bleeds the speed off
    var n = smp.length; if (n < 2) return { x: 0, y: 0 };
    var last = smp[n - 1], rest = now - last.t; if (rest > 170) return { x: 0, y: 0 };
    var i = n - 1; while (i > 0 && last.t - smp[i - 1].t < 120) i--;
    if (n - i < 2) i = Math.max(0, n - 2);
    if (last.t - smp[i].t < 10) return { x: 0, y: 0 };
    var sw = 0, st = 0, sx = 0, sy = 0, stt = 0, stx = 0, sty = 0;
    for (var j = i; j < n; j++) { var q = smp[j], t = (q.t - last.t) / 1000, w = 1 + j - i; sw += w; st += w * t; sx += w * q.x; sy += w * q.y; stt += w * t * t; stx += w * t * q.x; sty += w * t * q.y; }
    var den = sw * stt - st * st; if (den < 1e-12) return { x: 0, y: 0 };
    var vx = (sw * stx - st * sx) / den, vy = (sw * sty - st * sy) / den, sp = Math.hypot(vx, vy);
    if (sp < 45) return { x: 0, y: 0 };   // only a really slow drag stops dead where you let go
    var k = (rest <= 60 ? 1 : Math.max(0, 1 - (rest - 60) / 110)) * Math.min(1, 6000 / sp);
    return { x: vx * k, y: vy * k };
  }
  R.addEventListener('pointerdown', function (e) {
    if (e.button > 0 || e.target.closest('.pad3d,.zui')) return;
    dragSt = { id: e.pointerId, x0: e.clientX, y0: e.clientY, lx: e.clientX, ly: e.clientY, lt: performance.now(), moved: false, rp: cam.pitch, smp: [{ t: evT(e), x: e.clientX, y: e.clientY }], tbl: (T.on && T.tableAt) ? T.tableAt(e.clientX, e.clientY) : null };
    headTw = null; vYaw = vPitch = 0;
    if (T.on && T.zoomed()) { T.zoomSettle && T.zoomSettle(); }
  });
  window.addEventListener('pointermove', function (e) {
    var d = dragSt;
    if (!d || e.pointerId !== d.id) return;
    if (!d.moved) {
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 6) return;
      d.moved = true; d.lx = e.clientX; d.ly = e.clientY; interacted = true; hideHint();
      R.classList.add('grabbing'); startCam();
    }
    var now = performance.now();
    var ce = e.getCoalescedEvents ? e.getCoalescedEvents() : null, sl = (ce && ce.length > 1) ? ce : [e];
    for (var si = 0; si < sl.length; si++) { var ts0 = evT(sl[si]), pl = d.smp[d.smp.length - 1]; if (pl && ts0 < pl.t) ts0 = pl.t; d.smp.push({ t: ts0, x: sl[si].clientX, y: sl[si].clientY }); }
    while (d.smp.length > 28) d.smp.shift();
    if (d.tbl) { T.tableSpin(d.tbl, e.clientX - d.lx, now); d.lx = e.clientX; d.ly = e.clientY; d.lt = now; return; }
    if (T.on && T.zoomed()) { T.zoomPan(e.clientX - d.lx, e.clientY - d.ly); d.lx = e.clientX; d.ly = e.clientY; d.lt = now; return; }
    var kz = T.on ? T.degPerPx() : K, dyaw = -(e.clientX - d.lx) * kz, dp = (e.clientY - d.ly) * kz;
    cam.yaw = wrapYaw(cam.yaw + dyaw);
    d.rp += dp; cam.pitch = softP(d.rp);
    d.lx = e.clientX; d.ly = e.clientY; d.lt = now;
    if (!camLoop) { applyCam(0, 0); syncWalls(); }
  });
  function up(e) {
    var d = dragSt;
    if (!d || e.pointerId !== d.id) return;
    dragSt = null;
    R.classList.remove('grabbing');
    if (d.tbl) T.tableRelease(d.tbl, performance.now());
    if (d.moved) {
      swallow = true;
      setTimeout(function () { swallow = false; }, 120);
      var now = evT(e), v = velOf(d.smp, now);
      if (!d.tbl && T.on && T.zoomed()) {
        var res = T.zoomRelease(v.x, v.y);
        if (res && res.page) { if (zoomed && T.pageGo(zoomed, res.page)) syncShelfUI(); }
        else if (res && res.shelf) { var nb = T.zoneNeighbor(zoomed, res.shelf, function (g) { return !!SHELF[g]; }); if (nb) shelfGo(nb); }
        return;
      }
      if (d.tbl) return;
      var kz = T.on ? T.degPerPx() : K;
      // the look keeps turning after the finger lifts and eases to a stop (gesture momentum, like native scrolling)
      vYaw = Math.max(-640, Math.min(640, -v.x * kz)); vPitch = Math.max(-300, Math.min(300, v.y * kz));
      d.rp = cam.pitch;
    }
  }
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  // a drag must never also open a container
  R.addEventListener('click', function (e) { if (swallow) { e.stopPropagation(); e.preventDefault(); } }, true);
  document.querySelectorAll('[data-turn]').forEach(function (b) {
    b.addEventListener('click', function () {
      var p = b.getAttribute('data-turn').split(',');
      turn(+p[0], +p[1]);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (view !== 'pantry' || ST !== 'open') return;
    if ($('#sheetWrap').classList.contains('open') || $('#cookWrap').classList.contains('open') || $('#addWrap').classList.contains('open')) return;
    if (e.target && /^(input|textarea|select)$/i.test(e.target.tagName)) return;
    var m = { ArrowLeft: [-22, 0], ArrowRight: [22, 0], ArrowUp: [0, 14], ArrowDown: [0, -14] }[e.key];
    if (!m) return;
    e.preventDefault();
    turn(m[0], m[1]);
  });
})();
