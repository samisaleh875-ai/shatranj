/* Chess960 (Fischer Random) generator — official Scharnagl numbering SP 0–959.
   Original site code. No third-party libraries. */
(function (global) {
  'use strict';

  var FILES = 'abcdefgh';
  var KNIGHTS = [
    [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 2], [1, 3], [1, 4],
    [2, 3], [2, 4],
    [3, 4]
  ];
  var GLYPH = { K: '\u2654', Q: '\u2655', R: '\u2656', B: '\u2657', N: '\u2658', P: '\u2659',
                k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };

  function empties(row) {
    var e = [], i;
    for (i = 0; i < 8; i++) if (!row[i]) e.push(i);
    return e;
  }

  function backRank(sp) {
    var n = ((sp % 960) + 960) % 960;
    var row = [null, null, null, null, null, null, null, null];
    var b1 = n % 4; n = Math.floor(n / 4);
    row[b1 * 2 + 1] = 'B';
    var b2 = n % 4; n = Math.floor(n / 4);
    row[b2 * 2] = 'B';
    var q = n % 6; n = Math.floor(n / 6);
    var free = empties(row);
    row[free[q]] = 'Q';
    free = empties(row);
    var pair = KNIGHTS[n] || KNIGHTS[0];
    row[free[pair[0]]] = 'N';
    row[free[pair[1]]] = 'N';
    free = empties(row);
    row[free[0]] = 'R';
    row[free[1]] = 'K';
    row[free[2]] = 'R';
    return row;
  }

  function fenFromRank(row) {
    var white = row.join('');
    var black = white.toLowerCase();
    return black + '/pppppppp/8/8/8/8/PPPPPPPP/' + white + ' w KQkq - 0 1';
  }

  function position(sp) {
    var id = ((sp % 960) + 960) % 960;
    var row = backRank(id);
    return { sp: id, rank: row, fen: fenFromRank(row), label: row.join('') };
  }

  function randomSp() {
    return Math.floor(Math.random() * 960);
  }

  function drawBoard(el, row) {
    if (!el) return;
    var html = '', r, c, ch, dark, piece, cls;
    html += '<div class="v960-lbl"></div>';
    for (c = 0; c < 8; c++) html += '<div class="v960-file">' + FILES[c] + '</div>';
    for (r = 0; r < 8; r++) {
      html += '<div class="v960-lbl">' + (8 - r) + '</div>';
      for (c = 0; c < 8; c++) {
        dark = ((r + c) % 2) === 1;
        ch = '';
        if (r === 0) ch = row[c].toLowerCase();
        else if (r === 1) ch = 'p';
        else if (r === 6) ch = 'P';
        else if (r === 7) ch = row[c];
        cls = 'v960-sq ' + (dark ? 'd' : 'l');
        piece = ch ? '<span class="' + (ch === ch.toUpperCase() ? 'wp' : 'bp') + '">' + (GLYPH[ch] || ch) + '</span>' : '';
        html += '<div class="' + cls + '">' + piece + '</div>';
      }
    }
    el.innerHTML = html;
  }

  function copyText(text, btn, ok, fail) {
    function done(success) {
      if (!btn) return;
      var prev = btn.getAttribute('data-label') || btn.textContent;
      btn.setAttribute('data-label', prev);
      btn.textContent = success ? ok : fail;
      setTimeout(function () { btn.textContent = prev; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }).catch(function () { done(false); });
      return;
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      done(document.execCommand('copy'));
      document.body.removeChild(ta);
    } catch (e) { done(false); }
  }

  function mount(opts) {
    opts = opts || {};
    var lang = opts.lang === 'en' ? 'en' : 'ar';
    var analyzeBase = lang === 'en' ? '/en/analyze' : '/analyze';
    var board = document.getElementById('v960Board');
    var fenEl = document.getElementById('v960Fen');
    var spEl = document.getElementById('v960Sp');
    var rankEl = document.getElementById('v960Rank');
    var analyze = document.getElementById('v960Analyze');
    var copyBtn = document.getElementById('v960Copy');
    var spinBtn = document.getElementById('v960Spin');
    var goBtn = document.getElementById('v960Go');
    var current = position(518);

    function render(sp) {
      current = position(sp);
      drawBoard(board, current.rank);
      if (fenEl) fenEl.textContent = current.fen;
      if (spEl && String(spEl.value) !== String(current.sp)) spEl.value = String(current.sp);
      if (rankEl) rankEl.textContent = current.label;
      if (analyze) analyze.href = analyzeBase + '?fen=' + encodeURIComponent(current.fen);
    }

    if (goBtn) goBtn.addEventListener('click', function () {
      var v = parseInt(spEl && spEl.value, 10);
      if (isNaN(v)) v = 518;
      render(v);
    });
    if (spEl) spEl.addEventListener('change', function () {
      var v = parseInt(spEl.value, 10);
      if (isNaN(v)) v = 518;
      render(v);
    });
    if (spinBtn) spinBtn.addEventListener('click', function () { render(randomSp()); });
    if (copyBtn) copyBtn.addEventListener('click', function () {
      copyText(current.fen, copyBtn, lang === 'en' ? 'Copied' : 'تم النسخ', lang === 'en' ? 'Copy failed' : 'تعذّر النسخ');
    });

    var q = (location.search.match(/[?&]sp=(\d{1,3})/) || [])[1];
    render(q != null ? parseInt(q, 10) : 518);
  }

  global.Chess960 = {
    position: position,
    randomSp: randomSp,
    mount: mount
  };

  if (typeof document !== 'undefined' && document.getElementById('v960Board')) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { mount({ lang: document.documentElement.lang }); });
    else mount({ lang: document.documentElement.lang });
  }
})(typeof window !== 'undefined' ? window : globalThis);
