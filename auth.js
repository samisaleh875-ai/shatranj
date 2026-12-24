/* auth.js: حساب اللاعب. بيتحمّل على كل الصفحات اللي فيها لعب أو ألغاز أو تحليل.
   الزائر بيلعب عادي من غير حساب. لو مسجّل دخول، النتايج بتتحفظ على السيرفر. */
(function () {
  'use strict';
  var SC = window.SCAuth = { user: null };

  var AV = [
    ['\u265A', '#0f5c4a'], ['\u265B', '#a2362b'], ['\u265C', '#3b5a99'], ['\u265D', '#7a4fa0'],
    ['\u265E', '#b07a12'], ['\u265F', '#2c7a7b'], ['\u2654', '#4a4a4a'], ['\u2655', '#c0542f'],
    ['\u2656', '#2f6d46'], ['\u2657', '#8a3b6b'], ['\u2658', '#2d5d8a'], ['\u2659', '#6b5b2a']
  ];
  var COUNTRIES = ['EG', 'SA', 'AE', 'KW', 'QA', 'BH', 'OM', 'JO', 'LB', 'SY', 'IQ', 'PS', 'YE', 'LY', 'TN', 'DZ', 'MA', 'SD', 'SO', 'DJ', 'KM', 'MR',
    'TR', 'IR', 'PK', 'IN', 'ID', 'MY', 'BD', 'AF', 'FR', 'DE', 'GB', 'ES', 'IT', 'NL', 'BE', 'SE', 'NO', 'CH', 'AT', 'RU', 'UA', 'PL', 'US', 'CA', 'BR', 'MX', 'AR', 'AU', 'NZ', 'ZA', 'NG', 'KE', 'ET', 'CN', 'JP', 'KR'];
  SC.avatars = AV;
  SC.countries = COUNTRIES;

  SC.api = function (path, method, body) {
    var opt = { method: method || 'GET', credentials: 'same-origin', headers: {} };
    if (opt.method === 'POST') {
      opt.headers['content-type'] = 'application/json';
      opt.headers['x-requested-with'] = 'sc';
      opt.body = JSON.stringify(body || {});
    }
    return fetch(path, opt).then(function (r) {
      return r.json().catch(function () { return { error: 'server', message: 'حصلت مشكلة عندنا. جرّب تاني بعد شوية.' }; })
        .then(function (j) {
          if (!j || typeof j !== 'object' || Array.isArray(j)) j = { error: 'invalid_response', message: 'استجابة غير صالحة من السيرفر.' };
          j._status = r.status;
          return j;
        });
    }).catch(function () { return { error: 'network', message: 'مفيش اتصال بالسيرفر. اتأكد من النت وجرّب تاني.', _status: 0 }; });
  };

  SC.countryName = function (c) {
    if (!c) return '';
    try { return new Intl.DisplayNames(['ar'], { type: 'region' }).of(c) || c; } catch (e) { return c; }
  };
  SC.flag = function (c) {
    if (!c || c.length !== 2) return '';
    return String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65, 0x1F1E6 + c.charCodeAt(1) - 65);
  };
  SC.date = function (ts) {
    /* السيرفر بيرجّع ثواني في حتة، ونص ISO في حتة تانية — نتقبل الاتنين */
    var d;
    if (ts == null || ts === '') return '';
    if (typeof ts === 'string' && /[-:T]/.test(ts)) d = new Date(ts);
    else {
      var n = Number(ts);
      if (!isFinite(n)) return '';
      d = new Date(n > 1e11 ? n : n * 1000);
    }
    if (isNaN(d.getTime())) return '';
    try { return new Intl.DateTimeFormat('ar-EG-u-nu-latn', { year: 'numeric', month: 'long', day: 'numeric' }).format(d); } catch (e) { return d.toLocaleDateString(); }
  };
  SC.avatarEl = function (i, size) {
    var a = AV[i] || AV[0];
    var el = document.createElement('span');
    el.className = 'ac-av';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText = 'width:' + size + 'px;height:' + size + 'px;font-size:' + Math.round(size * 0.62) + 'px;background:' + a[1];
    el.textContent = a[0];
    return el;
  };

  /* ---------- toast + دعوة للزائر ---------- */
  var toastEl = null, toastTimer = null;
  SC.toast = function (msg, href) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'ac-toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.innerHTML = '';
    if (href) {
      var a = document.createElement('a'); a.href = href; a.textContent = msg; toastEl.appendChild(a);
    } else toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 5200);
  };
  function guestNudge() {
    try { if (sessionStorage.getItem('sc_nudge')) return; sessionStorage.setItem('sc_nudge', '1'); } catch (e) {}
    SC.toast('عايز تقدمك يتحفظ وتدخل لوحة الصدارة؟ اعمل حساب مجاني ←', '/account');
  }

  /* ---------- تسجيل النتايج ---------- */
  function sign(n) { return (n > 0 ? '+' : '') + n; }
  SC.gameResult = function (info) {
    SC.ready.then(function (u) {
      if (!u) { guestNudge(); return; }
      SC.api('/api/game', 'POST', info).then(function (r) {
        if (r && r.ok && r.counted) {
          var nextRating = Number(r.rating), delta = Number(r.delta);
          if (!isFinite(nextRating) || !isFinite(delta)) return;
          SC.user.rating = Math.round(nextRating);
          SC.toast('اتحفظت المباراة. تقييمك ' + SC.user.rating + ' (' + sign(Math.round(delta)) + ')');
        }
      });
    });
  };
  SC.puzzleSolved = function (id) {
    SC.ready.then(function (u) {
      if (!u) { guestNudge(); return; }
      SC.api('/api/puzzle', 'POST', { id: id }).then(function (r) {
        if (r && r.ok && r.counted) {
          var nextRating = Number(r.rating), delta = Number(r.delta);
          if (!isFinite(nextRating) || !isFinite(delta)) return;
          SC.user.rating = Math.round(nextRating);
          SC.toast(delta ? 'اتحفظ اللغز. تقييمك ' + SC.user.rating + ' (' + sign(Math.round(delta)) + ')' : 'اتحفظ اللغز في حسابك.');
        }
      });
    });
  };
  SC.analysisUsed = function () {
    SC.ready.then(function (u) { if (u) SC.api('/api/analysis', 'POST', {}); });
  };

  /* ---------- لينك «حسابي» في القائمة ---------- */
  function paintNav() {
    var a = document.querySelector('nav.main a[data-page="account"]');
    if (!a) return;
    if (SC.user) { a.removeAttribute('data-i18n'); a.textContent = SC.user.username; }
  }

  SC.refresh = function () {
    SC.ready = SC.api('/api/me').then(function (j) {
      SC.user = j && j.user ? j.user : null;
      paintNav();
      return SC.user;
    });
    return SC.ready;
  };
  SC.refresh();
  window.addEventListener('DOMContentLoaded', paintNav);

  /* ---------- عرض البروفايل (للحساب الشخصي والعام) ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function stat(label, val) {
    var d = el('div', 'ac-stat'); d.appendChild(el('b', null, String(val))); d.appendChild(el('span', 'small muted', label)); return d;
  }
  function spark(points) {
    if (points.length < 2) return null;
    var w = 300, h = 70, min = Math.min.apply(null, points), max = Math.max.apply(null, points);
    if (max === min) { max += 1; min -= 1; }
    var d = points.map(function (p, i) {
      return (i ? 'L' : 'M') + (i * (w - 8) / (points.length - 1) + 4).toFixed(1) + ' ' + (h - 6 - (p - min) * (h - 12) / (max - min)).toFixed(1);
    }).join(' ');
    var wrap = el('div', 'ac-spark');
    wrap.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="تغيّر التقييم" preserveAspectRatio="none"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/></svg>';
    return wrap;
  }
  function safeCount(value) {
    var n = Number(value);
    return value !== null && value !== '' && isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  }
  function safeRating(value) {
    var n = Number(value);
    return value !== null && value !== '' && isFinite(n) ? Math.round(n) : 0;
  }
  function safeText(value, max) {
    return typeof value === 'string' ? value.slice(0, max || 160) : '';
  }
  SC.renderProfile = function (root, u, hist) {
    if (!root) return;
    u = u && typeof u === 'object' ? u : {};
    var avatar = Number(u.avatar);
    avatar = Number.isInteger(avatar) && avatar >= 0 && avatar < AV.length ? avatar : 0;
    var username = safeText(u.username, 20);
    var country = typeof u.country === 'string' && /^[A-Z]{2}$/.test(u.country) && COUNTRIES.indexOf(u.country) >= 0 ? u.country : '';
    var games = safeCount(u.games), wins = safeCount(u.wins), draws = safeCount(u.draws);
    var losses = safeCount(u.losses), puzzles = safeCount(u.puzzles), analyses = safeCount(u.analyses);
    var rating = safeRating(u.rating);
    var history = hist && typeof hist === 'object' ? hist : null;
    var gameRows = history && Array.isArray(history.games) ? history.games.filter(function (g) { return g && typeof g === 'object'; }).slice(0, 100) : [];
    var puzzleRows = history && Array.isArray(history.puzzles) ? history.puzzles.filter(function (p) { return p && typeof p === 'object'; }).slice(0, 100) : [];

    root.replaceChildren();
    var head = el('div', 'ac-head');
    head.appendChild(SC.avatarEl(avatar, 72));
    var info = el('div', 'ac-info');
    info.appendChild(el('h2', 'ac-name', username || 'لاعب'));
    var meta = [];
    if (country) meta.push(SC.flag(country) + ' ' + SC.countryName(country));
    var joined = SC.date(u.created_at);
    if (joined) meta.push('انضم ' + joined);
    info.appendChild(el('p', 'small muted', meta.join(' · ')));
    head.appendChild(info);
    var rt = el('div', 'ac-rating');
    rt.appendChild(el('b', null, String(rating)));
    rt.appendChild(el('span', 'small muted', 'تقييم داخلي'));
    head.appendChild(rt);
    root.appendChild(head);

    var grid = el('div', 'ac-stats');
    grid.appendChild(stat('مباريات', games));
    grid.appendChild(stat('فوز', wins));
    grid.appendChild(stat('تعادل', draws));
    grid.appendChild(stat('خسارة', losses));
    grid.appendChild(stat('ألغاز اتحلّت', puzzles));
    grid.appendChild(stat('مرات التحليل', analyses));
    root.appendChild(grid);

    if (history) {
      var pts = gameRows.slice().reverse().map(function (g) {
        var n = Number(g.rating_after);
        return isFinite(n) ? n : null;
      }).filter(function (n) { return n !== null; });
      if (pts.length && gameRows.length) {
        var first = Number(gameRows[gameRows.length - 1].rating_before);
        if (isFinite(first)) pts.unshift(first);
      }
      var sp = spark(pts);
      if (sp) { root.appendChild(el('h3', 'ac-h3', 'تقييمك في آخر المباريات')); root.appendChild(sp); }
      root.appendChild(el('h3', 'ac-h3', 'آخر المباريات'));
      if (!gameRows.length) root.appendChild(el('p', 'small muted', 'لسه مفيش مباريات. العب ضد الحاسب وهتظهر هنا.'));
      else {
        var ul = el('ul', 'ac-list');
        gameRows.forEach(function (g) {
          var outcome = g.outcome === 'win' || g.outcome === 'loss' || g.outcome === 'draw' ? g.outcome : 'draw';
          var resultLabel = outcome === 'win' ? 'فوز' : outcome === 'loss' ? 'خسارة' : 'تعادل';
          var before = Number(g.rating_before), after = Number(g.rating_after);
          var delta = isFinite(before) && isFinite(after) ? Math.round(after - before) : null;
          var plies = safeCount(g.plies);
          var li = el('li');
          li.appendChild(el('b', 'ac-res ac-' + outcome, resultLabel));
          var detail = ' ' + safeText(g.opp_label, 60) + ' · ' + Math.ceil(plies / 2) + ' نقلة';
          var timeControl = safeText(g.time_control, 30);
          if (timeControl) detail += ' · ' + timeControl;
          if (delta !== null) detail += ' · ' + (delta > 0 ? '+' : '') + delta;
          li.appendChild(el('span', null, detail));
          li.appendChild(el('span', 'small muted ac-when', SC.date(g.created_at)));
          ul.appendChild(li);
        });
        root.appendChild(ul);
      }
      root.appendChild(el('h3', 'ac-h3', 'آخر الألغاز'));
      if (!puzzleRows.length) root.appendChild(el('p', 'small muted', 'لسه ما حلّيتش ألغاز بحسابك.'));
      else {
        var ul2 = el('ul', 'ac-list');
        puzzleRows.forEach(function (p) {
          var li = el('li');
          li.appendChild(el('b', 'ac-res ac-win', 'اتحلّ'));
          var pid = typeof p.puzzle_id === 'string' || typeof p.puzzle_id === 'number' ? safeText(String(p.puzzle_id), 40) : '';
          var gain = Number(p.rating_gain);
          var detail = ' لغز ' + pid + (p.rating_gain != null && p.rating_gain !== '' && isFinite(gain) && gain > 0 ? ' · +' + Math.round(gain) : '');
          li.appendChild(el('span', null, detail));
          li.appendChild(el('span', 'small muted ac-when', SC.date(p.solved_at)));
          ul2.appendChild(li);
        });
        root.appendChild(ul2);
      }
    }
  };
})();
