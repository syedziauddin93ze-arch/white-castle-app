/* Shared materials and geometries, photo-texture wiring, item-builder contract.
   Continues the 3D scene; shares globals with the other js/scene files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ---------- shared materials and geometries ----------
function initShared() {
  var P = THREE, fl = woodSet('floor'), sh = woodSet('shelf');
  M.glass = new P.MeshPhysicalMaterial({ transparent: true, opacity: .3, roughness: .05, metalness: 0, reflectivity: .7, depthWrite: false, side: P.DoubleSide, envMapIntensity: 1.4 }); M.glass.color.set(0xD8EEF0).convertSRGBToLinear(); M.glass.userData.env = 'glass';
  M.shine = new P.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .34, depthWrite: false });
  M.brass = pbr({ color: 0xC9962E, metalness: 1, roughness: .26, emissive: 0x0d0701, envMapIntensity: 1.1 }); M.brass.userData.env = 'metal';
  M.tin = pbr({ color: 0xF0ECE2, metalness: .45, roughness: .34, emissive: 0x14120e }); M.tin.userData.env = 'metal';
  M.dark = new P.MeshLambertMaterial({ color: 0x2B2118 });
  M.hit = new P.MeshBasicMaterial({ visible: false });
  M.red = new P.MeshBasicMaterial({ color: 0xFF3B2A });
  M.burlap = new P.MeshLambertMaterial({ map: burlapTex(), bumpMap: burlapTex(1), bumpScale: .2, emissive: 0x1a1810 });
  // walnut: world-scaled (one canvas = 1 m), rough-sawn
  var fm = woodMaps(fl, [1, 1]), sm = woodMaps(sh, [1, 1]);
  M.floor = pbr({ map: fm.map, roughnessMap: fm.roughnessMap, bumpMap: fm.bumpMap, bumpScale: .5, roughness: .95, metalness: 0, color: 0xFFFFFF });
  M.wood = pbr({ map: sm.map, roughnessMap: sm.roughnessMap, bumpMap: sm.bumpMap, bumpScale: .5, roughness: .95, metalness: 0, color: 0xFFF2E0 }); M.wood.userData.wd = 1;
  M.woodLite = pbr({ map: sm.map, roughnessMap: sm.roughnessMap, bumpMap: sm.bumpMap, bumpScale: .5, roughness: .95, metalness: 0, color: 0xFFFFFF }); M.woodLite.userData.wd = 1;
  M.stone = new P.MeshPhysicalMaterial({ map: stoneTex(), roughness: .3, metalness: 0, clearcoat: .55, clearcoatRoughness: .18, envMapIntensity: .9 }); M.stone.userData.env = 'stone';
  M.splash = pbr({ map: subwayTex(), roughness: .3, metalness: 0 }); M.splash.map.repeat.set(1 / .6, 1 / .3);
  M.wall = pbr({ map: stoneBlockTex(), bumpMap: stoneBlockTex(1), bumpScale: 1.6, roughness: .95, metalness: 0, emissive: 0x120d08 });
  M.dressed = pbr({ color: 0xE9D6B8, roughness: .95, metalness: 0, emissive: 0x140e08, side: THREE.DoubleSide });   // dressed surround stones (arch voussoirs, lintels, quoins): same sandstone, a lighter cut
  M.lime = pbr({ map: plasterBump(), color: 0xF3E6CE, roughness: .95, metalness: 0, emissive: 0x2e2010 }); M.lime.map = null; M.lime.bumpMap = plasterBump(); M.lime.bumpScale = .02;
  M.ceil = pbr({ color: 0xEADFC9, roughness: .95, metalness: 0 });
  M.brick = pbr({ map: brickTex(), color: 0x8C6E60, roughness: .92, metalness: 0, bumpMap: brickTex(1), bumpScale: 1 });
  M.brick.map.repeat.set(3 / 1.9, 3 / 2.2); M.brick.bumpMap.repeat.set(3 / 1.9, 3 / 2.2);
  M.cab = pbr({ map: paintTex(), color: 0xFFFFFF, roughness: .6, metalness: 0 }); M.cab.userData.wd = 1;
  M.steel = pbr({ map: brushedTex(), roughnessMap: brushedRough(), roughness: 1, metalness: .92, envMapIntensity: 1.1 }); M.steel.userData.env = 'metal'; M.steel.roughnessMap.repeat.set(3, 3); M.steel.map.repeat.set(3, 3);
  M.shadow = new P.MeshBasicMaterial({ map: radialTex([[0, 'rgba(30,16,4,.55)'], [.6, 'rgba(30,16,4,.25)'], [1, 'rgba(30,16,4,0)']], 64), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  M.grain = grainTex();
  (function () { var c = cv(4, 64), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(34,18,4,.5)'); g.addColorStop(.5, 'rgba(34,18,4,.16)'); g.addColorStop(1, 'rgba(34,18,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); M.aoV = new P.MeshBasicMaterial({ map: ctex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }); })();
  (function () { var c = cv(64, 64), x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 8, 32, 32, 46); g.addColorStop(0, 'rgba(60,70,80,0)'); g.addColorStop(.6, 'rgba(60,70,80,.05)'); g.addColorStop(1, 'rgba(50,60,70,.32)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); M.aoWall = new P.MeshBasicMaterial({ map: ctex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }); })();
  M.wallShadow = new P.MeshBasicMaterial({ map: radialTex([[0, 'rgba(40,24,8,.42)'], [.55, 'rgba(40,24,8,.2)'], [1, 'rgba(40,24,8,0)']], 64), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 });
  G.plane = new P.PlaneGeometry(1, 1);
  G.box = new P.BoxGeometry(1, 1, 1);
  G.sph = new P.SphereGeometry(1, 10, 8);
  G.cyl = new P.CylinderGeometry(1, 1, 1, 28); G.cyl.translate(0, .5, 0);
  G.cone = new P.ConeGeometry(1, 1, 24); G.cone.translate(0, .5, 0);
  G.ring = new P.TorusGeometry(1, .08, 8, 28);
  M.fills = {};
  initPM();
}

// ---------- photo-texture wiring: placeholders first, real files swapped in when they arrive ----------
function surfaceTargets() {
  return {
    floor: [{ m: M.floor, rot: 1 }],
    shelfBoards: [{ m: M.woodLite, off: [.31, .17] }, { m: PM.woodLite, off: [.31, .17] }, { m: PM.woodV, off: [.1, .5], tint: 0xD1AE97 }],
    shelfWood: [{ m: PM.wood, rot: 1, off: [.6, .2] }],
    trimWood: [{ m: M.wood, off: [.31, .17] }],
    counterStone: [{ m: M.stone }],
    stoneWall: [{ m: M.wall }, { m: M.dressed, tint: 0xFFEAD2, off: [.37, .21], tile: [1.1, 1.1] }],
    nichePlaster: [{ m: M.lime }],
    cabPaint: [{ m: M.cab }, { m: PM.sage }],
    butcher: [{ m: PM.butcher }],
    cork: [{ m: PM.cork }],
    tile: [{ m: M.splash }],
    wicker: [{ m: PM.wickerV }],
    hessian: [{ m: M.burlap }].concat(SACKM.map(function (m) { return { m: m }; })),
    metal: [{ m: M.steel }, { m: PM.brassCap, tile: [.3, 1.2], tint: [2.0, 1.78, 1.35], rough: .75, metalness: .72, nscale: .35 }, { m: M.brass, tile: [.4, .4], tint: [1.0, .56, .1], rough: .85, metalness: 1, nscale: .3 }],
    metal2: [{ m: PM.metalV }]
  };
}
function startTexLoad() {
  var man = {}, ST = surfaceTargets(), left = 0, any = false;
  addUV2(scene);
  function settle() { if (--left <= 0 && any) arrive(); }
  function go() {
    Object.keys(ST).forEach(function (sf) {
      var spec = TEX[sf], ent = man[sf], tg = ST[sf];
      if (!spec || !ent) return;                // a surface without a manifest entry keeps its procedural placeholder
      left++;
      var o = typeof ent === 'string' ? { name: ent } : ent, nm = window.WCQ < 2 && o.lo ? o.lo : o.name;
      loadMaterialSet(o.dir || spec.dir, nm, { ext: o.ext, maps: o.maps || spec.maps, done: function (set) {
        if (!set) { settle(); return; }
        if (spec.planks && set.map) set = plankFloor(set, spec);
        if (spec.strips && set.map) set = butcherStrips(set, spec);
        var base = Object.assign({}, spec); if (o.tile) base.tile = o.tile; base.keep = false;
        tg = tg.map(function (t) { var u = Object.assign({}, t); if (t.tint == null) delete u.tint; return u; });
        if (spec.blocks && set.map) { var raw = tg.filter(function (t) { return t.raw; }); tg = tg.filter(function (t) { return !t.raw; }); if (raw.length) adopt(raw, set, base); set = stoneBlocks(set, spec); }
        adopt(tg, set, base); REAL[sf] = set;
        if (sf === 'hessian' && FARM && FARM.burlap) adopt([{ m: FARM.burlap }], set, base);
        if (sf === 'shelfWood' && set.map && set.map.image) { REAL.shelf = set.map.image; if (M.doorC) { drawDoor(M.doorC); M.doorT.needsUpdate = true; } }
        any = true; settle();
      } });
    });
  }
  xhrJSON(TEX.manifest, function (j) { man = j || {}; go(); }, function () { go(); });
  // slate for the sack tags: one clean crop of the Poly Haven slate; the tags redraw (near and far) once it is in
  tLoad('tex/ph/slate_floor/slate_tag.jpg', function (t) {
    REAL.slate = t.image;
    labels.forEach(function (e) { if (e.style === 'slate' && e.c) { drawLabel(e.c, e.text, e.fpx, 'slate'); e.t.needsUpdate = true; } });
    Object.keys(FLC).forEach(function (k) { if (FLC[k].slate) delete FLC[k]; });
    Object.keys(zones).forEach(function (g) { var zn = zones[g]; if (zn.far && (zn.list || []).some(function (o) { return o.farT === 'sack'; })) { zn.far.dirty = true; if (!zn.detail) farBuild(zn); } });
    dirty = true;
  });
}
function loadHdri() {
  var q = /[?&]hdri=(\w+)/.exec(location.search), url = q ? 'tex/hdri/' + q[1] + '.jpg' : TEX.hdri;
  tLoad(url, function (t) {
    try {
      t.mapping = THREE.EquirectangularReflectionMapping; t.encoding = THREE.sRGBEncoding;
      var pm = new THREE.PMREMGenerator(renderer), rt = pm.fromEquirectangular(t); pm.dispose(); t.dispose();
      scene.environment = rt.texture; REAL.hdri = true; tuneEnv(); arrive();
    } catch (e) { console.warn('HDRI skipped', e); }
  }, function () { /* procedural environment stays */ });
}
// envMapIntensity per material class once the real environment is in: warm lights rule diffuse surfaces, glass and metal reflect
function tuneEnv() {
  var E = TEX.hdriEnv;
  scene.traverse(function (o) {
    if (!o.material) return;
    [].concat(o.material).forEach(function (m) {
      if (!m.isMeshStandardMaterial) return;
      var cls = m.userData.env || (m.transparent ? 'glass' : m.metalness > .4 ? 'metal' : m.roughness < .4 ? 'stone' : 'diffuse');
      m.envMapIntensity = E[cls]; m.needsUpdate = true;
    });
  });
  dirty = true;
}
function fillMat(col) {
  var m = M.fills[col];
  if (!m) m = M.fills[col] = new THREE.MeshLambertMaterial({ color: col, map: M.grain, emissive: new THREE.Color(col).multiplyScalar(.12) });
  return m;
}
function box(w, h, d, mat, x, y, z) {
  var m = new THREE.Mesh(mat.userData.wd ? boxGeo(w, h, d) : G.box, mat);
  if (!mat.userData.wd) m.scale.set(w, h, d);
  m.position.set(x, y, z); return m;
}
function mesh(geo, mat, x, y, z) { var m = new THREE.Mesh(geo, mat); m.position.set(x || 0, y || 0, z || 0); return m; }
function cylM(r, h, mat, x, y, z) { var m = new THREE.Mesh(G.cyl, mat); m.scale.set(r, h, r); m.position.set(x || 0, y || 0, z || 0); return m; }
function arcGeo(r, h, startDeg, lenDeg) { return new THREE.CylinderGeometry(r, r, h, 18, 1, true, startDeg * D2R, lenDeg * D2R); }
// closed glass wall: the outer profile, across the rim, back down an inner profile; the inner floor sits bt above the bottom (a thick base)
function thick(pts, t, bt) {
  var out = pts.slice(), inn = [], i, p;
  for (i = pts.length - 1; i >= 1; i--) { p = pts[i]; inn.push([Math.max(.0005, p[0] - t), Math.max(p[1], bt)]); }
  inn.push([0, bt]); return out.concat(inn);
}
function lathe(pts, seg) { return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg || 28); }

