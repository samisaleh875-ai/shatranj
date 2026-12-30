/* rush.js — تحدي التكتيك السريع: دقيقة واحدة، أكبر عدد ألغاز، 3 أخطاء وخلاص. */
(function () {
  'use strict';
  var C = window.Chess;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }
  var root = document.getElementById('rushRoot');
  if (!C || !root || !window.Puzzles || !window.Puzzles.length) return;

  var boardEl = root.querySelector('#board');
  var pp = new C.PuzzlePlayer(root, window.Puzzles);
  var elTime = document.getElementById('rsTime');
  var elScore = document.getElementById('rsScore');
  var elLives = document.getElementById('rsLives');
  var elBest = document.getElementById('rsBest');
  var elMsg = document.getElementById('rsMsg');
  var elStart = document.getElementById('rsStart');
  var elOver = document.getElementById('rsOver');

  var DUR = 60, LIVES = 3;
  var left = DUR, score = 0, lives = LIVES, running = false, timer = null, lockUntil = 0;

  pp.recordSolved = function () {};   // rush مش بيزوّد عدّاد الألغاز المحلولة العادي
  pp.celebrate = function () {};

  function best() { try { return parseInt(localStorage.getItem('sc_rush_best') || '0', 10) || 0; } catch (e) { return 0; } }
  function setBest(n) { try { localStorage.setItem('sc_rush_best', String(n)); } catch (e) {} }
  function paintBest() { elBest.textContent = String(best()); }

  function paint() {
    elTime.textContent = left + tx(' ثانية', ' seconds');
    elTime.classList.toggle('low', left <= 10 && running);
    elScore.textContent = String(score);
    elLives.textContent = '❤'.repeat(lives) + '·'.repeat(Math.max(0, LIVES - lives));
  }

  function start() {
    left = DUR; score = 0; lives = LIVES; running = true; lockUntil = 0;
    elOver.hidden = true; elStart.textContent = tx('إيقاف', 'Stop');
    elMsg.textContent = tx('يلا! حلّ أكبر عدد ألغاز قبل ما الوقت يخلص.', 'Go! Solve as many puzzles as you can before time runs out.');
    paint(); paintBest();
    pp.next();
    clearInterval(timer);
    timer = setInterval(function () {
      left--; paint();
      if (left <= 0) finish(tx('خلص الوقت!', 'Time is up!'));
    }, 1000);
  }

  function finish(why) {
    running = false; clearInterval(timer); timer = null;
    elStart.textContent = tx('ابدأ من جديد', 'Start again');
    var b = best(), rec = score > b;
    if (rec) { setBest(score); }
    paintBest();
    elOver.hidden = false;
    elOver.innerHTML = '<b>' + why + '</b><br>' + tx('نتيجتك: ', 'Your score: ') + '<b>' + score + '</b>' + tx(' لغز · أحسن نتيجة عندك: ', ' puzzles · your best: ') + '<b>' + best() + '</b>' +
      (rec && score > 0 ? tx('<br>🎉 رقم قياسي جديد!', '<br>New personal best!') : '') +
      '<br><span class="small muted">' + verdict(score) + '</span>';
    elMsg.textContent = '';
    pp.locked = true;
  }

  function verdict(n) {
    if (n === 0) return tx('البداية دايمًا صعبة — جرّب تاني، أول لغز بيفتح الدنيا.', 'The start is always hard. Try again.');
    if (n < 3) return tx('بداية كويسة. جرّب تركّز على الكش والقطع المعلّقة.', 'A decent start. Watch for checks and loose pieces.');
    if (n < 6) return tx('مستوى حلو! سرعتك في الرؤية بتتحسن.', 'Good level. Your vision is getting faster.');
    if (n < 10) return tx('قوي جدًا — عينك بقت تلقط التكتيك بسرعة.', 'Very strong. You are spotting tactics quickly.');
    return tx('سرعة خارقة. ده مستوى لاعب مصنّف.', 'Excellent speed. That is rated-player level.');
  }

  // نحسب النتيجة من حالة اللاعب نفسه
  var origStatus = pp.setStatus;
  pp.setStatus = function (key, kind, suffix) {
    origStatus.call(pp, key, kind, suffix);
    if (!running) return;
    if (key === 'puzzleSolved' && Date.now() > lockUntil) {
      lockUntil = Date.now() + 350;
      score++; paint();
      setTimeout(function () { if (running) pp.next(); }, 260);
    } else if (key === 'puzzleWrong') {
      lives--; paint();
      if (lives <= 0) { finish(tx('خلصت المحاولات.', 'No lives left.')); }
      else { elMsg.textContent = tx('غلط — فاضل ', 'Wrong — ') + lives + tx(' محاولة. اللغز اللي بعده.', ' lives left. Next puzzle.'); setTimeout(function () { if (running) pp.next(); }, 500); }
    }
  };

  elStart.addEventListener('click', function () {
    if (running) { finish(tx('وقفت التحدي.', 'You stopped the challenge.')); return; }
    start();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !running) start();
  });

  window.__rush = { pp: pp, state: function () { return { score: score, lives: lives, left: left, running: running }; } };

  paint(); paintBest();
  elOver.hidden = true;
  elMsg.textContent = tx('دقيقة واحدة · 3 محاولات · الألغاز بتتغيّر لوحدها. اضغط «ابدأ».', 'One minute · 3 lives · puzzles change automatically. Press Start.');
})();
