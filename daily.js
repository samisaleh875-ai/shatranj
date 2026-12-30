/* daily.js — تحدي اليوم: لغز واحد لكل الناس، بيتغيّر كل يوم بتوقيت القاهرة،
   سلسلة أيام محفوظة على الجهاز، عدّاد حلول وزوار من السيرفر، ومشاركة على واتساب/X. */
(function () {
  'use strict';
  /* نصوص الواجهة: عربي على الصفحات العربية، إنجليزي على /en/... */
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  var C = window.Chess;
  /* الحاوية اسمها puzzle في صفحات الألغاز وdailyPuzzle في الرئيسية — بنقبل الاتنين */
  var root = document.getElementById('puzzle') || document.getElementById('dailyPuzzle');
  if (!C || !root) return;
  function $(id) { return document.getElementById(id); }

  var K_DAY = 'pzr_day', K_STREAK = 'pzr_streak', K_DONE = 'pzr_daily_day',
    K_RATING = 'pzr_rating', K_PLAYED = 'pzr_played', K_IDS = 'pzr_ids';
  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }

  function cairoDay(ms) {
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' })
        .format(new Date(ms == null ? Date.now() : ms));
    } catch (e) {
      return new Date(ms == null ? Date.now() : ms).toISOString().slice(0, 10);
    }
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; } return h >>> 0; }
  function arDate(d) { var p = d.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  var TEXTS = EN ? {
    puzzleYourTurn: 'Your turn: find the best move.', puzzleGood: 'Good move.', puzzleWrong: 'Not the best move. Try again or look at the solution.',
    puzzleHint: 'Hint:', puzzleSolution: 'Solution:', puzzleSolved: 'Correct! Puzzle solved.', movesToFind: 'Moves to find'
  } : {
    puzzleYourTurn: 'دورك: لاقي أفضل نقلة.', puzzleGood: 'نقلة صح.', puzzleWrong: 'مش أحسن نقلة. جرّب تاني أو شوف الحل.',
    puzzleHint: 'تلميح:', puzzleSolution: 'الحل:', puzzleSolved: 'صح! اللغز اتحل.', movesToFind: 'النقلات المطلوبة'
  };
  /* محرّك الألغاز بيكتب مفاتيح ترجمة؛ لو القاموس لسه ماوصلش بنستبدلها بالعربي هنا */
  function fixText() {
    ['status', 'meta'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var t = (el.textContent || '').trim();
      if (TEXTS[t]) el.textContent = TEXTS[t];
      else {
        var m = t.match(/^(puzzle[A-Za-z]+|movesToFind)(.*)$/);
        if (m && TEXTS[m[1]]) el.textContent = TEXTS[m[1]] + (m[2] || '');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', fixText);
  setInterval(fixText, 400);
  try { new MutationObserver(fixText).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {}

  var DAY = cairoDay();
  var H = hash('shatranj-daily|' + DAY);
  var t0 = 0, reported = false, streak = parseInt(ls(K_STREAK, '0'), 10) || 0;
  var curP = null;
  var rating = parseInt(ls(K_RATING, '1200'), 10) || 1200;
  var played = parseInt(ls(K_PLAYED, '0'), 10) || 0;
  var rated = played > 0;

  /* تقييم اللاعب: نفس تقييم صفحة الألغاز (نفس المفاتيح)، Elo مقابل تقييم اللغز */
  function paintRating() {
    var el = $('dRating');
    if (!el) return;
    if (rated) { el.textContent = String(rating); el.removeAttribute('title'); }
    else { el.textContent = '—'; el.title = L('لسه مفيش تقييم حقيقي — بيبدأ من أول لغز تحله', 'No rating yet — it starts with the first puzzle you solve'); }
  }
  function elo(before, prating, ok, n) {
    var K = n < 30 ? 40 : 24;
    var exp = 1 / (1 + Math.pow(10, (prating - before) / 400));
    var d = Math.round(K * ((ok ? 1 : 0) - exp));
    if (d > 60) d = 60; if (d < -60) d = -60;
    if (ok && d < 1) d = 1;
    if (!ok && d > -1) d = -1;
    return d;
  }
  function rate(p, secs) {
    var seen = ls(K_IDS, '');
    if (seen.split(',').indexOf(p.id) >= 0) return;   /* نفس اللغز مايتحسبش مرتين */
    lsSet(K_IDS, seen ? (seen + ',' + p.id) : p.id);
    rating = Math.max(400, rating + elo(rating, p.rating, true, played));
    played++; rated = true;
    lsSet(K_RATING, rating); lsSet(K_PLAYED, played);
    paintRating();
    if (window.SCAuth && window.SCAuth.ready) {
      window.SCAuth.ready.then(function (u) {
        if (!u) return;
        fetch('/api/puzzle/attempt', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
          body: JSON.stringify({ id: p.id, ok: true, prating: p.rating, theme: 'daily', seconds: secs })
        }).then(function (r) { return r.json(); }).then(function (d) {
          if (d && d.ok && typeof d.rating === 'number') { rating = d.rating; lsSet(K_RATING, rating); paintRating(); }
        }).catch(function () {});
      }).catch(function () {});
    }
  }

  if ($('dDate')) $('dDate').textContent = L('لغز ' + arDate(DAY) + ' — نفس اللغز لكل الناس، وبيتغيّر نص الليل بتوقيت القاهرة',
    'Puzzle ' + arDate(DAY) + ' — the same puzzle for everyone, changing at midnight Cairo time');
  if ($('dStreak')) $('dStreak').textContent = String(streak);

  window.PZ = {
    onLoad: function () { t0 = Date.now(); reported = false; },
    onSolved: function () { solved(); },
    onWrong: function () {}
  };

  /* الأرقام بقت في ملف ثابت /counts.json (بيتحدث مع كل نشرة) — مفيش طلب API لكل زائر.
     لو الملف مش موجود، بنرجع لطلب الـAPI مرة واحدة بدل ما الرقم يفضل فاضي. */
  function loadCounters() {
    fetch('/counts.json', { cache: 'force-cache' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (d) {
      if (d) {
        if (typeof d.daily === 'number' && $('dToday')) $('dToday').textContent = String(d.daily);
        if (typeof d.views === 'number' && $('dViews')) $('dViews').textContent = String(d.views);
        return null;
      }
      return fetch('/api/count?type=daily&read=1').then(function (r) { return r.json(); }).then(function (x) {
        if (x && typeof x.today === 'number' && $('dToday')) $('dToday').textContent = String(x.today);
      }).then(function () {
        return fetch('/api/count?type=view&read=1').then(function (r) { return r.json(); }).then(function (x) {
          if (x && typeof x.today === 'number' && $('dViews')) $('dViews').textContent = String(x.today);
        });
      });
    }).catch(function () {});
  }

  function showShare(secs) {
    var url = 'https://mawso3at-alshatranj.pages.dev/daily';
    var txt = L('شطرنج برو — تحدي ' + arDate(DAY) + ': حلّيت لغز النهاردة' + (secs > 0 ? ' في ' + secs + ' ثانية' : '') +
      '. سلسلتي ' + streak + ' يوم. جرّبه: ' + url,
      'Shatranj Pro — challenge ' + arDate(DAY) + ': I solved today\'s puzzle' + (secs > 0 ? ' in ' + secs + ' seconds' : '') +
      '. My streak: ' + streak + (streak === 1 ? ' day' : ' days') + '. Try it: ' + url);
    if ($('dWa')) $('dWa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    if ($('dX')) $('dX').href = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(txt);
    if ($('dShare')) $('dShare').hidden = false;
    if ($('dDone')) $('dDone').textContent = L(secs > 0 ? 'حلّيت لغز النهاردة ✓ (' + secs + ' ث)' : 'حلّيت لغز النهاردة قبل كده ✓',
      secs > 0 ? 'You solved today\'s puzzle ✓ (' + secs + 's)' : 'You already solved today\'s puzzle ✓');
    if ($('dCopy')) $('dCopy').onclick = function () {
      try { navigator.clipboard.writeText(txt); $('dCopy').textContent = L('اتنسخ ✓', 'Copied ✓'); } catch (e) {}
    };
  }

  function solved() {
    if (reported) return;
    reported = true;
    var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
    if (ls(K_DONE, '') !== DAY) {
      lsSet(K_DONE, DAY);
      var last = ls(K_DAY, '');
      var yest = cairoDay(Date.now() - 86400000);
      streak = (last === yest) ? streak + 1 : 1;
      lsSet(K_STREAK, streak);
      lsSet(K_DAY, DAY);
      if ($('dStreak')) $('dStreak').textContent = String(streak);
      try {
        fetch('/api/count?type=daily', { method: 'POST', keepalive: true })
          .then(function () { setTimeout(loadCounters, 800); })
          .catch(function () {});
      } catch (e) {}
    }
    showShare(secs);
    loadCounters();
    if (curP) rate(curP, secs);
  }

  fetch('/pzr/index.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (idx) {
    var keys = Object.keys(idx).map(Number).sort(function (a, b) { return a - b; });
    var k = keys[H % keys.length];
    return fetch('/pzr/' + idx[String(k)].file).then(function (r) { return r.json(); }).then(function (list) {
      var p = list[(H >>> 3) % list.length];
      return { id: p.i, fen: p.f, moves: p.m, tier: 'all', rating: p.r };
    });
  }).then(function (p) {
    curP = p;
    paintRating();
    var pp = new C.PuzzlePlayer(root, [p]);
    pp.load(p);
    if ($('hintBtn')) $('hintBtn').onclick = function () { try { pp.hint(); } catch (e) {} };
    if ($('solBtn')) $('solBtn').onclick = function () { try { pp.solution(); } catch (e) {} };
    if (ls(K_DONE, '') === DAY) showShare(0);
    loadCounters();
  }).catch(function () {
    var s = $('status');
    if (s) { s.textContent = L('مش قادر أحمّل لغز النهاردة. جرّب تحديث الصفحة.', 'Could not load today\'s puzzle. Try reloading the page.'); s.className = 'status err'; }
  });
})();
