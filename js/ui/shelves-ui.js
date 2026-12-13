/* Shelf tags, bottom rail, zoom header, Back to room, scene picks.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ----- shelves (3D rooms): floating tags, bottom rail, zoom header. In the DOM fallback the old chips stay. -----
var SHELVES = [], SHELF = {}, zoomed = null, zoomPushed = false, railPlace = null;
function defShelf(id, place, name, short, groups) { var s = { id: id, place: place, room: 'pantry', name: name, short: short, groups: groups }; SHELVES.push(s); SHELF[id] = s; }
[['lentils', 'Lentils & dals', 'Lentils'], ['grains', 'Whole grains & millets', 'Grains'], ['flours', 'Flours', 'Flours'], ['sacksL', 'Rice & atta sacks (right of the door)', 'Rice sacks'], ['sacksR', 'Sugar, salt & potato sacks (left of the door)', 'Sugar & salt'],
  ['wspices', 'Whole spices', 'Whole spices'], ['gspices', 'Ground spices', 'Ground spices'], ['oils', 'Oils & ghee', 'Oils'], ['tea', 'Tea, coffee & drinks', 'Tea'],
  ['sauces', 'Sauces & pickles', 'Sauces'], ['snacks', 'Biscuits & snacks', 'Snacks'], ['baking', 'Baking & dry fruit', 'Baking'], ['canned', 'Canned', 'Canned'], ['small', 'Small items (drawers)', 'Small items'], ['produce', 'Produce drawers', 'Produce'],
  ['cabB', 'Back cabinets', 'Back cabinets'], ['cabL', 'Left cabinets', 'Left cabinets'], ['cabR', 'Right cabinets', 'Right cabinets']
].forEach(function (a) { defShelf(a[0], 'pantry', a[1], a[2], [a[0]]); });
defShelf('freezer', 'fridge', 'Freezer', 'Freezer', ['frz1', 'frz2']); defShelf('fridge', 'fridge', 'Fridge', 'Fridge', ['shelfA', 'shelfB', 'shelfC']);
defShelf('veg', 'fridge', 'Vegetable crisper', 'Veg', ['drawV', 'drawH']); defShelf('door', 'fridge', 'Door rack', 'Door', ['door']);
function shelfItems(s) { return ITEMS.filter(function (i) { return s.groups.indexOf(i.group) >= 0; }); }
function shelfOfItem(it) { for (var i = 0; i < SHELVES.length; i++) if (SHELVES[i].groups.indexOf(it.group) >= 0) return SHELVES[i]; return null; }
var SHELF_ALIAS = { spices: 'wspices', wholespices: 'wspices', whole: 'wspices', groundspices: 'gspices', ground: 'gspices', cabinets: 'cabB', drawers: 'small', backcabinets: 'cabB', leftcabinets: 'cabL', rightcabinets: 'cabR', dals: 'lentils', dal: 'lentils', oil: 'oils', ghee: 'oils', drinks: 'tea', vegetables: 'veg', crisper: 'veg', fridgeshelf: 'fridge' };
function shelfFromHash(base, w) {
  if (!w) return '';
  w = SHELF_ALIAS[w] || w;
  var s = SHELF[w];
  return s && (base === 'pantry' || s.place === base) ? s.id : '';
}

var tagLay = document.createElement('div');
tagLay.className = 'tags3d'; tagLay.id = 'tags3d'; tagLay.setAttribute('aria-label', 'Shelves');
SHELVES.forEach(function (s) {
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'stag zui'; b.setAttribute('data-shelf', s.id); b.setAttribute('data-place', s.room);
  b.innerHTML = '<span class="sn"></span><span class="sc"></span>';
  tagLay.appendChild(b);
});
document.body.appendChild(tagLay);
T.tagLayer(tagLay);
tagLay.addEventListener('click', function (e) { var b = e.target.closest('.stag'); if (b) shelfGo(b.getAttribute('data-shelf')); });

var rail = $('#srail');
rail.addEventListener('click', function (e) { var b = e.target.closest('.spill'); if (b) shelfGo(b.getAttribute('data-shelf')); });
function mkZoomUI(host) {
  var h = document.createElement('div'), a = document.createElement('button');
  h.className = 'zhead zui'; h.hidden = true;
  h.innerHTML = '<button class="zback" type="button" aria-label="Back to the room"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Room</button><span class="zname" aria-live="polite"></span><button class="zpg zprev" type="button" aria-label="Previous items" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button class="zpg znext" type="button" aria-label="More items" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
  a.className = 'zadd zui'; a.type = 'button'; a.hidden = true; a.setAttribute('aria-label', 'Add an item to this shelf');
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>Add';
  host.appendChild(h); host.appendChild(a);
  h.querySelector('.zback').addEventListener('click', backToRoom);
  h.querySelector('.zprev').addEventListener('click', function () { if (zoomed && T.pageGo(zoomed, -1)) syncShelfUI(); });
  h.querySelector('.znext').addEventListener('click', function () { if (zoomed && T.pageGo(zoomed, 1)) syncShelfUI(); });
  a.addEventListener('click', function () { openAdd(zoomed); });
  return { h: h, a: a };
}
var zUI = { pantry: mkZoomUI($('#room3d')) };

function shelfCounts() {
  SHELVES.forEach(function (s) {
    var n = shelfItems(s).length, b = tagLay.querySelector('[data-shelf="' + s.id + '"]');
    if (b) { b.querySelector('.sn').textContent = s.id === 'fridge' ? 'Fridge, tap to open' : s.short; b.querySelector('.sc').textContent = n; b.setAttribute('aria-label', s.name + ', ' + n + ' items. Zoom in'); }
    var p = rail.querySelector('[data-shelf="' + s.id + '"] i'); if (p) p.textContent = n;
  });
  if (zoomed) syncShelfUI();
}
function buildRail(place) {
  rail.innerHTML = SHELVES.filter(function (s) { return s.room === place; }).map(function (s) {
    return '<button class="spill" type="button" data-shelf="' + s.id + '" aria-pressed="false" aria-label="' + esc(s.name) + '"><span>' + esc(s.short) + '</span><i>' + shelfItems(s).length + '</i></button>';
  }).join('');
}
function syncShelfUI() {
  var s = zoomed && SHELF[zoomed];
  ['pantry'].forEach(function (p) {
    var on = !!s && s.room === p, u = zUI[p];
    u.h.hidden = !on; u.a.hidden = !on;
    if (on) { var pi = T.pageInfo ? T.pageInfo(s.id) : { page: 0, pages: 1 }; u.h.querySelector('.zname').textContent = /^cab[BLR]$/.test(s.id) ? s.name + ' · ' + shelfItems(s).length + ' · ' + (pi.page + 1) + '/' + pi.pages : s.name + ' · ' + shelfItems(s).length + (pi.pages > 1 ? ' · page ' + (pi.page + 1) + '/' + pi.pages : ''); u.h.querySelector('.zprev').hidden = pi.pages < 2 || pi.page === 0; u.h.querySelector('.znext').hidden = pi.pages < 2 || pi.page >= pi.pages - 1; }
  });
  rail.querySelectorAll('.spill').forEach(function (b) {
    var on = !!s && b.getAttribute('data-shelf') === s.id;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    if (on) rail.scrollTo ? rail.scrollTo({ left: b.offsetLeft - (rail.clientWidth - b.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' }) : 0;
  });
  document.body.classList.toggle('zoomed', !!s);
  shSync();
  if (s) { var h1 = $('#hint3d'), h2 = $('#fhint3d'); if (h1) h1.classList.add('gone'); if (h2) h2.classList.add('gone'); }
}
// show the rail and the tags only while a 3D room is settled
function railSync() {
  var p = ST === 'open' && view === 'pantry' && T.on ? 'pantry' : null;
  if (p !== railPlace) { railPlace = p; if (p) buildRail(p); }
  rail.hidden = !p; document.body.classList.toggle('rail-on', !!p);
  T.tagsMode(p); shelfCounts();
  if (!p && zoomed) { zoomed = null; syncShelfUI(); }
}
function shelfGo(id, instant, noHist) {
  var s = SHELF[id];
  if (!s || zoomed === id || ST !== 'open' || view !== s.room) return;
  if (!T.on || !T.zoomTo(id, instant)) return;
  if (!noHist || instant) {
    var hh = s.place === 'fridge' ? (id === 'fridge' ? '#fridge' : '#fridge-' + id) : '#pantry-' + id;
    try { if (!zoomPushed && !instant) { history.pushState({ z: 1 }, '', hh); zoomPushed = true; } else history.replaceState({ z: 1 }, '', hh); } catch (e) { }
  }
  zoomed = id; syncShelfUI();
}
function leaveZoom(instant) {
  if (!zoomed) return;
  var s = SHELF[zoomed]; zoomed = null; zoomPushed = false;
  T.zoomBack(instant);
  syncShelfUI();
}
// "Back to room": goes through history so the Android back button and this button do the same thing
T.onHost = function () { if (zoomed) syncShelfUI(); };
function backToRoom() {
  if (!zoomed) return;
  if (T.drawerKey && T.drawerKey()) { T.drawerClose(); return; }
  if (zoomPushed) { zoomPushed = false; try { history.back(); return; } catch (e) { } }
  leaveZoom(false);
  try { history.replaceState(null, '', '#' + view); } catch (e) { }
}
function onScenePick(r) {
  if (!r) return;
  if (r.id) {
    var s = shelfOfItem(byId(r.id) || {});
    if (zoomed && s && s.id !== zoomed) { shelfGo(s.id); return; }
    // tapping an item brings the camera to it, then shows its details
    if (!zoomed && s && inRoom()) { flyToItem(r.id); setTimeout(function () { if (zoomed === s.id) openSheet(r.id); }, 2400); return; }
    if (zoomed && s && T.focusItem(r.id)) T.zoomZoom(1.6, true);
    openSheet(r.id); if (T.pull) T.pull(r.id); return;
  }
  if (r.drawer) {
    var hz = T.hostZone(r.drawer) || 'produce';
    if (zoomed !== hz) { T.noAutoOpen = true; shelfGo(hz); T.noAutoOpen = false; T.drawerOpen(r.drawer); } else T.drawerToggle(r.drawer);
    return;
  }
  if (r.shelf && r.shelf !== zoomed) shelfGo(r.shelf);
}
