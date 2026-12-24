/* ساعة شطرنج — تعمل بالكامل في المتصفح، بلا حساب وبلا إنترنت. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  /* نصوص الواجهة: عربي على الصفحات العربية، إنجليزي على /en/... */
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  var elW = $('ckW'), elB = $('ckB'), tW = $('ckWTime'), tB = $('ckBTime');
  if (!elW || !elB) return;
  var incW = $('ckWInc'), incB = $('ckBInc'), msg = $('ckMsg');
  var btnStart = $('ckStart'), btnPause = $('ckPause'), btnReset = $('ckReset'), btnFlip = $('ckFlip');

  var baseMs = 5 * 60000, incMs = 3000;
  var ms = { w: baseMs, b: baseMs };
  var side = null;
  var paused = false;
  var last = 0;
  var raf = null;
  var over = false;
  var you = 'w';
  var beeped = { w: false, b: false };
  var wakeLock = null;

  function fmt(v) {
    if (v < 0) v = 0;
    if (v < 20000) {
      var total = Math.ceil(v / 100) / 10;
      var s = Math.floor(total);
      var d = Math.round((total - s) * 10);
      if (d === 10) { s += 1; d = 0; }
      return s + '.' + d;
    }
    var sec = Math.ceil(v / 1000);
    var m = Math.floor(sec / 60);
    var r = sec % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  function paint() {
    tW.textContent = fmt(ms.w);
    tB.textContent = fmt(ms.b);
    elW.classList.toggle('on', side === 'w');
    elB.classList.toggle('on', side === 'b');
    elW.classList.toggle('low', ms.w < 20000 && ms.w > 0);
    elB.classList.toggle('low', ms.b < 20000 && ms.b > 0);
    elW.classList.toggle('flag', ms.w <= 0);
    elB.classList.toggle('flag', ms.b <= 0);
    elW.setAttribute('aria-pressed', String(side === 'w'));
    elB.setAttribute('aria-pressed', String(side === 'b'));
  }

  function labels() {
    var youColor = L(you === 'w' ? 'الأبيض' : 'الأسود', you === 'w' ? 'White' : 'Black');
    var oppColor = L(you === 'w' ? 'الأسود' : 'الأبيض', you === 'w' ? 'Black' : 'White');
    $('ckWName').innerHTML = L('أنت ', 'You ') + '<span class="ck-color">' + youColor + '</span>';
    $('ckBName').innerHTML = L('الخصم ', 'Opponent ') + '<span class="ck-color">' + oppColor + '</span>';
    var txt = '+' + Math.round(incMs / 1000);
    incW.innerHTML = '<bdi dir="ltr">' + txt + '</bdi>';
    incB.innerHTML = '<bdi dir="ltr">' + txt + '</bdi>';
  }

  function beep(freq, dur) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ctx = window.__ckCtx || (window.__ckCtx = new AC());
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = freq || 880;
      o.type = 'sine';
      g.gain.value = 0.08;
      o.connect(g); g.connect(ctx.destination);
      o.start();
      setTimeout(function () { try { o.stop(); } catch (e) {} }, dur || 140);
    } catch (e) {}
  }

  function loop() {
    if (!side || paused) { raf = null; return; }
    var now = performance.now();
    var dt = now - last;
    last = now;
    ms[side] -= dt;
    if (ms[side] <= 0) {
      ms[side] = 0;
      var who = side;
      side = null; over = true;
      msg.textContent = L('انتهى وقت ', 'Time up for ') + (who === you ? L('أنت', 'you') : L('الخصم', 'your opponent')) + L(' — الساعة وقفت.', ' — the clock has stopped.');
      beep(440, 500);
      paint(); releaseWake();
      btnStart.hidden = false; btnPause.hidden = true;
      raf = null;
      return;
    }
    if (ms[side] < 10000 && !beeped[side]) { beeped[side] = true; beep(760, 120); }
    paint();
    raf = requestAnimationFrame(loop);
  }

  function tickStart() {
    last = performance.now();
    if (!raf) raf = requestAnimationFrame(loop);
  }

  function startWith(s) {
    if (over) return;
    if (side === s && !paused) return;
    if (side && !paused) {
      ms[side] += incMs;
      beep(560, 70);
    }
    side = s;
    paused = false;
    msg.textContent = '';
    btnStart.hidden = true; btnPause.hidden = false;
    paint(); tickStart(); keepAwake();
  }

  function pause() {
    if (!side || paused) return;
    paused = true;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    btnPause.textContent = L('كمّل', 'Resume');
    msg.textContent = L('الساعة واقفة مؤقتًا.', 'The clock is paused.');
    releaseWake();
  }
  function resume() {
    if (!side || !paused) return;
    paused = false;
    btnPause.textContent = L('إيقاف مؤقت', 'Pause');
    msg.textContent = '';
    tickStart(); keepAwake();
  }

  function reset() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    side = null; paused = false; over = false;
    ms.w = baseMs; ms.b = baseMs;
    beeped.w = false; beeped.b = false;
    msg.textContent = '';
    btnStart.hidden = false; btnPause.hidden = true; btnPause.textContent = L('إيقاف مؤقت', 'Pause');
    paint(); releaseWake();
  }

  function setBase(min, inc) {
    baseMs = Math.max(1000, Math.round(min * 60000));
    incMs = Math.max(0, Math.round(inc * 1000));
    labels(); reset();
    try { localStorage.setItem('sc_clock', JSON.stringify({ m: min, i: inc })); } catch (e) {}
  }

  function markPresets() {
    var btns = $('ckPresets').querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var m = +btns[i].getAttribute('data-m'), inc = +btns[i].getAttribute('data-i');
      btns[i].classList.toggle('on', m * 60000 === baseMs && inc * 1000 === incMs);
    }
  }

  function keepAwake() {
    try {
      if (navigator.wakeLock && !wakeLock) {
        navigator.wakeLock.request('screen').then(function (l) { wakeLock = l; }).catch(function () {});
      }
    } catch (e) {}
  }
  function releaseWake() {
    try { if (wakeLock) { wakeLock.release(); wakeLock = null; } } catch (e) {}
  }

  elW.addEventListener('click', function () { startWith(you); });
  elB.addEventListener('click', function () { startWith(you === 'w' ? 'b' : 'w'); });
  btnStart.addEventListener('click', function () { startWith(you); });
  btnPause.addEventListener('click', function () { if (paused) resume(); else pause(); });
  btnReset.addEventListener('click', reset);
  btnFlip.addEventListener('click', function () { you = you === 'w' ? 'b' : 'w'; labels(); reset(); });
  $('ckPresets').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    setBase(+b.getAttribute('data-m'), +b.getAttribute('data-i'));
    markPresets();
  });
  $('ckApply').addEventListener('click', function () {
    var m = Math.min(120, Math.max(1, Math.round(+$('ckMin').value || 5)));
    var inc = Math.min(60, Math.max(0, Math.round(+$('ckIncS').value || 0)));
    $('ckMin').value = m; $('ckIncS').value = inc;
    setBase(m, inc); markPresets();
  });
  document.addEventListener('keydown', function (e) {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    if (e.code === 'Space') { e.preventDefault(); if (!side) startWith(you); else if (paused) resume(); else pause(); }
    if (e.key === 'a' || e.key === 'A') startWith('w');
    if (e.key === 'l' || e.key === 'L') startWith('b');
  });

  try {
    var saved = JSON.parse(localStorage.getItem('sc_clock') || 'null');
    if (saved && saved.m) {
      baseMs = saved.m * 60000; incMs = (saved.i || 0) * 1000;
      $('ckMin').value = saved.m; $('ckIncS').value = saved.i || 0;
    }
  } catch (e) {}
  labels(); reset(); markPresets();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && side && !paused) pause();
  });
})();
