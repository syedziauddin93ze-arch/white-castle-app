/* Home hub (prayer times, Quran/hadith cards), window.WC API, startup.
   Continues the DOM UI; shares globals with the other js/ui files.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

// ----- Home hub: prayer times (computed on the phone), Quran and hadith cards -----
var HUB = (function () {
  var LK = 'wc-loc', rad = Math.PI / 180;
  function loc() { try { var l = JSON.parse(localStorage.getItem(LK) || 'null'); if (l && isFinite(l.lat) && isFinite(l.lon)) return l; } catch (e) { } return null; }
  function times(d, lat, lon) {
    var tz = -d.getTimezoneOffset() / 60, N = Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5), B = 2 * Math.PI * (N - 1) / 365;
    var dec = .006918 - .399912 * Math.cos(B) + .070257 * Math.sin(B) - .006758 * Math.cos(2 * B) + .000907 * Math.sin(2 * B) - .002697 * Math.cos(3 * B) + .00148 * Math.sin(3 * B);
    var eq = 229.18 * (.000075 + .001868 * Math.cos(B) - .032077 * Math.sin(B) - .014615 * Math.cos(2 * B) - .040849 * Math.sin(2 * B)), noon = 12 + tz - lon / 15 - eq / 60;
    function ha(alt) { var c = (Math.sin(alt * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec)); return Math.abs(c) > 1 ? NaN : Math.acos(c) / rad / 15; }
    var asrAlt = Math.atan(1 / (1 + Math.tan(Math.abs(lat * rad - dec)))) / rad;
    return [['Fajr', noon - ha(-18)], ['Sunrise', noon - ha(-.833)], ['Dhuhr', noon + .02], ['Asr', noon + ha(asrAlt)], ['Maghrib', noon + ha(-.833)], ['Isha', noon + ha(-17)]];
  }
  function fmt(h) { if (!isFinite(h)) return '--'; h = (h % 24 + 24) % 24; var d = new Date(2000, 0, 1, Math.floor(h), Math.round((h % 1) * 60)); return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
  function render() {
    var l = loc(), now = new Date(), lat = l ? l.lat : 40, lon = l ? l.lon : -now.getTimezoneOffset() / 60 * 15;
    var t = times(now, lat, lon), cur = now.getHours() + now.getMinutes() / 60, nx = -1, i;
    for (i = 0; i < t.length; i++) { if (i !== 1 && isFinite(t[i][1]) && t[i][1] > cur) { nx = i; break; } }
    $('#ptGrid').innerHTML = t.map(function (r, k) { return '<div class="pt-c' + (k === nx ? ' nx' : '') + '"><small>' + r[0] + '</small><b>' + fmt(r[1]) + '</b></div>'; }).join('');
    $('#ptNext').textContent = nx >= 0 ? 'Next: ' + t[nx][0] + ' at ' + fmt(t[nx][1]) : 'All of today\'s prayers have passed. Fajr is first tomorrow.';
    $('#ptNote').textContent = l ? 'Calculated on this phone for your saved location (Muslim World League angles). Check your local mosque for exact times.' : 'Estimated from your time zone, so it can be a few minutes off. Tap "Use my location" for better times.';
    $('#hcLoc').textContent = l ? 'Update location' : 'Use my location';
    var n = ITEMS.filter(isLow).length; $('#hcKit').textContent = n ? n + ' pantry items are running low.' : 'The pantry is fully stocked.';
  }
  $('#hcLoc').addEventListener('click', function () {
    if (!navigator.geolocation) { toast('Location is not available here'); return; }
    navigator.geolocation.getCurrentPosition(function (p) { try { localStorage.setItem(LK, JSON.stringify({ lat: p.coords.latitude, lon: p.coords.longitude })); } catch (e) { } render(); toast('Location saved on this phone'); }, function () { toast('Could not get your location'); }, { timeout: 8000, maximumAge: 6e5 });
  });
  $('#hcOpen').addEventListener('click', function () { var t = document.querySelector('.tab[data-tab="kitchen"]'); if (t) t.click(); setTimeout(function () { DOORS.pantry.click(); }, 60); });
  return { render: render };
})();
window.WC = { look: function (y, p) { lookAt(y, p, 0); }, stat: function () { return T.stat(); }, drawn: function () { return T.drawn(); }, overlap: function (t) { return T.overlap(t); }, dump: function (g, k) { return T.dump(g, k); }, pickAll: function (x, y) { return T.pickAll(x, y); }, nearBox: function () { return T.nearBox.apply(T, arguments); }, scene: function () { return T.scn(); }, hosts: function () { return T.hostList(); }, pull: function (id) { return T.pull(id); }, cam: function () { return T.camInfo(); }, hostDbg: function (k) { return T.hostDbg(k); }, openHost: function (k) { return T.drawerOpen(k); }, buildHosts: function () { return T.buildHosts(); }, sizes: function (g) { return T.sizes(g); }, get items() { return ITEMS; }, byId: byId, short: short, saveStore: saveStore, refreshAll: refreshAll, toast: toast };
updateGlance();
routeHash();
// the hallway is the home screen: build it right after the first paint (the DOM home shows nothing but text meanwhile)
(function () {
  if (h3dOn()) setTimeout(function () { requestAnimationFrame(startHome3d); }, 20);
  else (function () {
    function go() { if (!T.built && !T.failed && view === 'home') { try { T.ready(); } catch (e) { } } }
    function idle() { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 400); }
    var fr = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1800); })]) : Promise.resolve();
    fr.then(idle);
  })();
})();
