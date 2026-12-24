/* speed.js — مسابقة السرعة: 10 ألغاز ورا بعض، والوقت هو الخصم. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var root = $('spRoot');
  if (!root || !window.Chess || !window.Chess.PuzzlePlayer || !window.Puzzles || !window.Puzzles.length) return;
  var N = 10, PEN = 5;
  var pp = new window.Chess.PuzzlePlayer(root, window.Puzzles);
  pp.recordSolved = function () {};   /* المسابقة مش بتغيّر التقييم ولا عدّاد الألغاز */
  var st = { run: false, i: 0, mist: 0, t0: 0, tick: null, pool: [], done: false, tier: 'easy' };

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms) { var s = Math.floor(ms / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  function beep(k) { try { if (window.Sound && window.Sound.play) window.Sound.play(k); } catch (e) {} }
  function store(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  function load(k) { try { var v = localStorage.getItem(k); return v ? Number(v) : 0; } catch (e) { return 0; } }

  function bestKey() { return 'spBest_' + st.tier; }
  function showBest() {
    var b = load(bestKey());
    $('spBest').textContent = b ? 'أفضل نتيجة ليك في المستوى ده: ' + fmt(b * 1000) + ' (الوقت + 5 ثواني على كل غلطة).' : 'لسه مفيش نتيجة في المستوى ده. أول مسابقة كاملة بتتسجل.';
  }
  function clock() { if (st.run) $('spTime').textContent = fmt(Date.now() - st.t0); }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var origSet = pp.setStatus;
  pp.setStatus = function (k, kind, suffix) {
    origSet.call(pp, k, kind, suffix);
    if (k === 'puzzleSolved' && st.run && !st.done) {
      st.done = true; beep('good');
      st.i++;
      $('spCount').textContent = Math.min(st.i + 1, N) + ' من ' + N;
      if (st.i >= N) { finish(); return; }
      setTimeout(function () { if (st.run) loadNext(); }, 650);
    }
    if (k === 'puzzleWrong' && st.run) {
      st.mist++; $('spMist').textContent = st.mist; beep('bad');
    }
  };

  function loadNext() {
    st.done = false;
    pp.load(st.pool[st.i]);
    $('spCount').textContent = (st.i + 1) + ' من ' + N;
  }

  function start() {
    st.tier = $('spTier').value;
    var pool = window.Puzzles.filter(function (p) { return p.tier === st.tier; });
    if (pool.length < N) pool = window.Puzzles.slice();
    st.pool = shuffle(pool.slice()).slice(0, N);
    st.i = 0; st.mist = 0; st.run = true; st.done = false;
    st.t0 = Date.now();
    if (st.tick) clearInterval(st.tick);
    st.tick = setInterval(clock, 200);
    $('spTime').textContent = '00:00';
    $('spMist').textContent = '0';
    $('spResult').hidden = true;
    $('spStart').textContent = 'من الأول';
    $('spStart').disabled = false;
    $('spStop').hidden = false;
    $('spIntro').textContent = 'المسابقة شغالة. الوقت بيجري من أول نقلة لآخر لغز.';
    loadNext();
  }

  function stopRun() {
    st.run = false;
    if (st.tick) { clearInterval(st.tick); st.tick = null; }
    $('spStop').hidden = true;
    $('spIntro').textContent = 'المسابقة اتوقفت. دوس «ابدأ» تاني.';
  }

  function finish() {
    st.run = false;
    if (st.tick) { clearInterval(st.tick); st.tick = null; }
    var ms = Date.now() - st.t0;
    var score = Math.round(ms / 1000) + st.mist * PEN;
    $('spStop').hidden = true;
    $('spTime').textContent = fmt(ms);
    var b = load(bestKey()), isBest = false;
    if (!b || score < b) { store(bestKey(), score); isBest = true; }
    var r = $('spResult');
    r.hidden = false;
    r.innerHTML = '<h2 style="margin-top:0">خلصت الـ' + N + ' ألغاز</h2>' +
      '<p style="font-size:1.1rem">الوقت: <b>' + fmt(ms) + '</b> — الغلطات: <b>' + st.mist + '</b></p>' +
      '<p style="font-size:1.1rem">النتيجة (الوقت + 5 ثواني على كل غلطة): <b>' + fmt(score * 1000) + '</b>' + (isBest ? ' — ده أحسن نتيجة ليك!' : '') + '</p>' +
      '<p class="small muted">المسابقة للسرعة بس، مش بتغيّر تقييمك ولا عدّاد ألغازك.</p>';
    $('spIntro').textContent = 'خلصت. تقدر تجرب تاني بسرعة أكتر.';
    $('spStart').textContent = 'جرب تاني';
    showBest();
  }

  window.__sp = { pp: pp, st: st };   /* للتجربة الآلية بس */
  $('spStart').addEventListener('click', start);
  $('spStop').addEventListener('click', stopRun);
  $('spTier').addEventListener('change', showBest);
  showBest();
})();
