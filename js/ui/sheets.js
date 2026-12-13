/* Refresh, item sheet (amount stepper), cook confirm, demo reset.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

function renderZoneMap() {
  $('#zoneMap').innerHTML = ZONES.map(function (z) {
    return '<button type="button" data-zone="' + z.id + '">' + z.name + '</button>';
  }).join('');
}

// refresh labels, low dots and glance after amounts change
function refreshAll(animate) {
  if (T.on || T.fOn) T.refresh(animate);
  ITEMS.forEach(function (it) {
    var btn = document.querySelector('[data-item="' + it.id + '"]');
    if (!btn) return;
    btn.classList.toggle('low', isLow(it));
    btn.setAttribute('aria-label', label(it));
    btn.querySelector('.tkt').textContent = qty(it);
    if (animate) paint(btn.querySelector('svg'), it);
  });
  updateGlance();
}

// ----- item sheet -----
function showAmt() {
  var tg = '';
  if (draft.brand) tg += '<span class="s-tag">' + esc(draft.brand) + '</span>';
  if (isLow(draft)) tg += '<span class="s-tag low">Running low</span>';
  if (draft.userAdded) tg += '<span class="s-tag">Added by you</span>';
  $('#sTags').innerHTML = tg;
  $('#sAmt').textContent = short(draft, draft.amount);
  $('#sSub').textContent = capNote(editing, draft.amount);
}

function updateNet() {
  var el = $('#sNet');
  var r = parseFloat($('#sScale').value);
  if (isNaN(r)) { el.textContent = 'Enter the scale reading'; return; }
  var t = parseFloat($('#sTare').value);
  if (isNaN(t)) t = 0;
  var net = Math.max(0, r - t);
  el.textContent = editing.type === 'meat'
    ? 'Net ' + Math.round(net) + ' g = ' + fracStr(net / editing.per) + ' pack'
    : 'Net ' + Math.round(net) + ' g';
}

function openSheet(id) {
  document.body.classList.toggle("t-room", typeof inRoom === "function" && inRoom());
  editing = byId(id);
  if (!editing) return;
  draft = Object.assign({}, editing);
  $('#sTitle').textContent = editing.name;
  $('#sGroup').textContent = groupName(editing.group);
  var arch = $('#sArch');
  arch.classList.add('still');
  arch.innerHTML = buildSVG(draft, 'sh', 'sheet-svg');
  sheetSvg = arch.querySelector('svg');
  paint(sheetSvg, draft);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () { arch.classList.remove('still'); });
  });
  var w = weighable(editing);
  $('#weighCard').style.display = w ? 'block' : 'none';
  $('#sTare').value = w ? editing.tare : '';
  $('#sScale').value = '';
  updateNet();
  $('#sStep').textContent = 'Step ' + stepText(editing);
  $('#sRemove').hidden = $('#sEdit').hidden = !editing.userAdded; $('#sRemove').removeAttribute('data-arm'); $('#sRemove').textContent = 'Remove item';
  showAmt();
  $('#sheetWrap').classList.add('open');
}

function closeSheet() {
  $('#sheetWrap').classList.remove('open');
  editing = null;
  draft = null;
  sheetSvg = null;
}

function bump(dir) {
  if (!draft) return;
  draft.amount = Math.max(0, round2(draft.amount + dir * editing.step));
  paint(sheetSvg, draft);
  showAmt();
}

function useNet() {
  var r = parseFloat($('#sScale').value);
  if (isNaN(r)) { toast('Type the scale reading first'); return; }
  var t = parseFloat($('#sTare').value);
  if (isNaN(t)) t = 0;
  var net = Math.max(0, r - t);
  draft.amount = editing.type === 'meat' ? round2(net / editing.per) : Math.round(net);
  paint(sheetSvg, draft);
  showAmt();
}

function saveSheet() {
  if (!editing) return;
  if (weighable(editing)) {
    var t = parseFloat($('#sTare').value);
    if (!isNaN(t)) editing.tare = Math.max(0, t);
  }
  editing.amount = draft.amount;
  saveStore();
  var msg = 'Saved: ' + label(editing);
  closeSheet();
  toast(msg);
  refreshAll(false);
  // let the sheet fade before the container fills, so the animation is visible
  setTimeout(function () { refreshAll(true); }, 220);
}

// ----- cook confirm -----
function openCook() {
  var html = '';
  RECIPE.forEach(function (r) {
    var it = byId(r.id);
    if (!it) return;
    var after = Math.max(0, round2(it.amount - r.q));
    html += '<div class="line"><span>' + r.t + '</span><span class="ba">' + short(it, it.amount) + ' to <b>' + short(it, after) + '</b></span></div>';
  });
  $('#cookLines').innerHTML = html;
  $('#cookWrap').classList.add('open');
}

function closeCook() { $('#cookWrap').classList.remove('open'); if (window.CookUI) { CookUI.pending = null; CookUI.restore && CookUI.restore(); } }

function confirmCook() {
  if (window.CookUI && CookUI.pending) { CookUI.pending(); return; }
  RECIPE.forEach(function (r) {
    var it = byId(r.id);
    if (it) it.amount = Math.max(0, round2(it.amount - r.q));
  });
  closeCook(); saveStore();
  toast('Recipe deducted: ' + RECIPE.length + ' items');
  refreshAll(true);
}

function resetDemo() {
  try { localStorage.removeItem(LS_KEY); localStorage.removeItem(SETUP_KEY); } catch (e) { }
  toast('Stock restored'); setTimeout(function () { location.reload(); }, 300);
}
