/* arena.js — صفحة الأرينا: بطولة كل ساعتين، ٣+٢، ساعة واحدة. */
(function () {
  'use strict';
  var root = document.getElementById('arRoot');
  if (!root) return;
  var REDIRECTED = false;

  function cid() {
    try {
      var v = localStorage.getItem('live_cid');
      if (!v) { v = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('live_cid', v); }
      return v;
    } catch (e) { return ''; }
  }
  function name() {
    try { if (window.SCAuth && SCAuth.user && SCAuth.user.username) return SCAuth.user.username; } catch (e) {}
    return 'لاعب';
  }
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  function num(v, fallback) { var n = Number(v); return Number.isFinite(n) ? n : (fallback || 0); }
  function mmss(ms) {
    ms = Math.max(0, num(ms));
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function half(v) { return (Math.round(num(v) * 2) / 2).toString(); }

  function render(d) {
    if (!d || !d.ok || !d.arena || typeof d.arena !== 'object') { root.innerHTML = '<p class="status bad">مش قادرين نجيب حالة البطولة دلوقتي.</p>'; return; }
    var a = d.arena;
    var now = num(d.now);
    if (d.me && d.me.room && d.me.token && !REDIRECTED) {
      REDIRECTED = true;
      location.href = '/encyclopedia/live?code=' + encodeURIComponent(d.me.room) + '&t=' + encodeURIComponent(d.me.token) + '&c=' + (d.me.color === 'b' ? 'b' : 'w') + '&arena=' + encodeURIComponent(String(a.id || ''));
      return;
    }
    var state, when = '';
    if (a.status === 'open') {
      state = d.joinOpen ? 'مفتوحة للانضمام' : 'الانضمام بيفتح قبل البداية بربع ساعة';
      when = 'بتبدأ بعد ' + mmss(a.start - now);
    } else if (a.status === 'running') {
      state = 'شغالة دلوقتي';
      when = 'فاضل ' + mmss(a.end - now);
    } else {
      state = 'خلصت';
      when = 'اللي جاية بعد شوية';
    }
    var h = '<div class="card" style="margin-top:16px">' +
      '<p class="small muted" style="margin:0">أرينا ' + esc(a.label) + ' · ' + esc(a.day) + ' · ' + num(a.minutes) + '+' + num(a.inc) + ' · ساعة واحدة</p>' +
      '<h2 style="margin:8px 0 4px">' + esc(state) + '</h2>' +
      '<p class="small muted" style="margin:0">' + esc(when) + ' · ' + num(a.players) + ' لاعب داخلين</p>';
    if (d.joined && d.me && typeof d.me === 'object') {
      h += '<p style="margin:12px 0 0">أنت داخل البطولة: <b>' + half(d.me.score) + '</b> نقطة في <b>' + num(d.me.games) + '</b> مباراة.</p>' +
        '<p class="small muted" style="margin:6px 0 0">' + (d.me.room ? 'بتلعب دلوقتي…' : 'مستني التزويج، الصفحة بتتحدث لوحدها.') + '</p>';
    } else if (a.status !== 'closed') {
      h += '<p style="margin:14px 0 0"><button class="btn btn-primary btn-xl" id="arJoin" type="button">ادخل البطولة</button></p>';
    }
    h += '</div>';

    var st = d.standings || [];
    h += '<div class="card" style="margin-top:16px"><h2 style="margin-top:0;font-size:1.15rem">الترتيب</h2>';
    if (!Array.isArray(st) || !st.length) h += '<p class="small muted">لسه محدش دخل.</p>';
    else {
      h += '<div style="display:grid;gap:8px">';
      st.forEach(function (r) { if (!r || typeof r !== 'object') return;
        h += '<div style="display:flex;gap:12px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:10px;padding:8px 12px">' +
          '<b style="min-width:28px" dir="ltr">' + num(r.rank) + '</b>' +
          '<span style="flex:1">' + esc(r.name) + '</span>' +
          '<b dir="ltr">' + half(r.score) + '</b>' +
          '<span class="small muted" dir="ltr">' + num(r.games) + ' مباراة</span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    var up = Array.isArray(d.upcoming) ? d.upcoming : [];
    if (up.length) {
      h += '<div class="card" style="margin-top:16px"><h2 style="margin-top:0;font-size:1.15rem">المواعيد الجاية</h2><p class="small muted" style="margin:0">' +
        up.map(function (s) { return esc(s && s.label); }).join(' · ') + ' (بتوقيت القاهرة)</p></div>';
    }
    root.innerHTML = h;
    var b = document.getElementById('arJoin');
    if (b) b.addEventListener('click', join);
  }

  function join() {
    var b = document.getElementById('arJoin');
    if (b) b.disabled = true;
    fetch('/api/arena/join', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ cid: cid(), name: name() })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) { if (b) b.disabled = false; alert((d && d.message) || 'مش قادرين ندخل البطولة.'); return; }
      load();
    }).catch(function () { if (b) b.disabled = false; });
  }

  /* ١٥ ثانية أثناء البطولة، ودقيقتان في غير ذلك. لا مؤقت ولا طلبات أثناء إخفاء التبويب. */
  var BUSY = false, loadT = null;
  function load() {
    return fetch('/api/arena/state?cid=' + encodeURIComponent(cid()), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) { BUSY = !!(d && d.ok && d.joined && d.arena && d.arena.status === 'running'); render(d); })
      .catch(function () {});
  }
  function loadNext() {
    if (loadT) clearTimeout(loadT);
    loadT = null;
    if (document.hidden || REDIRECTED) return;
    loadT = setTimeout(function () {
      loadT = null;
      load().then(loadNext, loadNext);
    }, BUSY ? 15000 : 120000);
  }
  load().then(loadNext, loadNext);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      if (loadT) clearTimeout(loadT);
      loadT = null;
      return;
    }
    load().then(loadNext, loadNext);
  });
})();
