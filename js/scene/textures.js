/* Procedural textures, masonry tile, label and ticket canvases.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- textures ----------
// reclaimed plank boards: colour, roughness and bump from one set of random pieces. The canvas covers 1 m x 1 m of world, grain runs along x.
function plankSet(S, rows, pal, seed, o) {
  o = o || {};
  var C = cv(S, S), R = cv(S, S), B = cv(S, S), xc = C.getContext('2d'), xr = R.getContext('2d'), xb = B.getContext('2d'), r = rnd(seed), k = S / 1024, ph = S / rows, i;
  xc.fillStyle = '#1e120a'; xc.fillRect(0, 0, S, S); xr.fillStyle = 'rgb(255,255,255)'; xr.fillRect(0, 0, S, S); xb.fillStyle = 'rgb(40,40,40)'; xb.fillRect(0, 0, S, S);
  function rgb(c, a) { return 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? 1 : a) + ')'; }
  function plank(px, py, w, h) {
    var base = pal[Math.floor(r() * pal.length)], j = .86 + r() * .28, col = [base[0] * j, base[1] * j, base[2] * j], P = { lines: [], knots: [], nails: [], cracks: [], bands: [] }, n, q;
    n = Math.round(h / (8 * k)); for (q = 0; q < n; q++) P.lines.push({ y: py + 2 + r() * (h - 4), a: (.5 + r() * 2.2) * k, f1: (.004 + r() * .012) / k, p1: r() * 6.3, f2: (.02 + r() * .03) / k, p2: r() * 6.3, a2: (.2 + r() * .6) * k, dark: r() > .45, al: .03 + r() * .085, lw: (1 + r() * 2.2) * k, x0: px + r() * w * .15, x1: px + w - r() * w * .15 });
    for (q = 0; q < 6; q++) P.bands.push({ x: px + r() * w, w: (50 + r() * 260) * k, d: r() > .5 ? 1 : -1, a: .05 + r() * .1 });
    if (r() < .24) P.knots.push({ x: px + w * (.15 + r() * .7), y: py + h * (.25 + r() * .5), rx: (9 + r() * 12) * k, ry: (4.5 + r() * 5) * k, rot: (r() - .5) * .3 });
    if (r() < .85) { P.nails.push({ x: px + 9 * k, y: py + h * .25 }, { x: px + 9 * k, y: py + h * .75 }); }
    if (r() < .8) { P.nails.push({ x: px + w - 9 * k, y: py + h * .28 }, { x: px + w - 9 * k, y: py + h * .72 }); }
    if (r() < .25) { var cx = px + w * (.2 + r() * .5), cy = py + h * (.2 + r() * .6), pts = [[cx, cy]]; for (q = 0; q < 8; q++) { cx += (10 + r() * 16) * k; cy += (r() - .5) * 3 * k; pts.push([cx, cy]); } P.cracks.push(pts); }
    [0, -S].forEach(function (sx) {
      if (sx && px + w <= S) return;
      [xc, xr, xb].forEach(function (x, m) {
        x.save(); x.translate(sx, 0); x.beginPath(); x.rect(px, py, w, h); x.clip();
        if (m === 0) { x.fillStyle = rgb(col); x.fillRect(px, py, w, h); } else if (m === 1) { var rv = 190 + r() * 40 - (o.gloss || 0); x.fillStyle = 'rgb(' + rv + ',' + rv + ',' + rv + ')'; x.fillRect(px, py, w, h); } else { x.fillStyle = 'rgb(128,128,128)'; x.fillRect(px, py, w, h); }
        P.bands.forEach(function (b) {
          var g = x.createLinearGradient(b.x - b.w, 0, b.x + b.w, 0), tone = m === 0 ? (b.d > 0 ? '255,225,170' : '20,8,0') : (b.d > 0 ? '255,255,255' : '0,0,0');
          g.addColorStop(0, 'rgba(' + tone + ',0)'); g.addColorStop(.5, 'rgba(' + tone + ',' + (m === 2 ? b.a * .6 : b.a) + ')'); g.addColorStop(1, 'rgba(' + tone + ',0)');
          x.fillStyle = g; x.fillRect(px, py, w, h);
        });
        x.filter = 'blur(' + (.9 * k).toFixed(2) + 'px)';
        P.lines.forEach(function (l) {
          var tone = m === 0 ? (l.dark ? '28,12,2' : '255,215,160') : (l.dark ? (m === 1 ? '0,0,0' : '0,0,0') : '255,255,255'), al = m === 0 ? l.al : l.al * (m === 2 ? .8 : .45);
          x.strokeStyle = 'rgba(' + tone + ',' + al + ')'; x.lineWidth = l.lw; x.beginPath();
          for (var X = l.x0; X <= l.x1; X += 14 * k) { var Y = l.y + Math.sin(X * l.f1 + l.p1) * l.a + Math.sin(X * l.f2 + l.p2) * l.a2; if (X === l.x0) x.moveTo(X, Y); else x.lineTo(X, Y); }
          x.stroke();
        });
        x.filter = 'none';
        P.knots.forEach(function (kn) {
          x.save(); x.translate(kn.x, kn.y); x.rotate(kn.rot);
          for (var q = 4; q >= 0; q--) {
            var f = .4 + q * .22; x.beginPath(); x.ellipse(0, 0, kn.rx * f * 1.7, kn.ry * f * 1.7, 0, 0, 6.3);
            if (m === 0) { x.fillStyle = q === 0 ? 'rgba(30,14,4,.85)' : 'rgba(60,32,12,' + (.07 + (4 - q) * .03) + ')'; x.fill(); x.strokeStyle = 'rgba(25,10,2,' + (.18 + (4 - q) * .06) + ')'; x.lineWidth = 1 * k; x.stroke(); }
            else if (m === 1) { x.fillStyle = 'rgba(0,0,0,' + (.1 + (4 - q) * .08) + ')'; x.fill(); }
            else { x.strokeStyle = (q % 2 ? 'rgba(255,255,255,.5)' : 'rgba(0,0,0,.6)'); x.lineWidth = 1.4 * k; x.stroke(); if (q === 0) { x.fillStyle = 'rgba(0,0,0,.7)'; x.fill(); } }
          }
          x.restore();
        });
        P.cracks.forEach(function (pts) { x.strokeStyle = m === 2 ? 'rgba(0,0,0,.9)' : 'rgba(18,8,0,.75)'; x.lineWidth = 1.3 * k; x.beginPath(); pts.forEach(function (p, i) { if (i) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); }); x.stroke(); });
        P.nails.forEach(function (nl) {
          x.beginPath(); x.arc(nl.x, nl.y, 2.6 * k, 0, 6.3); x.fillStyle = m === 0 ? 'rgba(20,12,8,.9)' : m === 1 ? 'rgb(90,90,90)' : 'rgb(230,230,230)'; x.fill();
          if (m === 0) { x.beginPath(); x.arc(nl.x - .7 * k, nl.y - .8 * k, 1 * k, 0, 6.3); x.fillStyle = 'rgba(200,170,140,.6)'; x.fill(); x.beginPath(); x.arc(nl.x, nl.y, 5 * k, 0, 6.3); x.fillStyle = 'rgba(20,8,0,.18)'; x.fill(); }
        });
        // worn edges: dark core at the long edges, a thin light bevel on top, seam at the left end
        var ge = x.createLinearGradient(0, py, 0, py + h), ec = m === 0 ? '8,3,0' : m === 1 ? '255,255,255' : '0,0,0';
        ge.addColorStop(0, 'rgba(' + ec + ',' + (m === 1 ? .0 : .5) + ')'); ge.addColorStop(.07, 'rgba(' + ec + ',0)'); ge.addColorStop(.93, 'rgba(' + ec + ',0)'); ge.addColorStop(1, 'rgba(' + ec + ',' + (m === 1 ? 0 : .6) + ')');
        x.fillStyle = ge; x.fillRect(px, py, w, h);
        if (m !== 1) { x.fillStyle = m === 0 ? 'rgba(255,225,180,.18)' : 'rgba(255,255,255,.7)'; x.fillRect(px, py + 1.5 * k, w, 1.4 * k); x.fillStyle = m === 0 ? 'rgba(0,0,0,.55)' : 'rgba(0,0,0,.85)'; x.fillRect(px, py + h - 2.5 * k, w, 2.5 * k); }
        x.fillStyle = m === 0 ? 'rgba(0,0,0,.7)' : m === 1 ? 'rgb(255,255,255)' : 'rgba(0,0,0,.55)'; x.fillRect(px, py, 2.4 * k, h);
        x.restore();
      });
    });
  }
  for (i = 0; i < rows; i++) {
    var pos = 0, xo = r() * S;
    while (pos < S - 6) {
      var len = Math.min(S - pos, S * (.34 + r() * .6)); if (S - pos - len < S * .14) len = S - pos;
      plank((xo + pos) % S, i * ph, len, ph); pos += len;
    }
  }
  return { c: C, r: R, b: B };
}
function woodMaps(set, rep) {
  var m = { map: ctex(set.c, rep), roughnessMap: ctex(set.r, rep, true), bumpMap: ctex(set.b, rep, true) };
  return m;
}
// rotate a texture a quarter turn (grain runs vertically on posts and door planks)
function quarter(t) { var q = t.clone(); q.needsUpdate = true; q.center.set(.5, .5); q.rotation = Math.PI / 2; return q; }
var WSET = {};
function woodSet(kind) {
  if (WSET[kind]) return WSET[kind];
  var s;
  if (kind === 'floor') s = plankSet(1024, 7, [[92, 52, 34], [104, 60, 38], [80, 46, 31], [112, 68, 44], [72, 42, 28]], 71, { gloss: 36 });
  else s = plankSet(1024, 4, [[84, 56, 38], [94, 62, 40], [72, 47, 32], [102, 68, 44]], 33, { gloss: 8 });
  return (WSET[kind] = s);
}
// warm quartz/marble, 1024 px = 1 m: soft clouds, long feathered veins (blurred, two weights), fine mineral speckle
function stoneTex() {
  var S = 1024, c = cv(S, S), x = c.getContext('2d'), r = rnd(91), i, q;
  x.fillStyle = '#D6CBBB'; x.fillRect(0, 0, S, S);
  function wrap(fn) { [-S, 0, S].forEach(function (ox) { [-S, 0, S].forEach(function (oy) { x.save(); x.translate(ox, oy); fn(); x.restore(); }); }); }
  for (i = 0; i < 70; i++) { var px = r() * S, py = r() * S, rad = 60 + r() * 200, g = x.createRadialGradient(px, py, 0, px, py, rad), hot = r() > .5; g.addColorStop(0, hot ? 'rgba(246,238,224,.20)' : 'rgba(150,128,104,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); wrap(function () { x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }); }
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (i = 0; i < 9; i++) {
    var X0 = r() * S, Y0 = r() * S, ang = r() * 6.28, pts = [[X0, Y0]], len = 14 + Math.floor(r() * 12), wd = .8 + r() * 2.4, dark = r() > .35;
    for (q = 0; q < len; q++) { ang += (r() - .5) * .9; X0 += Math.cos(ang) * (22 + r() * 30); Y0 += Math.sin(ang) * (22 + r() * 30); pts.push([X0, Y0]); }
    [[wd * 5, .05], [wd * 2.2, .1], [wd, dark ? .32 : .4]].forEach(function (p) {
      x.filter = 'blur(' + (p[0] * .7).toFixed(1) + 'px)'; x.lineWidth = p[0]; x.strokeStyle = dark ? 'rgba(108,92,76,' + p[1] + ')' : 'rgba(255,252,244,' + p[1] + ')';
      wrap(function () { x.beginPath(); pts.forEach(function (pt, k) { if (k) x.lineTo(pt[0], pt[1]); else x.moveTo(pt[0], pt[1]); }); x.stroke(); });
    });
    x.filter = 'none';
  }
  for (i = 0; i < 9000; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.16)' : 'rgba(70,52,34,.14)'; x.fillRect(r() * S, r() * S, 1 + r() * 1.6, 1 + r() * 1.6); }
  return ctex(c, [1, 1]);
}
// smooth painted charcoal: flat colour, a very faint large-scale cloud and fine roller grain; one tile = ~3 m
function charcoalTex() {
  var S = 512, c = cv(S, S), x = c.getContext('2d'), r = rnd(17), i;
  x.fillStyle = '#35383B'; x.fillRect(0, 0, S, S);
  for (i = 0; i < 46; i++) {
    var rad = 90 + r() * 170, px = r() * S, py = r() * S, g = x.createRadialGradient(0, 0, 0, 0, 0, rad); g.addColorStop(0, r() > .5 ? 'rgba(96,100,104,.05)' : 'rgba(8,10,12,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    [-S, 0, S].forEach(function (ox) { [-S, 0, S].forEach(function (oy) { x.save(); x.translate(px + ox, py + oy); x.fillStyle = g; x.fillRect(-rad, -rad, rad * 2, rad * 2); x.restore(); }); });
  }
  for (i = 0; i < 5000; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.018)' : 'rgba(0,0,0,.03)'; x.fillRect(r() * S, r() * S, 2, 2); }
  return ctex(c, [.34, .34]);
}
function subwayTex() {
  var c = cv(512, 256), x = c.getContext('2d'), r = rnd(23), i, j;
  x.fillStyle = '#B7AA95'; x.fillRect(0, 0, 512, 256);
  for (j = 0; j < 4; j++) for (i = -1; i < 4; i++) {
    var X = i * 128 + (j % 2 ? 64 : 0), v = 238 + Math.floor(r() * 12);
    x.fillStyle = 'rgb(' + v + ',' + (v - 7) + ',' + (v - 20) + ')'; rrect(x, X + 3, j * 64 + 3, 122, 58, 5); x.fill();
    var g = x.createLinearGradient(0, j * 64, 0, j * 64 + 64); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(120,100,70,.12)'); x.fillStyle = g; x.fillRect(X + 3, j * 64 + 3, 122, 58);
  }
  return ctex(c, [1, 1]);
}
// placeholder running-bond brick (replaced by tex/brick_*.jpg); bump variant draws the mortar as the low part
function brickTex(bump) {
  var c = cv(256, 256), x = c.getContext('2d'), r = rnd(bump ? 8 : 9), i, j;
  x.fillStyle = bump ? '#202020' : '#6E675E'; x.fillRect(0, 0, 256, 256);
  for (j = 0; j < 8; j++) for (i = -1; i < 3; i++) {
    var X = i * 128 + (j % 2 ? 64 : 0), v = 150 + Math.floor(r() * 50);
    x.fillStyle = bump ? 'rgb(' + (190 + Math.floor(r() * 40)) + ',190,190)' : 'rgb(' + v + ',' + Math.round(v * .55) + ',' + Math.round(v * .4) + ')'; x.fillRect(X + 3, j * 32 + 3, 122, 26);
  }
  var t = ctex(c, [1, 1], !!bump); return t;
}
// anisotropic-looking brushing: long horizontal streaks of noise as a roughness map (g channel)
function brushedRough() {
  var c = cv(512, 128), x = c.getContext('2d'), r = rnd(77), i;
  x.fillStyle = 'rgb(120,120,120)'; x.fillRect(0, 0, 512, 128);
  for (i = 0; i < 900; i++) { var v = 70 + Math.floor(r() * 150), y = r() * 128, l = 80 + r() * 380, x0 = r() * 512; x.strokeStyle = 'rgba(' + v + ',' + v + ',' + v + ',' + (.18 + r() * .3) + ')'; x.lineWidth = .7 + r() * 1.3; x.beginPath(); x.moveTo(x0, y); x.lineTo(x0 + l, y + (r() - .5) * 1.2); x.stroke(); x.beginPath(); x.moveTo(x0 - 512, y); x.lineTo(x0 + l - 512, y + (r() - .5) * 1.2); x.stroke(); }
  return ctex(c, [1, 1], true);
}
function brushedTex() {
  var c = cv(256, 256), x = c.getContext('2d'), r = rnd(55), i;
  x.fillStyle = '#9A9FA4'; x.fillRect(0, 0, 256, 256);
  for (i = 0; i < 700; i++) { var v = 120 + Math.floor(r() * 110); x.strokeStyle = 'rgba(' + v + ',' + v + ',' + (v + 4) + ',' + (.1 + r() * .25) + ')'; x.lineWidth = .6 + r(); var Y = r() * 256; x.beginPath(); x.moveTo(0, Y); x.lineTo(256, Y + (r() - .5) * 2); x.stroke(); }
  return ctex(c, [1, 1]);
}

// ---------- fieldstone / limestone masonry (round 15): coursed blocks, one tile = 2.4 m, 8 courses, staggered joints, mortar lines ----------
var STONE_PAL = [[1.0, .96, .88], [.93, .9, .85], [1.0, .91, .78], [.88, .85, .8], [.97, .89, .8], [.84, .8, .74], [1.0, .94, .84]];
function stoneLayout() {
  var rr = rnd(4141), rows = 8, lay = [], row, i;
  for (row = 0; row < rows; row++) {
    var cuts = [], pos = rr() * .5, segs = [];
    while (pos < 2.4 + .01) { cuts.push(pos); pos += .42 + rr() * .5; }
    var first = cuts[0], n = cuts.length, row0 = [];
    for (i = 0; i < n; i++) { var a = cuts[i], b = i + 1 < n ? cuts[i + 1] : first + 2.4; segs.push({ a: a, b: b, pal: STONE_PAL[Math.floor(rr() * STONE_PAL.length)], ox: rr(), oy: rr(), tone: .9 + rr() * .2 }); }
    lay.push({ y0: row / rows, y1: (row + 1) / rows, segs: segs });
  }
  return lay;
}
var STL = null;
function stoneLay() { return STL || (STL = stoneLayout()); }
// draws every block of the layout through fn(x0,y0,w,h,seg,row) in pixel space (wraps horizontally)
function eachBlock(N, fn) {
  stoneLay().forEach(function (L, ri) {
    var y0 = L.y0 * N, y1 = L.y1 * N;
    L.segs.forEach(function (sg) {
      var a = sg.a / 2.4 * N, b = sg.b / 2.4 * N;
      [-N, 0, N].forEach(function (o) { if (b + o < 0 || a + o > N) return; fn(a + o, y0, b - a, y1 - y0, sg, ri); });
    });
  });
}
function stoneBlockTex(bump) {
  var N = 512, c = cv(N, N), x = c.getContext('2d'), r = rnd(bump ? 5 : 6), mw = 3;
  x.fillStyle = bump ? '#161616' : '#5C5246'; x.fillRect(0, 0, N, N);
  eachBlock(N, function (px, py, w, h, sg) {
    var m = sg.tone, col = [Math.round(205 * sg.pal[0] * m), Math.round(190 * sg.pal[1] * m), Math.round(165 * sg.pal[2] * m)];
    x.fillStyle = bump ? 'rgb(' + Math.round(170 + r() * 60) + ',170,170)' : 'rgb(' + col.join(',') + ')'; x.fillRect(px + mw, py + mw, w - mw * 2, h - mw * 2);
    if (!bump) for (var i = 0; i < 70; i++) { x.fillStyle = r() > .5 ? 'rgba(255,248,230,.14)' : 'rgba(70,56,40,.14)'; x.fillRect(px + mw + r() * (w - 8), py + mw + r() * (h - 8), 1 + r() * 3, 1 + r() * 2); }
  });
  return ctex(c, [1 / 2.4, 1 / 2.4], !!bump);
}
// the real thing: every block is a crop of the concrete photo (random offset), tinted from the limestone palette, separated by dark recessed mortar of varying width
function stoneBlocks(set, spec) {
  var N = window.WCQ >= 1 ? 2048 : 1024, out = Object.assign({}, set), mpp = N / spec.tile[0], src = 1.0 * mpp;
  delete out.ao;
  var rm = rnd(909);
  ['map', 'normal', 'rough'].forEach(function (k) {
    var im = set[k] && set[k].image; if (!im) return;
    var c = cv(N, N), x = c.getContext('2d'), pat = x.createPattern(im, 'repeat'), sc = src / im.width, mwp = Math.max(3, N / 240);
    x.fillStyle = k === 'map' ? '#40362C' : k === 'normal' ? '#8080ff' : '#fff'; x.fillRect(0, 0, N, N);
    eachBlock(N, function (px, py, w, h, sg, ri) {
      var mw = mwp * (.7 + ((px * 7 + py * 3) % 5) / 5 * .7), ox = sg.ox * im.width, oy = sg.oy * im.height, rx = px + mw, ry = py + mw, rw = w - mw * 2, rh = h - mw * 2;
      x.save(); x.beginPath(); x.rect(rx, ry, rw, rh); x.clip();
      x.translate(rx - ox * sc, ry - oy * sc); x.scale(sc, sc); x.fillStyle = pat; x.fillRect(ox, oy, rw / sc + 2, rh / sc + 2);
      x.restore();
      if (k === 'map') {
        // the photo is a dull grey: lift it to limestone, then tint per block
        x.globalCompositeOperation = 'screen'; x.fillStyle = 'rgb(' + Math.round(118 * sg.pal[0]) + ',' + Math.round(104 * sg.pal[1]) + ',' + Math.round(84 * sg.pal[2]) + ')'; x.fillRect(rx, ry, rw, rh);
        x.globalCompositeOperation = 'multiply'; var v = Math.min(255, 255 * sg.tone * 1.0); x.fillStyle = 'rgb(' + Math.round(v * sg.pal[0]) + ',' + Math.round(v * sg.pal[1]) + ',' + Math.round(v * sg.pal[2]) + ')'; x.fillRect(rx, ry, rw, rh);
        x.globalCompositeOperation = 'source-over';
        var g = x.createLinearGradient(0, ry, 0, ry + rh); g.addColorStop(0, 'rgba(0,0,0,.28)'); g.addColorStop(.12, 'rgba(0,0,0,0)'); g.addColorStop(.85, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = g; x.fillRect(rx, ry, rw, rh);
        var gx = x.createLinearGradient(rx, 0, rx + rw, 0); gx.addColorStop(0, 'rgba(0,0,0,.2)'); gx.addColorStop(.06, 'rgba(0,0,0,0)'); gx.addColorStop(.94, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,.2)'); x.fillStyle = gx; x.fillRect(rx, ry, rw, rh);
      } else if (k === 'normal') {
        x.fillStyle = 'rgb(128,205,255)'; x.fillRect(rx, ry + rh - 3, rw, 3); x.fillStyle = 'rgb(128,50,255)'; x.fillRect(rx, ry, rw, 3);
        x.fillStyle = 'rgb(55,128,255)'; x.fillRect(rx, ry, 3, rh); x.fillStyle = 'rgb(205,128,255)'; x.fillRect(rx + rw - 3, ry, 3, rh);
      }
    });
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; t.encoding = k === 'map' ? THREE.sRGBEncoding : THREE.LinearEncoding;
    out[k] = t;
  });
  return out;
}
// painted sage: a flat colour with a fine brush grain and a faint cloud, so the doors do not look like plastic
function paintTex(bump) {
  var S = 256, c = cv(S, S), x = c.getContext('2d'), r = rnd(bump ? 61 : 62), i;
  x.fillStyle = bump ? '#808080' : '#76866A'; x.fillRect(0, 0, S, S);
  for (i = 0; i < 160; i++) { var v = bump ? 118 + Math.floor(r() * 24) : 0, yy = r() * S; x.strokeStyle = bump ? 'rgba(' + v + ',' + v + ',' + v + ',.25)' : (r() > .5 ? 'rgba(210,225,200,.035)' : 'rgba(40,56,40,.04)'); x.lineWidth = .8 + r() * 1.4; x.beginPath(); x.moveTo(r() * S * .3, yy); x.lineTo(S * (.5 + r() * .5), yy + (r() - .5) * 2); x.stroke(); }
  if (!bump) for (i = 0; i < 12; i++) { var rad = 60 + r() * 100, gx = r() * S, gy = r() * S, g = x.createRadialGradient(gx, gy, 0, gx, gy, rad); g.addColorStop(0, r() > .5 ? 'rgba(255,255,240,.05)' : 'rgba(0,20,0,.06)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(gx - rad, gy - rad, rad * 2, rad * 2); }
  return ctex(c, [1 / .5, 1 / .5], !!bump);
}
// cork stopper / bark: warm tan with dark pits (placeholder until tex/cork arrives)
function corkTex(bump) {
  var S = 128, c = cv(S, S), x = c.getContext('2d'), r = rnd(bump ? 7 : 8), i;
  x.fillStyle = bump ? '#909090' : '#C79A62'; x.fillRect(0, 0, S, S);
  for (i = 0; i < 500; i++) { var rd = .6 + r() * 2.2; x.fillStyle = bump ? (r() > .5 ? '#3a3a3a' : '#d0d0d0') : (r() > .55 ? 'rgba(92,58,28,.7)' : 'rgba(236,200,150,.55)'); x.beginPath(); x.arc(r() * S, r() * S, rd, 0, 6.3); x.fill(); }
  return ctex(c, [7, 7], !!bump);
}
function pbr(p) {
  p = Object.assign({}, p); var col = p.color, em = p.emissive; delete p.color; delete p.emissive;
  var m = new THREE.MeshStandardMaterial(p);
  if (col !== undefined) { m.color.set(col); m.color.convertSRGBToLinear(); }
  if (em !== undefined) { m.emissive.set(em); m.emissive.convertSRGBToLinear(); }
  return m;
}
// coarse jute: a visible warp/weft grid of slubby threads (colour + height), tiled
function burlapTex(bump) {
  var S = 256, c = cv(S, S), x = c.getContext('2d'), r = rnd(bump ? 11 : 12), i, n = 28, st = S / n;
  x.fillStyle = bump ? '#505050' : '#9C8660'; x.fillRect(0, 0, S, S);
  for (i = 0; i < n; i++) {
    var v = .9 + r() * .2;
    x.fillStyle = bump ? 'rgba(' + Math.round(150 + r() * 80) + ',150,150,.9)' : 'rgba(' + Math.round(196 * v) + ',' + Math.round(176 * v) + ',' + Math.round(136 * v) + ',.88)'; x.fillRect(0, i * st + 1, S, st - 2);
    v = .9 + r() * .2;
    x.fillStyle = bump ? 'rgba(' + Math.round(130 + r() * 90) + ',130,130,.8)' : 'rgba(' + Math.round(190 * v) + ',' + Math.round(168 * v) + ',' + Math.round(128 * v) + ',.8)'; x.fillRect(i * st + 1, 0, st - 2, S);
  }
  for (i = 0; i < 400; i++) { x.strokeStyle = bump ? 'rgba(255,255,255,.18)' : 'rgba(' + (r() > .5 ? '70,48,20' : '255,240,200') + ',.2)'; x.lineWidth = .8; var a = r() * S, b2 = r() * S, l = 6 + r() * 20; x.beginPath(); if (r() > .5) { x.moveTo(a, b2); x.lineTo(a + l, b2); } else { x.moveTo(a, b2); x.lineTo(a, b2 + l); } x.stroke(); }
  return ctex(c, [1, 1], !!bump);
}
function grainTex() {
  var c = cv(64, 64), x = c.getContext('2d'), r = rnd(5);
  x.fillStyle = '#E8E8E8'; x.fillRect(0, 0, 64, 64);
  for (var i = 0; i < 420; i++) { var v = 150 + Math.floor(r() * 105); x.fillStyle = 'rgb(' + v + ',' + v + ',' + v + ')'; x.fillRect(r() * 64, r() * 64, 2.5, 2.5); }
  return ctex(c, [3, 2]);
}
function radialTex(stops, size) {
  var c = cv(size, size), x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
  x.fillStyle = g; x.fillRect(0, 0, size, size);
  return ctex(c);
}
// the home screen's pantry door, drawn flat: same planks, gold inset line, lettering
var DOOR_W = 1.04, DOOR_H = 2.52;
function drawDoor(c) {
  var W = c.width, H = c.height, x = c.getContext('2d'), k = W / 182, ppm = W / DOOR_W, img = woodSet('shelf').c, a, b;
  x.fillStyle = '#3a2416'; x.fillRect(0, 0, W, H);
  x.save(); x.rotate(Math.PI / 2); x.translate(0, -W);
  if (REAL.shelf) {
    var im = REAL.shelf, tl = TEX.shelfWood.tile;   // one crop of the photo (same world scale as the shelves), grain running up the door
    x.drawImage(im, im.width * .12, im.height * .06, Math.min(im.width * .86, DOOR_H / tl[0] * im.width), Math.min(im.height * .9, DOOR_W / tl[1] * im.height), 0, 0, H, W);
    x.globalCompositeOperation = 'multiply'; x.fillStyle = '#A08674'; x.fillRect(0, 0, H, W); x.globalCompositeOperation = 'source-over';
  } else for (a = 0; a < H; a += ppm) for (b = 0; b < W; b += ppm) x.drawImage(img, a, b, ppm, ppm);
  x.restore();
  for (var i = 1; i < 4; i++) { x.fillStyle = 'rgba(10,4,0,.55)'; x.fillRect(i * W / 4 - 1.2 * k, 0, 2.4 * k, H); }
  var sh = x.createLinearGradient(0, 0, W, H * .45); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(.48, 'rgba(255,255,255,.1)'); sh.addColorStop(.6, 'rgba(255,255,255,0)');
  x.fillStyle = sh; x.fillRect(0, 0, W, H * .44);
  function arch(i) { var r = W / 2 - i; x.beginPath(); x.moveTo(i, H); x.lineTo(i, W / 2); x.arc(W / 2, W / 2, r, Math.PI, 0, false); x.lineTo(W - i, H); }
  arch(3 * k); x.strokeStyle = '#1b1d20'; x.lineWidth = 7 * k; x.stroke();
  arch(14 * k); x.strokeStyle = 'rgba(20,8,0,.5)'; x.lineWidth = 3 * k; x.stroke();
  arch(16 * k); x.strokeStyle = 'rgba(233,180,90,.5)'; x.lineWidth = 1.4 * k; x.stroke();
  // brass plate
  var pw = 92 * k, ph = 30 * k, px = W / 2 - pw / 2, py = H * .4;
  var g = x.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, '#F2D98B'); g.addColorStop(.5, '#C9962E'); g.addColorStop(1, '#8E641A');
  x.fillStyle = g; rrect(x, px, py, pw, ph, 5 * k); x.fill(); x.strokeStyle = '#4A3008'; x.lineWidth = 2 * k; x.stroke();
  [[px + 7 * k, py + ph / 2], [px + pw - 7 * k, py + ph / 2]].forEach(function (p) { x.beginPath(); x.arc(p[0], p[1], 2.2 * k, 0, 6.3); x.fillStyle = '#5A3A08'; x.fill(); });
  x.font = '700 ' + Math.round(18 * k) + 'px "Reem Kufi", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillStyle = 'rgba(255,240,190,.5)'; x.fillText('Kitchen', W / 2, py + ph / 2 + 1.2 * k);
  x.fillStyle = '#3A2406'; x.fillText('Kitchen', W / 2, py + ph / 2);
}
function spillTex() {
  var c = cv(128, 256), x = c.getContext('2d');
  x.save(); x.scale(1, 2);
  var g = x.createRadialGradient(64, 0, 0, 64, 0, 64);
  g.addColorStop(0, 'rgba(255,214,130,1)'); g.addColorStop(.45, 'rgba(255,196,100,.45)'); g.addColorStop(1, 'rgba(255,180,80,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.restore();
  return ctex(c);
}

// ---------- labels and tickets ----------
function wrapLines(x, text, maxW) {
  var words = String(text).split(' '), lines = [], cur = '';
  words.forEach(function (w) {
    var t = cur ? cur + ' ' + w : w;
    if (x.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  });
  if (cur) lines.push(cur);
  return lines;
}
// kraft paper name label: ONE font size per container class; the text only shrinks when a single word would not fit; two lines at most
var PPM = 2600;
function kraftBG(x, W, H) {
  var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#F0DBAA'); g.addColorStop(1, '#DDBE86');
  x.fillStyle = g; rrect(x, 2, 2, W - 4, H - 4, Math.round(H * .08)); x.fill();
  var i, r = rnd(W + H);
  for (i = 0; i < 220; i++) { x.fillStyle = 'rgba(' + (r() > .5 ? '120,84,40' : '255,240,200') + ',' + (.05 + r() * .09).toFixed(2) + ')'; x.fillRect(r() * W, r() * H, 1 + r() * 7, 1); }
  x.strokeStyle = '#7A5426'; x.lineWidth = Math.max(2, H * .02); rrect(x, 2, 2, W - 4, H - 4, Math.round(H * .08)); x.stroke();
  x.strokeStyle = 'rgba(122,84,38,.55)'; x.lineWidth = Math.max(1.5, H * .012); rrect(x, H * .06, H * .06, W - H * .12, H - H * .12, Math.round(H * .05)); x.stroke();
}
// slate tag: a slate crop (the photo once it is in, a dark grey wash until then), a thin oak frame, a brass eyelet for the twine
function slateBG(x, W, H) {
  var im = REAL.slate;
  if (im) x.drawImage(im, 0, 0, im.width, im.height, 0, 0, W, H);
  else { var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#45464A'); g.addColorStop(1, '#2C2D30'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  x.fillStyle = 'rgba(30,32,36,.18)'; x.fillRect(0, 0, W, H);
  var fw = Math.max(3, H * .06); x.strokeStyle = '#9C6E40'; x.lineWidth = fw; x.strokeRect(fw / 2, fw / 2, W - fw, H - fw);
  x.strokeStyle = 'rgba(40,22,8,.6)'; x.lineWidth = Math.max(1, fw * .2); x.strokeRect(fw, fw, W - fw * 2, H - fw * 2);
  var ey = H * .17, er = H * .055; x.fillStyle = '#C9962E'; x.beginPath(); x.arc(W / 2, ey, er * 1.6, 0, 6.3); x.fill(); x.fillStyle = '#1A1A1C'; x.beginPath(); x.arc(W / 2, ey, er, 0, 6.3); x.fill();
}
function drawLabel(c, text, fpx, style) {
  var x = c.getContext('2d'), W = c.width, H = c.height, sl = style === 'slate';
  x.clearRect(0, 0, W, H);
  if (sl) slateBG(x, W, H); else kraftBG(x, W, H);
  var fs = Math.max(18, fpx), lines = [text], maxW = W * (sl ? .82 : .84), room = sl ? .6 : .76;
  for (; fs > 14; fs -= 2) {
    x.font = '900 ' + fs + 'px Nunito, sans-serif';
    lines = wrapLines(x, text, maxW);
    var wide = false; lines.forEach(function (l) { if (x.measureText(l).width > maxW) wide = true; });
    if (lines.length <= 2 && !wide && fs * lines.length * 1.1 < H * room) break;
  }
  var ink = sl ? '#F6F2E6' : '#220E02';
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = Math.max(1.5, fs * (sl ? .03 : .06)); x.strokeStyle = ink;
  var yc = sl ? H * .6 : H / 2, y0 = yc - (lines.length - 1) * fs * .55;
  lines.forEach(function (l, i) { x.strokeText(l, W / 2, y0 + i * fs * 1.1 + fs * .04); x.fillText(l, W / 2, y0 + i * fs * 1.1 + fs * .04); });
  if (sl) { var r = rnd(W * 7 + H); x.fillStyle = 'rgba(60,62,66,.35)'; for (var i = 0; i < W * H / 260; i++) x.fillRect(r() * W, H * .3 + r() * H * .62, 1 + r() * 2, 1); }   // chalk grain
}
// physical label size w x h (metres) and the class font size fm (metres): same class = same type size, whatever the item
function labelMat(it, w, h, fm, style) {
  var key = 'L' + it.id, e = texCache[key];
  if (!e) {
    e = texCache[key] = { id: it.id, c: null, t: null, w: w, h: h, fm: fm, style: style || null, text: it.tag || it.name, fpx: Math.round(fm * PPM), m: new THREE.MeshLambertMaterial({ emissive: style === 'slate' ? 0x3a3a3a : 0x2a2418 }) };
    e.m.lab = e;
    // the canvas is made on first use: shelf items that are only drawn in the baked far view never need one
    e.wake = function () {
      if (e.c) return;
      e.c = cv(Math.round(w * PPM), Math.round(h * PPM)); drawLabel(e.c, e.text, e.fpx, e.style);
      e.t = ctex(e.c); e.m.map = e.t; e.m.needsUpdate = true; labels.push(e);
    };
    if (!lazyNow) e.wake();
  }
  return e.m;
}
// quantity tickets: ONE physical size, ONE canvas, ONE font size for every item in the room. Long units are abbreviated, never shrunk.
var TCW = 320, TCH = 136, TKW = .09, TKH = TKW * TCH / TCW, TKF = 0, TKREF = ['10.8 kg', '1500 g', '18 eggs', '1 1/2 bn', '1 1/2 pk', '4 btl', '0.25 L', '100 pcs'];
function tkText(it) {
  var a = it.amount, w, f;
  if (it.type === 'eggs') return Math.round(a) + ' eggs';
  if (it.type === 'meat') return fracStr(a) + ' pk';
  if (it.type === 'herb') return fracStr(a) + ' bn';
  if (it.type === 'crate') return Math.round(a) + ' btl';
  if (it.shape === 'roll') return Math.round(a) + ' rl';
  if (it.type === 'bag' && it.count) return Math.round(a) + ' pk';
  if (it.type === 'jug') return (Math.round(a / 100) / 10) + ' L';
  return qty(it);
}
function tkFont(x) {
  if (TKF) return TKF;
  var fs = 66, mx;
  do { x.font = '900 ' + fs + 'px Nunito, sans-serif'; mx = 0; TKREF.forEach(function (t) { mx = Math.max(mx, x.measureText(t).width); }); fs -= 2; } while (mx > TCW - 56 && fs > 22);
  return (TKF = fs + 2);
}
function sizeTk(tk, sc) { tk.scale.set(TKW * (sc || 1), TKH * (sc || 1), 1); }
function ticketTex(obj) {
  if (!obj.tk) { obj.tk = { c: cv(TCW, TCH), key: '' }; obj.tk.t = ctex(obj.tk.c); }
  return obj.tk;
}
// shelf-edge plate: the item's name big on two lines, the amount smaller below; cream with near-black ink (red when low)
function paintPlate(x, it) {
  var low = isLow(it), txt = tkText(it), name = it.tag || it.name, g = x.createLinearGradient(0, 0, 0, TCH), fs, lines, one, gf = 34, k;
  x.clearRect(0, 0, TCW, TCH);
  if (low) { g.addColorStop(0, '#E5503E'); g.addColorStop(1, '#B62E22'); } else { g.addColorStop(0, '#FBF1D4'); g.addColorStop(1, '#EDD6A0'); }
  x.fillStyle = g; rrect(x, 3, 3, TCW - 6, TCH - 6, 16); x.fill();
  x.strokeStyle = low ? '#6E150E' : '#7A5426'; x.lineWidth = 6; x.stroke();
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  for (fs = 50; fs >= 22; fs -= 2) {
    x.font = '900 ' + fs + 'px Nunito, sans-serif'; lines = wrapLines(x, name, TCW - 34);
    var wide = false; lines.forEach(function (l) { if (x.measureText(l).width > TCW - 34) wide = true; });
    if (!wide && lines.length <= 2 && lines.length * fs * 1.04 + gf + 14 <= TCH - 10) break;
  }
  x.fillStyle = low ? '#FFF7EC' : '#1E0F03';
  var blockH = TCH - gf - 20, y0 = 12 + blockH / 2 - (lines.length - 1) * fs * .52;
  lines.forEach(function (l, i) { x.fillText(l, TCW / 2, y0 + i * fs * 1.04); });
  x.font = '800 ' + gf + 'px Nunito, sans-serif'; x.fillStyle = low ? '#FFE3D0' : '#6A3E0C'; x.fillText(txt, TCW / 2, TCH - gf / 2 - 11);
}
function paintTicket(x, it, pl) {   // draws one ticket into a 320 x 136 area at the current origin
  if (pl) { paintPlate(x, it); return; }
  var low = isLow(it), txt = tkText(it), fs = tkFont(x);
  x.clearRect(0, 0, TCW, TCH);
  var g = x.createLinearGradient(0, 0, 0, TCH);
  if (low) { g.addColorStop(0, '#E5503E'); g.addColorStop(1, '#B62E22'); } else { g.addColorStop(0, '#FFE8B0'); g.addColorStop(1, '#F0B84A'); }
  x.fillStyle = g; rrect(x, 4, 4, TCW - 8, TCH - 8, 22); x.fill();
  x.strokeStyle = low ? '#7A1A12' : '#A87618'; x.lineWidth = 6; x.stroke();
  x.font = '900 ' + fs + 'px Nunito, sans-serif';
  x.fillStyle = low ? '#FFF6E8' : '#3A210A'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(txt, TCW / 2, TCH / 2 + 3);
}
function drawTicket(obj) {
  var it = obj.it, low = isLow(it), txt = tkText(it);
  if (!obj.awake) {   // baked far view: only remember that the zone's atlas is out of date
    var fk = txt + (low ? '!' : '') + (obj.pl ? 'p' : '') + Math.round(Math.min(2, obj.ratio()) * 60);
    if (obj.farKey !== fk) { obj.farKey = fk; var zf = zones[it.place === 'fridge' ? zoneOf(fgOf(it)) : it.group]; if (zf && zf.far) zf.far.dirty = true; }
    return;
  }
  var k = txt + (low ? '!' : '') + (obj.pl ? 'p' : '') + TKF;
  var tk = ticketTex(obj);
  if (tk.key === k) return;
  var x = tk.c.getContext('2d');
  paintTicket(x, it, obj.pl);
  tk.key = k;
  tk.t.needsUpdate = true;
}
