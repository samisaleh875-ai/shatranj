/* مدرب الألغاز — لغز بتقييم قريب من مستوى الزائر، وتقييم بيتحدّث بعد كل لغز.
   البيانات (2590 لغز) بتتحمّل بشكل مؤجل بعد ما الصفحة تخلص تحميل، ومفيش أي طلب خارجي. */
(function () {
  'use strict';
  var LS = 'sc_ptr_v1';
  var DATA_SRC = '/rated-puzzles.js';
  var root = document.getElementById('board') ? document.querySelector('main') : null;
  if (!root || !window.Chess) return;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }

  var elR = document.getElementById('ptrRating');
  var elNext = document.getElementById('ptrNext');
  var st = { r: 1200, n: 0, ids: [] };
  try {
    var s = JSON.parse(localStorage.getItem(LS) || 'null');
    if (s && typeof s.r === 'number' && isFinite(s.r)) {
      st.r = Math.max(400, Math.min(4000, Math.round(s.r)));
      st.n = typeof s.n === 'number' && isFinite(s.n) ? Math.max(0, Math.floor(s.n)) : 0;
      st.ids = Array.isArray(s.ids) ? s.ids.filter(function (id) { return typeof id === 'string' || (typeof id === 'number' && isFinite(id)); }).slice(-800) : [];
    }
  } catch (e) {}

  function save() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }
  function paintR() {
    if (elR) elR.textContent = String(Math.round(st.r));
    var sv = document.getElementById('ptrSolved');
    if (sv) sv.textContent = String(st.n);
  }
  paintR();

  var player = null, cur = null, wrongs = 0, done = false;

  var THEMES = [
    ['fork', 'الشوكة', 'Fork'], ['pin', 'التثبيت', 'Pin'], ['skewer', 'السيخ', 'Skewer'],
    ['discoveredAttack', 'الهجوم المكشوف', 'Discovered attack'], ['sacrifice', 'التضحية', 'Sacrifice'],
    ['hangingPiece', 'قطعة بلا حماية', 'Hanging piece'], ['deflection', 'إبعاد المدافع', 'Deflection'],
    ['attraction', 'الاستدراج', 'Attraction'], ['mateIn1', 'مات في نقلة', 'Mate in 1'],
    ['mateIn2', 'مات في نقلتين', 'Mate in 2'], ['backRankMate', 'مات الصف الأخير', 'Back-rank mate'],
    ['promotion', 'الترقية', 'Promotion'], ['endgame', 'النهايات', 'Endgame']
  ];
  var elTheme = document.getElementById('ptrTheme');
  if (elTheme) {
    var saved = '';
    try { saved = localStorage.getItem(LS + '_theme') || ''; } catch (e) {}
    THEMES.forEach(function (x) {
      var o = document.createElement('option');
      o.value = x[0]; o.textContent = L(x[1], x[2]);
      elTheme.appendChild(o);
    });
    if (THEMES.some(function (x) { return x[0] === saved; })) elTheme.value = saved;
  }

  function pick(all) {
    var th = elTheme ? elTheme.value : '';
    var list = th ? all.filter(function (p) { return String(p.th || '').split(' ').indexOf(th) >= 0; }) : all;
    if (!list.length) list = all;
    var near = list.filter(function (p) { return Math.abs(p.r - st.r) <= 120 && st.ids.indexOf(p.id) < 0; });
    if (near.length < 8) near = list.filter(function (p) { return Math.abs(p.r - st.r) <= 250; });
    if (!near.length) near = list.slice().sort(function (a, b) { return Math.abs(a.r - st.r) - Math.abs(b.r - st.r); }).slice(0, 20);
    return near[Math.floor(Math.random() * near.length)];
  }

  function score(w) {
    var exp = 1 / (1 + Math.pow(10, (cur.r - st.r) / 400));
    var sc = w ? 1 : 0;
    var K = 24;
    st.r = Math.max(400, Math.round(st.r + K * (sc - exp)));
    if (w) { st.n++; if (st.ids.indexOf(cur.id) < 0) st.ids.push(cur.id); if (st.ids.length > 800) st.ids = st.ids.slice(-800); }
    save(); paintR();
  }

  function show(ratingChange) {
    var d = document.createElement('div');
    d.className = 'ptr-delta';
    d.textContent = ratingChange > 0 ? '+' + ratingChange : String(ratingChange);
    d.style.cssText = 'font-weight:800;font-size:1.1rem;color:' + (ratingChange > 0 ? '#1b8a6b' : '#c0392b');
    var m = document.getElementById('meta');
    if (m) { m.appendChild(d); setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 4000); }
  }

  /* الحاجز اليومي: كل لغز بياخد تصريح من السيرفر الأول. لو الحد خلص، بنقول
     للزائر بالعربي وصل لحد فين — مش بنرمي خطأ. ولو الشبكة وقعت، بنسيب اللعب
     يكمل (الحد قاعدة تجارية مش حماية أمنية). */
  var gateBusy = false;
  function ticket(cb) {
    if (gateBusy) return;
    gateBusy = true;
    var done = function (d) { gateBusy = false; cb(d || { allowed: true, offline: true }); };
    try {
      fetch('/api/puzzle/ticket', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
        .then(function (r) { return r.json(); })
        .then(done, function () { done({ allowed: true, offline: true }); });
    } catch (e) { done({ allowed: true, offline: true }); }
  }
  function limitMsg(d) {
    var el = document.getElementById('status');
    if (!el) return;
    el.className = 'status info';
    el.textContent = L('وصلت إلى حد ألغاز اليوم (', 'You have reached today\'s puzzle limit (') + (typeof d.limit === 'number' && isFinite(d.limit) && d.limit > 0 ? Math.floor(d.limit) : 10) + L(' لغز). ', ' puzzles). ')
      + L('يتجدد الحد بعد منتصف الليل بتوقيت القاهرة. ', 'The limit resets after midnight Cairo time. ');
    var offer = document.createElement('strong');
    offer.textContent = L('مع VIP تلعب ألغازًا بلا حد يومي', 'VIP members can solve puzzles with no daily limit');
    el.appendChild(offer);
    el.appendChild(document.createTextNode(' — '));
    var link = document.createElement('a');
    link.href = EN ? '/en/vip' : '/vip';
    link.textContent = L('اشترك من هنا', 'Subscribe here');
    el.appendChild(link);
  }

  function start(list) {
    if (!player) {
      player = new window.Chess.PuzzlePlayer(root, list);
      window.__ptr = player;
      var orig = player.setStatus.bind(player);
      player.setStatus = function (key, kind, suffix) {
        orig(key, kind, suffix);
        if (key === 'puzzleWrong') wrongs++;
        if (key === 'puzzleSolved' && !done) {
          done = true;
          var before = st.r;
          score(wrongs === 0);
          show(Math.round(st.r - before));
          /* الزائر بيحل، بس النتيجة مش بتتحفظ في حساب — نقولها له صريحة */
          if (!(window.SCAuth && window.SCAuth.user)) {
            var se = document.getElementById('status');
            if (se) {
              var note = document.createElement('span');
              note.className = 'small muted';
              note.appendChild(document.createTextNode(L(' — حُلّ اللغز، لكنه غير محفوظ. ', ' — Solved, but not saved. ')));
              var login = document.createElement('a');
              login.href = EN ? '/en/account' : '/account';
              login.textContent = L('سجّل الدخول', 'Sign in');
              note.appendChild(login);
              note.appendChild(document.createTextNode(L(' حتى يُحفظ في حسابك.', ' so it is saved to your account.')));
              se.appendChild(note);
            }
          }
        }
      };
    }
    done = false; wrongs = 0;
    cur = pick(list);
    player.load(cur);
    var mv = document.getElementById('meta');
    if (mv) {
      var tag = document.createElement('span');
      tag.className = 'badge latin-num';
      tag.setAttribute('dir', 'ltr');
      tag.textContent = L('تقييم اللغز ', 'Puzzle rating ') + cur.r;
      mv.insertBefore(tag, mv.firstChild);
    }
  }

  function boot() {
    var first = function (d) {
      if (d && d.allowed === false) { limitMsg(d); return; }
      if (window.RATED_PUZZLES && window.RATED_PUZZLES.length) { start(window.RATED_PUZZLES); return; }
      loadData();
    };
    ticket(first);
    return;
  }
  function loadData() {
    var s = document.createElement('script');
    s.src = DATA_SRC;
    s.async = true;
    s.onload = function () {
      if (window.RATED_PUZZLES && window.RATED_PUZZLES.length) start(window.RATED_PUZZLES);
      else { var el = document.getElementById('status'); if (el) el.textContent = L('تعذّر تحميل الألغاز. حدّث الصفحة ثم أعد المحاولة.', 'The puzzles could not be loaded. Refresh the page and try again.'); }
    };
    s.onerror = function () { var el = document.getElementById('status'); if (el) el.textContent = L('تعذّر تحميل الألغاز. حدّث الصفحة ثم أعد المحاولة.', 'The puzzles could not be loaded. Refresh the page and try again.'); };
    document.body.appendChild(s);
  }

  if (elNext) elNext.addEventListener('click', function () {
    if (!done && cur) { var before = st.r; score(false); show(Math.round(st.r - before)); done = true; }
    ticket(function (d) {
      if (d && d.allowed === false) { limitMsg(d); return; }
      if (window.RATED_PUZZLES) start(window.RATED_PUZZLES);
    });
  });

  /* تغيير النوع بيحمّل لغز جديد من غير خصم تقييم */
  if (elTheme) elTheme.addEventListener('change', function () {
    try { localStorage.setItem(LS + '_theme', elTheme.value); } catch (e) {}
    if (!window.RATED_PUZZLES) return;
    ticket(function (d) {
      if (d && d.allowed === false) { limitMsg(d); return; }
      start(window.RATED_PUZZLES);
    });
  });

  /* التلميح: بياخد تصريح من السيرفر الأول (٣ في اليوم مجانًا)، وبعدها بيوري
     القطعة اللي محتاجة تتحرك من غير ما يقول النقلة. */
  var elHint = document.getElementById('ptrHint');
  var elHintInfo = document.getElementById('ptrHintInfo');
  function hintInfo(txt) { if (elHintInfo) elHintInfo.textContent = txt || ''; }
  if (elHint) elHint.addEventListener('click', function () {
    if (!player || done) { hintInfo(L('ابدأ لغزًا أولًا.', 'Start a puzzle first.')); return; }
    fetch('/api/puzzle/hint', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.allowed === false) {
          if (elHintInfo) {
            elHintInfo.replaceChildren();
            elHintInfo.appendChild(document.createTextNode(L('وصلت إلى حد تلميحات اليوم (', 'You have reached today\'s hint limit (') +
              (typeof d.limit === 'number' && isFinite(d.limit) && d.limit > 0 ? Math.floor(d.limit) : 3) +
              L('). يتجدد الحد بعد منتصف الليل بتوقيت القاهرة. ', '). The limit resets after midnight Cairo time. ')));
            var vip = document.createElement('b');
            vip.textContent = L('مع VIP التلميحات بلا حد', 'VIP hints are unlimited');
            elHintInfo.appendChild(vip);
            elHintInfo.appendChild(document.createTextNode(' — '));
            var vipLink = document.createElement('a');
            vipLink.href = EN ? '/en/vip' : '/vip';
            vipLink.textContent = L('اشترك من هنا', 'Subscribe here');
            elHintInfo.appendChild(vipLink);
          }
          return;
        }
        hintInfo(d && d.vip ? L('تلميح — VIP بلا حدود.', 'Hint — VIP has no limit.') : L('تلميح ', 'Hint ') + (d.used || '') + L(' من ', ' of ') + (d.limit || 3) + L(' اليوم.', ' today.'));
        if (player && player.hint) player.hint();
      })
      .catch(function () { if (player && player.hint) player.hint(); });
  });

  if (document.readyState === 'complete') setTimeout(boot, 60);
  else window.addEventListener('load', function () { setTimeout(boot, 60); });
})();
