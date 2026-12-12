/* Shelves list sheet, row sheet, shelf strip momentum.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= round 14c: Shelves list is the main way in =================
var shWrap = $('#shWrap'), shQ = $('#shQ'), shList = $('#shList'), shLowB = $('#shLow'), shBar = $('#shBar'), shCur = -1, shLowOn = false;
// list order, grouped by area: pantry (back wall, left, right, floor), then the fridge
var SH_ORDER = ['wspices', 'gspices', 'lentils', 'grains', 'flours', 'oils', 'baking', 'canned', 'tea', 'sauces', 'snacks', 'small', 'produce', 'cabB', 'cabL', 'cabR', 'sacksL', 'sacksR', 'freezer', 'fridge', 'door', 'veg'];
var SH_NAME = { fridge: 'Fridge shelves', veg: 'Crispers (vegetables)', small: 'Drawers (small items)', sacksL: 'Rice & atta sacks (right of the door)', sacksR: 'Sugar, salt & potato sacks (left of the door)' };
function shRows() {
  return SH_ORDER.map(function (id) { return SHELF[id]; }).filter(Boolean);
}
function shLabel(s) { return SH_NAME[s.id] || s.name; }
function shLowN(s) { return shelfItems(s).filter(isLow).length; }
function shIdx(id) { var r = shRows(); for (var i = 0; i < r.length; i++) if (r[i].id === id) return i; return -1; }
function shRow(s) {
  var n = shelfItems(s).length, lw = shLowN(s), here = s.id === (zoomed || (shCur >= 0 && shRows()[shCur] && shRows()[shCur].id));
  return '<button type="button" class="shrow' + (here ? ' here' : '') + '" data-sh="' + s.id + '"><b>' + esc(shLabel(s)) + '</b>' +
    (lw ? '<span class="lw">' + lw + ' low</span>' : '') + '<span class="n">' + n + '</span>' + '</button>';
}
function shRender() {
  var q = shQ.value.trim().toLowerCase(), parts = q ? q.split(/\s+/) : [], out = '', rows = shRows(), any = false;
  function match(s) {
    if (shLowOn && !shLowN(s)) return false;
    if (!parts.length) return true;
    var hay = (shLabel(s) + ' ' + s.name + ' ' + s.short + ' ' + (s.place === 'fridge' ? 'fridge' : 'pantry')).toLowerCase();
    return parts.every(function (p) { return hay.indexOf(p) >= 0; });
  }
  [['pantry', 'Pantry'], ['fridge', 'Fridge']].forEach(function (a) {
    var h = rows.filter(function (s) { return s.place === a[0] && match(s); });
    if (h.length) { any = true; out += '<h3>' + a[1] + '</h3>' + h.map(shRow).join(''); }
  });
  if (parts.length || shLowOn) {
    var its = ITEMS.filter(function (it) {
      if (shLowOn && !isLow(it)) return false;
      if (!parts.length) return false;
      var hay = (it.name + ' ' + (it.brand || '') + ' ' + groupName(it.group)).toLowerCase();
      return parts.every(function (p) { return hay.indexOf(p) >= 0; });
    }).slice(0, 12);
    if (its.length) { any = true; out += '<h3>Items</h3>' + its.map(function (it) { var s = shelfOfItem(it); return '<button type="button" class="shrow" data-fly="' + esc(it.id) + '"><b>' + esc(it.name) + '<small>' + esc(s ? shLabel(s) : '') + '</small></b>' + (isLow(it) ? '<span class="lw">low</span>' : '') + '<span class="n">' + esc(qty(it)) + '</span></button>'; }).join(''); }
  }
  shList.innerHTML = any ? out : '<div class="shnone">' + (shLowOn && !parts.length ? 'Nothing is running low.' : 'Nothing matches "' + esc(shQ.value.trim()) + '"') + '</div>';
}
function shOpen() {
  if (!inRoom()) return;
  closeLists(); shQ.value = ''; shRender(); shWrap.classList.add('open'); document.body.classList.add('sh-open');
  shList.scrollTop = 0; var h = shList.querySelector('.here'); if (h) shList.scrollTop = Math.max(0, h.offsetTop - 120);
}
function shClose() { shWrap.classList.remove('open'); document.body.classList.remove('sh-open'); shSheet.style.transform = ''; shQ.blur(); }
var shSheet = $('#shSheet');
// fly the camera to a row: a shelf zooms in (swapping pantry/fridge on the way)
function shGo(id) {
  var i = shIdx(id); if (i < 0 || !inRoom()) return;
  var s = shRows()[i]; shCur = i;
  shelfGo(s.id);
}
function shStep(d) {
  var r = shRows(); if (shCur < 0) shCur = shIdx(zoomed);
  if (shCur < 0) return;
  shGo(r[(shCur + d + r.length) % r.length].id);
}
function shSync() {
  if (!shBar) return;
  var z = zoomed ? shIdx(zoomed) : -1;
  if (z >= 0) shCur = z; else if (shCur >= 0) shCur = -1;
  var s = shCur >= 0 ? shRows()[shCur] : null;
  shBar.classList.toggle('cur', !!s);
  $('#shName').textContent = s ? shLabel(s) : 'Shelves';
  $('#shPos').textContent = s ? (shCur + 1) + '/' + shRows().length : '';
  $('#shOpen').setAttribute('aria-label', s ? shLabel(s) + ', shelf ' + (shCur + 1) + ' of ' + shRows().length + '. Open the shelf list' : 'Open the shelf list');
}
$('#shOpen').addEventListener('click', shOpen);
$('#shPrev').addEventListener('click', function () { shStep(-1); });
$('#shNext').addEventListener('click', function () { shStep(1); });
shQ.addEventListener('input', shRender);
shQ.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { var f = shList.querySelector('[data-sh],[data-fly]'); if (f) { e.preventDefault(); f.click(); } }
});
shLowB.addEventListener('click', function () { shLowOn = !shLowOn; shLowB.setAttribute('aria-pressed', shLowOn ? 'true' : 'false'); shRender(); });
shList.addEventListener('click', function (e) {
  var b = e.target.closest('[data-sh],[data-fly]'); if (!b) return;
  var sh = b.getAttribute('data-sh'), fl = b.getAttribute('data-fly'); shClose();
  setTimeout(function () { if (sh) shGo(sh); else { var it = byId(fl), s = it && shelfOfItem(it); if (s) shCur = shIdx(s.id); flyToItem(fl); } }, 60);
});
shWrap.addEventListener('pointerdown', function (e) { if (e.target === shWrap) shClose(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && shWrap.classList.contains('open')) { e.stopPropagation(); shClose(); } }, true);
// drag the grab bar down to close
(function () {
  var g = $('#shGrab'), y0 = 0, dy = 0, on = false;
  g.addEventListener('pointerdown', function (e) { on = true; y0 = e.clientY; dy = 0; g.setPointerCapture(e.pointerId); shSheet.style.animation = 'none'; shSheet.style.transition = 'none'; });
  g.addEventListener('pointermove', function (e) { if (!on) return; dy = Math.max(0, e.clientY - y0); shSheet.style.transform = 'translateY(' + dy + 'px)'; });
  function end() { if (!on) return; on = false; shSheet.style.transition = 'transform .2s'; if (dy > 90) { shClose(); } else shSheet.style.transform = ''; setTimeout(function () { shSheet.style.animation = ''; shSheet.style.transition = ''; }, 220); }
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
})();
shSync();
// ----- item sheet: hold-to-repeat stepper, Used some / Restocked, tags only when they matter, drag the grab bar down to close -----
(function () {
  function hold(btn, dir) {
    var t1 = 0, t2 = 0, n = 0, fired = false;
    function stop() { clearTimeout(t1); clearInterval(t2); t1 = t2 = 0; }
    function tick() {
      if (!draft) { stop(); return; }
      n++; var mult = n < 6 ? 1 : n < 14 ? 2 : n < 26 ? 5 : 10;
      if (dir > 0 && draft.amount >= editing.cap) { stop(); return; }
      if (dir < 0 && draft.amount <= 0) { stop(); return; }
      bump(dir * mult);
    }
    btn.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return; stop(); n = 0; fired = true; bump(dir);
      t1 = setTimeout(function () { t2 = setInterval(tick, 110); }, 380);
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (ev) { btn.addEventListener(ev, stop); });
    btn.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    btn.addEventListener('click', function (e) { if (fired) { fired = false; return; } bump(dir); });   // keyboard / assistive click
  }
  var mn = $('#sMinus'), pl = $('#sPlus'), mnC = mn.cloneNode(true), plC = pl.cloneNode(true);
  mn.replaceWith(mnC); pl.replaceWith(plC); hold(mnC, -1); hold(plC, 1);
  $('#sUsed').addEventListener('click', function () {
    if (!draft) return; var st = editing.step || 1, usual = Math.max(st, Math.round(editing.cap * .1 / st) * st);
    draft.amount = Math.max(0, round2(draft.amount - usual)); paint(sheetSvg, draft); showAmt();
  });
  $('#sRestock').addEventListener('click', function () { if (!draft) return; draft.amount = editing.cap; paint(sheetSvg, draft); showAmt(); });
  // drag down to close (any bottom sheet)
  document.querySelectorAll('.sheet-wrap,.cook-wrap').forEach(function (wrap) {
    var sh = wrap.querySelector('.sheet'), g = sh && sh.querySelector('.grab'); if (!sh || !g) return;
    var dr = null;
    g.addEventListener('pointerdown', function (e) {
      if (e.button > 0) return; dr = { id: e.pointerId, y0: e.clientY, dy: 0, t0: performance.now(), v: 0, ly: e.clientY, lt: performance.now() };
      sh.classList.remove('settle'); sh.classList.add('dragging'); try { g.setPointerCapture(e.pointerId); } catch (x) { }
    });
    g.addEventListener('pointermove', function (e) {
      if (!dr || e.pointerId !== dr.id) return; var now = performance.now();
      dr.dy = Math.max(0, e.clientY - dr.y0); dr.v = (e.clientY - dr.ly) / Math.max(.008, (now - dr.lt) / 1000) * .6 + dr.v * .4; dr.ly = e.clientY; dr.lt = now;
      sh.style.transform = 'translateY(' + dr.dy + 'px)'; wrap.style.background = 'rgba(15,9,4,' + (.66 * Math.max(.1, 1 - dr.dy / 500)).toFixed(2) + ')';
    });
    function end(e) {
      if (!dr || e.pointerId !== dr.id) return; var d = dr; dr = null; sh.classList.remove('dragging'); sh.classList.add('settle');
      var close = d.dy > Math.min(140, sh.offsetHeight * .3) || d.v > 700;
      if (close) {
        sh.style.transform = 'translateY(105%)';
        setTimeout(function () { wrap.click(); sh.classList.remove('settle'); sh.style.transform = ''; wrap.style.background = ''; if (wrap.classList.contains('open')) { sh.style.transform = ''; } }, 230);
      } else { sh.style.transform = ''; wrap.style.background = ''; setTimeout(function () { sh.classList.remove('settle'); }, 280); }
    }
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
  });
})();
// ----- shelf strip: drag with the mouse too, with momentum (touch uses the browser's own) -----
(function () {
  var d = null, raf = 0;
  function glide(v) {
    cancelAnimationFrame(raf); var last = performance.now();
    (function st(now) { var dt = Math.min(.05, (now - last) / 1000); last = now; rail.scrollLeft -= v * dt; v *= Math.exp(-dt * 4); if (Math.abs(v) > 15 && rail.scrollLeft > 0 && rail.scrollLeft < rail.scrollWidth - rail.clientWidth) raf = requestAnimationFrame(st); else rail.classList.remove('drag'); })(last);
  }
  rail.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse' || e.button > 0) return; cancelAnimationFrame(raf);
    d = { x: e.clientX, sl: rail.scrollLeft, moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
  });
  window.addEventListener('pointermove', function (e) {
    if (!d) return; var dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) < 5) return; d.moved = true; rail.classList.add('drag'); rail.scrollLeft = d.sl - dx;
    var now = performance.now(); d.v = (e.clientX - d.lx) / Math.max(.008, (now - d.lt) / 1000) * .5 + d.v * .5; d.lx = e.clientX; d.lt = now;
  });
  window.addEventListener('pointerup', function () { if (!d) return; var m = d.moved, v = d.v; if (m && performance.now() - d.lt > 90) v = 0; d = null; if (m) { rail.dataset.sw = '1'; setTimeout(function () { delete rail.dataset.sw; }, 60); glide(v); } });
  rail.addEventListener('click', function (e) { if (rail.dataset.sw) { e.stopPropagation(); e.preventDefault(); } }, true);
})();
