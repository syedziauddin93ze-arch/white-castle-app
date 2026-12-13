/* Apartment: the hallway outside the pantry door as a real eye-level 3D room, in the SAME scene and renderer as the pantry.
   Mode T.mode === 'apt': drag to look around (with momentum), tap an object to fly the camera to it and open its dua / sunnah sheet.
   Props (apt-layout.js) and area looks (apt-areas.js) are built on enter and disposed on exit. See ARCHITECTURE.md. */
'use strict';
window.APT = window.APT || {};
(function () {
  var A = window.APT, P = THREE;
  var on = false, aptG = null, areaG = null, groups = {}, ui = null, raf = 0, need = false, zoomed = null, ray = null, ndc = null, leaving = false;
  A.hubKick = function () { need = true; kick(); };
  var inRoom = null, roomG = null, rgroups = {}, fade = null, rlive = null, hlive = null, entering = false;
  var cam = { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0 }, tw = null, back = null, lastT = 0;
  var drag = null, vel = { y: 0, p: 0 }, START = { x: 0, y: 1.6, z: 9.0, yaw: 0, pitch: -0.03 };
  var KY = 0.0042, PMAX = 0.62;

  function css() {
    if (document.getElementById('aptCss')) return;
    var st = document.createElement('style'); st.id = 'aptCss';
    st.textContent = 'body.apt-on .app{pointer-events:none}body.apt-on #home,body.apt-on .tabs,body.apt-on #ph,body.apt-on .apt-enter{display:none!important}' +
      '.apt-ui{position:fixed;inset:0;z-index:40;pointer-events:none}.apt-ui[hidden]{display:none}' +
      '.apt-ui button{pointer-events:auto}' +
      '.apt-back{position:absolute;top:calc(10px + env(safe-area-inset-top));left:12px;padding:10px 16px;border-radius:20px;border:1px solid #b88a2e;background:rgba(255,250,240,.92);color:#3a2614;font:600 15px system-ui}' +
      '.apt-hint{position:absolute;left:0;right:0;bottom:calc(18px + env(safe-area-inset-bottom));text-align:center;color:#fff3dc;font:600 14px system-ui;text-shadow:0 1px 4px rgba(0,0,0,.7);transition:opacity .5s}' +
      '.apt-enter{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;z-index:30;padding:10px 16px;border-radius:20px;border:1px solid #8a5a1e;background:linear-gradient(#f6d584,#d9a441);color:#3a2614;font:700 15px system-ui;box-shadow:0 2px 6px rgba(0,0,0,.35)}' +
      '.apt-enter-card{position:static;display:block;width:100%;margin:0 0 12px;padding:14px 16px;font-size:17px;text-align:center}';
    document.head.appendChild(st);
  }
  function buildUi() {
    ui = document.createElement('div'); ui.className = 'apt-ui'; ui.hidden = true;
    ui.innerHTML = '<button type="button" class="apt-back" aria-label="Back">Back</button><div class="apt-hint">Drag to look around. Tap an object.</div>';
    document.body.appendChild(ui);
    ui.querySelector('.apt-back').onclick = function () { if (zoomed) unzoom(); else if (inRoom) leaveRoom(); else location.hash = '#'; };
    fade = document.createElement('div'); fade.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;transition:opacity .22s;pointer-events:none'; ui.insertBefore(fade, ui.firstChild);
  }

  // ---- camera ----
  function apply() {
    resize();
    camera.clearViewOffset(); camera.rotation.order = 'YXZ';
    camera.fov = (cw / ch) < 1 ? 76 : 55; camera.aspect = cw / ch; camera.updateProjectionMatrix();
    camera.position.set(cam.x, cam.y, cam.z); camera.rotation.set(cam.pitch, cam.yaw, 0);
  }
  function lookTo(from, q) { var v = { x: q.x - from.x, y: q.y - from.y, z: q.z - from.z }; return { yaw: Math.atan2(-v.x, -v.z), pitch: Math.atan2(v.y, Math.hypot(v.x, v.z)) }; }
  function angDiff(a, b) { var d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; }
  function fly(to, ms, done) {
    var a = { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }, t0 = performance.now(), dy = angDiff(a.yaw, to.yaw);
    var dur = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : ms; vel.y = vel.p = 0;
    tw = function (n) {
      var k = Math.min(1, (n - t0) / dur), e = k * k * (3 - 2 * k);
      cam.x = a.x + (to.x - a.x) * e; cam.y = a.y + (to.y - a.y) * e; cam.z = a.z + (to.z - a.z) * e;
      cam.yaw = a.yaw + dy * e; cam.pitch = a.pitch + (to.pitch - a.pitch) * e; need = true;
      if (k >= 1) { tw = null; if (done) done(); }
    };
    kick();
  }
  function kick() { need = true; if (!raf) raf = requestAnimationFrame(loop); }
  function loop(n) {
    raf = 0; if (!on || T.mode !== 'apt') return;
    var dt = Math.min(0.05, (n - (lastT || n)) / 1000); lastT = n;
    if (tw) tw(n);
    if (!drag && (Math.abs(vel.y) > 0.01 || Math.abs(vel.p) > 0.01)) {
      cam.yaw += vel.y * dt; cam.pitch = Math.max(-PMAX, Math.min(PMAX, cam.pitch + vel.p * dt));
      var f = Math.exp(-dt * 3.4); vel.y *= f; vel.p *= f; need = true;
    }
    var lv = inRoom ? rlive : hlive;
    if (lv && !tw) { if (lv.tick(dt, n / 1000)) need = true; else if (!need) { raf = requestAnimationFrame(loop); return; } }
    if (need) { need = false; apply(); renderer.render(scene, camera); }
    if (lv || tw || drag || Math.abs(vel.y) > 0.01 || Math.abs(vel.p) > 0.01) raf = requestAnimationFrame(loop); else lastT = 0;
  }

  // ---- input (on the shared canvas) ----
  function pdown(e) {
    if (!on || tw || leaving) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now(), lt: performance.now(), moved: 0 }; vel.y = vel.p = 0;
    try { canvas.setPointerCapture(e.pointerId); } catch (x) { }
    kick();
  }
  function pmove(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y, now = performance.now(), dts = Math.max(0.008, (now - drag.lt) / 1000);
    drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY; drag.lt = now;
    cam.yaw += dx * KY; cam.pitch = Math.max(-PMAX, Math.min(PMAX, cam.pitch + dy * KY));
    var iy = dx * KY / dts, ip = dy * KY / dts; vel.y = vel.y * 0.5 + iy * 0.5; vel.p = vel.p * 0.5 + ip * 0.5; need = true;
    var h = ui && ui.querySelector('.apt-hint'); if (h) h.style.opacity = 0;
  }
  function pup(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag; drag = null;
    if (performance.now() - d.lt > 90) { vel.y = vel.p = 0; }   // a paused finger does not throw the view
    if (d.moved < 10 && performance.now() - d.t < 400) { vel.y = vel.p = 0; pick(e.clientX, e.clientY); }
    kick();
  }

  // ---- picking and zoom ----
  function groupOf(o) { while (o) { if (o.userData && o.userData.aptObj) return o; o = o.parent; } return null; }
  function pick(cx, cy) {
    if (zoomed) return;
    var r = canvas.getBoundingClientRect(); ndc = ndc || new P.Vector2(); ray = ray || new P.Raycaster();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld(true); ray.setFromCamera(ndc, camera);
    var list = inRoom ? [roomG] : [aptG, areaG]; if (!inRoom && typeof doorHinge !== 'undefined' && doorHinge) { doorHinge.userData.aptObj = 'pantry'; list.push(doorHinge); }
    var hits = ray.intersectObjects(list.filter(Boolean), true), g = null;
    for (var i = 0; i < hits.length && !g; i++) g = groupOf(hits[i].object);
    if (g) zoomTo(g.userData.aptObj, g);
  }
  function zoomTo(id, g) {
    if (id === 'pantry') { exit(function () { requestAnimationFrame(function () { layoutHome(); openRoom('pantry'); }); }); return; }
    if (!inRoom && A.rooms && A.rooms[id]) { enterRoom(id); return; }
    var def = (inRoom ? A.rooms[inRoom].objs : (A.objs || {}))[id]; if (!def) return;
    var bb = new P.Box3().setFromObject(g); if (bb.isEmpty()) return;
    var c = bb.getCenter(new P.Vector3()), d = (def.d || 2.4) * 1.25, ty = Math.min(c.y, 2.0);
    var dx = cam.x - c.x, dz = cam.z - c.z, L = Math.hypot(dx, dz) || 1; if (def.appr) { dx = def.appr[0]; dz = def.appr[1]; L = Math.hypot(dx, dz); }
    var bd = inRoom ? A.rooms[inRoom].bounds : { x0: -6, x1: 6, z0: 2.9, z1: 11.4 };
    var p = { x: Math.max(bd.x0 + 0.3, Math.min(bd.x1 - 0.3, c.x + dx / L * d)), y: Math.min(1.7, Math.max(1.2, ty + 0.2)), z: Math.max(DZ + bd.z0 + (inRoom ? 0.3 : 0), Math.min(DZ + bd.z1 - (inRoom ? 0.3 : 0), c.z + dz / L * d)) };
    var q = { x: c.x, y: ty, z: c.z }, a = lookTo(p, q); a.pitch -= ((innerHeight > innerWidth) ? 0.38 : 0.15);
    back = { x: cam.x, y: cam.y, z: cam.z, yaw: cam.yaw, pitch: cam.pitch }; zoomed = id;
    p.yaw = a.yaw; p.pitch = a.pitch; fly(p, 900);
    var z = (!def.custom && def.file) ? { id: id, name: def.name, blurb: def.blurb, file: def.file, filter: def.filter, objs: def.objs, color: '#b88a2e' } : def.zone ? (A.zones || []).filter(function (k) { return k.id === def.zone; })[0] : null;
    if (!z && def.custom) z = { id: id, name: def.custom.name, blurb: def.custom.blurb, file: def.custom.file, filter: def.custom.filter, objs: def.custom.objs, color: '#b88a2e' };
    if (z) A.sheet.open(z);
    var h = ui.querySelector('.apt-hint'); if (h) h.style.opacity = 0;
  }
  function unzoom() { A.sheet.close(); var b = back; zoomed = null; back = null; if (b) fly(b, 800); }


  // ---- rooms behind the doors ----
  function wait(ms, f) { setTimeout(f, ms); }
  function fadeTo(o, f) { fade.style.opacity = o; wait(240, f); }
  function disposeRoom() {
    if (rlive) { try { rlive.dispose(); } catch (e) { } rlive = null; }
    if (!roomG) return; if (roomG.parent) roomG.parent.remove(roomG);
    roomG.traverse(function (o) { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(function (m) { if (m.userData && m.userData.shared) return; ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'metalnessMap', 'aoMap'].forEach(function (k) { if (m[k]) m[k].dispose(); }); m.dispose(); }); });
    roomG = null; rgroups = {};
  }
  function enterRoom(id) {
    var R = A.rooms[id]; if (!R || tw || inRoom || entering) return; entering = true;
    A.sheet.close(); zoomed = null; back = null;
    var st = { x: R.stand.x, y: 1.6, z: R.stand.z + DZ }, door = { x: R.bounds.x0 < 0 ? R.bounds.x1 : R.bounds.x0, y: 1.5, z: R.stand.z + DZ };
    var a = lookTo(st, door); st.yaw = a.yaw; st.pitch = -0.02;
    fly(st, 800, function () {
      fadeTo(1, function () {
        roomG = new P.Group(); hallG.add(roomG); rgroups = {};
        entering = false; inRoom = id; if (aptG) aptG.visible = false;
        if (R.build) rlive = R.build({ P: P, roomG: roomG, rgroups: rgroups, ui: ui, camera: camera, kick: function () { need = true; kick(); }, group: function (gid, parent) { if (!rgroups[gid]) { var g = new P.Group(); g.userData.aptObj = gid; rgroups[gid] = g; (parent || roomG).add(g); } return rgroups[gid]; } });
        else roomG.add(A.buildRoomShell(P, R, 3.0));
        (R.props || []).forEach(function (it) {
          var gid = it.obj || 'decor';
          if (!rgroups[gid]) { var g = new P.Group(); if (gid !== 'decor') g.userData.aptObj = gid; rgroups[gid] = g; roomG.add(g); }
          var g2 = rgroups[gid]; var pr = proc(it); if (pr) { pr.position.set(it.x, it.y || 0, it.z); pr.rotation.y = it.ry || 0; g2.add(pr); return; }
          A.glb(it.f).then(function (gl) { if (roomG && g2.parent) { g2.add(place(gl, it)); need = true; kick(); } }).catch(function (e) { console.warn('apt glb fail ' + it.f + ' ' + (e && (e.message || e))); });
        });
        cam.x = R.inside.x; cam.y = 1.6; cam.z = R.inside.z + DZ; cam.yaw = R.yawIn; cam.pitch = -0.05; vel.y = vel.p = 0; need = true; kick();
        var h = ui.querySelector('.apt-hint'); if (h) { h.textContent = R.name + '. Tap an object.'; h.style.opacity = 1; }
        wait(60, function () { fade.style.opacity = 0; });
      });
    });
  }
  function leaveRoom() {
    var R = A.rooms[inRoom]; if (!R || tw) return;
    A.sheet.close(); zoomed = null; back = null;
    fadeTo(1, function () {
      var sx = R.stand.x, face = R.bounds.x0 < 0 ? -Math.PI / 2 : Math.PI / 2;
      cam.x = sx; cam.y = 1.6; cam.z = R.stand.z + DZ; cam.yaw = face; cam.pitch = -0.02; vel.y = vel.p = 0;
      disposeRoom(); inRoom = null; if (aptG) aptG.visible = true; need = true; kick();
      var h = ui.querySelector('.apt-hint'); if (h) { h.textContent = 'Drag to look around. Tap an object.'; h.style.opacity = 1; }
      wait(60, function () { fade.style.opacity = 0; });
    });
  }

  // ---- building the room ----
  function doorProp(it) {
    var g = new P.Group(), w = it.w || 1, h = it.h || 2.2, wm = M.wood, lm = M.woodLite || M.wood;
    g.add(box(w + 0.16, 0.1, 0.1, wm, 0, h + 0.05, 0)); g.add(box(0.08, h, 0.1, wm, -w / 2 - 0.04, h / 2, 0)); g.add(box(0.08, h, 0.1, wm, w / 2 + 0.04, h / 2, 0));
    g.add(box(w, h, 0.05, lm, 0, h / 2, 0.01));
    if (M.brass) { var k = new P.Mesh(G.sph, M.brass); k.scale.setScalar(0.045); k.position.set(w / 2 - 0.12, 1.05, 0.06); g.add(k); }
    var c = cv(256, 64), x = c.getContext('2d'); x.fillStyle = '#c9a13a'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#3a2614'; x.font = 'bold 34px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(it.label || '', 128, 34);
    var t = new P.CanvasTexture(c); t.encoding = P.sRGBEncoding;
    var sign = new P.Mesh(new P.PlaneGeometry(0.5, 0.125), new P.MeshBasicMaterial({ map: t })); sign.position.set(0, h + 0.28, 0.06); g.add(sign);
    return g;
  }
  function basinProp(it) {
    var g = new P.Group(), ce = new P.MeshStandardMaterial({ color: 0xf3f1ec, roughness: 0.22, metalness: 0.0 });
    var br = M.brass || new P.MeshStandardMaterial({ color: 0xb58a2e, roughness: 0.35, metalness: 0.6 });
    function lathe(pts, m, seg) { var v = pts.map(function (a) { return new P.Vector2(a[0], a[1]); }); return new P.Mesh(new P.LatheGeometry(v, seg || 56), m); }
    var ped = lathe([[0.001, 0], [0.13, 0], [0.14, 0.02], [0.10, 0.12], [0.075, 0.35], [0.07, 0.6], [0.09, 0.74], [0.001, 0.76]], ce); g.add(ped);
    var bowl = lathe([[0.001, 0.74], [0.16, 0.76], [0.27, 0.84], [0.32, 0.93], [0.325, 0.96], [0.31, 0.965], [0.295, 0.95], [0.25, 0.88], [0.12, 0.83], [0.001, 0.82]], ce, 64); bowl.material.side = P.DoubleSide; g.add(bowl);
    var rim = new P.Mesh(new P.TorusGeometry(0.318, 0.012, 14, 64), ce); rim.rotation.x = Math.PI / 2; rim.position.y = 0.962; g.add(rim);
    var col = new P.Mesh(new P.CylinderGeometry(0.018, 0.022, 0.26, 20), br); col.position.set(0, 1.08, -0.2); g.add(col);
    var arm = new P.Mesh(new P.CylinderGeometry(0.014, 0.014, 0.2, 20), br); arm.rotation.x = Math.PI / 2; arm.position.set(0, 1.2, -0.1); g.add(arm);
    var tip = new P.Mesh(new P.CylinderGeometry(0.014, 0.011, 0.05, 20), br); tip.position.set(0, 1.17, 0.0); g.add(tip);
    [-0.07, 0.07].forEach(function (x) { var k = new P.Mesh(new P.CylinderGeometry(0.02, 0.02, 0.05, 20), br); k.position.set(x, 1.0, -0.22); g.add(k); var h = new P.Mesh(new P.SphereGeometry(0.026, 20, 14), br); h.position.set(x, 1.04, -0.22); g.add(h); });
    g.scale.setScalar(it.s || 1); return g;
  }
  function proc(it) {
    if (it.kind === 'door') return doorProp(it);
    if (it.kind === 'basin') return basinProp(it);
    if (A.kitProcs && A.kitProcs[it.kind]) return A.kitProcs[it.kind](it, P);
    if (A.procs && A.procs[it.kind]) { var q = A.procs[it.kind](it, P, M); if (it.s && it.kind !== 'jug' && it.kind !== 'dates' && it.kind !== 'rehal') q.scale.setScalar(it.s); return q; }
    return null;
  }
  function place(gltf, it) {
    var o = gltf.scene.clone(true), box3 = new P.Box3().setFromObject(o), sz = box3.getSize(new P.Vector3()), mx = Math.max(sz.x, sz.y, sz.z) || 1, k = (it.s || 1) / mx;
    o.traverse(function (n) { n.castShadow = n.receiveShadow = false; [].concat(n.material || []).forEach(function (m) { if (m.metalness > 0.2) m.metalness = 0.2; if (m.roughness < 0.5) m.roughness = 0.6; }); });
    var wrap = new P.Group(); o.scale.setScalar(k); o.position.set(-(box3.min.x + sz.x / 2) * k, -box3.min.y * k, -(box3.min.z + sz.z / 2) * k);
    wrap.add(o); wrap.position.set(it.x, it.y || 0, it.z); wrap.rotation.y = it.ry || 0; return wrap;
  }
  function build() {
    aptG = new P.Group(); hallG.add(aptG); groups = {};
    if (A.hall && A.hall.on && A.hall.build) {   // the baked hallway + drawing room (living area open at the west end)
      try { hlive = A.hall.build({ P: P, parent: aptG, ui: ui, camera: camera, kick: function () { need = true; kick(); }, group: function (gid, parent) { var g = new P.Group(); g.userData.aptObj = gid; (parent || aptG).add(g); if (!groups[gid]) groups[gid] = g; return g; } }); } catch (e) { console.warn('hall build ' + (e && e.message)); hlive = null; }
      if (hlive) return;
    }
    function gr(id) { if (!groups[id]) { var g = new P.Group(); if (id !== 'decor') g.userData.aptObj = id; groups[id] = g; aptG.add(g); } return groups[id]; }
    if (A.buildAreas) { areaG = A.buildAreas(P, M); hallG.add(areaG); }
    (A.props || []).forEach(function (it) {
      var g = gr(it.obj || 'decor');
      var pr = proc(it); if (pr) { pr.position.set(it.x, it.y || 0, it.z); pr.rotation.y = it.ry || 0; g.add(pr); return; }
      A.glb(it.f).then(function (gl) { if (!aptG) return; g.add(place(gl, it)); need = true; kick(); }).catch(function (e) { console.warn('apt glb fail ' + it.f + ' ' + (e && (e.message || e))); });
    });
  }
  function dispose() {
    if (hlive) { try { hlive.dispose(); } catch (e) { } hlive = null; }
    var keep = []; Object.keys(M).forEach(function (k) { keep.push(M[k]); });
    [aptG, areaG].forEach(function (g) {
      if (!g) return; if (g.parent) g.parent.remove(g);
      g.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        [].concat(o.material || []).forEach(function (m) { if (keep.indexOf(m) >= 0 || (m.userData && m.userData.shared)) return; ['map', 'normalMap', 'roughnessMap', 'bumpMap', 'metalnessMap', 'aoMap'].forEach(function (k) { if (m[k]) m[k].dispose(); }); m.dispose(); });
      });
    });
    aptG = areaG = null; groups = {}; disposeRoom(); inRoom = null; A.glbReset(); if (A.kitReset) A.kitReset();
  }

  // ---- enter / exit ----
  function enter() {
    if (on || !T.ready() || typeof view === 'undefined' || view !== 'home' || ST !== 'closed' || !window.hallG) return false;
    css(); if (!ui) buildUi();
    T.homeStart(); T.mode = 'apt'; T.homeOn = false; shotVisuals(0);
    on = true; leaving = false; zoomed = null; back = null;
    document.body.classList.add('apt-on'); ui.hidden = false; var h = ui.querySelector('.apt-hint'); if (h) { h.style.opacity = 1; }
    document.documentElement.style.overflow = 'hidden';
    cam.x = camera.position.x; cam.y = camera.position.y; cam.z = camera.position.z; cam.yaw = 0; cam.pitch = 0;
    build(); kick(); fly({ x: START.x, y: START.y, z: DZ + START.z, yaw: START.yaw, pitch: START.pitch }, 1300);
    return true;
  }
  function exit(then) {
    if (!on || leaving) return; leaving = true; entering = false; if (inRoom) { disposeRoom(); inRoom = null; if (aptG) aptG.visible = true; var h0 = ui.querySelector('.apt-hint'); if (h0) h0.textContent = 'Drag to look around. Tap an object.'; fade.style.opacity = 0; } A.sheet.close(); zoomed = null; back = null;
    var m = homeMetrics(); fly({ x: 0, y: 1.55, z: 2.22 + DZ + m.d, yaw: 0, pitch: 0 }, 900, function () {
      on = false; document.body.classList.remove('apt-on'); ui.hidden = true; document.documentElement.style.overflow = '';
      dispose(); camera.rotation.order = 'XYZ'; camera.rotation.set(0, 0, 0); T.homeStart(); window.scrollTo(0, 0); leaving = false;
      if (then) then();
    });
  }
  function route() {
    if (location.hash === '#hub') { if (!on) { var tries = 0; (function t() { if (location.hash !== '#hub' || on) return; if (!enter() && ++tries < 40) setTimeout(t, 500); })(); } }
    else if (on) exit();
  }
  A.hub = { isOpen: function () { return on; }, open: function () { location.hash = '#hub'; }, close: function () { if (on) exit(); },
    areas: function () { return areaG; },
    pos: function (x, y, z, yaw, pitch) { cam.x = x; cam.y = y; cam.z = z + DZ; cam.yaw = yaw; cam.pitch = pitch || 0; kick(); },
    set: function (yaw, pitch) { cam.yaw = yaw; cam.pitch = pitch || 0; kick(); }, // for tests
    dbg: function () { return Object.keys(groups).map(function (k) { var b = new P.Box3().setFromObject(groups[k]); return k + ':' + groups[k].children.length + ' z' + (b.isEmpty() ? '-' : b.min.z.toFixed(1) + '..' + b.max.z.toFixed(1)); }).join(' | ') + ' cam z' + camera.position.z.toFixed(2); },
    tap: function (id) { var g = (inRoom ? rgroups : groups)[id]; if (g) zoomTo(id, g); } };

  // pointer handlers once, on the shared canvas (they do nothing unless the apartment is on)
  (function wire() {
    if (typeof canvas === 'undefined' || !canvas) { setTimeout(wire, 800); return; }
    canvas.addEventListener('pointerdown', pdown); canvas.addEventListener('pointermove', pmove); canvas.addEventListener('pointerup', pup); canvas.addEventListener('pointercancel', pup);
  })();
  addEventListener('resize', function () { if (on) kick(); }); addEventListener('orientationchange', function () { setTimeout(function () { if (on) kick(); }, 250); });
  addEventListener('hashchange', route);

  // entry buttons: a gold pill top right of the Kitchen screen, and a big one at the top of the Home tab
  css();
  var hm = document.getElementById('home');
  if (hm) { var b = document.createElement('button'); b.id = 'aptBtn'; b.type = 'button'; b.className = 'apt-enter'; b.textContent = 'Apartment'; b.onclick = function () { location.hash = '#hub'; }; hm.appendChild(b); }
  var hp = document.getElementById('hub');
  if (hp && hp.classList.contains('hub')) { var c = document.createElement('button'); c.type = 'button'; c.className = 'apt-enter apt-enter-card'; c.textContent = 'Open the apartment'; c.onclick = function () { location.hash = '#hub'; }; hp.insertBefore(c, hp.firstChild); }
  route();
})();
