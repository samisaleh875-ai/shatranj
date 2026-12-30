/* ساعة شطرنج — تعمل بالكامل في المتصفح، بلا حساب وبلا إنترنت. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  var elW = $('ckW'), elB = $('ckB'), tW = $('ckWTime'), tB = $('ckBTime');
  if (!elW || !elB) return;
  var incW = $('ckWInc'), incB = $('ckBInc'), msg = $('ckMsg');
  var btnStart = $('ckStart'), btnPause = $('ckPause'), btnReset = $('ckReset'), btnFlip = $('ckFlip');
  var btnFs = $('ckFs');
  var elMode = $('ckMode');
  var elSound = $('ckSound');
  var elVibe = $('ckVibe');

  var baseMs = 5 * 60000, incMs = 3000;
  var mode = 'fischer';
  var ms = { w: baseMs, b: baseMs };
  var side = null;
  var paused = false;
  var last = 0;
  var raf = null;
  var over = false;
  var you = 'w';
  var beeped = { w: false, b: false };
  var wakeLock = null;
  var moveStarted = 0;
  var delayLeft = 0;
  var soundOn = true;
  var vibeOn = false;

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

  function modeLabel() {
    if (mode === 'bronstein') return L('برونشتاين ', 'Bronstein ');
    if (mode === 'delay') return L('تأخير ', 'Delay ');
    return '+';
  }

  function labels() {
    var youColor = L(you === 'w' ? 'الأبيض' : 'الأسود', you === 'w' ? 'White' : 'Black');
    var oppColor = L(you === 'w' ? 'الأسود' : 'الأبيض', you === 'w' ? 'Black' : 'White');
    $('ckWName').innerHTML = L('أنت ', 'You ') + '<span class="ck-color">' + youColor + '</span>';
    $('ckBName').innerHTML = L('الخصم ', 'Opponent ') + '<span class="ck-color">' + oppColor + '</span>';
    var txt = mode === 'fischer' ? ('+' + Math.round(incMs / 1000)) : (modeLabel() + Math.round(incMs / 1000) + L(' ث', 's'));
    incW.innerHTML = '<bdi dir="ltr">' + txt + '</bdi>';
    incB.innerHTML = '<bdi dir="ltr">' + txt + '</bdi>';
  }

  function beep(freq, dur) {
    if (!soundOn) return;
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

  function vibrate() {
    if (!vibeOn) return;
    try { if (navigator.vibrate) navigator.vibrate([180, 80, 180]); } catch (e) {}
  }

  function flagAlert() {
    beep(440, 500);
    vibrate();
  }

  function loop() {
    if (!side || paused) { raf = null; return; }
    var now = performance.now();
    var dt = now - last;
    last = now;
    if (mode === 'delay' && delayLeft > 0) {
      delayLeft -= dt;
      if (delayLeft < 0) {
        ms[side] += delayLeft;
        delayLeft = 0;
      }
    } else {
      ms[side] -= dt;
    }
    if (ms[side] <= 0) {
      ms[side] = 0;
      var who = side;
      side = null; over = true;
      msg.textContent = L('انتهى وقت ', 'Time up for ') + (who === you ? L('أنت', 'you') : L('الخصم', 'your opponent')) + L(' — توقفت الساعة.', ' — the clock has stopped.');
      flagAlert();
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

  function applyMoveBonus(prev) {
    if (!prev) return;
    var used = Math.max(0, performance.now() - moveStarted);
    if (mode === 'fischer') ms[prev] += incMs;
    else if (mode === 'bronstein') ms[prev] += Math.min(used, incMs);
    beep(560, 70);
  }

  function startWith(s) {
    if (over) return;
    if (side === s && !paused) return;
    if (side && !paused) applyMoveBonus(side);
    side = s;
    paused = false;
    moveStarted = performance.now();
    delayLeft = mode === 'delay' ? incMs : 0;
    msg.textContent = '';
    btnStart.hidden = true; btnPause.hidden = false;
    paint(); tickStart(); keepAwake();
  }

  function pause() {
    if (!side || paused) return;
    paused = true;
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    btnPause.textContent = L('متابعة', 'Resume');
    msg.textContent = L('الساعة متوقفة مؤقتًا.', 'The clock is paused.');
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
    delayLeft = 0;
    msg.textContent = '';
    btnStart.hidden = false; btnPause.hidden = true; btnPause.textContent = L('إيقاف مؤقت', 'Pause');
    paint(); releaseWake();
  }

  function setBase(min, inc) {
    baseMs = Math.max(1000, Math.round(min * 60000));
    incMs = Math.max(0, Math.round(inc * 1000));
    labels(); reset();
    try { localStorage.setItem('sc_clock', JSON.stringify({ m: min, i: inc, mode: mode, sound: soundOn, vibe: vibeOn })); } catch (e) {}
  }

  function markPresets() {
    var box = $('ckPresets');
    if (!box) return;
    var btns = box.querySelectorAll('button');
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

  function setFullscreen(on) {
    document.body.classList.toggle('ck-fs', !!on);
    if (btnFs) btnFs.textContent = on ? L('إنهاء ملء الشاشة', 'Exit fullscreen') : L('ملء الشاشة', 'Fullscreen');
  }

  function toggleFullscreen() {
    var root = document.documentElement;
    var active = document.fullscreenElement || document.webkitFullscreenElement;
    if (active) {
      var exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) try { exit.call(document); } catch (e) {}
      setFullscreen(false);
      return;
    }
    var req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (req) {
      try {
        var p = req.call(root);
        if (p && p.then) p.then(function () { setFullscreen(true); }).catch(function () { setFullscreen(!document.body.classList.contains('ck-fs')); });
        else setFullscreen(true);
        return;
      } catch (e) {}
    }
    setFullscreen(!document.body.classList.contains('ck-fs'));
  }

  elW.addEventListener('click', function () { startWith(you); });
  elB.addEventListener('click', function () { startWith(you === 'w' ? 'b' : 'w'); });
  btnStart.addEventListener('click', function () { startWith(you); });
  btnPause.addEventListener('click', function () { if (paused) resume(); else pause(); });
  btnReset.addEventListener('click', reset);
  btnFlip.addEventListener('click', function () { you = you === 'w' ? 'b' : 'w'; labels(); reset(); });
  if (btnFs) btnFs.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', function () {
    setFullscreen(!!document.fullscreenElement);
  });
  document.addEventListener('webkitfullscreenchange', function () {
    setFullscreen(!!document.webkitFullscreenElement);
  });

  if (elMode) elMode.addEventListener('change', function () {
    mode = elMode.value === 'bronstein' || elMode.value === 'delay' ? elMode.value : 'fischer';
    labels(); reset();
    try {
      var saved = JSON.parse(localStorage.getItem('sc_clock') || '{}') || {};
      saved.mode = mode;
      localStorage.setItem('sc_clock', JSON.stringify(saved));
    } catch (e) {}
  });
  if (elSound) elSound.addEventListener('change', function () {
    soundOn = !!elSound.checked;
    try {
      var saved = JSON.parse(localStorage.getItem('sc_clock') || '{}') || {};
      saved.sound = soundOn;
      localStorage.setItem('sc_clock', JSON.stringify(saved));
    } catch (e) {}
  });
  if (elVibe) elVibe.addEventListener('change', function () {
    vibeOn = !!elVibe.checked;
    try {
      var saved = JSON.parse(localStorage.getItem('sc_clock') || '{}') || {};
      saved.vibe = vibeOn;
      localStorage.setItem('sc_clock', JSON.stringify(saved));
    } catch (e) {}
  });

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
    if (saved && (saved.mode === 'bronstein' || saved.mode === 'delay' || saved.mode === 'fischer')) mode = saved.mode;
    if (saved && typeof saved.sound === 'boolean') soundOn = saved.sound;
    if (saved && typeof saved.vibe === 'boolean') vibeOn = saved.vibe;
  } catch (e) {}
  if (elMode) elMode.value = mode;
  if (elSound) elSound.checked = soundOn;
  if (elVibe) elVibe.checked = vibeOn;
  labels(); reset(); markPresets();
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && side && !paused) pause();
  });
})();
