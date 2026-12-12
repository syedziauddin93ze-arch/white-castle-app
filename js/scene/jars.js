/* Jars: moulded glass, lids, contents, instanced grains.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= jars: moulded glass, knurled lids with silicone seals, textured contents, instanced grains near the camera (LOD) =================
function jitC(hex, dh, ds, dl, r) { var c = new THREE.Color(hex); c.offsetHSL((r() - .5) * dh, (r() - .5) * ds, (r() - .5) * dl); return c; }
// content recipe per item: grain kind, size in metres (long, thin, wide; deliberately ~2x life size so a few hundred grains read), counts for the near-LOD layers
// real-food colours: what a pantry jar of that thing actually looks like (overrides the stored swatch for lentils, grains and flours)
var FOODC = [
  [/masoor.*(whole|sabut)|(whole|sabut).*masoor|brown ?lentil/, '#8A5A34'], [/masoor|masur|red ?lentil/, '#D8702B'], [/toor|arhar|tuvar/, '#DDAE2E'],
  [/moong.*(whole|sabut)|(whole|sabut).*moong|green ?gram/, '#5F8236'], [/moong|mung/, '#D6BE48'], [/chana ?dal|channa|bengal/, '#CF9B33'],
  [/black ?chana|blackchana|kala ?chana/, '#4E3626'], [/kabuli|chickpea/, '#DDC28A'], [/rajma|kidney/, '#7B1E18'], [/lobia|black.?eye|cowpea/, '#E6D4A8'],
  [/green ?lentil/, '#6A7A3A'], [/split ?pea|peas? ?split/, '#D2B94C'], [/matar|\bpeas?\b/, '#7D9A44'], [/navy|white ?bean|cannellini/, '#EEE6D2'], [/pinto/, '#C79C74'], [/black ?bean/, '#26211F'],
  [/brown ?rice/, '#B58B58'], [/parboiled/, '#E8CE8C'], [/basmati|sona|masuri|long ?grain|rice/, '#F1E7C9'], [/ragi/, '#6D3B2B'], [/bajra|pearl ?millet/, '#9C8F72'], [/jowar|sorghum/, '#D8C38A'],
  [/barley|jau\b/, '#D1BC8A'], [/oats/, '#E7D9B2'], [/quinoa/, '#DDC58E'], [/couscous/, '#EBCB8A'], [/sabudana|tapioca|sago/, '#F4EEDF'], [/poha/, '#EAD99A'], [/murmura|puffed/, '#F2EAD6'],
  [/sooji|rava|semolina/, '#E8CE8F'], [/vermicelli/, '#E9CF93'], [/pasta|macaroni|spaghetti/, '#EBC85F'], [/corn ?flakes/, '#E3B24A'], [/dalia|daliya|broken ?wheat/, '#D2A867'], [/wheat|gehu/, '#C28F4E']
];
var FLOURC = [[/besan|gram ?flour/, '#E3B84A'], [/ragi/, '#7A4A36'], [/corn ?starch|cornstarch/, '#F7F4EA'], [/corn ?flour|makki/, '#EFD470'], [/maida|plain|all.?purpose|bread|rice ?flour|baking/, '#F3EDDD'], [/atta|wheat|whole/, '#DBC59B']];
function contentFor(it) {
  var K = contentFor0(it), nm = (it.id + ' ' + it.name).toLowerCase(), g = it.group, tb = g === 'flours' ? FLOURC : (g === 'lentils' || g === 'grains') ? FOODC : null, i;
  if (tb) for (i = 0; i < tb.length; i++) if (tb[i][0].test(nm)) { if (!/urad/.test(nm) || /dal/.test(nm) && !/black|sabut|whole/.test(nm)) K.col = tb[i][1]; break; }
  if (/urad/.test(nm) && /dal/.test(nm) && !/black|sabut|whole/.test(nm)) K.col = '#E5DEC0', K.whiteFrac = 0;
  if (g === 'grains' && /rice|basmati/.test(nm)) { K.kind = 'seedL'; K.geo = 'sph'; K.sc = [.0125, .0036, .0036]; K.nTop = 260; K.nWall = 170; K.vary = [.02, .06, .1]; }
  else if (g === 'grains' && /wheat|barley|jau|oats/.test(nm) && !/flake/.test(nm) && !/oats/.test(nm)) { K.kind = 'seedL'; K.geo = 'sph'; K.sc = [.0095, .005, .005]; }
  else if (g === 'grains' && /sabudana|tapioca|sago|quinoa/.test(nm)) { K.kind = 'round'; K.sc = [.007, .007, .007]; }
  if (!/^(cream|powder|grit|granule)$/.test(K.kind)) { K.sc = [K.sc[0] * 1.4, K.sc[1] * 1.4, K.sc[2] * 1.4]; K.nTop = Math.round(K.nTop * .72); K.nWall = Math.round(K.nWall * .72); K.vary = [K.vary[0], K.vary[1] * 1.15, K.vary[2]]; }
  return K;
}
function contentFor0(it) {
  var nm = (it.id + ' ' + it.name).toLowerCase(), c = it.color;
  function R(kind, geo, sc, nTop, nWall, o) { return Object.assign({ kind: kind, geo: geo, sc: sc, nTop: nTop, nWall: nWall, col: c, vary: [.05, .12, .14], rough: 1 }, o || {}); }
  if (/mayo/.test(nm)) return R('cream', 'sph', [.01, .01, .01], 0, 0, { rough: .15 });
  if (/pickle/.test(nm)) return R('chunk', 'sph', [.03, .016, .022], 60, 40, { vary: [.04, .2, .2], oily: 1 });
  if (/tamarind/.test(nm)) return R('lump', 'sph', [.032, .018, .026], 90, 60, { vary: [.03, .12, .2] });
  if (/coffee/.test(nm)) return R('granule', 'sph', [.006, .005, .006], 260, 160, { vary: [.04, .1, .2] });
  if (/sooji|rava|semolina/.test(nm)) return R('grit', 'sph', [.005, .004, .005], 240, 120, { vary: [.02, .1, .12] });
  if (/atta|maida|besan|flour|ragi|soda|yeast|powder/.test(nm)) return R('powder', 'sph', [.02, .01, .02], 14, 0, { vary: [.02, .08, .1] });
  if (/poha|oats|flake|murmura|puffed/.test(nm)) return R('flake', 'box', [.019, .0028, .014], 190, 130, { vary: [.03, .1, .1] });
  if (/vermicelli|noodle|namkeen/.test(nm)) return R('stick', 'cyl6', [.004, .05, .004], 120, 90, { vary: [.07, .3, .25], lean: .9 });
  if (/rajma|kidney/.test(nm)) return R('bean', 'sph', [.02, .012, .013], 200, 150, { vary: [.03, .14, .16] });
  if (/kabuli|chickpea|blackchana|black chana|chana\b/.test(nm) && !/dal/.test(nm)) return R('round', 'sph', [.013, .012, .012], 230, 160, { vary: [.03, .1, .16] });
  if (/urad/.test(nm)) return R('lens', 'cyl8', [.0105, .0075, .0105], 260, 180, { col: '#2E2924', vary: [.03, .08, .3], whiteFrac: .07 });
  if (/dal|lentil|toor|masoor|moong/.test(nm)) return R('lens', 'cyl8', [.011, .0045, .011], 280, 190, { vary: [.04, .14, .16] });
  if (/jeera|cumin|fennel|shahi|ajwain|methi|fenugreek|sesame/.test(nm)) return R('seedL', 'sph', [.011, .0045, .0045], 260, 160, { vary: [.04, .12, .2] });
  if (/kalonji|nigella|mustard/.test(nm)) return R('seedS', 'sph', [.006, .006, .006], 300, 190, { vary: [.04, .1, .18] });
  if (/pepper|dhania|coriander|sabut/.test(nm)) return R('peppercorn', 'sph', [.009, .0085, .009], 240, 170, { vary: [.03, .1, .2] });
  if (/cardamom/.test(nm)) return R('pod', 'sph', [.018, .01, .01], 140, 90, { vary: [.04, .12, .16] });
  if (/clove/.test(nm)) return R('clove', 'cyl6', [.003, .016, .003], 240, 150, { vary: [.03, .1, .2], lean: 1.3 });
  if (/cinnamon/.test(nm)) return R('stick', 'cyl6', [.0075, .085, .0075], 70, 60, { vary: [.03, .1, .16], lean: .5 });
  if (/bay/.test(nm)) return R('leaf', 'box', [.034, .0016, .017], 70, 60, { vary: [.04, .12, .2] });
  if (/chili|chilli/.test(nm)) return R('chili', 'cone', [.011, .05, .011], 60, 60, { vary: [.02, .12, .2], lean: 1.2 });
  if (/star|anise/.test(nm)) return R('star', 'cyl6', [.026, .008, .026], 90, 70, { vary: [.02, .1, .15] });
  if (/almond/.test(nm)) return R('nut', 'sph', [.022, .0095, .013], 120, 80, { vary: [.03, .1, .16] });
  if (/cashew/.test(nm)) return R('nut', 'sph', [.02, .011, .012], 120, 80, { vary: [.03, .08, .12] });
  if (/raisin/.test(nm)) return R('raisin', 'sph', [.014, .009, .01], 200, 140, { vary: [.04, .1, .18] });
  if (/date/.test(nm)) return R('nut', 'sph', [.03, .014, .016], 80, 60, { vary: [.03, .1, .18] });
  return R('round', 'sph', [.011, .008, .011], 220, 150, {});
}
// canvas texture for the glass wall side and the heap: drawn grain by grain so it reads as the real stuff, not a flat colour
function rgbm(c, m) { return 'rgb(' + Math.min(255, Math.round(c.r * 255 * m)) + ',' + Math.min(255, Math.round(c.g * 255 * m)) + ',' + Math.min(255, Math.round(c.b * 255 * m)) + ')'; }
var CTEXC = {};
// ---- Blender-rendered grain tiles (tex/grains/<kind>.jpg, neutral grey with baked shading and gaps) tinted per item ----
var GRT = { img: {}, ready: false, kinds: ['lens', 'round', 'bean', 'seedL', 'seedS', 'peppercorn', 'pod', 'clove', 'flake', 'grit', 'granule', 'nut', 'raisin'] };
function grainTilesLoad() {
  if (GRT.started) return; GRT.started = true; var left = GRT.kinds.length;
  GRT.kinds.forEach(function (k) {
    var im = new Image(); im.onload = function () { GRT.img[k] = im; if (--left === 0) done(); }; im.onerror = function () { if (--left === 0) done(); }; im.src = 'tex/grains/' + k + '.jpg';
  });
  function done() {
    GRT.ready = true; CTEXC = {};
    try { objs.forEach(function (o) { if (o.isJar && o.wakeTex && o.texAwake) o.wakeTex(); }); } catch (e) { }
    if (typeof dirty !== 'undefined') dirty = true;
  }
}
function tileTex(it, K, im) {
  var S = LOWQ ? 256 : window.WCQ >= 2 ? 512 : 384, c = cv(S, S), x = c.getContext('2d'), cb = cv(S, S), xb = cb.getContext('2d');
  x.drawImage(im, 0, 0, S, S); xb.drawImage(im, 0, 0, S, S);
  var d = x.getImageData(0, 0, S, S), p = d.data, base = new THREE.Color(K.col), r = rnd(hash(it.id) % 99991 + 7), n = p.length, i;
  var br = base.r * 255, bg = base.g * 255, bb = base.b * 255, v = K.vary || [.04, .12, .14];
  // low-frequency colour drift so a jar is not one flat tone, then multiply the baked grey shading by the grain colour
  var dr = [], gx = 8, j; for (j = 0; j < gx * gx; j++) dr.push(1 + (r() - .5) * (v[2] + .1));
  for (i = 0; i < n; i += 4) {
    var px = (i >> 2) % S, py = ((i >> 2) / S) | 0, g = p[i] / 160, drift = dr[((py * gx / S) | 0) * gx + ((px * gx / S) | 0)];
    p[i] = Math.min(255, br * g * drift); p[i + 1] = Math.min(255, bg * g * drift); p[i + 2] = Math.min(255, bb * g * drift);
  }
  x.putImageData(d, 0, 0);
  var t = ctex(c, [1, 1]), tb = ctex(cb, [1, 1], true); t.wrapS = t.wrapT = tb.wrapS = tb.wrapT = THREE.RepeatWrapping;
  return { map: t, bump: tb };
}
function contentTex(it, K) {
  var key = it.id + K.kind + K.col; if (CTEXC[key]) return CTEXC[key];
  if (GRT.img[K.kind]) return (CTEXC[key] = tileTex(it, K, GRT.img[K.kind]));
  var S = LOWQ ? 256 : window.WCQ >= 2 ? 512 : 384, SK = S / 256, c = cv(S, S), x = c.getContext('2d'), cb = cv(S, S), xb = cb.getContext('2d'), r = rnd(hash(it.id) % 99991 + 7), i, n;
  var base = new THREE.Color(K.col), dark = base.clone().multiplyScalar(K.kind === 'powder' || K.kind === 'cream' ? .9 : .5);
  x.fillStyle = rgbm(dark, 1); x.fillRect(0, 0, S, S);
  xb.fillStyle = '#202020'; xb.fillRect(0, 0, S, S);
  var kind = K.kind, px = Math.max(5, K.sc[0] * 1060 * .85) * SK * (SK > 1 ? .8 : 1);
  function shape(cx, cy, a, b, rot, col, hi) {
    [[0, 0], [-S, 0], [S, 0], [0, -S], [0, S]].forEach(function (o) {
      var X = cx + o[0], Y = cy + o[1]; if (X < -px * 2 || X > S + px * 2 || Y < -px * 2 || Y > S + px * 2) return;
      x.save(); x.translate(X, Y); x.rotate(rot);
      x.fillStyle = 'rgba(0,0,0,.34)'; x.beginPath(); x.ellipse(a * .12, b * .22, a * 1.1, b * 1.12, 0, 0, 6.3); x.fill();   // contact shadow: grains sit on each other
      var g = x.createRadialGradient(-a * .3, -b * .3, 0, 0, 0, a * 1.1);
      g.addColorStop(0, rgbm(col, 1.3)); g.addColorStop(.7, rgbm(col, 1)); g.addColorStop(1, rgbm(col, .5));
      x.fillStyle = g; x.beginPath();
      if (kind === 'bean') { x.ellipse(0, 0, a, b, 0, 0, 6.3); x.fill(); x.fillStyle = 'rgba(40,10,5,.5)'; x.beginPath(); x.ellipse(0, b * .15, a * .5, b * .22, 0, 0, 6.3); }
      else if (kind === 'flake') { x.moveTo(-a, -b * .5); x.lineTo(-a * .2, -b); x.lineTo(a, -b * .6); x.lineTo(a * .8, b * .7); x.lineTo(-a * .3, b); x.lineTo(-a, b * .3); x.closePath(); }
      else if (kind === 'leaf') { x.moveTo(-a, 0); x.quadraticCurveTo(0, -b * 1.2, a, 0); x.quadraticCurveTo(0, b * 1.2, -a, 0); }
      else if (kind === 'stick' || kind === 'clove') { x.rect(-a, -b * .5, a * 2, b); }
      else if (kind === 'star') { for (var q = 0; q < 8; q++) { var an = q * .785, rr = q % 2 ? a * .45 : a; x.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } x.closePath(); }
      else x.ellipse(0, 0, a, b, 0, 0, 6.3);
      x.fill();
      if (kind === 'lens' || kind === 'round' || kind === 'peppercorn' || kind === 'nut' || kind === 'raisin' || kind === 'seedL' || kind === 'seedS' || kind === 'pod') { x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = Math.max(1, SK); x.stroke(); }
      // kernel detail: the seam of a lentil, the groove of a cumin seed, the hilum of a chickpea, wrinkles on a peppercorn, ridges on a pod
      x.lineWidth = Math.max(.8, SK * .9);
      if (kind === 'lens') { x.strokeStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.moveTo(-a * .78, 0); x.lineTo(a * .78, 0); x.stroke(); x.strokeStyle = 'rgba(255,255,255,.14)'; x.beginPath(); x.moveTo(-a * .7, -b * .3); x.lineTo(a * .7, -b * .3); x.stroke(); }
      else if (kind === 'seedL') { x.strokeStyle = 'rgba(40,24,6,.4)'; for (var gq = -1; gq <= 1; gq++) { x.beginPath(); x.moveTo(-a * .85, gq * b * .4); x.lineTo(a * .85, gq * b * .4); x.stroke(); } }
      else if (kind === 'round') { x.fillStyle = 'rgba(60,40,10,.4)'; x.beginPath(); x.ellipse(a * .55, -b * .25, a * .16, b * .13, 0, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(70,50,20,.22)'; x.beginPath(); x.arc(0, 0, a * .6, .5, 2.4); x.stroke(); }
      else if (kind === 'peppercorn') { x.strokeStyle = 'rgba(0,0,0,.32)'; x.beginPath(); x.arc(-a * .1, 0, a * .55, .3, 2.2); x.stroke(); x.beginPath(); x.arc(a * .2, a * .1, a * .4, 3.4, 5.2); x.stroke(); }
      else if (kind === 'pod' || kind === 'nut') { x.strokeStyle = 'rgba(0,0,0,.25)'; for (var rq = -1; rq <= 1; rq++) { x.beginPath(); x.moveTo(-a * .8, rq * b * .35); x.quadraticCurveTo(0, rq * b * .5, a * .8, rq * b * .35); x.stroke(); } }
      else if (kind === 'seedS') { x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.ellipse(-a * .2, -b * .25, a * .4, b * .25, 0, 0, 6.3); x.fill(); }
      if (hi || kind === 'lens' || kind === 'round' || kind === 'peppercorn' || kind === 'bean' || kind === 'nut') { x.fillStyle = 'rgba(255,255,255,' + (hi ? .38 : .2) + ')'; x.beginPath(); x.ellipse(-a * .35, -b * .4, a * .22, b * .16, -.5, 0, 6.3); x.fill(); }
      x.restore();
      xb.save(); xb.translate(X, Y); xb.rotate(rot); var gb = xb.createRadialGradient(0, 0, 0, 0, 0, a * 1.05); gb.addColorStop(0, '#f2f2f2'); gb.addColorStop(1, '#505050'); xb.fillStyle = gb; xb.beginPath(); xb.ellipse(0, 0, a, b, 0, 0, 6.3); xb.fill(); xb.restore();
    });
  }
  if (kind === 'powder' || kind === 'grit' || kind === 'granule' || kind === 'cream') {
    var fine = kind === 'powder' || kind === 'cream';
    n = Math.round((fine ? 9000 : 5200) * SK * SK);
    for (i = 0; i < n; i++) { var cc = jitC(K.col, .015, .05, fine ? .05 : .3, r); x.fillStyle = 'rgba(' + Math.round(cc.r * 255) + ',' + Math.round(cc.g * 255) + ',' + Math.round(cc.b * 255) + ',' + (fine ? .45 : .9) + ')'; var sz = fine ? 1 + r() * 1.8 : 1.6 + r() * 2.4; x.fillRect(r() * S, r() * S, sz, sz); var v = Math.round(60 + r() * 150); xb.fillStyle = 'rgba(' + v + ',' + v + ',' + v + ',.6)'; xb.fillRect(r() * S, r() * S, sz, sz); }
    if (kind === 'powder') for (i = 0; i < 26; i++) { var cx = r() * S, cy = r() * S, rr = 5 + r() * 12; var g2 = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g2.addColorStop(0, 'rgba(255,250,235,.28)'); g2.addColorStop(1, 'rgba(255,250,235,0)'); x.fillStyle = g2; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); var g3 = xb.createRadialGradient(cx, cy, 0, cx, cy, rr); g3.addColorStop(0, 'rgba(230,230,230,.8)'); g3.addColorStop(1, 'rgba(230,230,230,0)'); xb.fillStyle = g3; xb.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    if (kind === 'cream') { var gg = x.createLinearGradient(0, 0, S, 0); gg.addColorStop(0, 'rgba(255,255,255,.12)'); gg.addColorStop(.5, 'rgba(255,255,255,0)'); gg.addColorStop(1, 'rgba(255,255,255,.12)'); x.fillStyle = gg; x.fillRect(0, 0, S, S); }
  } else {
    n = Math.round(Math.min(1400 * SK * SK, 2.6 * S * S / (px * px * Math.max(.3, K.sc[2] / K.sc[0])) * (kind === 'stick' ? .5 : 1)));
    for (i = 0; i < n; i++) {
      var fragK = r() < .14 ? .5 + r() * .2 : .72 + r() * .58;   // mixed sizes: a few broken pieces, the rest from small to plump
      var col = jitC(K.col, K.vary[0] * 1.4, K.vary[1] * 1.3, K.vary[2] * 1.3, r), a = px * (.5 + r() * .1) * fragK * (kind === 'stick' ? 3.5 : kind === 'leaf' ? 1.2 : 1), b = Math.max(1.5 * SK, px * (K.sc[2] / K.sc[0]) * .5 * (.9 + r() * .2) * fragK);
      if (K.whiteFrac && r() < K.whiteFrac) col = new THREE.Color('#E9E2D2').multiplyScalar(.8 + r() * .2);
      if (kind === 'stick' || kind === 'clove') b = Math.max(2, px * .45);
      shape(r() * S, r() * S, a, b, kind === 'stick' ? 1.57 + (r() - .5) * .6 : r() * 6.3, col, K.oily || kind === 'raisin' || kind === 'pod');
    }
  }
  // specks (husk, chaff, dust, a few pale bits), a faint colour mottle and a fine noise so no two patches of the jar look alike
  var sp = Math.round(S * S / 420);
  for (i = 0; i < sp; i++) { var dk = r() < .6, vv = dk ? Math.round(20 + r() * 50) : Math.round(210 + r() * 40); x.fillStyle = 'rgba(' + vv + ',' + Math.round(vv * (dk ? .85 : .95)) + ',' + Math.round(vv * (dk ? .7 : .8)) + ',' + (.35 + r() * .4) + ')'; var ss = (.8 + r() * 1.7) * SK; x.fillRect(r() * S, r() * S, ss * (1 + r()), ss); }
  for (i = 0; i < 26; i++) { var mx = r() * S, my = r() * S, mr = S * (.08 + r() * .14), mg = x.createRadialGradient(mx, my, 0, mx, my, mr), lt = r() > .5; mg.addColorStop(0, lt ? 'rgba(255,240,210,.09)' : 'rgba(10,5,0,.12)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = mg; x.fillRect(mx - mr, my - mr, mr * 2, mr * 2); }
  for (i = 0; i < S * S / 26; i++) { var nv = r() > .5 ? 255 : 0; x.fillStyle = 'rgba(' + nv + ',' + nv + ',' + nv + ',' + (.03 + r() * .05) + ')'; x.fillRect(r() * S, r() * S, 1, 1); }
  var t = ctex(c, [1, 1]), tb = ctex(cb, [1, 1], true); t.wrapS = t.wrapT = tb.wrapS = tb.wrapT = THREE.RepeatWrapping;
  return (CTEXC[key] = { map: t, bump: tb });
}
function contentMat(it, K, T0) {
  var m = new THREE.MeshLambertMaterial({ map: T0.map, bumpMap: T0.bump, bumpScale: K.kind === 'powder' || K.kind === 'cream' ? .1 : 1.4, color: 0xffffff, emissive: new THREE.Color(K.col).convertSRGBToLinear().multiplyScalar(.12) });
  return m;
}
// soft heap: unit radius, unit height. powders slump into a smooth dome with fine ripples, grains pile up lumpy
var HEAPG = {};
function heapGeo(lumpy) {
  var key = lumpy ? 'l' : 's'; if (HEAPG[key]) return HEAPG[key];
  var rings = 5, seg = 20, pos = [], uv = [], idx = [], i, j, r = rnd(lumpy ? 71 : 17), ph = [r() * 6, r() * 6, r() * 6];
  pos.push(0, 1, 0); uv.push(.5, .5);
  for (i = 1; i <= rings; i++) for (j = 0; j < seg; j++) {
    var rho = i / rings, a = j / seg * Math.PI * 2, y = Math.pow(1 - rho * rho, 1.15) * .85;
    y += (Math.sin(a * 3 + ph[0] + rho * 4) * .06 + Math.sin(a * 5 + ph[1] - rho * 7) * .045 + Math.sin(a * 2 - ph[2]) * .05) * (lumpy ? 1.6 : .7) * (1 - rho * .6);
    y = Math.max(.0, y + .15 * (1 - rho)); if (i === rings) y = 0;
    pos.push(Math.cos(a) * rho, y, Math.sin(a) * rho); uv.push(.5 + Math.cos(a) * rho * .5, .5 + Math.sin(a) * rho * .5);
  }
  for (j = 0; j < seg; j++) idx.push(0, 1 + (j + 1) % seg, 1 + j);
  for (i = 1; i < rings; i++) for (j = 0; j < seg; j++) { var a0 = 1 + (i - 1) * seg + j, a1 = 1 + (i - 1) * seg + (j + 1) % seg, b0 = 1 + i * seg + j, b1 = 1 + i * seg + (j + 1) % seg; idx.push(a0, a1, b0, a1, b1, b0); }
  var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return (HEAPG[key] = g);
}
var JGC = {}, LGC = {};
function jarGeo(r, h, hb, lo) {
  var key = r.toFixed(4) + '|' + h.toFixed(4) + (lo ? 'l' : 'h'); if (JGC[key]) return JGC[key];
  if (lo) return (JGC[key] = lathe(thick([[0, 0], [r * .88, 0], [r * .99, h * .05], [r * 1.0, h * .15], [r * 1.0, hb - h * .03], [r * .93, hb + h * .03], [r * .8, hb + h * .08], [r * .74, h * .9], [r * .78, h * .94], [r * .74, h * .96], [r * .8, h * .985]], r * .055, h * .07), 22));
  // moulded heavy base with a ring and a groove, thick wall (visible at the rim), threaded neck with three thread rings
  var th = [[r * .8, h * .912], [r * .757, h * .92], [r * .8, h * .929], [r * .757, h * .938], [r * .8, h * .947], [r * .757, h * .956], [r * .8, h * .965]];
  var pts = [[0, 0], [r * .72, 0], [r * .9, h * .003], [r * 1.025, h * .012], [r * 1.04, h * .03], [r * 1.03, h * .046], [r * .985, h * .058], [r * .992, h * .072], [r * 1.0, h * .12], [r * 1.008, h * .4], [r * 1.0, hb - h * .03], [r * .975, hb], [r * .93, hb + h * .03], [r * .85, hb + h * .06], [r * .77, hb + h * .09], [r * .735, h * .905]].concat(th).concat([[r * .82, h * .975], [r * .84, h * .988], [r * .79, h * .995]]);
  return (JGC[key] = lathe(thick(pts, r * .075, h * .085), 40));
}
// medium-detail version used by the merged (far) batch: same silhouette, thick wall and base ring, 12 segments, no thread rings (the lid hides them)
var JFC = {};
function jarFarGeo(r, h, hb) {
  var key = r.toFixed(4) + '|' + h.toFixed(4); if (JFC[key]) return JFC[key];
  var pts = [[0, 0], [r * .76, 0], [r * .93, h * .006], [r * 1.035, h * .02], [r * 1.035, h * .045], [r * .99, h * .06], [r * 1.0, h * .1], [r * 1.005, hb - h * .02], [r * .93, hb + h * .035], [r * .8, hb + h * .08], [r * .765, h * .9], [r * .8, h * .95], [r * .78, h * .985]];
  return (JFC[key] = lathe(thick(pts, r * .075, h * .085), 12));
}
var JLF = {};
function lidFarGeo(r, h) {
  var key = r.toFixed(4) + '|' + h.toFixed(4); if (JLF[key]) return JLF[key];
  var lr = r * .83, y0 = h * .935, lh = h * .085;
  var g = lathe([[0, y0 + lh], [lr * .55, y0 + lh], [lr * .62, y0 + lh * .93], [lr, y0 + lh * .86], [lr * 1.01, y0 + lh * .5], [lr, y0], [lr * .9, y0 + lh * .05]], 12);
  var kr = lr * .24, kh = lh * .95, kn = lathe([[0, y0 + lh + kh], [kr * .7, y0 + lh + kh * .94], [kr, y0 + lh + kh * .6], [kr * .75, y0 + lh * .98], [0, y0 + lh * .98]], 8);
  return (JLF[key] = mergeGeos([{ g: g, m: new THREE.Matrix4(), c: new THREE.Color(1, 1, 1) }, { g: kn, m: new THREE.Matrix4(), c: new THREE.Color(.82, .78, .72) }]));
}
function lidGeo(r, h, col, lo) {
  var key = r.toFixed(4) + '|' + h.toFixed(4) + col + (lo ? 'l' : 'h'); if (LGC[key]) return LGC[key];
  if (lo) { var lr0 = r * .83, y00 = h * .935, lh0 = h * .085, pl = [[0, y00 + lh0], [lr0 * .9, y00 + lh0 * .92], [lr0, y00 + lh0 * .8], [lr0, y00 + lh0 * .05], [lr0 * .9, y00 + lh0 * .08]]; var gl = new THREE.LatheGeometry(pl.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 20), kr0 = lr0 * .24, kn0 = new THREE.LatheGeometry([[0, y00 + lh0 * 1.95], [kr0 * .7, y00 + lh0 * 1.9], [kr0, y00 + lh0 * 1.55], [kr0 * .75, y00 + lh0 * .98], [0, y00 + lh0 * .98]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 8); return (LGC[key] = mergeGeos([{ g: gl, m: new THREE.Matrix4(), c: new THREE.Color(col) }, { g: kn0, m: new THREE.Matrix4(), c: new THREE.Color(col).multiplyScalar(.85) }])); }
  var lr = r * .83, y0 = h * .935, lh = h * .085, c = new THREE.Color(col), parts = [];
  var pts = [[0, y0 + lh], [lr * .6, y0 + lh], [lr * .66, y0 + lh * .96], [lr * .78, y0 + lh * .94], [lr * .96, y0 + lh * .9], [lr, y0 + lh * .82], [lr * 1.0, y0 + lh * .1], [lr * .98, y0], [lr * .9, y0 + lh * .08]];
  var g = new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 36), pa = g.attributes.position, i;
  for (i = 0; i < pa.count; i++) { var row = Math.floor(i / 37), col2 = i % 37; if (row >= 5 && row <= 7) { var k = 1 + (col2 % 2 ? .011 : 0); pa.setX(i, pa.getX(i) * k); pa.setZ(i, pa.getZ(i) * k); } }
  g.computeVertexNormals();
  parts.push({ g: g, m: new THREE.Matrix4(), c: c });
  var ring = new THREE.TorusGeometry(lr * .52, lh * .06, 4, 24); parts.push({ g: ring, m: mat4(0, y0 + lh * 1.0, 0, Math.PI / 2, 0, 0), c: c.clone().multiplyScalar(1.1) });
  var kr = lr * .24, kh = lh * .95, kn = new THREE.LatheGeometry([[0, y0 + lh + kh], [kr * .62, y0 + lh + kh * .96], [kr * .94, y0 + lh + kh * .8], [kr, y0 + lh + kh * .5], [kr * .8, y0 + lh * 1.05], [kr * .55, y0 + lh * .98], [0, y0 + lh * .98]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 14);
  parts.push({ g: kn, m: new THREE.Matrix4(), c: c.clone().multiplyScalar(.82) });
  return (LGC[key] = mergeGeos(parts));
}
var JSEAL = null, SEALG = {};
function sealGeo(r, h, lo) { var k = r.toFixed(4) + h.toFixed(4) + (lo ? 'l' : 'h'); return SEALG[k] || (SEALG[k] = new THREE.TorusGeometry(r * .8, h * .014, lo ? 4 : 6, lo ? 20 : 36)); }
// lids by use: cork stoppers on the spices, brass screw caps on lentils and grains, turned wood on flours and baking, steel on tea and snacks
function lidKind(it) { var g = it.group; if (g === 'wspices' || g === 'gspices' || g === 'small') return 'cork'; if (g === 'flours' || g === 'baking') return 'wood'; if (g === 'tea' || g === 'snacks' || g === 'canned') return 'steel'; return 'brass'; }
function lidColor(it) {
  var k = lidKind(it), v = .92 + (hash(it.id + 'lc') % 100) / 700;
  var c = k === 'cork' ? 0xF0CC94 : k === 'wood' ? 0xD9B27A : k === 'steel' ? 0xC9CED2 : 0xD7A84C;
  return new THREE.Color(c).multiplyScalar(v).getHex();
}
function lidMatFor(it) { var k = lidKind(it); return k === 'cork' ? PM.cork : k === 'wood' ? PM.woodV : k === 'steel' ? PM.steelCap : PM.brassCap; }
function jarGlassMat() {
  if (M.jarGlass) return M.jarGlass;
  var P = THREE, c = cv(128, 128), x = c.getContext('2d'), r = rnd(3), i;
  x.fillStyle = 'rgb(16,16,16)'; x.fillRect(0, 0, 128, 128);
  for (i = 0; i < 9; i++) { var cx = r() * 128, cy = 20 + r() * 88, g = x.createRadialGradient(cx, cy, 0, cx, cy, 6 + r() * 9); g.addColorStop(0, 'rgba(120,120,120,.55)'); g.addColorStop(1, 'rgba(120,120,120,0)'); x.fillStyle = g; x.fillRect(cx - 18, cy - 18, 36, 36); }
  for (i = 0; i < 4; i++) { x.strokeStyle = 'rgba(100,100,100,.25)'; x.lineWidth = 2 + r() * 3; x.beginPath(); var sx = r() * 128; x.moveTo(sx, 0); x.quadraticCurveTo(sx + 20, 64, sx - 10, 128); x.stroke(); }
  var m = M.jarGlass = new P.MeshPhysicalMaterial({ transparent: true, opacity: .27, roughness: 1, roughnessMap: ctex(c, [2, 1], true), metalness: 0, reflectivity: .8, clearcoat: .6, clearcoatRoughness: .08, depthWrite: false, side: P.DoubleSide, envMapIntensity: 1.5 });
  m.color.set(0xDDF2EE).convertSRGBToLinear(); m.userData.env = 'glass';
  m.onBeforeCompile = function (sh) {
    sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>',
      'float fr = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 1.8);\n gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.62,0.74,0.72) * (0.6 + 0.5 * length(gl_FragColor.rgb)), fr * 0.5);\n gl_FragColor.a = clamp(gl_FragColor.a * (0.7 + 3.4 * fr), 0.0, 0.92);\n#include <dithering_fragment>');
  };
  return m;
}
var GEOM = null, GRAINM = null, JD = { max: 16, count: 0 };
function grainGeo(k) {
  if (!GEOM) {
    GEOM = { sph: new THREE.SphereGeometry(.5, 5, 3), cyl8: new THREE.CylinderGeometry(.5, .5, 1, 6, 1), cyl6: new THREE.CylinderGeometry(.5, .5, 1, 5, 1), cone: new THREE.ConeGeometry(.5, 1, 5, 1), box: new THREE.BoxGeometry(1, 1, 1) };
    GRAINM = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x0a0806 });
  }
  return GEOM[k];
}
var _jd = null, lodT = 0, _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _cp = new THREE.Vector3(), _sp = new THREE.Sphere();
function lodStep(now) {
  if (now - lodT < 200 || !camera) return; lodT = now;
  var i, o, cands = [], builds = 0;
  if (window.WCQ < 1) { for (i = 0; i < objs.length; i++) if (objs[i].det) jarDetail(objs[i], false); return; }
  camera.updateMatrixWorld(true); _pm.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  var lim = Z.on ? 1.9 : 1.1;
  for (i = 0; i < objs.length; i++) {
    o = objs[i]; if (!o.isJar) continue;
    if (!o.g.parent || !o.g.visible || o.dim || (zones[o.it.group] && zones[o.it.group].dim) || o.g.scale.x < .9) { if (o.det) jarDetail(o, false); continue; }
    o.g.getWorldPosition(_cp); _sp.center.copy(_cp); _sp.center.y += o.jh * .5; _sp.radius = o.jh;
    var d = _cp.distanceTo(camera.position);
    if (_fr.intersectsSphere(_sp) && d < (o.det ? lim * 1.2 : lim)) cands.push({ o: o, d: d }); else if (o.det) jarDetail(o, false);
  }
  cands.sort(function (a, b) { return a.d - b.d; });
  for (i = 0; i < cands.length; i++) {
    if (i < JD.max) { if (LOWQ) { if (cands[i].o.geoLOD !== 'h') { jarShape(cands[i].o, true); dirty = true; } } else if ((!cands[i].o.det || !cands[i].o.det.g.visible) && builds < 5) { jarDetail(cands[i].o, true); builds++; dirty = true; } }
    else if (LOWQ) jarShape(cands[i].o, false); else if (cands[i].o.det) jarDetail(cands[i].o, false);
  }
}
function jarShape(o, on) {
  var hi = on ? 'h' : 'l';
  if (o.geoLOD !== hi && o.glass) { o.geoLOD = hi; o.glass.geometry = jarGeo(o.jr, o.jh, o.jhb, !on); o.lid.geometry = lidGeo(o.jr, o.jh, lidColor(o.it), !on); o.seal.geometry = sealGeo(o.jr, o.jh, !on); }
}
function jarDetail(o, on) {
  jarShape(o, on);
  if (!on) { if (o.det && o.det.g.visible) { o.det.g.visible = false; JD.count--; } return; }
  if (o.det) { if (!o.det.g.visible) { o.det.g.visible = true; JD.count++; o.applyDet(); } return; }
  var K = o.K, r = o.jr, h = o.jh, hb = o.jhb, geo = grainGeo(K.geo), small = r < .08, kN = small ? .55 : 1, rr = rnd(hash(o.it.id) % 9973 + 11), i;
  if (!_jd) { _jd = { d: new THREE.Object3D(), q: new THREE.Quaternion(), q2: new THREE.Quaternion(), n: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0), e: new THREE.Euler(), col: new THREE.Color() }; }
  var d = _jd.d, nT = Math.round(K.nTop * kN), nW = Math.round(K.nWall * kN), Rf = r * .88, gk = Math.min(1, r / .115 * 1.2), sc = [K.sc[0] * gk, K.sc[1] * gk, K.sc[2] * gk], gm = K.geo;
  var det = { g: new THREE.Group() }, top = new THREE.InstancedMesh(geo, GRAINM, Math.max(1, nT)), wall = new THREE.InstancedMesh(geo, GRAINM, Math.max(1, nW));
  function place(m, idx, px, py, pz, nx, ny, nz, big) {
    var spin = rr() * 6.28, sx = sc[0], sy = sc[1], sz = sc[2], j = rr() < .12 ? .55 + rr() * .15 : .72 + rr() * .56;   // mixed sizes: broken bits, small, plump
    _jd.n.set(nx, ny, nz).normalize();
    if (K.lean) { _jd.n.set(nx * .25 + (rr() - .5) * K.lean, 1, nz * .25 + (rr() - .5) * K.lean).normalize(); if (K.kind === 'stick' || K.kind === 'clove' || K.kind === 'chili') { if (big) _jd.n.set((rr() - .5) * K.lean, 1, (rr() - .5) * K.lean).normalize(); } }
    _jd.q.setFromUnitVectors(_jd.up, _jd.n); _jd.q2.setFromAxisAngle(_jd.up, spin); _jd.q.multiply(_jd.q2);
    d.position.set(px, py, pz); d.quaternion.copy(_jd.q);
    if (gm === 'sph' || gm === 'box') d.scale.set(sx * j, sy * j, sz * j); else d.scale.set(sx * j, sy * j, sz * j);
    d.updateMatrix(); m.setMatrixAt(idx, d.matrix);
    var c = K.whiteFrac && rr() < K.whiteFrac ? _jd.col.set('#E9E2D2').multiplyScalar(.8 + rr() * .2) : _jd.col.copy(jitC(K.col, K.vary[0], K.vary[1], K.vary[2], rr));
    c.multiplyScalar(.82).convertSRGBToLinear(); m.setColorAt(idx, c);
  }
  var hh = h * (K.kind === 'powder' || K.kind === 'cream' ? .03 : .05) * (K.kind === 'stick' ? 1.5 : 1);
  for (i = 0; i < nT; i++) {
    var rho = Math.sqrt(rr()) * .93, a = rr() * 6.283, hy = Math.pow(1 - rho * rho, 1.15) * .85 * hh + .15 * hh * (1 - rho);
    place(top, i, Math.cos(a) * rho * Rf, hy + sc[1] * (K.kind === 'stick' ? .35 : .3), Math.sin(a) * rho * Rf, (rr() - .5) * .7, 1, (rr() - .5) * .7, 1);
  }
  var ys = [], yMax = hb * .97 - h * .07;
  for (i = 0; i < nW; i++) ys.push(rr() * yMax);
  ys.sort(function (p, q) { return p - q; });
  for (i = 0; i < nW; i++) {
    var an = (rr() - .5) * 3.5, nx = Math.sin(an), nz = Math.cos(an), ex = K.kind === 'stick' ? sc[1] * .1 : sc[1] * .2;
    place(wall, i, nx * (Rf + ex), h * .07 + ys[i], nz * (Rf + ex), nx, 0, nz, 1);
  }
  if (!top.instanceColor) top.setColorAt(0, _jd.col.set(0xffffff)); if (!wall.instanceColor) wall.setColorAt(0, _jd.col.set(0xffffff));
  top.instanceMatrix.needsUpdate = wall.instanceMatrix.needsUpdate = true; if (top.instanceColor) top.instanceColor.needsUpdate = true; if (wall.instanceColor) wall.instanceColor.needsUpdate = true;
  top.frustumCulled = wall.frustumCulled = false; top.userData.nT = nT; wall.userData.nW = nW; wall.userData.yMax = yMax;
  det.g.add(wall); det.top = top; det.wall = wall; det.topG = new THREE.Group(); det.topG.add(top); det.g.add(det.topG);
  det.shine = mesh(arcGeo(r * 1.015, hb * .78, -44, 5), M.shine, 0, hb * .45 + h * .05, 0); det.g.add(det.shine);
  var sh2 = mesh(arcGeo(r * 1.015, hb * .5, 52, 3), M.shine, 0, hb * .4, 0); det.g.add(sh2);
  o.det = det; o.g.add(det.g); JD.count++; det.g.visible = true;
  o.applyDet();
}
// jar size by need (radius, height in metres): big wide jars for rice / flour / atta, medium for dals and grains, small for spices and seeds, tiny apothecary jars for the smallest, tall narrow for pasta and the like
function jarSize(it) {
  var cap = it.cap, nm = (it.id + ' ' + it.name).toLowerCase(), hv = (hash(it.id + 'js') % 1000) / 1000, r, h;
  if (cap >= 2000) { r = .062; h = .185; }
  else if (cap >= 1000) { r = .05; h = .156; }
  else if (cap >= 500) { r = .045; h = .138; }
  else if (cap >= 300) { r = .041; h = .122; }
  else if (cap >= 150) { r = .037; h = .108; }
  else if (cap >= 60) { r = .033; h = .096; }
  else { r = .028; h = .078; }
  if (cap >= 500 && /rice|atta|flour|maida|besan|sooji|rava|sugar|oats|poha|wheat/.test(nm)) { r *= 1.12; h *= 1.05; }
  if (cap >= 150 && /pasta|spaghetti|vermicelli|noodle|macaroni|papad|breadstick|rose ?water|essence/.test(nm)) { r *= .82; h *= 1.28; }
  if (cap <= 150 && /saffron|hing|asafoetida|vanilla|musk|edible|mace|nutmeg|cardamom|clove/.test(nm)) { r *= .86; h *= .9; }
  return [r * (.97 + hv * .06), h * (.96 + hv * .08)];
}
function buildJar(it) {
  var small = !!it.small, sz = jarSize(it);
  var r = sz[0] * FSC, h = sz[1] * FSC, hb = h * .8, g = new THREE.Group(), obj = { it: it, g: g };
  var K = contentFor(it), fm = contentMat(it, K, lazyNow ? { map: null, bump: null } : contentTex(it, K)), lumpy = !(K.kind === 'powder' || K.kind === 'cream');
  obj.K = K; obj.jr = r; obj.jh = h; obj.jhb = hb; obj.farT = 'jar'; obj.texAwake = !lazyNow; obj.wakeTex = function () { obj.texAwake = true; var TX = contentTex(it, K); fm.map = TX.map; fm.bumpMap = TX.bump; fm.needsUpdate = true; };
  var glass = mesh(jarGeo(r, h, hb, true), jarGlassMat()); g.add(glass); obj.glass = glass; obj.lidM = null;
  var fill = new THREE.Mesh(G.cyl, fm); fill.scale.set(r * .885, .001, r * .885); fill.position.y = h * .07; g.add(fill);
  var heap = new THREE.Mesh(heapGeo(lumpy), fm); heap.position.y = h * .07; heap.scale.set(r * .885, h * (lumpy ? .05 : .035), r * .885); g.add(heap);
  var lid = new THREE.Mesh(lidGeo(r, h, lidColor(it), true), lidMatFor(it)); g.add(lid);
  var seal = new THREE.Mesh(new THREE.TorusGeometry(r * .8, h * .014, 4, 20), JSEAL || (JSEAL = new THREE.MeshLambertMaterial({ color: new THREE.Color(0x6A4A28).convertSRGBToLinear(), emissive: 0x120a04 })));
  seal.rotation.x = Math.PI / 2; seal.position.y = h * .933; g.add(seal); obj.lid = lid; obj.seal = seal;
  var lk = clamp(r / (small ? .04 : .046), .6, 1.3), lw = (small ? .074 : .094) * lk, lh = (small ? .054 : .07) * lk, fmL = (small ? .0168 : .0212) * lk;
  // small jars (spices, side walls): the label wraps further round and stands taller so the name can be read from the room
  if (r < .042) { var big = Math.min(2.55 * (r + .004), .11); lh = Math.min(hb * .62, Math.max(lh, big * .66)); fmL = Math.max(fmL, Math.min(.022, big * .225)); lw = Math.max(lw, big); }
  // slim band set high (Syed): more of the grains show below it
  lh = Math.max(lh * .66, fmL * 2.2); var ly = h * .68;
  var la = lw / (r + .004) / D2R;
  g.add(mesh(arcGeo(r + .004, lh, -la / 2, la), labelMat(it, lw, lh, fmL), 0, ly, 0)); obj.labG = { r: r + .004, w: lw, h: lh, y: ly };
  g.add(mesh(arcGeo(r * 1.012, hb * .8, -62, 7), M.shine, 0, hb * .5 + h * .03, 0));
  var md = mound(obj, g, r * .86, hb, h * .3, it.color), fh = 0;
  obj.applyDet = function () {
    var d = obj.det; if (!d) return;
    d.wall.count = Math.min(d.wall.userData.nW, Math.round(d.wall.userData.nW * fh / Math.max(.01, d.wall.userData.yMax)));
    d.topG.position.y = h * .07 + fh; d.top.visible = d.wall.visible = fh > .01 && lid.visible; d.shine.visible = d.top.visible;
  };
  obj.apply = function (cur) {
    var c = Math.min(cur, 1), over = Math.max(0, cur - 1), s = over > 0 ? Math.min(1, over / .35) : 0;
    fh = (hb * .97 - h * .045) * c; var on = fh > .004;
    fill.visible = on; fill.scale.y = Math.max(fh, .001); if (fm.map) fm.map.repeat.set(2.6, Math.max(.05, fh / (r * 2.1)));
    heap.visible = on && s === 0; heap.position.y = h * .07 + fh;
    lid.visible = seal.visible = s === 0; md(s); obj.applyDet();
  };
  obj.isJar = true;
  return finish(obj, g, r * 2, h * 1.1, r * 2);
}
var SHAKT = null, TINGC = {};
function shakerTex() {
  if (SHAKT) return SHAKT;
  var c = cv(128, 128), x = c.getContext('2d'), g = x.createRadialGradient(50, 46, 4, 64, 64, 62), i;
  g.addColorStop(0, '#F4F4F2'); g.addColorStop(.7, '#C9CBCC'); g.addColorStop(1, '#8F9293');
  x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, 6.3); x.fill();
  x.strokeStyle = 'rgba(60,60,60,.5)'; x.lineWidth = 3; x.beginPath(); x.arc(64, 64, 56, 0, 6.3); x.stroke();
  function hole(px, py, rr) { x.fillStyle = '#1B1B1C'; x.beginPath(); x.arc(px, py, rr, 0, 6.3); x.fill(); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.5; x.beginPath(); x.arc(px, py, rr + 1, .2, 2.8); x.stroke(); }
  hole(64, 64, 4.5);
  for (i = 0; i < 6; i++) hole(64 + Math.cos(i * 1.0472) * 21, 64 + Math.sin(i * 1.0472) * 21, 4);
  for (i = 0; i < 12; i++) hole(64 + Math.cos(i * .5236 + .26) * 40, 64 + Math.sin(i * .5236 + .26) * 40, 3.6);
  return (SHAKT = ctex(c));
}
function tinBodyGeo(r, h, isCan) {
  var key = r.toFixed(4) + '|' + h.toFixed(4) + (isCan ? 'c' : 't'); if (TINGC[key]) return TINGC[key];
  var pts = [[0, 0], [r * .93, 0], [r * .985, h * .012], [r * 1.03, h * .03], [r * 1.03, h * .055], [r * .99, h * .078], [r, h * .1]];
  if (isCan) pts.push([r, h * .3], [r * .955, h * .31], [r * .955, h * .335], [r, h * .345], [r, h * .6], [r * .955, h * .61], [r * .955, h * .635], [r, h * .645]);
  pts.push([r, h * .9], [r * .99, h * .925], [r * 1.03, h * .945], [r * 1.03, h * .975], [r * .98, h]);
  return (TINGC[key] = lathe(pts, 40));
}
function buildTin(it, isCan) {
  var f, r, h;
  if (isCan) { f = clamp(Math.cbrt(it.cap / 400), .9, 1.3); r = .036 * f; h = .09 * f; } else { f = clamp(Math.cbrt(it.cap / 150), .78, it.group === 'gspices' ? 1.1 : 1.4); r = .041 * f; h = .105 * f * (it.cap >= 500 ? .95 : 1); }
  var g = new THREE.Group(), obj = { it: it, g: g }, shaker = !isCan && it.group === 'gspices';
  var bodyM = isCan ? new THREE.MeshPhongMaterial({ color: it.color, specular: 0xffffff, shininess: 60 }) : M.tin;
  g.add(mesh(tinBodyGeo(r, h, isCan), bodyM));
  // soldered side seam (a thin raised strip away from the label)
  var seam = box(.004, h * .78, .003, M.steel, Math.sin(1.35) * (r + .0012), h * .5, Math.cos(1.35) * (r + .0012)); seam.rotation.y = 1.35; g.add(seam);
  var lidM = isCan ? M.tin : new THREE.MeshPhongMaterial({ color: it.color, specular: 0x777777, shininess: 45 });
  var lg = new THREE.Group(); g.add(lg);
  var ly = h * .98, lh = h * .17;
  lg.add(mesh(lathe([[0, ly + lh], [r * .8, ly + lh], [r * .87, ly + lh * .93], [r * 1.05, ly + lh * .9], [r * 1.07, ly + lh * .8], [r * 1.065, ly + lh * .05], [r * 1.0, ly]], 40), lidM));
  var emb = mesh(new THREE.TorusGeometry(r * .6, h * .008, 5, 32), lidM, 0, ly + lh * .96, 0); emb.rotation.x = Math.PI / 2; lg.add(emb);
  if (shaker) {
    var sk = mesh(new THREE.CircleGeometry(r * .74, 32), new THREE.MeshPhongMaterial({ map: shakerTex(), specular: 0x999999, shininess: 70 }), 0, ly + lh * .975, 0); sk.rotation.x = -Math.PI / 2; lg.add(sk);
  } else {
    var tab = mesh(new THREE.TorusGeometry(r * .2, h * .008, 5, 16), M.tin, 0, ly + lh * 1.02, r * .3); tab.rotation.x = Math.PI / 2 - .2; lg.add(tab);
  }
  var lw = isCan ? .068 : Math.min(.084, 2.2 * (r + .004)), lh2 = isCan ? .052 : Math.min(h * .6, .058), la = lw / (r + .004) / D2R;
  g.add(mesh(arcGeo(r + .004, lh2, -la / 2, la), labelMat(it, lw, lh2, isCan ? .0164 : .0196), 0, h * .5, 0)); obj.labG = { r: r + .004, w: lw, h: lh2, y: h * .5 }; obj.farT = isCan ? 'can' : 'tin'; obj.fr = r; obj.fh2 = h;
  g.add(mesh(arcGeo(r + .003, h * .72, 58, 16), M.dark, 0, h * .5, 0));
  var gg = new THREE.CylinderGeometry(r + .005, r + .005, 1, 6, 1, true, 59 * D2R, 14 * D2R); gg.translate(0, .5, 0);
  var gauge = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: isCan ? 0xFFE9B0 : it.color, side: THREE.DoubleSide })); gauge.position.y = h * .14; g.add(gauge);
  g.add(mesh(arcGeo(r * 1.04, h * .7, -66, 4), M.shine, 0, h * .5, 0));
  var md = mound(obj, g, r * .95, h * 1.02, h * .5, it.color);
  obj.apply = function (cur) {
    var c = Math.min(cur, 1), over = Math.max(0, cur - 1), s = over > 0 ? Math.min(1, over / .35) : 0;
    gauge.visible = c > .01; gauge.scale.y = Math.max(.001, h * .68 * c); lg.visible = s === 0; md(s);
  };
  return finish(obj, g, r * 2.1, h * 1.2, r * 2.1);
}
// a filled hessian sack: slumped (wide, soft base, a lean to one side), a near-square plan with rounded corners, creases gathering towards the mouth
function sackBody(rw, seed) {
  var cp = [[0, 0], [.78, 0], [.97, .025], [1.05, .1], [1.07, .26], [1.04, .46], [.99, .64], [.94, .79], [.9, .9], [.88, .97], [.87, 1.0]].map(function (a) { return new THREE.Vector2(a[0], a[1]); });
  var pts = new THREE.SplineCurve(cp).getPoints(30);
  var geo = new THREE.LatheGeometry(pts, 36), pa = geo.attributes.position, r = rnd(seed);
  var ph = [r() * 6.28, r() * 6.28, r() * 6.28], lean = (r() - .5) * .12, lz = (r() - .5) * .06;
  for (var i = 0; i < pa.count; i++) {
    var x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x), ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a));
    var sq = 1 / Math.pow(Math.pow(ca, 3.2) + Math.pow(sa, 3.2), 1 / 3.2);                          // rounded-square plan
    var top = Math.max(0, (y - .55) / .45), low = Math.max(0, 1 - y / .35);
    var k = sq * (1 + .045 * Math.sin(a * 7 + ph[0]) * top * top + .022 * Math.sin(a * 11 + ph[1] + y * 9) * top + .03 * Math.sin(a * 2 + ph[2]) * low + .012 * Math.sin(a * 5 + y * 13 + ph[1]));
    pa.setX(i, x * k + lean * y * y); pa.setZ(i, z * k + lz * y * y); pa.setY(i, y * (1 - .035 * low * (1 + Math.sin(a * 3 + ph[0]))));
  }
  geo.computeVertexNormals(); geo.setAttribute('uv2', new THREE.BufferAttribute(geo.attributes.uv.array, 2));
  return geo;
}
// the rolled mouth: the hessian turned down over itself in a soft, uneven cuff with a frayed hem (unit radius, height in the same unit)
function sackCuffGeo(seed) {
  var prof = [[.8, -.04], [.83, .04], [.88, .09], [.95, .115], [1.02, .1], [1.07, .05], [1.09, -.02], [1.085, -.12], [1.07, -.2]];
  var geo = lathe(prof, 36), pa = geo.attributes.position, r = rnd(seed * 3 + 1), ph = [r() * 6.28, r() * 6.28];
  for (var i = 0; i < pa.count; i++) {
    var x = pa.getX(i), y = pa.getY(i), z = pa.getZ(i), a = Math.atan2(z, x), ca = Math.abs(Math.cos(a)), sa = Math.abs(Math.sin(a));
    var sq = 1 / Math.pow(Math.pow(ca, 3.2) + Math.pow(sa, 3.2), 1 / 3.2), k = sq * (1 + .05 * Math.sin(a * 6 + ph[0]) + .02 * Math.sin(a * 13 + ph[1]));
    var hem = y < -.15 ? .03 * Math.sin(a * 23 + ph[1]) + .02 * Math.sin(a * 41) : 0;
    pa.setX(i, x * k); pa.setZ(i, z * k); pa.setY(i, y + hem + .03 * Math.sin(a * 4 + ph[0]));
  }
  geo.computeVertexNormals(); geo.setAttribute('uv2', new THREE.BufferAttribute(geo.attributes.uv.array, 2));
  return geo;
}
var SACKG = {};
function sackColor(it) { var v = (hash(it.id + 'hs') % 100) / 100; return new THREE.Color(0xFFFFFF).lerp(new THREE.Color(0xE6D2B4), v * .6).lerp(new THREE.Color(it.color), .08); }
// hanging slate tag: the sack's name in chalk on a small slate, tied to the rolled mouth with twine
function sackTagPose(rw, sy, seed) { var r = rnd(seed + 5); return { y: sy * .66, z: rw * .74 * 1.085 + .012, rz: (r() - .5) * .16, top: sy * .93 }; }
function buildSack(it) {
  var f = clamp(Math.cbrt(it.cap / 10000), .62, 1), rw = .17 * f, h = .62 * f, g = new THREE.Group(), obj = { it: it, g: g }, seed = it.id.length * 7 + 3;
  var mat = new THREE.MeshPhongMaterial({ map: M.burlap.map, bumpMap: M.burlap.bumpMap, bumpScale: .12, color: sackColor(it), emissive: 0x2a2214, specular: 0x14110a, shininess: 5, side: THREE.DoubleSide });
  if (REAL.hessian) adopt([{ m: mat }], REAL.hessian, Object.assign({}, TEX.hessian, { keep: false, tint: null }));
  SACKM.push(mat);
  var body = new THREE.Mesh(SACKG['b' + seed] || (SACKG['b' + seed] = sackBody(1, seed)), mat);
  var sg = new THREE.Group(); sg.scale.set(rw, 1, rw * .74); sg.add(body); g.add(sg);
  var cuff = new THREE.Mesh(SACKG['c' + seed] || (SACKG['c' + seed] = sackCuffGeo(seed)), mat); sg.add(cuff);
  // the grain showing in the open mouth
  var top = new THREE.Mesh(SACKG.dome || (SACKG.dome = lathe([[.86, 0], [.7, .045], [.4, .085], [0, .1]], 20)), fillMat(it.color)); sg.add(top);
  var tp0 = sackTagPose(rw, h, seed), tag = mesh(G.plane, labelMat(it, .16, .112, .025, 'slate'), 0, 0, 0); tag.scale.set(.16, .112, 1); g.add(tag);
  var twine = new THREE.Mesh(G.cyl, TWINEM || (TWINEM = new THREE.MeshLambertMaterial({ color: new THREE.Color(0xB8955E).convertSRGBToLinear(), emissive: 0x1a1208 }))); g.add(twine);
  var md = mound(obj, g, rw * .62, 0, .16, it.color); obj.farT = 'sack'; obj.fr = rw; obj.fh2 = h; obj.seed = seed;
  obj.apply = function (cur) {
    var c = Math.min(cur, 1), over = Math.max(0, cur - 1), s = over > 0 ? Math.min(1, over / .35) : 0;
    var sy = h * (.42 + .58 * c); body.scale.y = sy; cuff.position.y = sy * .99; cuff.scale.set(1 + s * .1, rw * (1 + s * .2), 1 + s * .1);
    top.position.y = sy * .97 - rw * .05; top.scale.set(1, rw * (c > .05 ? 1 : .2), 1); top.visible = c > .02;
    sg.scale.x = rw * (1 + s * .1);
    var tp = sackTagPose(rw, sy, seed); tag.position.set(0, tp.y, tp.z); tag.rotation.set(-.06, 0, tp.rz); tag.visible = true;
    var ty0 = tp.y + .112 * .5 * .78, ty1 = sy * .99 - rw * .1, tl = Math.max(.005, ty1 - ty0); twine.scale.set(.0016, tl, .0016); twine.position.set(-Math.sin(tp.rz) * .03, ty0, tp.z - .002);
    obj.dot.position.set(0, sy * .99 + rw * .14 + .016, rw * .74 * .86); obj.dot.scale.setScalar(.014);
    md(s); obj.moundMesh.position.y = sy * 1.02;
  };
  return finish(obj, g, rw * 2.2, h * 1.1, rw * 1.6);
}
var TWINEM = null;
function buildBottle(it) {
  var f = clamp(Math.cbrt(it.cap / 1000), .7, 1.38), r = .04 * f * FSC, h = .2 * (it.cap >= 1000 ? f * 1.05 : f * (it.cap <= 300 ? .95 : 1)) * FSC, g = new THREE.Group(), obj = { it: it, g: g };
  g.add(mesh(lathe(thick([[0, 0], [r * .9, 0], [r, h * .025], [r, h * .56], [r * .92, h * .63], [r * .4, h * .78], [r * .34, h * .87], [r * .36, h * .95]], r * .07, h * .05), 24), M.glass));
  var liq = new THREE.Mesh(G.cyl, fillMat(it.color)); liq.scale.set(r * .92, .001, r * .92); liq.position.y = h * .03; g.add(liq);
  g.add(cylM(r * .42, h * .07, M.brass, 0, h * .93, 0));
  var lw = Math.min(.072, 2.1 * (r + .003)), lh = .064, la = lw / (r + .003) / D2R;
  g.add(mesh(arcGeo(r + .003, lh, -la / 2, la), labelMat(it, lw, lh, .0162), 0, h * .32, 0)); obj.labG = { r: r + .003, w: lw, h: lh, y: h * .32 }; obj.farT = 'bottle'; obj.fr = r; obj.fh2 = h;
  g.add(mesh(arcGeo(r * 1.012, h * .4, -75, 8), M.shine, 0, h * .3, 0));
  obj.apply = function (cur) { var c = Math.min(cur, 1), lh = h * .52 * c; liq.visible = lh > .003; liq.scale.y = Math.max(lh, .001); };
  return finish(obj, g, r * 2, h * 1.05, r * 2);
}
var CK = .55;
function buildCrate(it) {
  var g = new THREE.Group(), gi = new THREE.Group(), obj = { it: it, g: g }, W = .4, Dp = .27, plastic = new THREE.MeshPhongMaterial({ color: 0x2F6FA3, shininess: 30, specular: 0x446688 });
  gi.add(box(W, .02, Dp, plastic, 0, .01, 0));
  gi.add(box(W, .13, .018, plastic, 0, .065, Dp / 2 - .009)); gi.add(box(W, .13, .018, plastic, 0, .065, -Dp / 2 + .009));
  gi.add(box(.018, .13, Dp, plastic, W / 2 - .009, .065, 0)); gi.add(box(.018, .13, Dp, plastic, -W / 2 + .009, .065, 0));
  g.add(gi); gi.scale.setScalar(CK);
  var bots = [], bg = lathe([[0, 0], [.045, 0], [.05, .02], [.05, .2], [.036, .26], [.02, .3], [.02, .33]], 16);
  for (var i = 0; i < 6; i++) {
    var b = new THREE.Group(), bx = (i % 3 - 1) * .125, bz = (Math.floor(i / 3) - .5) * .11;
    b.add(mesh(bg, M.glass));
    b.add(cylM(.044, .19, fillMat(0x8CC4E8), 0, .02, 0));
    b.add(cylM(.024, .03, M.tin, 0, .33, 0));
    b.position.set(bx, .02, bz); gi.add(b); bots.push(b);
  }
  obj.apply = function (cur) { var n = Math.round(cur * it.cap); bots.forEach(function (b, i) { b.visible = i < n; }); };
  obj.farT = 'crate'; obj.fr = W * CK; obj.fh2 = Dp * CK; return finish(obj, g, W * CK, .36 * CK, Dp * CK);
}
