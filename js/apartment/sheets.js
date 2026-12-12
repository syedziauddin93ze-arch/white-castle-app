'use strict';
// Apartment zone bottom sheet: built lazily, renders content/*.json with textContent only.
// Uses the global APT from zones.js. Public API: APT.sheet.open(zone), close(), isOpen().
window.APT = window.APT || {};

(function () {
  var cache = {};          // parsed JSON by file name
  var sheetEl = null;
  var nameEl = null;
  var blurbEl = null;
  var bodyEl = null;
  var seq = 0;             // bumps on every open/close so stale fetches are ignored

  var CSS = [
    '.apt-sheet{position:fixed;left:0;right:0;bottom:0;max-height:70vh;overflow-y:auto;z-index:60;',
    'background:#fffaf0;color:#3a2614;border-radius:18px 18px 0 0;box-shadow:0 -8px 24px rgba(58,38,20,.18);',
    'padding:16px 16px calc(16px + env(safe-area-inset-bottom));box-sizing:border-box;}',
    '.apt-sheet[hidden]{display:none;}',
    '.apt-sheet-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;',
    'border-bottom:1px solid #b88a2e;padding-bottom:10px;margin-bottom:12px;}',
    '.apt-sheet-name{margin:0;font-size:1.25rem;color:#3a2614;}',
    '.apt-sheet-blurb{margin:4px 0 0;font-size:.95rem;color:#6b4f2a;}',
    '.apt-sheet-close{flex:none;background:transparent;border:1px solid #b88a2e;color:#b88a2e;',
    'border-radius:999px;padding:6px 14px;font:inherit;cursor:pointer;}',
    '.apt-sheet-close:focus-visible{outline:2px solid #b88a2e;outline-offset:2px;}',
    '.apt-card{background:#ffffff;border:1px solid #e8d7b0;border-radius:14px;padding:12px 14px;margin:0 0 12px;}',
    '.apt-card-title{margin:0 0 4px;font-size:1rem;color:#3a2614;}',
    '.apt-card-when{margin:0 0 6px;font-size:.85rem;color:#6b4f2a;font-style:italic;}',
    '.apt-arabic{font-size:1.5rem;line-height:2;margin:4px 0;text-align:right;color:#3a2614;}',
    '.apt-translit{margin:4px 0;font-style:italic;color:#6b4f2a;}',
    '.apt-english{margin:4px 0;}',
    '.apt-source{margin:6px 0 0;font-size:.8rem;color:#8a6d3b;}',
    '.apt-tag{display:inline-block;margin-top:8px;font-size:.75rem;padding:2px 10px;border-radius:999px;',
    'background:#f6ead0;color:#8a5f14;border:1px solid #b88a2e;}',
    '.apt-note{margin:8px 0;color:#6b4f2a;}',
    '.apt-error{margin:8px 0;color:#9a3b1e;}',
    '.apt-section{font-size:1rem;margin:16px 0 8px;color:#b88a2e;}',
    '.apt-steps{padding-left:20px;margin:8px 0;}',
    '.apt-steps li{margin:4px 0;}',
    '.apt-count{font-size:1.1rem;margin:8px 0;}'
  ].join('\n');

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function injectCss() {
    if (document.getElementById('aptSheetCss')) return;
    var style = el('style');
    style.id = 'aptSheetCss';
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function build() {
    if (sheetEl) return;
    injectCss();

    sheetEl = el('div', 'apt-sheet');
    sheetEl.id = 'aptSheet';
    sheetEl.hidden = true;
    sheetEl.setAttribute('role', 'dialog');
    sheetEl.setAttribute('aria-modal', 'false');
    sheetEl.setAttribute('aria-labelledby', 'aptSheetName');

    var head = el('div', 'apt-sheet-head');
    var titles = el('div', 'apt-sheet-titles');
    nameEl = el('h2', 'apt-sheet-name');
    nameEl.id = 'aptSheetName';
    blurbEl = el('p', 'apt-sheet-blurb');
    titles.appendChild(nameEl);
    titles.appendChild(blurbEl);

    var closeBtn = el('button', 'apt-sheet-close', 'Close');
    closeBtn.type = 'button';
    closeBtn.setAttribute('aria-label', 'Close zone sheet');
    closeBtn.addEventListener('click', close);

    head.appendChild(titles);
    head.appendChild(closeBtn);

    bodyEl = el('div', 'apt-sheet-body');
    bodyEl.setAttribute('aria-live', 'polite');

    sheetEl.appendChild(head);
    sheetEl.appendChild(bodyEl);
    document.body.appendChild(sheetEl);
  }

  function setBody(nodes) {
    bodyEl.textContent = '';
    for (var i = 0; i < nodes.length; i++) bodyEl.appendChild(nodes[i]);
  }

  function fetchJson(file) {
    if (cache[file]) return Promise.resolve(cache[file]);
    return fetch('content/' + file).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + file);
      return res.json();
    }).then(function (data) {
      cache[file] = data;
      return data;
    });
  }

  function duaCard(item) {
    var card = el('article', 'apt-card');
    card.appendChild(el('h3', 'apt-card-title', item.title || item.id || ''));
    if (item.when) card.appendChild(el('p', 'apt-card-when', item.when));
    if (item.arabic) {
      var ar = el('p', 'apt-arabic', item.arabic);
      ar.setAttribute('dir', 'rtl');
      ar.setAttribute('lang', 'ar');
      card.appendChild(ar);
    }
    if (item.transliteration) card.appendChild(el('p', 'apt-translit', item.transliteration));
    if (item.english) card.appendChild(el('p', 'apt-english', item.english));
    if (item.source && item.source.ref) card.appendChild(el('p', 'apt-source', item.source.ref));
    if (item.needs_review) card.appendChild(el('span', 'apt-tag', 'Draft, needs review'));
    return card;
  }

  function duaNodes(list, zoneKey, objs) {
    var want = objs && objs.length ? objs.map(function (o) { return String(o).toLowerCase(); }) : null;
    var items = Array.isArray(list) ? list.filter(function (it) {
      return it && it.zone === zoneKey && (!want || want.indexOf(String(it.object || '').toLowerCase()) >= 0);
    }) : [];
    if (!items.length) return [el('p', 'apt-note', 'No items for this zone yet.')];
    return items.map(duaCard);
  }

  function stepNodes(guide) {
    var steps = guide && Array.isArray(guide.steps) ? guide.steps : [];
    if (!steps.length) return [el('p', 'apt-note', 'No steps listed.')];
    var ol = el('ol', 'apt-steps');
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i];
      var label = typeof s === 'string' ? s : (s && (s.title || s.name)) || '';
      ol.appendChild(el('li', null, label));
    }
    return [ol];
  }

  function open(zone) {
    if (!zone) return;
    build();
    var my = ++seq;

    nameEl.textContent = zone.name || '';
    blurbEl.textContent = zone.blurb || '';
    if (zone.color) sheetEl.style.borderTop = '3px solid ' + zone.color;
    sheetEl.hidden = false;

    var mod = window.APT.modules && window.APT.modules[zone.id];
    if (mod) { // a zone module (gym) renders its own body
      setBody([]);
      try { mod(bodyEl, zone); } catch (e) { setBody([el('p', 'apt-error', 'Could not load this section.')]); }
      return;
    }
    if (!zone.file) {
      setBody([]);
      return;
    }

    setBody([el('p', 'apt-note', 'Loading…')]);

    var load = null;
    if (zone.file === 'duas.json') {
      load = fetchJson('duas.json').then(function (list) {
        return duaNodes(list, zone.filter, zone.objs);
      });
    } else if (zone.file === 'prayer-guide.json') {
      load = Promise.all([fetchJson('prayer-guide.json'), fetchJson('duas.json')]).then(function (r) {
        return stepNodes(r[0])
          .concat([el('h3', 'apt-section', 'Duas for the prayer mat')])
          .concat(duaNodes(r[1], 'Prayer mat'));
      });
    } else if (zone.file === 'gym.json') {
      load = fetchJson('gym.json').then(function (gym) {
        var count = gym && Array.isArray(gym.exercises) ? gym.exercises.length : 0;
        return [
          el('p', 'apt-count', count + ' exercises'),
          el('p', 'apt-note', 'Exercise library loads here in the next phase.')
        ];
      });
    } else {
      setBody([]);
      return;
    }

    load.then(function (nodes) {
      if (my !== seq) return;
      var top = window.APT.tops && window.APT.tops[zone.id]; // a zone card shown above the list (prayer times)
      if (top) { try { nodes = [top(zone)].concat(nodes); } catch (e) { } }
      setBody(nodes);
    }).catch(function () {
      if (my !== seq) return;
      setBody([el('p', 'apt-error', 'Could not load this section. Please try again.')]);
    });
  }

  function close() {
    seq++;
    if (sheetEl) { sheetEl.hidden = true; bodyEl.textContent = ''; } // empties the body so a TV iframe stops playing
  }

  function isOpen() {
    return !!sheetEl && !sheetEl.hidden;
  }

  window.APT.sheet = { open: open, close: close, isOpen: isOpen };
})();
