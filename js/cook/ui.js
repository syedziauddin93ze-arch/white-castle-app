(function () {
  'use strict';
  var WC = window.WC, E = window.CookEngine, UI = window.CookUI;
  if (!WC || !E) return;
  var CS = E.CS, RMAP = E.RMAP, esc = E.esc, clamp = E.clamp;
  function $(s, r) { return (r || document).querySelector(s); }
  var SC = null, flatMode = false, lastLayout = null, lastEntries = [], renderT = 0;
  var TYPE_COL = { spice: '#C98A3C', herb: '#4F9A3A', veg: '#C9573B', protein: '#D9A08F', aromatic: '#E9DDB5', dry: '#E2B25E', liquid: '#E0B83B', dairy: '#F4EEDC', fruit: '#E8C93C' };
  function swatch(e, st) { var it = st && st.it; return (it && it.color) || TYPE_COL[e.ing.type] || '#C9B38A'; }
  function find(rid) { return RMAP[rid]; }

  // ----- recipe list -----
  function renderList() {
    var q = CS.query.trim().toLowerCase(), html = '', n = 0;
    var sorted = UI.RECIPES.slice().sort(function (a, b) { return (CS.fav[b.id] ? 1 : 0) - (CS.fav[a.id] ? 1 : 0); });
    sorted.forEach(function (r, i) {
      if (q && (r.name + ' ' + r.blurb + ' ' + r.ingredients.map(function (g) { return g.name; }).join(' ')).toLowerCase().indexOf(q) < 0) return;
      n++;
      html += '<button class="rcard kraft" type="button" data-r="' + r.id + '" style="--r:' + ((i % 2 ? .5 : -.5)) + 'deg"><h3>' + esc(r.name) + '</h3><p>' + esc(r.blurb) + '</p>' +
        '<div class="rbadges"><span class="rb">Serves ' + r.servings + '</span><span class="rb dk">' + r.time + ' min</span><span class="rb dk">' + r.ingredients.length + ' ingredients</span>' +
        '<span class="rb fav" data-fav="' + r.id + '" role="button" aria-label="Favourite" style="margin-left:auto;min-width:44px;min-height:28px;justify-content:center">' + (CS.fav[r.id] ? '♥' : '♡') + '</span></div></button>';
    });
    $('#csCards').innerHTML = n ? html : '<div class="cs-empty kraft">No recipe matches that. Try another word.</div>';
  }
  $('#csCards').addEventListener('click', function (ev) {
    var f = ev.target.closest('[data-fav]');
    if (f) { var id = f.getAttribute('data-fav'); CS.fav[id] = !CS.fav[id]; E.saveCook(); renderList(); return; }
    var c = ev.target.closest('[data-r]'); if (c) openRecipe(c.getAttribute('data-r'));
  });
  $('#csSearch').addEventListener('input', function () { CS.query = this.value; renderList(); });
  $('#csYtGo').addEventListener('click', function () { $('#csStub').hidden = false; });
  $('#csYt').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#csStub').hidden = false; });

  // ----- screens -----
  function showView(v) {
    CS.view = v;
    $('#csList').style.display = v === 'list' ? '' : 'none';
    var b = $('#csBoard'); b.hidden = v !== 'board'; b.style.display = v === 'board' ? 'flex' : 'none';
  }
  function openRecipe(rid) {
    var r = find(rid); CS.rid = rid; CS.servings = 2; CS.sel = null;
    CS.board = r.board; CS.surf = r.surface;
    $('#cbName').textContent = r.name; $('#cbScroll').scrollTop = 0;
    $('#cbStepsOl').innerHTML = r.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    $('#cbSteps').open = false;
    showView('board');
    ensureScene();
    renderAll(false);
  }
  function backToList() { disposeScene(); showView('list'); renderList(); }
  $('#cbBack').addEventListener('click', backToList);

  function ensureScene() {
    if (SC || flatMode) return;
    var host = $('#bwrap'), old = $('#bcv'), nc = document.createElement('canvas'); nc.id = 'bcv'; nc.setAttribute('aria-label', old.getAttribute('aria-label')); old.parentNode.replaceChild(nc, old);
    if (!/[?&]flat\b/.test(location.search) && window.CookScene && window.THREE) {
      try { SC = window.CookScene.create({ host: host, canvas: $('#bcv'), labels: $('#blabs'), onPick: function (k) { selectKey(k, true); } }); } catch (e) { SC = null; if (window.console) console.warn('Board scene failed, using 2D', e); }
    }
    if (!SC) { flatMode = true; }
    $('#bcv').style.display = SC ? '' : 'none'; $('#blabs').style.display = SC ? '' : 'none'; $('#flat').hidden = !!SC;
    $('#optBoard').style.display = $('#optSurf').style.display = SC ? '' : 'none';
    if (SC) { SC.setStyle(CS.board, CS.surf); }
  }
  function disposeScene() { if (SC) { SC.dispose(); SC = null; } flatMode = false; }
  window.addEventListener('resize', function () { if (CS.view === 'board' && $('#cs').classList.contains('open')) { if (SC) SC.resize(); renderAll(false, true); } });

  // ----- render everything for the current recipe/servings -----
  function dims() {
    var host = $('#bwrap'), w = host.clientWidth || 430, h = host.clientHeight || 500;
    return { W: 54, H: clamp(54 * h / w, 50, 76) };
  }
  function renderAll(animate, resizeOnly) {
    var r = find(CS.rid); if (!r) return;
    var ents = E.entries(), d = dims();
    lastEntries = ents;
    var style = CS.board || r.board;
    var layout = E.buildLayout(ents, d.W, d.H, style, r.id);
    lastLayout = layout;
    var meta = {};
    ents.forEach(function (e) { var st = E.status(e); e.st = st; meta[e.key] = { name: shortName(e.ing.name), amt: E.qtyStr(e.ing, e.q), short: st.s === 'sh' ? E.shortText(st) : '', ing: e.ing, q: e.q, it: st.it || null, added: e.added }; });
    if (SC) SC.update(layout, meta, !!animate); else renderFlat(layout, meta);
    $('#srvN').textContent = CS.servings; $('#srvMinus').disabled = CS.servings <= 1; $('#srvPlus').disabled = CS.servings >= 12;
    $('#cbSub').textContent = 'Serves ' + CS.servings + '  |  ' + r.time + ' min' + (CS.servings !== r.servings ? '  |  recipe is for ' + r.servings : '');
    renderPer(ents);
    renderCards(ents);
    renderStatus(ents);
    if (CS.sel) markSel(CS.sel, false);
  }
  function shortName(n) { return n.replace(/,.*$/, '').replace(/ (powder|seeds|stick)$/i, '').replace(/^Green (cardamom)/i, function (a, b) { return b.charAt(0).toUpperCase() + b.slice(1); }).replace(/^Dried red chilies/i, 'Red chilies'); }
  function renderPer(ents) {
    var mains = ents.filter(function (e) { return e.role === 'main' && (e.ing.unit === 'g' || e.ing.unit === 'count'); }).slice(0, 3), n = CS.servings, parts = [];
    mains.forEach(function (e) {
      var per = e.q / n;
      parts.push(e.ing.unit === 'g' ? Math.max(5, Math.round(per / 5) * 5) + ' g ' + shortName(e.ing.name).toLowerCase().replace(/^fresh /, '') : E.qtyStr(e.ing, Math.max(.25, Math.round(per * 4) / 4)).toLowerCase());
    });
    $('#cbPer').innerHTML = '<b>Per person:</b> ' + (parts.length ? esc(parts.join(', ')) : 'a balanced plate') + '. Spices and oil scale with the servings.';
  }
  function renderCards(ents) {
    var html = '', rem = (CS.removed[CS.rid] || []).length;
    ents.forEach(function (e) {
      var st = e.st, sub = E.subStr(e.ing, e.q), prep = e.ing.prep && e.ing.prep !== 'whole' && e.ing.prep !== 'ground' ? e.ing.prep : '';
      var tags = (st.s === 'sh' ? '<span class="tg sh">' + esc(E.shortText(st)) + '</span>' : st.s === 'ok' ? '<span class="tg">in stock</span>' : '<span class="tg nt">not tracked</span>') + (e.added ? ' <span class="tg ad">added by you</span>' : '');
      html += '<div class="ic kraft" data-k="' + e.key + '" tabindex="0" role="button" aria-label="' + esc(e.ing.name) + '"><i class="sw2" style="background:' + swatch(e, st) + '"></i><div class="ic-m"><b>' + esc(e.ing.name) + '</b><span>' + esc(prep) + '</span>' + tags + '</div>' +
        '<div class="ic-a">' + esc(E.qtyStr(e.ing, e.q)) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div><button class="ic-e" type="button" data-edit="' + e.key + '" aria-label="Edit ' + esc(e.ing.name) + '"><svg viewBox="0 0 24 24"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg></button></div>';
    });
    if (rem) html += '<button class="cb-add" id="cbRestore" type="button" style="justify-self:start">Restore ' + rem + ' removed</button>';
    $('#cbCards').innerHTML = html;
  }
  function renderStatus(ents) {
    var shorts = ents.filter(function (e) { return e.st.s === 'sh'; }), trk = ents.filter(function (e) { return e.st.s !== 'nt'; }).length;
    var el = $('#pcTxt'); el.className = shorts.length ? 'sh' : '';
    el.textContent = shorts.length ? shorts.length + ' short in the pantry' : trk ? 'All in stock' : 'Nothing tracked in the pantry';
    $('#pcAdd').hidden = !shorts.length;
  }

  // ----- selection (list <-> board) -----
  function selectKey(k, fromBoard) {
    CS.sel = CS.sel === k && fromBoard ? null : k;
    markSel(CS.sel, true);
    if (SC) SC.select(CS.sel);
    if (flatMode) document.querySelectorAll('#flat .fchip').forEach(function (c) { c.classList.toggle('sel', c.getAttribute('data-k') === CS.sel); });
  }
  function markSel(k, scroll) {
    document.querySelectorAll('#cbCards .ic').forEach(function (c) { c.classList.toggle('sel', c.getAttribute('data-k') === k); });
    if (false) { var c = $('#cbCards .ic[data-k="' + k + '"]'); if (c) { var sc = $('#cbScroll'), r = c.getBoundingClientRect(), s = sc.getBoundingClientRect(); if (r.top < s.top || r.bottom > s.bottom) c.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  }
  var lp = null;
  $('#cbCards').addEventListener('click', function (ev) {
    if (lp === 'fired') { lp = null; return; }
    if (ev.target.id === 'cbRestore') { delete CS.removed[CS.rid]; E.saveCook(); renderAll(true); return; }
    var ed = ev.target.closest('[data-edit]'); if (ed) { openEdit(ed.getAttribute('data-edit')); return; }
    var c = ev.target.closest('.ic'); if (!c) return;
    var k = c.getAttribute('data-k'); CS.sel = CS.sel === k ? null : k; markSel(CS.sel, false); if (SC) SC.select(CS.sel);
    if (flatMode) document.querySelectorAll('#flat .fchip').forEach(function (x) { x.classList.toggle('sel', x.getAttribute('data-k') === CS.sel); });
    if (CS.sel) { var bs = $('#cbScroll'); if (bs.scrollTop > 60) bs.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  (function () {
    var t = null;
    $('#cbCards').addEventListener('pointerdown', function (ev) { var c = ev.target.closest('.ic'); if (!c || ev.target.closest('[data-edit]')) return; lp = null; clearTimeout(t); t = setTimeout(function () { lp = 'fired'; openEdit(c.getAttribute('data-k')); }, 550); });
    ['pointerup', 'pointerleave', 'pointercancel', 'pointermove'].forEach(function (n) { $('#cbCards').addEventListener(n, function () { clearTimeout(t); }); });
  })();
  $('#cbCards').addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { var c = e.target.closest('.ic'); if (c && e.target === c) { e.preventDefault(); c.click(); } } });

  // ----- servings -----
  function setServings(n) { n = clamp(n, 1, 12); if (n === CS.servings) return; CS.servings = n; renderAll(true); }
  $('#srvMinus').addEventListener('click', function () { setServings(CS.servings - 1); });
  $('#srvPlus').addEventListener('click', function () { setServings(CS.servings + 1); });
  $('#optBoard').addEventListener('click', function () { CS.board = CS.board === 'oak' ? 'olive' : 'oak'; if (SC) SC.setStyle(CS.board, CS.surf); renderAll(true); });
  $('#optSurf').addEventListener('click', function () { CS.surf = CS.surf === 'slate' ? 'linen' : 'slate'; if (SC) SC.setStyle(CS.board, CS.surf); syncOpts(); });
  function syncOpts() { $('#optBoard').textContent = 'Board: ' + (CS.board === 'oak' ? 'oak paddle' : 'olive slab'); $('#optSurf').textContent = 'Surface: ' + (CS.surf === 'slate' ? 'slate' : 'linen'); }
  var oldRA = renderAll; renderAll = function (a, r) { syncOpts(); oldRA(a, r); };

  // ----- 2D fallback (same layout engine) -----
  function renderFlat(layout, meta) {
    var fl = $('#flat'), w = fl.clientWidth || 430, h = fl.clientHeight || 500, sc = w / layout.W, html = '';
    var b = layout.board;
    html += '<div class="fboard" style="left:' + ((b.cx - b.w / 2 + layout.W / 2) * sc) + 'px;top:' + ((b.cz - b.h / 2 + layout.H / 2) * sc) + 'px;width:' + (b.w * sc) + 'px;height:' + (b.h * sc) + 'px;' + (b.style === 'olive' ? 'border-radius:34px 20px 40px 24px' : '') + '"></div>';
    layout.items.forEach(function (it) {
      var m = meta[it.key], px = it.d * sc;
      html += '<div class="fchip' + (m.short ? ' sh' : '') + (CS.sel === it.key ? ' sel' : '') + '" data-k="' + it.key + '" style="left:' + ((it.x + layout.W / 2) * sc) + 'px;top:' + ((it.z + layout.H / 2) * sc) + 'px;width:' + px + 'px;height:' + px + 'px"><span>' + esc(m.name) + '<br>' + esc(m.amt) + '</span></div>';
    });
    fl.innerHTML = html;
  }
  $('#flat').addEventListener('click', function (e) { var c = e.target.closest('.fchip'); if (c) selectKey(c.getAttribute('data-k'), true); });

  // ----- edit / add / remove -----
  var edKey = null, edQ = $('#rcEdQ'), edU = $('#rcEdU');
  function entryByKey(k) { for (var i = 0; i < lastEntries.length; i++) if (lastEntries[i].key === k) return lastEntries[i]; return null; }
  function openEdit(k) {
    var e = entryByKey(k); if (!e) return; edKey = k;
    $('#rcEdT').textContent = e.ing.name; $('#rcEdS').textContent = e.added ? 'Added by you' : 'For ' + CS.servings + (CS.servings === 1 ? ' serving' : ' servings');
    edQ.value = e.q; edU.innerHTML = E.UNIT_OPTS.map(function (u) { return '<option' + (u === e.ing.unit ? ' selected' : '') + '>' + u + '</option>'; }).join('');
    $('#rcEdRm').textContent = 'Remove'; $('#rcEdit').classList.add('open'); setTimeout(function () { edQ.focus(); edQ.select(); }, 60);
  }
  function closeEdit() { $('#rcEdit').classList.remove('open'); edKey = null; }
  $('#rcEdOk').addEventListener('click', function () {
    var v = parseFloat(edQ.value); if (!isFinite(v) || v < 0) { WC.toast('Enter an amount'); return; }
    var r = find(CS.rid), f = E.factor(), ov = CS.ov[r.id] = CS.ov[r.id] || {};
    ov[edKey] = { q: v / f, unit: edU.value, exact: true };
    E.saveCook(); closeEdit(); renderAll(true);
  });
  $('#rcEdRm').addEventListener('click', function () {
    var r = find(CS.rid), k = edKey, name = (entryByKey(k) || { ing: { name: '' } }).ing.name;
    if (/^add/.test(k)) CS.added[r.id] = (CS.added[r.id] || []).filter(function (g) { return g.key !== k; });
    else (CS.removed[r.id] = CS.removed[r.id] || []).push(k);
    if (CS.sel === k) CS.sel = null;
    E.saveCook(); closeEdit(); renderAll(true); WC.toast('Removed ' + name);
  });
  $('#rcEdit').addEventListener('click', function (e) { if (e.target === this) closeEdit(); });
  $('#rcEdQ').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('#rcEdOk').click(); });

  function typeFromItem(it) {
    var g = it.group, nm = it.name.toLowerCase(), o = { type: 'dry', prep: 'whole', qty: 100, unit: 'g', role: 'side' };
    if (g === 'wspices' || g === 'gspices') { o.type = 'spice'; o.qty = 1; o.unit = 'tsp'; o.prep = g === 'gspices' ? 'ground' : 'whole'; }
    else if (it.id === 'salt') { o.type = 'spice'; o.qty = 1; o.unit = 'tsp'; o.prep = 'ground'; }
    else if (it.id === 'sugar') { o.type = 'dry'; o.qty = 2; o.unit = 'tbsp'; }
    else if (g === 'oils' || g === 'sauces' || g === 'tea') { o.type = 'liquid'; o.qty = 2; o.unit = 'tbsp'; }
    else if (it.type === 'herb') { o.type = 'herb'; o.qty = .25; o.unit = 'bunch'; o.prep = 'chopped'; }
    else if (nm.indexOf('chili') >= 0 && g === 'drawV') { o.type = 'herb'; o.qty = 2; o.unit = 'count'; o.shape = 'chili'; }
    else if (it.id === 'lemons') { o.type = 'fruit'; o.qty = 1; o.unit = 'count'; o.shape = 'lemon'; }
    else if (g === 'drawV') { o.type = 'veg'; o.qty = 200; }
    else if (it.id === 'eggs') { o.type = 'protein'; o.qty = 2; o.unit = 'count'; o.shape = 'egg'; }
    else if (it.id === 'ggpaste') { o.type = 'aromatic'; o.prep = 'paste'; o.qty = 1; o.unit = 'tbsp'; }
    else if (g === 'shelfB' || it.id === 'milk') { o.type = 'dairy'; o.qty = it.id === 'milk' ? 150 : 100; o.unit = it.id === 'milk' ? 'ml' : 'g'; o.prep = it.id === 'milk' ? 'whole' : 'cubed'; }
    else if (g === 'frz1' || g === 'frz2' || g === 'shelfC') { o.type = 'protein'; o.prep = 'cubed'; o.qty = 300; }
    return o;
  }
  var addN = 0;
  function addIngredient(spec) {
    var r = find(CS.rid), list = CS.added[r.id] = CS.added[r.id] || [], g = Object.assign({ name: spec.name, pantryId: spec.pantryId || '', role: 'side', key: 'add' + Date.now().toString(36) + (addN++), added: true }, spec.o);
    g.name = spec.name; g.pantryId = spec.pantryId || ''; list.push(g); E.saveCook(); CS.sel = g.key;
    $('#rcAdd').classList.remove('open'); renderAll(true); WC.toast('Added ' + spec.name); markSel(g.key, true); if (SC) SC.select(g.key);
  }
  function renderAddRes() {
    var q = $('#rcAdQ').value.trim().toLowerCase(), have = {}, out = '', n = 0;
    curIngsIds().forEach(function (id) { have[id] = 1; });
    WC.items.slice().sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (it) {
      if (have[it.id] || (q && it.name.toLowerCase().indexOf(q) < 0) || n >= 40) return; n++;
      out += '<button type="button" data-pid="' + it.id + '">' + esc(it.name) + '<span>' + esc(WC.short(it, it.amount)) + ' in stock</span></button>';
    });
    if (q) out += '<button type="button" data-free="1">Add "' + esc($('#rcAdQ').value.trim()) + '" as not tracked<span>no stock check</span></button>';
    $('#rcAdRes').innerHTML = out || '<div class="cs-empty">Type a name above</div>';
  }
  function curIngsIds() { return E.curIngs().map(function (g) { return g.pantryId; }).filter(Boolean); }
  $('#cbAdd').addEventListener('click', function () { $('#rcAdQ').value = ''; renderAddRes(); $('#rcAdd').classList.add('open'); });
  $('#rcAdQ').addEventListener('input', renderAddRes);
  $('#rcAdX').addEventListener('click', function () { $('#rcAdd').classList.remove('open'); });
  $('#rcAdd').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('open'); });
  $('#rcAdRes').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.getAttribute('data-pid')) { var it = WC.byId(b.getAttribute('data-pid')); addIngredient({ name: it.name.replace(/ \(.*\)$/, ''), pantryId: it.id, o: typeFromItem(it) }); }
    else { var nm = $('#rcAdQ').value.trim(); addIngredient({ name: nm.charAt(0).toUpperCase() + nm.slice(1), pantryId: '', o: { type: 'veg', prep: 'whole', qty: 100, unit: 'g', role: 'side' } }); }
  });

  // ----- shopping list + cook confirm -----
  $('#pcAdd').addEventListener('click', function () {
    var list = E.shopList(), n = 0;
    lastEntries.forEach(function (e) {
      if (e.st.s !== 'sh') return;
      var key = e.ing.pantryId, hit = null; list.forEach(function (x) { if (x.pantryId === key) hit = x; });
      var amt = Math.round(e.st.lack * 100) / 100, txt = E.shortText(e.st).replace('short by ', '');
      if (hit) { hit.qty = amt; hit.text = txt; hit.recipe = find(CS.rid).name; } else list.push({ pantryId: key, name: e.ing.name, qty: amt, text: txt, recipe: find(CS.rid).name, ts: Date.now() });
      n++;
    });
    E.lsSet(E.LS_SHOP, list); E.updShopBadge(); WC.toast('Added ' + n + (n === 1 ? ' item' : ' items') + ' to the shopping list');
  });
  function unitLabel(it) { return it.type === 'herb' ? (it.amount > 1 ? 'bunches' : 'bunch') : it.type === 'meat' ? 'pack' : (it.count || it.type === 'eggs') ? 'pcs' : (it.type === 'bottle' || it.type === 'jug') ? 'ml' : 'g'; }
  var origSub = null;
  $('#cbCook').addEventListener('click', function () {
    var lines = lastEntries.filter(function (e) { return e.st.s !== 'nt'; }), html = '', untr = lastEntries.length - lines.length, r = find(CS.rid);
    var dec = [];
    lines.forEach(function (e, i) {
      var pn = E.pantryNeed(e.ing, e.q), it = pn.it, v = it.type === 'herb' || it.type === 'meat' ? Math.round(pn.need * 100) / 100 : (it.count || it.type === 'eggs') ? Math.round(pn.need * 2) / 2 : Math.max(1, Math.round(pn.need));
      dec.push({ it: it, v: v });
      html += '<div class="line cl"><span class="cl-n">' + esc(e.ing.name) + '<br><small style="font-weight:700;opacity:.75">' + esc(E.qtyStr(e.ing, e.q)) + '</small></span><input class="cl-in" type="number" inputmode="decimal" min="0" step="any" data-i="' + i + '" value="' + v + '" aria-label="Deduct ' + esc(e.ing.name) + '"><span class="cl-u">' + unitLabel(it) + '</span><span class="ba" data-ba="' + i + '"></span></div>';
    });
    function ba() { dec.forEach(function (d, i) { var a = Math.max(0, Math.round((d.it.amount - d.v) * 100) / 100), s = $('[data-ba="' + i + '"]'); if (s) s.innerHTML = WC.short(d.it, d.it.amount) + ' to <b>' + WC.short(d.it, a) + '</b>' + (d.v > d.it.amount ? ' (not enough, clamped at 0)' : ''); }); }
    $('#cookTitle').textContent = 'Cook ' + r.name;
    var sg = $('#cookWrap .s-group'); if (origSub === null) origSub = sg.textContent; sg.textContent = 'For ' + CS.servings + (CS.servings === 1 ? ' serving' : ' servings') + '. Edit any amount before you confirm';
    $('#cookLines').innerHTML = html || '<div class="line"><span>Nothing in this recipe is tracked in the pantry.</span></div>';
    $('#cookWrap .note').textContent = 'Nothing is deducted until you confirm.' + (untr ? ' ' + untr + (untr === 1 ? ' ingredient is' : ' ingredients are') + ' not tracked, so not deducted.' : '');
    ba();
    $('#cookLines').oninput = function (ev) { var i = ev.target.getAttribute('data-i'); if (i === null) return; var v = parseFloat(ev.target.value); dec[i].v = isFinite(v) && v >= 0 ? v : 0; ba(); };
    UI.pending = function () {
      dec.forEach(function (d) { d.it.amount = Math.max(0, Math.round((d.it.amount - d.v) * 100) / 100); });
      $('#cookWrap').classList.remove('open'); UI.pending = null; UI.restore();
      WC.saveStore(); WC.refreshAll(true); WC.toast('Cooked ' + r.name + ': ' + dec.length + ' pantry items deducted'); renderAll(false);
    };
    $('#cookWrap').classList.add('open');
  });
  UI.restore = function () { if (origSub !== null) { var sg = $('#cookWrap .s-group'); sg.textContent = origSub; $('#cookTitle').textContent = 'Cook a recipe'; $('#cookLines').oninput = null; $('#cookWrap .note').textContent = 'Nothing is deducted until you confirm. Your wife can tick extras to add before you confirm.'; origSub = null; } };

  // ----- tab integration -----
  var shown = false;
  UI.show = function (on) {
    var cs = $('#cs');
    if (on) {
      shown = true; cs.hidden = false; cs.classList.add('open'); document.body.classList.add('cs-on');
      if (CS.view === 'list') renderList(); else { ensureScene(); renderAll(false); }
    } else if (shown) {
      shown = false; cs.classList.remove('open'); cs.hidden = true; document.body.classList.remove('cs-on');
      if (SC) { SC.dispose(); SC = null; } flatMode = false;
    }
  };
  UI.openRecipe = openRecipe; UI.select = selectKey; UI.setServings = setServings; UI.getScene = function () { return SC; }; UI.state = function () { return { entries: lastEntries, layout: lastLayout }; };
  UI.renderAll = renderAll;
  E.updShopBadge();
  window.addEventListener('storage', E.updShopBadge);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeEdit(); $('#rcAdd').classList.remove('open'); } });
  renderList();
})();
