/* wave5-core.js — shared chess helpers, SAN, Stockfish, and tablebase for Wave 5 tools. */
(function (global) {
  'use strict';
  var C = global.Chess;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') ||
    /^\/en(\/|$)/.test(location.pathname) ||
    (document.documentElement.lang || '').slice(0, 2) === 'en';

  function L(ar, en) { return EN ? en : ar; }

  function fenOf(p) {
    var rows = [], r, f, e, s, x;
    for (r = 0; r < 8; r++) {
      s = ''; e = 0;
      for (f = 0; f < 8; f++) {
        x = p.b[r * 8 + f];
        if (!x) { e++; continue; }
        if (e) { s += e; e = 0; }
        s += x.c === 'w' ? x.t.toUpperCase() : x.t;
      }
      if (e) s += e;
      rows.push(s);
    }
    var ep = (p.ep != null && p.ep >= 0) ? C.sqName(p.ep) : '-';
    return rows.join('/') + ' ' + p.turn + ' ' + (p.castling || '-') + ' ' + ep + ' ' + (p.half || 0) + ' ' + (p.full || 1);
  }

  function uciOf(m) { return C.sqName(m.from) + C.sqName(m.to) + (m.promo || ''); }

  function parseUci(pos, u) {
    if (!u || u === '(none)') return null;
    var legal = C.legalMoves(pos), i;
    for (i = 0; i < legal.length; i++) if (uciOf(legal[i]) === u) return legal[i];
    for (i = 0; i < legal.length; i++) {
      if (C.sqName(legal[i].from) + C.sqName(legal[i].to) === String(u).slice(0, 4)) return legal[i];
    }
    return null;
  }

  function pieceCount(fen) {
    var b = String(fen || '').split(' ')[0] || '', n = 0, i;
    for (i = 0; i < b.length; i++) if (/[a-zA-Z]/.test(b.charAt(i))) n++;
    return n;
  }

  function kingsOk(pos) {
    var wk = 0, bk = 0, wsq = -1, bsq = -1, i, p;
    for (i = 0; i < 64; i++) {
      p = pos.b[i];
      if (!p || p.t !== 'k') continue;
      if (p.c === 'w') { wk++; wsq = i; } else { bk++; bsq = i; }
    }
    if (wk !== 1 || bk !== 1) return false;
    var df = Math.abs((wsq % 8) - (bsq % 8));
    var dr = Math.abs(Math.floor(wsq / 8) - Math.floor(bsq / 8));
    return !(df <= 1 && dr <= 1);
  }

  function pawnsOk(pos) {
    var i, p, r;
    for (i = 0; i < 64; i++) {
      p = pos.b[i];
      if (!p || p.t !== 'p') continue;
      r = 8 - Math.floor(i / 8);
      if (r === 1 || r === 8) return false;
    }
    return true;
  }

  function isLegalFen(fen) {
    try {
      if (!fen || typeof fen !== 'string') return false;
      var pos = C.parseFEN(fen);
      if (!pos || !pos.b) return false;
      if (!kingsOk(pos) || !pawnsOk(pos)) return false;
      var opp = pos.turn === 'w' ? 'b' : 'w';
      if (C.inCheck({ b: pos.b, turn: opp, castling: pos.castling, ep: pos.ep, half: pos.half, full: pos.full })) return false;
      C.legalMoves(pos);
      return true;
    } catch (e) {
      return false;
    }
  }

  function cloneForTurn(pos, turn) {
    return { b: pos.b, turn: turn, castling: pos.castling, ep: pos.ep, half: pos.half, full: pos.full };
  }

  function toSan(pos, mv) {
    if (!mv) return '';
    if (mv.castle === 'k') return addCheck(pos, mv, 'O-O');
    if (mv.castle === 'q') return addCheck(pos, mv, 'O-O-O');
    var pc = pos.b[mv.from];
    if (!pc) return uciOf(mv);
    var dest = C.sqName(mv.to);
    var cap = !!(pos.b[mv.to] || mv.ep);
    var san = '';
    if (pc.t === 'p') {
      if (cap) san += C.sqName(mv.from).charAt(0) + 'x';
      san += dest;
      if (mv.promo) san += '=' + mv.promo.toUpperCase();
    } else {
      san += pc.t.toUpperCase();
      san += disambig(pos, mv, pc.t);
      if (cap) san += 'x';
      san += dest;
    }
    return addCheck(pos, mv, san);
  }

  function addCheck(pos, mv, san) {
    var next = C.makeMove(pos, mv);
    if (!C.inCheck(next)) return san;
    return san + (C.legalMoves(next).length ? '+' : '#');
  }

  function disambig(pos, mv, pt) {
    var legal = C.legalMoves(pos), others = [], i, o, sameF = false, sameR = false;
    for (i = 0; i < legal.length; i++) {
      o = legal[i];
      if (o.from === mv.from || o.to !== mv.to) continue;
      if (!pos.b[o.from] || pos.b[o.from].t !== pt) continue;
      others.push(o);
    }
    if (!others.length) return '';
    var from = C.sqName(mv.from);
    for (i = 0; i < others.length; i++) {
      var n = C.sqName(others[i].from);
      if (n.charAt(0) === from.charAt(0)) sameF = true;
      if (n.charAt(1) === from.charAt(1)) sameR = true;
    }
    if (!sameF) return from.charAt(0);
    if (!sameR) return from.charAt(1);
    return from;
  }

  var AR_PIECE = { 'م': 'K', 'و': 'Q', 'ر': 'R', 'ف': 'B', 'ح': 'N', 'ك': 'K' };

  function normalizeSan(s) {
    s = String(s || '').trim().replace(/0/g, 'O').replace(/[!?]+/g, '');
    s = s.replace(/[مورفحك]/g, function (ch) { return AR_PIECE[ch] || ch; });
    s = s.replace(/[أإآ]/g, '');
    return s;
  }

  function parseSan(pos, san) {
    var clean = normalizeSan(san).replace(/[+#!?]+$/g, '');
    var legal = C.legalMoves(pos), i, mv;
    if (/^[O0]-[O0](-[O0])?$/.test(clean)) {
      var side = clean.split('-').length === 3 ? 'q' : 'k';
      for (i = 0; i < legal.length; i++) if (legal[i].castle === side) return legal[i];
      return null;
    }
    var m = /^([KQRBN])?([a-h])?([1-8])?x?([a-h][1-8])(?:=?([QRBNqrbn]))?$/.exec(clean);
    if (!m) return null;
    var pt = m[1] ? m[1].toLowerCase() : 'p';
    var to = C.sqIndex(m[4]);
    var promo = m[5] ? m[5].toLowerCase() : null;
    var found = [];
    for (i = 0; i < legal.length; i++) {
      mv = legal[i];
      var pc = pos.b[mv.from];
      if (!pc || pc.t !== pt || mv.to !== to || mv.castle) continue;
      if ((mv.promo || null) !== promo) continue;
      var fn = C.sqName(mv.from);
      if (m[2] && fn.charAt(0) !== m[2]) continue;
      if (m[3] && fn.charAt(1) !== m[3]) continue;
      found.push(mv);
    }
    return found.length === 1 ? found[0] : null;
  }

  function sanEqual(a, b) {
    function norm(s) {
      return normalizeSan(s).replace(/[+#]/g, '').replace(/=/g, '').toLowerCase();
    }
    return norm(a) === norm(b);
  }

  function storeGet(key, fallback) {
    try {
      var v = localStorage.getItem(key);
      return v == null ? fallback : v;
    } catch (e) { return fallback; }
  }
  function storeSet(key, val) {
    try { localStorage.setItem(key, val); } catch (e) {}
  }
  function storeJson(key, fallback) {
    try { return JSON.parse(storeGet(key, '') || 'null') || fallback; } catch (e) { return fallback; }
  }
  function storeJsonSet(key, obj) { storeSet(key, JSON.stringify(obj)); }

  function SF() {
    this.w = new Worker('/sf/stockfish-18-lite-single.js');
    this.handlers = [];
    this.chain = Promise.resolve();
    var self = this;
    this.w.onmessage = function (e) {
      var l = typeof e.data === 'string' ? e.data : '';
      if (!l) return;
      for (var i = self.handlers.length - 1; i >= 0; i--) if (self.handlers[i](l)) self.handlers.splice(i, 1);
    };
    this.w.onerror = function () { self.broken = true; };
  }
  SF.prototype.send = function (s) { this.w.postMessage(s); };
  SF.prototype.wait = function (token, ms) {
    var self = this;
    return new Promise(function (res, rej) {
      var t = setTimeout(function () { rej(new Error('timeout')); }, ms);
      self.handlers.push(function (l) { if (l.indexOf(token) === 0) { clearTimeout(t); res(); return true; } return false; });
    });
  };
  SF.prototype.init = function () {
    var self = this;
    var a = this.wait('uciok', 60000);
    this.send('uci');
    return a.then(function () {
      self.send('setoption name Threads value 1');
      self.send('setoption name Hash value 16');
      var b = self.wait('readyok', 20000);
      self.send('isready');
      return b;
    });
  };
  SF.prototype.best = function (fen, ms) {
    var self = this;
    var job = function () {
      return new Promise(function (res) {
        var h = function (l) {
          if (l.indexOf('bestmove') === 0) { res(l.split(/\s+/)[1]); return true; }
          return false;
        };
        self.handlers.push(h);
        self.send('position fen ' + fen);
        self.send('go movetime ' + (ms || 400));
      });
    };
    var p = this.chain.then(job, job);
    this.chain = p.catch(function () {});
    return p;
  };
  SF.prototype.analyze = function (fen, depth) {
    var self = this;
    var job = function () {
      return new Promise(function (res) {
        var last = { cp: 0, mate: null, best: null, depth: 0 };
        var h = function (l) {
          if (l.indexOf('info ') === 0 && l.indexOf(' score ') > 0 && l.indexOf('bound') < 0) {
            var cp = /score cp (-?\d+)/.exec(l), md = /score mate (-?\d+)/.exec(l), dp = /depth (\d+)/.exec(l);
            if (cp) last.cp = +cp[1];
            if (md) { last.mate = +md[1]; last.cp = md[1] > 0 ? 10000 : -10000; }
            if (dp) last.depth = +dp[1];
            var pv = l.split(' pv ')[1];
            if (pv) last.best = pv.trim().split(/\s+/)[0];
            return false;
          }
          if (l.indexOf('bestmove') === 0) {
            last.best = l.split(/\s+/)[1] || last.best;
            res(last);
            return true;
          }
          return false;
        };
        self.handlers.push(h);
        self.send('position fen ' + fen);
        self.send('go depth ' + (depth || 10));
      });
    };
    var p = this.chain.then(job, job);
    this.chain = p.catch(function () {});
    return p;
  };
  SF.prototype.stop = function () { try { this.send('stop'); } catch (e) {} };
  SF.prototype.quit = function () { try { this.w.terminate(); } catch (e) {} };

  var sfInst = null, sfReady = null;
  function ensureSf() {
    if (sfReady) return sfReady;
    try {
      sfInst = new SF();
      sfReady = sfInst.init().then(function () { return sfInst; }).catch(function () { sfInst = null; return null; });
    } catch (e) {
      sfInst = null;
      sfReady = Promise.resolve(null);
    }
    return sfReady;
  }

  var tbCache = {};
  function tbLookup(fen) {
    if (!isLegalFen(fen)) return Promise.resolve({ error: 'illegal' });
    if (pieceCount(fen) > 7) return Promise.resolve({ error: 'too-many' });
    if (tbCache[fen]) return Promise.resolve(tbCache[fen]);
    var url = 'https://tablebase.lichess.ovh/standard?fen=' + encodeURIComponent(fen);
    return fetch(url, { cache: 'force-cache' })
      .then(function (r) {
        if (r.status === 400) return { error: 'bad' };
        if (!r.ok) return { error: 'http', status: r.status };
        return r.json();
      })
      .then(function (d) {
        if (d && !d.error) tbCache[fen] = d;
        return d;
      })
      .catch(function () { return { error: 'offline' }; });
  }

  function tbText(d, fen) {
    if (!d || d.error) {
      if (d && d.error === 'offline') return L('تعذّر الوصول إلى قاعدة النهايات. يمكن متابعة التدريب دون الحكم.', 'The tablebase is unreachable. You can still train without the verdict.');
      if (d && d.error === 'illegal') return L('لم يُرسل موقف غير قانوني إلى القاعدة.', 'An illegal position was not sent to the tablebase.');
      return L('حكم القاعدة غير متاح الآن.', 'The tablebase verdict is unavailable right now.');
    }
    var turn = (String(fen).split(' ')[1] === 'b') ? L('الأسود', 'Black') : L('الأبيض', 'White');
    if (d.checkmate) return L('كش مات.', 'Checkmate.');
    if (d.stalemate) return L('تعادل بالجمود.', 'Stalemate.');
    if (d.insufficient_material) return L('تعادل لنقص القطع.', 'Draw by insufficient material.');
    if (d.category === 'win') return L('فوز لصاحب الدور (' + turn + ')', 'Win for the side to move (' + turn + ')');
    if (d.category === 'loss') return L('خسارة لصاحب الدور (' + turn + ')', 'Loss for the side to move (' + turn + ')');
    if (d.category === 'draw') return L('تعادل مع اللعب الصحيح.', 'Draw with correct play.');
    return L('حكم غير محدد.', 'Unclear verdict.');
  }

  function bindBoard(boardEl, getState, onSquare) {
    boardEl.addEventListener('click', function (ev) {
      var d = ev.target && ev.target.closest ? ev.target.closest('.sq') : null;
      if (!d) return;
      onSquare(parseInt(d.getAttribute('data-sq'), 10), getState());
    });
  }

  function pickMove(pos, from, to, promo) {
    var legal = C.legalMoves(pos), i, found = [];
    for (i = 0; i < legal.length; i++) {
      if (legal[i].from === from && legal[i].to === to) found.push(legal[i]);
    }
    if (!found.length) return null;
    if (found.length === 1) return found[0];
    if (promo) {
      for (i = 0; i < found.length; i++) if (found[i].promo === promo) return found[i];
    }
    return found;
  }

  global.Wave5 = {
    EN: EN,
    L: L,
    fenOf: fenOf,
    uciOf: uciOf,
    parseUci: parseUci,
    pieceCount: pieceCount,
    isLegalFen: isLegalFen,
    toSan: toSan,
    parseSan: parseSan,
    sanEqual: sanEqual,
    normalizeSan: normalizeSan,
    storeGet: storeGet,
    storeSet: storeSet,
    storeJson: storeJson,
    storeJsonSet: storeJsonSet,
    SF: SF,
    ensureSf: ensureSf,
    tbLookup: tbLookup,
    tbText: tbText,
    bindBoard: bindBoard,
    pickMove: pickMove,
    cloneForTurn: cloneForTurn
  };
})(typeof window !== 'undefined' ? window : globalThis);
