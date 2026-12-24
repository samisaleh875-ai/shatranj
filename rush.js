/* rush.js — تحدي التكتيك السريع: دقيقة واحدة، أكبر عدد ألغاز، 3 أخطاء وخلاص. */
(function () {
  'use strict';
  var C = window.Chess;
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
    elTime.textContent = left + ' ثانية';
    elTime.classList.toggle('low', left <= 10 && running);
    elScore.textContent = String(score);
    elLives.textContent = '❤'.repeat(lives) + '·'.repeat(Math.max(0, LIVES - lives));
  }

  function start() {
    left = DUR; score = 0; lives = LIVES; running = true; lockUntil = 0;
    elOver.hidden = true; elStart.textContent = 'إيقاف';
    elMsg.textContent = 'يلا! حلّ أكبر عدد ألغاز قبل ما الوقت يخلص.';
    paint(); paintBest();
    pp.next();
    clearInterval(timer);
    timer = setInterval(function () {
      left--; paint();
      if (left <= 0) finish('خلص الوقت!');
    }, 1000);
  }

  function finish(why) {
    running = false; clearInterval(timer); timer = null;
    elStart.textContent = 'ابدأ من جديد';
    var b = best(), rec = score > b;
    if (rec) { setBest(score); }
    paintBest();
    elOver.hidden = false;
    elOver.innerHTML = '<b>' + why + '</b><br>نتيجتك: <b>' + score + '</b> لغز · أحسن نتيجة عندك: <b>' + best() + '</b>' +
      (rec && score > 0 ? '<br>🎉 رقم قياسي جديد!' : '') +
      '<br><span class="small muted">' + verdict(score) + '</span>';
    elMsg.textContent = '';
    pp.locked = true;
  }

  function verdict(n) {
    if (n === 0) return 'البداية دايمًا صعبة — جرّب تاني، أول لغز بيفتح الدنيا.';
    if (n < 3) return 'بداية كويسة. جرّب تركّز على الكش والقطع المعلّقة.';
    if (n < 6) return 'مستوى حلو! سرعتك في الرؤية بتتحسن.';
    if (n < 10) return 'قوي جدًا — عينك بقت تلقط التكتيك بسرعة.';
    return 'سرعة خارقة. ده مستوى لاعب مصنّف.';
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
      if (lives <= 0) { finish('خلصت المحاولات.'); }
      else { elMsg.textContent = 'غلط — فاضل ' + lives + ' محاولة. اللغز اللي بعده.'; setTimeout(function () { if (running) pp.next(); }, 500); }
    }
  };

  elStart.addEventListener('click', function () {
    if (running) { finish('وقفت التحدي.'); return; }
    start();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !running) start();
  });

  window.__rush = { pp: pp, state: function () { return { score: score, lives: lives, left: left, running: running }; } };

  paint(); paintBest();
  elOver.hidden = true;
  elMsg.textContent = 'دقيقة واحدة · 3 محاولات · الألغاز بتتغيّر لوحدها. اضغط «ابدأ».';
})();
