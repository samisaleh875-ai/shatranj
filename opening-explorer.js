/* openings.js — عارض الافتتاحيات: العب النقلات وشوف اسم الافتتاحية ورقم ECO وامتداداتها.
   بيعتمد على محرك الموقع نفسه (engine.js) وقاعدة أسماء الافتتاحيات المفتوحة (CC0). */
(function () {
  'use strict';
  var C = window.Chess, O = window.OPENINGS || [];
  if (!C || !O.length) return;

  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  /* الأسماء العربية في ملف مشترك: openings-ar.js */
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  function arName(en) { return EN ? en : (window.arOpeningName || function (x) { return x; })(en); }
  var pos, line, board, sel, targets, last;

  function uciOf(m) { return C.sqName(m.from) + C.sqName(m.to) + (m.promo ? m.promo : ''); }

  function matches(prefix) {
    var out = [], i;
    for (i = 0; i < O.length; i++) {
      var u = O[i][2];
      if (u === prefix) out.push(O[i]);
      else if (u.indexOf(prefix + ' ') === 0 && prefix) out.push(O[i]);
    }
    return out;
  }

  function paint() {
    board.render(pos, {
      sel: sel, targets: targets || [],
      lastFrom: last ? last.from : null, lastTo: last ? last.to : null
    });
    var prefix = line.join(' ');
    var exact = null, deeper = [], i;
    for (i = 0; i < O.length; i++) {
      var u = O[i][2];
      if (prefix === '') { deeper.push(O[i]); continue; }
      if (u === prefix) exact = O[i];
      else if (u.indexOf(prefix + ' ') === 0) deeper.push(O[i]);
    }
    deeper.sort(function (a, b) { return a[2].length - b[2].length; });
    var now = document.getElementById('oNow'), eco = document.getElementById('oEco');
    if (now) now.textContent = prefix === '' ? L('الموقف الابتدائي', 'Starting position')
      : (exact ? arName(exact[1]) : (deeper.length ? L('من ', 'From ') + arName(deeper[0][1].split(':')[0]) : L('موقف غير معروف في القاعدة', 'Position not found in the database')));
    if (eco) eco.textContent = prefix === '' ? '—' : (exact ? exact[0] : (deeper.length ? deeper[0][0] : '—'));
    var nx = document.getElementById('oNext');
    if (nx) {
      if (!deeper.length) { nx.innerHTML = '<p class="small muted">' + L('لا توجد امتدادات مسجّلة بعد ذلك في القاعدة.', 'No further continuations are recorded in the database.') + '</p>'; }
      else {
        nx.innerHTML = '<p class="small muted" style="margin:0 0 6px">' + (prefix ? L('الامتدادات من هذا الموضع:', 'Continuations from this position:') : L('أشهر بدايات الافتتاحيات:', 'Most common opening starts:')) + '</p>'
          + deeper.slice(0, 8).map(function (o) {
            return '<a class="o-row" href="#" data-uci="' + esc(o[2]) + '"><b>' + esc(arName(o[1])) + '</b><span class="small muted latin-num" dir="ltr">' + esc(o[0]) + '</span></a>';
          }).join('');
      }
    }
    var mv = document.getElementById('oMoves');
    if (mv) mv.textContent = line.length ? line.join(' ') : '—';
  }

  function apply(uciLine) {
    pos = C.parseFEN(C.START); line = []; last = null; sel = null; targets = [];
    var ms = uciLine ? uciLine.split(' ') : [];
    for (var i = 0; i < ms.length; i++) {
      var u = ms[i], from = C.sqIndex(u.slice(0, 2)), to = C.sqIndex(u.slice(2, 4));
      var cand = C.movesFrom(pos, from).filter(function (m) { return m.to === to; });
      if (!cand.length) break;
      var m2 = cand[0];
      pos = C.makeMove(pos, m2);
      last = { from: from, to: to };
      line.push(u);
    }
    paint();
  }

  function onSquare(i) {
    if (sel !== null && targets && targets.indexOf(i) >= 0) {
      var cand = C.movesFrom(pos, sel).filter(function (m) { return m.to === i; });
      if (cand.length) {
        var mv = cand[0];
        for (var k = 0; k < cand.length; k++) if (cand[k].promo === 'q') mv = cand[k];
        var u = uciOf(mv);
        pos = C.makeMove(pos, mv);
        last = { from: mv.from, to: mv.to };
        line.push(u);
        sel = null; targets = [];
        paint();
        return;
      }
    }
    var piece = pos.b[i];
    if (piece && piece.c === pos.turn) {
      sel = i;
      targets = C.movesFrom(pos, i).map(function (m) { return m.to; });
    } else { sel = null; targets = []; }
    paint();
  }

  function boot() {
    var el = document.getElementById('board');
    if (!el) return;
    board = new C.Board(el);
    pos = C.parseFEN(C.START); line = []; sel = null; targets = []; last = null;
    el.addEventListener('click', function (e) {
      var d = e.target.closest ? e.target.closest('.sq') : null;
      if (d) onSquare(parseInt(d.dataset.sq, 10));
    });
    var undo = document.getElementById('oUndo');
    if (undo) undo.addEventListener('click', function () {
      if (!line.length) return;
      apply(line.slice(0, -1).join(' '));
    });
    var reset = document.getElementById('oReset');
    if (reset) reset.addEventListener('click', function () { apply(''); });
    var nx = document.getElementById('oNext');
    if (nx) nx.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-uci]') : null;
      if (!a) return;
      e.preventDefault();
      if (window.SCEntitlement) {
        var gateOp = window.SCEntitlement.can('opening');
        if (!gateOp.allowed) {
          window.SCEntitlement.notify(window.SCEntitlement.limitMessage('opening', gateOp));
          return;
        }
        window.SCEntitlement.consume('opening');
      }
      apply(a.getAttribute('data-uci'));
    });
    var q = document.getElementById('oSearch');
    var res = document.getElementById('oResults');
    if (q && res) q.addEventListener('input', function () {
      var v = q.value.trim().toLowerCase();
      if (v.length < 2) { res.innerHTML = ''; return; }
      var hits = [], i;
      for (i = 0; i < O.length && hits.length < 20; i++) {
        if (O[i][1].toLowerCase().indexOf(v) >= 0 || O[i][0].toLowerCase() === v) hits.push(O[i]);
      }
      res.innerHTML = hits.length
        ? hits.map(function (o) { return '<a class="o-row" href="#" data-uci="' + esc(o[2]) + '"><b>' + esc(arName(o[1])) + '</b><span class="small muted latin-num" dir="ltr">' + esc(o[0]) + '</span></a>'; }).join('')
        : '<p class="small muted">' + L('لا توجد افتتاحية بهذا الاسم.', 'No opening matches that name.') + '</p>';
    });
    if (res) res.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('[data-uci]') : null;
      if (!a) return;
      e.preventDefault();
      if (window.SCEntitlement) {
        var gateOp = window.SCEntitlement.can('opening');
        if (!gateOp.allowed) {
          window.SCEntitlement.notify(window.SCEntitlement.limitMessage('opening', gateOp));
          return;
        }
        window.SCEntitlement.consume('opening');
      }
      apply(a.getAttribute('data-uci'));
      var w = document.getElementById('oNow');
      if (w && w.scrollIntoView) w.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
    paint();
    var _m = (location.search.match(/[?&]m=([^&]*)/) || [])[1];
    if (_m) {
      try {
        var _s = decodeURIComponent(_m).replace(/[^a-z0-9 ]/gi, '').trim();
        if (_s && _s.indexOf(' ') < 0 && _s.length > 4) _s = _s.replace(/(.{4})/g, '$1 ').trim();
        if (_s) apply(_s);
      } catch (e) {}
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