// ---------- item builders. every builder returns obj {g, w, h, d, apply(cur)} ----------
function finish(obj, g, w, h, d) {
  obj.g = g; obj.w = w; obj.h = h; obj.d = d;
  var hit = new THREE.Mesh(G.box, M.hit);
  hit.scale.set(w + .05, h + .06, d + .05); hit.position.y = h / 2; hit.userData.id = obj.it.id;
  g.add(hit); (hitsTo || hits).push(hit);
  var sh = new THREE.Mesh(G.plane, M.shadow); sh.rotation.x = -Math.PI / 2; sh.scale.set(w * 1.9, d * 1.9, 1); sh.position.y = .004;
  g.add(sh); obj.sh = sh;
  var dot = new THREE.Mesh(G.sph, M.red); dot.scale.set(.02, .02, .02); dot.position.set(0, h + .012, d * .18); dot.visible = false;
  g.add(dot); obj.dot = dot;
  return obj;
}
// heap above the rim plus a few grains on the shelf when the amount is over the container size
function mound(obj, g, r, y, mh, col) {
  var m = new THREE.Mesh(G.cone, fillMat(col)); m.scale.set(r, .01, r); m.position.y = y; m.visible = false; m.userData.mound = true; g.add(m);
  var sp = new THREE.Group(); sp.visible = false;
  var rr = rnd(obj.it.id.length * 13 + 1);
  for (var i = 0; i < 7; i++) {
    var s = new THREE.Mesh(G.sph, fillMat(col)), a = rr() * 6.28, d = r * (1.05 + rr() * .5);
    s.scale.set(.012, .009, .012); s.position.set(Math.sin(a) * d, .008, Math.cos(a) * d * .8 + .02); sp.add(s);
  }
  g.add(sp);
  obj.moundMesh = m;
  return function (s) { m.visible = s > 0; m.scale.y = Math.max(.01, mh * (.12 + .88 * s)); sp.visible = s > 0; sp.scale.setScalar(Math.max(.01, s)); };
}
