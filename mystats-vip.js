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

  function num(n) {
    try { return Number(n || 0).toLocaleString('ar-EG-u-nu-latn'); } catch (e) { return String(n || 0); }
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
    if (noteEl) noteEl.textContent = 'الشارات بتفتح مع الاشتراك المميز.';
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
      var tc = g.time_control || 'غير محدد';
      var opp = (g.opp_label || 'غير محدد').trim();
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
    [['آخر ' + num(recent.length) + ' مباراة', (net >= 0 ? '+' : '') + num(net) + ' تقييم'],
     ['أفضل مباراة', (best > 0 ? '+' : '') + num(best)],
     ['أضعف وقت', worstTc ? worstTc.tc : '—'],
     ['عدد المباريات المسجّلة', num(games.length)]].forEach(function (pair) {
      var d = el('div');
      d.appendChild(el('b', '', pair[1]));
      d.appendChild(el('span', 'small muted', pair[0]));
      kpi.appendChild(d);
    });
    advBox.appendChild(kpi);

    advBox.appendChild(table('حسب الوقت', ['الوقت', 'مباريات', 'فوز', 'تعادل', 'خسارة', 'نسبة الفوز'],
      Object.keys(byTc).map(function (k) { var r = byTc[k]; return [k, num(r.n), num(r.w), num(r.d), num(r.l), pct(r.w, r.n)]; })));

    advBox.appendChild(table('حسب الخصم', ['الخصم', 'مباريات', 'فوز', 'خسارة', 'نسبة الفوز'],
      Object.keys(byOpp).map(function (k) { var r = byOpp[k]; return [k, num(r.n), num(r.w), num(r.l), pct(r.w, r.n)]; })));

    var gap = el('p', 'small muted');
    gap.textContent = 'ملاحظة صريحة: الافتتاحية ونوع الموقف مش مسجّلين في بيانات المباريات على السيرفر دلوقتي، فمفيش أرقام ليهم هنا. لما التسجيل يتوسّع هتظهر في نفس الجدول.';
    advBox.appendChild(gap);
    advBox.hidden = false;
    if (advLocked) advLocked.hidden = true;
    return { worstTc: worstTc, losses: games.filter(function (g) { return g.outcome === 'loss'; }).length, net: net };
  }

  function table(title, headers, rows) {
    var wrap = el('div');
    wrap.appendChild(el('p', 'small muted', title));
    if (!rows.length) { wrap.appendChild(el('p', 'small muted', 'مفيش بيانات كفاية لسه.')); return wrap; }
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
      tasks.push({ id: 'review', t: 'راجع مباراة خسرتها', d: 'افتح مراجعة المباراة وحلّل الأخطاء النقلات اللي كلّفتك اللعب.', href: '/game-review', label: 'مراجعة مباراة' });
    }
    tasks.push({
      id: 'tc',
      t: ctx.worstTc && ctx.worstTc.n ? 'درّب على الوقت اللي بتخسر فيه أكتر: ' + ctx.worstTc.tc : 'درّب على وقت واحد ثابت الأسبوع ده',
      d: 'حل ألغاز بنفس الوقت اللي بيلعب فيه أكتر، وخد تلميح واحد بس في كل لغز.',
      href: '/puzzles', label: 'ألغاز'
    });
    tasks.push({ id: 'studies', t: 'احفظ موقف من مبارياتك في دراساتي', d: 'افتح التحليل، حمّل موقف، واحفظه عشان ترجع له.', href: '/analyze', label: 'التحليل' });
    tasks.push({ id: 'endgame', t: 'درس نهايات واحد', d: 'النهايات أكتر حاجة بتتنسي. خد نوع نهاية واحد واتمرن عليه.', href: '/endgames', label: 'النهايات' });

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
      prog.textContent = 'خلصت ' + num(n) + ' من ' + num(tasks.length) + ' مهام الأسبوع (' + weekKey() + ').';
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
      { id: 'firstwin', t: 'أول فوز', on: wins >= 1, how: 'اكسب مباراة واحدة' },
      { id: 'ten', t: '١٠ مباريات', on: gamesCount >= 10, how: 'العب ١٠ مباريات' },
      { id: 'fifty', t: '٥٠ لغز', on: puzzles >= 50, how: 'حل ٥٠ لغز' },
      { id: 'streak7', t: 'سلسلة ٧ أيام', on: streak >= 7, how: 'حل لغز كل يوم ٧ أيام ورا بعض' },
      { id: 'r1200', t: 'تقييم ١٢٠٠+', on: rating >= 1200, how: 'وصّل تقييمك لـ١٢٠٠' },
      { id: 'studies5', t: '٥ دراسات', on: studiesCount >= 5, how: 'احفظ ٥ دراسات في دراساتي' }
    ];
    badgesBox.innerHTML = '';
    var earned = 0;
    list.forEach(function (b) {
      if (b.on) earned++;
      var chip = el('span', 'ms-badge' + (b.on ? ' on' : ''), (b.on ? '★ ' : '☆ ') + b.t);
      chip.title = b.on ? 'حصلت عليها' : 'لسه: ' + b.how;
      badgesBox.appendChild(chip);
    });
    if (noteEl) noteEl.textContent = 'حصلت على ' + num(earned) + ' من ' + num(list.length) + ' شارة. الباقي مكتوب في تفاصيل كل شارة.';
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
          if (noteEl) noteEl.textContent = 'مش قادرين نجيب بياناتك دلوقتي. جرّب تحديث الصفحة.';
        });
    });
  }

  boot();
})();
