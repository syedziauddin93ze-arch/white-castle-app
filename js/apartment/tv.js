'use strict';
(function () {
  var KEY = 'wc-apt-tv';
  var STYLE_ID = 'aptTvCss';
  var ID_RE = /^[A-Za-z0-9_-]{11}$/;
  var CHAN_RE = /^UC[A-Za-z0-9_-]{22}$/;
  var REJECT_MSG = 'That does not look like a YouTube link.';
  var HANDLE_MSG = 'Handle links cannot be embedded. Open the channel, copy the live video link, and paste that.';

  var CSS = [
    '.apt-tv{background:#fffaf0;color:#3a2614;border:1px solid #b88a2e;border-radius:12px;padding:16px;line-height:1.45;box-sizing:border-box;}',
    '.apt-tv *,.apt-tv *::before,.apt-tv *::after{box-sizing:border-box;}',
    '.apt-tv-title{margin:0 0 8px;font-size:1.25rem;color:#3a2614;}',
    '.apt-tv-help{margin:0 0 12px;font-size:0.95rem;color:#3a2614;}',
    '.apt-tv-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;}',
    '.apt-tv-input{flex:1 1 220px;min-height:44px;padding:10px 12px;border:1px solid #b88a2e;border-radius:12px;background:#ffffff;color:#3a2614;font:inherit;font-size:16px;}',
    '.apt-tv-input:focus{outline:3px solid #b88a2e;outline-offset:1px;}',
    '.apt-tv-btn{min-height:44px;min-width:44px;padding:10px 16px;border-radius:12px;border:2px solid #b88a2e;background:#fffaf0;color:#3a2614;font:inherit;font-weight:600;cursor:pointer;}',
    '.apt-tv-play{background:#b88a2e;}',
    '.apt-tv-btn:focus-visible{outline:3px solid #b88a2e;outline-offset:2px;}',
    '.apt-tv-msg{min-height:1.2em;margin:8px 0 0;font-size:0.95rem;font-weight:600;color:#3a2614;}',
    '.apt-tv-frame{position:relative;width:100%;padding-top:56.25%;margin-top:12px;border-radius:12px;overflow:hidden;background:#3a2614;}',
    '.apt-tv-frame iframe{position:absolute;top:0;left:0;width:100%;height:100%;border:0;}',
    '.apt-tv-open{margin:10px 0 0;font-size:0.95rem;}',
    '.apt-tv-link{display:inline-flex;align-items:center;min-height:44px;padding:0 4px;color:#3a2614;font-weight:600;text-decoration:underline;text-decoration-color:#b88a2e;text-decoration-thickness:2px;text-underline-offset:3px;}',
    '.apt-tv-link:focus-visible{outline:3px solid #b88a2e;outline-offset:2px;}',
    '.apt-tv-note{margin:12px 0 0;font-size:0.85rem;color:#3a2614;}'
  ].join('\n');

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function injectCss() {
    if (document.getElementById(STYLE_ID)) return;
    var st = document.createElement('style');
    st.id = STYLE_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function readStore() {
    try { return window.localStorage.getItem(KEY) || ''; } catch (e) { return ''; }
  }

  function writeStore(v) {
    try { window.localStorage.setItem(KEY, v); } catch (e) { /* storage unavailable */ }
  }

  function removeStore() {
    try { window.localStorage.removeItem(KEY); } catch (e) { /* storage unavailable */ }
  }

  // Returns {kind:'video', id}, {kind:'channel', id}, {kind:'handle'} or null.
  function parse(raw) {
    var s = String(raw || '').trim();
    if (!s) return null;
    if (ID_RE.test(s)) return { kind: 'video', id: s };

    var u;
    try {
      u = new URL(/^[a-z][a-z0-9+.\-]*:\/\//i.test(s) ? s : 'https://' + s);
    } catch (e) {
      return null;
    }
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;

    var host = u.hostname.toLowerCase().replace(/^(www|m)\./, '');
    var parts = u.pathname.split('/').filter(Boolean);
    var first = parts[0] || '';
    var id;

    if (host === 'youtu.be') {
      id = first;
      return ID_RE.test(id) ? { kind: 'video', id: id } : null;
    }
    if (host !== 'youtube.com') return null;

    if (first.charAt(0) === '@') return { kind: 'handle' };

    if (first === 'watch') {
      id = u.searchParams.get('v') || '';
      return ID_RE.test(id) ? { kind: 'video', id: id } : null;
    }
    if (first === 'live' || first === 'embed') {
      id = parts[1] || '';
      return ID_RE.test(id) ? { kind: 'video', id: id } : null;
    }
    if (first === 'channel') {
      id = parts[1] || '';
      return CHAN_RE.test(id) ? { kind: 'channel', id: id } : null;
    }
    return null;
  }

  function embedSrc(t) {
    if (t.kind === 'channel') {
      return 'https://www.youtube-nocookie.com/embed/live_stream?channel=' + t.id +
        '&mute=1&playsinline=1&autoplay=0';
    }
    return 'https://www.youtube-nocookie.com/embed/' + t.id +
      '?mute=1&playsinline=1&autoplay=0&rel=0';
  }

  function openUrl(t) {
    if (t.kind === 'channel') return 'https://www.youtube.com/channel/' + t.id + '/live';
    return 'https://www.youtube.com/watch?v=' + t.id;
  }

  var APT = window.APT = window.APT || {};
  APT.modules = APT.modules || {};

  APT.modules.tv = function (host, zone) {
    if (!host || !host.appendChild) return;
    injectCss();

    var root = el('div', 'apt-tv');
    var title = el('h3', 'apt-tv-title', 'Live TV (muted)');
    var help = el('p', 'apt-tv-help',
      'Paste a YouTube live link or video ID. Live playback works best in the installed app and is muted until you unmute it in the player.');

    var controls = el('div', 'apt-tv-controls');
    var input = el('input', 'apt-tv-input');
    input.type = 'text';
    input.placeholder = 'YouTube live link or ID';
    input.setAttribute('aria-label', 'YouTube live link or ID');
    input.autocomplete = 'off';
    input.spellcheck = false;

    var playBtn = el('button', 'apt-tv-btn apt-tv-play', 'Play muted');
    playBtn.type = 'button';
    var removeBtn = el('button', 'apt-tv-btn apt-tv-remove', 'Remove');
    removeBtn.type = 'button';

    controls.appendChild(input);
    controls.appendChild(playBtn);
    controls.appendChild(removeBtn);

    var msg = el('p', 'apt-tv-msg');
    msg.setAttribute('role', 'status');
    var player = el('div', 'apt-tv-player');
    var note = el('p', 'apt-tv-note',
      'If the video stays black here, use Open in YouTube. Live streams from some channels block embedding.');

    root.appendChild(title);
    root.appendChild(help);
    root.appendChild(controls);
    root.appendChild(msg);
    root.appendChild(player);
    root.appendChild(note);
    host.appendChild(root);

    var saved = readStore();
    if (saved) input.value = saved;

    function setMsg(t) {
      msg.textContent = t || '';
    }

    function clearPlayer() {
      var frames = player.querySelectorAll('iframe');
      for (var i = 0; i < frames.length; i++) {
        frames[i].src = 'about:blank';
      }
      while (player.firstChild) player.removeChild(player.firstChild);
    }

    function showPlayer(t) {
      clearPlayer();

      var wrap = el('div', 'apt-tv-frame');
      var iframe = document.createElement('iframe');
      iframe.setAttribute('title', 'Live TV');
      iframe.setAttribute('allow', 'autoplay; encrypted-media; picture-in-picture');
      iframe.setAttribute('allowfullscreen', '');
      iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      iframe.src = embedSrc(t);
      wrap.appendChild(iframe);

      var openP = el('p', 'apt-tv-open');
      var link = el('a', 'apt-tv-link', 'Open in YouTube');
      link.href = openUrl(t);
      link.target = '_blank';
      link.setAttribute('rel', 'noopener noreferrer');
      openP.appendChild(link);

      player.appendChild(wrap);
      player.appendChild(openP);
    }

    function play() {
      var raw = input.value.trim();
      var t = parse(raw);
      if (!t) {
        setMsg(REJECT_MSG);
        return;
      }
      if (t.kind === 'handle') {
        setMsg(HANDLE_MSG);
        return;
      }
      setMsg('');
      writeStore(raw);
      showPlayer(t);
    }

    playBtn.addEventListener('click', play);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        play();
      }
    });
    removeBtn.addEventListener('click', function () {
      removeStore();
      input.value = '';
      clearPlayer();
      setMsg('');
    });
  };
})();
