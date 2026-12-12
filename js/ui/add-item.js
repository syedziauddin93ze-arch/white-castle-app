/* Local storage, add / edit / remove items, event wiring.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ----- add / edit / remove items. User-added items are part of ITEMS (userAdded: true) and are stored in localStorage -----
var LS_KEY = 'wc-pantry-v1';
function num(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
function loadStore() {
  try {
    var d = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
    if (!d || typeof d !== 'object') return;
    if (d.amounts && typeof d.amounts === 'object') Object.keys(d.amounts).forEach(function (id) { var it = byId(id), a = num(d.amounts[id]); if (it && a !== null && a >= 0) it.amount = a; });
    if (d.brands && typeof d.brands === 'object') Object.keys(d.brands).forEach(function (id) { var it = byId(id); if (it && typeof d.brands[id] === 'string') it.brand = d.brands[id].slice(0, 30); });
    if (d.tares && typeof d.tares === 'object') Object.keys(d.tares).forEach(function (id) { var it = byId(id), a = num(d.tares[id]); if (it && a !== null && a >= 0) it.tare = a; });
    if (Array.isArray(d.added)) d.added.forEach(function (a) {
      if (a && a.group === 'sacks') a.group = 'sacksR';   // old single sack bay
      if (!a || typeof a.id !== 'string' || typeof a.name !== 'string' || byId(a.id) || !a.group || !GROUP_OK[a.group]) return;
      if (num(a.cap) === null || a.cap <= 0 || num(a.amount) === null) return;
      a.userAdded = true; a.place = a.place || (GROUP_OK[a.group] === 'fridge' ? 'fridge' : 'pantry'); a.low = num(a.low) === null ? Math.round(a.cap * .2) : a.low; a.step = num(a.step) || 1; a.tare = num(a.tare) || 0; a.per = 1;
      ITEMS.push(a);
    });
  } catch (e) { }
}
function saveStore() {
  try {
    var d = { v: 1, amounts: {}, tares: {}, brands: {}, added: [] };
    ITEMS.forEach(function (it) { if (it.userAdded) d.added.push(it); else { d.amounts[it.id] = it.amount; d.tares[it.id] = it.tare; if (it.brand) d.brands[it.id] = it.brand; } });
    localStorage.setItem(LS_KEY, JSON.stringify(d));
  } catch (e) { }
}
var GROUP_OK = {};
GROUPS.forEach(function (g) { GROUP_OK[g.id] = g.place; });
loadStore();

var ADDCFG = {
  lentils: { c: 'jar', f: 'whole', cap: 1000 }, grains: { c: 'jar', f: 'whole', cap: 1000 }, flours: { c: 'jar', f: 'ground', cap: 2000 }, sacksL: { c: 'sack', f: 'sack', cap: 10000 }, sacksR: { c: 'sack', f: 'sack', cap: 10000 },
  wspices: { c: 'jar', f: 'whole', cap: 150 }, gspices: { c: 'tin', f: 'ground', cap: 150 }, oils: { c: 'bottle', f: 'liquid', cap: 1000 }, tea: { c: 'tin', f: 'ground', cap: 250 },
  sauces: { c: 'jar', f: 'liquid', cap: 400 }, snacks: { c: 'tin', f: 'whole', cap: 500 }, baking: { c: 'jar', f: 'whole', cap: 500 }, canned: { c: 'can', f: 'liquid', cap: 400 }, small: { c: 'jar', f: 'whole', cap: 100 }, produce: { c: 'bin', cap: 2000 },
  freezer: { c: 'bag', cap: 1000 }, fridge: { c: 'tub', cap: 500 }, veg: { c: 'bin', cap: 1500 }, door: { c: 'jar', cap: 300 }
};
var CONTS = {
  pantry: [['jar', 'Jar'], ['tin', 'Tin'], ['bottle', 'Bottle'], ['sack', 'Sack'], ['can', 'Can']],
  fridge: [['tub', 'Tub'], ['bag', 'Bag'], ['jar', 'Jar'], ['bottle', 'Bottle'], ['block', 'Block'], ['bin', 'Produce']]
};
var FORMS = [['whole', 'Whole'], ['ground', 'Ground'], ['liquid', 'Liquid'], ['sack', 'Sack']];
var FORM_CONT = { whole: 'jar', ground: 'tin', liquid: 'bottle', sack: 'sack' };
var TARE_DEF = { jar: 180, tin: 90, bottle: 250, sack: 150, can: 60, bag: 0, tub: 0, block: 0, bin: 0 };
var SWATCH = ['#E9B44C', '#B81D2E', '#E8733F', '#8E3B2E', '#6E3B1F', '#5E7A3A', '#C9D26A', '#F2EBD8', '#3A3026', '#C8A46A', '#7FB8E0', '#7A4A22'];
var QUICK = {
  small: [['Masala packet (assorted)', '#B5651D', 50], ['Tea bags (mint)', '#7FB05A', 50], ['Saffron strands', '#E8731F', 5], ['Instant yeast sachets', '#D9B87A', 50], ['Vanilla sugar sachets', '#F2E6C8', 50], ['Jelly crystals', '#D94A6A', 100], ['Food colour (blue)', '#3A6FB5', 30], ['Sprinkles (rainbow)', '#E87A9A', 100]],
  wspices: [['Saffron', '#E8731F', 5], ['Poppy seeds (khus khus)', '#EFE6D2', 100], ['Anardana (pomegranate seeds)', '#8E1F2E'], ['Dried curry leaves', '#5E7A3A', 30], ['Black cardamom', '#4A2E1A', 60], ['Mace flakes', '#D9873A', 30], ['Nigella (kalonji)', '#1F1B18'], ['Kababchini (cubeb)', '#4A3A2A', 50], ['Dried fenugreek leaves', '#7C8A3A', 60], ['Sesame seeds', '#EFE3C0'], ['Dagad phool', '#6B5A4A', 40], ['Stone flower', '#8A7A62', 40]],
  gspices: [['Kashmiri chili powder', '#C0261F'], ['Dry ginger powder (sonth)', '#D8B77A'], ['Rasam powder', '#B5552A'], ['Kitchen king masala', '#B8742A'], ['Black pepper powder', '#3A2F28'], ['Cumin powder', '#9C7A45'], ['Cardamom powder', '#8A9A5A', 60], ['Cinnamon powder', '#9A5A34', 100], ['Nutmeg powder', '#8A6A4A', 60], ['Fenugreek powder', '#C6A15A'], ['Peri peri masala', '#C7452B'], ['Meat masala', '#7A3320'], ['Fish fry masala', '#B8452B'], ['Chai masala', '#9A6A3A']],
  lentils: [['Lobia (black-eyed peas)', '#E7D3A5'], ['Matar (dried peas)', '#9DB46A'], ['Horse gram (kulthi)', '#7A5A3A'], ['Moong whole (sabut)', '#6E8A3A'], ['Masoor whole (sabut)', '#7A5A3A'], ['Chitra rajma', '#B5654A', 1500], ['Moth beans', '#B59A62'], ['Green peas (dry)', '#7DA04A']],
  grains: [['Brown rice', '#C9A878'], ['Jowar', '#E3C98A'], ['Bajra', '#B79A66'], ['Barley (jau)', '#D9C18A'], ['Quinoa', '#E7D3A0'], ['Dalia (broken wheat)', '#E0C48A'], ['Foxtail millet', '#E8C45A'], ['Sabudana', '#F5F0E4']],
  flours: [['Jowar flour', '#E3D2A8'], ['Bajra flour', '#BFA87A'], ['Corn flour', '#F7E7A8'], ['Makki atta', '#F0D66A'], ['Multigrain atta', '#C9A56A', 5000], ['Sattu', '#C9A06A'], ['Kuttu atta', '#B9A58A'], ['Whole wheat flour', '#EBD6A4']],
  sacksL: [['Idli rice (5 kg)', '#EFE6CC', 5000], ['Brown rice (5 kg)', '#C9A878', 5000], ['Parboiled rice (10 kg)', '#E8D49A']],
  sacksR: [['Jaggery (5 kg)', '#B8772C', 5000], ['Potato sack (10 lb)', '#C9A66A', 4500]],
  oils: [['Sesame oil', '#C98A1F'], ['Groundnut oil', '#E8B83C'], ['Rice bran oil', '#E8C860'], ['Vinegar', '#E9E2C9'], ['Desi ghee (tin)', '#F2C14E']],
  tea: [['Black tea', '#4A2E1C'], ['Coffee beans', '#4B2A18'], ['Horlicks', '#C8A878', 500], ['Bournvita', '#6B3F22', 500], ['Hibiscus tea', '#9B2742', 100], ['Tang', '#F29A2E', 500]],
  sauces: [['Ketchup', '#C0392B'], ['Green chili sauce', '#6A8A2E'], ['Schezwan sauce', '#B03A1E'], ['Peanut butter', '#C9923A'], ['Honey', '#E5A62A'], ['Mixed pickle', '#A8772A'], ['Mango pickle', '#C9862B'], ['Jam', '#9B2742']],
  snacks: [['Digestive biscuits', '#C9A06A'], ['Makhana (fox nuts)', '#F2EBD8'], ['Murukku', '#E2B44A'], ['Khakra', '#D9B56A'], ['Roasted chana', '#C9A06A'], ['Papad', '#E8D49A']],
  baking: [['Walnuts', '#B08A5A'], ['Pistachios', '#9DB46A'], ['Cocoa powder', '#4A2E1C'], ['Chocolate chips', '#4A2A1C'], ['Baking powder', '#F5F5F0', 200], ['Vanilla essence', '#6B3F22'], ['Dried figs', '#7A5A4A'], ['Corn starch', '#F7F3EA', 400]],
  canned: [['Baked beans', '#C9552B'], ['Sweet corn', '#F2D23C'], ['Kidney beans', '#8E3B2E'], ['Mushrooms', '#C9B48A'], ['Mango pulp', '#F2A62B', 800], ['Pineapple slices', '#F2D86A'], ['Tuna', '#D9A5A0', 200]],
  freezer: [['Frozen corn', '#F2D23C'], ['Frozen spinach', '#3E8F4A'], ['Frozen naan', '#E8C07A'], ['Frozen fish', '#C9D6E0'], ['Mixed vegetables', '#7DB05A'], ['Frozen berries', '#8E2A5A'], ['Kulfi', '#F6E3B0']],
  fridge: [['Cream', '#FFF6E0'], ['Greek yogurt', '#FBF7EE'], ['Tofu', '#F5ECD0'], ['Hummus', '#E8C98A'], ['Lassi', '#FBEFD0'], ['Cottage cheese', '#FFFDF2'], ['Mayonnaise', '#FFF6DA', 400, 'jar']],
  produce: [['Sweet potatoes', '#C98A5A', 2000], ['Carrots', '#E8892B'], ['Beetroot', '#8E1F4A'], ['Limes', '#8DB63C'], ['Green chilies', '#5E9E3A', 300], ['Shallots', '#B5658A']],
  veg: [['Carrots', '#E8892B'], ['Spinach', '#3E8F4A'], ['Cauliflower', '#EFEBD8'], ['Ginger', '#D8B77A'], ['Garlic', '#EFE6D6'], ['Beetroot', '#8E1F4A'], ['Okra', '#6FAE4E'], ['Cabbage', '#9DC86A'], ['Brinjal', '#5A2A5A'], ['Beans', '#5E9E3A']],
  door: [['Soy sauce', '#3A1C0C', 500, 'bottle'], ['Chili sauce', '#B03A1E', 300, 'jar'], ['Jam', '#9B2742', 300, 'jar'], ['Mustard', '#D9B22A', 300, 'jar'], ['Honey', '#E5A62A', 350, 'jar'], ['Mayonnaise', '#FFF6DA', 400, 'jar']]
};
var AD = null;
function capFor(c, sid) {
  var base = ADDCFG[sid];
  if (base && base.c === c) return base.cap;
  var spice = sid === 'wspices' || sid === 'gspices';
  return { jar: spice ? 150 : 1000, tin: spice ? 150 : 500, bottle: 1000, sack: 10000, can: 400, bag: 1000, tub: 500, block: 250, bin: 1500 }[c] || 500;
}

function chipRow(arr, key) {
  return arr.map(function (a) { return '<button class="opt" type="button" data-k="' + key + '" data-v="' + a[0] + '" aria-pressed="false">' + a[1] + '</button>'; }).join('');
}
function openAdd(sid, edit) {
  var s = SHELF[sid]; if (!s && !edit) return;
  if (edit) s = shelfOfItem(edit);
  var cfg = ADDCFG[s.id] || { c: 'jar', cap: 500 }, place = s.place;
  AD = { sid: s.id, place: place, edit: edit || null, c: cfg.c, form: cfg.f || null, unit: 'g', cap: cfg.cap, low: Math.round(cfg.cap * .2), lowTouched: false, capTouched: false, color: SWATCH[0] };
  $('#aTitle').textContent = edit ? 'Edit ' + edit.name : 'Add to ' + s.name;
  $('#aSub').textContent = edit ? 'Change the name, the size or the low-stock level' : 'It appears on the shelf straight away';
  $('#aFormRow').hidden = place !== 'pantry' || !!edit;
  $('#aContRow').hidden = !!edit; $('#aUnitRow').hidden = !!edit;
  $('#aForm').innerHTML = chipRow(FORMS, 'form'); $('#aCont').innerHTML = chipRow(s.id === 'produce' ? [['bin', 'Basket']] : CONTS[place], 'c');
  $('#aUnit').innerHTML = chipRow([['g', 'g'], ['ml', 'ml'], ['count', 'count']], 'unit');
  $('#aSw').innerHTML = SWATCH.map(function (c) { return '<button class="sw" type="button" data-c="' + c + '" style="background:' + c + '" aria-label="Colour ' + c + '" aria-pressed="false"></button>'; }).join('');
  var q = QUICK[s.id] || [], have = ITEMS.map(function (i) { return i.name.toLowerCase(); });
  q = q.filter(function (a) { var n = a[0].toLowerCase().replace(/\s*\(.*\)/, ''); return !have.some(function (h) { return h === a[0].toLowerCase() || h.replace(/\s*\(.*\)/, '') === n; }); });
  $('#aQuickRow').hidden = !q.length || !!edit;
  $('#aQuick').innerHTML = q.map(function (a, i) { return '<button class="qchip" type="button" data-q="' + i + '"><span class="qd" style="background:' + a[1] + '"></span>' + esc(a[0]) + '</button>'; }).join('');
  AD.quick = q;
  if (edit) {
    $('#aName').value = edit.name; $('#aBrand').value = edit.brand || ''; AD.color = edit.color; AD.c = edit.type; AD.unit = edit.count ? 'count' : edit.type === 'bottle' ? 'ml' : 'g'; AD.cap = edit.cap; AD.low = edit.low;
    $('#aAmt').value = edit.amount; $('#aTare').value = edit.tare || '';
  } else { $('#aName').value = ''; $('#aBrand').value = ''; $('#aAmt').value = ''; $('#aTare').value = ''; }
  addSync(true);
  $('#addWrap').classList.add('open');
  if (!edit) setTimeout(function () { try { $('#aName').focus({ preventScroll: true }); } catch (e) { } }, 350);
}
// push AD state into the controls (amount keeps what the user typed unless reset is true and it is empty)
function addSync(reset) {
  if (!AD) return;
  document.querySelectorAll('#addWrap .opt').forEach(function (b) {
    var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
    b.setAttribute('aria-pressed', (k === 'form' ? AD.form : k === 'c' ? AD.c : AD.unit) === v ? 'true' : 'false');
  });
  document.querySelectorAll('#addWrap .sw').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c').toLowerCase() === String(AD.color).toLowerCase() ? 'true' : 'false'); });
  $('#aCap').value = AD.cap; $('#aLow').value = AD.low;
  $('#aCapUnit').textContent = AD.unit === 'count' ? 'items' : AD.unit;
  var am = $('#aAmt'); if (reset && am.value === '') am.placeholder = 'e.g. ' + Math.round(AD.cap * .7);
  $('#aTareRow').hidden = AD.unit === 'count';
  $('#aTare').placeholder = TARE_DEF[AD.c] ? 'default ' + TARE_DEF[AD.c] : 'optional';
}
function closeAdd() { $('#addWrap').classList.remove('open'); AD = null; $('#aName').blur(); }
function addOpt(k, v) {
  if (!AD) return;
  if (k === 'form') { AD.form = v; if (!$('#aContRow').hidden && AD.place === 'pantry') { AD.c = (v === 'ground' && (AD.sid === 'wspices' || AD.sid === 'gspices')) ? 'tin' : FORM_CONT[v]; if (v === 'whole' && AD.sid === 'gspices') AD.c = 'jar'; } if (AD.c === 'bottle') AD.unit = 'ml'; else if (AD.unit === 'ml') AD.unit = 'g'; }
  if (k === 'c') { AD.c = v; AD.unit = v === 'bottle' ? 'ml' : (AD.unit === 'ml' ? 'g' : AD.unit); }
  if (k === 'unit') AD.unit = v;
  if (k === 'form' || k === 'c' || k === 'unit') { if (!AD.capTouched) { AD.cap = AD.unit === 'count' ? 6 : capFor(AD.c, AD.sid); } if (!AD.lowTouched) AD.low = AD.unit === 'count' ? 2 : Math.round(AD.cap * .2); }
  addSync(false);
}
function groupFor(sid) {
  var s = SHELF[sid], best = s.groups[0], n = 1e9;
  s.groups.forEach(function (g) { var c = ITEMS.filter(function (i) { return i.group === g; }).length; if (c < n) { n = c; best = g; } });
  return best;
}

function saveAdd() {
  if (!AD) return;
  var name = $('#aName').value.trim().replace(/\s+/g, ' '), cap = parseFloat($('#aCap').value), low = parseFloat($('#aLow').value), amt = parseFloat($('#aAmt').value), tare = parseFloat($('#aTare').value);
  if (!name) { toast('Give it a name first'); $('#aName').focus(); return; }
  if (isNaN(cap) || cap <= 0) { toast('Capacity must be more than 0'); return; }
  if (isNaN(amt) || amt < 0) { toast('Type how much there is now'); $('#aAmt').focus(); return; }
  if (isNaN(low) || low < 0) low = Math.round(cap * .2);
  var dup = ITEMS.filter(function (i) { return i.name.toLowerCase() === name.toLowerCase() && (!AD.edit || i.id !== AD.edit.id); })[0];
  if (dup) { toast(dup.name + ' is already in the ' + groupName(dup.group).toLowerCase()); return; }
  var count = AD.unit === 'count', it;
  if (AD.edit) {
    it = AD.edit;
    var changed = it.name !== name || it.cap !== cap || it.color !== AD.color;
    it.brand = $('#aBrand').value.trim().slice(0, 30) || undefined; it.name = name; it.tag = name.length > 15 ? undefined : it.tag; it.cap = cap; it.low = low; it.amount = amt; it.color = AD.color; it.tare = isNaN(tare) ? it.tare : tare; it.step = stepFor(cap, it.count);
    closeAdd(); closeSheet();
    T.rebuildItem(it); if (!T.built || !(T.on || T.fOn)) rerenderRoom();
    toast('Saved: ' + label(it)); saveStore(); refreshAll(false); shelfCounts(); if (zoomed) refitZoom();
    return;
  }
  var type = AD.c, g = AD.place === 'pantry' ? AD.sid : groupFor(AD.sid);
  it = { id: 'u_' + slug(name) + '_' + Date.now().toString(36), name: name, place: AD.place, group: g, type: type, color: AD.color, amount: amt, cap: cap, low: low, step: stepFor(cap, count), tare: isNaN(tare) ? (count ? 0 : TARE_DEF[type] || 0) : tare, per: 1, userAdded: true };
  var br = $('#aBrand').value.trim().slice(0, 30); if (br) it.brand = br;
  if (count) it.count = true;
  if (type === 'jar' && cap <= 200 && !count) it.small = true;
  if (type === 'jar' && AD.place === 'fridge') it.small = true;
  if (AD.form) it.form = AD.form;
  if (name.length > 15) { var w = name.replace(/\s*\(.*\)/, '').split(' '); it.tag = w.length > 2 ? w.slice(0, 2).join(' ') : w.join(' '); }
  ITEMS.push(it);
  closeAdd();
  if (T.built && (T.on || T.fOn)) { T.addItem(it); if (zoomed) refitZoom(); } else rerenderRoom();
  toast('Added: ' + label(it)); saveStore(); refreshAll(false); shelfCounts();
}
function refitZoom() { if (!zoomed) return; T.zoomRefit(); }
function rerenderRoom() { if (view === 'pantry') renderPantry(true); else if (view === 'fridge') renderFridge(true); }
function removeItem(id) {
  var it = byId(id); if (!it || !it.userAdded) return;
  var i = ITEMS.indexOf(it); if (i >= 0) ITEMS.splice(i, 1);
  closeSheet();
  if (T.built && (T.on || T.fOn)) { T.removeItem(id, it.group); if (zoomed) refitZoom(); } else rerenderRoom();
  toast('Removed ' + it.name); saveStore(); refreshAll(false); shelfCounts();
}
$('#aClose').addEventListener('click', closeAdd);
$('#addWrap').addEventListener('click', function (e) {
  if (e.target === this) { closeAdd(); return; }
  var o = e.target.closest('.opt'); if (o) { addOpt(o.getAttribute('data-k'), o.getAttribute('data-v')); return; }
  var sw = e.target.closest('.sw'); if (sw && AD) { AD.color = sw.getAttribute('data-c'); addSync(false); return; }
  var q = e.target.closest('.qchip');
  if (q && AD) {
    var a = AD.quick[+q.getAttribute('data-q')]; $('#aName').value = a[0]; AD.color = a[1];
    if (a[3]) { AD.c = a[3]; AD.unit = a[3] === 'bottle' ? 'ml' : 'g'; AD.capTouched = false; }
    AD.cap = a[2] || (AD.capTouched ? AD.cap : capFor(AD.c, AD.sid)); if (!AD.lowTouched) AD.low = Math.round(AD.cap * .2);
    if (a[2]) AD.capTouched = true;
    addSync(false); $('#aAmt').value = Math.round(AD.cap * .7); $('#aAmt').focus({ preventScroll: true });
  }
});
$('#aCap').addEventListener('input', function () { if (!AD) return; var v = parseFloat(this.value); if (isNaN(v)) return; AD.cap = v; AD.capTouched = true; if (!AD.lowTouched) { AD.low = Math.round(v * .2); $('#aLow').value = AD.low; } });
$('#aLow').addEventListener('input', function () { if (!AD) return; var v = parseFloat(this.value); if (!isNaN(v)) { AD.low = v; AD.lowTouched = true; } });
$('#aSave').addEventListener('click', saveAdd);
$('#sRemove').addEventListener('click', function () {
  var b = this;
  if (b.getAttribute('data-arm') !== '1') { b.setAttribute('data-arm', '1'); b.textContent = 'Tap again to remove'; clearTimeout(b._t); b._t = setTimeout(function () { b.removeAttribute('data-arm'); b.textContent = 'Remove item'; }, 3000); return; }
  clearTimeout(b._t); b.removeAttribute('data-arm'); b.textContent = 'Remove item';
  if (editing) removeItem(editing.id);
});
$('#sEdit').addEventListener('click', function () { if (editing) { var it = editing; openAdd(null, it); } });

// ----- wiring -----
['#room3d', '#fridgeBox'].forEach(function (sel) {
  $(sel).addEventListener('click', function (e) {
    var b = e.target.closest('.item');
    if (b) openSheet(b.getAttribute('data-item'));
  });
});
$('#zoneMap').addEventListener('click', function (e) {
  var b = e.target.closest('[data-zone]');
  if (b) goZone(b.getAttribute('data-zone'));
});
document.querySelectorAll('[data-wall-chip]').forEach(function (c) {
  c.addEventListener('click', function () { goWall(c.getAttribute('data-wall-chip'), true); });
});
renderZoneMap();

$('#sClose').addEventListener('click', closeSheet);
$('#sheetWrap').addEventListener('click', function (e) { if (e.target === this) closeSheet(); });
$('#sScale').addEventListener('input', updateNet);
$('#sTare').addEventListener('input', updateNet);
$('#sUseNet').addEventListener('click', useNet);
$('#sSave').addEventListener('click', saveSheet);

$('#cookBtn').addEventListener('click', openCook);
$('#cookCancel').addEventListener('click', closeCook);
$('#cookConfirm').addEventListener('click', confirmCook);
$('#cookWrap').addEventListener('click', function (e) { if (e.target === this) closeCook(); });
