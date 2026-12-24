/* بحث الموسوعة: فهرس JSON محلي، بدون سيرفر */
(function () {
  var IDX = window.SEARCH_INDEX || [];
  var AR_DIACRITICS = /[\u064B-\u0652\u0670\u0640]/g;

  function norm(s) {
    s = (s || '').toString().toLowerCase();
    s = s.replace(AR_DIACRITICS, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
    s = s.replace(/\u0649/g, '\u064A');
    s = s.replace(/\u0629/g, '\u0647');
    s = s.replace(/\u0624/g, '\u0648');
    s = s.replace(/\u0626/g, '\u064A');
    s = s.replace(/[\u060C\u061B\u061F.,:;!?()\[\]{}"'«»\u2013\u2014-]/g, ' ');
    s = s.replace(/\s+/g, ' ').trim();
    return s;
  }

  var DOCS = IDX.map(function (d) {
    var body = d.x || '';
    var extra = d.d || '';
    return {
      u: d.u, t: d.t, h: d.h,
      x: extra ? (body + ' ' + extra) : body,
      nt: norm(d.t), nh: norm(d.h), nx: norm(body), nd: norm(extra)
    };
  });

  function score(d, toks) {
    var s = 0;
    for (var i = 0; i < toks.length; i++) {
      var k = toks[i], hit = false;
      if (d.nt.indexOf(k) > -1) { s += 8; hit = true; }
      if (d.nh.indexOf(k) > -1) { s += 5; hit = true; }
      var c = d.nx.split(k).length - 1;
      if (c > 0) { s += Math.min(c, 6); hit = true; }
      var c2 = d.nd ? (d.nd.split(k).length - 1) : 0;
      if (c2 > 0) { s += Math.min(c2, 4); hit = true; }
      if (!hit) return 0;
    }
    return s;
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escAttr(s) {
    return esc(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function safeHref(value) {
    var href = String(value || '').trim();
    if (!href || /^(?:javascript|data|vbscript):/i.test(href) || /^\/\//.test(href)) return '#';
    try {
      var url = new URL(href, location.href);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') return '#';
      return url.href;
    } catch (e) {
      return '#';
    }
  }

  function snippet(d, toks) {
    var x = d.x, nx = d.nx, pos = -1;
    for (var i = 0; i < toks.length; i++) {
      var p = nx.indexOf(toks[i]);
      if (p > -1 && (pos < 0 || p < pos)) pos = p;
    }
    if (pos < 0) pos = 0;
    var a = Math.max(0, pos - 70), b = Math.min(x.length, pos + 160);
    var s = (a > 0 ? '…' : '') + x.slice(a, b) + (b < x.length ? '…' : '');
    s = esc(s);
    for (var j = 0; j < toks.length; j++) {
      var t = toks[j].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try { s = s.replace(new RegExp('(' + t + ')', 'gi'), '<mark>$1</mark>'); } catch (e) {}
    }
    return s;
  }

  var q = document.getElementById('sq');
  var out = document.getElementById('sres');
  var meta = document.getElementById('smeta');
  var empty = document.getElementById('sempty');
  if (!q || !out) return;

  function run() {
    var raw = (q.value || '').trim();
    var toks = norm(raw).split(' ').filter(function (t) { return t.length > 1 || /[0-9]/.test(t); });
    out.innerHTML = '';
    if (!toks.length) {
      if (meta) meta.textContent = '';
      if (empty) empty.hidden = true;
      return;
    }
    var res = [];
    for (var i = 0; i < DOCS.length; i++) {
      var sc = score(DOCS[i], toks);
      if (sc > 0) res.push([sc, DOCS[i]]);
    }
    res.sort(function (a, b) { return b[0] - a[0]; });
    var total = res.length;
    res = res.slice(0, 25);
    if (empty) empty.hidden = total > 0;
    var _en = (document.documentElement.getAttribute('lang') || 'ar').toLowerCase().indexOf('en') === 0;
    if (meta) meta.textContent = total ? (_en
      ? (total + (total > 25 ? ' — first 25' : '') + ' results')
      : ('عدد النتايج: ' + total + (total > 25 ? ' — بأول ٢٥' : ''))) : '';
    var html = '';
    for (var k = 0; k < res.length; k++) {
      var d = res[k][1];
      html += '<li><a href="' + escAttr(safeHref(d.u)) + '">' + esc(d.h || d.t || d.u) + '</a><p>' + snippet(d, toks) + '</p></li>';
    }
    out.innerHTML = html;
    var _sp = _en ? '/en/search' : '/search';
    try { history.replaceState(null, '', raw ? (_sp + '?q=' + encodeURIComponent(raw)) : _sp); } catch (e) {}
  }

  var timer = null;
  q.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 180); });
  q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { clearTimeout(timer); run(); } });
  var go = document.getElementById('sgo');
  if (go) go.addEventListener('click', run);

  var m = location.search.match(/[?&]q=([^&]*)/);
  if (m) {
    try { q.value = decodeURIComponent(m[1].replace(/\+/g, ' ')); }
    catch (e) { q.value = ''; }
  }
  run();
})();
