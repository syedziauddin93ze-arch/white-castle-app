/* Scene taps, find an item and fly to it, low list, search.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ================= round 14b: gestures, search, low list, item sheet, Home hub =================
// taps in the 3D room: a double-tap flies to a shelf (or toggles zoom on a shelf); a single tap on a jar waits a beat for a possible second tap
var lastTap = null, tapTimer = 0;
function sceneTap(x, y) {
  var r = T.pickAny(x, y), now = performance.now();
  if (lastTap && now - lastTap.t < 340 && Math.hypot(x - lastTap.x, y - lastTap.y) < 44) {
    clearTimeout(tapTimer); var r1 = lastTap.r; lastTap = null;
    if (!zoomed) { var rr = r || r1, sh = rr && (rr.id ? shelfOfItem(byId(rr.id) || {}) : rr.shelf ? SHELF[rr.shelf] : null); if (sh) shelfGo(sh.id); }
    else T.zoomToggle();
    return;
  }
  if (r && r.id && !zoomed) { lastTap = { t: now, x: x, y: y, r: r }; tapTimer = setTimeout(function () { lastTap = null; onScenePick(r); }, 300); return; }
  lastTap = (zoomed && !(r && r.id)) ? { t: now, x: x, y: y, r: r } : null;
  onScenePick(r);
}
function inRoom() { return ST === 'open' && view === 'pantry' && T.on; }
// ----- find an item and fly to it -----
function flyToItem(id) {
  var it = byId(id); if (!it || !inRoom()) return;
  closeSheet(); var s = shelfOfItem(it); if (!s) return;
  T.revealItem(it);
  var same = zoomed === s.id;
  if (!same) shelfGo(s.id);
  if (same) T.focusItem(id); else setTimeout(function () { if (zoomed === s.id) T.focusItem(id); }, 900);
  if (same) { T.zoomZoom(1.35, true); }
}
var rS = $('#rSearch'), rRes = $('#rRes'), rLowB = $('#rLow'), rLowL = $('#rLowList');
function closeLists() { document.body.classList.remove('rl-on'); rRes.hidden = true; rLowL.hidden = true; rLowB.setAttribute('aria-expanded', 'false'); }
function rowHTML(it, extra) {
  var s = shelfOfItem(it);
  return '<button type="button" class="rrow" role="option" data-fly="' + esc(it.id) + '"><span>' + esc(it.name) + '<small>' + esc((s ? s.name : '') + (it.brand ? ' · ' + it.brand : '')) + '</small></span><i' + (isLow(it) ? ' class="lowq"' : '') + '>' + esc(qty(it)) + '</i></button>';
}
function runSearch() {
  var q = rS.value.trim().toLowerCase();
  rLowL.hidden = true; rLowB.setAttribute('aria-expanded', 'false');
  if (!q) { rRes.hidden = true; document.body.classList.remove('rl-on'); return; }
  var parts = q.split(/\s+/), hits = ITEMS.filter(function (it) {
    var hay = (it.name + ' ' + (it.brand || '') + ' ' + groupName(it.group)).toLowerCase();
    return parts.every(function (p) { return hay.indexOf(p) >= 0; });
  }).sort(function (a, b) { var as = a.name.toLowerCase().indexOf(q) === 0 ? 0 : 1, bs = b.name.toLowerCase().indexOf(q) === 0 ? 0 : 1; return as - bs || a.name.localeCompare(b.name); }).slice(0, 8);
  rRes.innerHTML = hits.length ? hits.map(rowHTML).join('') : '<div class="rnone">Nothing called "' + esc(rS.value.trim()) + '"</div>';
  rRes.hidden = false; document.body.classList.add('rl-on');
}
rS.addEventListener('input', runSearch);
rS.addEventListener('focus', runSearch);
rS.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') { var f = rRes.querySelector('[data-fly]'); if (f) { e.preventDefault(); f.click(); } }
  else if (e.key === 'Escape') { rS.value = ''; closeLists(); rS.blur(); e.stopPropagation(); }
});
rRes.addEventListener('click', function (e) { var b = e.target.closest('[data-fly]'); if (!b) return; var id = b.getAttribute('data-fly'); rS.value = ''; rS.blur(); closeLists(); flyToItem(id); });
rLowL.addEventListener('click', function (e) { var b = e.target.closest('[data-fly]'); if (!b) return; var id = b.getAttribute('data-fly'); closeLists(); flyToItem(id); });
rLowB.addEventListener('click', function () {
  if (!rLowL.hidden) { closeLists(); return; }
  var low = ITEMS.filter(isLow); rRes.hidden = true; rS.blur();
  rLowL.innerHTML = low.length ? '<div class="rhead">Running low · tap to fly there</div>' + low.map(rowHTML).join('') : '<div class="rnone">Nothing is running low.</div>';
  rLowL.hidden = false; document.body.classList.add('rl-on'); rLowB.setAttribute('aria-expanded', 'true');
});
document.addEventListener('pointerdown', function (e) { if (!e.target.closest('#rtop')) closeLists(); }, true);
window.__updLow = updLow; updLow();
function updLow() { var n = ITEMS.filter(isLow).length; $('#rLowN').textContent = n; rLowB.classList.toggle('none', !n); rLowB.setAttribute('aria-label', n + ' items running low'); }
$('#rCen').addEventListener('click', function () { if (zoomed) { backToRoom(); return; } cam.zoomT = 1; goWall('back', true); });
