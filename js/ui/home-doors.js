/* Home doors, room open/close shots, 2D fridge, snapHome.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ----- kitchen doors and rooms -----
var home = $('#home'), cookBtn = $('#cookBtn'), headEl = home.querySelector('.head');
// stage states: closed -> opening -> open -> closing -> closed (taps ignored mid-transition)
var view = 'home', ST = 'closed', stageTimers = [];
var OPEN_MS = 1100, CROSS_AT = 0.7, CLOSE_SWAP = 350, CLOSE_MS = 1150;
var DOORS = { pantry: $('#doorPantry'), fridge: document.createElement('button') };
document.createElement('div').appendChild(DOORS.fridge); // the DOM fallback keeps a fridge room; it has no door of its own
var ROOMS = { pantry: '#roomPantry', fridge: '#roomFridge' };

function reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
function inPlace(it, p) { return (it.place || 'pantry') === p; }

function updateChips() {
  var n = ITEMS.filter(isLow).length, c = $('#chipPantry');
  c.innerHTML = n ? '<b class="seal">' + n + '</b>running low' : 'All stocked';
  c.classList.toggle('alert', n > 0);
}

function fItems(id, k0) {
  return ITEMS.filter(function (i) { return i.group === id; }).map(function (it, k) { return itemHTML(it, (k0 || 0) + k); }).join('');
}
function fShelf(id, board, k0) {
  return '<div class="frow">' + fItems(id, k0) + '</div><div class="' + board + '" aria-hidden="true"></div>';
}
function fridgeHTML() {
  var h = '<div class="fridge-cab fridge"><span class="fridge-hinge l" aria-hidden="true"></span><span class="fridge-hinge r" aria-hidden="true"></span><div class="fridge-in"><div class="fcab">';
  h += '<section class="comp comp-frz f-anchor" id="f-freezer" aria-label="Freezer"><div class="comp-head"><h3>Freezer</h3><span class="temp">-18 C</span></div><div class="frz-body">' +
    fShelf('frz1', 'fz-shelf', 0) + fShelf('frz2', 'fz-shelf', 4) + '</div></section>';
  h += '<div class="fdiv" aria-hidden="true"></div>';
  h += '<section class="comp comp-fr f-anchor" id="f-fridge" aria-label="Fridge"><div class="comp-head"><h3>Fridge</h3><span class="temp">4 C</span></div><div class="fr-body"><div class="fr-main">' +
    fShelf('shelfA', 'gshelf', 6) + fShelf('shelfB', 'gshelf', 9) + fShelf('shelfC', 'gshelf', 15) +
    '</div><aside class="fr-rack" aria-label="Door rack"><div class="rack-title">Door rack</div>' + ITEMS.filter(function (i) { return i.group === 'door'; }).map(function (it, k) { return '<div class="rack-row">' + itemHTML(it, 20 + k) + '</div><div class="rack-bar" aria-hidden="true"></div>'; }).join('') + '</aside></div></section>';
  h += '<div class="fdiv" aria-hidden="true"></div>';
  h += '<section class="comp comp-veg f-anchor" id="f-veg" aria-label="Vegetable crisper"><div class="comp-head"><h3>Crisper</h3><span class="temp">6 C</span></div><div class="drawers">';
  [['drawV', 'Vegetables', 22], ['drawH', 'Herbs & fruit', 28]].forEach(function (d) {
    h += '<div class="drawer"><div class="drawer-top"><span class="drawer-lbl">' + d[1] + '</span><div class="frow">' + fItems(d[0], d[2]) + '</div></div>' +
      '<div class="drawer-front"><span class="drawer-name">' + d[1] + '</span><span class="drawer-handle" aria-hidden="true"></span></div></div>';
  });
  return h + '</div></section></div></div></div>';
}
function renderFridge(noFill) {
  var box = $('#fridgeBox'), f3 = $('#fridge3d');
  if (T.ready() && T.fenter(noFill)) { roomEl('fridge').classList.add('is3d'); box.innerHTML = ''; box.style.display = 'none'; updateGlance(); return; }
  roomEl('fridge').classList.remove('is3d');
  T.fleave(); if (f3) f3.hidden = true; box.style.display = '';
  box.classList.add('still');
  box.innerHTML = fridgeHTML();
  riseIn(box);
  syncFNav();
}
function goComp(id) {
  var el = document.getElementById(id), nav = document.querySelector('.f-nav');
  if (!el) return;
  var top = el.getBoundingClientRect().top + window.pageYOffset - (nav ? nav.offsetHeight : 0) - 6;
  window.scrollTo({ top: top, behavior: reduced() ? 'auto' : 'smooth' });
}
function syncFNav() {
  var chips = document.querySelectorAll('[data-fz]');
  if (!chips.length || view !== 'fridge') return;
  if (T.fOn) { var cc = 'f-' + T.fridgeComp(); chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-fz') === cc ? 'true' : 'false'); }); return; }
  var nav = document.querySelector('.f-nav'), line = (nav ? nav.offsetHeight : 0) + 40, cur = 'f-freezer';
  ['f-freezer', 'f-fridge', 'f-veg'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el && el.getBoundingClientRect().top <= line) cur = id;
  });
  chips.forEach(function (c) { c.setAttribute('aria-pressed', c.getAttribute('data-fz') === cur ? 'true' : 'false'); });
}
document.querySelectorAll('[data-fz]').forEach(function (c) {
  c.addEventListener('click', function () { if (T.fOn) { T.fridgeGo(c.getAttribute('data-fz').replace('f-', '')); } else goComp(c.getAttribute('data-fz')); });
});
window.addEventListener('scroll', syncFNav, { passive: true });
T.onFridgeMove = syncFNav;

// ----- home as the 3D hallway: door buttons and chips follow the projected 3D doors -----
function h3dOn() { return document.documentElement.classList.contains('h3d'); }
var doorsEl = $('.doors'), chipP = $('#chipPantry');
function layoutHome() {
  if (!h3dOn() || home.hidden || !T.built) return;
  var R = T.homeRects(); if (!R) return;
  var topAbs = doorsEl.getBoundingClientRect().top + window.pageYOffset;
  doorsEl.style.setProperty('--doorsH', Math.max(220, R.floorY + 60 - topAbs).toFixed(0) + 'px');
  [['pantry', R.pantry]].forEach(function (a) {
    var st = DOORS[a[0]].style, r = a[1];
    st.left = r.l.toFixed(1) + 'px'; st.top = r.t.toFixed(1) + 'px'; st.width = r.w.toFixed(1) + 'px'; st.height = r.h.toFixed(1) + 'px';
  });
  var cy = R.pantry.t + R.pantry.h + 8;
  chipP.style.left = (R.pantry.l + R.pantry.w / 2).toFixed(1) + 'px';
  chipP.style.top = cy.toFixed(1) + 'px';
  document.documentElement.classList.add('r3');
}
T.onResize = layoutHome;
[[chipP, 'pantry']].forEach(function (a) {
  a[0].addEventListener('click', function () { openRoom(a[1]); });
  a[0].addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRoom(a[1]); } });
});
home.addEventListener('click', function (e) {
  if (!h3dOn() || ST !== 'closed' || view !== 'home' || e.target.closest('button') || e.target.closest('.door-chip')) return;
  var id = T.homePick(e.clientX, e.clientY);
  if (id) openRoom(id);
});
function startHome3d() {
  if (!h3dOn()) return;
  var ok = false;
  try { ok = T.ready(); } catch (e) { ok = false; }
  if (!ok) { document.documentElement.classList.remove('h3d'); return; }
  if (view === 'home') { T.homeStart(); layoutHome(); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layoutHome(); });
}

function renderRoom(n) {
  if (n === 'pantry') renderPantry();
  else if (n === 'fridge') renderFridge();
}

function later(fn, ms) { stageTimers.push(setTimeout(fn, ms)); }
function clearStage() { stageTimers.forEach(clearTimeout); stageTimers = []; }
function roomEl(n) { return $(ROOMS[n]); }
function cellOf(n) { return DOORS[n].parentNode; }
function otherName(n) { return n === 'pantry' ? 'fridge' : 'pantry'; }
// scale origin = centre of the tapped door, in the home section's own coordinates
function originFor(n) {
  var dr = DOORS[n].getBoundingClientRect(), hr = home.getBoundingClientRect();
  return (dr.left + dr.width / 2 - hr.left).toFixed(1) + 'px ' + (dr.top + dr.height * 0.45 - hr.top).toFixed(1) + 'px';
}

// the inside view appears (its own enter class: scale 1.18 settling to 1, items pop)
function crossToRoom(n, dollyIn) {
  renderRoom(n);
  if (n === 'pantry') {
    resetCam();
    startCam();
    var v2 = $('#vig2');
    if (dollyIn && !reduced()) {
      // arrive from outside the doorway: far back, narrow-to-wide fov, dark edges clearing
      cam.ez = EZ + 820; cam.P = 330; applyCam(0, 0);
      v2.classList.add('on');
      void v2.offsetWidth;
      v2.classList.remove('on');
      dolly(EZ, PP, 1250, false);
    }
  }
  var r = roomEl(n);
  r.classList.remove('leave');
  r.hidden = false;
  r.classList.remove('enter');
  void r.offsetWidth;
  r.classList.add('enter');
}

// end of any open (animated or instant): home hidden, room is the state
function finishOpen(n) {
  clearStage();
  DOORS[n].classList.add('swung');
  cellOf(n).classList.add('open');
  home.hidden = true;
  home.classList.remove('float', 'zin', 'fade', 'zout', 'soft');
  home.style.top = '';
  home.style.transformOrigin = '';
  headEl.classList.remove('away');
  cellOf(otherName(n)).classList.remove('away');
  view = n;
  ST = 'open';
  cookBtn.hidden = false;
  window.scrollTo(0, 0);
  history.replaceState(null, '', '#' + n);
  railSync();
}

// tap a door: 0ms other door and title fade, door swings and the scene zooms into the doorway,
// 70% cross-fades to the inside view, 1100ms settled. Reduced motion: cross-fade only.
function openRoom(n, instant) {
  if (ST !== 'closed' || view !== 'home' || !DOORS[n]) return;
  if (n === 'pantry' && !instant && T.ready()) { openPantryShot(); return; }
  if (instant) { crossToRoom(n); finishOpen(n); return; }
  ST = 'opening';
  if (reduced()) {
    crossToRoom(n);
    home.classList.add('fade');
    later(function () { finishOpen(n); }, 300);
    return;
  }
  var d = DOORS[n], cell = cellOf(n), other = cellOf(otherName(n));
  var ox = originFor(n);
  home.style.top = home.offsetTop + 'px';
  home.style.transformOrigin = ox;
  home.classList.add('float');
  requestAnimationFrame(function () {
    other.classList.add('away');
    headEl.classList.add('away');
    cell.classList.add('open');
    d.classList.add('swung');
    home.classList.add('zin');
    if (n === 'pantry') home.classList.add('soft');
  });
  later(function () {
    crossToRoom(n, true);
    home.classList.add('fade');
  }, OPEN_MS * (n === 'pantry' ? 0.3 : CROSS_AT));
  later(function () { finishOpen(n); }, OPEN_MS);
}


// ----- pantry: one continuous camera shot, no DOM page swap. The 3D canvas fades in over the home door, the door swings
// open in 3D, the camera dollies through the doorway to the interior start pose. Back plays it in reverse. -----
function lockHome() {
  // take the home screen out of flow (same place) so the room can lay out underneath the canvas
  home.style.top = home.offsetTop + 'px';
  home.classList.add('shotout');
}
var lantEl = document.querySelector('.lanterns');
function fadeHome(op) { home.style.opacity = String(1 - op); lantEl.style.opacity = op > .99 ? '0' : String(1 - op); }
function unlockHome() { home.classList.remove('shotout'); home.style.top = ''; }
var swallowTap = function () { swallow = true; setTimeout(function () { swallow = false; }, 260); };
function skipShot(e) {
  if (!T.shotActive()) return;
  T.skip(); swallowTap();
  e.stopPropagation(); e.preventDefault();
}
document.addEventListener('pointerdown', skipShot, true);
document.addEventListener('click', function (e) { if (swallow && T.shotActive()) { e.stopPropagation(); e.preventDefault(); } }, true);

function openPantryShot() {
  ST = 'opening';
  var rect = DOORS.pantry.getBoundingClientRect(), room = roomEl('pantry');
  var r0 = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
  lockHome();
  room.classList.add('shotting'); room.classList.remove('enter', 'leave'); room.hidden = false;
  renderPantry(true);
  resetCam(); startCam();
  T.snap();
  requestAnimationFrame(function () {
    T.shot(1, r0, function () {
      home.hidden = true; unlockHome(); home.style.opacity = ''; lantEl.style.opacity = '';
      room.classList.remove('shotting');
      view = 'pantry'; ST = 'open';
      cookBtn.hidden = false;
      history.replaceState(null, '', '#pantry');
      railSync();
    }, { reduced: reduced(), fade: fadeHome });
  });
}
function closePantryShot() {
  ST = 'closing'; leaveZoom(true); railSync();
  var room = roomEl('pantry');
  closeSheet(); closeCook();
  T.snap();
  home.hidden = false; home.style.opacity = '0'; lantEl.style.opacity = '0'; unlockHome(); layoutHome();
  var rect = DOORS.pantry.getBoundingClientRect(), r0 = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
  lockHome();
  room.classList.add('shotting');
  cookBtn.hidden = true;
  interacted = true; headTw = null; vYaw = vPitch = 0;
  T.shot(-1, r0, function () {
    room.hidden = true; room.classList.remove('shotting');
    stopCam(); T.leave(); unlockHome(); home.style.opacity = ''; lantEl.style.opacity = ''; layoutHome();
    view = 'home'; ST = 'closed';
    history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
  }, { reduced: reduced(), fade: fadeHome });
}

// inside view fades and grows past the viewer; the home scene zooms back out, door swings shut
function closeRoom() {
  if (ST !== 'open') return;
  leaveZoom(true);
  if (view === 'pantry' && T.on) { closePantryShot(); return; }
  ST = 'closing';
  var n = view, room = roomEl(n), d = DOORS[n], cell = cellOf(n), other = cellOf(otherName(n));
  room.classList.remove('enter');
  room.classList.add('leave');
  if (n === 'pantry') dolly(EZ + 480, 400, CLOSE_SWAP, false);
  later(function () {
    room.hidden = true;
    if (n === 'pantry') { stopCam(); T.leave(); }
    room.classList.remove('leave');
    home.hidden = false;
    home.style.transformOrigin = originFor(n);
    home.classList.add('zout');
    d.classList.remove('swung');
    headEl.classList.remove('away');
    other.classList.remove('away');
    cookBtn.hidden = true;
    view = 'home';
    history.replaceState(null, '', location.pathname + location.search);
    window.scrollTo(0, 0);
    later(function () {
      cell.classList.remove('open');
      home.classList.remove('zout');
      home.style.transformOrigin = '';
      clearStage();
      ST = 'closed';
    }, CLOSE_MS - CLOSE_SWAP);
  }, CLOSE_SWAP);
}

function snapHome() {
  clearStage(); leaveZoom(true); ST = 'closed'; railSync();
  stopCam(); T.leave(); T.fleave(); unlockHome(); home.style.opacity = ''; lantEl.style.opacity = ''; roomEl('pantry').classList.remove('shotting'); roomEl('fridge').classList.remove('shotting');
  ['pantry', 'fridge'].forEach(function (k) {
    var r = roomEl(k);
    r.hidden = true;
    r.classList.remove('enter', 'leave');
    DOORS[k].classList.remove('swung');
    cellOf(k).classList.remove('open', 'away');
  });
  headEl.classList.remove('away');
  home.hidden = false;
  home.classList.remove('float', 'zin', 'fade', 'zout', 'soft');
  home.style.top = '';
  home.style.transformOrigin = '';
  cookBtn.hidden = true;
  view = 'home';
  ST = 'closed';
  layoutHome();
}

DOORS.pantry.addEventListener('click', function () { openRoom('pantry'); });
function swapView(n) { if (ST !== 'open' || view === n) return; snapHome(); openRoom(n, true); }
document.querySelectorAll('[data-room-swap]').forEach(function (b) { b.addEventListener('click', function () { swapView(b.getAttribute('data-room-swap')); }); });
document.querySelectorAll('[data-back]').forEach(function (b) { b.addEventListener('click', closeRoom); });
