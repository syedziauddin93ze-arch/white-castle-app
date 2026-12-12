/* Apartment hub, phase 1: room shell, ten tappable zones, tap-to-zoom camera, placeholder sheets.
   Own THREE renderer, created on open and disposed on close. Pantry hallway loop is stopped while open. */
'use strict';
window.APT = window.APT || {};
(function () {
  var A = window.APT, el, cv, R, S, C, pads = [], raf = 0, tw = null, cur = null, open = false, ray, mv;
  var OV = { p: [0, 21, 11], l: [0, 0, 0.6] };
  function w(px, py) { return [(px - 420) / 60, (py - 325) / 60]; }
  function zc(z) { var r = z.rect, c = w(r[0] + r[2] / 2, r[1] + r[3] / 2); return { x: c[0], z: c[1], w: r[2] / 60, d: r[3] / 60 }; }
  function build() {
    el = document.createElement('section'); el.id = 'aptHub'; el.className = 'apt-hub'; el.hidden = true;
    el.innerHTML = '<button type="button" class="apt-back" aria-label="Back to the kitchen">Back</button><canvas class="apt-cv"></canvas><nav class="apt-chips" aria-label="Zones"></nav>';
    document.body.appendChild(el); cv = el.querySelector('canvas');
    var st = document.createElement('style');
    st.textContent = '.apt-hub{position:fixed;inset:0;z-index:50;background:#f6efe0}.apt-hub[hidden]{display:none}.apt-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}' +
      '.apt-back{position:absolute;top:calc(10px + env(safe-area-inset-top));left:12px;z-index:2;padding:10px 16px;border-radius:20px;border:1px solid #b88a2e;background:#fffaf0;color:#3a2614;font:600 15px system-ui}' +
      '.apt-chips{position:absolute;left:0;right:0;bottom:0;z-index:2;display:flex;gap:8px;overflow-x:auto;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(transparent,#f6efe0 40%)}' +
      '.apt-chips button{flex:none;padding:9px 14px;border-radius:18px;border:1px solid #b88a2e;background:#fffaf0;color:#3a2614;font:600 14px system-ui}';
    document.head.appendChild(st);
    el.querySelector('.apt-back').onclick = function () { if (A.sheet.isOpen()) { A.sheet.close(); fly(OV); cur = null; } else location.hash = '#'; };
    var nav = el.querySelector('.apt-chips');
    A.zones.forEach(function (z) { var b = document.createElement('button'); b.type = 'button'; b.textContent = z.name; b.onclick = function () { pick(z); }; nav.appendChild(b); });
    cv.addEventListener('pointerup', function (e) {
      if (!R || (e.pointerType === 'mouse' && e.button)) return;
      var r = cv.getBoundingClientRect(); mv.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(mv, C); var h = ray.intersectObjects(pads)[0]; if (h) pick(h.object.userData.z);
    });
  }
  function mat(c, o) { return new THREE.MeshLambertMaterial({ color: c, transparent: o < 1, opacity: o }); }
  function scene3() {
    S = new THREE.Scene(); S.background = new THREE.Color(0xf6efe0);
    S.add(new THREE.HemisphereLight(0xfff4de, 0xb89a70, 0.8));
    var d = new THREE.DirectionalLight(0xffe3b0, 0.6); d.position.set(-4, 10, 6); S.add(d);
    var P = A.PLAN, fl = new THREE.Mesh(new THREE.PlaneGeometry(P.w / P.s, P.h / P.s), mat(0xd9c6a0, 1)); fl.rotation.x = -Math.PI / 2; var fc = w(P.x0 + P.w / 2, P.y0 + P.h / 2); fl.position.set(fc[0], -0.01, fc[1]); S.add(fl);
    A.zones.forEach(function (z) {
      var c = zc(z), m = new THREE.Mesh(new THREE.PlaneGeometry(c.w - 0.1, c.d - 0.1), mat(parseInt(z.color.slice(1), 16), 0.55));
      m.rotation.x = -Math.PI / 2; m.position.set(c.x, 0.01, c.z); m.userData.z = z; S.add(m); pads.push(m); z._pad = m;
      var b = new THREE.Mesh(new THREE.BoxGeometry(Math.min(1.1, c.w * 0.4), 0.5, Math.min(0.8, c.d * 0.3)), mat(parseInt(z.color.slice(1), 16), 1)); b.position.set(c.x, 0.26, c.z); S.add(b); z._box = b;
    });
    var wm = mat(0x8a6a48, 1);
    [[30, 40, 810, 40], [30, 40, 30, 610], [810, 40, 810, 436], [30, 610, 300, 610], [390, 610, 630, 610], [300, 436, 300, 610], [390, 436, 390, 610], [630, 436, 630, 610], [630, 436, 810, 436]].forEach(function (s) {
      var a = w(s[0], s[1]), b = w(s[2], s[3]), len = Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.1, m = new THREE.Mesh(new THREE.BoxGeometry(len, 0.7, 0.1), wm);
      m.position.set((a[0] + b[0]) / 2, 0.35, (a[1] + b[1]) / 2); m.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); S.add(m);
    });
  }
  function size() { var W = innerWidth, H = innerHeight; R.setSize(W, H, false); C.aspect = W / H; C.fov = W / H < 1 ? 62 : 45; C.updateProjectionMatrix(); draw(); }
  function draw() { if (R && S) R.render(S, C); }
  function pose(p, l) { C.position.set(p[0], p[1], p[2]); C.lookAt(l[0], l[1], l[2]); }
  var look = [0, 0, 0.6];
  function fly(t) {
    if (!R) return;
    var a = { p: C.position.toArray(), l: look.slice() }, t0 = performance.now(), ms = matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 700;
    tw = function (n) {
      var k = Math.min(1, (n - t0) / ms), e = k * k * (3 - 2 * k), p = [], l = [], i;
      for (i = 0; i < 3; i++) { p[i] = a.p[i] + (t.p[i] - a.p[i]) * e; l[i] = a.l[i] + (t.l[i] - a.l[i]) * e; }
      look = l; pose(p, l); draw(); if (k >= 1) tw = null;
    };
    loop();
  }
  function loop() { if (raf) return; raf = requestAnimationFrame(function f(n) { raf = 0; if (tw) { tw(n); if (tw) raf = requestAnimationFrame(f); } }); }
  function pick(z) {
    var c = zc(z), h = Math.max(c.w, c.d * 1.3) * 1.1 + 2.5;
    if (!z._furn && A.furnish) { z._furn = true; if (z._box) z._box.visible = false; A.furnish(z, S, c, draw); }
    cur = z; var sh = h * 0.5; // look point south of the zone so it sits in the top third, above the sheet
    fly({ p: [c.x, h, c.z + h * 0.55 + sh], l: [c.x, 0, c.z - 0.3 + sh] }); A.sheet.open(z);
  }
  A.hub = {
    isOpen: function () { return open; },
    open: function () {
      if (open) return; if (typeof THREE === 'undefined') return;
      if (window.T && T.homeStop) T.homeStop();
      if (!el) build();
      try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); } catch (e) { R = null; el.hidden = false; open = true; return; }
      R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.shadowMap.enabled = false;
      C = new THREE.PerspectiveCamera(55, 1, 0.1, 80); ray = new THREE.Raycaster(); mv = new THREE.Vector2(); pads = []; scene3(); look = OV.l.slice(); pose(OV.p, OV.l);
      el.hidden = false; open = true; size(); addEventListener('resize', size);
    },
    close: function () {
      if (!open) return; open = false; A.sheet.close(); if (el) el.hidden = true; removeEventListener('resize', size); tw = null; cur = null;
      if (S) S.traverse(function (o) { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(function (m) { ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].forEach(function (k) { if (m[k]) m[k].dispose(); }); m.dispose(); }); });
      if (S) S.clear(); if (R) R.dispose(); R = S = C = null; pads = []; A.zones.forEach(function (z) { z._furn = false; z._box = z._pad = null; });
      if (window.T && T.homeStart && typeof view !== 'undefined' && view === 'home') T.homeStart();
    }
  };
  function route() { if (location.hash === '#hub') A.hub.open(); else if (open) A.hub.close(); }
  addEventListener('hashchange', route); route();
  // Entry button: a gold pill at the top right of Home (the footer is hidden under the tab bar on phones)
  var hm = document.getElementById('home');
  if (hm) {
    var b = document.createElement('button'); b.id = 'aptBtn'; b.type = 'button'; b.className = 'apt-enter'; b.textContent = 'Apartment';
    b.setAttribute('aria-label', 'Open the apartment');
    b.onclick = function () { location.hash = '#hub'; };
    var cs = document.createElement('style');
    cs.textContent = '.apt-enter{position:absolute;top:calc(12px + env(safe-area-inset-top));right:12px;z-index:30;padding:10px 16px;border-radius:20px;border:1px solid #8a5a1e;background:linear-gradient(#f6d584,#d9a441);color:#3a2614;font:700 15px system-ui;box-shadow:0 2px 6px rgba(0,0,0,.35)}';
    document.head.appendChild(cs); hm.appendChild(b);
  }
  // Same entry at the top of the Home tab panel
  var hp = document.getElementById('hub');
  if (hp && hp.classList.contains('hub')) {
    var c = document.createElement('button'); c.type = 'button'; c.className = 'apt-enter apt-enter-card'; c.textContent = 'Open the apartment';
    c.onclick = function () { location.hash = '#hub'; };
    var cs2 = document.createElement('style');
    cs2.textContent = '.apt-enter-card{position:static;display:block;width:100%;margin:0 0 12px;padding:14px 16px;font-size:17px;text-align:center}';
    document.head.appendChild(cs2); hp.insertBefore(c, hp.firstChild);
  }
})();
