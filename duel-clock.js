/* duel-clock.js — two-player board with a chess clock, increment, and delay. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5;
  if (!C || !W || !document.getElementById('dcRoot')) return;
  var L = W.L;
  var pos = C.parseFEN(C.START);
  var sel = -1, targets = [], pending = null;
  var boardEl = document.getElementById('dcBoard');
  var board = new C.Board(boardEl, { silent: true });
  var baseMs = 5 * 60000, incMs = 0, delayMs = 0;
  var left = { w: baseMs, b: baseMs };
  var running = false, side = 'w', last = 0, raf = null, delayLeft = 0;
  var elW = document.getElementById('dcW');
  var elB = document.getElementById('dcB');
  var elMsg = document.getElementById('dcMsg');

  function fmt(v) {
    if (v < 0) v = 0;
    var sec = Math.ceil(v / 1000);
    var m = Math.floor(sec / 60);
    var r = sec % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function paintClocks() {
    elW.querySelector('b').textContent = fmt(left.w);
    elB.querySelector('b').textContent = fmt(left.b);
    elW.classList.toggle('is-on', running && side === 'w');
    elB.classList.toggle('is-on', running && side === 'b');
    elW.classList.toggle('is-low', left.w < 20000);
    elB.classList.toggle('is-low', left.b < 20000);
  }
  function paintBoard() {
    board.render(pos, {
      sel: sel, targets: targets,
      check: C.inCheck(pos) ? C.kingSquare(pos.b, pos.turn) : null
    });
  }
  function setMsg(t) { if (elMsg) elMsg.textContent = t || ''; }
  function stopLoop() {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  }
  function tick(now) {
    if (!running) return;
    var dt = now - last;
    last = now;
    if (delayLeft > 0) {
      delayLeft -= dt;
      if (delayLeft < 0) {
        left[side] += delayLeft;
        delayLeft = 0;
      }
    } else {
      left[side] -= dt;
    }
    if (left[side] <= 0) {
      left[side] = 0;
      running = false;
      setMsg(side === 'w' ? L('انتهى وقت الأبيض.', 'White ran out of time.') : L('انتهى وقت الأسود.', 'Black ran out of time.'));
    }
    paintClocks();
    if (running) raf = requestAnimationFrame(tick);
  }
  function startClock() {
    if (running) return;
    running = true;
    side = pos.turn;
    delayLeft = delayMs;
    last = (window.performance && performance.now) ? performance.now() : Date.now();
    raf = requestAnimationFrame(tick);
    setMsg(L('الساعة تعمل.', 'The clock is running.'));
  }
  function switchSide() {
    if (!running) return;
    if (incMs) left[side] += incMs;
    side = side === 'w' ? 'b' : 'w';
    delayLeft = delayMs;
    paintClocks();
  }
  function tapClock(who) {
    if (left.w <= 0 || left.b <= 0) return;
    if (!running) {
      startClock();
      return;
    }
    if (who !== side) return;
    switchSide();
    setMsg(L('انتقلت الساعة إلى الطرف الآخر.', 'The clock moved to the other side.'));
  }
  function applyPreset(min, inc, delay) {
    baseMs = min * 60000;
    incMs = (inc || 0) * 1000;
    delayMs = (delay || 0) * 1000;
    left = { w: baseMs, b: baseMs };
    running = false;
    stopLoop();
    paintClocks();
  }
  function applyMove(mv) {
    pos = C.makeMove(pos, mv);
    sel = -1; targets = []; pending = null;
    paintBoard();
    if (!running) startClock();
    else {
      if (incMs) left[side] += incMs;
      side = pos.turn;
      delayLeft = delayMs;
      paintClocks();
    }
    var legal = C.legalMoves(pos);
    if (!legal.length) {
      running = false; stopLoop();
      setMsg(C.inCheck(pos) ? L('كش مات.', 'Checkmate.') : L('تعادل بالجمود.', 'Stalemate.'));
    }
  }
  function onSquare(k) {
    if (pending || left.w <= 0 || left.b <= 0) return;
    if (sel < 0) {
      var pce = pos.b[k];
      if (!pce || pce.c !== pos.turn) return;
      sel = k;
      targets = C.legalMoves(pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
      paintBoard(); return;
    }
    if (k === sel) { sel = -1; targets = []; paintBoard(); return; }
    var picked = W.pickMove(pos, sel, k);
    if (!picked) { sel = -1; targets = []; paintBoard(); return; }
    if (picked.length) {
      pending = picked;
      document.getElementById('dcPromo').hidden = false;
      return;
    }
    applyMove(picked);
  }
  function reset() {
    pos = C.parseFEN(C.START);
    left = { w: baseMs, b: baseMs };
    running = false; stopLoop();
    sel = -1; targets = []; pending = null;
    paintBoard(); paintClocks();
    setMsg(L('مباراة جديدة.', 'New game.'));
  }

  Array.prototype.forEach.call(document.querySelectorAll('[data-dcpreset]'), function (btn) {
    btn.addEventListener('click', function () {
      var parts = btn.getAttribute('data-dcpreset').split('+');
      applyPreset(parseInt(parts[0], 10) || 5, parseInt(parts[1], 10) || 0, parseInt(document.getElementById('dcDelay').value, 10) || 0);
    });
  });
  document.getElementById('dcStart').addEventListener('click', startClock);
  elW.addEventListener('click', function () { tapClock('w'); });
  elB.addEventListener('click', function () { tapClock('b'); });
  document.getElementById('dcReset').addEventListener('click', reset);
  document.getElementById('dcFs').addEventListener('click', function () {
    var root = document.getElementById('dcRoot');
    if (root.requestFullscreen) root.requestFullscreen();
  });
  W.bindBoard(boardEl, function () { return pos; }, onSquare);
  Array.prototype.forEach.call(document.querySelectorAll('[data-dcpromo]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!pending) return;
      var promo = btn.getAttribute('data-dcpromo'), mv = null, i;
      for (i = 0; i < pending.length; i++) if (pending[i].promo === promo) mv = pending[i];
      pending = null;
      document.getElementById('dcPromo').hidden = true;
      if (mv) applyMove(mv);
    });
  });
  applyPreset(5, 0, 0);
  paintBoard();
  setMsg(L('ساعة المباراة المستقلة موجودة مسبقاً. هنا رقعة لاعب ضد لاعب مع ساعة وزيادة وتأخير.', 'The standalone match clock already exists. This page is a two-player board with a clock, increment, and delay.'));
  window.__duelClock = {
    start: startClock,
    reset: reset,
    state: function () { return { fen: W.fenOf(pos), running: running, left: left, turn: pos.turn }; },
    play: function (uci) {
      var mv = W.parseUci(pos, uci);
      if (mv) applyMove(mv);
    },
    tap: tapClock
  };
})();
