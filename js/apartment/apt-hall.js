/* The hallway and drawing room as one baked space (modern Islamic minimal, same look as the living room).
   Shell, kitchen, dining, prayer area, doors, windows and the moonlight are baked in Blender (apt-models/rooms/hall.glb, hall-local metres).
   The living room (living.glb) is placed at the west end and opened into the hallway; its live fire, dust and curtains come from apt-living.js.
   Here: tap targets for every object and door, moon beams and drifting dust at the two east windows. */
'use strict';
window.APT = window.APT || {};
(function () {
  var A = window.APT, GAIN = 2.25;
  A.hall = { on: true };

  // Build into ctx.parent (hub aptG). ctx.group(id, parent) makes a tappable group. Returns { tick, dispose } or null.
  A.hall.build = function (ctx) {
    var P = ctx.P, root = new P.Group(), dead = false, hid = [];
    ctx.parent.add(root);
    // 1) the baked hall
    A.glb('rooms/hall.glb').then(function (g) {
      if (dead) return;
      var s = g.scene.clone(true);
      s.traverse(function (o) {
        if (!o.isMesh) return;
        var m = o.material, t = m.emissiveMap || m.map;
        if (t) { t.encoding = P.sRGBEncoding; t.anisotropy = 4; }
        o.material = new P.MeshBasicMaterial({ map: t || null, color: 0xffffff, side: P.FrontSide, toneMapped: false });
        o.material.color.setRGB(GAIN * 1.06, GAIN * 0.98, GAIN * 0.86);
      });
      root.add(s);
      // hide the old live-built hallway (floor, walls, ceiling, lanterns, spots) while the baked one is shown
      (window.hallOld || []).forEach(function (o) { if (o.visible) { o.visible = false; hid.push(o); } });
      ctx.kick();
    }).catch(function (e) { console.warn('hall glb ' + (e && (e.message || e))); });

    // 2) tap targets
    function hit(id, c, sz) {
      var g = ctx.group(id, root), m = new P.Mesh(new P.BoxGeometry(sz[0], sz[1], sz[2]), new P.MeshBasicMaterial());
      m.visible = false; m.position.set(c[0], c[1], c[2]); g.add(m);
    }
    hit('kitchen', [-4.3, 1.2, 3.3], [4.2, 2.4, 1.9]);
    hit('dining', [4.2, 0.85, 6.7], [2.6, 1.7, 1.6]);
    hit('prayer', [3.9, 0.15, 4.0], [1.7, 0.4, 1.7]);
    hit('books', [5.55, 1.1, 2.55], [1.5, 2.2, 0.45]);
    hit('door', [0, 1.15, 10.7], [1.3, 2.3, 0.3]);
    hit('garage', [-3.6, 1.15, 10.7], [1.8, 2.3, 0.3]);
    hit('bedroom', [-6.35, 1.1, 9.7], [0.3, 2.2, 1.2]);
    hit('washroom', [6.35, 1.1, 9.7], [0.3, 2.2, 1.2]);
    hit('gym', [6.35, 1.1, 5.5], [0.3, 2.2, 1.2]);
    hit('window', [6.35, 1.4, 3.8], [0.3, 2.1, 1.2]);
    hit('window', [6.35, 1.4, 7.2], [0.3, 2.1, 1.2]);

    // 3) the living area at the west end, opened into the hallway
    var liv = A.living ? A.living.build({
      P: P, parent: root, ox: -6.4, ui: ctx.ui, camera: ctx.camera, kick: ctx.kick, group: ctx.group,
      hide: ['wallS', 'mat', 'fringe', 'rehal', 'book', 'tasbih']
    }) : null;

    // 4) moon beams and dust at the two east windows
    var low = false; try { low = localStorage.getItem('aptq') === 'low'; } catch (e) { }
    var WN = [3.8, 7.2], T = [-0.8, -0.5, -0.1], bp = [], ba = [], bi = [], n0 = 0;
    WN.forEach(function (c) {
      for (var j = 0; j < 7; j++) {
        var wz = c - 0.5 + j / 6;
        [0.62, 2.35].forEach(function (h) { var s = h / 0.5; bp.push(6.4, h, wz); ba.push(0.9); bp.push(6.4 + T[0] * s, 0.02, wz + T[2] * s); ba.push(0.35); });
        bi.push(n0, n0 + 1, n0 + 3, n0, n0 + 3, n0 + 2); n0 += 4;
      }
    });
    var bg = new P.BufferGeometry(); bg.setAttribute('position', new P.Float32BufferAttribute(bp, 3)); bg.setAttribute('a', new P.Float32BufferAttribute(ba, 1)); bg.setIndex(bi);
    var beam = new P.Mesh(bg, new P.ShaderMaterial({
      uniforms: { c: { value: new P.Color(0.72, 0.84, 1.0) }, o: { value: 0.07 } }, transparent: true, depthWrite: false, blending: P.AdditiveBlending, side: P.DoubleSide,
      vertexShader: 'attribute float a;varying float va;void main(){va=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;uniform float o;varying float va;void main(){gl_FragColor=vec4(c,va*o);}'
    })); beam.frustumCulled = false; root.add(beam);
    var cv = document.createElement('canvas'); cv.width = cv.height = 64; var x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    var soft = new P.CanvasTexture(cv), ND = 220, dp = new Float32Array(ND * 3), ph = new Float32Array(ND * 3), db = new Float32Array(ND), dg = new P.BufferGeometry();
    for (var d = 0; d < ND; d++) { dp[d * 3] = -4 + Math.random() * 10; dp[d * 3 + 1] = 0.3 + Math.random() * 2.5; dp[d * 3 + 2] = 2.6 + Math.random() * 7.6; ph[d * 3] = Math.random() * 6.28; ph[d * 3 + 1] = Math.random() * 6.28; ph[d * 3 + 2] = Math.random() * 6.28; }
    dg.setAttribute('position', new P.BufferAttribute(dp, 3)); dg.setAttribute('b', new P.BufferAttribute(db, 1));
    var dustM = new P.ShaderMaterial({
      uniforms: { t: { value: soft }, s: { value: 1 } }, transparent: true, depthWrite: false, blending: P.AdditiveBlending,
      vertexShader: 'attribute float b;varying float vb;uniform float s;void main(){vb=b;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(0.7+b*1.1)*s*(2.4/-mv.z)*34.;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D t;varying float vb;void main(){float a=texture2D(t,gl_PointCoord).a;gl_FragColor=vec4(vec3(1.,.93,.78),a*(.14+vb*.8));}'
    });
    var dust = new P.Points(dg, dustM); dust.frustumCulled = false; root.add(dust);
    var lastQ = 0;
    function apply(force) { var now = Date.now(); if (!force && now - lastQ < 1000) return; lastQ = now; try { low = localStorage.getItem('aptq') === 'low'; } catch (e) { } beam.visible = dust.visible = !low; }
    apply(true);
    function tick(dt, t) {
      var on = liv ? liv.tick(dt, t) : true; apply();
      if (!low) {
        for (var k = 0; k < ND; k++) {
          var i = k * 3; dp[i] += Math.sin(t * 0.21 + ph[i]) * 0.0016 + 0.0004; dp[i + 1] += Math.sin(t * 0.17 + ph[i + 1]) * 0.0012 - 0.0003; dp[i + 2] += Math.sin(t * 0.19 + ph[i + 2]) * 0.0016;
          if (dp[i] > 6.3) dp[i] = -4; if (dp[i + 1] < 0.1) dp[i + 1] = 2.8; if (dp[i + 1] > 2.9) dp[i + 1] = 0.3;
          var s = (6.4 - dp[i]) / 0.8, wy = dp[i + 1] - T[1] * s, wz = dp[i + 2] - T[2] * s, ins = 0;
          if (s > 0 && wy > 0.55 && wy < 2.4) for (var q = 0; q < WN.length; q++) if (Math.abs(wz - WN[q]) < 0.55) ins = 1;
          var tw = 0.55 + 0.45 * Math.sin(t * 1.3 + ph[i]); db[k] += ((ins ? 0.5 + 0.5 * tw : 0.05) - db[k]) * 0.1;
        }
        dg.attributes.position.needsUpdate = true; dg.attributes.b.needsUpdate = true;
      }
      return on !== false || !low ? true : on;
    }
    function dispose() {
      dead = true; if (liv) liv.dispose(); soft.dispose();
      hid.forEach(function (o) { o.visible = true; });
      if (root.parent) root.parent.remove(root);
      root.traverse(function (o) { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach(function (m) { if (m.map) m.map.dispose(); m.dispose(); }); });
    }
    return { tick: tick, dispose: dispose };
  };
})();
