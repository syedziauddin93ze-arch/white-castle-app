/* 3D engine core: renderer vars, PBR plumbing, photo-texture loaders.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

var scene, camera, renderer, canvas, host, lantern, lampLight, roomG, objs = [], byItem = {}, hits = [], hitsF = [], zonePts = {}, homeHits = [];
var dirty = true, lastRender = 0, lastTs = 0, cw = 0, ch = 0, M = {}, G = {}, texCache = {}, labels = [], raycaster, ndc, inputDone = false;
var BASEZ = -.55, EYE = 1.55, RH = 3.0, DZ = 1.0, CH = 3.4, REC = .4, SPL = .09, FRONT = 2.6, LOWQ = !!window.WCMOBILE;
var D2R = Math.PI / 180;

function cv(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctex(c, rep, lin) {
  var t = new THREE.CanvasTexture(c);
  t.anisotropy = ANISO; if (!lin) t.encoding = THREE.sRGBEncoding;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  return t;
}
function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function rnd(seed) { var s = seed; return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
function rrect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// ---------- PBR plumbing: Lambert/Phong requests become MeshStandardMaterial, hex colours are read as sRGB ----------
var ANISO = 4;
function shimMaterials() {
  if (THREE.__pbr) return; THREE.__pbr = 1;
  var S = THREE.MeshStandardMaterial, B = THREE.MeshBasicMaterial;
  function std(p, lam) {
    p = Object.assign({}, p || {});
    var sh = p.shininess, col = p.color, em = p.emissive;
    delete p.specular; delete p.shininess; delete p.color; delete p.emissive;
    if (p.roughness === undefined) p.roughness = lam ? .9 : clamp(1 - Math.sqrt((sh === undefined ? 30 : sh) / 150), .08, .95);
    var m = new S(p);
    if (col !== undefined) { m.color.set(col); m.color.convertSRGBToLinear(); }
    if (em !== undefined) { m.emissive.set(em); m.emissive.convertSRGBToLinear(); }
    return m;
  }
  THREE.MeshLambertMaterial = function (p) { return std(p, true); };
  THREE.MeshPhongMaterial = function (p) { return std(p, false); };
  THREE.MeshBasicMaterial = function (p) {
    p = Object.assign({}, p || {}); var col = p.color; delete p.color;
    var m = new B(p); if (col !== undefined) { m.color.set(col); m.color.convertSRGBToLinear(); } return m;
  };
}
function lin(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }

// ---------- photo textures: registry-driven loaders (Round 7) ----------
var REAL = { sets: {}, shelf: null, fade: 0 }, TLOAD = null, XCACHE = {}, SACKM = [];
var SUFFIX = { map: 'Color', normal: 'NormalGL', rough: 'Roughness', bump: 'Displacement', ao: 'AmbientOcclusion', metal: 'Metalness' };
var SLOT = { map: 'map', normal: 'normalMap', rough: 'roughnessMap', bump: 'bumpMap', metal: 'metalnessMap', ao: 'aoMap' };
var SFX_KEY = { Color: 'map', NormalGL: 'normal', Roughness: 'rough', Displacement: 'bump', AmbientOcclusion: 'ao', Metalness: 'metal' };
function tLoad(url, ok, bad) {
  try { if (!TLOAD) TLOAD = new THREE.TextureLoader(); TLOAD.load(url, ok, undefined, function () { if (bad) bad(); }); } catch (e) { if (bad) bad(); }
}
// files {map,bump,rough,normal,metal,ao: url}; done(set|null) once every request settled; failures are silent no-ops
function loadSet(files, done) {
  var keys = Object.keys(files).filter(function (k) { return files[k]; }), left = keys.length, set = {}, got = 0, ck = keys.map(function (k) { return files[k]; }).join(',');
  if (!left) { done(null); return; }
  if (REAL.sets[ck]) { var c = REAL.sets[ck]; if (c.set !== undefined) done(c.set); else c.q.push(done); return; }
  var ent = REAL.sets[ck] = { set: undefined, q: [done] };
  function fin() { if (--left === 0) { ent.set = got ? set : null; ent.q.forEach(function (fn) { fn(ent.set); }); ent.q = []; } }
  keys.forEach(function (k) {
    tLoad(files[k], function (t) { t.anisotropy = ANISO; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = k === 'map' ? THREE.sRGBEncoding : THREE.LinearEncoding; set[k] = t; got++; fin(); }, fin);
  });
}
// generic ambientCG-style loader: <dir>/<name>_Color|NormalGL|Roughness|Displacement|AmbientOcclusion|Metalness.<ext>; returns a MeshStandardMaterial
// that fills in as files arrive (missing files are no-ops). opts: ext, roughness, metalness, bumpScale, done(set, material)
function loadMaterialSet(dir, name, opts) {
  opts = opts || {}; var ext = opts.ext || 'jpg', files = {};
  Object.keys(SUFFIX).forEach(function (k) { if (!opts.maps || opts.maps.indexOf(SUFFIX[k]) >= 0) files[k] = dir + '/' + name + '_' + SUFFIX[k] + '.' + ext; });   // opts.maps: only request files that exist (no 404 noise)
  var m = new THREE.MeshStandardMaterial({ roughness: opts.roughness == null ? 1 : opts.roughness, metalness: opts.metalness || 0 });
  loadSet(files, function (set) {
    if (set) {
      Object.keys(set).forEach(function (k) { if (SLOT[k]) m[SLOT[k]] = set[k]; });
      if (set.bump && !set.normal) m.bumpScale = opts.bumpScale == null ? 1 : opts.bumpScale;
      if (set.metal) m.metalness = 1;
      m.needsUpdate = true;
    }
    if (opts.done) opts.done(set, m);
  });
  return m;
}
// a transformed copy of a loaded texture in world-metre UV space (every map of one material must share the same transform in r128)
function xf(t, k, o) {
  var key = t.uuid + '|' + (o.tile || [1, 1]) + '|' + (o.rot ? 1 : 0) + '|' + (o.off || '') + '|' + k, c = XCACHE[key];
  if (c) return c;
  c = XCACHE[key] = t.clone(); c.needsUpdate = true; c.wrapS = c.wrapT = THREE.RepeatWrapping; c.anisotropy = ANISO;
  var tl = o.tile || [1, 1];
  if (o.rot) { c.center.set(.5, .5); c.rotation = Math.PI / 2; c.repeat.set(1 / tl[1], 1 / tl[0]); } else c.repeat.set(1 / tl[0], 1 / tl[1]);
  if (o.off) c.offset.set(o.off[0], o.off[1]);
  return c;
}
// put a loaded set on a list of target materials; targets {m, tile, rot, off, tint, bumpScale, rough}
// every geometry needs uv2 (a copy of uv) for aoMap in r128
function addUV2(root) {
  root.traverse(function (o) { var g = o.geometry; if (g && g.attributes && g.attributes.uv && !g.attributes.uv2) g.setAttribute('uv2', new THREE.BufferAttribute(g.attributes.uv.array, 2)); });
}
function adopt(targets, set, base) {
  targets.forEach(function (tg) {
    var o = Object.assign({}, base, tg), m = o.m;
    ['map', 'normal', 'rough', 'bump', 'metal', 'ao'].forEach(function (k) {
      var use = set[k] && !(k === 'bump' && set.normal);
      if (use) m[SLOT[k]] = xf(set[k], k, o); else if (!o.keep) m[SLOT[k]] = null;
    });
    if (o.tint != null && m.color) { if (typeof o.tint === 'number') { m.color.set(o.tint); m.color.convertSRGBToLinear(); } else m.color.setRGB(o.tint[0], o.tint[1], o.tint[2]); }
    if (o.bumpScale != null) m.bumpScale = o.bumpScale;
    if (o.nscale != null && m.normalScale) m.normalScale.set(o.nscale, o.nscale);   // NormalGL: no Y flip needed
    if (o.rough != null && m.roughness !== undefined) m.roughness = o.rough;
    if (set.metal) m.metalness = o.metalness != null ? o.metalness : 1;
    if (o.after) o.after(set, o);
    m.needsUpdate = true;
  });
  dirty = true; shadowDirty = true;
}
// reclaimed-plank floor composed from one wide-grain photo: 14 cm planks, random grain offset per plank and per board piece, butt joints, tone variation, dark seams
function plankFloor(set, spec) {
  var N = window.WCQ >= 1 ? 2048 : 1024, tl = spec.tile, mpp = N / tl[0], src = 1.0 * mpp, rows = Math.round(tl[1] / spec.planks), ph = N / rows, rr = rnd(77), out = Object.assign({}, set), lay = [], row, i;
  for (row = 0; row < rows; row++) {
    var nj = 1 + Math.floor(rr() * 2), cuts = [], rowTone = .86 + rr() * .2, segs = [];
    for (i = 0; i < nj; i++) cuts.push(rr() * N); cuts.sort(function (a, b) { return a - b; }); cuts = [0].concat(cuts, [N]);
    for (i = 0; i < cuts.length - 1; i++) segs.push({ xa: Math.round(cuts[i]), xb: Math.round(cuts[i + 1]), ox: rr(), oy: rr(), tone: rowTone * (.9 + rr() * .2), g: .95 + rr() * .05, b: .9 + rr() * .08 });
    lay.push({ cuts: cuts, segs: segs, y0: Math.round(row * ph), y1: Math.round((row + 1) * ph) });
  }
  ['map', 'normal', 'rough'].forEach(function (k) {
    var im = set[k] && set[k].image; if (!im) return;
    var c = cv(N, N), x = c.getContext('2d'), pat = x.createPattern(im, 'repeat'), sc = src / im.width, line = k === 'map' ? 'rgba(14,7,3,.8)' : '#fff';
    x.fillStyle = k === 'map' ? '#2a1a10' : k === 'normal' ? '#8080ff' : '#fff'; x.fillRect(0, 0, N, N);
    lay.forEach(function (L) {
      L.segs.forEach(function (sg) {
        if (sg.xb - sg.xa < 4) return;
        var ox = sg.ox * im.width, oy = sg.oy * im.height;
        x.save(); x.beginPath(); x.rect(sg.xa, L.y0, sg.xb - sg.xa, L.y1 - L.y0); x.clip();
        x.translate(sg.xa - ox * sc, L.y0 - oy * sc); x.scale(sc, sc); x.fillStyle = pat; x.fillRect(ox, oy, (sg.xb - sg.xa) / sc + 2, (L.y1 - L.y0) / sc + 2);
        x.restore();
        if (k === 'map') { var v = 255 * Math.min(1, sg.tone); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + Math.round(v) + ',' + Math.round(v * sg.g) + ',' + Math.round(v * sg.b) + ')'; x.fillRect(sg.xa, L.y0, sg.xb - sg.xa, L.y1 - L.y0); x.globalCompositeOperation = 'source-over'; }
      });
      if (k !== 'normal') {
        x.fillStyle = line; x.fillRect(0, L.y0, N, 2.5);
        if (k === 'map') { x.fillStyle = 'rgba(14,7,3,.22)'; x.fillRect(0, L.y0 + 2.5, N, 3); }
        x.fillStyle = line; for (var i = 1; i < L.cuts.length - 1; i++) x.fillRect(Math.round(L.cuts[i]) - 1, L.y0, 2.5, ph);
        x.fillRect(0, L.y0, 2.5, ph);
      }
    });
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; t.encoding = k === 'map' ? THREE.sRGBEncoding : THREE.LinearEncoding;
    out[k] = t;
  });
  return out;
}
function butcherStrips(set, spec) {
  var N = window.WCQ >= 2 ? 1024 : 512, tl = spec.tile, rows = Math.round(tl[1] / spec.strips), ph = N / rows, rr = rnd(313), out = Object.assign({}, set), lay = [], row, i;
  for (row = 0; row < rows; row++) {
    var nj = rr() < .45 ? 1 : 0, cuts = [0], segs = [], tone = .78 + rr() * .3, warm = rr();
    if (nj) cuts.push(N * (.2 + rr() * .6)); cuts.push(N);
    for (i = 0; i < cuts.length - 1; i++) segs.push({ xa: Math.round(cuts[i]), xb: Math.round(cuts[i + 1]), ox: rr(), oy: rr(), tone: tone * (.94 + rr() * .1), g: warm > .7 ? .88 : .95, b: warm > .7 ? .78 : .9 });
    lay.push({ cuts: cuts, segs: segs, y0: Math.round(row * ph), y1: Math.round((row + 1) * ph) });
  }
  ['map', 'normal', 'rough'].forEach(function (k) {
    var im = set[k] && set[k].image; if (!im) return;
    var c = cv(N, N), x = c.getContext('2d'), sc = N / im.width * .55;
    x.fillStyle = k === 'map' ? '#6a4524' : k === 'normal' ? '#8080ff' : '#bbb'; x.fillRect(0, 0, N, N);
    lay.forEach(function (L) {
      L.segs.forEach(function (sg) {
        if (sg.xb - sg.xa < 4) return;
        x.save(); x.beginPath(); x.rect(sg.xa, L.y0, sg.xb - sg.xa, L.y1 - L.y0); x.clip();
        // the veneer's grain runs up the photo: turn it so it runs along the strip
        x.translate(sg.xa, L.y1); x.rotate(-Math.PI / 2); x.drawImage(im, sg.oy * im.width * .4, sg.ox * im.height * .3, im.width * .6, im.height * .7, 0, 0, (L.y1 - L.y0) * 1.0 + 2, (sg.xb - sg.xa) + 2);
        x.restore();
        if (k === 'map') { var v = 255 * Math.min(1, sg.tone); x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(' + Math.round(v) + ',' + Math.round(v * sg.g) + ',' + Math.round(v * sg.b) + ')'; x.fillRect(sg.xa, L.y0, sg.xb - sg.xa, L.y1 - L.y0); x.globalCompositeOperation = 'source-over'; }
      });
      if (k === 'map') { x.fillStyle = 'rgba(60,30,10,.4)'; x.fillRect(0, L.y0, N, 1); for (i = 1; i < L.cuts.length - 1; i++) x.fillRect(Math.round(L.cuts[i]), L.y0, 1.2, ph); }
      else if (k === 'rough') { x.fillStyle = '#fff'; x.fillRect(0, L.y0, N, 1); }
    });
    var t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO; t.encoding = k === 'map' ? THREE.sRGBEncoding : THREE.LinearEncoding;
    out[k] = t;
  });
  return out;
}
function xhrJSON(url, ok, bad) {
  try {
    var x = new XMLHttpRequest(); x.open('GET', url, true);
    x.onload = function () { try { ok(JSON.parse(x.responseText)); } catch (e) { bad(); } };
    x.onerror = bad; x.send();
  } catch (e) { bad(); }
}
// soft arrival: ramp the exposure up for a moment when photo textures replace the placeholders
function arrive() {
  if (!renderer || reduced()) { dirty = true; return; }
  var t0 = performance.now(), base = 1.0; REAL.fade = t0;
  (function st(now) { var k = clamp((now - t0) / 420, 0, 1); renderer.toneMappingExposure = base * (.82 + .18 * k); dirty = true; if (k < 1 && REAL.fade === t0) requestAnimationFrame(st); else renderer.toneMappingExposure = base; })(t0);
}
