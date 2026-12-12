(function () {
  'use strict';
  var WC = window.WC;
  if (!WC) return;
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seeded(s) { var a = s >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ================= units =================
  var ML = { tsp: 5, tbsp: 15, cup: 240 };
  var GPT = { haldi: 2.7, chili: 2.3, corianderp: 1.8, garam: 2.4, jeera: 2.1, salt: 6, blackpepper: 2.5, chole: 2.6, amchur: 2.5, kasuri: 1.0, chaat: 2.8, biryani: 2.4, tandoori: 2.6, sambar: 2.4, hing: 3, fennel: 2, methi: 3.5, mustseed: 3.2, kalonji: 2.3, ggpaste: 5.2, bakingsoda: 4.6, sugar: 4.2 };
  var GPT_TYPE = { spice: 2.4, dry: 4.2, aromatic: 4, liquid: 4.6, dairy: 5, veg: 3, herb: 1, protein: 4.5, fruit: 4 };
  var PIECE = { tomato: 120, onion: 150, potato: 170, garlic: 4, ginger: 30, chili: 6, lemon: 80, egg: 50, carrot: 70, cauli: 450, cardamom: .35, cloves: .12, cinnamon: 3, bay: .35, driedchili: 1.2, staranise: 1.5, default: 80 };
  var BUNCH_G = 80;
  var SHAPES = [['tomato', /tomato/i], ['onion', /onion/i], ['potato', /potato|aloo/i], ['garlic', /garlic/i], ['ginger', /ginger/i], ['driedchili', /dried.*chil/i], ['chili', /chil(l)?i|mirch/i],
    ['lemon', /lemon|lime/i], ['cauli', /cauli|gobi/i], ['spinach', /spinach|palak|methi leaves|greens/i], ['carrot', /carrot/i], ['cardamom', /cardamom|elaichi/i], ['cloves', /clove/i], ['cinnamon', /cinnamon|dalchini/i], ['bay', /bay/i], ['staranise', /star anise/i],
    ['chicken', /chicken|lamb|mutton|beef|meat/i], ['paneer', /paneer|tofu/i], ['egg', /\begg/i], ['peas', /\bpeas?\b/i], ['chana', /chana|chickpea|rajma|bean/i]];
  function shapeOf(ing) {
    if (ing.shape) return ing.shape;
    for (var i = 0; i < SHAPES.length; i++) if (SHAPES[i][1].test(ing.name)) return SHAPES[i][0];
    return '';
  }
  function gptOf(ing) { return GPT[ing.pantryId] || GPT_TYPE[ing.type] || 3; }
  function gramsOf(ing, q) {
    switch (ing.unit) {
      case 'g': return q;
      case 'ml': return q * (ing.dens || (ing.type === 'dairy' ? 1.03 : .92));
      case 'tsp': return q * gptOf(ing);
      case 'tbsp': return q * 3 * gptOf(ing);
      case 'cup': return q * 48 * gptOf(ing);
      case 'count': return q * (PIECE[shapeOf(ing)] || PIECE.default);
      case 'bunch': return q * BUNCH_G;
      case 'pinch': return q * .4;
    }
    return q;
  }
  function volMl(ing, q) {
    if (ML[ing.unit]) return q * ML[ing.unit];
    if (ing.unit === 'ml') return q;
    var dens = { spice: .55, dry: .8, aromatic: .8, liquid: .92, dairy: 1 }[ing.type] || .7;
    return gramsOf(ing, q) / dens;
  }
  function pieceG(ing) { return PIECE[shapeOf(ing)] || PIECE.default; }
  function bunchOf(ing, q) { return ing.unit === 'bunch' ? q : gramsOf(ing, q) / BUNCH_G; }
  function nCount(ing, q) { return ing.unit === 'count' ? q : Math.max(1, Math.round(gramsOf(ing, q) / pieceG(ing))); }
  function rstep(v, s, mn) { return Math.max(mn === undefined ? s : mn, Math.round(v / s) * s); }
  function scaleQty(ing, base, f) {
    var v = base * f;
    switch (ing.unit) {
      case 'tsp': case 'tbsp': case 'cup': return rstep(v, .25);
      case 'bunch': return rstep(v, .25);
      case 'count': return v < 4 ? rstep(v, .5) : rstep(v, 1);
      case 'pinch': return rstep(v, 1);
      default: return v < 50 ? rstep(v, 5) : v < 500 ? rstep(v, 10) : rstep(v, 50);
    }
  }
  function frac(a) {
    var w = Math.floor(a + 1e-9), f = Math.round((a - w) * 4) / 4;
    if (f >= 1) { w++; f = 0; }
    var fs = { 0: '', .25: '1/4', .5: '1/2', .75: '3/4' }[f];
    if (!w && !fs) return '0';
    return !w ? fs : fs ? w + ' ' + fs : String(w);
  }
  function gStr(g) { return g >= 1000 ? (Math.round(g / 100) / 10) + ' kg' : Math.round(g) + ' g'; }
  var COUNT_NOUN = { garlic: 'clove', cardamom: 'pod', cloves: 'clove', cinnamon: 'stick', bay: 'leaf', chili: 'chili', driedchili: 'chili', tomato: 'tomato', onion: 'onion', potato: 'potato', lemon: 'lemon', carrot: 'carrot', egg: 'egg' };
  function qtyStr(ing, q) {
    switch (ing.unit) {
      case 'g': return gStr(q);
      case 'ml': return q >= 1000 ? (q / 1000) + ' L' : Math.round(q) + ' ml';
      case 'tsp': case 'tbsp': return frac(q) + ' ' + ing.unit;
      case 'cup': return frac(q) + (q > 1 ? ' cups' : ' cup');
      case 'bunch': return frac(q) + (q > 1 ? ' bunches' : ' bunch');
      case 'pinch': return q + (q > 1 ? ' pinches' : ' pinch');
      case 'count': var nn = COUNT_NOUN[shapeOf(ing)]; return frac(q) + (nn ? ' ' + (q > 1 ? ({ tomato: 'tomatoes', potato: 'potatoes', leaf: 'leaves', chili: 'chilies' }[nn] || nn + 's') : nn) : '');
    }
    return q + ' ' + ing.unit;
  }
  function subStr(ing, q) {
    var g = gramsOf(ing, q);
    if (ML[ing.unit] && ing.type !== 'liquid') return '(' + (g < 10 ? (Math.round(g * 10) / 10) : Math.round(g)) + ' g)';
    if (ing.unit === 'count' && g >= 20) return '(about ' + gStr(Math.round(g / 10) * 10) + ')';
    if (ing.unit === 'g' && (ing.prep === 'whole') && PIECE[shapeOf(ing)] && PIECE[shapeOf(ing)] >= 60) return '(about ' + Math.max(1, Math.round(g / pieceG(ing))) + ' pieces)';
    if (ML[ing.unit] && ing.type === 'liquid') return '(' + Math.round(volMl(ing, q)) + ' ml)';
    return '';
  }
  var UNIT_OPTS = ['g', 'ml', 'tsp', 'tbsp', 'cup', 'count', 'bunch', 'pinch'];

  // pantry link: quantity in the pantry item's own unit (g / ml / count / bunch / pack)
  function pantryNeed(ing, q) {
    var it = ing.pantryId && WC.byId(ing.pantryId);
    if (!it) return null;
    var g = gramsOf(ing, q), need;
    if (it.type === 'herb') need = ing.unit === 'bunch' ? q : g / BUNCH_G;
    else if (it.count || it.type === 'eggs') need = ing.unit === 'count' ? q : g / 50;
    else if (it.type === 'meat') need = g / (it.per || 1000);
    else need = g;
    return { it: it, need: Math.round(need * 100) / 100 };
  }

  // ================= recipe data =================
  // ing(name, pantryId, type, prep, qty, unit, role, extra)
  function I(name, pid, type, prep, qty, unit, role, x) {
    var o = { name: name, pantryId: pid || '', type: type, prep: prep, qty: qty, unit: unit, role: role || 'side' };
    if (x) for (var k in x) o[k] = x[k];
    return o;
  }
  var RECIPES = [
    { id: 'karahi', name: 'Chicken karahi', servings: 4, time: 45, blurb: 'Tomato and ginger heavy, finished with fresh coriander', board: 'oak', surface: 'slate',
      steps: ['Heat the oil in a karahi or heavy pan and fry the garlic and ginger for a minute.', 'Add the chicken and sear on a high flame until it turns white all over.', 'Add the chopped tomatoes, salt, red chili and coriander powder. Cover and cook until the oil separates.', 'Stir in the yoghurt and green chilies, cook 8 more minutes, then finish with garam masala, black pepper and coriander.'],
      ingredients: [I('Halal chicken, cubed', 'chicken', 'protein', 'cubed', 750, 'g', 'main'), I('Tomatoes', 'tomatoes', 'veg', 'whole', 4, 'count', 'main'), I('Ginger', '', 'aromatic', 'whole', 2, 'count', 'side'), I('Garlic', '', 'aromatic', 'whole', 8, 'count', 'side'),
        I('Green chilies', 'chilies', 'herb', 'whole', 4, 'count', 'side', { shape: 'chili' }), I('Coriander powder', 'corianderp', 'spice', 'ground', 2, 'tsp'), I('Red chili powder', 'chili', 'spice', 'ground', 1.5, 'tsp'), I('Salt', 'salt', 'spice', 'ground', 1.5, 'tsp'),
        I('Garam masala', 'garam', 'spice', 'ground', 1, 'tsp'), I('Black pepper', 'blackpepper', 'spice', 'ground', .5, 'tsp'), I('Sunflower oil', 'sunflower', 'liquid', 'whole', 4, 'tbsp'), I('Yoghurt', 'dahi', 'dairy', 'whole', 120, 'g'), I('Fresh coriander', 'coriander', 'herb', 'chopped', .5, 'bunch')] },
    { id: 'dal', name: 'Dal tadka', servings: 4, time: 40, blurb: 'Toor dal with a sizzling ghee and jeera tempering', board: 'olive', surface: 'linen',
      steps: ['Rinse the toor dal and pressure cook with haldi and salt until soft.', 'Mash lightly and loosen with hot water to a pouring consistency.', 'Heat ghee, crackle the jeera and dried chilies, then add garlic and curry leaves.', 'Cook the onion and tomato until soft, add red chili, pour over the dal, and finish with coriander.'],
      ingredients: [I('Toor dal', 'toor', 'dry', 'whole', 250, 'g', 'main'), I('Onion', 'onions', 'veg', 'diced', 1, 'count', 'main'), I('Tomatoes', 'tomatoes', 'veg', 'whole', 2, 'count', 'main'), I('Garlic', '', 'aromatic', 'whole', 6, 'count'),
        I('Jeera', 'jeera', 'spice', 'whole', 1, 'tsp'), I('Haldi', 'haldi', 'spice', 'ground', .5, 'tsp'), I('Red chili powder', 'chili', 'spice', 'ground', 1, 'tsp'), I('Salt', 'salt', 'spice', 'ground', 1.5, 'tsp'),
        I('Dried red chilies', 'driedchili', 'spice', 'whole', 2, 'count'), I('Ghee', 'ghee', 'liquid', 'whole', 2, 'tbsp'), I('Curry leaves', '', 'herb', 'whole', .25, 'bunch'), I('Fresh coriander', 'coriander', 'herb', 'chopped', .25, 'bunch')] },
    { id: 'chana', name: 'Chana masala', servings: 4, time: 50, blurb: 'Chickpeas in a tangy onion and tomato gravy', board: 'oak', surface: 'linen',
      steps: ['Soak the kabuli chana overnight and boil until tender.', 'Fry jeera, then the onions until deep golden.', 'Add ginger-garlic paste, tomatoes and the dry spices, and cook down to a thick masala.', 'Add the chickpeas with a cup of the cooking water, simmer 15 minutes, finish with amchur, lemon and coriander.'],
      ingredients: [I('Kabuli chana', 'kabuli', 'dry', 'whole', 250, 'g', 'main'), I('Onions', 'onions', 'veg', 'sliced', 2, 'count', 'main'), I('Tomatoes', 'tomatoes', 'veg', 'whole', 3, 'count', 'main'), I('Ginger-garlic paste', 'ggpaste', 'aromatic', 'paste', 2, 'tbsp'),
        I('Green chilies', 'chilies', 'herb', 'whole', 2, 'count', 'side', { shape: 'chili' }), I('Chole masala', 'chole', 'spice', 'ground', 1.5, 'tbsp'), I('Amchur', 'amchur', 'spice', 'ground', 1, 'tsp'), I('Jeera', 'jeera', 'spice', 'whole', 1, 'tsp'),
        I('Coriander powder', 'corianderp', 'spice', 'ground', 1, 'tsp'), I('Haldi', 'haldi', 'spice', 'ground', .5, 'tsp'), I('Red chili powder', 'chili', 'spice', 'ground', 1, 'tsp'), I('Salt', 'salt', 'spice', 'ground', 1.5, 'tsp'),
        I('Sunflower oil', 'sunflower', 'liquid', 'whole', 3, 'tbsp'), I('Lemon', 'lemons', 'fruit', 'whole', 1, 'count', 'side', { shape: 'lemon' }), I('Fresh coriander', 'coriander', 'herb', 'chopped', .25, 'bunch')] },
    { id: 'aloogobi', name: 'Aloo gobi', servings: 4, time: 35, blurb: 'Dry potato and cauliflower with jeera and garam masala', board: 'olive', surface: 'slate',
      steps: ['Cut the potatoes into chunks and break the cauliflower into florets.', 'Crackle jeera in hot oil, add onion and ginger and fry until soft.', 'Add tomato, haldi and coriander powder, then the potato and cauliflower.', 'Cover and cook on low until tender, finish with garam masala and coriander.'],
      ingredients: [I('Potatoes', 'potatoes', 'veg', 'cubed', 3, 'count', 'main'), I('Cauliflower', '', 'veg', 'whole', 1, 'count', 'main'), I('Onion', 'onions', 'veg', 'diced', 1, 'count', 'side'), I('Tomatoes', 'tomatoes', 'veg', 'whole', 2, 'count', 'side'),
        I('Ginger', '', 'aromatic', 'whole', 1, 'count'), I('Haldi', 'haldi', 'spice', 'ground', .75, 'tsp'), I('Jeera', 'jeera', 'spice', 'whole', 1, 'tsp'), I('Coriander powder', 'corianderp', 'spice', 'ground', 1.5, 'tsp'),
        I('Garam masala', 'garam', 'spice', 'ground', 1, 'tsp'), I('Salt', 'salt', 'spice', 'ground', 1, 'tsp'), I('Sunflower oil', 'sunflower', 'liquid', 'whole', 3, 'tbsp'), I('Fresh coriander', 'coriander', 'herb', 'chopped', .25, 'bunch')] },
    { id: 'palak', name: 'Palak paneer', servings: 4, time: 40, blurb: 'Spinach puree with paneer cubes and a swirl of cream', board: 'olive', surface: 'linen',
      steps: ['Blanch the spinach for two minutes, drain and blend with green chilies to a smooth puree.', 'Fry the paneer cubes in ghee until lightly golden and set aside.', 'Fry jeera, onion, garlic and ginger, then the tomatoes and spices.', 'Stir in the spinach puree, add the paneer and cream, and finish with kasuri methi.'],
      ingredients: [I('Spinach', '', 'veg', 'whole', 500, 'g', 'main', { shape: 'spinach' }), I('Paneer, cubed', 'paneer', 'dairy', 'cubed', 250, 'g', 'main'), I('Onion', 'onions', 'veg', 'diced', 1, 'count'), I('Tomatoes', 'tomatoes', 'veg', 'whole', 2, 'count'),
        I('Garlic', '', 'aromatic', 'whole', 5, 'count'), I('Ginger', '', 'aromatic', 'whole', 1, 'count'), I('Green chilies', 'chilies', 'herb', 'whole', 2, 'count', 'side', { shape: 'chili' }),
        I('Cream', '', 'dairy', 'whole', 60, 'ml'), I('Kasuri methi', 'kasuri', 'spice', 'ground', 1, 'tsp', 'side', { form: 'flake' }), I('Garam masala', 'garam', 'spice', 'ground', 1, 'tsp'), I('Jeera', 'jeera', 'spice', 'whole', 1, 'tsp'),
        I('Red chili powder', 'chili', 'spice', 'ground', .5, 'tsp'), I('Salt', 'salt', 'spice', 'ground', 1.5, 'tsp'), I('Ghee', 'ghee', 'liquid', 'whole', 2, 'tbsp')] },
    { id: 'pulao', name: 'Vegetable pulao', servings: 4, time: 35, blurb: 'Fragrant basmati with whole spices, peas and carrot', board: 'oak', surface: 'slate',
      steps: ['Rinse the basmati until the water runs clear and soak for 20 minutes.', 'Heat ghee and fry the whole spices, then the sliced onion until golden.', 'Add the vegetables, green chilies and salt, then the drained rice and water.', 'Cover and cook on low for 15 minutes, rest 5 minutes, and fold in the mint.'],
      ingredients: [I('Basmati rice', 'basmati', 'dry', 'whole', 300, 'g', 'main'), I('Onion', 'onions', 'veg', 'sliced', 1, 'count', 'main'), I('Frozen peas', 'peas', 'veg', 'whole', 100, 'g', 'main'), I('Carrots', '', 'veg', 'diced', 2, 'count', 'main'), I('Potato', 'potatoes', 'veg', 'cubed', 1, 'count', 'side'),
        I('Green cardamom', 'cardamom', 'spice', 'whole', 4, 'count', 'side', { form: 'pods' }), I('Cloves', 'cloves', 'spice', 'whole', 4, 'count', 'side', { form: 'cloves' }), I('Cinnamon stick', 'cinnamon', 'spice', 'whole', 1, 'count', 'side', { form: 'sticks' }),
        I('Bay leaf', 'bayleaf', 'spice', 'whole', 2, 'count', 'side', { form: 'leaf' }), I('Salt', 'salt', 'spice', 'ground', 1.5, 'tsp'), I('Ghee', 'ghee', 'liquid', 'whole', 2, 'tbsp'), I('Green chilies', 'chilies', 'herb', 'whole', 2, 'count', 'side', { shape: 'chili' }), I('Fresh mint', 'mint', 'herb', 'chopped', .25, 'bunch')] }
  ];
  var RMAP = {}; RECIPES.forEach(function (r) { RMAP[r.id] = r; r.ingredients.forEach(function (g, i) { g.key = r.id + i; }); });

  // ================= persistence =================
  var LS_COOK = 'wc-cook-v1', LS_SHOP = 'wc-shop-v1';
  var CS = { view: 'list', rid: null, servings: 2, ov: {}, added: {}, removed: {}, fav: {}, sel: null, board: null, surf: null, query: '', pending: null };
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  (function () { var d = lsGet(LS_COOK, {}); if (d && typeof d === 'object') { CS.fav = d.fav || {}; CS.ov = d.ov || {}; CS.added = d.added || {}; CS.removed = d.removed || {}; } })();
  function saveCook() { lsSet(LS_COOK, { fav: CS.fav, ov: CS.ov, added: CS.added, removed: CS.removed }); }
  function shopList() { var l = lsGet(LS_SHOP, []); return Array.isArray(l) ? l : []; }
  function updShopBadge() {
    var t = $('.tab[data-tab="shop"]'); if (!t) return;
    var b = t.querySelector('.bdg'), n = shopList().length;
    if (!n) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('span'); b.className = 'bdg'; t.appendChild(b); }
    b.textContent = n; t.setAttribute('aria-label', 'Shop, ' + n + ' on the list');
  }

  // ================= current recipe working copy =================
  function curIngs() {
    var r = RMAP[CS.rid]; if (!r) return [];
    var rem = CS.removed[r.id] || [], list = r.ingredients.filter(function (g) { return rem.indexOf(g.key) < 0; });
    (CS.added[r.id] || []).forEach(function (g) { list.push(g); });
    return list;
  }
  function factor() { var r = RMAP[CS.rid]; return CS.servings / r.servings; }
  // entries: {key, ing, q} with q = quantity at the current servings (an edit stores a base quantity, so it still scales)
  function entries() {
    var r = RMAP[CS.rid], f = factor(), ov = CS.ov[r.id] || {};
    return curIngs().map(function (g) {
      var base = ov[g.key] !== undefined ? ov[g.key].q : g.qty, ing = ov[g.key] && ov[g.key].unit ? Object.assign({}, g, { unit: ov[g.key].unit }) : g;
      return { key: g.key, ing: ing, q: scaleQty(ing, base, f), zone: zoneOf(ing), added: !!g.added, role: g.role };
    });
  }
  function status(e) {
    var pn = pantryNeed(e.ing, e.q);
    if (!pn) return { s: 'nt' };
    var lack = pn.need - pn.it.amount;
    return lack > 1e-6 ? { s: 'sh', lack: lack, it: pn.it, need: pn.need } : { s: 'ok', it: pn.it, need: pn.need };
  }
  function shortText(st) {
    if (st.it.type === 'herb' || st.it.type === 'meat') return 'short by ' + WC.short(st.it, st.lack);
    if (st.it.count || st.it.type === 'eggs') return 'short by ' + Math.ceil(st.lack - 1e-6);
    return 'short by ' + Math.round(st.lack) + (st.it.type === 'bottle' ? ' ml' : ' g');
  }

  // ================= general layout engine =================
  function zoneOf(ing) {
    var t = ing.type, sh = shapeOf(ing);
    if (t === 'spice') return 'spice';
    if (t === 'herb' || sh === 'chili') return 'herb';
    if (t === 'aromatic') return ing.prep === 'paste' ? 'liquid' : 'aroma';
    if (t === 'dry') return 'dry';
    if (t === 'liquid' || t === 'dairy' && ing.prep === 'whole' || sh === 'lemon') return 'liquid';
    return 'board';
  }
  var NAT = { tomato: 6.4, onion: 6.8, potato: 7, garlic: 5.2, ginger: 7.5, chili: 1, lemon: 6.4, egg: 4.6, carrot: 8, cauli: 13, peas: 0, default: 6.2 };
  function ringLayout(n, nat) {
    var P = [], i, R = 0;
    if (n === 1) P = [[0, 0]]; else if (n === 2) P = [[-.5, 0], [.5, 0]]; else if (n === 3) P = [[-.5, -.29], [.5, -.29], [0, .58]]; else if (n === 4) P = [[-.52, -.52], [.52, -.52], [-.52, .52], [.52, .52]];
    else for (i = 0; i < n; i++) { var a = i * 2.39996, rr = .6 * Math.sqrt(i + .5); P.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    P = P.map(function (p) { R = Math.max(R, Math.hypot(p[0], p[1])); return [p[0] * nat, p[1] * nat]; });
    return { pts: P, d: (R + .5) * 2 * nat };
  }
  function describe(e) {
    var ing = e.ing, q = e.q, sh = shapeOf(ing), g = gramsOf(ing, q), ml = volMl(ing, q), z = e.zone, d = { shape: sh, grams: g, ml: ml, zone: z, key: e.key, prep: ing.prep, type: ing.type };
    switch (z) {
      case 'spice': d.kind = 'spice'; d.d = clamp(4.8 + 2 * Math.cbrt(Math.max(ml, 1) / 5), 5.6, 8.8); break;
      case 'herb':
        if (sh === 'chili') { d.kind = 'chili'; d.n = clamp(nCount(ing, q), 1, 12); d.more = nCount(ing, q) > 12 ? nCount(ing, q) : 0; d.d = clamp(5.5 + 1.5 * Math.sqrt(d.n), 7, 13); }
        else { d.kind = 'herb'; d.f = clamp(bunchOf(ing, q), .1, 3); d.d = clamp(10.5 + 8 * Math.sqrt(d.f), 11, 19); }
        break;
      case 'aroma': d.kind = 'aroma'; d.n = clamp(nCount(ing, q), 1, sh === 'garlic' ? 10 : 6); d.d = sh === 'garlic' ? clamp(5.4 + .9 * Math.sqrt(d.n), 5.4, 9.5) : clamp(5.6 + 1.4 * Math.sqrt(d.n), 6, 11); break;
      case 'dry': d.kind = 'dry'; d.d = clamp(6.8 + .95 * Math.sqrt(g / 50), 7.5, 12.8); break;
      case 'liquid':
        if (sh === 'lemon') { d.kind = 'lemon'; d.n = clamp(Math.ceil(nCount(ing, q)), 1, 6); d.d = clamp(5.6 + 1.6 * Math.sqrt(d.n), 6, 10); }
        else if (ing.type === 'dairy' || ing.prep === 'paste' || /ghee|butter|paneer/i.test(ing.name)) { d.kind = 'creamy'; d.d = clamp(6.2 + 1.1 * Math.sqrt(ml / 30), 6.8, 11); }
        else if (/milk|water|juice/i.test(ing.name)) { d.kind = 'glass'; d.d = 6.6; }
        else { d.kind = 'jug'; d.d = clamp(7 + .8 * Math.cbrt(ml / 15), 7.4, 10); }
        break;
      default:
        var n = (ing.prep === 'whole' && PIECE[sh] !== undefined && sh !== 'spinach' && sh !== 'peas' && sh !== 'chicken' && sh !== 'paneer') ? nCount(ing, q) : 0;
        if (sh === 'spinach') { d.kind = 'leafy'; d.d = clamp(7 + 1.0 * Math.sqrt(g / 50), 8.5, 14); }
        else if (n) {
          d.kind = 'whole'; d.n = Math.min(12, Math.max(1, Math.round(n))); d.more = n > 12 ? Math.round(n) : 0;
          var nat = (NAT[sh] || NAT.default) * Math.max(.72, 1 - .045 * (d.n - 1)); d.nat = nat; d.d = ringLayout(d.n, nat).d * 1.02;
        }
        else { d.kind = 'pile'; d.d = clamp(4.6 + .62 * Math.sqrt(g / 10), 6, 14); }
    }
    return d;
  }
  // pack circles into a rect as centred shelf rows, shrinking to fit
  function pack(rect, items, gap, vAlign, gapY) {
    gapY = gapY === undefined ? gap : gapY;
    var s = 1, rows = [], iter, maxd = 0;
    items.forEach(function (it) { maxd = Math.max(maxd, it.d); });
    if (!items.length) return [];
    s = Math.min(1, rect.w / maxd, rect.h / maxd);
    for (iter = 0; iter < 14; iter++) {
      rows = []; var cur = null;
      items.forEach(function (it) {
        var d = it.d * s;
        if (!cur || cur.w + gap + d > rect.w + 1e-6) { cur = { w: 0, h: 0, n: 0, its: [] }; rows.push(cur); }
        cur.w += (cur.n ? gap : 0) + d; cur.n++; cur.h = Math.max(cur.h, d); cur.its.push(it);
      });
      var tot = rows.reduce(function (a, r) { return a + r.h; }, 0) + gapY * (rows.length - 1);
      if (tot <= rect.h + 1e-6) break;
      s *= Math.max(.7, rect.h / tot * .98);
    }
    var tot2 = rows.reduce(function (a, r) { return a + r.h; }, 0) + gapY * (rows.length - 1);
    var z0 = vAlign === 'top' ? rect.z - rect.h / 2 : vAlign === 'bottom' ? rect.z + rect.h / 2 - tot2 : rect.z - tot2 / 2, out = [];
    rows.forEach(function (r) {
      var x0 = rect.x - r.w / 2;
      r.its.forEach(function (it) { var d = it.d * s; out.push({ it: it, x: x0 + d / 2, z: z0 + r.h / 2, d: d, s: s }); x0 += d + gap; });
      z0 += r.h + gapY;
    });
    return out;
  }
  function cmpSize(a, b) { return (a.role === 'main' ? 0 : 1) - (b.role === 'main' ? 0 : 1) || b.d - a.d; }
  // W, H = visible surface size in cm. Returns zone rectangles, the board outline and a slot (x, z, d, rot) per ingredient
  function buildLayout(list, W, H, style, rid) {
    var Z = { spice: [], herb: [], aroma: [], dry: [], liquid: [], board: [] }, m = 2;
    list.forEach(function (e) { var d = describe(e); d.role = e.role; d.entry = e; Z[e.zone].push(d); });
    ['spice', 'herb', 'aroma', 'dry', 'liquid', 'board'].forEach(function (k) { Z[k].sort(cmpSize); });
    var hasTop = Z.spice.length + Z.herb.length > 0, hasBot = Z.dry.length + Z.liquid.length > 0;
    var wS = Z.herb.length ? (W - 2 * m) * .56 : W - 2 * m, wH = Z.spice.length ? (W - 2 * m) * .44 : W - 2 * m;
    function rowsFor(arr, w, gap) { return packRows(arr, w, gap); }
    function packRows(arr, w, gap) { var rows = 0, cw = 0; arr.forEach(function (d) { if (!rows || cw + gap + d.d > w) { rows++; cw = d.d; } else cw += gap + d.d; }); return rows; }
    function hFor(arr, w) { if (!arr.length) return 0; var r = rowsFor(arr, w, 1.8), mh = 0; arr.forEach(function (d) { mh = Math.max(mh, d.d); }); return r * (mh + 4.0); }
    var topH = hasTop ? clamp(Math.max(hFor(Z.spice, wS), hFor(Z.herb, wH)) + 3.4, 13, H * .36) : 0;
    var botH = hasBot ? 1.6 + clamp(Math.max(hFor(Z.dry, (W - 2 * m) * (Z.liquid.length ? .5 : 1)), hFor(Z.liquid, (W - 2 * m) * (Z.dry.length ? .5 : 1))) + 3.4, 13, H * .32) : 0;
    var y0 = -H / 2 + m + topH, y1 = H / 2 - m - botH, aH = y1 - y0, cz = (y0 + y1) / 2;
    // board
    var paddle = style === 'oak', bw = Math.min(W - 11, 44), bh = clamp(aH - 1.5, 16, Math.min(38, bw * .72));
    var handle = paddle ? bw * .26 : 0, bodyW = bw - handle;
    var board = { style: style, cx: 0, cz: cz, w: bw, h: bh, handle: handle, hdir: 1, bodyW: bodyW };
    var bx0 = -bw / 2, pad = 3;                                  // paddle handle points right, body spans bx0 .. bx0 + bodyW
    var aromaW = Z.aroma.length ? clamp(Z.aroma.reduce(function (a, d) { return Math.max(a, d.d); }, 0) + 1.2, 7, 12) : 0;
    var aromaRect = { x: bx0 + pad + aromaW / 2 - 0.4, z: cz, w: aromaW, h: bh - 2 * pad };
    var mainRect = { x: bx0 + pad + aromaW + (bodyW - 2 * pad - aromaW) / 2, z: cz, w: bodyW - 2 * pad - aromaW, h: bh - 2 * pad };
    if (style === 'olive') { mainRect.x += 0; mainRect.w -= 1; mainRect.h -= 1; }
    var zr = {
      spice: { x: -W / 2 + m + (W - 2 * m) * (Z.herb.length ? .44 : 0) + wS / 2, z: -H / 2 + m + topH / 2, w: wS, h: topH - 1.4 },
      herb: { x: -W / 2 + m + wH / 2, z: -H / 2 + m + topH / 2, w: wH, h: topH - 1.4 },
      dry: { x: -W / 2 + m + ((W - 2 * m) * (Z.liquid.length ? .5 : 1)) / 2, z: H / 2 - m - botH / 2, w: (W - 2 * m) * (Z.liquid.length ? .5 : 1), h: botH - 1.4 },
      liquid: { x: W / 2 - m - ((W - 2 * m) * (Z.dry.length ? .5 : 1)) / 2, z: H / 2 - m - botH / 2, w: (W - 2 * m) * (Z.dry.length ? .5 : 1), h: botH - 1.4 },
      aroma: aromaRect, board: mainRect
    };
    var liqW = Z.liquid.reduce(function (a, d) { return a + d.d + 1.8; }, 0), leftFree = false;
    if (!Z.dry.length && Z.liquid.length && liqW <= (W - 2 * m) * .5) { zr.liquid = { x: W / 2 - m - (W - 2 * m) * .25, z: zr.liquid.z, w: (W - 2 * m) * .5, h: zr.liquid.h }; leftFree = true; }
    var items = [];
    Object.keys(Z).forEach(function (k) {
      var gap = k === 'spice' ? 1.8 : k === 'board' ? 1.2 : 1.6, gy = k === 'spice' || k === 'dry' || k === 'liquid' ? 4.0 : k === 'herb' ? 2.4 : gap, rect = zr[k];
      var rect2 = (k === 'spice' || k === 'dry' || k === 'liquid' || k === 'herb') ? { x: rect.x, w: rect.w, h: rect.h - gy * .8, z: rect.z - gy * .4 } : rect;
      var sl = pack(rect2, Z[k], gap, 'center', gy);
      sl.forEach(function (s) {
        var r = seeded(hash(s.it.key + (rid || '')));
        var jx = (r() - .5) * Math.min(.9, s.d * .09), jz = (r() - .5) * Math.min(.9, s.d * .09);
        items.push({ key: s.it.key, zone: k, x: s.x + jx, z: s.z + jz, d: s.d, scale: s.s, rot: r() * Math.PI * 2, seed: hash(s.it.key + 'v' + (rid || '')), desc: s.it });
      });
    });
    return { W: W, H: H, board: board, zones: zr, items: items, topH: topH, botH: botH, leftFree: leftFree };
  }

  // ================= expose for the 3D part =================
  window.CookEngine = { ringLayout: ringLayout, buildLayout: buildLayout, describe: describe, shapeOf: shapeOf, gramsOf: gramsOf, hash: hash, seeded: seeded, qtyStr: qtyStr, subStr: subStr, clamp: clamp, volMl: volMl };
  var UI = window.CookUI = { pending: null, S: CS, RECIPES: RECIPES, entries: entries, status: status };
  UI.dump = function (rid, servings, W, H, style) {
    CS.rid = rid; CS.servings = servings || RMAP[rid].servings;
    var l = buildLayout(entries(), W || 60, H || 68, style || RMAP[rid].board, rid);
    return JSON.stringify({ board: l.board, topH: l.topH, botH: l.botH, items: l.items.map(function (i) { return { k: i.key, z: i.zone, x: +i.x.toFixed(1), y: +i.z.toFixed(1), d: +i.d.toFixed(1), kind: i.desc.kind }; }) });
  };
  CookEngine.shortText = shortText; CookEngine.pantryNeed = pantryNeed; CookEngine.entries = entries; CookEngine.status = status; CookEngine.RMAP = RMAP; CookEngine.CS = CS;
  CookEngine.UNIT_OPTS = UNIT_OPTS; CookEngine.saveCook = saveCook; CookEngine.shopList = shopList; CookEngine.updShopBadge = updShopBadge; CookEngine.lsSet = lsSet; CookEngine.LS_SHOP = LS_SHOP;
  CookEngine.scaleQty = scaleQty; CookEngine.zoneOf = zoneOf; CookEngine.curIngs = curIngs; CookEngine.factor = factor; CookEngine.esc = esc; CookEngine.PIECE = PIECE; CookEngine.gptOf = gptOf;
})();
