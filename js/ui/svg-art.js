/* Shared UI state, small helpers and the SVG builders for every container type (jar, drawer, tin, sack, bottle, ...).
   Used by the 2D fallback and the item sheet. No three.js here.
   Part of the shared page scope: plain script, no module wrapper. See ARCHITECTURE.md for load order. */
'use strict';

var ITEMS = JSON.parse(JSON.stringify(CAT.filter(catOn).map(function (c) { var o = JSON.parse(JSON.stringify(c)); return o; })));
var editing = null;
var draft = null;
var sheetSvg = null;
var toastTimer = null;

function $(s) { return document.querySelector(s); }
function byId(id) {
  for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
  return null;
}
function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
function groupName(id) {
  for (var i = 0; i < GROUPS.length; i++) if (GROUPS[i].id === id) return GROUPS[i].name;
  return '';
}
function round2(v) { return Math.round(v * 100) / 100; }

function shade(hex, p) {
  var n = parseInt(hex.slice(1), 16);
  var r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  var t = p < 0 ? 0 : 255, k = Math.abs(p) / 100;
  r = Math.round(r + (t - r) * k);
  g = Math.round(g + (t - g) * k);
  b = Math.round(b + (t - b) * k);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

// deterministic pseudo-random speckles (grains, powder)
function dots(seed, n, col, x0, x1, y0, y1, op) {
  var s = seed, out = '';
  for (var i = 0; i < n; i++) {
    s = (s * 9301 + 49297) % 233280; var a = s / 233280;
    s = (s * 9301 + 49297) % 233280; var b = s / 233280;
    var cx = (x0 + a * (x1 - x0)).toFixed(1), cy = (y0 + b * (y1 - y0)).toFixed(1);
    var ang = Math.round(a * 180);
    out += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="2.2" ry="1.3" transform="rotate(' + ang + ' ' + cx + ' ' + cy + ')" fill="' + col + '" opacity="' + (op || 0.55) + '"/>';
  }
  return out;
}

function spills(color, pts) {
  var out = '<g data-role="spill">';
  pts.forEach(function (p, i) {
    out += '<ellipse class="pour" cx="' + p[0] + '" cy="' + p[1] + '" rx="2.4" ry="1.8" fill="' + color + '" style="animation-delay:' + (i * 0.55).toFixed(2) + 's"/>';
  });
  return out + '</g>';
}

function svgOpen(it, extra, vb) {
  return '<svg class="cont cont-' + it.type + (extra ? ' ' + extra : '') + '" viewBox="' + vb + '" aria-hidden="true">';
}

function jarSVG(it, u, extra) {
  var c = it.color, sh = shade(c, -35), hi = shade(c, 22), dk = shade(c, -45);
  var ridges = '';
  for (var x = 20; x < 84; x += 5) {
    ridges += '<line x1="' + x + '" y1="11" x2="' + x + '" y2="23" stroke="#6B4612" stroke-opacity=".35" stroke-width="1"/>';
  }
  return svgOpen(it, extra, '0 0 100 130') +
    '<defs>' +
    '<linearGradient id="gr' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + sh + '"/><stop offset=".35" stop-color="' + hi + '"/><stop offset=".7" stop-color="' + c + '"/><stop offset="1" stop-color="' + sh + '"/></linearGradient>' +
    '<clipPath id="ck' + u + '"><rect x="16" y="26" width="68" height="96"/></clipPath>' +
    '<linearGradient id="gl' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".15" stop-color="#fff" stop-opacity=".04"/><stop offset=".85" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#fff" stop-opacity=".2"/></linearGradient>' +
    '<linearGradient id="ld' + u + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#FFE08A"/><stop offset=".5" stop-color="#E0A23A"/><stop offset="1" stop-color="#8F5F18"/></linearGradient>' +
    '</defs>' +
    '<ellipse cx="50" cy="125" rx="40" ry="4.5" fill="#000" opacity=".35"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><path d="M12 30 Q20 22 28 27 T44 27 T60 27 T76 27 T92 27 V124 H12 Z" fill="url(#gr' + u + ')"/>' + dots(7, 16, dk, 16, 84, 34, 120, 0.5) + '</g></g>' +
    '<path d="M20 26 Q13 27 13 38 V112 Q13 124 25 124 H75 Q87 124 87 112 V38 Q87 27 80 26 Z" fill="url(#gl' + u + ')" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>' +
    '<path d="M21 36 V110" stroke="#fff" stroke-opacity=".6" stroke-width="2.6" stroke-linecap="round"/>' +
    plate(24, 56, 52, 40, it.name, 8.5) +
    '<rect x="15" y="8" width="70" height="18" rx="5" fill="url(#ld' + u + ')"/>' + ridges +
    '<rect x="15" y="8" width="70" height="4" rx="2" fill="#fff" opacity=".35"/>' +
    '<g class="mound" data-role="mound" style="transform:scale(1,0)"><path d="M18 27 Q26 2 50 -6 Q74 2 82 27 Z" fill="url(#gr' + u + ')"/>' + dots(11, 12, dk, 26, 74, 8, 26, 0.5) + '</g>' +
    spills(c, [[9, 44], [91, 50], [8, 62], [92, 70]]) +
    '</svg>';
}

// small-items drawer (apothecary wall): wooden front with an inspection window that fills with the contents, brass name plate and knob
function drawerSVG(it, u, extra) {
  var c = it.color, sh = shade(c, -30), dk = shade(c, -45);
  return svgOpen(it, extra, '0 0 100 130') +
    '<defs>' +
    '<linearGradient id="dw' + u + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#B98A55"/><stop offset=".5" stop-color="#9A6D3E"/><stop offset="1" stop-color="#6E4A26"/></linearGradient>' +
    '<linearGradient id="gr' + u + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="' + c + '"/><stop offset="1" stop-color="' + sh + '"/></linearGradient>' +
    '<clipPath id="ck' + u + '"><rect x="16" y="26" width="68" height="96" rx="4"/></clipPath>' +
    '</defs>' +
    '<ellipse cx="50" cy="126" rx="42" ry="4" fill="#000" opacity=".35"/>' +
    '<rect x="6" y="14" width="88" height="110" rx="7" fill="url(#dw' + u + ')" stroke="#4A3018" stroke-width="2"/>' +
    '<rect x="14" y="24" width="72" height="100" rx="5" fill="#2A1C10"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><path d="M12 30 Q20 24 28 28 T44 28 T60 28 T76 28 T92 28 V124 H12 Z" fill="url(#gr' + u + ')"/>' + dots(7, 16, dk, 16, 84, 34, 120, 1) + '</g></g>' +
    '<rect x="16" y="26" width="68" height="96" rx="4" fill="#fff" opacity=".1"/>' +
    '<rect x="20" y="52" width="60" height="26" rx="3" fill="#E0B24A" stroke="#7A5412" stroke-width="1.4"/>' +
    plate(22, 54, 56, 22, it.name, 8.5) +
    '<circle cx="50" cy="104" r="5" fill="#E0B24A" stroke="#7A5412" stroke-width="1.4"/>' +
    '</svg>';
}

function tinSVG(it, u, extra) {
  var c = it.color;
  return svgOpen(it, extra, '0 0 100 130') +
    '<defs>' +
    '<linearGradient id="st' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#6F7884"/><stop offset=".3" stop-color="#E9EDF1"/><stop offset=".6" stop-color="#B3BBC4"/><stop offset="1" stop-color="#5E6773"/></linearGradient>' +
    '<linearGradient id="ld' + u + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#F6F8FA"/><stop offset="1" stop-color="#8E98A4"/></linearGradient>' +
    '<clipPath id="ck' + u + '"><rect x="27" y="56" width="46" height="50" rx="6"/></clipPath>' +
    '</defs>' +
    '<ellipse cx="50" cy="125" rx="36" ry="4" fill="#000" opacity=".35"/>' +
    '<path d="M18 40 V112 A32 9 0 0 0 82 112 V40 Z" fill="url(#st' + u + ')"/>' +
    '<rect x="27" y="56" width="46" height="50" rx="6" fill="#F3E3BC"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><path d="M22 56 q7 -3 14 0 t14 0 t14 0 t14 0 t14 0 V112 H22 Z" fill="' + c + '"/>' + dots(5, 18, shade(c, -40), 27, 73, 58, 106, 0.55) + '</g></g>' +
    '<rect x="27" y="56" width="46" height="50" rx="6" fill="none" stroke="#E9EDF1" stroke-width="1.6"/>' +
    '<path d="M23 46 V106" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>' +
    plate(19, 79, 62, 20, it.name, 8.5) +
    '<ellipse cx="50" cy="40" rx="33" ry="8" fill="url(#ld' + u + ')"/>' +
    '<rect x="44" y="32" width="12" height="6" rx="3" fill="#7E8793"/>' +
    '<g class="mound" data-role="mound" style="transform:scale(1,0)"><path d="M30 41 Q36 14 50 10 Q64 14 70 41 Z" fill="' + c + '"/>' + dots(9, 10, shade(c, 30), 36, 64, 18, 38, 0.45) + '</g>' +
    spills(shade(c, 10), [[14, 34], [86, 34], [10, 52], [90, 58]]) +
    '</svg>';
}

function eggsSVG(it, u, extra) {
  var cells = '', eggs = '', k = 0;
  for (var r = 0; r < 5; r++) {
    for (var c = 0; c < 6; c++) {
      var cx = 22 + c * 31, cy = 24 + r * 23.5;
      cells += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="11" ry="9" fill="#4E3019" opacity=".85"/><ellipse cx="' + cx + '" cy="' + (cy - 1.5) + '" rx="8.5" ry="6.5" fill="#7A5232" opacity=".55"/>';
      eggs += '<g class="egg" data-i="' + k + '" style="transform:scale(0)"><ellipse cx="' + cx + '" cy="' + cy + '" rx="9" ry="11" fill="url(#eg' + u + ')" stroke="#C9AD82" stroke-width=".8"/><ellipse cx="' + (cx - 3) + '" cy="' + (cy - 4) + '" rx="2.4" ry="3.2" fill="#fff" opacity=".75"/></g>';
      k++;
    }
  }
  return svgOpen(it, extra, '0 0 200 156') +
    '<defs>' +
    '<linearGradient id="tr' + u + '" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#C9A072"/><stop offset="1" stop-color="#94643C"/></linearGradient>' +
    '<radialGradient id="eg' + u + '" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".6" stop-color="#F6EBDA"/><stop offset="1" stop-color="#D9BE93"/></radialGradient>' +
    '</defs>' +
    '<ellipse cx="100" cy="137" rx="92" ry="3.5" fill="#000" opacity=".35"/>' +
    '<rect x="4" y="6" width="192" height="128" rx="12" fill="url(#tr' + u + ')"/>' +
    '<rect x="4" y="6" width="192" height="128" rx="12" fill="none" stroke="#5C3D22" stroke-width="2" opacity=".5"/>' +
    cells + eggs + plate(58, 137, 84, 15, it.name, 8) +
    '</svg>';
}

function meatSVG(it, u, extra) {
  return svgOpen(it, extra, '0 0 240 120') +
    '<defs><linearGradient id="mg' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + shade(it.color, 28) + '"/><stop offset=".5" stop-color="' + it.color + '"/><stop offset="1" stop-color="' + shade(it.color, -35) + '"/></linearGradient></defs>' +
    '<ellipse cx="120" cy="112" rx="108" ry="4" fill="#000" opacity=".35"/>' +
    '<rect x="10" y="44" width="220" height="58" rx="10" fill="#DCE2E8" stroke="#9AA4AF" stroke-width="1.5"/>' +
    '<rect x="16" y="50" width="208" height="46" rx="6" fill="#B9C2CC"/>' +
    '<g class="meat" data-role="meat"><rect x="18" y="52" width="204" height="42" rx="7" fill="url(#mg' + u + ')"/>' +
    '<path d="M30 62 q20 6 36 -2 t40 4 M100 84 q18 -6 30 0 t46 -4 M150 58 q14 8 30 2 M60 80 q22 -6 44 0" stroke="#F7DADD" stroke-width="1.6" fill="none" opacity=".55" stroke-linecap="round"/>' +
    '<circle cx="48" cy="72" r="1.6" fill="#FFF" opacity=".6"/><circle cx="120" cy="64" r="1.4" fill="#FFF" opacity=".6"/><circle cx="184" cy="82" r="1.8" fill="#FFF" opacity=".6"/></g>' +
    '<rect x="8" y="34" width="224" height="76" rx="12" fill="#FFFFFF" fill-opacity=".1" stroke="#E4F0FA" stroke-opacity=".85" stroke-width="1.2"/>' +
    '<path d="M26 40 L66 40 L22 104 L16 104 Z" fill="#fff" opacity=".16"/>' +
    '<rect x="26" y="46" width="40" height="13" rx="3" fill="#fff"/>' +
    '<text x="46" y="55.5" font-size="8" font-family="Nunito,sans-serif" font-weight="800" text-anchor="middle" fill="#4A2E12">HALAL</text>' +
    '<line x1="69" y1="102" x2="69" y2="109" stroke="#D5DCE3" stroke-width="1.2"/>' +
    '<line x1="120" y1="102" x2="120" y2="109" stroke="#D5DCE3" stroke-width="1.2"/>' +
    '<line x1="171" y1="102" x2="171" y2="109" stroke="#D5DCE3" stroke-width="1.2"/>' +
    '<text x="69" y="117" font-size="9" font-family="Nunito,sans-serif" font-weight="700" text-anchor="middle" fill="#FFF3DC">1/4</text>' +
    '<text x="120" y="117" font-size="9" font-family="Nunito,sans-serif" font-weight="700" text-anchor="middle" fill="#FFF3DC">1/2</text>' +
    '<text x="171" y="117" font-size="9" font-family="Nunito,sans-serif" font-weight="700" text-anchor="middle" fill="#FFF3DC">3/4</text>' +
    plate(122, 44, 100, 15, it.name, 8.5) +
    '</svg>';
}

function bunchSVG(cx, col, i) {
  var stems = [[-24, 40], [-12, 20], [0, 14], [12, 22], [24, 42]];
  var st = '', lv = '';
  stems.forEach(function (s, k) {
    var Bx = cx, By = 116, Tx = cx + s[0], Ty = s[1];
    var Cx = cx + s[0] * 0.35, Cy = 84 + (k % 2) * 6;
    st += '<path d="M' + Bx + ' ' + By + ' Q' + Cx.toFixed(1) + ' ' + Cy + ' ' + Tx + ' ' + Ty + '" stroke="' + shade(col, -25) + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    [0.35, 0.6, 0.85].forEach(function (t, j) {
      var px = (1 - t) * (1 - t) * Bx + 2 * (1 - t) * t * Cx + t * t * Tx;
      var py = (1 - t) * (1 - t) * By + 2 * (1 - t) * t * Cy + t * t * Ty;
      var dx = 2 * (1 - t) * (Cx - Bx) + 2 * t * (Tx - Cx);
      var dy = 2 * (1 - t) * (Cy - By) + 2 * t * (Ty - Cy);
      var ang = Math.atan2(dy, dx) * 180 / Math.PI;
      var side = ((j + k) % 2) ? 38 : -38;
      var fill = ((j + k) % 3 === 0) ? shade(col, 14) : col;
      lv += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + (6.5 - j * 0.6).toFixed(1) + '" ry="3" transform="rotate(' + (ang + side).toFixed(1) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="' + fill + '"/>';
    });
    lv += '<ellipse cx="' + Tx + '" cy="' + (Ty - 2) + '" rx="4" ry="2.6" fill="' + shade(col, 8) + '"/>';
  });
  return '<g class="bunch" data-i="' + i + '" style="transform:scale(0)">' + st + lv +
    '<rect x="' + (cx - 16) + '" y="109" width="32" height="8" rx="3" fill="#C59A5A"/>' +
    '<path d="M' + (cx - 6) + ' 109 V117 M' + (cx + 6) + ' 109 V117" stroke="#8D6234" stroke-width="1"/></g>';
}

function herbSVG(it, u, extra) {
  return svgOpen(it, extra, '0 0 300 152') +
    bunchSVG(50, it.color, 0) + bunchSVG(150, it.color, 1) + bunchSVG(250, it.color, 2) +
    plate(96, 130, 108, 16, it.name, 8.5) +
    '</svg>';
}

function jugSVG(it, u, extra) {
  var c = it.color;
  return svgOpen(it, extra, '0 0 110 130') +
    '<defs><clipPath id="ck' + u + '"><path d="M22 30 Q22 22 30 22 H70 Q78 22 78 30 V112 Q78 122 68 122 H32 Q22 122 22 112 Z"/></clipPath></defs>' +
    '<ellipse cx="55" cy="125" rx="36" ry="4" fill="#000" opacity=".3"/>' +
    '<path d="M78 42 Q100 42 100 66 Q100 92 78 92" stroke="#D5DCE4" stroke-width="6" fill="none" stroke-linecap="round"/>' +
    '<path d="M22 30 Q22 22 30 22 H70 Q78 22 78 30 V112 Q78 122 68 122 H32 Q22 122 22 112 Z" fill="#F3F7FA" stroke="#C9D3DD" stroke-width="1.2"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><rect x="20" y="20" width="60" height="104" fill="' + c + '"/><path d="M20 24 Q35 19 50 24 T80 24 V29 H20 Z" fill="#FFFFFF"/></g></g>' +
    '<path d="M22 30 Q22 22 30 22 H70 Q78 22 78 30 V112 Q78 122 68 122 H32 Q22 122 22 112 Z" fill="none" stroke="#FFFFFF" stroke-opacity=".7" stroke-width="2"/>' +
    '<path d="M28 40 V112" stroke="#fff" stroke-opacity=".6" stroke-width="2.4" stroke-linecap="round"/>' +
    '<rect x="36" y="8" width="28" height="15" rx="4" fill="#2E6FB7"/><rect x="36" y="8" width="28" height="4" rx="2" fill="#fff" opacity=".3"/>' +
    '<path d="M22 46 h5 M22 66 h5 M22 86 h5 M22 106 h5" stroke="#6E7B8A" stroke-width="1" opacity=".6"/>' +
    plate(30, 58, 40, 24, it.name, 8) +
    '</svg>';
}

function tubSVG(it, u, extra) {
  var c = it.color;
  return svgOpen(it, extra, '0 0 110 84') +
    '<defs><clipPath id="ck' + u + '"><rect x="14" y="24" width="82" height="48" rx="6"/></clipPath></defs>' +
    '<ellipse cx="55" cy="80" rx="46" ry="3" fill="#000" opacity=".3"/>' +
    '<rect x="12" y="22" width="86" height="52" rx="8" fill="#FBFCFD" stroke="#CDD5DD" stroke-width="1.2"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><rect x="12" y="20" width="86" height="56" fill="' + c + '"/><path d="M12 24 Q30 20 48 24 T84 24 V28 H12 Z" fill="#FFFFFF" opacity=".7"/></g></g>' +
    '<rect x="8" y="12" width="94" height="13" rx="5" fill="' + it.lid + '"/><rect x="8" y="12" width="94" height="3" rx="1.5" fill="#fff" opacity=".35"/>' +
    '<rect x="14" y="26" width="7" height="44" rx="3" fill="#fff" opacity=".5"/>' +
    plate(26, 38, 58, 22, it.name, 8.5) +
    '</svg>';
}

function blockSVG(it, u, extra) {
  var c = it.color;
  return svgOpen(it, extra, '0 0 110 92') +
    '<ellipse cx="55" cy="86" rx="44" ry="3.5" fill="#000" opacity=".3"/>' +
    '<g data-role="block" class="shrinkX">' +
      '<path d="M14 36 L34 20 H102 L82 36 Z" fill="' + shade(c, 10) + '" stroke="#E4DCC6" stroke-width=".8"/>' +
      '<path d="M82 36 L102 20 V66 L82 82 Z" fill="' + shade(c, -12) + '" stroke="#E4DCC6" stroke-width=".8"/>' +
      '<rect x="14" y="36" width="68" height="46" rx="3" fill="' + c + '" stroke="#E4DCC6" stroke-width=".8"/>' +
      dots(4, 9, shade(c, -30), 18, 78, 42, 78, 0.45) +
    '</g>' +
    plate(24, 52, 48, 18, it.name, 8) +
    '</svg>';
}

function binSVG(it, u, extra) {
  var c = it.color;
  return svgOpen(it, extra, '0 0 110 96') +
    '<defs><clipPath id="ck' + u + '"><rect x="8" y="14" width="94" height="36"/></clipPath></defs>' +
    '<ellipse cx="55" cy="92" rx="48" ry="3.5" fill="#000" opacity=".3"/>' +
    '<rect x="8" y="44" width="94" height="44" rx="4" fill="#D7B07A"/>' +
    '<g class="mound" data-role="heap"><path d="M14 52 Q18 18 56 14 Q94 18 98 52 Z" fill="' + c + '"/>' + dots(13, 18, shade(c, -25), 22, 92, 22, 50, 0.55) + dots(17, 6, shade(c, 25), 22, 90, 24, 46, 0.5) + '</g>' +
    '<rect x="6" y="66" width="98" height="24" rx="3" fill="#C99A60"/>' +
    '<path d="M6 74 H104 M6 82 H104" stroke="#8E5F33" stroke-width="1.2" opacity=".6"/>' +
    '<rect x="6" y="66" width="98" height="3" rx="1.5" fill="#fff" opacity=".25"/>' +
    plate(30, 66, 50, 14, it.name, 7.5) +
    '</svg>';
}

function bagSVG(it, u, extra) {
  var c = it.color;
  if (it.count) {
    // a stack of flat packets, one drawn per pack (max 6)
    var pk = '';
    for (var i = 0; i < 6; i++) {
      var px = 8 + (i % 3) * 36, py = 24 + Math.floor(i / 3) * 34;
      pk += '<g class="egg" data-i="' + i + '" style="transform:scale(0)"><rect x="' + px + '" y="' + py + '" width="32" height="28" rx="5" fill="' + c + '" stroke="#C49A4E" stroke-width="1"/>' +
        '<rect x="' + (px + 3) + '" y="' + (py + 3) + '" width="26" height="6" rx="3" fill="#FFF8E6" opacity=".7"/>' +
        '<path d="M' + (px + 6) + ' ' + (py + 16) + ' q5 -5 10 0 t10 0" stroke="#A9783A" stroke-width="1.4" fill="none" opacity=".6"/></g>';
    }
    return svgOpen(it, extra, '0 0 110 96') +
      '<ellipse cx="55" cy="92" rx="46" ry="3.5" fill="#000" opacity=".3"/>' + pk +
      plate(18, 80, 74, 14, it.name, 7.5) +
      '</svg>';
  }
  return svgOpen(it, extra, '0 0 110 130') +
    '<defs><linearGradient id="bg' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + shade(c, -14) + '"/><stop offset=".4" stop-color="' + shade(c, 6) + '"/><stop offset="1" stop-color="' + shade(c, -20) + '"/></linearGradient></defs>' +
    '<ellipse cx="55" cy="126" rx="42" ry="4" fill="#000" opacity=".3"/>' +
    '<g data-role="fill" class="mound"><path d="M20 22 Q55 10 90 22 L94 118 Q94 126 86 126 H24 Q16 126 16 118 Z" fill="url(#bg' + u + ')" stroke="#B9C4CE" stroke-width="1"/>' +
    '<rect x="20" y="14" width="70" height="12" rx="3" fill="#DDE4EA"/><path d="M20 20 H90" stroke="#9AA6B2" stroke-width="1" stroke-dasharray="3 2"/>' +
    '<rect x="24" y="36" width="62" height="6" rx="3" fill="#fff" opacity=".35"/></g>' +
    plate(24, 62, 62, 24, it.name, 8) +
    '</svg>';
}

// ---- pantry builders: burlap sack, bottle, can (tin with window), crate ----
function sackSVG(it, u, extra) {
  var c = it.color, sh = shade(c, -28), dk = shade(c, -48);
  var body = 'M20 44 H100 L110 146 Q110 150 105 150 H15 Q10 150 10 146 Z';
  return svgOpen(it, extra, '0 0 120 152') +
    '<defs><pattern id="bw' + u + '" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="' + c + '"/><path d="M0 1.2H5M0 3.7H5" stroke="' + dk + '" stroke-opacity=".3" stroke-width=".7"/><path d="M1.2 0V5" stroke="' + sh + '" stroke-opacity=".25" stroke-width=".6"/></pattern>' +
    '<linearGradient id="sg' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + dk + '" stop-opacity=".55"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/><stop offset=".72" stop-color="' + sh + '" stop-opacity="0"/><stop offset="1" stop-color="' + dk + '" stop-opacity=".6"/></linearGradient></defs>' +
    '<ellipse cx="60" cy="148" rx="54" ry="4" fill="#000" opacity=".32"/>' +
    '<g data-role="sackbody" class="sackbody"><path d="' + body + '" fill="url(#bw' + u + ')"/><path d="' + body + '" fill="url(#sg' + u + ')"/><path d="' + body + '" fill="none" stroke="' + dk + '" stroke-opacity=".45" stroke-width="1.2"/>' +
    '<path d="M16 62 Q60 68 104 62" stroke="#fff" stroke-opacity=".25" stroke-width="2" fill="none"/>' +
    '<path d="M18 74 Q60 80 102 74" stroke="' + dk + '" stroke-opacity=".18" stroke-width="1" fill="none"/>' +
    '<path d="M24 52 V140 M96 52 V140" stroke="' + dk + '" stroke-opacity=".3" stroke-width="1" stroke-dasharray="2 3"/></g>' +
    '<g data-role="sackmouth" class="sackmouth">' +
    '<rect x="14" y="34" width="92" height="14" rx="6" fill="' + c + '" stroke="' + dk + '" stroke-opacity=".35" stroke-width=".8"/>' +
    '<path d="M20 41 H100" stroke="' + dk + '" stroke-opacity=".5" stroke-width="1" stroke-dasharray="2 2"/>' +
    '<g class="mound" data-role="mound" style="transform:scale(1,0)"><path d="M18 36 Q60 -6 102 36 Z" fill="' + c + '"/>' + dots(21, 14, dk, 24, 96, 12, 32, 0.5) + '</g>' +
    spills(c, [[12, 44], [108, 44], [30, 22], [92, 22]]) +
    '</g>' +
    '<g class="sacklabel" data-role="sacklabel">' + plate(30, 98, 60, 24, it.tag || it.name, 8) + '</g>' +
    '</svg>';
}

function bottleSVG(it, u, extra) {
  var c = it.color, sh = shade(c, -38), hi = shade(c, 26), dk = shade(c, -50);
  var shape = 'M14 62 Q14 52 24 50 L28 46 V30 H44 V46 L48 50 Q58 52 58 62 V134 Q58 144 48 144 H24 Q14 144 14 134 Z';
  return svgOpen(it, extra, '0 0 72 152') +
    '<defs><clipPath id="ck' + u + '"><path d="' + shape + '"/></clipPath>' +
    '<linearGradient id="bgl' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + sh + '"/><stop offset=".35" stop-color="' + hi + '"/><stop offset=".75" stop-color="' + c + '"/><stop offset="1" stop-color="' + sh + '"/></linearGradient></defs>' +
    '<ellipse cx="36" cy="147" rx="26" ry="3.5" fill="#000" opacity=".32"/>' +
    '<path d="' + shape + '" fill="#FFFFFF" fill-opacity=".12"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><rect x="8" y="56" width="56" height="92" fill="url(#bgl' + u + ')"/><rect x="8" y="56" width="56" height="4" fill="#fff" opacity=".35"/></g></g>' +
    '<path d="' + shape + '" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"/>' +
    '<path d="M20 66 V126" stroke="#fff" stroke-opacity=".55" stroke-width="2.6" stroke-linecap="round"/>' +
    '<rect x="27" y="4" width="18" height="11" rx="3" fill="' + dk + '"/><rect x="27" y="4" width="18" height="3" rx="1.5" fill="#fff" opacity=".25"/>' +
    plate(16, 84, 40, 26, it.tag || it.name, 7) +
    spills(c, [[24, 30], [48, 30]]) +
    '</svg>';
}

function canSVG(it, u, extra) {
  var c = it.color, sh = shade(c, -30), hi = shade(c, 20);
  var body = 'M12 22 V98 A33 7 0 0 0 78 98 V22 Z';
  return svgOpen(it, extra, '0 0 90 110') +
    '<defs><linearGradient id="cg' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#8E98A4"/><stop offset=".3" stop-color="#F4F6F8"/><stop offset=".6" stop-color="#B3BBC4"/><stop offset="1" stop-color="#5E6773"/></linearGradient>' +
    '<linearGradient id="cc' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + sh + '"/><stop offset=".4" stop-color="' + hi + '"/><stop offset="1" stop-color="' + sh + '"/></linearGradient>' +
    '<clipPath id="ck' + u + '"><rect x="26" y="28" width="38" height="40" rx="5"/></clipPath></defs>' +
    '<ellipse cx="45" cy="104" rx="36" ry="3.5" fill="#000" opacity=".32"/>' +
    '<path d="' + body + '" fill="url(#cg' + u + ')"/>' +
    '<rect x="26" y="28" width="38" height="40" rx="5" fill="#FFF7E0"/>' +
    '<g clip-path="url(#ck' + u + ')"><g class="lvl" data-role="grain"><rect x="24" y="26" width="42" height="44" fill="url(#cc' + u + ')"/><rect x="24" y="26" width="42" height="3" fill="#fff" opacity=".4"/></g></g>' +
    '<rect x="26" y="28" width="38" height="40" rx="5" fill="none" stroke="#E9EDF1" stroke-width="1.2"/>' +
    '<path d="M16 26 V92" stroke="#fff" stroke-opacity=".55" stroke-width="2.4" stroke-linecap="round"/>' +
    plate(16, 74, 58, 20, it.tag || it.name, 7.5) +
    '<ellipse cx="45" cy="22" rx="33" ry="7" fill="#D9DFE6" stroke="#9AA4AF" stroke-width=".8"/>' +
    '<ellipse cx="45" cy="22" rx="20" ry="3.5" fill="none" stroke="#9AA4AF" stroke-width=".6" opacity=".7"/>' +
    '</svg>';
}

function crateSVG(it, u, extra) {
  var c = it.color, wood = '#C99A60', wd = '#8E5F33', bottles = '';
  for (var i = 0; i < 6; i++) {
    var bx = 12 + i * 17;
    bottles += '<g class="egg" data-i="' + i + '" style="transform:scale(0)"><rect x="' + bx + '" y="22" width="13" height="40" rx="4" fill="' + c + '" stroke="#5C8FBA" stroke-width=".8"/><rect x="' + (bx + 4) + '" y="16" width="5" height="7" rx="1.5" fill="#3A6E9C"/><rect x="' + (bx + 2) + '" y="32" width="9" height="12" rx="2" fill="#fff" opacity=".85"/></g>';
  }
  return svgOpen(it, extra, '0 0 118 96') +
    '<ellipse cx="59" cy="92" rx="52" ry="3.5" fill="#000" opacity=".3"/>' + bottles +
    '<rect x="4" y="44" width="110" height="46" rx="4" fill="' + wood + '" stroke="' + wd + '" stroke-width="1.2"/>' +
    '<path d="M4 56 H114 M4 70 H114 M4 80 H114" stroke="' + wd + '" stroke-width="1" opacity=".5"/>' +
    '<rect x="4" y="44" width="110" height="3" rx="1.5" fill="#fff" opacity=".25"/>' +
    plate(30, 60, 58, 14, it.tag || it.name, 7.5) +
    '</svg>';
}

// round 17: a printed carton (standing or lying flat) with the contents showing as a level gauge, a stack of rolls, a pot or a tray
function boxSVG(it, u, extra) {
  var c = it.color, flat = it.shape === 'flat';
  return svgOpen(it, extra, '0 0 110 130') +
    '<defs><linearGradient id="bx' + u + '" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="' + shade(c, -18) + '"/><stop offset=".45" stop-color="' + shade(c, 8) + '"/><stop offset="1" stop-color="' + shade(c, -26) + '"/></linearGradient></defs>' +
    '<ellipse cx="55" cy="124" rx="44" ry="4" fill="#000" opacity=".3"/>' +
    (flat ? '<path d="M10 54 L22 36 H98 L104 54 V112 H10 Z" fill="url(#bx' + u + ')" stroke="' + shade(c, -40) + '" stroke-width="1.2"/><path d="M10 54 H104" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>' :
      '<path d="M22 24 L30 16 H92 L98 24 V118 H22 Z" fill="url(#bx' + u + ')" stroke="' + shade(c, -40) + '" stroke-width="1.2"/><path d="M22 24 H98" stroke="#fff" stroke-opacity=".4" stroke-width="2"/>') +
    '<g data-role="grain"></g>' +
    plate(flat ? 20 : 30, flat ? 66 : 54, flat ? 70 : 50, flat ? 26 : 30, it.name, 8.5) +
    '<rect x="' + (flat ? 20 : 30) + '" y="' + (flat ? 98 : 96) + '" width="' + (flat ? 70 : 50) + '" height="6" rx="3" fill="#fff" opacity=".4"/>' +
    '</svg>';
}
function rollSVG(it, u, extra) {
  var c = it.color, rs = '', i;
  for (i = 0; i < 6; i++) {
    var rx = 10 + (i % 3) * 32, ry = 22 + Math.floor(i / 3) * 40;
    rs += '<g class="egg" data-i="' + i + '" style="transform:scale(0)"><rect x="' + rx + '" y="' + ry + '" width="30" height="34" rx="5" fill="' + shade(c, -6) + '" stroke="' + shade(c, -40) + '" stroke-width="1"/>' +
      '<ellipse cx="' + (rx + 15) + '" cy="' + (ry + 6) + '" rx="12" ry="4" fill="' + shade(c, 24) + '"/><ellipse cx="' + (rx + 15) + '" cy="' + (ry + 6) + '" rx="5" ry="1.8" fill="#6B5A44"/>' +
      '<rect x="' + (rx + 4) + '" y="' + (ry + 14) + '" width="22" height="10" rx="2" fill="#FFF8E6" opacity=".8"/></g>';
  }
  return svgOpen(it, extra, '0 0 110 96') + '<ellipse cx="55" cy="92" rx="46" ry="3.5" fill="#000" opacity=".3"/>' + rs + plate(18, 80, 74, 14, it.name, 7.5) + '</svg>';
}
function potSVG(it, u, extra) {
  var c = it.color, tray = it.shape === 'tray';
  return svgOpen(it, extra, '0 0 110 110') + '<ellipse cx="55" cy="102" rx="42" ry="4" fill="#000" opacity=".3"/>' +
    (tray ? '<path d="M14 62 L24 50 H86 L96 62 V84 H14 Z" fill="' + shade(c, -6) + '" stroke="' + shade(c, -40) + '" stroke-width="1.2"/><path d="M20 62 H90" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><path d="M14 74 L24 62 H86 L96 74 V96 H14 Z" fill="' + c + '" stroke="' + shade(c, -40) + '" stroke-width="1.2"/>' :
      '<path d="M22 44 H88 V86 Q88 94 80 94 H30 Q22 94 22 86 Z" fill="' + c + '" stroke="' + shade(c, -40) + '" stroke-width="1.2"/><rect x="18" y="38" width="74" height="9" rx="4" fill="' + shade(c, 18) + '"/><rect x="2" y="52" width="20" height="7" rx="3" fill="#3A2A1E"/><rect x="88" y="52" width="20" height="7" rx="3" fill="#3A2A1E"/><rect x="48" y="30" width="14" height="9" rx="4" fill="#3A2A1E"/>') +
    '<g data-role="grain"></g>' + plate(26, 64, 58, 18, it.name, 8) + '</svg>';
}
function buildSVG(it, u, extra) {
  if (it.shape === 'box' || it.shape === 'flat') return boxSVG(it, u, extra);
  if (it.shape === 'roll') return rollSVG(it, u, extra);
  if (it.shape === 'pot' || it.shape === 'tray') return potSVG(it, u, extra);
  if (it.group === 'small' && it.type !== 'bag') return drawerSVG(it, u, extra);
  switch (it.type) {
    case 'jar': return it.group === 'small' ? drawerSVG(it, u, extra) : jarSVG(it, u, extra);
    case 'tin': return tinSVG(it, u, extra);
    case 'eggs': return eggsSVG(it, u, extra);
    case 'meat': return meatSVG(it, u, extra);
    case 'herb': return herbSVG(it, u, extra);
    case 'jug': return jugSVG(it, u, extra);
    case 'tub': return tubSVG(it, u, extra);
    case 'block': return blockSVG(it, u, extra);
    case 'bin': return binSVG(it, u, extra);
    case 'bag': return bagSVG(it, u, extra);
    case 'sack': return sackSVG(it, u, extra);
    case 'bottle': return bottleSVG(it, u, extra);
    case 'can': return canSVG(it, u, extra);
    case 'crate': return crateSVG(it, u, extra);
  }
  return '';
}
