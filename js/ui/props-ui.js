/* ================= UI props from the glTF library: Shop chalkboard + clipboard (live canvas while the Shop tab is open), Cook book strip and binder icon (rendered once to a picture) ================= */
(function () {
  'use strict';
  var T = window.THREE, W = window.WCModels, E = window.CookEngine; if (!T || !W || !E) return;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var css = document.createElement('style');
  css.textContent = '.shop{margin:18px 0 0}.shop[hidden]{display:none}.ph.shopmode .ph-card{display:none}' +
    '.shop-st{position:relative;border-radius:14px;overflow:hidden;background:radial-gradient(ellipse at 50% 90%,rgba(255,190,110,.22),transparent 70%),linear-gradient(#2A1B12,#3A2616);box-shadow:inset 0 0 0 2px rgba(201,150,46,.5),0 10px 18px rgba(0,0,0,.5)}' +
    '.shop-st canvas{display:block;width:100%;height:300px;touch-action:pan-y}' +
    '.shop-send{position:absolute;right:10px;top:12px;min-height:44px;padding:8px 16px;border-radius:12px;border:2px solid #7A5518;background:linear-gradient(#F0CD6A,#C9962E);color:#2B1B0B;font:800 15px Nunito,system-ui,sans-serif;box-shadow:0 3px 0 #6B4A14,0 6px 10px rgba(0,0,0,.4);cursor:pointer}' +
    '.shop-send:active{transform:translateY(2px)}.shop-send small{display:block;font:700 10.5px Nunito,sans-serif;opacity:.75}' +
    '.shop-list{margin:14px 4px 0;padding:6px 10px 10px;border-radius:10px;background:#F1E4C6;color:#3B2616;box-shadow:0 8px 14px rgba(0,0,0,.45)}' +
    '.shop-list h3{margin:6px 0 4px;font:700 22px Alegreya,Georgia,serif}.shop-list .sl-empty{padding:10px 2px 14px;font-size:15px;line-height:1.45}' +
    '.sl-row{display:flex;align-items:center;gap:10px;min-height:48px;padding:4px 2px;border-top:1px dashed rgba(90,60,25,.35);cursor:pointer}.sl-row:first-of-type{border-top:0}' +
    '.sl-row input{width:24px;height:24px;accent-color:#6B8E3A;flex:none}.sl-row .t{flex:1;font-weight:800;font-size:16px}.sl-row .t small{display:block;font-weight:600;font-size:12.5px;opacity:.7}' +
    '.sl-row.got .t{text-decoration:line-through;opacity:.5}.sl-got{font:800 11px Nunito,sans-serif;color:#4C6A28;letter-spacing:.4px}' +
    '.cs-books{display:block;width:100%;height:72px;object-fit:contain;margin:0 0 8px;pointer-events:none}.cs-own{display:flex;align-items:center;gap:12px;margin:12px 0 0;padding:8px 14px;width:100%;text-align:left;border:0;cursor:pointer;color:#3B2616;font:800 17px Alegreya,Georgia,serif}' +
    '.cs-own img{width:60px;height:44px;object-fit:contain;flex:none}.cs-own small{display:block;font:600 12.5px Nunito,sans-serif;opacity:.75}';
  document.head.appendChild(css);

  // ---------- shared: small studio (own renderer, HDRI like the Cook board) ----------
  function studio(canvas, w, h, alpha) {
    var r = new T.WebGLRenderer({ canvas: canvas, antialias: window.WCQ >= 1, alpha: !!alpha, preserveDrawingBuffer: true });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.WCQ >= 2 ? 2 : window.WCQ == 1 ? 1.5 : 1)); r.setSize(w, h, false); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = !window.WCMOBILE; r.shadowMap.type = T.PCFSoftShadowMap; if (alpha) r.setClearColor(0x000000, 0);
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(30, w / h, .05, 30);
    var key = new T.DirectionalLight(0xFFEBD0, 2.1); key.position.set(-1.6, 3, 2.4); key.castShadow = !window.WCMOBILE; key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -1.6; key.shadow.camera.right = 1.6; key.shadow.camera.top = 2; key.shadow.camera.bottom = -1; key.shadow.camera.far = 9; key.shadow.bias = -.0005;
    sc.add(key, new T.HemisphereLight(0xFFEEDD, 0x6B4A30, .75));
    var S = { r: r, sc: sc, cam: cam, redraw: null, envDone: false, waiters: [], dispose: function () { try { r.dispose(); r.forceContextLoss && r.forceContextLoss(); } catch (e) { } } };
    S.whenEnv = function (cb) { if (S.envDone) cb(); else S.waiters.push(cb); };
    function envOk() { S.envDone = true; var w = S.waiters; S.waiters = []; w.forEach(function (f) { f(); }); if (S.redraw) S.redraw(); }
    new T.TextureLoader().load('tex/hdri/apartment.jpg', function (t) { try { t.mapping = T.EquirectangularReflectionMapping; t.encoding = T.sRGBEncoding; var pm = new T.PMREMGenerator(r); sc.environment = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); } catch (e) { } envOk(); }, undefined, envOk);
    return S;
  }
  // ---------- chalk lettering ----------
  function chalkTex(items, tw, th) {
    var c = document.createElement('canvas'); c.width = tw; c.height = th; var g = c.getContext('2d');
    g.clearRect(0, 0, tw, th); g.fillStyle = 'rgba(244,244,236,.92)'; g.textBaseline = 'alphabetic';
    var fam = '"Segoe Print","Bradley Hand","Comic Sans MS","Marker Felt",cursive,Alegreya,Georgia,serif';
    g.font = '700 ' + Math.round(th * .082) + 'px ' + fam; g.textAlign = 'center'; g.fillText('Shopping list', tw / 2, th * .13);
    g.strokeStyle = 'rgba(244,244,236,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(tw * .18, th * .165); g.quadraticCurveTo(tw * .5, th * .185, tw * .82, th * .16); g.stroke();
    g.textAlign = 'left'; var fs = Math.round(th * .068), y = th * .28, step = th * .1, max = 7, i;
    g.font = '600 ' + fs + 'px ' + fam;
    if (!items.length) { g.textAlign = 'center'; g.fillText('Nothing yet', tw / 2, th * .45); g.font = '500 ' + Math.round(fs * .8) + 'px ' + fam; g.fillText('add from a recipe', tw / 2, th * .53); }
    for (i = 0; i < Math.min(items.length, max); i++) {
      var it = items[i], x = tw * .12, label = it.name;
      g.strokeStyle = 'rgba(244,244,236,.85)'; g.lineWidth = 3; g.strokeRect(x, y - fs * .72, fs * .72, fs * .72);
      if (it.got) { g.beginPath(); g.moveTo(x + 3, y - fs * .35); g.lineTo(x + fs * .3, y - 3); g.lineTo(x + fs * .8, y - fs * .95); g.stroke(); }
      var txt = label.length > 16 ? label.slice(0, 15) + '..' : label; g.fillText(txt, x + fs * 1.1, y); if (it.text) { var tw0 = g.measureText(txt).width, f0 = g.font; g.font = '500 ' + Math.round(fs * .7) + 'px ' + fam; g.fillText(it.text.length > 11 ? it.text.slice(0, 10) + '..' : it.text, x + fs * 1.1 + tw0 + fs * .35, y); g.font = f0; }
      if (it.got) { var wd = g.measureText(txt).width; g.beginPath(); g.moveTo(x + fs * 1.1, y - fs * .3); g.lineTo(x + fs * 1.1 + wd, y - fs * .34); g.stroke(); }
      y += step;
    }
    if (items.length > max) { g.font = '500 ' + Math.round(fs * .8) + 'px ' + fam; g.fillText('+ ' + (items.length - max) + ' more', tw * .12 + fs * 1.1, y); }
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
  }
  // the writing surface of the standing chalkboard: the front-facing triangles of the board mesh, as a local frame (centre, right, up, normal, extents)
  function frontFace(root) {
    root.updateMatrixWorld(true); var best = null, v = new T.Vector3(), n = new T.Vector3(), nm = new T.Matrix3(), pts = [], nrm = [], nsum = new T.Vector3();
    root.traverse(function (o) {
      if (!o.isMesh || !(/_board$/i.test((o.material && o.material.name) || '') || o.name === 'Cube012_1')) return;
      var pos = o.geometry.attributes.position, nor = o.geometry.attributes.normal; nm.getNormalMatrix(o.matrixWorld);
      for (var i = 0; i < pos.count; i++) { n.fromBufferAttribute(nor, i).applyMatrix3(nm).normalize(); if (n.z > .6) { v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld); pts.push(v.clone()); nsum.add(n); nrm.push(n.clone()); } }
    });
    if (pts.length < 4) return null;
    // the writing surface is the front-most flat patch: seed with the front-most vertex, keep vertices on its plane
    var p0 = pts[0], i0 = 0; pts.forEach(function (p, i) { if (p.z > p0.z) { p0 = p; i0 = i; } });
    var seedN = nrm[i0].clone().normalize(); nsum.set(0, 0, 0); var keep = [];
    pts.forEach(function (p) { if (Math.abs(p.clone().sub(p0).dot(seedN)) < .03) keep.push(p); });
    if (keep.length < 4) keep = pts; pts = keep; nsum = seedN;
    var up = new T.Vector3(0, 1, 0).sub(nsum.clone().multiplyScalar(nsum.y)).normalize(), right = new T.Vector3().crossVectors(up, nsum).normalize();
    var c = new T.Vector3(), mn = [1e9, 1e9], mx = [-1e9, -1e9]; pts.forEach(function (p) { var a = p.dot(right), b = p.dot(up); mn[0] = Math.min(mn[0], a); mx[0] = Math.max(mx[0], a); mn[1] = Math.min(mn[1], b); mx[1] = Math.max(mx[1], b); c.add(p); });
    c.multiplyScalar(1 / pts.length); var ctr = right.clone().multiplyScalar((mn[0] + mx[0]) / 2).add(up.clone().multiplyScalar((mn[1] + mx[1]) / 2)).add(nsum.clone().multiplyScalar(c.dot(nsum)));
    return { c: ctr, right: right, up: up, n: nsum, w: mx[0] - mn[0], h: mx[1] - mn[1] };
  }

  // ================= Shop tab =================
  var ST = { el: null, S: null, group: null, board: null, chalk: null, face: null, on: false, raf: 0, drag: null, yaw: 0, pit: 0, tyaw: 0, tpit: 0 };
  function items() { return E.shopList(); }
  function save(list) { E.lsSet(E.LS_SHOP, list); E.updShopBadge(); }
  function textOf(list) { return 'Shopping list\n' + list.filter(function (x) { return !x.got; }).map(function (x) { return '- ' + x.name + (x.text ? ' (' + x.text + ')' : ''); }).join('\n'); }
  function build() {
    if (ST.el) return; var inn = $('#ph .ph-in'); if (!inn) return;
    var el = document.createElement('div'); el.className = 'shop'; el.id = 'shopUI'; el.hidden = true;
    el.innerHTML = '<div class="shop-st"><canvas id="shopCv" aria-label="Chalkboard with your shopping list"></canvas><button class="shop-send" id="shopSend" type="button">Send to Syed<small>copies the list</small></button></div><div class="shop-list" id="shopList"></div>';
    inn.appendChild(el); ST.el = el;
    $('#shopSend', el).addEventListener('click', function () {
      var t = textOf(items());
      if (navigator.share) navigator.share({ title: 'Shopping list', text: t }).catch(function () { });
      else if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { window.WC && WC.toast('List copied. Paste it to Syed.'); }, function () { window.WC && WC.toast('Could not copy the list'); });
      else window.WC && WC.toast('Sharing is not available here');
    });
    $('#shopList', el).addEventListener('click', function (ev) {
      var row = ev.target.closest('.sl-row'); if (!row) return; var i = +row.getAttribute('data-i'), l = items(); if (!l[i]) return;
      if (ev.target.tagName !== 'INPUT') { ev.preventDefault(); }
      l[i].got = !l[i].got; save(l); refresh();
    });
  }
  function renderList() {
    var l = items(), box = $('#shopList', ST.el);
    if (!l.length) { box.innerHTML = '<h3>Your list</h3><div class="sl-empty">Nothing here yet. Open a recipe in Cook and tap "Add missing to shopping list".</div>'; return; }
    box.innerHTML = '<h3>Your list</h3>' + l.map(function (x, i) { return '<label class="sl-row' + (x.got ? ' got' : '') + '" data-i="' + i + '"><input type="checkbox"' + (x.got ? ' checked' : '') + ' aria-label="Got it: ' + esc(x.name) + '"><span class="t">' + esc(x.name) + '<small>' + esc(x.text || '') + (x.recipe ? ' | for ' + esc(x.recipe) : '') + '</small></span><span class="sl-got">' + (x.got ? 'GOT IT' : '') + '</span></label>'; }).join('');
  }
  function paintChalk() { if (!ST.face || !ST.chalk) return; var old = ST.chalk.material.map; ST.chalk.material.map = chalkTex(items(), 512, Math.round(512 * ST.face.h / ST.face.w)); ST.chalk.material.needsUpdate = true; if (old) old.dispose(); draw(); }
  function refresh() { renderList(); paintChalk(); }
  function draw() { if (!ST.on || !ST.S || ST.raf) return; ST.raf = requestAnimationFrame(frame); }
  function frame() {
    ST.raf = 0; var S = ST.S; if (!S || !ST.on) return;
    ST.yaw += (ST.tyaw - ST.yaw) * .2; ST.pit += (ST.tpit - ST.pit) * .2;
    ST.group.rotation.y = ST.yaw; ST.group.rotation.x = ST.pit; S.r.render(S.sc, S.cam);
    if (Math.abs(ST.tyaw - ST.yaw) > .002 || Math.abs(ST.tpit - ST.pit) > .002) draw();
  }
  function start() {
    var cv = $('#shopCv', ST.el), w = cv.clientWidth || 340, h = 300; ST.S = studio(cv, w, h, true); var S = ST.S; S.redraw = draw;
    var g = new T.Group(); ST.group = g; S.sc.add(g); ST.yaw = ST.pit = ST.tyaw = ST.tpit = 0;
    var gp = new T.Mesh(new T.PlaneGeometry(8, 6), new T.ShadowMaterial({ opacity: .35 })); gp.rotation.x = -Math.PI / 2; gp.receiveShadow = true; g.add(gp);
    S.cam.position.set(.12, 1.0, 3.3); S.cam.lookAt(.12, .58, 0); S.cam.fov = 38; S.cam.updateProjectionMatrix();
    W.getModel('standing_chalkboard_01', { pr: 1 }).then(function (m) {
      if (!m || !ST.on || ST.S !== S) return; m.position.set(-.28, 0, 0); g.add(m); ST.board = m;
      var f = frontFace(m); if (f) {
        ST.face = f; var pl = new T.Mesh(new T.PlaneGeometry(f.w * .88, f.h * .86), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })); pl.material.map = chalkTex([], 64, 64);
        var bas = new T.Matrix4().makeBasis(f.right, f.up, f.n); pl.quaternion.setFromRotationMatrix(bas); pl.position.copy(f.c).addScaledVector(f.n, .004); g.add(pl); ST.chalk = pl; paintChalk();
      }
      draw();
    });
    W.getModel('clipboard', { pr: 1 }).then(function (m) {
      if (!m || !ST.on || ST.S !== S) return; m.scale.setScalar(2.1); m.position.set(.8, 0, .6); m.rotation.y = -.45; g.add(m); draw();
    });
    cv.onpointerdown = function (e) { ST.drag = { x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (x) { } };
    cv.onpointermove = function (e) { if (!ST.drag) return; ST.tyaw = Math.max(-.45, Math.min(.45, ST.tyaw + (e.clientX - ST.drag.x) * .006)); ST.tpit = Math.max(-.12, Math.min(.12, ST.tpit + (e.clientY - ST.drag.y) * .002)); ST.drag = { x: e.clientX, y: e.clientY }; draw(); };
    cv.onpointerup = cv.onpointercancel = function () { ST.drag = null; ST.tyaw = 0; ST.tpit = 0; draw(); };
    S.r.domElement.addEventListener('webglcontextlost', function (e) { e.preventDefault(); });
  }
  function stop() { ST.on = false; if (ST.raf) cancelAnimationFrame(ST.raf); ST.raf = 0; if (ST.S) { ST.S.dispose(); ST.S = null; } var cv = ST.el && $('#shopCv', ST.el); if (cv && cv.parentNode) { var nc = document.createElement('canvas'); nc.id = 'shopCv'; nc.setAttribute('aria-label', cv.getAttribute('aria-label') || ''); cv.parentNode.replaceChild(nc, cv); } ST.board = ST.chalk = ST.face = ST.group = null; }
  window.ShopUI = {
    show: function (on) {
      var ph = $('#ph'); if (!ph) return;
      if (on) { build(); if (!ST.el) return; ph.classList.add('shopmode'); ST.el.hidden = false; renderList(); if (!ST.on) { ST.on = true; W.init().then(function (ok) { if (ST.on && ok) start(); }); } }
      else { ph.classList.remove('shopmode'); if (ST.el) ST.el.hidden = true; if (ST.on) stop(); }
    }, state: ST
  };
  window.addEventListener('resize', function () { if (ST.on && ST.S) { var cv = $('#shopCv', ST.el), w = cv.clientWidth; if (w) { ST.S.r.setSize(w, 300, false); ST.S.cam.aspect = w / 300; ST.S.cam.updateProjectionMatrix(); draw(); } } });

  // ================= Cook tab: book strip + binder icon, each rendered once to a picture =================
  function snapshot(w, h, setup, done) {
    var cv = document.createElement('canvas'), S;
    try { S = studio(cv, w, h, true); } catch (e) { return; }
    setup(S, function () {
      S.whenEnv(function () { try { S.r.render(S.sc, S.cam); done(cv.toDataURL('image/png')); } catch (e) { } S.dispose(); });
    });
  }
  function cookProps() {
    var inn = $('#csList .cs-in'); if (!inn || inn.getAttribute('data-props')) return; inn.setAttribute('data-props', '1');
    var h2 = $('.cs-h', inn), img = document.createElement('img'); img.className = 'cs-books'; img.alt = ''; img.hidden = true; if (h2) inn.insertBefore(img, h2);
    var own = document.createElement('button'); own.type = 'button'; own.className = 'cs-own kraft'; own.innerHTML = '<img alt="" hidden><span>Add your own recipe<small>Custom recipes are coming soon</small></span>';
    var cards = $('#csCards'); if (cards && cards.parentNode) cards.parentNode.insertBefore(own, cards);
    own.addEventListener('click', function () { window.WC && WC.toast('Your own recipes are coming soon'); });
    W.init().then(function (ok) {
      if (!ok) return;
      snapshot(640, 156, function (S, go) {
        W.getModel('book_encyclopedia_set_01', { pr: 3 }).then(function (m) {
          if (!m) return; S.sc.add(m); m.rotation.y = -.35; S.cam.fov = 20; S.cam.aspect = 640 / 156; S.cam.updateProjectionMatrix(); S.cam.position.set(.1, .22, .62); S.cam.lookAt(0, .115, 0); go();
        });
      }, function (url) { img.src = url; img.hidden = false; });
      snapshot(180, 132, function (S, go) {
        W.getModel('binder_notebook', { pr: 3 }).then(function (m) {
          if (!m) return; S.sc.add(m); m.rotation.y = .5; m.scale.setScalar(1.15); S.cam.fov = 28; S.cam.aspect = 180 / 132; S.cam.updateProjectionMatrix(); S.cam.position.set(.1, .8, .75); S.cam.lookAt(0, 0, 0); go();
        });
      }, function (url) { var i2 = $('img', own); i2.src = url; i2.hidden = false; });
    });
  }
  var cs = document.getElementById('cs');
  if (cs) { cookProps(); }
})();
