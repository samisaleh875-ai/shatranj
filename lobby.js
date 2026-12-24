/* lobby.js — اللوبي: تحديات مفتوحة + أعداد اللاعبين، تحديث كل 5 ثواني. */
(function () {
  'use strict';
  var list = document.getElementById('lbList');
  if (!list) return;
  var empty = document.getElementById('lbEmpty');
  var msgEl = document.getElementById('lbMsg');
  var timer = null;
  function setNum(id, v) { var el = document.getElementById(id); if (el) el.textContent = String(v == null ? 0 : v); }
  function msg(t, k) { if (msgEl) { msgEl.textContent = t || ''; msgEl.className = 'status ' + (k || 'info'); } }
  function row(c) {
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:10px 14px';
    var info = document.createElement('div');
    info.style.cssText = 'flex:1;min-width:160px';
    info.innerHTML = '<b></b> <span class="small muted"></span>';
    info.querySelector('b').textContent = c.name || 'لاعب';
    info.querySelector('span').textContent = ' · ' + c.minutes + '+' + c.inc;
    var btn = document.createElement('button');
    btn.className = 'btn btn-primary';
    btn.type = 'button';
    btn.textContent = 'ادخل';
    btn.addEventListener('click', function () {
      btn.disabled = true; msg('بندخل الغرفة…', 'info');
      fetch('/api/live/join', { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' }, body: JSON.stringify({ code: c.code, name: playerName() }) })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (d && d.ok) { location.href = '/encyclopedia/live?code=' + d.code + '&t=' + encodeURIComponent(d.token) + '&c=b'; return; }
          btn.disabled = false; msg((d && d.message) || 'مش قادرين ندخل الغرفة.', 'bad'); load();
        })
        .catch(function () { btn.disabled = false; msg('مش قادرين نوصل للسيرفر.', 'bad'); });
    });
    d.appendChild(info); d.appendChild(btn);
    return d;
  }
  function playerName() {
    try { if (window.SCAuth && SCAuth.user && SCAuth.user.username) return SCAuth.user.username; } catch (e) {}
    return 'لاعب';
  }
  function load() {
    fetch('/api/live/lobby?_=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d) return;
        setNum('lbOnline', d.online); setNum('lbPlaying', d.playing); setNum('lbQueued', d.queued);
        var ch = d.challenges || [];
        list.innerHTML = '';
        if (empty) empty.hidden = ch.length > 0;
        ch.forEach(function (c) { list.appendChild(row(c)); });
      })
      .catch(function () {});
  }
  /* ---------- البحث عن خصم من أي مكان في العالم ---------- */
  var qBtn = document.getElementById('lbQuick');
  var qBox = document.getElementById('lbQuickBox');
  var qTxt = document.getElementById('lbQuickTxt');
  var qCancel = document.getElementById('lbQuickCancel');
  var qTimer = null;

  function cid() {
    try {
      var v = localStorage.getItem('live_cid');
      if (!v) { v = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('live_cid', v); }
      return v;
    } catch (e) { return ''; }
  }
  function tc() {
    var sel = document.getElementById('lbTc');
    var v = (sel && sel.value) || '5+0';
    var parts = v.split('+');
    return { minutes: parseInt(parts[0], 10) || 5, inc: parseInt(parts[1], 10) || 0 };
  }
  function stopSearch(msg, kind) {
    if (qTimer) { clearInterval(qTimer); qTimer = null; }
    if (qBtn) qBtn.disabled = false;
    if (qBox) qBox.hidden = true;
    if (msg) msg(msg, kind || 'info');
  }
  function matched(code, token, color) {
    if (qTimer) { clearInterval(qTimer); qTimer = null; }
    if (qDeadline) { clearTimeout(qDeadline); qDeadline = null; }
    if (qTxt) qTxt.textContent = 'لقينا خصم، بنفتح اللوحة…';
    location.href = '/encyclopedia/live?code=' + encodeURIComponent(code) + '&t=' + encodeURIComponent(token || '') + '&c=' + (color || 'w');
  }
  function poll() {
    fetch('/api/live/quick?cid=' + encodeURIComponent(cid()), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.matched && d.code && d.token) matched(d.code, d.token, d.color);
      })
      .catch(function () {});
  }
  var qDeadline = null;
  function noOpponent() {
    fetch('/api/live/quick/cancel', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ cid: cid() })
    }).catch(function () {});
    stopSearch('', 'info');
    if (qBox) {
      qBox.hidden = false;
      qBox.innerHTML = '<p class="status info" style="margin:0 0 10px">مفيش حد في الطابور دلوقتي على الوقت ده. مش محتاج تستنى: العب ضد الحاسب، أو اعمل غرفة وابعت الكود لصاحبك.</p>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn btn-primary" href="/#play">العب ضد الحاسب</a>' +
        '<a class="btn btn-ghost" href="/encyclopedia/live">اعمل غرفة وابعت الكود</a>' +
        '<button class="btn btn-ghost" type="button" id="lbQuickRetry">دوّر تاني</button></div>';
      var r = document.getElementById('lbQuickRetry');
      if (r) r.addEventListener('click', function () { location.href = '/lobby'; });
    }
  }
  function search() {
    var c = cid();
    if (!c) { msg('المتصفح مش مسموح له بالتخزين، افتح الصفحة في وضع عادي.', 'bad'); return; }
    var t = tc();
    if (qBtn) qBtn.disabled = true;
    if (qBox) qBox.hidden = false;
    if (qTxt) qTxt.textContent = 'بندوّر على خصم بنفس الوقت… سيب الصفحة مفتوحة.';
    fetch('/api/live/quick', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ cid: c, minutes: t.minutes, inc: t.inc, name: playerName() })
    }).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) { stopSearch((d && d.message) || 'مش قادرين نبدأ البحث.', 'bad'); return; }
      if (d.matched && d.code && d.token) { matched(d.code, d.token, d.color); return; }
      if (qTimer) clearInterval(qTimer);
      qTimer = setInterval(function () { if (!document.hidden) poll(); }, 3000);
      poll();
      if (qDeadline) clearTimeout(qDeadline);
      qDeadline = setTimeout(noOpponent, 45000);
    }).catch(function () { stopSearch('مش قادرين نوصل للسيرفر.', 'bad'); });
  }
  function cancel() {
    var c = cid();
    fetch('/api/live/quick/cancel', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
      body: JSON.stringify({ cid: c })
    }).catch(function () {});
    stopSearch('اتلغى البحث.', 'info');
  }
  if (qBtn) qBtn.addEventListener('click', search);
  if (qCancel) qCancel.addEventListener('click', cancel);

  load();
  timer = setInterval(load, 15000);
  if (/[?&]quick=1/.test(location.search)) setTimeout(search, 400);
  document.addEventListener('visibilitychange', function () { if (document.hidden) { clearInterval(timer); timer = null; } else if (!timer) { load(); timer = setInterval(load, 15000); } });
})();
