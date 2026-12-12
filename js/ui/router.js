/* Hash routes (#pantry, #fridge...), history, view swaps.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

var PHS = {
  list: ['List', 'Your running list', 'Whatever runs low will gather here, ready to tick off as you restock the shelves.'],
  shop: ['Shop', 'Shopping trip', 'A shopping list built from what is low, sorted the way the aisles run.'],
  cook: ['Cook', 'The kitchen table', 'Recipes and the chopping board are coming next.'],
  prayer: ['Prayer', 'A quiet corner', 'Prayer times and gentle reminders will have their own little nook here.'],
  plan: ['Plan', 'The week ahead', 'Plan the week\'s meals here, and the pantry will tell you what is missing.']
};
document.querySelectorAll('.tab').forEach(function (t) {
  t.addEventListener('click', function () {
    var k = t.getAttribute('data-tab');
    document.querySelectorAll('.tab').forEach(function (o) { var on = o === t; o.classList.toggle('on', on); if (on) o.setAttribute('aria-current', 'page'); else o.removeAttribute('aria-current'); });
    var ph = $('#ph');
    if (window.CookUI) CookUI.show(k === 'cook');
    if (window.ShopUI) ShopUI.show(k === 'shop');
    ph.classList.toggle('homemode', k === 'home');
    if (k === 'cook') { ph.classList.remove('open'); ph.hidden = true; document.body.classList.remove('ph-on'); if (view !== 'home') closeRoom(); return; }
    if (k === 'kitchen') { ph.classList.remove('open'); ph.hidden = true; document.body.classList.remove('ph-on'); if (view !== 'home') closeRoom(); return; }
    if (k === 'home') {
      $('#phTitle').textContent = 'Home'; HUB.render();
      ph.hidden = false; ph.classList.add('open'); ph.scrollTop = 0; document.body.classList.add('ph-on'); return;
    }
    var P = PHS[k]; if (!P) return;
    $('#phTitle').textContent = P[0]; $('#phHead').textContent = P[1]; $('#phNote').textContent = P[2];
    $('#phIco').innerHTML = t.querySelector('svg').outerHTML;
    ph.hidden = false; ph.classList.add('open'); ph.scrollTop = 0; document.body.classList.add('ph-on');
  });
});

// hash routes: #pantry and #fridge open the room directly; #pantry-left etc. also go to that wall
function routeHash() {
  var parts = location.hash.slice(1).split('-'), base = parts[0], wall = parts[1] || '', sh;
  if (base === 'fridge' && T.ready()) { base = 'pantry'; wall = wall || 'fridge'; }
  sh = shelfFromHash(base, wall);
  if (base === view) {
    if (base !== 'pantry' && base !== 'fridge') return;
    if (sh) shelfGo(sh, false, true);
    else if (zoomed && (!wall || SHELF[wall] || SHELF_ALIAS[wall])) leaveZoom(false);
    else if (base === 'pantry' && wall) { if (zoomed) leaveZoom(true); goWall(wall, true); }
    return;
  }
  if (view !== 'home' || ST !== 'closed') snapHome();
  if (base === 'pantry' || base === 'fridge') {
    openRoom(base, true);
    if (sh) shelfGo(sh, true, true);
    else if (base === 'pantry' && wall) goWall(wall, false);
  }
}
window.addEventListener('hashchange', routeHash);
window.addEventListener('popstate', routeHash);

$('#resetBtn').addEventListener('click', resetDemo);
(function () {
  var W = null, wrap = $('#stockWrap'), list = $('#stList'), q = $('#stQ'), qt = 0;
  function defOn(it) { if (it.opt) return false; return match(it); }
  function match(it) { if (it.cuis.indexOf('*') >= 0) return true; for (var i = 0; i < W.c.length; i++) if (it.cuis.indexOf(W.c[i]) >= 0) return true; return false; }
  function on(it) { return W.ov.hasOwnProperty(it.id) ? !!W.ov[it.id] : defOn(it); }
  function total() { var n = 0; CAT.forEach(function (it) { if (on(it)) n++; }); return n; }
  function drawCuis() {
    $('#stCuis').innerHTML = CUIS.map(function (c) { return '<button class="opt" type="button" data-cu="' + c[0] + '" aria-pressed="' + (W.c.indexOf(c[0]) >= 0) + '">' + c[1] + '</button>'; }).join('');
  }
  function drawList() {
    var f = q.value.trim().toLowerCase(), h = '', cnt = total();
    GROUPS.forEach(function (g) {
      var rows = CAT.filter(function (it) { return it.group === g.id && (match(it) || W.ov[it.id]) && (!f || it.name.toLowerCase().indexOf(f) >= 0 || (it.brand || '').toLowerCase().indexOf(f) >= 0); });
      if (!rows.length) return;
      var on_ = rows.filter(on).length;
      h += '<div class="sgh"><span>' + g.name + '</span><small>' + on_ + ' of ' + rows.length + '</small></div>';
      rows.forEach(function (it) { h += '<button class="srow" type="button" data-id="' + it.id + '" aria-pressed="' + on(it) + '"><i></i>' + it.name.replace(/&/g, '&amp;').replace(/</g, '&lt;') + (it.opt ? '<em>optional</em>' : '') + '</button>'; });
    });
    list.innerHTML = h || '<p class="note">Nothing matches that search.</p>';
    $('#stSave').textContent = 'Save and restock (' + cnt + ' items)';
  }
  function open_() { W = { c: SETUP.c.slice(), n: SETUP.n, ov: JSON.parse(JSON.stringify(SETUP.ov)) }; q.value = ''; $('#stN').value = W.n; drawCuis(); drawList(); wrap.classList.add('open'); list.parentNode.scrollTop = 0; }
  function close_() { wrap.classList.remove('open'); }
  $('#stockBtn').addEventListener('click', open_);
  $('#stClose').addEventListener('click', close_);
  wrap.addEventListener('click', function (e) {
    if (e.target === wrap) { close_(); return; }
    var cu = e.target.closest('[data-cu]');
    if (cu) { var k = cu.getAttribute('data-cu'), i = W.c.indexOf(k); if (i >= 0) { if (W.c.length > 1) W.c.splice(i, 1); else toast('Keep at least one cuisine'); } else W.c.push(k); drawCuis(); drawList(); return; }
    var r = e.target.closest('.srow');
    if (r) {
      var id = r.getAttribute('data-id'), it = CAT.filter(function (x) { return x.id === id; })[0], v = !on(it);
      if (v === defOn(it)) delete W.ov[id]; else W.ov[id] = v;
      r.setAttribute('aria-pressed', v); $('#stSave').textContent = 'Save and restock (' + total() + ' items)';
      var gh = r.previousElementSibling; while (gh && !gh.classList.contains('sgh')) gh = gh.previousElementSibling;
      if (gh) { var grp = CAT.filter(function (x) { return x.id === id; })[0].group, rows = list.querySelectorAll('.srow'), t = 0, n = 0, el = gh.nextElementSibling; while (el && !el.classList.contains('sgh')) { t++; if (el.getAttribute('aria-pressed') === 'true') n++; el = el.nextElementSibling; } gh.querySelector('small').textContent = n + ' of ' + t; }
    }
  });
  q.addEventListener('input', function () { clearTimeout(qt); qt = setTimeout(drawList, 120); });
  $('#stSave').addEventListener('click', function () {
    var n = parseInt($('#stN').value, 10); W.n = n > 0 ? Math.min(n, 20) : 2;
    try { localStorage.setItem(SETUP_KEY, JSON.stringify({ c: W.c, n: W.n, ov: W.ov })); } catch (e) { }
    $('#stSave').textContent = 'Restocking…'; setTimeout(function () { location.reload(); }, 200);
  });
})();
(function () { var b = $('#qualBtn'), nm = ['Light', 'Balanced', 'High']; function lab() { b.textContent = 'Quality: ' + nm[window.WCQ]; } lab();
  b.addEventListener('click', function () { window.WCSETQ((window.WCQ + 1) % 3); lab(); b.textContent += ' (reloading)'; setTimeout(function () { location.reload(); }, 250); }); })();

document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  var sheetOpen = $('#sheetWrap').classList.contains('open') || $('#cookWrap').classList.contains('open');
  var addOpenNow = $('#addWrap').classList.contains('open');
  closeSheet(); closeCook(); closeAdd();
  if (sheetOpen || addOpenNow) return;
  if (zoomed) { backToRoom(); return; }
  closeRoom();
});
