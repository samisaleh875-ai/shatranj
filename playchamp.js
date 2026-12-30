/* playchamp.js — «العب زي البطل»: الزائر يختار نقلة البطل على الرقعة، والموقع يصحح ويشرح.
   يعتمد على engine.js (window.Chess) و playchamp-data.js (window.PlayChamp). */
(function () {
  'use strict';
  var C = window.Chess;
  var dataEl = document.getElementById('pcData');
  if (!C || !dataEl) return;
  var DATA;
  try { DATA = JSON.parse(dataEl.textContent); } catch (e) { return; }
  var items = DATA.items || [];
  if (!items.length) return;

  var ENPAGE = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  var FALL_EN = {pc_pick:'Tap one of your pieces, then tap the square you want to move it to.',pc_ok:'Yes, that is the champion\u2019s move.',pc_bad:'Not the champion\u2019s move. Look at the position again and try.',pc_hint:'Hint',pc_after:'What happened next'};
  var FALL_AR = {pc_pick:"اضغط على قطعة من قطعك، وبعدين اضغط على المربع اللي عايز تنقلها فيه.",pc_ok:"أيوه، دي نقلة البطل.",pc_bad:"دي مش نقلة البطل. بص في الموقف تاني وجرّب.",pc_hint:"مساعدة",pc_after:"اللي حصل بعدها"};
  var FALL = ENPAGE ? FALL_EN : FALL_AR;

  function T(k) { var v = window.T ? window.T(k) : k; if (!v || v === k) return FALL[k] || k; return v; }

  var solved = 0;
  var scoreEl = document.getElementById('pcScore');

  function updScore() {
    if (scoreEl) scoreEl.textContent = solved + ' / ' + items.length;
  }
  updScore();

  items.forEach(function (it, i) {
    var root = document.querySelector('.pc[data-i="' + i + '"]');
    if (!root) return;
    var boardEl = root.querySelector('.board');
    if (!boardEl) return;
    var board = new C.Board(boardEl, {});
    var statusEl = root.querySelector('.pc-status');
    var fbEl = root.querySelector('.pc-fb');
    var movesEl = root.querySelector('.pc-moves');
    var hintBtn = root.querySelector('[data-act="hint"]');
    var retryBtn = root.querySelector('[data-act="retry"]');
    var showBtn = root.querySelector('[data-act="show"]');

    var startPos = C.parseFEN(it.fen);
    var pos = startPos;
    var sel = -1;
    var targets = [];
    var done = false;
    var tries = 0;
    var hintOn = false;

    var answerUci = it.answer.from + it.answer.to;

    function setStatus(t) { if (statusEl) statusEl.textContent = t; }
    function setFb(kind, text) {
      if (!fbEl) return;
      fbEl.className = 'pc-fb' + (kind ? ' ' + kind : '');
      fbEl.textContent = text || '';
      fbEl.hidden = !text;
    }
    function draw(marks) { board.render(pos, marks || {}); }

    function reset() {
      pos = startPos;
      sel = -1;
      targets = [];
      draw({});
      setFb('', '');
      setStatus(T('pc_pick'));
      if (movesEl) movesEl.innerHTML = '';
      if (hintBtn) { hintBtn.hidden = false; hintBtn.textContent = T('pc_hint'); }
      if (retryBtn) retryBtn.hidden = true;
      if (showBtn) showBtn.hidden = false;
      hintOn = false;
    }

    function showFollow() {
      if (!movesEl) return;
      movesEl.innerHTML = '';
      var lbl = document.createElement('span');
      lbl.className = 'small muted';
      lbl.textContent = T('pc_after') + ': ';
      movesEl.appendChild(lbl);
      it.follow.forEach(function (f) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gv-mv';
        b.textContent = f.lbl || f.san;
        b.addEventListener('click', function () {
          pos = C.parseFEN(f.fen);
          draw({ lastFrom: C.sqIndex(f.from), lastTo: C.sqIndex(f.to) });
          setStatus(f.san);
        });
        movesEl.appendChild(b);
      });
    }

    function finish(kind) {
      done = true;
      pos = C.parseFEN(it.after_fen);
      draw({ lastFrom: C.sqIndex(it.answer.from), lastTo: C.sqIndex(it.answer.to) });
      if (kind === 'ok') {
        solved++;
        updScore();
        setFb('ok', T('pc_ok') + ' ' + (ENPAGE ? 'Follow the next moves to see why it works.' : it.correct_ar));
      } else {
        setFb('rev', ENPAGE ? ('The champion played ' + it.answer.san + '. Follow the next moves to see why.') : it.correct_ar);
      }
      setStatus(it.answer.san);
      showFollow();
      if (hintBtn) hintBtn.hidden = true;
      if (retryBtn) retryBtn.hidden = true;
      if (showBtn) showBtn.hidden = true;
    }

    boardEl.addEventListener('click', function (e) {
      if (done) return;
      var d = e.target && e.target.closest ? e.target.closest('.sq') : null;
      if (!d) return;
      var i2 = +d.dataset.sq;
      var legal = C.legalMoves(pos);
      var j;

      if (sel >= 0 && targets.indexOf(i2) >= 0) {
        var cands = [];
        for (j = 0; j < legal.length; j++) if (legal[j].from === sel && legal[j].to === i2) cands.push(legal[j]);
        if (cands.length) {
          var mv = cands[0];
          var uci = C.sqName(mv.from) + C.sqName(mv.to) + (mv.promo || '');
          if (uci === answerUci) {
            finish('ok');
          } else {
            tries++;
            sel = mv.from;
            targets = [];
            draw({ sel: mv.from });
            var why = it.wrong[uci] || it.wrong[uci.slice(0, 4)];
            if (ENPAGE && why && /[\u0600-\u06FF]/.test(why)) why = '';
            setFb('bad', why || T('pc_bad'));
            setStatus(T('pc_bad'));
            if (retryBtn) retryBtn.hidden = false;
            if (tries >= 2 && hintBtn) { hintBtn.hidden = false; hintBtn.textContent = T('pc_hint'); }
          }
          return;
        }
      }

      var p = pos.b[i2];
      if (p && p.c === pos.turn) {
        sel = i2;
        targets = [];
        for (j = 0; j < legal.length; j++) {
          if (legal[j].from === i2 && targets.indexOf(legal[j].to) < 0) targets.push(legal[j].to);
        }
        draw({ sel: sel, targets: targets });
        setStatus(T('pc_pick'));
      } else if (sel >= 0) {
        sel = -1;
        targets = [];
        draw({});
      }
    });

    if (hintBtn) hintBtn.addEventListener('click', function () {
      hintOn = !hintOn;
      if (hintOn) {
        setFb('hint', ENPAGE ? 'Look at the piece that is holding the position together, then try the champion’s idea.' : it.hint_ar);
        hintBtn.textContent = T('pc_hint') + ' ✓';
      } else {
        setFb('', '');
        hintBtn.textContent = T('pc_hint');
      }
    });

    if (retryBtn) retryBtn.addEventListener('click', function () {
      sel = -1;
      targets = [];
      draw({});
      setFb('', '');
      setStatus(T('pc_pick'));
      retryBtn.hidden = true;
    });

    if (showBtn) showBtn.addEventListener('click', function () { finish('rev'); });

    reset();
  });
})();
