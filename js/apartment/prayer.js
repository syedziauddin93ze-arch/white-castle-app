'use strict';
(function () {
  window.APT = window.APT || {};
  var APT = window.APT;
  APT.tops = APT.tops || {};

  var STORE_KEY = 'wc-apt-prayer';
  var STYLE_ID = 'aptPrayerCss';
  var RAD = Math.PI / 180;
  var ORDER = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  var NEXT_CANDIDATES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  var METHODS = {
    'Muslim World League': { fajr: 18, isha: 17 },
    'ISNA': { fajr: 15, isha: 15 },
    'Egypt': { fajr: 19.5, isha: 17.5 },
    'Makkah': { fajr: 18.5, isha: null },
    'Karachi': { fajr: 18, isha: 18 }
  };
  var METHOD_NAMES = ['Muslim World League', 'ISNA', 'Egypt', 'Makkah', 'Karachi'];
  var ASR_NAMES = ['Standard', 'Hanafi'];
  var CSS = [
    '.apt-prayer{background:#fffaf0;color:#3a2614;border:1px solid #b88a2e;border-radius:14px;padding:12px 14px;box-sizing:border-box;max-width:360px;font-size:13px;font-family:inherit}',
    '.apt-prayer h3{margin:0 0 2px;font-size:16px;color:#3a2614}',
    '.apt-prayer .apt-note{margin:0 0 8px;font-size:11px;color:#7a5a2e}',
    '.apt-prayer table{width:100%;border-collapse:collapse;margin-bottom:8px}',
    '.apt-prayer td{padding:3px 4px;border-bottom:1px solid #ecdcb8;color:#3a2614}',
    '.apt-prayer td+td{text-align:right}',
    '.apt-prayer tr.apt-next td{font-weight:700;color:#b88a2e}',
    '.apt-prayer .apt-controls{display:grid;grid-template-columns:1fr 1fr;gap:6px}',
    '.apt-prayer .apt-wide{grid-column:1/-1}',
    '.apt-prayer label{display:flex;flex-direction:column;font-size:11px;gap:2px;color:#3a2614}',
    '.apt-prayer input,.apt-prayer select{font-size:12px;padding:3px 4px;border:1px solid #b88a2e;border-radius:6px;background:#fff;color:#3a2614;box-sizing:border-box;width:100%}',
    '.apt-prayer button{font-size:12px;padding:4px 8px;border:1px solid #b88a2e;border-radius:8px;background:#b88a2e;color:#fffaf0;cursor:pointer}',
    '.apt-prayer .apt-msg{min-height:14px;font-size:11px;color:#8a3b12;margin-top:6px}'
  ].join('\n');

  function el(tag, text, cls) {
    var node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function sind(x) { return Math.sin(x * RAD); }
  function cosd(x) { return Math.cos(x * RAD); }
  function tand(x) { return Math.tan(x * RAD); }
  function asind(x) { return Math.asin(x) / RAD; }
  function acosd(x) { return Math.acos(x) / RAD; }
  function atan2d(y, x) { return Math.atan2(y, x) / RAD; }
  function norm360(x) { x = x % 360; return x < 0 ? x + 360 : x; }
  function wrap24(h) { h = h % 24; return h < 0 ? h + 24 : h; }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

  // Hour angle (hours) at which the sun sits at altitude alt degrees.
  function hourAngle(alt, lat, decl) {
    var arg = (sind(alt) - sind(lat) * sind(decl)) / (cosd(lat) * cosd(decl));
    if (arg > 1 || arg < -1 || isNaN(arg)) return NaN; // sun never reaches this angle today
    return acosd(arg) / 15;
  }

  // Days since J2000 for the local calendar date, evaluated at 12:00 UTC.
  // Only the calendar fields come from local getters; all maths is UTC.
  function dayNumber() {
    var t = new Date();
    return (Date.UTC(t.getFullYear(), t.getMonth(), t.getDate(), 12) -
            Date.UTC(2000, 0, 1, 12)) / 86400000;
  }

  function computeTimes(p) {
    var lat = p.lat, lng = p.lng, off = p.offset, d = p.d;
    var m = METHODS[p.method] || METHODS.ISNA;
    var f = p.asr === 'Hanafi' ? 2 : 1;

    var g = norm360(357.529 + 0.98560028 * d);
    var q = norm360(280.459 + 0.98560028 * d);
    var L = norm360(q + 1.915 * sind(g) + 0.020 * sind(2 * g));
    var e = 23.439 - 0.00000036 * d;
    var ra = wrap24(atan2d(cosd(e) * sind(L), cosd(L)) / 15);
    var decl = asind(sind(e) * sind(L));
    var eqt = q / 15 - ra;
    if (eqt > 12) eqt -= 24;
    else if (eqt < -12) eqt += 24;

    var dhuhr = 12 + off - lng / 15 - eqt;
    var tSun = hourAngle(-0.833, lat, decl);
    var sunrise = dhuhr - tSun;
    var maghrib = dhuhr + tSun;
    var fajr = dhuhr - hourAngle(-m.fajr, lat, decl);
    var isha = m.isha === null ? maghrib + 1.5 : dhuhr + hourAngle(-m.isha, lat, decl);
    var asrAlt = Math.atan(1 / (f + tand(Math.abs(lat - decl)))) / RAD;
    var asr = dhuhr + hourAngle(asrAlt, lat, decl);

    if (Math.abs(lat) >= 48) {
      if (isNaN(fajr)) fajr = sunrise - 1.5;
      if (isNaN(isha)) isha = maghrib + 1.5;
    }

    return {
      Fajr: wrap24(fajr),
      Sunrise: wrap24(sunrise),
      Dhuhr: wrap24(dhuhr),
      Asr: wrap24(asr),
      Maghrib: wrap24(maghrib),
      Isha: wrap24(isha)
    };
  }

  function fmt(h) {
    if (!isFinite(h)) return '--';
    var mins = Math.round(h * 60) % 1440;
    var hh = Math.floor(mins / 60);
    var mm = mins % 60;
    var h12 = hh % 12 || 12;
    return h12 + ':' + (mm < 10 ? '0' : '') + mm + ' ' + (hh < 12 ? 'AM' : 'PM');
  }

  function nextPrayer(times, offset) {
    var nowH = wrap24(Date.now() / 3600000 + offset);
    for (var i = 0; i < NEXT_CANDIDATES.length; i++) {
      var h = times[NEXT_CANDIDATES[i]];
      if (isFinite(h) && h > nowH) return NEXT_CANDIDATES[i];
    }
    return isFinite(times.Fajr) ? 'Fajr' : null; // after Isha, the next one is tomorrow's Fajr
  }

  function readNum(str) {
    var t = String(str == null ? '' : str).trim();
    return t === '' ? NaN : Number(t);
  }

  function defaults() {
    return {
      city: 'Barrie, Ontario',
      lat: '44.3894',
      lng: '-79.6903',
      offset: String(-(new Date().getTimezoneOffset()) / 60),
      method: 'ISNA',
      asr: 'Standard'
    };
  }

  function loadSettings() {
    var s = defaults();
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var saved = raw ? JSON.parse(raw) : null;
      if (saved && typeof saved === 'object') {
        ['city', 'lat', 'lng', 'offset'].forEach(function (k) {
          if (typeof saved[k] === 'string' || typeof saved[k] === 'number') s[k] = String(saved[k]);
        });
        if (METHOD_NAMES.indexOf(saved.method) !== -1) s.method = saved.method;
        if (ASR_NAMES.indexOf(saved.asr) !== -1) s.asr = saved.asr;
      }
    } catch (e) { /* unreadable storage: keep defaults */ }
    return s;
  }

  function saveSettings(s) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
    } catch (e) { /* storage unavailable: settings just don't persist */ }
  }

  function field(labelText, control, cls) {
    var lab = el('label', null, cls || null);
    lab.appendChild(el('span', labelText));
    lab.appendChild(control);
    return lab;
  }

  function textInput(value, placeholder) {
    var i = el('input');
    i.type = 'text';
    i.value = value;
    if (placeholder) i.placeholder = placeholder;
    return i;
  }

  function numInput(value, step) {
    var i = el('input');
    i.type = 'number';
    i.step = String(step);
    i.value = value;
    return i;
  }

  function select(names, value) {
    var s = el('select');
    names.forEach(function (name) {
      var op = el('option', name);
      op.value = name;
      s.appendChild(op);
    });
    s.value = value;
    return s;
  }

  function buildCard(zone) {
    var root = el('section', null, 'apt-prayer');
    if (zone != null) root.setAttribute('data-zone', String(zone));

    var state = loadSettings();

    var title = el('h3', 'Prayer times');
    var note = el('p', 'Draft. Verify against your local mosque timetable.', 'apt-note');
    var table = el('table');
    var tbody = el('tbody');
    table.appendChild(tbody);
    var msg = el('div', '', 'apt-msg');

    var cityIn = textInput(state.city, 'City or name');
    var latIn = numInput(state.lat, 'any');
    var lngIn = numInput(state.lng, 'any');
    var locBtn = el('button', 'Use my location');
    locBtn.type = 'button';
    var offIn = numInput(state.offset, 0.5);
    var methodSel = select(METHOD_NAMES, state.method);
    var asrSel = select(ASR_NAMES, state.asr);

    var controls = el('div', null, 'apt-controls');
    controls.appendChild(field('Place', cityIn, 'apt-wide'));
    controls.appendChild(field('Latitude', latIn));
    controls.appendChild(field('Longitude', lngIn));
    controls.appendChild(locBtn);
    controls.appendChild(field('UTC offset (hours)', offIn));
    controls.appendChild(field('Method', methodSel));
    controls.appendChild(field('Asr', asrSel));

    root.appendChild(title);
    root.appendChild(note);
    root.appendChild(table);
    root.appendChild(controls);
    root.appendChild(msg);

    function setMsg(text) { msg.textContent = text; }

    function render(times, next) {
      tbody.textContent = '';
      ORDER.forEach(function (name) {
        var tr = el('tr');
        if (name === next) tr.className = 'apt-next';
        tr.appendChild(el('td', name));
        tr.appendChild(el('td', times ? fmt(times[name]) : '--'));
        tbody.appendChild(tr);
      });
    }

    function refresh() {
      var s = {
        city: cityIn.value,
        lat: latIn.value,
        lng: lngIn.value,
        offset: offIn.value,
        method: methodSel.value,
        asr: asrSel.value
      };
      saveSettings(s);

      var lat = readNum(s.lat);
      var lng = readNum(s.lng);
      var off = readNum(s.offset);
      var okCoords = isFinite(lat) && lat >= -90 && lat <= 90 &&
                     isFinite(lng) && lng >= -180 && lng <= 180;
      if (!okCoords) {
        setMsg('Check the coordinates.');
        render(null, null);
        return;
      }
      if (!isFinite(off)) {
        setMsg('Check the UTC offset.');
        render(null, null);
        return;
      }

      setMsg('');
      var times = computeTimes({
        lat: lat, lng: lng, offset: off, d: dayNumber(),
        method: s.method, asr: s.asr
      });
      render(times, nextPrayer(times, off));
    }

    cityIn.addEventListener('input', refresh);
    latIn.addEventListener('input', refresh);
    lngIn.addEventListener('input', refresh);
    offIn.addEventListener('input', refresh);
    methodSel.addEventListener('change', refresh);
    asrSel.addEventListener('change', refresh);

    locBtn.addEventListener('click', function () {
      var geo = window.navigator && window.navigator.geolocation;
      if (!geo) {
        setMsg('Location is not available here. Enter coordinates instead.');
        return;
      }
      setMsg('Finding your location...');
      geo.getCurrentPosition(function (pos) {
        latIn.value = String(pos.coords.latitude);
        lngIn.value = String(pos.coords.longitude);
        refresh();
      }, function () {
        setMsg('Could not get your location. Enter coordinates instead.');
      }, { timeout: 10000, maximumAge: 600000 });
    });

    refresh();
    return root;
  }

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var st = el('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  APT.tops.prayer = function (zone) {
    ensureStyle();
    return buildCard(zone);
  };
})();
