/* Anonymous engagement tracker for the ICF Learning Lab.
   Counts ENGAGED time only: the tab is visible and focused AND a real (trusted) click, key, wheel, touch or
   pointer movement happened in the last 60 seconds. An idle open tab adds nothing.
   Stored per day (IST) under a random browser ID: seconds engaged, seconds per session and tab, seconds by hour,
   and counts of case checks, first solves and concept-check answers. No names, no answers, no IP addresses.
   Writes go to the Firebase Realtime Database REST API; the database rules cap every write. */
(function () {
  'use strict';
  var DB = 'https://icf-lab-iimu-default-rtdb.asia-southeast1.firebasedatabase.app';
  var IDLE = 60000, FLUSH = 60000, MIN_EVENTS = 3;
  var ls = function (k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  var params = new URLSearchParams(location.search);
  if (params.has('nostats')) ls('icf-stats-off', '1');
  // only the live site counts (local copies and previews do not), unless a test flag is set
  var live = location.hostname === 'prateeksharma-jpg.github.io' || ls('icf-stats-test') === '1';
  var ua = navigator.userAgent || '';
  var botLike = navigator.webdriver === true || /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|phantom|puppeteer|playwright|selenium/i.test(ua);
  if (!live || botLike || ls('icf-stats-off') === '1' || !window.fetch) return;

  var vid = ls('icf-vid');
  if (!vid || !/^[a-z0-9]{16}$/.test(vid)) {
    var a = new Uint8Array(16); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : a.forEach(function (_, i) { a[i] = Math.random() * 256; });
    vid = Array.prototype.map.call(a, function (b) { return 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]; }).join('');
    ls('icf-vid', vid);
  }
  var IST = function () { return new Date(Date.now() + 5.5 * 3600e3); };
  var dayKey = function () { return IST().toISOString().slice(0, 10); };
  var hourKey = function () { var h = IST().getUTCHours(); return 'h' + (h < 10 ? '0' : '') + h; };

  var events = 0, types = {}, human = false, lastInput = 0, buf = {}, bufDay = dayKey(), registered = ls('icf-vreg') === vid;
  function onInput(e) {
    if (!e.isTrusted) return;                 // synthetic events from scripts never count
    var now = Date.now();
    if (e.type === 'pointermove' && now - lastInput < 2000) { lastInput = now; return; }
    lastInput = now; events++; types[e.type] = 1;
    if (!human && events >= MIN_EVENTS && Object.keys(types).length >= 2) { human = true; register(); }
  }
  ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart'].forEach(function (t) { addEventListener(t, onInput, { passive: true, capture: true }); });

  function where() {
    var m = (document.title.match(/Session (\d+)/) || [])[1], tb = document.querySelector('.tab.active');
    var tab = tb && tb.dataset.tab ? tb.dataset.tab.replace(/[^a-z]/g, '').slice(0, 16) : '';
    return m ? { s: 's' + m, st: tab.length >= 2 ? 's' + m + '_' + tab : null } : null;
  }
  function add(k, n) { buf[k] = (buf[k] || 0) + n; }
  setInterval(function () {
    var now = Date.now();
    if (!human || document.visibilityState !== 'visible' || !document.hasFocus() || now - lastInput > IDLE) return;
    var d = dayKey(); if (d !== bufDay) { flush(); bufDay = d; }
    add('t', 1); add(hourKey(), 1);
    var w = where(); if (w) { add(w.s, 1); if (w.st) add(w.st, 1); }
    if (buf.t >= 140) flush();
  }, 1000);
  addEventListener('icf:act', function (e) { if (human && /^(ck|sv|mq)$/.test(e.detail)) { add(e.detail, 1); if (buf[e.detail] >= 25) flush(); } });

  function register() {
    if (registered) return;
    var body = { f: dayKey(), m: /Mobi|Android|iPhone|iPad/i.test(ua) || (navigator.maxTouchPoints > 1 && innerWidth < 900) ? 1 : 0 };
    fetch(DB + '/u/' + vid + '.json', { method: 'PUT', body: JSON.stringify(body), keepalive: true })
      .then(function (r) { if (r.ok || r.status === 401) { registered = true; ls('icf-vreg', vid); } }).catch(function () {});
  }
  function flush() {
    var keys = Object.keys(buf); if (!keys.length) return;
    var body = {}; keys.forEach(function (k) { body[k] = { '.sv': { increment: buf[k] } }; });
    var url = DB + '/d/' + bufDay + '/' + vid + '.json';
    buf = {};
    fetch(url, { method: 'PATCH', body: JSON.stringify(body), keepalive: true }).catch(function () {});
  }
  setInterval(flush, FLUSH);
  if (ls('icf-stats-test') === '1') window.__icfTrack = function () { return { vid: vid, human: human, events: events, idleFor: Date.now() - lastInput, visible: document.visibilityState, focus: document.hasFocus(), buf: JSON.parse(JSON.stringify(buf)), flush: flush }; };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  addEventListener('pagehide', flush);
})();
