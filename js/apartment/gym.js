'use strict';
// Apartment gym room: exercise library (content/gym.json) and a local workout log.
(function () {
  window.APT = window.APT || {};
  APT.modules = APT.modules || {};

  var LOG_KEY = 'wc-apt-gym';
  var PAGE = 30;
  var cache = null; // shared Promise for content/gym.json, fetched once
  var CSS = [
    '.apt-gym{background:#fffaf0;color:#3a2614;border-radius:14px;padding:12px;font:15px/1.4 system-ui,sans-serif;box-sizing:border-box;max-width:100%;overflow:auto}',
    '.apt-gym h2{font-size:20px;margin:8px 0;color:#3a2614}',
    '.apt-gym h3{font-size:16px;margin:12px 0 6px;color:#b88a2e}',
    '.apt-gym button,.apt-gym input,.apt-gym select{min-height:40px;min-width:40px;border-radius:10px;border:1px solid #b88a2e;background:#fff;color:#3a2614;padding:6px 12px;font:inherit;box-sizing:border-box}',
    '.apt-gym button{cursor:pointer}',
    '.apt-gym button.on{background:#b88a2e;color:#fffaf0}',
    '.apt-gym .apt-gtabs{display:flex;gap:8px;margin-bottom:10px}',
    '.apt-gym .apt-gtabs button{flex:1}',
    '.apt-gym .chips{display:flex;flex-wrap:wrap;gap:6px}',
    '.apt-gym .chip-group{margin:8px 0}',
    '.apt-gym .label{font-size:13px;color:#b88a2e;font-weight:600;margin-bottom:4px}',
    '.apt-gym input[type=search]{width:100%;margin:4px 0}',
    '.apt-gym input[type=number]{width:auto;max-width:110px}',
    '.apt-gym .row{display:flex;flex-direction:column;align-items:flex-start;width:100%;text-align:left;margin:6px 0;gap:2px}',
    '.apt-gym .row-name{font-weight:600}',
    '.apt-gym .row-meta,.apt-gym .muted{font-size:13px;opacity:.8}',
    '.apt-gym .note{opacity:1;border-left:4px solid #b88a2e;padding:6px 10px;background:#fff3dc;border-radius:8px;margin:10px 0}',
    '.apt-gym ol{padding-left:22px}',
    '.apt-gym ol li{margin:4px 0}',
    '.apt-gym .log-form{background:#fff;border:1px solid #e6d3a6;border-radius:12px;padding:10px;margin-top:12px}',
    '.apt-gym .log-form label{display:flex;flex-direction:column;font-size:13px;gap:4px;margin:6px 0}',
    '.apt-gym .log-form .fields{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}',
    '.apt-gym .log-form .fields label{flex:1;min-width:90px}',
    '.apt-gym .status{font-size:13px;color:#8a5a2b;min-height:18px;margin:6px 0}',
    '.apt-gym .day{background:#fff;border:1px solid #e6d3a6;border-radius:12px;padding:8px 10px;margin:8px 0}',
    '.apt-gym .sets{list-style:none;padding:0;margin:0}',
    '.apt-gym .sets li{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0;border-top:1px solid #f1e6c8}'
  ].join('\n');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = String(text);
    return n;
  }

  function ensureCss() {
    if (document.getElementById('aptGymCss')) return;
    var st = document.createElement('style');
    st.id = 'aptGymCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function uniqueFrom(list, pick) {
    var seen = {}, out = [];
    list.forEach(function (ex) {
      pick(ex).forEach(function (v) {
        if (v && !seen[v]) { seen[v] = true; out.push(v); }
      });
    });
    return out.sort();
  }

  function filterValues(json, list, key, pick) {
    var f = (json.ui_filters || []).filter(function (x) { return x && x.key === key; })[0];
    if (f && Array.isArray(f.values)) return f.values.slice();
    return uniqueFrom(list, pick);
  }

  function index(json) {
    var list = Array.isArray(json.exercises) ? json.exercises : [];
    list.forEach(function (ex) {
      var parts = [
        ex.name,
        (ex.primary_muscles || []).join(' '),
        (ex.secondary_muscles || []).join(' '),
        ex.equipment
      ];
      ex._q = parts.filter(Boolean).join(' ').toLowerCase();
    });
    return {
      exercises: list,
      muscles: filterValues(json, list, 'muscle', function (ex) {
        return (ex.primary_muscles || []).concat(ex.secondary_muscles || []);
      }),
      equipment: filterValues(json, list, 'equipment', function (ex) { return [ex.equipment]; }),
      levels: filterValues(json, list, 'level', function (ex) { return [ex.level]; })
    };
  }

  function loadData() {
    if (!cache) {
      cache = fetch('content/gym.json')
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          return res.json();
        })
        .then(function (json) {
          return new Promise(function (resolve) {
            setTimeout(function () { resolve(index(json)); }, 0);
          });
        })
        .catch(function (err) {
          cache = null;
          throw err;
        });
    }
    return cache;
  }

  // Instructions may be an array, a JSON-like list, or a python-style string list.
  function parseSteps(v) {
    if (Array.isArray(v)) return v.map(String);
    if (typeof v !== 'string') return [];
    var s = v.trim();
    try {
      var parsed = JSON.parse(s.replace(/'/g, '"'));
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch (e) { /* fall through to manual split */ }
    s = s.replace(/^\[\s*'?/, '').replace(/'?\s*\]$/, '');
    return s.split("', '").map(function (x) { return x.trim(); }).filter(Boolean);
  }

  function readLog() {
    try {
      var raw = window.localStorage.getItem(LOG_KEY);
      var v = raw ? JSON.parse(raw) : [];
      return Array.isArray(v) ? v : [];
    } catch (e) {
      return null;
    }
  }

  function writeLog(days) {
    try {
      window.localStorage.setItem(LOG_KEY, JSON.stringify(days));
      return true;
    } catch (e) {
      return false;
    }
  }

  function todayStr() {
    var d = new Date();
    var m = String(d.getMonth() + 1), day = String(d.getDate());
    return d.getFullYear() + '-' + (m.length < 2 ? '0' + m : m) + '-' + (day.length < 2 ? '0' + day : day);
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function muscleList(ex) {
    return (ex.primary_muscles || []).concat(ex.secondary_muscles || []);
  }

  APT.modules.gym = function (host, zone) {
    ensureCss();

    var root = el('div', 'apt-gym');
    var tabs = el('div', 'apt-gtabs');
    var libBtn = el('button', '', 'Library');
    var logBtn = el('button', '', 'My log');
    libBtn.type = 'button';
    logBtn.type = 'button';
    tabs.appendChild(libBtn);
    tabs.appendChild(logBtn);
    var body = el('div', 'apt-gym-body');
    root.appendChild(tabs);
    root.appendChild(body);
    host.appendChild(root);

    var data = null;
    var tab = 'library';
    var state = { q: '', muscle: null, equipment: null, level: null, home: false, limit: PAGE };
    var lib = { search: null, results: null };

    function setTab(name) {
      tab = name;
      libBtn.className = name === 'library' ? 'on' : '';
      logBtn.className = name === 'log' ? 'on' : '';
      libBtn.setAttribute('aria-selected', name === 'library' ? 'true' : 'false');
      logBtn.setAttribute('aria-selected', name === 'log' ? 'true' : 'false');
      render();
    }

    function render() {
      body.textContent = '';
      if (tab === 'log') return renderLog();
      if (!data) {
        body.appendChild(el('p', 'muted', 'Loading…'));
        return;
      }
      renderLibrary();
    }

    libBtn.onclick = function () { setTab('library'); };
    logBtn.onclick = function () { setTab('log'); };

    function matches(ex) {
      var words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) {
        if (ex._q.indexOf(words[i]) === -1) return false;
      }
      if (state.muscle && muscleList(ex).indexOf(state.muscle) === -1) return false;
      if (state.equipment && ex.equipment !== state.equipment) return false;
      if (state.level && ex.level !== state.level) return false;
      if (state.home && ex.home_friendly !== true) return false;
      return true;
    }

    function drawResults() {
      if (!lib.results) return;
      var list = data.exercises.filter(matches);
      lib.results.textContent = '';
      lib.results.appendChild(el('p', 'muted', list.length + (list.length === 1 ? ' exercise' : ' exercises')));
      if (!list.length) {
        lib.results.appendChild(el('p', 'muted', 'No exercises match these filters.'));
        return;
      }
      list.slice(0, state.limit).forEach(function (ex) {
        var row = el('button', 'row');
        row.type = 'button';
        row.appendChild(el('span', 'row-name', ex.name));
        row.appendChild(el('span', 'row-meta', ex.level || ''));
        row.appendChild(el('span', 'row-meta', ex.equipment || ''));
        row.appendChild(el('span', 'row-meta', (ex.primary_muscles || []).join(', ')));
        row.onclick = function () { renderDetail(ex); };
        lib.results.appendChild(row);
      });
      if (list.length > state.limit) {
        var more = el('button', '', 'Show more');
        more.type = 'button';
        more.onclick = function () {
          state.limit += PAGE;
          drawResults();
        };
        lib.results.appendChild(more);
      }
    }

    // Re-render the library keeping the current search text.
    function rebuild() {
      if (lib.search) state.q = lib.search.value;
      state.limit = PAGE;
      renderLibrary();
    }

    function chipGroup(label, values, key) {
      var wrap = el('div', 'chip-group');
      wrap.appendChild(el('div', 'label', label));
      var chips = el('div', 'chips');
      values.forEach(function (v) {
        var on = state[key] === v;
        var b = el('button', on ? 'on' : '', v);
        b.type = 'button';
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.onclick = function () {
          state[key] = on ? null : v;
          rebuild();
        };
        chips.appendChild(b);
      });
      wrap.appendChild(chips);
      return wrap;
    }

    function renderLibrary() {
      body.textContent = '';
      lib.search = el('input', '');
      lib.search.type = 'search';
      lib.search.placeholder = 'Search exercises';
      lib.search.setAttribute('aria-label', 'Search exercises');
      lib.search.value = state.q;
      var timer = 0;
      lib.search.oninput = function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = lib.search.value;
          state.limit = PAGE;
          drawResults();
        }, 200);
      };
      body.appendChild(lib.search);

      body.appendChild(chipGroup('Muscle', data.muscles, 'muscle'));
      body.appendChild(chipGroup('Equipment', data.equipment, 'equipment'));
      body.appendChild(chipGroup('Level', data.levels, 'level'));

      var homeBtn = el('button', state.home ? 'on' : '', 'Home friendly');
      homeBtn.type = 'button';
      homeBtn.setAttribute('aria-pressed', state.home ? 'true' : 'false');
      homeBtn.onclick = function () {
        state.home = !state.home;
        rebuild();
      };
      body.appendChild(homeBtn);

      lib.results = el('div', 'apt-gym-results');
      body.appendChild(lib.results);
      drawResults();
    }

    function infoLine(label, text) {
      return el('p', '', label + ': ' + (text || 'None listed'));
    }

    function renderDetail(ex) {
      body.textContent = '';
      var back = el('button', '', 'Back');
      back.type = 'button';
      back.onclick = function () { renderLibrary(); };
      body.appendChild(back);

      body.appendChild(el('h2', '', ex.name));
      body.appendChild(el('p', 'muted', [ex.level, ex.equipment, ex.category].filter(Boolean).join(' · ')));
      body.appendChild(infoLine('Primary muscles', (ex.primary_muscles || []).join(', ')));
      body.appendChild(infoLine('Secondary muscles', (ex.secondary_muscles || []).join(', ')));

      body.appendChild(el('h3', '', 'Instructions'));
      var steps = parseSteps(ex.instructions);
      if (steps.length) {
        var ol = el('ol');
        steps.forEach(function (s) { ol.appendChild(el('li', '', s)); });
        body.appendChild(ol);
      } else {
        body.appendChild(el('p', 'muted', 'No instructions listed.'));
      }

      if (ex.needs_review) {
        body.appendChild(el('p', 'note', 'Needs review: this entry has not been checked yet.'));
      }

      var form = el('div', 'log-form');
      form.appendChild(el('h3', '', 'Log a set'));
      var fields = el('div', 'fields');

      var repsLabel = el('label', '', 'Reps');
      var repsIn = el('input');
      repsIn.type = 'number';
      repsIn.min = '0';
      repsIn.step = '1';
      repsIn.inputMode = 'numeric';
      repsLabel.appendChild(repsIn);

      var weightLabel = el('label', '', 'Weight');
      var weightIn = el('input');
      weightIn.type = 'number';
      weightIn.min = '0';
      weightIn.step = 'any';
      weightIn.inputMode = 'decimal';
      weightLabel.appendChild(weightIn);

      var unitLabel = el('label', '', 'Unit');
      var unitIn = el('select');
      ['kg', 'lb'].forEach(function (u) {
        var o = el('option', '', u);
        o.value = u;
        unitIn.appendChild(o);
      });
      unitLabel.appendChild(unitIn);

      fields.appendChild(repsLabel);
      fields.appendChild(weightLabel);
      fields.appendChild(unitLabel);
      form.appendChild(fields);

      var status = el('p', 'status');
      status.setAttribute('aria-live', 'polite');

      var addBtn = el('button', '', 'Add set');
      addBtn.type = 'button';
      addBtn.onclick = function () {
        var reps = Number(repsIn.value);
        var weight = Number(weightIn.value);
        if (repsIn.value === '' || !isFinite(reps) || reps <= 0) {
          status.textContent = 'Enter the number of reps.';
          return;
        }
        if (weightIn.value === '' || !isFinite(weight) || weight < 0) {
          status.textContent = 'Enter a weight (0 or more).';
          return;
        }
        var days = readLog();
        if (days === null) {
          status.textContent = 'Could not read your log on this device.';
          return;
        }
        var today = todayStr();
        var day = days.filter(function (d) { return d && d.date === today; })[0];
        if (!day || !Array.isArray(day.sets)) {
          if (day) days.splice(days.indexOf(day), 1);
          day = { date: today, sets: [] };
          days.push(day);
        }
        day.sets.push({ id: newId(), name: ex.name, reps: reps, weight: weight, unit: unitIn.value });
        if (!writeLog(days)) {
          status.textContent = 'Could not save the set. Storage may be unavailable.';
          return;
        }
        status.textContent = 'Set added to ' + today + '.';
        repsIn.value = '';
      };
      form.appendChild(addBtn);
      form.appendChild(status);
      body.appendChild(form);
    }

    function deleteSet(date, id, status) {
      var days = readLog();
      if (days === null) {
        status.textContent = 'Could not read your log on this device.';
        return;
      }
      days = days.map(function (d) {
        if (d && d.date === date && Array.isArray(d.sets)) {
          d.sets = d.sets.filter(function (s) { return !s || s.id !== id; });
        }
        return d;
      }).filter(function (d) {
        return !(d && Array.isArray(d.sets) && d.sets.length === 0);
      });
      if (!writeLog(days)) {
        status.textContent = 'Could not save the change. Storage may be unavailable.';
        return;
      }
      renderLog();
    }

    function renderLog() {
      body.textContent = '';
      var days = readLog();
      if (days === null) {
        body.appendChild(el('p', 'status', 'Could not read your log on this device.'));
        return;
      }
      var valid = days.filter(function (d) {
        return d && typeof d.date === 'string' && Array.isArray(d.sets);
      });
      valid.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
      if (!valid.length) {
        body.appendChild(el('p', 'muted', 'No workouts logged yet. Open an exercise and use Log a set.'));
        return;
      }
      var status = el('p', 'status');
      status.setAttribute('aria-live', 'polite');
      body.appendChild(status);

      valid.forEach(function (day) {
        var sec = el('section', 'day');
        var total = (Array.isArray(day.sets) ? day.sets.filter(function (x) { return x && typeof x === 'object'; }) : []).length;
        sec.appendChild(el('h3', '', day.date + ' · ' + total + (total === 1 ? ' set' : ' sets')));
        var ul = el('ul', 'sets');
        (Array.isArray(day.sets) ? day.sets : []).forEach(function (s) {
          if (!s || typeof s !== 'object') return;
          if (!s) return;
          var li = el('li');
          var text = (s.name || 'Exercise') + ': ' + s.reps + ' reps';
          if (s.weight != null) text += ' × ' + s.weight + ' ' + (s.unit || 'kg');
          li.appendChild(el('span', '', text));
          var del = el('button', '', 'Delete');
          del.type = 'button';
          del.onclick = function () { deleteSet(day.date, s.id, status); };
          li.appendChild(del);
          ul.appendChild(li);
        });
        sec.appendChild(ul);
        body.appendChild(sec);
      });
    }

    setTab('library');
    body.textContent = '';
    body.appendChild(el('p', 'muted', 'Loading…'));
    loadData().then(function (d) {
      data = d;
      render();
    }, function () {
      body.textContent = '';
      body.appendChild(el('p', 'status', 'Could not load the exercise list. Reopen this room to try again.'));
    });
  };
})();
