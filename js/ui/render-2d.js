/* 2D rendering: paint() container levels, quantity formatting, labels/tickets, toast, DOM pantry (renderPantry).
   Fallback for devices without WebGL, plus the formatting helpers the sheets share.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// Set the visual state of a container's svg from its amount (CSS transitions animate the change)
function paint(svg, it) {
  if (!svg) return;
  var ratio = clamp(it.amount / it.cap, 0, 1);
  var over = Math.max(0, it.amount / it.cap - 1);
  function role(name) { return svg.querySelector('[data-role="' + name + '"]'); }
  function setMound() {
    var m = role('mound');
    var s = over > 0 ? Math.min(1, over / 0.35) : 0;
    if (m) m.style.transform = 'scale(1,' + s.toFixed(3) + ')';
    svg.classList.toggle('spilling', over > 0);
  }
  if (it.group === 'small' && it.type !== 'bag') { var gd = role('grain'); if (gd) gd.style.transform = 'translateY(' + (96 * (1 - ratio)).toFixed(2) + 'px)'; return; }
  switch (it.type) {
    case 'jar':
      var g = role('grain');
      if (g) g.style.transform = 'translateY(' + (96 * (1 - ratio)).toFixed(2) + 'px)';
      setMound();
      break;
    case 'tin':
      var gt = role('grain');
      if (gt) gt.style.transform = 'translateY(' + (50 * (1 - ratio)).toFixed(2) + 'px)';
      setMound();
      break;
    case 'eggs':
      var n = Math.round(it.amount);
      svg.querySelectorAll('.egg').forEach(function (el, i) {
        el.style.transform = 'scale(' + (i < n ? 1 : 0) + ')';
      });
      break;
    case 'meat':
      var m = role('meat');
      if (m) m.style.transform = 'scaleX(' + ratio.toFixed(3) + ')';
      break;
    case 'jug':
      var gj = role('grain');
      if (gj) gj.style.transform = 'translateY(' + (100 * (1 - ratio)).toFixed(2) + 'px)';
      break;
    case 'tub':
      var gu = role('grain');
      if (gu) gu.style.transform = 'translateY(' + (48 * (1 - ratio)).toFixed(2) + 'px)';
      break;
    case 'block':
      var bk = role('block');
      if (bk) bk.style.transform = 'scaleX(' + Math.max(0.03, ratio).toFixed(3) + ')';
      break;
    case 'bin':
      var hp = role('heap');
      if (hp) hp.style.transform = 'scale(1,' + Math.max(0.06, Math.min(1.2, ratio)).toFixed(3) + ')';
      break;
    case 'bag':
      if (it.count) {
        var np = Math.round(it.amount);
        svg.querySelectorAll('.egg').forEach(function (el, i) { el.style.transform = 'scale(' + (i < np ? 1 : 0) + ')'; });
      } else {
        var fl = role('fill');
        if (fl) fl.style.transform = 'scaleY(' + Math.max(0.05, ratio).toFixed(3) + ')';
      }
      break;
    case 'sack':
      var ru = Math.max(0.02, it.amount / it.cap);
      var sb = role('sackbody'); if (sb) sb.style.transform = 'scaleY(' + Math.min(1, ru).toFixed(3) + ')';
      var smo = role('sackmouth'); if (smo) smo.style.transform = 'translateY(' + (105 * (1 - ru)).toFixed(2) + 'px)';
      var slb = role('sacklabel'); if (slb) slb.style.opacity = ru >= 0.45 ? '1' : '0';
      setMound();
      break;
    case 'bottle':
      var gb = role('grain');
      if (gb) gb.style.transform = 'translateY(' + (88 * (1 - ratio)).toFixed(2) + 'px)';
      setMound();
      break;
    case 'can':
      var gc = role('grain');
      if (gc) gc.style.transform = 'translateY(' + (40 * (1 - ratio)).toFixed(2) + 'px)';
      break;
    case 'crate':
      var nk = Math.round(it.amount);
      svg.querySelectorAll('.egg').forEach(function (el, i) { el.style.transform = 'scale(' + (i < nk ? 1 : 0) + ')'; });
      break;
    case 'herb':
      svg.querySelectorAll('.bunch').forEach(function (el, i) {
        el.style.transform = 'scale(' + clamp(it.amount - i, 0, 1).toFixed(3) + ')';
      });
      break;
  }
}

function fracStr(a) {
  var w = Math.floor(a + 1e-9), f = Math.round((a - w) * 4) / 4;
  if (f >= 1) { w += 1; f = 0; }
  var fs = { 0: '', 0.25: '1/4', 0.5: '1/2', 0.75: '3/4' }[f];
  if (w === 0 && !fs) return '0';
  if (!w) return fs;
  return fs ? w + ' ' + fs : String(w);
}

function gFmt(a) {
  if (a >= 1000) return (Math.round(a / 100) / 10).toString() + ' kg';
  return Math.round(a) + ' g';
}

function short(it, a) {
  if (it.shape === 'roll') return Math.round(a) + (Math.round(a) === 1 ? ' roll' : ' rolls');
  if (it.count && ['jar', 'tin', 'bottle', 'can'].indexOf(it.type) >= 0) return Math.round(a) + (Math.round(a) === 1 ? ' pc' : ' pcs');
  switch (it.type) {
    case 'jar':
    case 'tin': return Math.round(a) + ' g';
    case 'eggs': return String(Math.round(a));
    case 'meat': return fracStr(a) + ' pack';
    case 'herb': return fracStr(a) + (a > 1 ? ' bunches' : ' bunch');
    case 'jug': return (Math.round(a / 100) / 10) + ' L';
    case 'sack': return gFmt(a);
    case 'bottle': return Math.round(a) + ' ml';
    case 'can': return gFmt(a);
    case 'crate': return a === 1 ? '1 bottle' : Math.round(a) + ' bottles';
    case 'bag': return it.count ? Math.round(a) + ' packs' : gFmt(a);
    case 'tub':
    case 'block':
    case 'bin': return gFmt(a);
  }
  return String(a);
}

function label(it) { return it.name + ' ' + short(it, it.amount); }
function esc(t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function trunc(t, n) { return t.length > n ? t.slice(0, n - 1) + '\u2026' : t; }
// paper label drawn on a container body (svg user units)
function plate(x, y, w, h, txt, fs) {
  var sz = fs || 8.5, k = 0.58, avail = w - 5, lines = [txt], fz;
  function fit(ls) { var m = 0; ls.forEach(function (l) { m = Math.max(m, l.length); }); return Math.min(sz, avail / (m * k)); }
  fz = fit(lines);
  if (fz < sz * 0.8 && h >= 15) {
    var words = txt.replace(/\s*\(.*\)/, '').split(' ');
    if (words.length > 1) {
      var best = null;
      for (var i = 1; i < words.length; i++) {
        var cand = [words.slice(0, i).join(' '), words.slice(i).join(' ')], f2 = fit(cand);
        if (!best || f2 > best.f) best = { l: cand, f: f2 };
      }
      if (best && best.f > fz) { lines = best.l; fz = best.f; }
    } else if (txt.length > 0) { fz = Math.max(fz, sz * 0.62); }
  }
  fz = Math.min(fz, h / (lines.length === 2 ? 2.6 : 1.7));
  var minF = sz * 0.55;
  if (fz < minF) { fz = minF; lines = lines.map(function (l) { return trunc(l, Math.floor(avail / (fz * k))); }); }
  var cy = y + h / 2 + 1, out = '';
  lines.forEach(function (l, i) {
    var ly = lines.length === 2 ? cy + (i === 0 ? -fz * 0.15 : fz * 0.95) : cy + fz * 0.36;
    out += '<text x="' + (x + w / 2) + '" y="' + ly.toFixed(2) + '" font-size="' + fz.toFixed(2) + '" font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle" fill="#4A2E12">' + esc(l) + '</text>';
  });
  return '<g class="plate"><rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="3" fill="#FFF9EA" stroke="#D2A95E" stroke-width=".9"/>' +
    '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="2.4" rx="1.2" fill="#EDB041"/>' + out + '</g>';
}
// quantity shown on the hanging ticket under each container
function qty(it) {
  if (it.type === 'eggs') return Math.round(it.amount) + ' eggs';
  return short(it, it.amount);
}
function isLow(it) { return it.amount <= it.low + 1e-9; }
function weighable(it) { return !it.count && ['jar', 'tin', 'meat', 'tub', 'block', 'bin', 'sack', 'bottle', 'can'].indexOf(it.type) >= 0 || (it.type === 'bag' && !it.count); }

function stepText(it) {
  if (it.type === 'crate') return '1 bottle';
  if (it.type === 'eggs') return '1 egg';
  if (it.type === 'meat') return fracStr(it.step) + ' pack';
  if (it.type === 'herb') return fracStr(it.step) + ' bunch';
  if (it.type === 'jug') return it.step + ' ml';
  if (it.shape === 'roll') return '1 roll';
  if (it.count && (it.shape === 'pot' || it.shape === 'tray')) return '1 piece';
  if (it.count) return '1 pack';
  return it.step + ' g';
}

function capNote(it, a) {
  var t;
  if (it.group === 'small') t = 'Drawer holds ' + it.cap + ' g. Low below ' + it.low + ' g.';
  else if (it.shape === 'roll') t = 'Rolls in the drawer, up to ' + it.cap + '. Low at ' + it.low + '.';
  else if (it.shape === 'pot' || it.shape === 'tray') t = 'Pieces in the cabinet, up to ' + it.cap + '. Low at ' + it.low + '.';
  else if (it.shape === 'box' || it.shape === 'flat') t = (it.count ? 'Boxes. Up to ' + it.cap + '. Low at ' + it.low + '.' : 'Box holds ' + it.cap + ' g. Low below ' + it.low + ' g.');
  else if (it.type === 'jar') t = 'Jar holds ' + it.cap + ' g. Low below ' + it.low + ' g.';
  else if (it.type === 'tin') t = 'Tin holds ' + it.cap + ' g. Low below ' + it.low + ' g.';
  else if (it.type === 'eggs') t = 'Tray of 30. Low at ' + it.low + ' eggs.';
  else if (it.type === 'meat') t = 'One pack is 1000 g. Low below ' + fracStr(it.low) + ' pack.';
  else if (it.type === 'herb') t = 'Up to 3 bunches shown. Low at ' + fracStr(it.low) + ' bunch.';
  else if (it.type === 'jug') t = 'Carton holds ' + (it.cap / 1000) + ' L. Low below ' + (it.low / 1000) + ' L.';
  else if (it.type === 'sack') t = 'Sack holds ' + gFmt(it.cap) + '. Low below ' + gFmt(it.low) + '.';
  else if (it.type === 'bottle') t = 'Bottle holds ' + it.cap + ' ml. Low below ' + it.low + ' ml.';
  else if (it.type === 'can') t = 'Holds ' + gFmt(it.cap) + '. Low below ' + gFmt(it.low) + '.';
  else if (it.type === 'crate') t = 'Crate holds ' + it.cap + ' bottles. Low at ' + it.low + '.';
  else if (it.count) t = 'Packs in the freezer, up to ' + it.cap + '. Low at ' + it.low + '.';
  else t = 'Holds ' + gFmt(it.cap) + '. Low below ' + gFmt(it.low) + '.';
  if (a > it.cap && ['jar', 'tin', 'sack', 'bottle', 'can'].indexOf(it.type) >= 0) t += ' Heaped above the rim.';
  return t;
}

function toast(msg) {
  var t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
}

function updateGlance() {
  if (window.__updLow) window.__updLow();
  var lowP = ITEMS.filter(function (i) { return inPlace(i, 'pantry') && isLow(i); });
  var lowF = ITEMS.filter(function (i) { return inPlace(i, 'fridge') && isLow(i); });
  var nm = function (l) { return l.map(function (i) { return i.name; }).join(', '); };
  var txt = ITEMS.length + ' containers tracked. ';
  txt += 'Pantry: ' + (lowP.length ? lowP.length + ' running low (' + nm(lowP) + '). ' : 'all stocked. ');
  txt += 'Fridge: ' + (lowF.length ? lowF.length + ' running low (' + nm(lowF) + ').' : 'all stocked.');
  var soon = ITEMS.filter(function (i) { return i.soon; }).length;
  if (soon) txt += ' ' + soon + ' to use soon.';
  $('#glanceTxt').textContent = txt;
  updateChips();
  if (typeof shelfCounts === 'function' && typeof SHELVES !== 'undefined') shelfCounts();
}

function itemHTML(it, k) {
  return '<button class="item' + (isLow(it) ? ' low' : '') + '" type="button" data-item="' + it.id + '" style="--i:' + (k || 0) + '" aria-label="' + label(it) + '">' +
    '<span class="dot" aria-hidden="true"></span>' + buildSVG(it, it.id, it.small ? 'sm' : '') +
    '<span class="tkt">' + qty(it) + '</span></button>';
}

var WALL_ORDER = ['left', 'back', 'right'];
var WALL_NAME = { left: 'Left wall', back: 'Back wall', right: 'Right wall' };
var ZONES = [
  { id: 'z-lentils', name: 'Lentils' }, { id: 'z-flours', name: 'Flours' }, { id: 'z-sacksL', name: 'Sacks L' }, { id: 'z-sacksR', name: 'Sacks R' },
  { id: 'z-wspices', name: 'Spices' }, { id: 'z-oils', name: 'Oils' }, { id: 'z-tea', name: 'Tea' }
];

function groupHTML(g) {
  var items = ITEMS.filter(function (i) { return i.group === g.id; });
  var body;
  if (g.cls === 'rack') {
    // ground spices on a stepped riser: front tier, then a back tier set higher
    var half = Math.ceil(items.length / 2);
    body = '<div class="row">' + items.slice(0, half).map(function (it, k) { return itemHTML(it, k); }).join('') + '</div>' +
      '<div class="riser" aria-hidden="true"></div>' +
      '<div class="row t2">' + items.slice(half).map(function (it, k) { return itemHTML(it, k + half); }).join('') + '</div>';
  } else {
    body = '<div class="row">' + items.map(function (it, k) { return itemHTML(it, k); }).join('') + '</div>';
  }
  if (g.floor) return '<section class="floor-zone" id="z-' + g.id + '" aria-label="' + g.name + '"><h2 class="brass">' + g.name + '</h2>' + body + '</section>';
  return '<section class="shelf" id="z-' + g.id + '" aria-label="' + g.name + '"><h2 class="brass">' + g.name + '</h2>' + body + '<div class="plank" aria-hidden="true"></div></section>';
}

function wallHTML(w) {
  var shelves = '', floors = '';
  GROUPS.forEach(function (g) {
    if (g.place !== 'pantry' || g.wall !== w) return;
    if (g.floor) floors += groupHTML(g); else shelves += groupHTML(g);
  });
  return '<article class="face pwall pwall-' + w + '" data-wall="' + w + '" aria-label="' + WALL_NAME[w] + '">' +
    '<div class="pwall-bg" aria-hidden="true"><span class="lamp"></span><span class="wains"></span></div><span class="base" aria-hidden="true"></span>' +
    '<div class="pwall-in">' + shelves + '</div>' +
    '<div class="pwall-floor">' + floors + '</div></article>';
}

// paint every container empty, then animate to its real level (600ms) so the room feels alive
function riseIn(box) {
  var pairs = [];
  ITEMS.forEach(function (it) {
    var s = box.querySelector('[data-item="' + it.id + '"] svg');
    if (s) { pairs.push([s, it]); paint(s, Object.assign({}, it, { amount: 0 })); }
  });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      box.classList.remove('still');
      setTimeout(function () { pairs.forEach(function (pr) { paint(pr[0], pr[1]); }); }, 120);
    });
  });
}

var LAMP_SVG = '<svg viewBox="0 -154 120 390" aria-hidden="true"><line x1="60" y1="-154" x2="60" y2="96" stroke="#8A5A1E" stroke-width="2"/><circle cx="60" cy="150" r="70" fill="url(#lgl)" opacity=".9"/><rect x="48" y="96" width="24" height="9" rx="2" fill="#8A5A1E"/><path d="M42 105 H78 Q92 140 78 178 H42 Q28 140 42 105Z" fill="url(#lg)" stroke="#8A5A1E" stroke-width="1.5"/><path d="M52 112 V170" stroke="#FFF3DC" stroke-opacity=".55" stroke-width="3"/><rect x="48" y="176" width="24" height="9" rx="2" fill="#8A5A1E"/></svg>';
var FACES_HTML =
  '<div class="face face-floor" aria-hidden="true"></div><div class="face face-ceil" aria-hidden="true"></div>' +
  '<div class="face face-door" aria-label="The doorway you came through"><span class="wains"></span><span class="base"></span><span class="opening"></span><span class="leaf"></span></div>' +
  '<div class="lamp3d a" aria-hidden="true">' + LAMP_SVG + '</div><div class="lamp3d b" aria-hidden="true">' + LAMP_SVG + '</div>';

function renderPantry(noFill) {
  var box = $('#walls');
  if (T.enter(noFill)) { roomEl('pantry').classList.add('is3d'); box.innerHTML = ''; box.style.display = 'none'; updateGlance(); return; }
  roomEl('pantry').classList.remove('is3d');
  T.leave(); box.style.display = '';
  box.classList.add('still');
  box.innerHTML = WALL_ORDER.map(wallHTML).join('') + FACES_HTML;
  riseIn(box);
  syncWalls();
  updateGlance();
}
