/* pz.js — ألغاز مصنّفة: تقييم لكل لغز وتقييم للاعب، مواضيع، تقدّم، وسلسلة أيام.
   الألغاز من قاعدة ألغاز ليتشس المفتوحة (CC0)، وكل حل متحقَّق آليًا على محرّك الموقع. */
(function () {
  'use strict';
  var C = window.Chess;
  if (!C || !window.PZRATED_OK) { /* البيانات بتتحمّل من /pzr/index.json */ }
  var K_RATING = 'pzr_rating', K_THEME = 'pzr_theme', K_STREAK = 'pzr_streak', K_BEST = 'pzr_best', K_DAY = 'pzr_day', K_SOLVED = 'pzr_solved', K_PLAYED = 'pzr_played', K_IDS = 'pzr_ids';

  var THEMES = {
    mateIn1: { ar: 'كش مات في نقلة', en: 'Mate in 1' },
    mateIn2: { ar: 'كش مات في نقلتين', en: 'Mate in 2' },
    mateIn3: { ar: 'كش مات في 3 نقلات', en: 'Mate in 3' },
    backRankMate: { ar: 'مات الصف الأخير', en: 'Back-rank mate' },
    smotheredMate: { ar: 'المات المخنوق', en: 'Smothered mate' },
    fork: { ar: 'شوكة', en: 'Fork' },
    pin: { ar: 'تعليق', en: 'Pin' },
    skewer: { ar: 'تخليل', en: 'Skewer' },
    discoveredAttack: { ar: 'هجوم مكتشف', en: 'Discovered attack' },
    doubleCheck: { ar: 'كش مزدوج', en: 'Double check' },
    sacrifice: { ar: 'تضحية', en: 'Sacrifice' },
    deflection: { ar: 'إبعاد المدافع', en: 'Deflection' },
    attraction: { ar: 'جذب القطعة', en: 'Attraction' },
    clearance: { ar: 'إخلاء المربع', en: 'Clearance' },
    interference: { ar: 'قطع الخط', en: 'Interference' },
    xRay: { ar: 'أشعة إكس', en: 'X-ray' },
    hangingPiece: { ar: 'قطعة معلّقة', en: 'Hanging piece' },
    trappedPiece: { ar: 'قطعة محاصرة', en: 'Trapped piece' },
    promotion: { ar: 'ترقية', en: 'Promotion' },
    underPromotion: { ar: 'ترقية لقطعة أقل', en: 'Under-promotion' },
    endgame: { ar: 'نهاية لعب', en: 'Endgame' },
    middlegame: { ar: 'وسط اللعب', en: 'Middlegame' },
    opening: { ar: 'افتتاح', en: 'Opening' },
    kingsideAttack: { ar: 'هجوم على جناح الملك', en: 'Kingside attack' },
    defensiveMove: { ar: 'نقلة دفاعية', en: 'Defensive move' },
    quietMove: { ar: 'نقلة هادئة', en: 'Quiet move' },
    capturingDefender: { ar: 'أسر المدافع', en: 'Capture the defender' },
    zugzwang: { ar: 'زوجتسوانج', en: 'Zugzwang' },
    exposedKing: { ar: 'ملك مكشوف', en: 'Exposed king' },
    attackingF2F7: { ar: 'هجوم على f2/f7', en: 'Attacking f2/f7' }
  };

  var S = {
    ar: {
      yourTurn: 'دورك: لاقي أفضل نقلة.', wrong: 'مش أحسن نقلة. جرّب تاني أو شوف الحل.',
      solved: 'صح! اللغز اتحل.', newP: 'لغز جديد', ratingL: 'تقييمك في الألغاز',
      themeL: 'الموضوع', all: 'كل المواضيع', solvedL: 'ألغاز محلولة', streakL: 'أيام ورا بعض',
      need: 'داخل…', guestNote: 'التقييم محفوظ على جهازك. سجّل دخول عشان يتحفظ في حسابك ويظهر في لوحة الصدارة.',
      dash: 'لوحة تقدّمك', last30: 'آخر 30 يوم', byTheme: 'بالموضوع', recent: 'آخر المحاولات',
      none: 'لسه محلتش ألغاز. ابدأ بلغز واحد.', ok: 'صح', bad: 'غلط', noData: 'مفيش بيانات لسه.',
      rateDelta: 'تقييمك دلوقتي {r} ({d})', loginCta: 'سجّل دخول',
      provTitle: 'لسه مفيش تقييم حقيقي — بيبدأ يتحسب من أول لغز تحله', prov: 'لسه مفيش تقييم', noRating: 'مفيش تقييم لسه'
    },
    en: {
      yourTurn: 'Your turn: find the best move.', wrong: 'Not the best move. Try again or show the solution.',
      solved: 'Correct! Puzzle solved.', newP: 'New puzzle', ratingL: 'Your puzzle rating',
      themeL: 'Theme', all: 'All themes', solvedL: 'Puzzles solved', streakL: 'Day streak',
      need: 'Loading…', guestNote: 'Your rating is saved on this device. Sign in to keep it in your account and on the leaderboard.',
      dash: 'Your progress', last30: 'Last 30 days', byTheme: 'By theme', recent: 'Recent attempts',
      none: 'No puzzles solved yet. Start with one.', ok: 'Correct', bad: 'Wrong', noData: 'No data yet.',
      rateDelta: 'Rating now {r} ({d})', loginCta: 'Sign in',
      provTitle: 'No real rating yet — it starts counting from your first puzzle', prov: 'Not rated yet', noRating: 'No rating yet'
    }
  };
  var L = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar' ? S.ar : S.en;
  function T(k) { return (window.T && window.T(k)) || L[k] || k; }
  function tname(code) { var m = THEMES[code]; return m ? (L === S.ar ? m.ar : m.en) : code; }

  function ls(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }

  var st = {
    rating: parseInt(ls(K_RATING, '1200'), 10) || 1200,
    theme: ls(K_THEME, ''),
    streak: parseInt(ls(K_STREAK, '0'), 10) || 0,
    best: parseInt(ls(K_BEST, '0'), 10) || 0,
    solved: parseInt(ls(K_SOLVED, '0'), 10) || 0,
    played: parseInt(ls(K_PLAYED, '0'), 10) || 0,
    rated: (parseInt(ls(K_PLAYED, '0'), 10) || 0) > 0,
    logged: false
  };

  var idx = null, bands = {}, pool = [], lastId = '', cur = null, t0 = 0, reported = false, pp = null;

  /* ---------- تحميل البيانات على دفعات حسب التقييم ---------- */
  function bandKeys() { return idx ? Object.keys(idx).map(Number).sort(function (a, b) { return a - b; }) : []; }
  function nearestBand(r) {
    var ks = bandKeys(), best = ks[0], bd = 1e9;
    ks.forEach(function (k) { var d = Math.abs(k + 125 - r); if (d < bd) { bd = d; best = k; } });
    return best;
  }
  function loadBand(k) {
    if (!idx || bands[k] || !idx[String(k)]) return Promise.resolve();
    return fetch('/pzr/' + idx[String(k)].file).then(function (r) { return r.json(); }).then(function (list) {
      bands[k] = list;
      list.forEach(function (p) { p.themes = (p.t || '').split(' ').filter(Boolean); pool.push(p); });
    }).catch(function () {});
  }
  function ensurePool(min) {
    if (!idx) return Promise.resolve();
    var k = nearestBand(st.rating);
    var chain = loadBand(k);
    bandKeys().sort(function (a, b) { return Math.abs(a + 125 - st.rating) - Math.abs(b + 125 - st.rating); }).slice(0, 4).forEach(function (kk) {
      chain = chain.then(function () { return pool.length < (min || 40) ? loadBand(kk) : null; });
    });
    return chain;
  }
  function tierRange(tier) {
    if (tier === 'easy') return [600, 1200];
    if (tier === 'medium') return [1200, 1600];
    if (tier === 'hard') return [1600, 2000];
    if (tier === 'expert') return [2000, 3000];
    /* «الكل» للمجاني = سهل + متوسط بس (صعب وخبير لـVIP) */
    if (tier === 'all') {
      var u = (window.SCAuth && window.SCAuth.user) || null;
      if (!(u && u.vip)) return [600, 1600];
    }
    return [0, 9999];
  }

  function pick() {
    var tier = (pp && pp.tier) || 'all';
    var range = tierRange(tier);
    var lo = Math.max(range[0], st.rating - 250), hi = Math.min(range[1], st.rating + 250);
    var cand = pool.filter(function (p) {
      if (p.i === lastId) return false;
      if (p.r < lo || p.r > hi) return false;
      if (st.theme && p.themes.indexOf(st.theme) < 0) return false;
      return true;
    });
    if (!cand.length) {
      cand = pool.filter(function (p) { return p.i !== lastId && p.r >= range[0] && p.r <= range[1] && (!st.theme || p.themes.indexOf(st.theme) >= 0); });
    }
    if (!cand.length) cand = pool.filter(function (p) { return p.i !== lastId; });
    if (!cand.length) return null;
    /* الأقرب لتقييمك أولًا مع عشوائية بسيطة */
    cand.sort(function (a, b) { return Math.abs(a.r - st.rating) - Math.abs(b.r - st.rating); });
    var top = cand.slice(0, Math.min(12, cand.length));
    return top[Math.floor(Math.random() * top.length)];
  }

  function nextPuzzle() {
    if (!pp) return;
    /* حد الألغاز اليومي للمجاني (١٠) — الفرض في الواجهة لحد تحصين السيرفر */
    if (window.SCEntitlement) {
      var gatePuzzle = window.SCEntitlement.can('puzzle');
      if (!gatePuzzle.allowed) {
        var msgPuzzle = window.SCEntitlement.limitMessage('puzzle', gatePuzzle);
        if (typeof window.SCEntitlement.notify === 'function') window.SCEntitlement.notify(msgPuzzle);
        var sEl = document.getElementById('pzStatus') || document.getElementById('status');
        if (sEl) { sEl.textContent = msgPuzzle; sEl.className = 'status bad'; }
        return;
      }
      window.SCEntitlement.consume('puzzle');
    }
    var p = pick();
    if (!p) {
      ensurePool(400).then(function () { var q = pick(); if (q) pp.load({ id: q.i, fen: q.f, moves: q.m, tier: 'all', rating: q.r }); });
      return;
    }
    lastId = p.i;
    cur = { id: p.i, rating: p.r, themes: p.themes };
    reported = false;
    pp.load({ id: p.i, fen: p.f, moves: p.m, tier: 'all', rating: p.r });
    if (pool.length < 30) ensurePool(400);
  }

  /* ---------- التقييم ---------- */
  function elo(before, prating, ok, played) {
    var K = played < 30 ? 40 : 24;
    var exp = 1 / (1 + Math.pow(10, (prating - before) / 400));
    var d = Math.round(K * ((ok ? 1 : 0) - exp));
    if (d > 60) d = 60; if (d < -60) d = -60;
    if (ok && d < 1) d = 1;
    if (!ok && d > -1) d = -1;
    return d;
  }
  function today() { var d = new Date(); return d.toISOString().slice(0, 10); }
  function yesterday() { return new Date(Date.now() - 86400000).toISOString().slice(0, 10); }

  function applyLocal(ok) {
    var before = st.rating;
    var d = elo(before, cur.rating, ok, st.solved);
    st.rating = Math.max(400, before + d);
    lsSet(K_RATING, st.rating);
    st.played++; st.rated = true; lsSet(K_PLAYED, st.played);
    if (ok) {
      st.solved++;
      lsSet(K_SOLVED, st.solved);
      var day = ls(K_DAY, '');
      if (day !== today()) { st.streak = day === yesterday() ? st.streak + 1 : 1; lsSet(K_DAY, today()); }
      if (st.streak > st.best) { st.best = st.streak; lsSet(K_BEST, st.best); }
    }
    paintStats();
    return d;
  }

  function report(ok) {
    if (!cur || reported) return;
    reported = true;
    /* نفس اللغز مايتحسبش مرتين — زي السيرفر بالظبط */
    var seen = ls(K_IDS, '');
    if (seen.split(',').indexOf(cur.id) >= 0) return;
    lsSet(K_IDS, seen ? (seen + ',' + cur.id) : cur.id);
    var secs = Math.max(1, Math.round((Date.now() - t0) / 1000));
    if (!st.logged) { applyLocal(ok); return; }
    fetch('/api/puzzle/attempt', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ id: cur.id, ok: ok, prating: cur.rating, theme: cur.themes[0] || '', seconds: secs })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) {
        st.rating = d.rating; st.streak = d.streak; st.best = d.best;
        st.played++; st.rated = true; lsSet(K_PLAYED, st.played);
        lsSet(K_RATING, st.rating); lsSet(K_STREAK, st.streak); lsSet(K_BEST, st.best);
        paintStats();
        if (typeof d.delta === 'number') flashDelta(d.delta);
        loadDash();
      } else { applyLocal(ok); }
    }).catch(function () { applyLocal(ok); });
  }

  /* ---------- واجهة ---------- */
  function $(id) { return document.getElementById(id); }
  function flashDelta(d) {
    var el = $('pzRating');
    if (!el) return;
    el.classList.remove('up', 'down');
    el.classList.add(d > 0 ? 'up' : 'down');
    setTimeout(function () { if (el) el.classList.remove('up', 'down'); }, 1600);
  }
  function paintStats() {
    var r = $('pzRating');
    if (r) {
      if (st.rated) { r.textContent = String(st.rating); r.removeAttribute('title'); }
      else { r.textContent = '—'; r.title = L.provTitle; }
    }
    var s = $('pzStreak'); if (s) s.textContent = String(st.streak);
    var so = $('pzSolved'); if (so) so.textContent = String(st.solved);
  }
  function fillThemes() {
    var sel = $('pzTheme');
    if (!sel || sel.dataset.ready) return;
    sel.dataset.ready = '1';
    var all = document.createElement('option');
    all.value = ''; all.textContent = L.all;
    sel.appendChild(all);
    var used = {};
    Object.keys(THEMES).forEach(function (k) { used[k] = 1; });
    Object.keys(used).sort(function (a, b) { return tname(a).localeCompare(tname(b)); }).forEach(function (k) {
      var o = document.createElement('option');
      o.value = k; o.textContent = tname(k);
      sel.appendChild(o);
    });
    sel.value = st.theme || '';
    sel.addEventListener('change', function () { st.theme = sel.value; lsSet(K_THEME, st.theme); nextPuzzle(); });
  }

  function loadDash() {
    var box = $('pzDash');
    if (!box) return;
    if (!st.logged) {
      box.innerHTML = '<p class="small muted">' + L.guestNote + ' <a href="/account">' + L.loginCta + '</a></p>';
      return;
    }
    fetch('/api/puzzle/stats', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d) { box.innerHTML = '<p class="small muted">' + L.noData + '</p>'; return; }
      if (typeof d.rating === 'number' && d.rating > 0) st.rating = d.rating;
      if (typeof d.total === 'number') { st.played = d.total; st.rated = d.total > 0; lsSet(K_PLAYED, st.played); }
      if (typeof d.streak === 'number') st.streak = d.streak;
      if (typeof d.best === 'number') st.best = d.best;
      st.solved = d.correct || st.solved;
      paintStats();
      var h = '';
      h += '<div class="pzd-stats">' +
        '<div><span class="small muted">' + L.ratingL + '</span><b>' + (st.rated ? d.rating : '—') + '</b></div>' +
        '<div><span class="small muted">' + L.solvedL + '</span><b>' + (d.correct || 0) + '</b></div>' +
        '<div><span class="small muted">' + L.streakL + '</span><b>' + (d.streak || 0) + '</b></div>' +
        '</div>';
      if (d.days && d.days.length) {
        var max = 1; d.days.forEach(function (x) { if (x.n > max) max = x.n; });
        h += '<p class="small muted" style="margin:12px 0 4px">' + L.last30 + '</p><div class="pzd-days">';
        d.days.forEach(function (x) {
          var pct = Math.round(100 * x.n / max);
          h += '<i title="' + x.d + ' · ' + x.ok + '/' + x.n + '" style="height:' + Math.max(6, pct) + '%"></i>';
        });
        h += '</div>';
      }
      if (d.themes && d.themes.length) {
        h += '<p class="small muted" style="margin:14px 0 4px">' + L.byTheme + '</p><div class="pzd-themes">';
        d.themes.forEach(function (x) {
          h += '<span class="pzd-t">' + tname(x.theme) + ' <b>' + x.ok + '/' + x.n + '</b></span>';
        });
        h += '</div>';
      }
      if (d.recent && d.recent.length) {
        h += '<p class="small muted" style="margin:14px 0 4px">' + L.recent + '</p><ul class="pzd-recent">';
        d.recent.slice(0, 8).forEach(function (x) {
          h += '<li><span class="' + (x.ok ? 'ok' : 'bad') + '">' + (x.ok ? L.ok : L.bad) + '</span> ' +
            '<span class="small muted">' + (x.rating_before || '') + ' → ' + (x.rating_after || '') + '</span></li>';
        });
        h += '</ul>';
      }
      box.innerHTML = h;
    }).catch(function () { box.innerHTML = '<p class="small muted">' + L.noData + '</p>'; });
  }

  /* ---------- التهيئة ---------- */
  function init(player, root) {
    pp = player;
    paintStats();
    fillThemes();
    pp.next = function () { nextPuzzle(); };
    fetch('/pzr/index.json', { cache: 'force-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      idx = j;
      return ensurePool(120);
    }).then(function () { nextPuzzle(); loadDash(); })
      .catch(function () { try { pp.next = null; } catch (e) {} });

    if (window.SCAuth && window.SCAuth.ready) {
      window.SCAuth.ready.then(function (u) {
        if (u) {
          st.logged = true;
          if (u.puzzle_rating) { st.rating = u.puzzle_rating; }
          paintStats();
        }
        loadDash();
      }).catch(function () { loadDash(); });
    } else { loadDash(); }
  }

  window.PZ = {
    init: init,
    onLoad: function (p) { t0 = Date.now(); reported = false; },
    onSolved: function (p) { report(true); },
    onWrong: function (p) { report(false); },
    themes: THEMES,
    tname: tname,
    state: st
  };
})();
