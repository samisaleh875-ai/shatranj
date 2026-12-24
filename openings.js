/* openings.js — موسوعة الافتتاحيات: بحث بالاسم أو النقلات، رقعة، وتفرعات. */
(function () {
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
  
  'use strict';
  var C = window.Chess;
  if (!C) return;
  var $ = function (id) { return document.getElementById(id); };
  var elBoard = $('opBoard'), elQ = $('opQ'), elList = $('opList'), elStatus = $('opStatus');
  var elInfo = $('opInfo'), elName = $('opName'), elEco = $('opEco'), elMoves = $('opMoves');
  var elKids = $('opKids'), elLine = $('opLine'), elAnalyze = $('opAnalyze');
  if (!elBoard || !elQ) return;
  var board = new C.Board(elBoard);
  var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  var TXT = {
    ar: { load: 'بنحمّل قاعدة الافتتاحيات…', ready: 'دوّر بالاسم أو بالنقلات، أو اختار من القايمة.', none: 'مفيش افتتاح بالاسم ده. جرّب كلمة أقصر.', results: '{n} افتتاح', kids: 'التفرعات', noKids: 'مفيش تفرعات مسجّلة بعد كده.', analyze: 'حلّل الموقف', start: 'الموضع الابتدائي' },
    en: { load: 'Loading the openings database…', ready: 'Search by name or moves, or pick from the list.', none: 'No opening with that name. Try a shorter word.', results: '{n} openings', kids: 'Continuations', noKids: 'No recorded continuations from here.', analyze: 'Analyze position', start: 'Starting position' }
  };
  var T = ar ? TXT.ar : TXT.en;
  var ALL = null, loading = false, cur = [], curIdx = -1, opPos = null;

  /* تطبيع عربي للبحث: همزات وألف مقصورة وتاء مربوطة وتشكيل */
  function normAr(t) {
    return String(t || '')
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
      .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
      .replace(/\u0649/g, '\u064A')
      .replace(/\u0629/g, '\u0647')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function title(o) { return (ar && o[3]) ? o[3] + ' (' + o[1] + ')' : o[1]; }

  function status(t, k) { elStatus.textContent = t; elStatus.className = 'status ' + (k || 'info'); }

  function load() {
    if (ALL || loading) return Promise.resolve();
    loading = true;
    status(T.load, 'info');
    return new Promise(function (res) {
      var s = document.createElement('script');
      s.src = '/openings-data.js';
      s.onload = function () { ALL = window.OPENINGS || []; loading = false; status(T.ready, 'info'); render(''); res(); };
      s.onerror = function () { loading = false; status('تعذّر تحميل البيانات. جرّب تحديث الصفحة.', 'bad'); res(); };
      document.head.appendChild(s);
    });
  }

  function draw(uciList, marks) {
    var pos = C.parseFEN(C.START);
    uciList.forEach(function (u) {
      var from = C.sqIndex(u.slice(0, 2)), to = C.sqIndex(u.slice(2, 4)), promo = u[4] || null;
      var mv = C.legalMoves(pos).filter(function (m) { return m.from === from && m.to === to && ((m.promo || null) === promo); })[0];
      if (mv) pos = C.makeMove(pos, mv);
    });
    board.render(pos, marks || {});
    return pos;
  }

  /* ترتيب وتنظيف: الاسم الرئيسي اللي فيه البحث الأول، وبعدين التفرعات.
     وبيشيل الصفوف المكررة (نفس الاسم بنقلات مختلفة) ويسيب أقصر خط. */
  function rankAndDedupe(list, q, limit) {
    var qa = normAr(q || '');
    function score(o) {
      if (!qa) return 0;
      if (!ar) return o[1].toLowerCase().indexOf(String(q || '').toLowerCase()) >= 0 ? 3 : 0;
      var arName = o[3] || '';
      var mainAr = normAr(arName.split(' \u2014 ')[0]);
      if (mainAr.indexOf(qa) >= 0) return 3;
      if (normAr(arName).indexOf(qa) >= 0) return 2;
      if (o[1].toLowerCase().indexOf(q) >= 0) return 1;
      return 0;
    }
    var withScore = list.map(function (o, i) { return { o: o, s: score(o), i: i }; });
    withScore.sort(function (a, b) {
      if (b.s !== a.s) return b.s - a.s;
      var la = a.o[2].split(' ').length, lb = b.o[2].split(' ').length;
      if (la !== lb) return la - lb;
      return a.i - b.i;
    });
    var seen = {}, out = [];
    withScore.forEach(function (x) {
      var key = (ar && x.o[3]) ? x.o[3] : x.o[1];
      if (seen[key]) return;
      seen[key] = 1;
      out.push(x.o);
    });
    return out.slice(0, limit || 40);
  }

  /* تحويل النقلات من UCI (e2e4) لـ SAN مقروء (1.e4 e5 2.Nf3) */
  var SAN_CACHE = {};
  function sanLine(uciList) {
    var key = uciList.join(' ');
    if (SAN_CACHE[key]) return SAN_CACHE[key];
    var pos = C.parseFEN(C.START), out = [], num = 1;
    for (var i = 0; i < uciList.length; i++) {
      var u = uciList[i];
      var from = C.sqIndex(u.slice(0, 2)), to = C.sqIndex(u.slice(2, 4)), promo = u[4] || null;
      var legal = C.legalMoves(pos);
      var mv = null;
      for (var j = 0; j < legal.length; j++) {
        var m = legal[j];
        if (m.from === from && m.to === to && ((m.promo || null) === promo)) { mv = m; break; }
      }
      if (!mv) { out.push(u); continue; }
      var piece = pos.b[from];
      var san;
      if (mv.castle) san = mv.castle === 'k' ? 'O-O' : 'O-O-O';
      else {
        var cap = !!pos.b[to] || !!mv.ep;
        var dest = C.sqName(to);
        if (piece.t === 'p') {
          san = cap ? C.sqName(from).charAt(0) + 'x' + dest : dest;
          if (promo) san += '=' + promo.toUpperCase();
        } else {
          var dis = '';
          var others = legal.filter(function (m2) {
            return m2.from !== from && pos.b[m2.from] && pos.b[m2.from].t === piece.t && m2.to === to;
          });
          if (others.length) {
            var fromName = C.sqName(from);
            var sameFile = others.some(function (m3) { return C.sqName(m3.from).charAt(0) === fromName.charAt(0); });
            var sameRank = others.some(function (m3) { return C.sqName(m3.from).charAt(1) === fromName.charAt(1); });
            dis = !sameFile ? fromName.charAt(0) : (!sameRank ? fromName.charAt(1) : fromName);
          }
          san = piece.t.toUpperCase() + dis + (cap ? 'x' : '') + dest;
        }
      }
      var next = C.makeMove(pos, mv);
      if (C.inCheck(next)) san += C.legalMoves(next).length ? '+' : '#';
      if (pos.turn === 'w') { out.push(num + '.' + san); }
      else { out.push(i === 0 ? num + '...' + san : san); num++; }
      pos = next;
    }
    var txt = out.join(' ');
    SAN_CACHE[key] = txt;
    return txt;
  }

  function shortMoves(o) {
    var u = o[2].split(' ').filter(Boolean);
    var head = sanLine(u.slice(0, 10));
    return u.length > 10 ? head + ' …' : head;
  }

  function render(q) {
    if (!ALL) return;
    q = (q || '').trim().toLowerCase();
    var movesQ = q.replace(/[^a-z0-9 ]/g, ' ').trim();
    var list;
    var limit = q ? 400 : 200;
    if (!q) list = ALL;
    else {
      var qa = normAr(q);
      list = ALL.filter(function (o) {
        var name = o[1].toLowerCase();
        if (name.indexOf(q) >= 0) return true;
        if (o[3] && normAr(o[3]).indexOf(qa) >= 0) return true;
        if (o[0].toLowerCase() === q) return true;
        if (movesQ.length >= 4 && o[2].indexOf(movesQ) === 0) return true;
        return false;
      });
    }
    list = rankAndDedupe(list, q, limit);
    elList.innerHTML = '';
    if (!list.length) { status(T.none, 'info'); return; }
    status(T.results.replace('{n}', list.length), 'info');
    list.forEach(function (o) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'op-item';
      b.innerHTML = '<span class="op-eco latin-num" dir="ltr">' + o[0] + '</span><span class="op-txt">' +
        '<span class="op-nm"' + (ar ? '' : ' dir="ltr" lang="en"') + '>' + (ar ? (o[3] || o[1]) : o[1]) + '</span>' +
        ((ar && o[3]) ? '<span class="op-en" dir="ltr" lang="en">' + o[1] + '</span>' : '') +
        '<span class="op-mv" dir="ltr">' + shortMoves(o) + '</span></span>';
      b.addEventListener('click', function () { show(o); });
      elList.appendChild(b);
    });
  }

  function show(o) {
    cur = o[2].split(' ').filter(Boolean);
    elInfo.hidden = false;
    elName.textContent = (ar && o[3]) ? o[3] : o[1];
    elName.dir = (ar && o[3]) ? 'rtl' : 'ltr';
    elEco.innerHTML = ((ar && o[3]) ? esc(o[1]) + ' · ' : '') +
      '<span class="latin-num" dir="ltr">ECO ' + esc(o[0]) + '</span> · ' +
      '<span class="latin-num" dir="ltr">' + cur.length + '</span> ' + (ar ? 'نقلة' : 'plies');
    elEco.dir = 'auto';
    var sanTxt = sanLine(cur);
    elMoves.textContent = sanTxt;
    elMoves.dir = 'ltr';
    elLine.textContent = sanTxt;
    opPos = draw(cur, {});
    if (elAnalyze) elAnalyze.href = '/analyze';
    var kids = ALL.filter(function (x) {
      if (x === o) return false;
      var u = x[2].split(' ');
      if (u.length !== cur.length + 1) return false;
      for (var i = 0; i < cur.length; i++) if (u[i] !== cur[i]) return false;
      return true;
    }).slice(0, 24);
    elKids.innerHTML = '<p class="small muted" style="margin:12px 0 4px">' + T.kids + '</p>';
    if (!kids.length) { elKids.innerHTML += '<p class="small muted">' + T.noKids + '</p>'; return; }
    var wrap = document.createElement('div');
    wrap.className = 'op-kids';
    kids.forEach(function (k) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'op-kid';
      var lab = '';
      if (k[3]) { var parts = k[3].split(' — '); lab = parts[parts.length - 1]; }
      if (!lab) lab = k[1].split(':').pop().split(',').pop().trim();
      b.textContent = lab;
      b.title = title(k);
      b.addEventListener('click', function () { show(k); });
      wrap.appendChild(b);
    });
    elKids.appendChild(wrap);
  }

  function fenOf(uciList) {
    var pos = C.parseFEN(C.START);
    uciList.forEach(function (u) {
      var from = C.sqIndex(u.slice(0, 2)), to = C.sqIndex(u.slice(2, 4)), promo = u[4] || null;
      var mv = C.legalMoves(pos).filter(function (m) { return m.from === from && m.to === to && ((m.promo || null) === promo); })[0];
      if (mv) pos = C.makeMove(pos, mv);
    });
    /* FEN مبسّط للعرض في لينك التحليل */
    return C.fen ? C.fen(pos) : '';
  }

  var tmr = null;
  elQ.addEventListener('input', function () {
    clearTimeout(tmr);
    tmr = setTimeout(function () {
      load().then(function () { render(elQ.value); });
    }, 220);
  });
  elQ.addEventListener('focus', function () { load().then(function () { render(elQ.value); }); });

  draw([], {});
  elLine.textContent = T.start;
  load().then(function () { render(''); });
  /* خطّاف «دراساتي»: الموقف الحالي في صفحة الافتتاحيات */
  window.SamiStudySource = function () {
    try {
      if (!cur || !cur.length) return null;
      var name = (elName && elName.textContent) ? elName.textContent : 'افتتاحية';
      return { pos: opPos, type: 'position', title: name, line: sanLine(cur) };
    } catch (e) { return null; }
  };
})();
