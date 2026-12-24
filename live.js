/* live.js — غرفة لعب حي: كريت/جوين، بولينج على /api/live/state، نقلات على السيرفر، شات، استسلام. */
(function () {
  'use strict';
  var C = window.Chess;
  if (!C) return;
  var $ = function (id) { return document.getElementById(id); };
  var params = new URLSearchParams(location.search);
  var CODE = (params.get('code') || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  var TOK = params.get('t') || '';
  var MY = params.get('c') || '';       /* w أو b */
  var BASE = (document.body && document.body.getAttribute('data-room-base')) || '/live';
  var EN = (document.documentElement.getAttribute('lang') || 'ar').slice(0, 2) === 'en';
  function L(ar, en) { return EN ? en : ar; }
  var S = { fen: null, pos: null, board: null, sel: -1, targets: [], status: 'waiting', v: '', timer: null, chatN: 0, over: false };

  function msg(id, t, kind) { var el = $(id); if (el) { el.textContent = t || ''; el.className = 'status ' + (kind || 'info'); } }
  function post(path, body) {
    return fetch(path, { method: 'POST', headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().then(function (d) { d.__s = r.status; return d; }); });
  }
  function finiteNum(v) { var n = Number(v); return v != null && v !== '' && isFinite(n) ? n : null; }
  function mmss(ms) {
    ms = finiteNum(ms);
    if (ms == null) return '—';
    var s = Math.max(0, Math.round(ms / 1000));
    var m = Math.floor(s / 60), r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function name() {
    var v = ($('liveName') && $('liveName').value.trim()) || '';
    return v || (window.SCAuth && SCAuth.user && SCAuth.user.username) || 'لاعب';
  }

  function draw() {
    if (!S.board || !S.pos) return;
    var marks = { sel: S.sel, targets: S.targets };
    if (S.lastFrom != null) { marks.lastFrom = S.lastFrom; marks.lastTo = S.lastTo; }
    S.board.render(S.pos, marks);
  }

  function render(st) {
    if (!st || st.error) return;
    if (st.fen !== S.fen) {
      S.fen = st.fen;
      S.pos = C.parseFEN(st.fen);
      S.sel = -1; S.targets = [];
      var mv = st.moves && st.moves.length ? st.moves[st.moves.length - 1] : null;
      S.lastFrom = null; S.lastTo = null;
      draw();
    }
    S.status = st.status;
    var turn = st.fen.split(' ')[1];
    var mine = MY === 'w' ? 'w' : MY === 'b' ? 'b' : null;
    if ($('topName')) $('topName').textContent = mine === 'w' ? (st.black || L('الخصم','Opponent')) : (st.white || L('الخصم','Opponent'));
    if ($('botName')) $('botName').textContent = mine === 'w' ? (st.white || L('أنت','You')) : (st.black || L('أنت','You'));
    var myClock = mine === 'w' ? st.wLeft : st.bLeft;
    var oppClock = mine === 'w' ? st.bLeft : st.wLeft;
    if ($('topClock')) $('topClock').textContent = mmss(oppClock);
    if ($('botClock')) $('botClock').textContent = mmss(myClock);
    if (st.status === 'waiting') msg('liveStatus', L('مستنيين الخصم يدخل باللينك…','Waiting for your opponent to join…'), 'info');
    else if (st.status === 'playing') msg('liveStatus', turn === mine ? L('دورك — انقل.','Your move.') : L('دور الخصم…','Opponent is thinking…'), 'info');
    else {
      S.over = true;
      var res = st.result === 'draw' ? L('تعادل','Draw') : (st.result === mine ? L('كسبت!','You won!') : L('خسرت','You lost'));
      var why = ({ mate: L('كش مات','checkmate'), resign: L('استسلام','resignation'), timeout: L('الوقت خلص','time out'), stalemate: L('جمود','stalemate'), material: L('قطع غير كافية','insufficient material'), repetition: L('تكرار','repetition'), fifty: L('قاعدة الـ50','fifty-move rule') })[st.reason] || '';
      msg('liveStatus', res + (why ? ' — ' + why : ''), st.result === mine ? 'good' : 'bad');
      showOver(st, mine);
      if (st.rated && !S.ratedShown) {
        S.ratedShown = true;
        var el = $('liveStatus');
        var side = st.rating ? (mine === 'w' ? st.rating.w : st.rating.b) : null;
        if (el && side && side.before != null && side.after != null) {
          var before = finiteNum(side.before), after = finiteNum(side.after);
          var delta = finiteNum(side.delta);
          if (before != null && after != null) {
            var d = delta != null ? delta : after - before;
            var sign = d > 0 ? '+' : '';
            el.textContent = el.textContent + L(' — تقييمك: ',' — your rating: ') +
              before + ' → ' + after + ' (' + sign + d + ')';
          }
        } else if (el) {
          fetch('/api/me', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (dd) {
            var u = (dd && dd.user) || dd || {};
            if (u && u.rating) {
              el.textContent = el.textContent + L(' — المباراة اتحفظت في حسابك، تقييمك بقى ',' — saved to your account, your new rating is ') + u.rating;
            }
          }).catch(function () {});
        }
      }
    }
    if (st.chat && st.chat.length !== S.chatN) {
      S.chatN = st.chat.length;
      var box = $('liveChat');
      if (box) {
        box.innerHTML = '';
        st.chat.forEach(function (m) {
          var d = document.createElement('div');
          d.className = 'small';
          d.style.cssText = 'background:' + (m.s === mine ? '#123f33' : '#12262e') + ';padding:6px 10px;border-radius:9px';
          d.textContent = (m.s === 'w' ? (st.white || L('أبيض','White')) : (st.black || L('أسود','Black'))) + ': ' + m.t;
          box.appendChild(d);
        });
        box.scrollTop = box.scrollHeight;
      }
    }
  }

  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }

  function showOver(st, mine) {
    var box = $('liveOver');
    if (!box || S.overShown) return;
    S.overShown = true;
    var iWon = st.result === mine;
    var draw = st.result === 'draw';
    var title = draw ? L('تعادل', 'Draw') : (iWon ? L('كسبت', 'You won') : L('خسرت', 'You lost'));
    var why = ({ mate: L('كش مات', 'checkmate'), resign: L('استسلام', 'resignation'), timeout: L('الوقت خلص', 'time out'), stalemate: L('جمود', 'stalemate'), material: L('قطع غير كافية', 'insufficient material'), repetition: L('تكرار', 'repetition'), fifty: L('قاعدة الـ٥٠', 'fifty-move rule') })[st.reason] || '';
    var wName = st.white || L('أبيض', 'White');
    var bName = st.black || L('أسود', 'Black');
    var minutes = finiteNum(st.minutes), increment = finiteNum(st.inc);
    var tc = minutes != null && minutes > 0 ? (minutes + '+' + (increment != null && increment >= 0 ? increment : 0)) : '';
    var ratingLine = '';
    if (st.rated && st.rating) {
      var side = mine === 'w' ? st.rating.w : st.rating.b;
      if (side) {
        var before = finiteNum(side.before), after = finiteNum(side.after), delta = finiteNum(side.delta);
        if (before != null && after != null) {
          var d = delta != null ? delta : after - before;
          ratingLine = '<p class="small" style="margin:8px 0 0">' + L('تقييمك: ', 'Your rating: ') + before + ' ← ' + after + ' (' + (d > 0 ? '+' : '') + d + ')</p>';
        }
      }
    }
    if (st.rated === false) {
      var whyNot = st.rating_note === 'guest' ? L('المباراة دي مش محسوبة في التقييم — الخصم مش مسجّل بحساب.', 'This game is not rated — the opponent is not signed in.')
        : (st.rating_note === 'pair_limit' ? L('المباراة دي مش محسوبة — لعبتم سوا كتير النهاردة.', 'This game is not rated — you two played too often today.')
        : (st.rating_note === 'missing_user' ? L('المباراة دي مش محسوبة — حساب أحد الطرفين مش موجود.', 'This game is not rated — one account was not found.')
        : L('المباراة دي مش محسوبة في التقييم.', 'This game is not rated.')));
      ratingLine += '<p class="small muted" style="margin:6px 0 0">' + whyNot + '</p>';
    }
    var share = location.origin + '/result?code=' + encodeURIComponent(CODE);
    box.hidden = false;
    box.innerHTML =
      '<div class="card" style="margin-top:12px;text-align:center">' +
      '<p class="small muted" style="margin:0">' + (tc ? L('مباراة ', 'Game ') + tc : L('المباراة خلصت', 'Game over')) + '</p>' +
      '<h2 style="margin:6px 0 4px;font-size:1.5rem">' + title + '</h2>' +
      (why ? '<p class="small muted" style="margin:0">' + why + '</p>' : '') +
      '<p style="margin:10px 0 0"><b>' + esc(wName) + '</b> <span class="small muted">' + L('أبيض', 'White') + '</span> · <b>' + esc(bName) + '</b> <span class="small muted">' + L('أسود', 'Black') + '</span></p>' +
      (finiteNum(st.plies) != null && finiteNum(st.plies) > 0 ? '<p class="small muted" style="margin:4px 0 0">' + Math.floor(finiteNum(st.plies)) + L(' نقلة', ' moves') + '</p>' : '') +
      ratingLine +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:14px">' +
      '<a class="btn btn-primary" href="/lobby?quick=1">' + L('مباراة تانية', 'Play again') + '</a>' +
      '<a class="btn btn-ghost" href="' + share + '">' + L('شارك النتيجة', 'Share the result') + '</a>' +
      '<a class="btn btn-ghost" href="/lobby">' + L('اللوبي', 'Lobby') + '</a>' +
      '</div></div>';
  }

  function poll() {
    if (!CODE) return;
    fetch('/api/live/state?code=' + encodeURIComponent(CODE) + '&_=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(render)
      .catch(function () {});
  }

  /* البولينج بيتوقف لما التاب يبقى في الخلفية: تاب سايبه مفتوح كان بيبعت
     ٧٢ ألف طلب في اليوم لوحده، وده اللي كان بيستهلك حد الحساب اليومي. */
  /* التردد بيتغيّر مع الحالة: مباراة شغالة ٢ ثانية (النقلة متتأخرش)،
     وغرفة مستنية خصم ١٥ ثانية (مفيش حاجة بتتغير)، وتاب مخفي صفر. */
  var POLL_FAST = 2000, POLL_IDLE = 15000;
  function pollGap() { return (S.status === 'playing') ? POLL_FAST : POLL_IDLE; }
  function startPolling() {
    if (S.timer) clearInterval(S.timer);
    S.timer = setInterval(function () {
      if (document.hidden) return;
      poll();
      var gap = pollGap();
      if (gap !== S.gap) { S.gap = gap; startPolling(); }
    }, pollGap());
    S.gap = pollGap();
    if (!document.hidden) poll();
  }
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && CODE && !S.over) poll();
  });

  function enterRoom(code, tok, color) {
    CODE = code; TOK = tok; MY = color;
    var url = BASE + '?code=' + encodeURIComponent(code) + (tok ? '&t=' + encodeURIComponent(tok) + '&c=' + encodeURIComponent(color) : '');
    try { history.replaceState(null, '', url); } catch (e) {}
    if ($('liveStart')) $('liveStart').hidden = true;
    if ($('liveRoom')) $('liveRoom').hidden = false;
    if ($('roomCode')) $('roomCode').textContent = code;
    var link = location.origin + BASE + '?code=' + code;
    if ($('roomLink')) $('roomLink').textContent = link;
    if ($('copyLink')) $('copyLink').onclick = function () { try { navigator.clipboard.writeText(link); $('copyLink').textContent = 'اتنسخ ✓'; } catch (e) {} };
    S.board = new C.Board($('liveBoard'), {});
    /* اللاعب بالأسود بيشوف اللوحة من جهته */
    try { if (S.board.setFlip) S.board.setFlip(String(color || '').toLowerCase() === 'b'); } catch (e) {}
    startPolling();
  }

  function onSquare(i) {
    if (!S.pos || S.over || !MY) return;
    var turn = S.fen.split(' ')[1];
    if (turn !== MY) return;
    if (S.sel === -1) {
      var p = S.pos.b[i];
      if (!p || p.c !== MY) return;
      S.sel = i;
      S.targets = C.movesFrom(S.pos, i).map(function (m) { return m.to; });
      draw();
      return;
    }
    if (i === S.sel) { S.sel = -1; S.targets = []; draw(); return; }
    if (S.targets.indexOf(i) < 0) { S.sel = -1; S.targets = []; draw(); return; }
    var from = C.sqName(S.sel), to = C.sqName(i);
    var promo = null;
    var piece = S.pos.b[S.sel];
    if (piece && piece.t === 'p' && (to[1] === '8' || to[1] === '1')) promo = 'q';
    S.sel = -1; S.targets = []; draw();
    post('/api/live/move', { code: CODE, token: TOK, from: from, to: to, promo: promo })
      .then(function (d) {
        if (d && d.ok) { render(d); }
        else if (d && d.error === 'illegal') msg('liveStatus', L('النقلة مش قانونية.','That move is not legal.'), 'bad');
        else if (d && d.error === 'turn') msg('liveStatus', L('مش دورك.','Not your turn.'), 'bad');
        else msg('liveStatus', (d && d.message) || L('حصلت مشكلة.','Something went wrong.'), 'bad');
        poll();
      })
      .catch(function () { msg('liveStatus', L('مش قادرين نوصل للسيرفر.','Cannot reach the server.'), 'bad'); });
  }

  /* ---------- مطابقة سريعة: الطابور على الوقت المختار ---------- */
  var SEARCH_MS = 30000, qPoll = null, qTick = null, qStart = 0, qCode = '';
  function qShow(id, on) { var el = $(id); if (el) el.hidden = !on; }
  function qCid() {
    try {
      var v = localStorage.getItem('live_cid');
      if (!v) { v = 'c' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36); localStorage.setItem('live_cid', v); }
      return v;
    } catch (e) { return 'c' + Math.random().toString(36).slice(2, 10); }
  }
  function qStop() { if (qPoll) clearInterval(qPoll); if (qTick) clearInterval(qTick); qPoll = null; qTick = null; }
  function qCount() {
    var el = $('qWaitTxt');
    var secs = Math.round((Date.now() - qStart) / 1000);
    if (el) el.textContent = L('بنستنى خصم… ','Waiting for an opponent… ') + secs + ' ثانية من ' + Math.round(SEARCH_MS / 1000);
    if (secs * 1000 >= SEARCH_MS) {
      qStop();
      qShow('qWait', false); qShow('qNone', true); qShow('qSearch', true);
      post('/api/live/quick/cancel', { cid: qCid(), code: qCode });
    }
  }
  function qPollNow() {
    fetch('/api/live/quick?cid=' + encodeURIComponent(qCid()) + '&code=' + encodeURIComponent(qCode), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.matched) { qStop(); enterRoom(d.code, qCid(), d.color); }
      })
      .catch(function () {});
  }
  if ($('qSearch')) $('qSearch').addEventListener('click', function () {
    qShow('qNone', false); qShow('qWait', true); qShow('qSearch', false);
    qStart = Date.now(); qCount();
    post('/api/live/quick', { cid: qCid(), minutes: parseInt($('qMin').value, 10) || 5, inc: parseInt($('qInc').value, 10) || 0, name: name() })
      .then(function (d) {
        if (!d || !d.ok) { qStop(); qShow('qWait', false); qShow('qSearch', true); msg('liveStartMsg', (d && d.message) || 'مش قادرين نبدأ البحث.', 'bad'); return; }
        if (d.matched) { qStop(); enterRoom(d.code, qCid(), d.color); return; }
        qCode = d.code;
        qPoll = setInterval(function () { if (!document.hidden) qPollNow(); }, 2000);
        qTick = setInterval(qCount, 1000);
      })
      .catch(function () { qStop(); qShow('qWait', false); qShow('qSearch', true); msg('liveStartMsg', L('مش قادرين نوصل للسيرفر.','Cannot reach the server.'), 'bad'); });
  });
  if ($('qCancel')) $('qCancel').addEventListener('click', function () {
    qStop();
    post('/api/live/quick/cancel', { cid: qCid(), code: qCode });
    qShow('qWait', false); qShow('qSearch', true);
    msg('liveStartMsg', L('اتلغى البحث. تقدر تجرب تاني أو تعمل غرفة وتاخد لينك.','Search cancelled. Try again, or create a room and share the link.'), 'info');
  });
  if ($('qCpu')) $('qCpu').addEventListener('click', function () { location.href = '/'; });
  if ($('qLink')) $('qLink').addEventListener('click', function () { if ($('liveCreate')) $('liveCreate').click(); });

  /* إنشاء غرفة */
  if ($('liveCreate')) $('liveCreate').addEventListener('click', function () {
    msg('liveStartMsg', L('بنعمل الغرفة…','Creating the room…'), 'info');
    post('/api/live/create', { minutes: parseInt(($('liveMin') || {}).value, 10) || 3, inc: parseInt(($('liveInc') || {}).value, 10) || 0, name: name() })
      .then(function (d) {
        if (d && d.ok) enterRoom(d.code, d.token, 'w');
        else msg('liveStartMsg', (d && d.message) || L('مش قادرين نعمل غرفة.','Could not create a room.'), 'bad');
      })
      .catch(function () { msg('liveStartMsg', L('مش قادرين نوصل للسيرفر.','Cannot reach the server.'), 'bad'); });
  });

  /* دخول بكود */
  if ($('liveJoinBtn')) $('liveJoinBtn').addEventListener('click', function () {
    var c = ($('liveCode').value || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (c.length < 4) { msg('liveStartMsg', L('اكتب كود الغرفة.','Enter the room code.'), 'bad'); return; }
    post('/api/live/join', { code: c, name: name() })
      .then(function (d) {
        if (d && d.ok) enterRoom(d.code, d.token, 'b');
        else msg('liveStartMsg', (d && d.message) || L('مش قادرين ندخل الغرفة.','Could not join the room.'), 'bad');
      })
      .catch(function () { msg('liveStartMsg', L('مش قادرين نوصل للسيرفر.','Cannot reach the server.'), 'bad'); });
  });

  if ($('liveBoard')) $('liveBoard').addEventListener('click', function (e) {
    var d = e.target.closest ? e.target.closest('.sq') : null;
    if (!d) return;
    onSquare(parseInt(d.dataset.sq, 10));
  });

  if ($('liveResign')) $('liveResign').addEventListener('click', function () {
    if (!confirm(L('تستسلم؟','Resign?'))) return;
    post('/api/live/resign', { code: CODE, token: TOK }).then(function (d) { if (d && d.ok) render(d); });
  });
  if ($('liveLeave')) $('liveLeave').addEventListener('click', function () { location.href = '/'; });

  if ($('chatSend')) $('chatSend').addEventListener('click', function () {
    var t = ($('chatText').value || '').trim();
    if (!t) return;
    $('chatText').value = '';
    post('/api/live/chat', { code: CODE, token: TOK, text: t }).then(function (d) { if (d && d.chat) { S.chatN = -1; poll(); } });
  });
  if ($('chatText')) $('chatText').addEventListener('keydown', function (e) { if (e.key === 'Enter') $('chatSend').click(); });

  /* دخول مباشر من لينك */
  if (CODE) {
    if (TOK && MY) enterRoom(CODE, TOK, MY);
    else {
      if ($('liveCode')) $('liveCode').value = CODE;
      msg('liveStartMsg', 'اكتب اسمك وادخل الغرفة ' + CODE + '.', 'info');
    }
  }
})();
