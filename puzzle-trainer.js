/* مدرب الألغاز — لغز بتقييم قريب من مستوى الزائر، وتقييم بيتحدّث بعد كل لغز.
   البيانات (2590 لغز) بتتحمّل بشكل مؤجل بعد ما الصفحة تخلص تحميل، ومفيش أي طلب خارجي. */
(function () {
  'use strict';
  var LS = 'sc_ptr_v1';
  var DATA_SRC = '/rated-puzzles.js';
  var root = document.getElementById('board') ? document.querySelector('main') : null;
  if (!root || !window.Chess) return;

  var elR = document.getElementById('ptrRating');
  var elNext = document.getElementById('ptrNext');
  var st = { r: 1200, n: 0, ids: [] };
  try {
    var s = JSON.parse(localStorage.getItem(LS) || 'null');
    if (s && typeof s.r === 'number') { st.r = s.r; st.n = s.n || 0; st.ids = s.ids || []; }
  } catch (e) {}

  function save() { try { localStorage.setItem(LS, JSON.stringify(st)); } catch (e) {} }
  function paintR() {
    if (elR) elR.textContent = String(Math.round(st.r));
    var sv = document.getElementById('ptrSolved');
    if (sv) sv.textContent = String(st.n);
  }
  paintR();

  var player = null, cur = null, wrongs = 0, done = false;

  function pick(list) {
    var near = list.filter(function (p) { return Math.abs(p.r - st.r) <= 120 && st.ids.indexOf(p.id) < 0; });
    if (near.length < 8) near = list.filter(function (p) { return Math.abs(p.r - st.r) <= 250; });
    if (!near.length) near = list;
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
    el.innerHTML = 'وصلت لحد ألغاز النهاردة (' + (d.limit || 10) + ' لغز). '
      + 'بيرجع من الأول بعد نص الليل بتوقيت القاهرة. '
      + '<b>مع VIP بتلعب ألغاز بلا حد يومي</b> — <a href="/vip">اشترك من هنا — ٥٠ جنيه في الشهر</a>.';
  }

  function start(list) {
    if (!player) {
      player = new window.Chess.PuzzlePlayer(root, list);
      window.__ptr = player;
      var orig = player.setStatus.bind(player);
      player.setStatus = function (key, kind, suffix) {
        orig(key, kind, suffix);
        if (key === 'puzzleSolved' && !done) {
          done = true;
          var before = st.r;
          score(wrongs === 0);
          show(Math.round(st.r - before));
          /* الزائر بيحل، بس النتيجة مش بتتحفظ في حساب — نقولها له صريحة */
          if (!(window.SCAuth && window.SCAuth.user)) {
            var se = document.getElementById('status');
            if (se) se.innerHTML += ' <span class="small muted">— اتحل، بس مش متحفظ. <a href="/account">سجّل دخول</a> عشان يتحفظ في حسابك.</span>';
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
      tag.textContent = 'تقييم اللغز ' + cur.r;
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
      else { var el = document.getElementById('status'); if (el) el.textContent = 'مقدرناش نحمّل الألغاز. جرّب تحديث الصفحة.'; }
    };
    s.onerror = function () { var el = document.getElementById('status'); if (el) el.textContent = 'مقدرناش نحمّل الألغاز. جرّب تحديث الصفحة.'; };
    document.body.appendChild(s);
  }

  if (elNext) elNext.addEventListener('click', function () {
    if (!done && cur) { var before = st.r; score(false); show(Math.round(st.r - before)); done = true; }
    ticket(function (d) {
      if (d && d.allowed === false) { limitMsg(d); return; }
      if (window.RATED_PUZZLES) start(window.RATED_PUZZLES);
    });
  });

  /* التلميح: بياخد تصريح من السيرفر الأول (٣ في اليوم مجانًا)، وبعدها بيوري
     القطعة اللي محتاجة تتحرك من غير ما يقول النقلة. */
  var elHint = document.getElementById('ptrHint');
  var elHintInfo = document.getElementById('ptrHintInfo');
  function hintInfo(txt) { if (elHintInfo) elHintInfo.textContent = txt || ''; }
  if (elHint) elHint.addEventListener('click', function () {
    if (!player || done) { hintInfo('ابدأ لغز الأول.'); return; }
    fetch('/api/puzzle/hint', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.allowed === false) {
          if (elHintInfo) {
            elHintInfo.innerHTML = 'وصلت لحد تلميحات النهاردة (' + (d.limit || 3) + '). '
              + 'بيرجع من الأول بعد نص الليل بتوقيت القاهرة. '
              + '<b>مع VIP التلميحات بلا حد</b> — <a href="/vip">اشترك من هنا — ٥٠ جنيه في الشهر</a>.';
          }
          return;
        }
        hintInfo(d && d.vip ? 'تلميح — VIP بلا حدود.' : 'تلميح ' + (d.used || '') + ' من ' + (d.limit || 3) + ' النهاردة.');
        if (player && player.hint) player.hint();
      })
      .catch(function () { if (player && player.hint) player.hint(); });
  });

  if (document.readyState === 'complete') setTimeout(boot, 60);
  else window.addEventListener('load', function () { setTimeout(boot, 60); });
})();
