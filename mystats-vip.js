/* mystats-vip.js — أقسام VIP في صفحة «إحصائياتي»: إحصائيات متقدمة، خطة أسبوعية، وشارات.
   كل الأرقام من بيانات حقيقية: /api/me + /api/history + تقدّم الألغاز على الجهاز + عدد الدراسات. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var sec = $('msVip');
  if (!sec) return;
  sec.hidden = false;

  var advBox = $('msAdv'), advLocked = $('msAdvLocked');
  var planBox = $('msPlan'), planLocked = $('msPlanLocked');
  var badgesBox = $('msBadges'), noteEl = $('msVipNote');
  var PLAN_KEY = 'sc.weeklyplan.v1';
  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? en : ar; }

  function num(n) {
    try { return Number(n || 0).toLocaleString(EN ? 'en-GB' : 'ar-EG-u-nu-latn'); } catch (e) { return String(n || 0); }
  }
  function pct(a, b) { return b ? Math.round(100 * a / b) + '%' : '—'; }

  function weekKey(d) {
    d = d || new Date();
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - day + 3);
    var first = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
    var fday = (first.getUTCDay() + 6) % 7;
    first.setUTCDate(first.getUTCDate() - fday + 3);
    var week = 1 + Math.round((t - first) / (7 * 86400000));
    return t.getUTCFullYear() + '-W' + String(week).padStart(2, '0');
  }

  function readPlan() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(PLAN_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || raw.week !== weekKey()) raw = { week: weekKey(), done: {} };
    return raw;
  }
  function writePlan(p) { try { localStorage.setItem(PLAN_KEY, JSON.stringify(p)); } catch (e) {} }

  function locked() {
    if (advLocked) advLocked.hidden = false;
    if (planLocked) planLocked.hidden = false;
    if (advBox) advBox.hidden = true;
    if (planBox) planBox.hidden = true;
    if (badgesBox) badgesBox.innerHTML = '';
    if (noteEl) noteEl.textContent = T('الشارات بتفتح مع الاشتراك المميز.', 'Badges open with the VIP subscription.');
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (typeof text === 'string') n.textContent = text;
    return n;
  }

  function renderAdvanced(user, games) {
    var byTc = {}, byOpp = {}, i;
    for (i = 0; i < games.length; i++) {
      var g = games[i];
      var tc = g.time_control || T('غير محدد', 'Unspecified');
      var opp = (g.opp_label || T('غير محدد', 'Unspecified')).trim();
      if (!byTc[tc]) byTc[tc] = { n: 0, w: 0, d: 0, l: 0 };
      if (!byOpp[opp]) byOpp[opp] = { n: 0, w: 0, d: 0, l: 0 };
      byTc[tc].n++; byOpp[opp].n++;
      if (g.outcome === 'win') { byTc[tc].w++; byOpp[opp].w++; }
      else if (g.outcome === 'draw') { byTc[tc].d++; byOpp[opp].d++; }
      else { byTc[tc].l++; byOpp[opp].l++; }
    }

    var worstTc = null;
    Object.keys(byTc).forEach(function (k) {
      var r = byTc[k];
      var rate = r.n ? r.w / r.n : 1;
      if (!worstTc || rate < worstTc.rate) worstTc = { tc: k, rate: rate, n: r.n };
    });

    var recent = games.slice(0, 10);
    var net = 0, best = 0, worst = 0;
    recent.forEach(function (g) {
      var d = (Number(g.rating_after) || 0) - (Number(g.rating_before) || 0);
      net += d;
      if (d > best) best = d;
      if (d < worst) worst = d;
    });

    advBox.innerHTML = '';
    var kpi = el('div', 'ms-kpi');
    [[T('آخر ', 'Last ') + num(recent.length) + T(' مباراة', ' games'), (net >= 0 ? '+' : '') + num(net) + T(' تقييم', ' rating')],
     [T('أفضل مباراة', 'Best game'), (best > 0 ? '+' : '') + num(best)],
     [T('أضعف وقت', 'Weakest time control'), worstTc ? worstTc.tc : '—'],
     [T('عدد المباريات المسجّلة', 'Recorded games'), num(games.length)]].forEach(function (pair) {
      var d = el('div');
      d.appendChild(el('b', '', pair[1]));
      d.appendChild(el('span', 'small muted', pair[0]));
      kpi.appendChild(d);
    });
    advBox.appendChild(kpi);

    advBox.appendChild(table(T('حسب الوقت', 'By time control'), [T('الوقت', 'Time'), T('مباريات', 'Games'), T('فوز', 'Wins'), T('تعادل', 'Draws'), T('خسارة', 'Losses'), T('نسبة الفوز', 'Win rate')],
      Object.keys(byTc).map(function (k) { var r = byTc[k]; return [k, num(r.n), num(r.w), num(r.d), num(r.l), pct(r.w, r.n)]; })));

    advBox.appendChild(table(T('حسب الخصم', 'By opponent'), [T('الخصم', 'Opponent'), T('مباريات', 'Games'), T('فوز', 'Wins'), T('خسارة', 'Losses'), T('نسبة الفوز', 'Win rate')],
      Object.keys(byOpp).map(function (k) { var r = byOpp[k]; return [k, num(r.n), num(r.w), num(r.l), pct(r.w, r.n)]; })));

    var gap = el('p', 'small muted');
    gap.textContent = T('ملاحظة صريحة: الافتتاحية ونوع الموقف مش مسجّلين في بيانات المباريات على السيرفر دلوقتي، فمفيش أرقام ليهم هنا. لما التسجيل يتوسّع هتظهر في نفس الجدول.',
      'Openings and position types are not stored in the server game records yet, so they are not shown here. They will appear in the same table when recording expands.');
    advBox.appendChild(gap);
    advBox.hidden = false;
    if (advLocked) advLocked.hidden = true;
    return { worstTc: worstTc, losses: games.filter(function (g) { return g.outcome === 'loss'; }).length, net: net };
  }

  function table(title, headers, rows) {
    var wrap = el('div');
    wrap.appendChild(el('p', 'small muted', title));
    if (!rows.length) { wrap.appendChild(el('p', 'small muted', T('مفيش بيانات كفاية لسه.', 'Not enough data yet.'))); return wrap; }
    var t = el('table');
    var thead = el('thead'), tr = el('tr');
    headers.forEach(function (h) { tr.appendChild(el('th', '', h)); });
    thead.appendChild(tr); t.appendChild(thead);
    var tb = el('tbody');
    rows.forEach(function (r) {
      var row = el('tr');
      r.forEach(function (c) { row.appendChild(el('td', '', String(c))); });
      tb.appendChild(row);
    });
    t.appendChild(tb);
    wrap.appendChild(t);
    return wrap;
  }

  function renderPlan(ctx, studiesCount) {
    var plan = readPlan();
    var tasks = [];
    if (ctx.losses > 0) {
      tasks.push({ id: 'review', t: T('راجع مباراة خسرتها', 'Review a game you lost'), d: T('افتح مراجعة المباراة وحلّل الأخطاء النقلات اللي كلّفتك اللعب.', 'Open game review and analyse the moves that cost you the game.'), href: EN ? '/en/game-review' : '/game-review', label: T('مراجعة مباراة', 'Game review') });
    }
    tasks.push({
      id: 'tc',
      t: ctx.worstTc && ctx.worstTc.n ? T('درّب على الوقت اللي بتخسر فيه أكتر: ', 'Train the time control where you lose most: ') + ctx.worstTc.tc : T('درّب على وقت واحد ثابت الأسبوع ده', 'Train one steady time control this week'),
      d: T('حل ألغاز بنفس الوقت اللي بيلعب فيه أكتر، وخد تلميح واحد بس في كل لغز.', 'Solve puzzles at the time control you play most, and take only one hint per puzzle.'),
      href: EN ? '/en/puzzles' : '/puzzles', label: T('ألغاز', 'Puzzles')
    });
    tasks.push({ id: 'studies', t: T('احفظ موقف من مبارياتك في دراساتي', 'Save a position from your games in My studies'), d: T('افتح التحليل، حمّل موقف، واحفظه عشان ترجع له.', 'Open analysis, load a position, and save it so you can return to it.'), href: EN ? '/en/analyze' : '/analyze', label: T('التحليل', 'Analysis') });
    tasks.push({ id: 'endgame', t: T('درس نهايات واحد', 'One endgame lesson'), d: T('النهايات أكتر حاجة بتتنسي. خد نوع نهاية واحد واتمرن عليه.', 'Endgames are easy to forget. Pick one ending type and practise it.'), href: EN ? '/en/endgames' : '/endgames', label: T('النهايات', 'Endgames') });

    planBox.innerHTML = '';
    var done = 0;
    tasks.forEach(function (task) {
      var row = el('label', 'ms-task' + (plan.done[task.id] ? ' done' : ''));
      var cb = el('input');
      cb.type = 'checkbox';
      cb.checked = !!plan.done[task.id];
      if (cb.checked) done++;
      cb.addEventListener('change', function () {
        plan.done[task.id] = cb.checked;
        writePlan(plan);
        row.classList.toggle('done', cb.checked);
        updateProgress();
      });
      var body = el('span');
      body.appendChild(el('b', 'ms-task-t', task.t));
      body.appendChild(el('span', 'small muted', task.d));
      body.appendChild(document.createTextNode(' '));
      var a = el('a', '', task.label);
      a.href = task.href;
      body.appendChild(a);
      row.appendChild(cb);
      row.appendChild(body);
      planBox.appendChild(row);
    });
    var prog = el('p', 'small muted');
    planBox.appendChild(prog);
    function updateProgress() {
      var n = 0;
      tasks.forEach(function (t) { if (plan.done[t.id]) n++; });
      prog.textContent = T('خلصت ', 'Finished ') + num(n) + T(' من ', ' of ') + num(tasks.length) + T(' مهام الأسبوع (', ' weekly tasks (') + weekKey() + ').';
    }
    updateProgress();
    planBox.hidden = false;
    if (planLocked) planLocked.hidden = true;
  }

  function renderBadges(user, games, studiesCount) {
    var streak = 0, puzzles = Number(user && user.puzzles) || 0;
    try { streak = parseInt(localStorage.getItem('pzr_streak') || '0', 10) || 0; } catch (e) { streak = 0; }
    var gamesCount = Number(user && user.games) || games.length || 0;
    var wins = Number(user && user.wins) || 0;
    var rating = Number(user && user.rating) || 0;

    var list = [
      { id: 'firstwin', t: T('أول فوز', 'First win'), on: wins >= 1, how: T('اكسب مباراة واحدة', 'Win one game') },
      { id: 'ten', t: T('١٠ مباريات', '10 games'), on: gamesCount >= 10, how: T('العب ١٠ مباريات', 'Play 10 games') },
      { id: 'fifty', t: T('٥٠ لغز', '50 puzzles'), on: puzzles >= 50, how: T('حل ٥٠ لغز', 'Solve 50 puzzles') },
      { id: 'streak7', t: T('سلسلة ٧ أيام', '7-day streak'), on: streak >= 7, how: T('حل لغز كل يوم ٧ أيام ورا بعض', 'Solve a puzzle every day for 7 days') },
      { id: 'r1200', t: T('تقييم ١٢٠٠+', 'Rating 1200+'), on: rating >= 1200, how: T('وصّل تقييمك لـ١٢٠٠', 'Reach a rating of 1200') },
      { id: 'studies5', t: T('٥ دراسات', '5 studies'), on: studiesCount >= 5, how: T('احفظ ٥ دراسات في دراساتي', 'Save 5 studies') }
    ];
    badgesBox.innerHTML = '';
    var earned = 0;
    list.forEach(function (b) {
      if (b.on) earned++;
      var chip = el('span', 'ms-badge' + (b.on ? ' on' : ''), (b.on ? '★ ' : '☆ ') + b.t);
      chip.title = b.on ? T('حصلت عليها', 'Earned') : T('لسه: ', 'Still needed: ') + b.how;
      badgesBox.appendChild(chip);
    });
    if (noteEl) noteEl.textContent = T('حصلت على ', 'You have earned ') + num(earned) + T(' من ', ' of ') + num(list.length) + T(' شارة. الباقي مكتوب في تفاصيل كل شارة.', ' badges. Hover a badge to see how to earn the rest.');
  }

  function boot() {
    var ent = window.SCEntitlement;
    var ready = ent ? ent.ready() : Promise.resolve({ state: 'unknown' });
    ready.then(function (st) {
      if (!st || st.state !== 'vip') { locked(); return; }
      return fetch('/api/me', { credentials: 'same-origin', cache: 'no-store' })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var user = d && d.user ? d.user : null;
          var hist = user
            ? fetch('/api/history', { credentials: 'same-origin', cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; })
            : Promise.resolve({});
          return hist.then(function (h) {
            var games = (h && h.games) || [];
            var ctx = renderAdvanced(user || {}, games);
            var studiesP = window.SamiStudies ? window.SamiStudies.count() : Promise.resolve(0);
            return studiesP.then(function (count) {
              if (ent) ent.setStudiesCount(count);
              renderPlan(ctx, count);
              renderBadges(user || {}, games, count);
            });
          });
        })
        .catch(function () {
          if (noteEl) noteEl.textContent = T('مش قادرين نجيب بياناتك دلوقتي. جرّب تحديث الصفحة.', 'We cannot load your data right now. Try reloading the page.');
        });
    });
  }

  boot();
})();
