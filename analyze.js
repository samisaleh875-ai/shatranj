/* analyze.js — صفحة «تحليل المواقف»: رقعة تفاعلية + اقتراح أحسن نقلة.
   يعتمد على engine.js (window.Chess) و ai.js (window.AI). كل الحساب على جهاز المستخدم. */
(function () {
  'use strict';

  var C = window.Chess;
  var boardEl = document.getElementById('anBoard');
  if (!C || !boardEl) return;

  var PIECE_AR = { k: 'الملك', q: 'الوزير', r: 'الرخ', b: 'الفيل', n: 'الحصان', p: 'البيدق' };
  var BUDGET = { 1: 100, 2: 400, 3: 900, 4: 1600 };

  var elStatus = document.getElementById('anStatus');
  var elDepth = document.getElementById('anDepth');
  var elGo = document.getElementById('anGo');
  var elUndo = document.getElementById('anUndo');
  var elReset = document.getElementById('anReset');
  var elFen = document.getElementById('anFen');
  var elFenGo = document.getElementById('anFenGo');
  var elFenErr = document.getElementById('anFenErr');
  var elResult = document.getElementById('anResult');
  var elPromo = document.getElementById('anPromo');

  var S = {
    pos: C.parseFEN(C.START),
    stack: [],
    board: new C.Board(boardEl, { silent: true }),
    sel: -1,
    targets: [],
    last: null,
    hint: null,
    thinking: false,
    promoCands: null
  };

  /* ---------- engine worker (falls back to the main thread) ---------- */
  var worker = null, workerBroken = false, seq = 0, pending = {};

  function initWorker() {
    if (workerBroken) return;
    try {
      // GitHub Pages project assets live beneath /shatranj/.
      var _base = location.origin + '/shatranj/';
      var src = "importScripts('" + _base + "engine.js','" + _base + "ai.js');" +
        "self.onmessage=function(e){var d=e.data,r;try{r=AI.choose(d.pos,d.opts);}catch(err){r={error:String(err)}};postMessage({id:d.id,res:r});};";
      var url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
      worker = new Worker(url);
      worker.onmessage = function (e) {
        var cb = pending[e.data.id];
        if (cb) { delete pending[e.data.id]; cb(e.data.res); }
      };
      worker.onerror = function () {
        workerBroken = true;
        worker = null;
        var callbacks = pending;
        pending = {};
        Object.keys(callbacks).forEach(function (id) {
          try { callbacks[id]({ error: 'worker' }); } catch (e) {}
        });
      };
    } catch (err) {
      worker = null;
      workerBroken = true;
    }
  }

  function askEngine(pos, opts, cb) {
    if (worker) {
      var id = ++seq;
      pending[id] = cb;
      try {
        worker.postMessage({ id: id, pos: pos, opts: opts });
        return;
      } catch (err) {
        workerBroken = true;
        worker = null;
        delete pending[id];
      }
    }
    setTimeout(function () {
      var res;
      try { res = window.AI.choose(pos, opts); } catch (err) { res = { error: String(err) }; }
      cb(res);
    }, 30);
  }

  /* ---------- drawing ---------- */
  function draw() {
    var marks = { sel: S.sel, targets: S.targets };
    if (S.last) { marks.lastFrom = S.last.from; marks.lastTo = S.last.to; }
    if (S.hint) { marks.lastFrom = S.hint.from; marks.lastTo = S.hint.to; }
    if (C.inCheck(S.pos)) marks.check = C.kingSquare(S.pos.b, S.pos.turn);
    S.board.render(S.pos, marks);

    var side = S.pos.turn === 'w' ? 'الأبيض' : 'الأسود';
    var legal = C.legalMoves(S.pos);
    var txt = 'الدور على ' + side;
    if (!legal.length) {
      txt = C.inCheck(S.pos) ? ('كش مات — ' + (S.pos.turn === 'w' ? 'الأسود' : 'الأبيض') + ' كسب') : 'تعادل بالخنق (مفيش نقلة قانونية ومفيش كش)';
    } else if (C.inCheck(S.pos)) {
      txt += ' — كش!';
    }
    elStatus.textContent = txt;
    elUndo.disabled = !S.stack.length || S.thinking;
    elGo.disabled = S.thinking || !legal.length;
  }

  function clearHint() { S.hint = null; hideResult(); }

  function hideResult() { elResult.hidden = true; elResult.innerHTML = ''; }

  /* ---------- moves ---------- */
  function moveText(pos, mv) {
    var p = pos.b[mv.from];
    var name = p ? PIECE_AR[p.t] : '';
    var t = name + ' ' + C.sqName(mv.from) + ' ← ' + C.sqName(mv.to);
    if (mv.promo) t += ' (ترقية لـ' + PIECE_AR[mv.promo] + ')';
    if (pos.b[mv.to]) t = name + ' ياخد ' + (PIECE_AR[pos.b[mv.to].t] || '') + ' ' + C.sqName(mv.from) + ' ← ' + C.sqName(mv.to) + (mv.promo ? ' (ترقية لـ' + PIECE_AR[mv.promo] + ')' : '');
    return t;
  }

  function applyMove(mv) {
    S.stack.push(S.pos);
    S.pos = C.makeMove(S.pos, mv);
    S.last = { from: mv.from, to: mv.to };
    S.sel = -1;
    S.targets = [];
    S.promoCands = null;
    elPromo.hidden = true;
    clearHint();
    draw();
  }

  function askPromo(cands) {
    S.promoCands = cands;
    elPromo.hidden = false;
  }

  elPromo.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button[data-p]') : null;
    if (!b || !S.promoCands) return;
    var want = b.dataset.p;
    var mv = null;
    for (var i = 0; i < S.promoCands.length; i++) if (S.promoCands[i].promo === want) mv = S.promoCands[i];
    if (mv) applyMove(mv);
  });

  boardEl.addEventListener('click', function (e) {
    var d = e.target && e.target.closest ? e.target.closest('.sq') : null;
    if (!d || S.thinking) return;
    var i = +d.dataset.sq;
    var legal = C.legalMoves(S.pos);
    var cands = [], j;

    if (S.sel >= 0 && S.targets.indexOf(i) >= 0) {
      for (j = 0; j < legal.length; j++) if (legal[j].from === S.sel && legal[j].to === i) cands.push(legal[j]);
      if (cands.length > 1) { askPromo(cands); return; }
      if (cands.length === 1) { applyMove(cands[0]); return; }
    }

    var p = S.pos.b[i];
    if (p && p.c === S.pos.turn) {
      S.sel = i;
      S.targets = [];
      for (j = 0; j < legal.length; j++) {
        if (legal[j].from === i && S.targets.indexOf(legal[j].to) < 0) S.targets.push(legal[j].to);
      }
      draw();
    } else if (S.sel >= 0) {
      S.sel = -1;
      S.targets = [];
      draw();
    }
  });

  /* ---------- controls ---------- */
  elUndo.addEventListener('click', function () {
    if (!S.stack.length || S.thinking) return;
    S.pos = S.stack.pop();
    S.last = null;
    S.sel = -1;
    S.targets = [];
    clearHint();
    draw();
  });

  elReset.addEventListener('click', function () {
    if (S.thinking) return;
    S.pos = C.parseFEN(C.START);
    S.stack = [];
    S.last = null;
    S.sel = -1;
    S.targets = [];
    elFen.value = '';
    elFenErr.textContent = '';
    clearHint();
    draw();
  });

  elFenGo.addEventListener('click', function () {
    if (S.thinking) return;
    var fen = elFen.value.trim();
    elFenErr.textContent = '';
    if (!fen) { elFenErr.textContent = 'اكتب أو الصق نص FEN الأول.'; return; }
    var pos;
    try { pos = C.parseFEN(fen); } catch (err) { pos = null; }
    if (!pos || C.kingSquare(pos.b, 'w') < 0 || C.kingSquare(pos.b, 'b') < 0) {
      elFenErr.textContent = 'النص ده مش FEN صحيح، أو الموقف ناقصه ملك. اتأكد من النص وحاول تاني.';
      return;
    }
    S.pos = pos;
    S.stack = [];
    S.last = null;
    S.sel = -1;
    S.targets = [];
    clearHint();
    draw();
  });

  elGo.addEventListener('click', function () {
    if (S.thinking) return;
    var depth = +elDepth.value || 2;
    S.thinking = true;
    elGo.disabled = true;
    elGo.textContent = 'بفكّر…';
    hideResult();
    askEngine(S.pos, { depth: depth, budget: BUDGET[depth] || 400, blunder: 0 }, function (res) {
      S.thinking = false;
      elGo.textContent = 'اقترح النقلة';
      if (!res || res.error) {
        elResult.hidden = false;
        elResult.innerHTML = '<p class="small">حصلت مشكلة في المحرك. جرّب تاني.</p>';
        draw();
        return;
      }
      if (!res.move || !Number.isInteger(res.move.from) || !Number.isInteger(res.move.to) ||
          res.move.from < 0 || res.move.from > 63 || res.move.to < 0 || res.move.to > 63) {
        elResult.hidden = false;
        elResult.textContent = 'المحرك رجّع نقلة غير صالحة. جرّب تاني.';
        draw();
        return;
      }
      var legalNow = C.legalMoves(S.pos), legalMove = null;
      for (var li = 0; li < legalNow.length; li++) {
        if (legalNow[li].from === res.move.from && legalNow[li].to === res.move.to &&
            (legalNow[li].promo || '') === (res.move.promo || '')) { legalMove = legalNow[li]; break; }
      }
      if (!legalMove) {
        elResult.hidden = false;
        elResult.textContent = 'المحرك رجّع نقلة غير قانونية في الموقف الحالي. جرّب تاني.';
        draw();
        return;
      }
      res.move = legalMove;
      res.depth = Number.isFinite(Number(res.depth)) ? Math.max(0, Math.floor(Number(res.depth))) : 0;
      res.nodes = Number.isFinite(Number(res.nodes)) ? Math.max(0, Math.floor(Number(res.nodes))) : 0;
      res.score = Number.isFinite(Number(res.score)) ? Number(res.score) : 0;
      S.hint = { from: res.move.from, to: res.move.to };
      if (window.SCAuth && window.SCAuth.analysisUsed) window.SCAuth.analysisUsed();
      var html = '<p class="an-best">أحسن نقلة: <b>' + moveText(S.pos, res.move) + '</b></p>';
      if (res.depth > 0) {
        var sc = res.score;
        if (sc > 899000) {
          html += '<p class="small">الموقف فيه كش مات إجباري لصاحب الدور.</p>';
        } else if (sc < -899000) {
          html += '<p class="small">الموقف فيه كش مات إجباري ضد صاحب الدور.</p>';
        } else {
          var pawns = (Math.abs(sc) / 100).toFixed(1);
          var who = sc > 30 ? 'لصاحب الدور' : sc < -30 ? 'ضد صاحب الدور' : 'الموقف متعادل تقريبًا';
          html += '<p class="small">التقييم التقريبي: ' + (sc > 30 || sc < -30 ? pawns + ' بيدق ' + who : who) + '.</p>';
        }
        html += '<p class="small muted">عمق البحث: ' + res.depth + ' — مواقف مفحوصة: ' + res.nodes + '</p>';
      } else {
        html += '<p class="small muted">دي النقلة القانونية الوحيدة في الموقف.</p>';
      }
      elResult.hidden = false;
      elResult.innerHTML = html;
      draw();
    });
  });

    /* خطّاف «دراساتي»: بيطلّع الموقف الحالي لزر الحفظ في studies-save.js */
  window.SamiStudySource = function () {
    try {
      return { pos: S.pos, type: 'analysis', title: 'موقف من صفحة التحليل' };
    } catch (e) { return null; }
  };

  initWorker();
  draw();
})();