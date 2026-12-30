/* book-reply.js — opening book-reply drill with spaced repetition. Replaces a second full repertoire trainer. */
(function () {
  'use strict';
  var C = window.Chess, W = window.Wave5;
  if (!C || !W || !document.getElementById('brRoot')) return;
  var L = W.L;
  var KEY = 'sc.book.reply.v1';
  var BOX_MS = [0, 0, 86400000, 259200000, 604800000, 1209600000];
  var POPULAR = ['Italian Game', 'Sicilian Defense', 'French Defense', 'Caro-Kann Defense', "Queen's Gambit", 'London System', 'Ruy Lopez', "King's Indian Defense", 'English Opening', 'Scandinavian Defense'];
  var state = W.storeJson(KEY, { cards: {}, stats: { attempts: 0, correct: 0 } });
  var session = null, sel = -1, targets = [], pending = null;
  var boardEl = document.getElementById('brBoard');
  var board = new C.Board(boardEl, { silent: true });
  var elMsg = document.getElementById('brMsg');
  var elHits = document.getElementById('brHits');
  var elDue = document.getElementById('brDue');

  function setMsg(t, kind) {
    if (!elMsg) return;
    elMsg.textContent = t || '';
    elMsg.className = 'w5-msg' + (kind ? ' ' + kind : '');
  }
  function save() { W.storeJsonSet(KEY, state); }
  function parseUci(s) {
    var parsed = window.BookReplyUci && window.BookReplyUci.parseOpeningLine(C, s);
    return parsed && parsed.ok ? parsed.moves : [];
  }
  function titleOf(o) { return L(o[3] || o[1], o[1]); }
  function dueNow(card) { return !card.due || card.due <= Date.now(); }
  function paintDue() {
    var n = 0, ids = Object.keys(state.cards);
    ids.forEach(function (id) { if (dueNow(state.cards[id])) n++; });
    if (elDue) elDue.textContent = String(n);
  }
  function addLine(o, idx) {
    var uci = parseUci(o[2]);
    if (!uci.length) {
      setMsg(L('تعذّر قراءة نقلات هذا الخط.', 'Could not read the moves of this line.'), 'bad');
      return;
    }
    var id = o[0] + ':' + idx;
    if (!state.cards[id]) state.cards[id] = { id: id, eco: o[0], title: titleOf(o), raw: o[2], uci: uci, box: 1, due: 0 };
    else {
      state.cards[id].raw = o[2];
      state.cards[id].uci = uci;
    }
    save(); paintDue();
    setMsg(L('أُضيف الخط إلى المراجعة.', 'The line was added to review.'), 'good');
  }
  function search() {
    var q = (document.getElementById('brQ').value || '').trim().toLowerCase();
    var all = window.OPENINGS || [];
    var hits = [];
    all.forEach(function (o, idx) {
      if (hits.length >= 12) return;
      var hay = (o[0] + ' ' + o[1] + ' ' + (o[3] || '')).toLowerCase();
      if (!q) {
        if (POPULAR.indexOf(o[1]) >= 0 && String(o[2] || '').length >= 8) hits.push([o, idx]);
      } else if (hay.indexOf(q) >= 0) hits.push([o, idx]);
    });
    elHits.innerHTML = '';
    hits.forEach(function (pair) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = pair[0][0] + ' · ' + titleOf(pair[0]);
      b.addEventListener('click', function () { addLine(pair[0], pair[1]); });
      li.appendChild(b);
      elHits.appendChild(li);
    });
  }
  function movesFor(card) {
    var raw = card.raw;
    if (!raw && card.id) {
      var all = window.OPENINGS || [];
      var idx = parseInt(String(card.id).split(':').pop(), 10);
      if (all[idx] && all[idx][0] === card.eco) raw = all[idx][2];
    }
    if (raw) {
      var fresh = parseUci(raw);
      if (fresh.length) {
        card.raw = raw;
        card.uci = fresh;
        save();
        return fresh;
      }
    }
    return card.uci || [];
  }
  function startCard(card) {
    card.uci = movesFor(card);
    var pos = C.parseFEN(C.START);
    var ply = Math.min(card.uci.length - 1, 4 + (card.box || 1));
    if (ply < 0) ply = 0;
    if (ply % 2 === 1) ply--;
    if (ply >= card.uci.length) ply = 0;
    var i, mv;
    for (i = 0; i < ply; i++) {
      mv = W.parseUci(pos, card.uci[i]);
      if (!mv) { setMsg(L('خط غير قانوني.', 'Illegal line.'), 'bad'); return; }
      pos = C.makeMove(pos, mv);
    }
    var expect = W.parseUci(pos, card.uci[ply]);
    if (!expect) { setMsg(L('تعذّر قراءة نقلة الكتاب.', 'Could not read the book move.'), 'bad'); return; }
    session = { card: card, pos: pos, expect: expect, ply: ply };
    sel = -1; targets = []; pending = null;
    board.setFlip(pos.turn === 'b');
    board.render(pos, {});
    setMsg(L('العب نقلة الكتاب في هذا الموقف.', 'Play the book move in this position.'));
  }
  function reviewDue() {
    var ids = Object.keys(state.cards).filter(function (id) { return dueNow(state.cards[id]); });
    if (!ids.length) { setMsg(L('لا بطاقات مستحقة. أضف خطاً أولاً.', 'Nothing is due. Add a line first.'), 'bad'); return; }
    startCard(state.cards[ids[0]]);
  }
  function finish(ok) {
    var card = session.card;
    state.stats.attempts++;
    if (ok) {
      state.stats.correct++;
      card.box = Math.min(5, (card.box || 1) + 1);
      setMsg(L('صحيح. ارتفعت البطاقة في جدول المراجعة.', 'Correct. The card moved up the review schedule.'), 'good');
    } else {
      card.box = 1;
      setMsg(L('ليست نقلة الكتاب. ستعود البطاقة قريباً.', 'That is not the book move. The card will return soon.'), 'bad');
    }
    card.due = Date.now() + (BOX_MS[card.box] || 0);
    save(); paintDue();
    session = null;
  }
  function applyMove(mv) {
    var ok = session.expect && mv.from === session.expect.from && mv.to === session.expect.to && (mv.promo || null) === (session.expect.promo || null);
    session.pos = C.makeMove(session.pos, mv);
    board.render(session.pos, { lastFrom: mv.from, lastTo: mv.to });
    finish(ok);
  }
  function onSquare(k) {
    if (!session) return;
    if (pending) return;
    if (sel < 0) {
      var pce = session.pos.b[k];
      if (!pce || pce.c !== session.pos.turn) return;
      sel = k;
      targets = C.legalMoves(session.pos).filter(function (m) { return m.from === k; }).map(function (m) { return m.to; });
      board.render(session.pos, { sel: sel, targets: targets });
      return;
    }
    if (k === sel) { sel = -1; targets = []; board.render(session.pos, {}); return; }
    var picked = W.pickMove(session.pos, sel, k);
    if (!picked) { sel = -1; targets = []; board.render(session.pos, {}); return; }
    if (picked.length) {
      pending = picked;
      document.getElementById('brPromo').hidden = false;
      return;
    }
    applyMove(picked);
  }

  document.getElementById('brSearch').addEventListener('click', search);
  document.getElementById('brReview').addEventListener('click', reviewDue);
  W.bindBoard(boardEl, function () { return session && session.pos; }, onSquare);
  Array.prototype.forEach.call(document.querySelectorAll('[data-brpromo]'), function (btn) {
    btn.addEventListener('click', function () {
      if (!pending) return;
      var promo = btn.getAttribute('data-brpromo'), mv = null, i;
      for (i = 0; i < pending.length; i++) if (pending[i].promo === promo) mv = pending[i];
      pending = null;
      document.getElementById('brPromo').hidden = true;
      if (mv) applyMove(mv);
    });
  });
  function boot() { search(); paintDue(); }
  if (window.OPENINGS) boot();
  else {
    var s = document.createElement('script');
    s.src = '/openings-data.js';
    s.onload = boot;
    document.head.appendChild(s);
  }
  setMsg(L('مدرّب مراجعة الافتتاحيات الكامل موجود مسبقاً. هذه الصفحة تدرّب نقلة الكتاب من موقف واحد مع التكرار المتباعد.', 'The full opening repertoire trainer already exists. This page drills the book reply from one position with spaced repetition.'));
  window.__bookReply = {
    search: search,
    reviewDue: reviewDue,
    addFirst: function () {
      var btn = elHits.querySelector('button');
      if (btn) btn.click();
    },
    state: function () { return { cards: Object.keys(state.cards).length, session: !!session }; },
    playBook: function () {
      if (!session) return;
      applyMove(session.expect);
    }
  };
})();
