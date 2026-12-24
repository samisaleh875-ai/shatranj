/* dailymove.js — «نقلة اليوم»: موقف حقيقي من دور مشروح على الموقع، ونقلة واحدة عليه كل يوم */
(function () {
  'use strict';

  function T(k, fallback) {
    if (window.T) {
      var v = window.T(k);
      if (v && v !== k) return v;
    }
    return fallback;
  }

  function localeOf() {
    var l = document.documentElement.lang || 'ar';
    if (l === 'ar') return 'ar-EG-u-nu-latn';
    if (l === 'ur') return 'ur-PK-u-nu-latn';
    return l;
  }

  function init() {
    var root = document.getElementById('dailyMove');
    var C = window.Chess;
    var N = window.DailyMovesN || 0;
    if (!root || !C || !N) return;
    /* نقلة اليوم محتواها عربي، فمش بتتعرض في الصفحات الإنجليزية */
    if ((document.documentElement.lang || 'ar') !== 'ar') {
      var sec = root.closest('section');
      if (sec) sec.hidden = true;
      return;
    }

    var d = new Date();
    var day = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    /* بنقرا قايمة الملفات اللي موجودة فعلاً الأول، عشان مانطلبش ملف مش موجود
       (طلب فاشل = 404 صامت + وقت ضايع على شبكة ضعيفة). */
    fetch('/dm/index.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (m) {
      var list = (m && m.files) || [];
      if (!list.length) throw new Error('empty');
      /* الفهرس بيتولّد من الملفات اللي في النشرة نفسها. ولو مستخدم عنده فهرس
         قديم متخزّن سمّى ملف مش موجود، بنجرّب اللي بعده بدل ما القسم يختفي. */
      function attempt(i) {
        if (i >= list.length) return Promise.reject(new Error('missing'));
        var n = list[(day + i) % list.length];
        return fetch('/dm/' + n + '.json', { cache: 'no-cache' }).then(function (r) {
          return r.ok ? r.json() : attempt(i + 1);
        }, function () { return attempt(i + 1); });
      }
      return attempt(0).then(function (item) { run(item, root, C, d); });
    }).catch(function () { var s = root.closest('section'); if (s) s.hidden = true; });
  }

  function run(item, root, C, d) {

    var boardEl = root.querySelector('.board');
    var board = new C.Board(boardEl, {});
    var pos = C.parseFEN(item.fen);
    board.render(pos, {});

    var gameEl = root.querySelector('.dm-game');
    if (gameEl) gameEl.textContent = item.game_ar;
    var dateEl = root.querySelector('.dm-date');
    if (dateEl) {
      try {
        dateEl.textContent = new Intl.DateTimeFormat(localeOf(), { day: 'numeric', month: 'long' }).format(d);
      } catch (e) { dateEl.textContent = d.toLocaleDateString(); }
    }

    var box = root.querySelector('.dm-choices');
    var statusEl = root.querySelector('.dm-status');
    var ansEl = root.querySelector('.dm-answer');
    var done = false;

    function show(item, ok) {
      try {
        board.render(C.parseFEN(item.fen), {
          lastFrom: C.sqIndex(item.from),
          lastTo: C.sqIndex(item.to)
        });
      } catch (e) {}
      if (statusEl) {
        statusEl.textContent = ok ? T('dm_ok', 'صح! دي النقلة اللي اتلعبت فعلًا.')
                                  : T('dm_no', 'مش دي. شوف النقلة الصح تحت.');
        statusEl.className = 'status ' + (ok ? 'ok' : 'bad');
      }
      if (ansEl) {
        ansEl.hidden = false;
        var mv = ansEl.querySelector('.dm-move');
        if (mv) mv.textContent = item.move_label;
        var ex = ansEl.querySelector('.dm-expl');
        if (ex) ex.textContent = item.expl_ar;
        var more = ansEl.querySelector('.dm-more');
        if (more) more.setAttribute('href', item.href || ('/champions/' + item.slug + '.html'));
      }
    }

    item.choices.forEach(function (san, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-ghost dm-choice';
      b.textContent = san;
      b.setAttribute('lang', 'en');
      b.setAttribute('dir', 'ltr');
      b.addEventListener('click', function () {
        if (done) return;
        done = true;
        var ok = i === item.answer;
        b.classList.add(ok ? 'dm-ok' : 'dm-no');
        if (!ok && box.children[item.answer]) box.children[item.answer].classList.add('dm-ok');
        show(item, ok);
      });
      box.appendChild(b);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
