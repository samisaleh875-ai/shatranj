/* games.js — ألعاب صغيرة: جولة الفارس، الوزيرات الثمانية، حفظ الموقف. مفيش سيرفر ومفيش مكتبات. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  function beep(k) { try { if (window.Sound && window.Sound.play) window.Sound.play(k); } catch (e) {} }
  function readNum(k) {
    try {
      var raw = localStorage.getItem(k), value = raw === null ? 0 : Number(raw);
      return isFinite(value) && value >= 0 ? Math.floor(value) : 0;
    } catch (e) { return 0; }
  }
  function writeNum(k, v) {
    var value = Number(v);
    if (!isFinite(value) || value < 0) return;
    try { localStorage.setItem(k, String(Math.floor(value))); } catch (e) {}
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(ms) { var s = Math.max(0, Math.round(ms / 1000)); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }
  var FILES = 'abcdefgh';
  var EN = ((document.documentElement.lang || '') + '').slice(0, 2) === 'en';
  function t(ar, en) { return EN ? en : ar; }

  /* ================= 1) جولة الفارس ================= */
  var tb = $('gmTourBoard');
  if (tb) {
    var N = 5, tc = {}, tPos = null, tSeen = [], tStart = 0, tTimer = null, tDone = false;
    var MOVES = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
    function idx(r, c) { return r * N + c; }
    function inB(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
    function legal() {
      var out = [], i, r, c;
      for (i = 0; i < MOVES.length; i++) {
        r = tPos[0] + MOVES[i][0]; c = tPos[1] + MOVES[i][1];
        if (inB(r, c) && tSeen.indexOf(idx(r, c)) < 0) out.push([r, c]);
      }
      return out;
    }
    function paint() {
      var k, el, i, r, c, j, s, dot, num;
      for (k in tc) {
        el = tc[k]; i = Number(k); r = Math.floor(i / N); c = i % N;
        el.textContent = '';
        j = tSeen.indexOf(i);
        if (j >= 0) { num = document.createElement('span'); num.className = 'gm-num'; num.textContent = (j + 1); el.appendChild(num); }
        if (tPos && tPos[0] === r && tPos[1] === c) { s = document.createElement('span'); s.className = 'pc w'; s.textContent = '\u2658'; el.appendChild(s); }
      }
      var lg = legal();
      for (j = 0; j < lg.length; j++) { dot = document.createElement('span'); dot.className = 'dot'; tc[idx(lg[j][0], lg[j][1])].appendChild(dot); }
      $('gmTourCount').textContent = tSeen.length + t(' من ', ' of ') + (N * N);
    }
    function clock() { $('gmTourTime').textContent = tDone ? $('gmTourTime').textContent : fmt(Date.now() - tStart); }
    function tBest() {
      var b = readNum('gmTourBest');
      $('gmTourBest').textContent = b ? t('أفضل وقت ليك: ', 'Your best time: ') + fmt(b * 1000) + '.' : t('لسه مفيش وقت مسجّل. أول جولة كاملة بتتسجل.', 'No time recorded yet. The first completed tour is saved.');
    }
    function reset() {
      var corners = [[N - 1, 0], [N - 1, N - 1], [0, 0], [0, N - 1]];
      var s = corners[Math.floor(Math.random() * 4)];
      tPos = s; tSeen = [idx(s[0], s[1])]; tDone = false;
      tStart = Date.now();
      if (tTimer) clearInterval(tTimer);
      tTimer = setInterval(clock, 250);
      $('gmTourTime').textContent = '00:00';
      $('gmTourStatus').textContent = t('الفارس في ', 'The knight is on ') + FILES[s[1]] + (N - s[0]) + t('. لف على الـ25 مربع، كل مربع مرة واحدة.', '. Visit all 25 squares, each square once.');
      paint(); tBest();
    }
    function tap(r, c) {
      if (tDone) return;
      var lg = legal(), i, ok = false;
      for (i = 0; i < lg.length; i++) if (lg[i][0] === r && lg[i][1] === c) ok = true;
      if (!ok) { beep('bad'); tc[idx(r, c)].classList.add('no'); setTimeout(function () { tc[idx(r, c)].classList.remove('no'); }, 220); return; }
      tPos = [r, c]; tSeen.push(idx(r, c)); beep('good');
      if (tSeen.length === N * N) {
        tDone = true; clearInterval(tTimer);
        var sec = Math.max(1, Math.round((Date.now() - tStart) / 1000));
        $('gmTourTime').textContent = fmt(sec * 1000);
        var b = readNum('gmTourBest');
        var msg = t('خلصت الجولة كلها في ', 'You finished the tour in ') + fmt(sec * 1000) + '.';
        if (!b || sec < b) { writeNum('gmTourBest', sec); msg += t(' ده أحسن وقت ليك!', ' That is your best time!'); }
        $('gmTourStatus').textContent = msg; tBest();
      } else if (!legal().length) {
        tDone = true; clearInterval(tTimer);
        $('gmTourStatus').textContent = t('خلصت الحركات. وصلت ', 'No more moves. You reached ') + tSeen.length + t(' مربع من ', ' of ') + (N * N) + t('. دوس «إعادة» وجرب تاني.', ' squares. Press Reset and try again.');
      }
      paint();
    }
    function hint() {
      if (tDone) return;
      var lg = legal(), best = null, bd = 99, i, j, d, r, c, n;
      for (i = 0; i < lg.length; i++) {
        d = 0;
        for (j = 0; j < MOVES.length; j++) {
          r = lg[i][0] + MOVES[j][0]; c = lg[i][1] + MOVES[j][1];
          if (inB(r, c) && tSeen.indexOf(idx(r, c)) < 0) d++;
        }
        if (d < bd) { bd = d; best = lg[i]; }
      }
      if (!best) return;
      n = tc[idx(best[0], best[1])]; n.classList.add('hint'); setTimeout(function () { n.classList.remove('hint'); }, 1400);
    }
    (function buildTour() {
      tb.style.gridTemplateColumns = 'repeat(' + N + ',1fr)';
      tb.style.gridTemplateRows = 'repeat(' + N + ',1fr)';
      for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) {
        (function (r, c) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sq ' + (((r + c) % 2) ? 'dark' : 'light');
          b.setAttribute('aria-label', FILES[c] + (N - r));
          b.addEventListener('click', function () { tap(r, c); });
          tb.appendChild(b); tc[idx(r, c)] = b;
        })(r, c);
      }
    })();
    $('gmTourReset').addEventListener('click', reset);
    $('gmTourHint').addEventListener('click', hint);
    reset();
  }

  /* ================= 2) الوزيرات الثمانية ================= */
  var qb = $('gmQBoard');
  if (qb) {
    var QN = 8, qc = {}, qSet = {}, qStart = 0, qTimer = null, qDone = false;
    function qIdx(r, c) { return r * QN + c; }
    function conflicts() {
      var bad = {}, a, b, ra, ca, rb, cb, i, j;
      for (i = 0; i < 64; i++) {
        if (!qSet[i]) continue;
        ra = Math.floor(i / QN); ca = i % QN;
        for (j = i + 1; j < 64; j++) {
          if (!qSet[j]) continue;
          rb = Math.floor(j / QN); cb = j % QN;
          if (ra === rb || ca === cb || Math.abs(ra - rb) === Math.abs(ca - cb)) { bad[i] = 1; bad[j] = 1; }
        }
      }
      return bad;
    }
    function qPaint() {
      var k, el, bad = conflicts(), n = 0;
      for (k in qc) {
        el = qc[k];
        var has = qSet[k];
        el.classList.remove('pick', 'bad');
        el.textContent = '';
        if (has) {
          n++;
          var s = document.createElement('span'); s.className = 'pc w'; s.textContent = '\u2655'; el.appendChild(s);
          if (bad[k]) el.classList.add('bad');
        }
      }
      $('gmQCount').textContent = n + t(' من 8', ' of 8');
      if (n === 8 && !Object.keys(bad).length && !qDone) {
        qDone = true; clearInterval(qTimer);
        var sec = Math.max(1, Math.round((Date.now() - qStart) / 1000));
        $('gmQTime').textContent = fmt(sec * 1000);
        var b0 = readNum('gmQBest'), msg = t('تمام! 8 وزيرات من غير تهديد في ', 'Done! 8 queens with no attacks in ') + fmt(sec * 1000) + '.';
        if (!b0 || sec < b0) { writeNum('gmQBest', sec); msg += t(' أحسن وقت ليك!', ' Your best time!'); }
        $('gmQStatus').textContent = msg; qBest(); beep('good');
      } else if (!qDone) {
        $('gmQStatus').textContent = n === 8 ? t('8 وزيرات، بس فيه تهديد بينهم. شيل واحدة وجرب تاني.', '8 queens, but some attack each other. Remove one and try again.') : t('دوس على أي مربع عشان تحط وزير، ودوس تاني عشان تشيله.', 'Tap a square to place a queen, and tap again to remove it.');
      }
    }
    function qBest() {
      var b = readNum('gmQBest');
      $('gmQBest').textContent = b ? t('أفضل وقت ليك: ', 'Your best time: ') + fmt(b * 1000) + '.' : t('لسه مفيش وقت مسجّل.', 'No time recorded yet.');
    }
    function qReset() {
      qSet = {}; qDone = false; qStart = Date.now();
      if (qTimer) clearInterval(qTimer);
      qTimer = setInterval(function () { if (!qDone) $('gmQTime').textContent = fmt(Date.now() - qStart); }, 300);
      $('gmQTime').textContent = '00:00';
      $('gmQStatus').textContent = t('دوس على أي مربع عشان تحط وزير، ودوس تاني عشان تشيله.', 'Tap a square to place a queen, and tap again to remove it.');
      qPaint(); qBest();
    }
    (function buildQ() {
      for (var r = 0; r < QN; r++) for (var c = 0; c < QN; c++) {
        (function (r, c) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sq ' + (((r + c) % 2) ? 'dark' : 'light');
          b.setAttribute('aria-label', FILES[c] + (QN - r));
          b.addEventListener('click', function () {
            if (qDone) return;
            var i = qIdx(r, c);
            if (qSet[i]) { delete qSet[i]; beep('bad'); } else { qSet[i] = 1; beep('good'); }
            qPaint();
          });
          qb.appendChild(b); qc[qIdx(r, c)] = b;
        })(r, c);
      }
    })();
    $('gmQReset').addEventListener('click', qReset);
    qReset();
  }

  /* ================= 3) حفظ الموقف ================= */
  var mb = $('gmMemBoard');
  if (mb) {
    var MN = 8, mc = {}, mPieces = {}, mPick = {}, mPhase = 'idle', mRound = 0, mScore = 0, mCount = 0, mLeft = 0, mTimer = null;
    var GLYPHS = [['\u2658', 'w'], ['\u265E', 'b'], ['\u2655', 'w'], ['\u265B', 'b'], ['\u2656', 'w'], ['\u265C', 'b'], ['\u2657', 'w'], ['\u265D', 'b'], ['\u2659', 'w'], ['\u265F', 'b']];
    function mIdx(r, c) { return r * MN + c; }
    function mPaint(show) {
      for (var k in mc) {
        var el = mc[k]; el.textContent = '';
        el.classList.remove('pick', 'good', 'miss', 'hint');
        if (show && mPieces[k]) {
          var s = document.createElement('span'); s.className = 'pc ' + mPieces[k][1]; s.textContent = mPieces[k][0]; el.appendChild(s);
        }
      }
    }
    function mBest() {
      var b = readNum('gmMemBest');
      $('gmMemBest').textContent = b ? t('أفضل مجموع ليك: ', 'Your best score: ') + b + t(' قطعة صح.', ' pieces correct.') : t('لسه مفيش مجموع مسجّل.', 'No score recorded yet.');
    }
    function newRound() {
      if (mTimer) { clearInterval(mTimer); mTimer = null; }
      mRound++; mCount = Math.min(3 + mRound, 9);
      mPieces = {}; mPick = {}; mPhase = 'show'; mLeft = 5;
      var used = {};
      for (var i = 0; i < mCount; i++) {
        var k, tries = 0;
        do { k = Math.floor(Math.random() * 64); tries++; } while (used[k] && tries < 80);
        used[k] = 1;
        mPieces[k] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      mPaint(true);
      $('gmMemScore').textContent = mScore;
      $('gmMemBtn').textContent = t('الجولة ', 'Round ') + mRound + t(' شغالة…', ' in progress…');
      $('gmMemBtn').disabled = true;
      $('gmMemStatus').textContent = t('بص على الموقف كويس. هيتخفي بعد ', 'Study the position. It will hide in ') + mLeft + t(' ثواني.', ' seconds.');
      mTimer = setInterval(function () {
        mLeft--;
        if (mLeft > 0) { $('gmMemStatus').textContent = t('بص على الموقف كويس. هيتخفي بعد ', 'Study the position. It will hide in ') + mLeft + t(' ثواني.', ' seconds.'); return; }
        clearInterval(mTimer); mTimer = null;
        mPhase = 'recall'; mPaint(false);
        $('gmMemStatus').textContent = t('فين كانت القطع؟ دوس على ', 'Where were the pieces? Tap ') + mCount + t(' مربعات.', ' squares.');
        $('gmMemBtn').disabled = false; $('gmMemBtn').textContent = t('شوف النتيجة', 'See the result');
      }, 1000);
    }
    function submit() {
      if (mPhase !== 'recall') return;
      mPhase = 'result';
      var k, correct = 0;
      for (k in mPieces) {
        var el = mc[k];
        if (mPick[k]) { el.classList.add('good'); correct++; }
        else el.classList.add('hint');
        if (mPieces[k]) {
          var s = document.createElement('span'); s.className = 'pc ' + mPieces[k][1]; s.textContent = mPieces[k][0]; el.appendChild(s);
        }
      }
      for (k in mPick) if (!mPieces[k]) mc[k].classList.add('miss');
      mScore += correct;
      var b = readNum('gmMemBest'), extra = '';
      if (mScore > b) { writeNum('gmMemBest', mScore); extra = t(' ده أحسن مجموع ليك!', ' That is your best score!'); }
      $('gmMemScore').textContent = mScore;
      $('gmMemStatus').textContent = t('طلعت ', 'You got ') + correct + t(' من ', ' of ') + mCount + t('. مجموعك ', '. Your score is ') + mScore + '.' + extra;
      $('gmMemBtn').textContent = t('الجولة الجاية', 'Next round');
      mBest();
      beep(correct >= Math.ceil(mCount / 2) ? 'good' : 'bad');
    }
    (function buildM() {
      for (var r = 0; r < MN; r++) for (var c = 0; c < MN; c++) {
        (function (r, c) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'sq ' + (((r + c) % 2) ? 'dark' : 'light');
          b.setAttribute('aria-label', FILES[c] + (MN - r));
          b.addEventListener('click', function () {
            if (mPhase !== 'recall') return;
            var i = mIdx(r, c);
            if (mPick[i]) { delete mPick[i]; mc[i].classList.remove('pick'); }
            else { mPick[i] = 1; mc[i].classList.add('pick'); }
            var n = Object.keys(mPick).length;
            $('gmMemStatus').textContent = t('فين كانت القطع؟ دوس على ', 'Where were the pieces? Tap ') + mCount + t(' مربعات.', ' squares.') + ' (' + n + '/' + mCount + ')';
            beep('good');
            if (n === mCount) setTimeout(submit, 250);
          });
          mb.appendChild(b); mc[mIdx(r, c)] = b;
        })(r, c);
      }
    })();
    $('gmMemBtn').addEventListener('click', function () {
      if (mPhase === 'recall') submit(); else if (mPhase !== 'show') newRound();
    });
    mBest();
    $('gmMemBtn').textContent = t('ابدأ', 'Start');
  }
  /* حجم القطع على مقاس المربع زي باقي الرقع */
  function fitBoards() {
    var list = [[$('gmTourBoard'), 5], [$('gmQBoard'), 8], [$('gmMemBoard'), 8]];
    for (var i = 0; i < list.length; i++) {
      var b = list[i][0]; if (!b) continue;
      var w = b.clientWidth || Math.min(window.innerWidth - 40, 400);
      b.style.fontSize = (w / list[i][1] * 0.8) + 'px';
    }
  }
  fitBoards();
  window.addEventListener('resize', fitBoards);
})();
