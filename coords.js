/* coords.js — مدرّب إحداثيات الرقعة: 30 ثانية، مربع مطلوب، لمسه صح = نقطة. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var bd = $('cdBoard'); if (!bd) return;
  var FILES = 'abcdefgh', DUR = 30, KEY = 'coordsBest';
  var black = false, labels = false, running = false, target = null, score = 0, wrong = 0, left = DUR, timer = null, endAt = 0, lockUntil = 0;
  var cells = {};

  function build() {
    bd.textContent = ''; cells = {};
    for (var r = 0; r < 8; r++) for (var f = 0; f < 8; f++) {
      var file = black ? 7 - f : f, rank = black ? r + 1 : 8 - r;
      var name = FILES[file] + rank;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = ((file + rank) % 2 === 1) ? 'dark' : 'light';
      b.dataset.sq = name;
      b.setAttribute('aria-label', name);
      b.textContent = labels ? name : '';
      b.addEventListener('click', function (e) { tap(e.currentTarget.dataset.sq, e.currentTarget); });
      bd.appendChild(b); cells[name] = b;
    }
  }
  function pickTarget() {
    var t; do { t = FILES[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8)); } while (t === target);
    target = t; $('cdTarget').textContent = t;
  }
  function flash(el, cls) { el.classList.add(cls); setTimeout(function () { el.classList.remove(cls); }, 220); }
  function tap(name, el) {
    if (!running) return;
    if (name === target) { if (window.Sound) Sound.play('good'); score++; $('cdScore').textContent = score; flash(el, 'ok'); pickTarget(); }
    else { if (window.Sound) Sound.play('bad'); wrong++; flash(el, 'no'); cells[target].classList.add('show'); setTimeout(function () { if (cells[target]) cells[target].classList.remove('show'); }, 600); }
  }
  function best() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function showBest() {
    var b = best();
    $('cdBest').textContent = b ? 'أفضل نتيجة ليك: ' + b.score + ' نقطة (' + (b.flip ? 'منظور الأسود' : 'منظور الأبيض') + ').' : 'لسه معندكش أفضل نتيجة. ابدأ أول جولة.';
  }
  function tick() {
    left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    $('cdTime').textContent = left;
    if (left <= 0) end();
  }
  function end() {
    clearInterval(timer); timer = null; running = false;
    var tot = score + wrong, acc = tot ? Math.round(score / tot * 100) : 0;
    var b = best(), isBest = !b || score > b.score;
    if (isBest && score > 0) { try { localStorage.setItem(KEY, JSON.stringify({ score: score, flip: black })); } catch (e) {} }
    $('cdResult').textContent = 'خلص الوقت. نقاطك: ' + score + '، ضغطات غلط: ' + wrong + '، الدقة: ' + acc + '%' + (isBest && score > 0 ? '. دي أفضل نتيجة ليك!' : '.');
    $('cdTarget').textContent = '--';
    $('cdStart').textContent = 'العب تاني'; $('cdStart').disabled = false;
    showBest();
  }
  function start() {
    score = 0; wrong = 0; running = true; $('cdScore').textContent = 0; $('cdResult').textContent = '';
    $('cdStart').disabled = true; $('cdStart').textContent = 'شغّال...';
    endAt = Date.now() + DUR * 1000; $('cdTime').textContent = DUR;
    pickTarget();
    timer = setInterval(tick, 200);
  }
  $('cdStart').addEventListener('click', start);
  $('cdFlip').addEventListener('click', function () {
    black = !black; build();
    this.textContent = black ? 'ارجع لمنظور الأبيض' : 'اقلب الرقعة (منظور الأسود)';
    if (running) { /* الجولة مكملة */ }
  });
  $('cdLabels').addEventListener('click', function () {
    labels = !labels; build(); this.textContent = labels ? 'أخفي أسماء المربعات' : 'أظهر أسماء المربعات';
  });
  build(); showBest();
})();
