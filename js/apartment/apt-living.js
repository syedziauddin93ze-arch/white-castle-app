/* Living room (modern Islamic minimal), the first baked room.
   The shell, furniture and lighting (moonlight on the prayer mat, fire glow) are baked in Blender into one GLB (apt-models/rooms/living.glb).
   Everything that moves is live and cheap: real filmed fire (video, luma keyed), sparks, dust motes that glow inside the moon beam,
   a faint beam, fluttering sheer curtains (vertex shader), a vignette, wind and crackle sound (starts after the first tap, mute button), quality toggle.
   Room-local coordinates are the Blender ones turned into glTF (x, up, -y). The wrapper maps them to the hall: hall X = z - 7.2, hall Z = 8.9 - x. */
'use strict';
window.APT = window.APT || {};
(function () {
  var A = window.APT;
  var OX = -7.2, OZ = 8.9, RD = 4.2, GAIN = 1.9;

  A.living = { build: function (ctx) { return buildLiving(ctx); } };

  // Blender (x, y, z up) to room-local glTF
  function L(x, y, z) { return [x, z, -y]; }

  function buildLiving(ctx) {
    var P = ctx.P, roomG = ctx.parent || ctx.roomG, ui = ctx.ui, camera = ctx.camera, W = new P.Group(), dead = false;
    W.position.set(ctx.ox != null ? ctx.ox : OX, 0, OZ); W.rotation.y = Math.PI / 2; roomG.add(W);
    var low = false; try { low = localStorage.getItem('aptq') === 'low'; } catch (e) { }
    var snd = true; try { snd = localStorage.getItem('aptsnd') !== 'off'; } catch (e) { }
    var live = new P.Group(); W.add(live);

    // ---- baked room ----
    A.glb('rooms/living.glb').then(function (g) {
      if (dead) return;
      var s = g.scene.clone(true);
      s.traverse(function (o) {
        if (!o.isMesh) return;
        var m = o.material, t = m.emissiveMap || m.map;
        if (t) { t.encoding = P.sRGBEncoding; t.anisotropy = 4; }
        o.material = new P.MeshBasicMaterial({ map: t || null, color: t ? 0xffffff : (m.color ? m.color.getHex() : 0x808080), side: P.DoubleSide, toneMapped: false });
        o.material.color.setRGB(GAIN * 1.06, GAIN * 0.98, GAIN * 0.86);
      });
      (ctx.hide || []).forEach(function (n) { var o = s.getObjectByName(n); if (o) o.visible = false; });
      W.add(s); ctx.kick();
    }).catch(function (e) { console.warn('living glb ' + (e && (e.message || e))); });

    // ---- tap targets (invisible boxes; the hub zooms to them and opens the sheet) ----
    function hit(id, c, sz) {
      var g = ctx.group(id, W), p = L(c[0], c[1], c[2]), m = new P.Mesh(new P.BoxGeometry(sz[0], sz[2], sz[1]), new P.MeshBasicMaterial());
      m.visible = false; m.position.set(p[0], p[1], p[2]); g.add(m);
    }
    hit('sofa', [2.0, 3.65, 0.5], [2.5, 1.1, 1.0]);
    hit('sofa', [2.0, 2.25, 0.35], [1.0, 1.0, 0.7]);
    hit('window', [4.1, 4.1, 1.5], [1.2, 0.3, 2.1]);
    hit('fire', [0.22, 2.3, 0.6], [0.5, 1.4, 0.9]);
    hit('tv', [0.07, 2.3, 1.75], [0.15, 1.2, 0.7]);
    hit('panel', [2.0, 4.12, 1.95], [1.7, 0.12, 1.1]);

    // ---- flat screen TV above the fireplace (live Makkah and Madinah, muted; opens from the tap sheet) ----
    (function () {
      var c = document.createElement('canvas'); c.width = 256; c.height = 144; var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 256, 144); g.addColorStop(0, '#0b0f16'); g.addColorStop(0.45, '#05070b'); g.addColorStop(1, '#0a0e14'); x.fillStyle = g; x.fillRect(0, 0, 256, 144);
      var s2 = x.createLinearGradient(0, 144, 200, 0); s2.addColorStop(0.35, 'rgba(180,200,230,0)'); s2.addColorStop(0.5, 'rgba(180,200,230,.10)'); s2.addColorStop(0.62, 'rgba(180,200,230,0)'); x.fillStyle = s2; x.fillRect(0, 0, 256, 144);
      var tt = new P.CanvasTexture(c); tt.encoding = P.sRGBEncoding;
      var bz = L(0.04, 2.3, 1.75), body = new P.Mesh(new P.BoxGeometry(0.035, 0.67, 1.17), new P.MeshBasicMaterial({ color: 0x0b0c0e, toneMapped: false }));
      body.position.set(bz[0], bz[1], bz[2]); live.add(body);
      var scr = new P.Mesh(new P.PlaneGeometry(1.13, 0.636), new P.MeshBasicMaterial({ map: tt, toneMapped: false }));
      scr.rotation.y = Math.PI / 2; scr.position.set(bz[0] + 0.0185, bz[1], bz[2]); live.add(scr);
    })();

    // ---- shared sprite ----
    function sprite(stops) {
      var c = document.createElement('canvas'); c.width = c.height = 64; var x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      stops.forEach(function (s) { gr.addColorStop(s[0], s[1]); }); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); var t = new P.CanvasTexture(c); return t;
    }
    var soft = sprite([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,.45)'], [1, 'rgba(255,255,255,0)']]);

    // ---- fire: real filmed loop, luma keyed, additive ----
    var vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.setAttribute('muted', ''); vid.preload = 'auto';
    vid.src = 'apt-models/rooms/fire_loop.mp4'; var pp = vid.play(); if (pp && pp.catch) pp.catch(function () { });
    var vt = new P.VideoTexture(vid); vt.minFilter = vt.magFilter = P.LinearFilter; vt.generateMipmaps = false;
    var fireMats = [];
    function fireMat(k) {
      var m = new P.ShaderMaterial({
        uniforms: { t: { value: vt }, k: { value: k } }, transparent: true, depthWrite: false, blending: P.AdditiveBlending, side: P.DoubleSide,
        vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'uniform sampler2D t;uniform float k;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb;float l=max(c.r,max(c.g,c.b));float a=smoothstep(.10,.55,l);float e=smoothstep(0.,.12,v.x)*smoothstep(1.,.88,v.x)*smoothstep(1.,.9,v.y);gl_FragColor=vec4(c*1.25,a*k*e);}'
      }); fireMats.push(m); return m;
    }
    var f1 = L(0.12, 2.3, 0.36), f2 = L(0.26, 2.3, 0.36);
    var pl1 = new P.Mesh(new P.PlaneGeometry(0.95, 0.9), fireMat(0.95)); pl1.position.set(f1[0], f1[1] + 0.45, f1[2]); pl1.rotation.y = Math.PI / 2;
    var pl2 = new P.Mesh(new P.PlaneGeometry(0.7, 0.62), fireMat(0.55)); pl2.position.set(f2[0], f2[1] + 0.31, f2[2]); pl2.rotation.y = Math.PI / 2; pl2.scale.x = -1;
    live.add(pl1); live.add(pl2);
    var glowM = new P.MeshBasicMaterial({ map: soft, color: 0xff7a24, transparent: true, opacity: 0.22, depthWrite: false, blending: P.AdditiveBlending });
    var glow = new P.Mesh(new P.PlaneGeometry(2.6, 1.7), glowM); var gp = L(0.45, 2.3, 0.7); glow.position.set(gp[0], gp[1], gp[2]); glow.rotation.y = Math.PI / 2; live.add(glow);

    // ---- sparks ----
    var NS = 26, sp = new Float32Array(NS * 3), sv = new Float32Array(NS * 4), sg = new P.BufferGeometry();
    function respark(i) { var q = L(0.2 + Math.random() * 0.1, 2.3 + (Math.random() - 0.5) * 0.7, 0.5); sp[i * 3] = q[0]; sp[i * 3 + 1] = q[1]; sp[i * 3 + 2] = q[2]; sv[i * 4] = (Math.random() - 0.3) * 0.08; sv[i * 4 + 1] = 0.25 + Math.random() * 0.35; sv[i * 4 + 2] = (Math.random() - 0.5) * 0.12; sv[i * 4 + 3] = 0.6 + Math.random() * 1.6; }
    for (var si = 0; si < NS; si++) { respark(si); sp[si * 3 + 1] += Math.random() * 0.6; }
    sg.setAttribute('position', new P.BufferAttribute(sp, 3));
    var sparkM = new P.PointsMaterial({ map: soft, color: 0xffb060, size: 0.035, transparent: true, depthWrite: false, blending: P.AdditiveBlending, opacity: 0.9 });
    var sparks = new P.Points(sg, sparkM); sparks.frustumCulled = false; live.add(sparks);

    // ---- moon beam (faint ribbons from the window to the floor) and dust ----
    var T = [-0.30, -0.5, 0.8];   // travel per unit, local (x, up, z)
    var beamM = new P.ShaderMaterial({
      uniforms: { c: { value: new P.Color(0.72, 0.84, 1.0) }, o: { value: 0.07 } }, transparent: true, depthWrite: false, blending: P.AdditiveBlending, side: P.DoubleSide,
      vertexShader: 'attribute float a;varying float va;void main(){va=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'uniform vec3 c;uniform float o;varying float va;void main(){gl_FragColor=vec4(c,va*o);}'
    });
    var bp = [], ba = [], bi = [], n0 = 0;
    for (var i = 0; i < 7; i++) {
      var wx = 3.6 + (i / 6) * 1.0, top = 2.35, bot = 0.62, zg = -(RD - 0.02);
      var pts = [[wx, bot], [wx, top]];
      pts.forEach(function (q, k) { var s = q[1] / 0.5; bp.push(q[0], q[1], zg); ba.push(0.9); bp.push(q[0] + T[0] * s, 0.02, zg + T[2] * s); ba.push(0.35); });
      bi.push(n0, n0 + 1, n0 + 3, n0, n0 + 3, n0 + 2); n0 += 4;
    }
    var bg = new P.BufferGeometry(); bg.setAttribute('position', new P.Float32BufferAttribute(bp, 3)); bg.setAttribute('a', new P.Float32BufferAttribute(ba, 1)); bg.setIndex(bi);
    var beam = new P.Mesh(bg, beamM); beam.frustumCulled = false; live.add(beam);

    var ND = 170, dp = new Float32Array(ND * 3), dph = new Float32Array(ND * 3), db = new Float32Array(ND), dg = new P.BufferGeometry();
    for (var d = 0; d < ND; d++) { dp[d * 3] = 0.4 + Math.random() * 4.6; dp[d * 3 + 1] = 0.3 + Math.random() * 2.4; dp[d * 3 + 2] = -(0.4 + Math.random() * 3.4); dph[d * 3] = Math.random() * 6.28; dph[d * 3 + 1] = Math.random() * 6.28; dph[d * 3 + 2] = Math.random() * 6.28; }
    dg.setAttribute('position', new P.BufferAttribute(dp, 3)); dg.setAttribute('b', new P.BufferAttribute(db, 1));
    var dustM = new P.ShaderMaterial({
      uniforms: { t: { value: soft }, s: { value: 1 } }, transparent: true, depthWrite: false, blending: P.AdditiveBlending,
      vertexShader: 'attribute float b;varying float vb;uniform float s;void main(){vb=b;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=(0.7+b*1.1)*s*(2.4/-mv.z)*34.;gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform sampler2D t;varying float vb;void main(){float a=texture2D(t,gl_PointCoord).a;gl_FragColor=vec4(vec3(1.,.93,.78),a*(.16+vb*.8));}'
    });
    var dust = new P.Points(dg, dustM); dust.frustumCulled = false; live.add(dust);

    // ---- curtains ----
    var curtM = new P.ShaderMaterial({
      uniforms: { time: { value: 0 }, amp: { value: 1 }, ph: { value: 0 }, col: { value: new P.Color(0.80, 0.82, 0.82) } }, transparent: true, depthWrite: false, side: P.DoubleSide,
      vertexShader: 'uniform float time,amp,ph;varying float vt;varying vec2 vu;void main(){vu=uv;float t=1.-uv.y;vt=t;float w=pow(t,1.6);float g=.55+.45*sin(time*1.1+uv.x*3.+ph)+.25*sin(time*2.3+t*4.+ph);vec3 p=position;p.z+=amp*w*(.10+.10*g)+0.035*sin(uv.x*31.+ph)*(.4+.6*t);p.x+=.03*w*sin(time*1.7+t*5.+ph)*amp;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
      fragmentShader: 'uniform vec3 col;varying float vt;varying vec2 vu;void main(){float f=.5+.5*sin(vu.x*31.);gl_FragColor=vec4(col*(.85+.15*f),.20+.12*f+.08*vt);}'
    });
    var cts = [];
    [[3.375, 0.0], [4.825, 2.1]].forEach(function (c) {
      var m = new P.Mesh(new P.PlaneGeometry(0.65, 2.67, 14, 40), curtM.clone()); var q = L(c[0], RD - 0.11, 1.385); m.position.set(q[0], q[1], q[2]); m.material.uniforms.ph.value = c[1]; m.frustumCulled = false; live.add(m); cts.push(m);
    });

    // ---- grade: vignette and a soft teal-orange wash ----
    var gr = document.createElement('div'); gr.className = 'apt-grade';
    gr.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 52%,rgba(8,10,20,.42) 100%),linear-gradient(180deg,rgba(40,70,110,.07),rgba(255,140,60,.05))';
    ui.insertBefore(gr, ui.firstChild.nextSibling);

    // ---- buttons ----
    var bq = document.createElement('button'), bs = document.createElement('button');
    bq.type = bs.type = 'button';
    var sty = 'position:absolute;top:calc(10px + env(safe-area-inset-top));padding:10px 14px;border-radius:20px;border:1px solid #b88a2e;background:rgba(255,250,240,.92);color:#3a2614;font:600 14px system-ui;pointer-events:auto';
    bs.style.cssText = sty + ';right:12px'; bq.style.cssText = sty + ';right:12px;margin-top:52px';
    function labels() { bq.textContent = low ? 'Quality: Low' : 'Quality: High'; bs.textContent = snd ? 'Sound on' : 'Sound off'; }
    labels(); ui.appendChild(bq); ui.appendChild(bs);
    bq.onclick = function () { low = !low; try { localStorage.setItem('aptq', low ? 'low' : 'high'); } catch (e) { } apply(); labels(); ctx.kick(); };
    function apply() { sparks.visible = !low; dust.visible = !low; beam.visible = !low; dustM.uniforms.s.value = low ? 0.8 : 1; }
    apply();

    // ---- sound: wind by the window, crackle by the fire (synthesised, starts after the first tap) ----
    var au = null, started = false, listener = null, wind = null, crack = null;
    function noiseBuf(ac, secs, kind) {
      var n = ac.sampleRate * secs, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), last = 0;
      for (var i = 0; i < n; i++) {
        if (kind === 'wind') { last = last * 0.985 + (Math.random() * 2 - 1) * 0.06; d[i] = last * (0.7 + 0.3 * Math.sin(i / ac.sampleRate * 6.2832 / secs * 2)); }
        else { d[i] = Math.random() < 0.0009 ? (Math.random() * 2 - 1) * (0.4 + Math.random() * 0.6) : (Math.random() < 0.012 ? (Math.random() * 2 - 1) * 0.05 : 0); }
      }
      for (var k = 0; k < 1500; k++) { var f = k / 1500; d[n - 1500 + k] = d[n - 1500 + k] * (1 - f) + d[k] * f; }
      return b;
    }
    function startSound() {
      if (started || dead) return; started = true;
      try {
        if (!P.AudioListener) return;
        listener = new P.AudioListener(); camera.add(listener); var ac = listener.context; if (ac.resume) ac.resume();
        function mk(buf, pos, vol, ref, filt) {
          var s = new P.PositionalAudio(listener); s.setBuffer(buf); s.setLoop(true); s.setRefDistance(ref); s.setRolloffFactor(1.6); s.setVolume(snd ? vol : 0);
          if (filt) { var f = ac.createBiquadFilter(); f.type = filt[0]; f.frequency.value = filt[1]; s.setFilter(f); }
          var q = L(pos[0], pos[1], pos[2]); s.position.set(q[0], q[1], q[2]); W.add(s); s.play(); return s;
        }
        wind = mk(noiseBuf(ac, 6, 'wind'), [4.1, 3.9, 1.6], 2.2, 1.4, ['lowpass', 900]);
        crack = mk(noiseBuf(ac, 5, 'crack'), [0.3, 2.3, 0.5], 1.8, 1.2, ['highpass', 500]);
      } catch (e) { console.warn('sound ' + e); }
    }
    function onTap() { startSound(); }
    document.addEventListener('pointerdown', onTap, true);
    bs.onclick = function () { snd = !snd; try { localStorage.setItem('aptsnd', snd ? 'on' : 'off'); } catch (e) { } if (wind) wind.setVolume(snd ? 2.2 : 0); if (crack) crack.setVolume(snd ? 1.8 : 0); labels(); startSound(); };

    // ---- per-frame ----
    var acc = 0, wv = new P.Vector3();
    function tick(dt, t) {
      acc += dt; if (low && acc < 0.05) return false; var d = acc; acc = 0;
      var fl = 0.82 + 0.18 * Math.sin(t * 9.0) * Math.sin(t * 5.3 + 1.0) + 0.06 * Math.sin(t * 23.0);
      glowM.opacity = 0.2 * fl; fireMats.forEach(function (m) { m.uniforms.k.value = (0.9 + 0.1 * fl); });
      if (!low) {
        for (var i = 0; i < NS; i++) {
          sv[i * 4 + 3] -= d; if (sv[i * 4 + 3] <= 0 || sp[i * 3 + 1] > 2.6) { respark(i); continue; }
          sp[i * 3] += sv[i * 4] * d + Math.sin(t * 3 + i) * 0.002; sp[i * 3 + 1] += sv[i * 4 + 1] * d; sp[i * 3 + 2] += sv[i * 4 + 2] * d + Math.cos(t * 2.4 + i) * 0.002;
        }
        sg.attributes.position.needsUpdate = true;
        for (var k = 0; k < ND; k++) {
          var x = k * 3; dp[x] += Math.sin(t * 0.21 + dph[x]) * 0.0016 + 0.0006; dp[x + 1] += Math.sin(t * 0.17 + dph[x + 1]) * 0.0012 - 0.0004; dp[x + 2] += Math.sin(t * 0.19 + dph[x + 2]) * 0.0016;
          if (dp[x] > 5.2) dp[x] = 0.3; if (dp[x + 1] < 0.1) dp[x + 1] = 2.7; if (dp[x + 1] > 2.9) dp[x + 1] = 0.3;
          // inside the moon beam? walk the point back along the travel to the window plane
          var s = (dp[x + 2] + (RD - 0.02)) / T[2], wx = dp[x] - T[0] * s, wy = dp[x + 1] - T[1] * s, ins = s > 0 && Math.abs(wx - 4.1) < 0.55 && wy > 0.55 && wy < 2.4;
          var tw = 0.55 + 0.45 * Math.sin(t * 1.3 + dph[x]); db[k] += ((ins ? 0.5 + 0.5 * tw : 0.05) - db[k]) * 0.1;
        }
        dg.attributes.position.needsUpdate = true; dg.attributes.b.needsUpdate = true;
        cts.forEach(function (c) { c.material.uniforms.time.value = t; c.material.uniforms.amp.value = 1; });
      } else cts.forEach(function (c) { c.material.uniforms.time.value = 0; c.material.uniforms.amp.value = 0.5; });
      if (wind && snd) {   // wind swells near the window
        W.updateMatrixWorld(true); wv.set(0, 1.4, -3.6).applyMatrix4(W.matrixWorld);
        var dd = camera.position.distanceTo(wv); wind.setVolume(Math.max(0.25, Math.min(2.4, 3.2 - dd * 0.55)) * (0.85 + 0.15 * Math.sin(t * 0.5)));
      }
      return true;
    }
    function dispose() {
      dead = true; document.removeEventListener('pointerdown', onTap, true);
      try { vid.pause(); vid.removeAttribute('src'); vid.load(); } catch (e) { } vt.dispose(); soft.dispose();
      [wind, crack].forEach(function (s) { if (s) { try { s.stop(); } catch (e) { } if (s.parent) s.parent.remove(s); } });
      if (listener) { camera.remove(listener); try { listener.context.suspend(); } catch (e) { } }
      [gr, bq, bs].forEach(function (e) { if (e.parentNode) e.parentNode.removeChild(e); });
      live.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
    }
    return { tick: tick, dispose: dispose };
  }
})();
