/* sound.js — أصوات الموقع. كلها متولدة جوه المتصفح بـWeb Audio (oscillator + envelope).
   مفيش أي ملف صوت. الكتم بيتحفظ في localStorage وبيظهر زراره في الهيدر. */
(function (global) {
  'use strict';
  var KEY = 'sc_sound';
  var ctx = null, master = null, muted = false, unlocked = false, lastPlay = {}, log = [];
  try { muted = localStorage.getItem(KEY) === 'off'; } catch (e) {}

  // وصف كل صوت: نغمات {t: وقت البداية بالثانية, d: المدة, f: التردد، f2: تردد النهاية، w: الشكل، v: العلو}
  var SOUNDS = {
    click: [{ t: 0, d: 0.035, f: 1500, f2: 1100, w: 'sine', v: 0.35 }],
    move:  [{ t: 0, d: 0.09, f: 430, f2: 250, w: 'triangle', v: 0.9 }, { t: 0, d: 0.04, f: 1100, f2: 700, w: 'sine', v: 0.25 }],
    capture: [{ t: 0, d: 0.13, f: 210, f2: 90, w: 'sawtooth', v: 0.55 }, { t: 0, d: 0.1, f: 520, f2: 220, w: 'triangle', v: 0.7 }, { t: 0.05, d: 0.08, f: 330, f2: 160, w: 'square', v: 0.25 }],
    check: [{ t: 0, d: 0.1, f: 880, f2: 880, w: 'sine', v: 0.8 }, { t: 0.11, d: 0.16, f: 1175, f2: 1175, w: 'sine', v: 0.8 }],
    end: [{ t: 0, d: 0.14, f: 620, f2: 480, w: 'triangle', v: 0.85 }],
    good: [{ t: 0, d: 0.08, f: 660, f2: 660, w: 'sine', v: 0.6 }, { t: 0.08, d: 0.14, f: 990, f2: 990, w: 'sine', v: 0.6 }],
    bad: [{ t: 0, d: 0.18, f: 150, f2: 110, w: 'square', v: 0.35 }]
  };

  // يبني الصوت على أي سياق (حقيقي أو Offline للاختبار). بيرجع آخر وقت انتهاء.
  function synth(ac, dest, name, at) {
    var spec = SOUNDS[name]; if (!spec) return 0;
    var end = 0;
    spec.forEach(function (n) {
      var o = ac.createOscillator(), g = ac.createGain(), s = at + n.t, e = s + n.d;
      o.type = n.w;
      o.frequency.setValueAtTime(n.f, s);
      if (n.f2 !== n.f) o.frequency.exponentialRampToValueAtTime(n.f2, e);
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(Math.max(n.v, 0.0002), s + 0.006);   // هجوم سريع
      g.gain.exponentialRampToValueAtTime(0.0001, e);                           // اضمحلال
      o.connect(g); g.connect(dest);
      o.start(s); o.stop(e + 0.02);
      if (e > end) end = e;
    });
    return end;
  }

  function ensure() {
    if (ctx) return ctx;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.22;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6000;
    master.connect(lp); lp.connect(ctx.destination);
    return ctx;
  }

  function play(name) {
    if (muted || !SOUNDS[name]) return;
    var now = Date.now();
    if (lastPlay[name] && now - lastPlay[name] < 60) return;
    if (name === 'end' && lastPlay.end && now - lastPlay.end < 800) return;      // مات + نهاية = صوت واحد
    if (name === 'move' && lastPlay.capture && now - lastPlay.capture < 60) return;
    lastPlay[name] = now;
    log.push(name); if (log.length > 200) log.shift();
    if (!unlocked) return;                         // المتصفح مانع الصوت قبل أول تفاعل
    var ac = ensure(); if (!ac) return;
    if (ac.state === 'suspended') ac.resume();
    synth(ac, master, name, ac.currentTime + 0.005);
  }

  function setMuted(m) {
    muted = !!m;
    try { localStorage.setItem(KEY, muted ? 'off' : 'on'); } catch (e) {}
    if (master) master.gain.value = muted ? 0 : 0.22;
    paintBtn();
    if (!muted) { play('click'); }
  }

  // أول تفاعل من المستخدم يفتح الصوت
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    var ac = ensure(); if (ac && ac.state === 'suspended') ac.resume();
  }
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { once: false, passive: true, capture: true });
  });

  // صوت الضغط على أي زرار (ما عدا الرقعة نفسها)
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b || b.id === 'soundBtn' || b.closest('.board, .cd-bd')) return;
    setTimeout(function () {                      // لو الضغطة عملت نقلة، صوت النقلة كفاية
      var n = Date.now();
      if ((n - (lastPlay.move || 0)) < 150 || (n - (lastPlay.capture || 0)) < 150 || (n - (lastPlay.check || 0)) < 150 || (n - (lastPlay.end || 0)) < 150 || (n - (lastPlay.good || 0)) < 150 || (n - (lastPlay.bad || 0)) < 150) return;
      play('click');
    }, 30);
  }, true);

  // ---- زرار الكتم في الهيدر ----
  var ON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>';
  var OFF = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  function paintBtn() {
    var b = document.getElementById('soundBtn'); if (!b) return;
    b.innerHTML = muted ? OFF : ON;
    b.setAttribute('aria-pressed', String(muted));
    var enSound = (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
    b.setAttribute('aria-label', muted ? (enSound ? 'Unmute sounds' : 'شغّل الأصوات') : (enSound ? 'Mute sounds' : 'اكتم الأصوات'));
    b.title = muted ? (enSound ? 'Sounds are muted. Click to unmute' : 'الأصوات مكتومة. اضغط للتشغيل') : (enSound ? 'Click to mute sounds' : 'اضغط لكتم الأصوات');
  }
  function mount() {
    var bar = document.querySelector('header.site .bar');
    if (!bar || document.getElementById('soundBtn')) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'soundBtn'; b.className = 'themebtn';
    var ref = document.getElementById('themeBtn') || bar.querySelector('.navtoggle');
    if (ref) bar.insertBefore(b, ref); else bar.appendChild(b);
    b.addEventListener('click', function () { unlock(); setMuted(!muted); });
    paintBtn();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  setTimeout(mount, 400);   // لو الهيدر اتبنى متأخر

  // ---- ربط الرقعة: بيتعرف على النقلة من تغيّر مربعات قليلة ----
  function onBoard(board, pos, marks, C) {
    var snap = pos.b.map(function (p) { return p ? p.c + p.t : ''; });
    var old = board._snd; board._snd = snap;
    if (!old) return;
    var diff = 0, oldCnt = 0, newCnt = 0;
    for (var i = 0; i < 64; i++) { if (old[i] !== snap[i]) diff++; if (old[i]) oldCnt++; if (snap[i]) newCnt++; }
    if (diff === 0 || diff > 4) return;
    var moved = marks && marks.lastTo != null;
    if (!moved) return;
    var mate = false;
    if (marks.check != null) { try { mate = C.legalMoves(pos).length === 0; } catch (e) {} }
    if (mate) play('end');
    else if (marks.check != null) play('check');
    else if (newCnt < oldCnt) play('capture');
    else if (newCnt > oldCnt) { /* رجوع لورا بعد أكل: نقلة عادية */ play('move'); }
    else play('move');
  }

  global.Sound = { play: play, setMuted: setMuted, isMuted: function () { return muted; }, onBoard: onBoard, _log: log, _synth: synth, _sounds: SOUNDS, _unlock: unlock, _state: function () { return { ctx: ctx && ctx.state, gain: master && master.gain.value, unlocked: unlocked }; } };
})(window);
