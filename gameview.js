/* gameview.js — عارض أدوار على رقعة، نقلة نقلة. يعتمد على engine.js (window.Chess). */
(function () {
  'use strict';
  var C = window.Chess;
  var dataEl = document.getElementById('gamesData');
  if (!C || !dataEl) return;
  var DATA;
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) { return; }

  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  var ENFB = {
    gv_hint_start: 'Press Next or Play to start the game.',
    gv_hint_mid: 'Continue move by move. The note appears here.',
    gv_move: 'Move {n} of {t}',
    gv_play: '▶ Play'
  };
  function T(k, fb) {
    var f = window.T;
    if (f) { var v = f(k); if (v && v !== k) return v; }
    if (EN && ENFB[k]) return ENFB[k];
    return fb;
  }
  function validFen(fen) {
    if (typeof fen !== 'string' || fen.length > 100) return false;
    var parts = fen.trim().split(/\s+/);
    if (parts.length < 4 || parts.length > 6) return false;
    var rows = parts[0].split('/');
    if (rows.length !== 8 || !/^[wb]$/.test(parts[1]) || !/^(K?Q?k?q?|-)$/.test(parts[2]) ||
        !/^(?:-|[a-h][36])$/.test(parts[3])) return false;
    for (var r = 0; r < 8; r++) {
      var width = 0;
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (/[1-8]/.test(ch)) width += Number(ch);
        else if (/[prnbqkPRNBQK]/.test(ch)) width++;
        else return false;
      }
      if (width !== 8) return false;
    }
    return true;
  }
  function validGame(game) {
    if (!game || typeof game !== 'object' || typeof game.key !== 'string' ||
        !/^[a-zA-Z0-9_-]{1,80}$/.test(game.key) || !validFen(game.startFen) ||
        !Array.isArray(game.steps) || game.steps.length > 500 ||
        !game.notes || typeof game.notes !== 'object' || Array.isArray(game.notes)) return false;
    return game.steps.every(function (step) {
      return step && typeof step === 'object' &&
        typeof step.san === 'string' && step.san.length <= 20 &&
        typeof step.from === 'string' && /^[a-h][1-8]$/.test(step.from) &&
        typeof step.to === 'string' && /^[a-h][1-8]$/.test(step.to) &&
        validFen(step.fen);
    });
  }
  var INST = [];

  function init(g, root) {
    var boardEl = root.querySelector('.board');
    if (!boardEl) return;
    var board = new C.Board(boardEl, {});
    var noteEl = root.querySelector('.gv-note');
    var statusEl = root.querySelector('.gv-status');
    var movesEl = root.querySelector('.gv-moves');
    var playBtn = root.querySelector('.gv-btns button[data-act="play"]');
    var idx = 0, timer = null, btns = [];

    g.steps.forEach(function (s, i) {
      if (i % 2 === 0) {
        var num = document.createElement('span');
        num.className = 'gv-no';
        num.textContent = (i / 2 + 1) + '.';
        movesEl.appendChild(num);
      }
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gv-mv';
      b.textContent = s.san;
      b.addEventListener('click', function () { stop(); set(i + 1); });
      movesEl.appendChild(b);
      btns.push(b);
    });

    function render() {
      var fen = idx === 0 ? g.startFen : g.steps[idx - 1].fen;
      var pos = C.parseFEN(fen);
      var marks = {};
      if (idx > 0) {
        marks.lastFrom = C.sqIndex(g.steps[idx - 1].from);
        marks.lastTo = C.sqIndex(g.steps[idx - 1].to);
      }
      try { if (C.inCheck(pos)) marks.check = C.kingSquare(pos.b, pos.turn); } catch (e) {}
      board.render(pos, marks);
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('cur', i === idx - 1);
      var cur = btns[idx - 1];
      if (cur && movesEl) {
        var top = cur.offsetTop - movesEl.offsetTop;
        if (top < movesEl.scrollTop || top + cur.offsetHeight > movesEl.scrollTop + movesEl.clientHeight) {
          movesEl.scrollTop = Math.max(0, top - movesEl.clientHeight / 2);
        }
      }
      var note = idx > 0 ? (g.notes[String(idx)] || '') : '';
      note = note.replace(/^[^\s]+\s+—\s+/, '');
      var noteIdx = note ? idx : 0;
      if (!note && idx > 0) {
        for (var k = idx - 1; k > 0 && !note; k--) {
          var prev = (g.notes[String(k)] || '').replace(/^[^\s]+\s+—\s+/, '');
          if (prev) { note = prev; noteIdx = k; }
        }
      }
      /* الشرح المترجم بياخد الأولوية لو موجود للغة الزائر */
      if (noteIdx > 0 && window.T) {
        var tk = g.key + '_n' + noteIdx, tv = window.T(tk);
        if (tv && tv !== tk) note = tv;
      }
      if (EN && note && /[\u0600-\u06FF]/.test(note)) {
        var played = idx > 0 && g.steps[idx - 1] ? g.steps[idx - 1].san : '';
        var who = (idx % 2 === 1) ? 'White' : 'Black';
        note = played ? (who + ' played ' + played + '.') : '';
      }
      noteEl.textContent = note || (idx === 0
        ? T('gv_hint_start', 'اضغط «اللي بعده» أو «شغّل» عشان تبدأ الدور.')
        : T('gv_hint_mid', 'كمّل نقلة نقلة، والشرح بيظهر هنا.'));
      var moveNo = Math.ceil(idx / 2);
      var total = Math.ceil(g.steps.length / 2);
      var san = idx > 0 ? g.steps[idx - 1].san : '';
      statusEl.textContent = T('gv_move', 'النقلة {n} من {t}')
        .replace('{n}', moveNo).replace('{t}', total) + (san ? ' · ' + san : '');
    }

    function set(i) {
      idx = Math.max(0, Math.min(g.steps.length, i));
      render();
    }
    function stop() {
      if (timer) { clearInterval(timer); timer = null; }
      if (playBtn) playBtn.textContent = T('gv_play', '▶ شغّل');
    }

    root.querySelectorAll('.gv-btns button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var a = btn.getAttribute('data-act');
        if (a === 'first') { stop(); set(0); }
        else if (a === 'prev') { stop(); set(idx - 1); }
        else if (a === 'next') { stop(); set(idx + 1); }
        else if (a === 'last') { stop(); set(g.steps.length); }
        else if (a === 'play') {
          if (timer) { stop(); return; }
          if (idx >= g.steps.length) set(0);
          btn.textContent = T('gv_stop', '⏸ وقف');
          timer = setInterval(function () {
            if (idx >= g.steps.length) { stop(); return; }
            set(idx + 1);
          }, 1500);
        }
      });
    });

    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { stop(); set(idx + 1); }
      else if (e.key === 'ArrowRight') { stop(); set(idx - 1); }
      else if (e.key === ' ') { e.preventDefault(); if (playBtn) playBtn.click(); }
    });

    INST.push(function () {
      if (!timer && playBtn) playBtn.textContent = T('gv_play', '▶ شغّل');
      render();
    });
    render();
  }

  window.__gvRelang = function () { INST.forEach(function (f) { f(); }); };

  (DATA && Array.isArray(DATA.games) ? DATA.games.filter(validGame).slice(0, 100) : []).forEach(function (g) {
    var root = document.getElementById('g-' + g.key);
    if (root) init(g, root);
  });
})();
