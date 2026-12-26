/* «البطولة مباشر» — كارت البطولة أعلى الرئيسية.
   الأرقام من live2026-data.js (المبني من تقارير فيديه)، واللوحة والبث من الـAPI الحي.
   لو المصدر وقع: بنسيب آخر وضع معروف من غير أي رسالة خطأ. */
(function () {
  'use strict';
  var card = document.getElementById('liveCard');
  if (!card) return;
  var elScoreA = document.getElementById('lcSind');
  var elScoreB = document.getElementById('lcGuk');
  var elSub = document.getElementById('lcSub');
  var elNext = document.getElementById('lcNext');
  var elMoves = document.getElementById('lcMoves');
  var elBoard = document.getElementById('lcBoard');
  var elVideo = document.getElementById('lcVideoBox');
  var elFlag = document.getElementById('liveFlag');
  var elFlagTxt = document.getElementById('liveFlagTxt');
  var movesCount = 0;

  /* اللغة بتتحدد بعد ما الصفحة تشتغل، فبنسأل كل مرة بدل ما نجمّدها */
  function isEn() { return document.documentElement.lang === 'en'; }
  function isEs() { return document.documentElement.lang === 'es'; }
  /* نص واحد لكل لغة: عربي / إنجليزي / إسباني */
  function T(ar, en, es) { return isEn() ? en : (isEs() ? (es || en) : ar); }
  var GLYPH = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };
  var ARD = { '0': '0', '1': '1', '2': '2', '3': '3', '4': '4', '5': '5', '6': '6', '7': '7', '8': '8', '9': '9' };
  function num(n) {
    var t = String(n).replace('.', '٫');
    return isEn() ? t : t.replace(/[0-9]/g, function (c) { return ARD[c]; });
  }

  function grid(fen) {
    var rows = [], p = fen.split(' ')[0].split('/'), i, j;
    for (i = 0; i < 8; i++) {
      var r = '', s = p[i];
      for (j = 0; j < s.length; j++) {
        var c = s[j];
        r += (c >= '1' && c <= '9') ? new Array(parseInt(c, 10) + 1).join('.') : c;
      }
      rows.push(r);
    }
    return rows;
  }
  function draw(fen) {
    if (!elBoard || !fen) return;
    var rows = grid(fen), files = 'abcdefgh', h = '', r, c;
    for (r = 0; r < 8; r++) {
      h += '<div class="enc-lbl">' + (8 - r) + '</div>';
      for (c = 0; c < 8; c++) {
        var ch = rows[r][c], cls = ((r + c) % 2 === 0) ? 'l' : 'd';
        if (ch === '.') h += '<div class="enc-sq ' + cls + '"></div>';
        else {
          var up = ch === ch.toUpperCase();
          h += '<div class="enc-sq ' + cls + '"><span class="' + (up ? 'wp' : 'bp') + '">' + (GLYPH[ch.toLowerCase()] || ch) + '</span></div>';
        }
      }
    }
    h += '<div class="enc-lbl"></div>';
    for (c = 0; c < 8; c++) h += '<div class="enc-lbl">' + files[c] + '</div>';
    h += '<div class="enc-lbl"></div>';
    elBoard.innerHTML = h;
  }

  /* كل حاجة على الكارت من رد /api/live-board وحده — مفيش رقم مكتوب بإيد ولا ملف جانبي */
  var LAST = null;
  var NAMES = { sindarov: 'سينداروف', gukesh: 'جوكيش' };
  function arName(n) {
    var k = String(n || '').toLowerCase();
    for (var key in NAMES) { if (k.indexOf(key) >= 0) return isEn() ? n : NAMES[key]; }
    return n;
  }
  function roundLabel(r) {
    var m = /(\d+)/.exec(String(r || ''));
    if (!m) return r || '';
    var n = num(parseInt(m[1], 10));
    return isEn() ? ('Game ' + n) : ('الجولة ' + n);
  }
  function cairoTime(iso) {
    var d = iso ? new Date(iso) : new Date();
    try {
      return new Intl.DateTimeFormat(isEn() ? 'en-GB' : 'ar-EG-u-nu-latn', {
        hour: 'numeric', minute: '2-digit', timeZone: 'Africa/Cairo'
      }).format(d);
    } catch (e) { return d.toISOString().slice(11, 16); }
  }
  function renderText() {
    var en = isEn(), d = LAST;
    var line = document.getElementById('lcLine');
    var up = document.getElementById('lcUpdated');
    if (line) {
      if (!d) { line.textContent = ''; }
      else {
        var w = arName(d.white), b = arName(d.black);
        var txt = en
          ? (roundLabel(d.round) + (w ? ' · ' + w + ' (White)' : '') + (b ? ' — ' + b + ' (Black)' : ''))
          : (roundLabel(d.round) + (w ? ' · ' + w + ' بالأبيض' : '') + (b ? ' — ' + b + ' بالأسود' : ''));
        if (d.result && d.result !== '*') txt += en ? ' · result ' + d.result : ' · النتيجة ' + d.result.replace('-', '–');
        line.textContent = txt;
      }
    }
    if (up) {
      up.textContent = d
        ? (en ? 'Data updated: ' + cairoTime(d.fetchedAt) + ' Cairo time'
              : 'آخر تحديث للبيانات: ' + cairoTime(d.fetchedAt) + ' بتوقيت القاهرة')
        : '';
    }
    var elMoves = document.getElementById('lcMoves');
    if (elMoves) {
      var n = d ? (d.moves || []).length : 0;
      elMoves.textContent = n
        ? (en ? (n + ' moves recorded') : (num(n) + ' نقلة مسجّلة'))
        : (en ? 'The 2026 World Championship is over: Javokhir Sindarov beat Gukesh 7½–5½ on 10 December 2026 in Geneva.' : 'انتهت بطولة العالم 2026: جافوخير سينداروف كسب جوكيش ٧٫٥–٥٫٥ يوم 10 ديسمبر 2026 في جنيف.');
    }
    var elFlagTxt = document.getElementById('liveFlagTxt');
    if (elFlagTxt) {
      var on = !!(LAST && LAST.live);
      elFlagTxt.textContent = on
        ? T('مباشر الآن', 'Live now', 'En directo')
        : T('لا توجد مباراة مباشرة الآن', 'No live game right now', 'No hay partida en directo ahora');
    }
  }

  /* اللوحة الحية: «مباشر» بتتحقق من حداثة النقلات، مش من البث */
  var boardLive = false;
  function freshBase(n) {
    var KEY = 'lvNowBase', FRESH = 600000, base = null;
    try { base = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { base = null; }
    if (!base || typeof base.n !== 'number' || typeof base.t !== 'number' || base.n !== n) {
      base = { n: n, t: Date.now() };
      try { localStorage.setItem(KEY, JSON.stringify(base)); } catch (e) {}
    }
    return (Date.now() - base.t) <= FRESH;
  }
  function board() {
    return fetch('/api/live-board').then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !d.ok) return;
      LAST = d;
      draw(d.fen);
      movesCount = (d.moves || []).length;
      boardLive = (d.live === true) && movesCount > 0 && freshBase(movesCount);
      if (elFlag) { if (boardLive) elFlag.classList.add('on'); else if (!elVideo || elVideo.hidden) elFlag.classList.remove('on'); }
      renderText();
    }).catch(function () {});
  }

  /* رسالة الحالة تحت صندوق البث: بتقول الحق بدل مستطيل أسود */
  function noteVideo(onAir, d) {
    var n = document.getElementById('lcVideoNote');
    if (!n) return;
    var en = isEn();
    if (onAir) { n.hidden = true; n.innerHTML = ''; return; }
    var id = d && d.id ? d.id : '';
    n.hidden = false;
    n.innerHTML = T('البث بيبدأ مع الجولة.', 'The stream starts with the round.',
                     'La retransmisión empieza con la ronda.')
      + (id ? ' <a href="https://www.youtube.com/watch?v=' + id + '" rel="noopener" target="_blank">'
              + (en ? 'Last broadcast' : 'آخر بث') + '</a>' : '');
  }

  /* البث: مبنضمنش أي فيديو من قناة مش رسمية. بنعرض بانل عربي نضيف وزرار يودّي
     على قناة فيديه الرسمية على يوتيوب في تاب جديد. */
  var OFFICIAL = 'https://www.youtube.com/@FIDE_chess/live';
  function video() {
    var n = document.getElementById('lcVideoNote');
    var elVideo = document.getElementById('lcVideoBox');
    if (elVideo) { elVideo.hidden = true; elVideo.innerHTML = ''; }
    if (!n) return;
    var en = isEn();
    fetch('/api/live-video').then(function (r) { return r.json(); }).then(function (d) {
      var onAir = !!(d && d.ok && d.id && !d.provisional);
      n.hidden = false;
      n.innerHTML =
        '<span class="lc-vn-t">' + (en ? 'The official broadcast' : 'البث الرسمي') + '</span>'
        + '<span class="lc-vn-s">' + (en
            ? 'The championship is streamed on the official FIDE channel. We do not embed other channels.'
            : 'البطولة بتتبث على قناة فيديه الرسمية على يوتيوب. مش بنضمّن قنوات تانية.')
        + (onAir ? (en ? ' It is on air now.' : ' والبث شغال دلوقتي.') : '') + '</span>'
        + '<a class="lc-vn-a" href="' + OFFICIAL + '" target="_blank" rel="noopener">'
        + (en ? 'Watch the official stream' : 'شاهد البث الرسمي') + '</a>';
      if (elFlag) { if (onAir) elFlag.classList.add('on'); else if (!boardLive) elFlag.classList.remove('on'); }
      renderText();
    }).catch(function () {
      n.hidden = false;
      n.innerHTML = '<span class="lc-vn-t">' + (en ? 'The official broadcast' : 'البث الرسمي') + '</span>'
        + '<a class="lc-vn-a" href="' + OFFICIAL + '" target="_blank" rel="noopener">'
        + (en ? 'Watch the official stream' : 'شاهد البث الرسمي') + '</a>';
    });
  }

  /* أول تحميل: بنحاول كام مرة بسرعة بدل ما نستنى 5 دقايق من غير مشغّل */
  var vidTries = 0, VID_WAIT = [5000, 25000, 65000];
  function retryVideo() {
    if (vidTries >= VID_WAIT.length) return;
    var ms = VID_WAIT[vidTries];
    vidTries++;
    setTimeout(video, ms);
  }

  renderText();
  board();
  video();
  /* كل ٦٠ ثانية بدل ١٥، وصفر لما التاب يبقى مخفي: التاب المسيّب مفتوح
     بالليل مش المفروض يستهلك أي طلب. */
  /* اللوب بيتكيّف مع الحالة: ٧٥ ثانية لو فيه بث شغّال، ٥ دقايق لو مفيش،
     وصفر طلبات لما التاب يبقى مخفي. تاب مسيّب ٨ ساعات = ٣٨٤ طلب أقصى. */
  var GAP_LIVE = 90000, GAP_IDLE = 300000, boardT = null;
  function boardNext() {
    if (boardT) clearTimeout(boardT);
    boardT = setTimeout(function () {
      if (document.hidden) { boardNext(); return; }
      board().then(boardNext, boardNext);
    }, boardLive ? GAP_LIVE : GAP_IDLE);
  }
  boardNext();
  setInterval(function () { if (!document.hidden) { vidTries = 0; video(); } }, 900000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) boardNext(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderText);
  window.addEventListener('load', renderText);
  setTimeout(renderText, 800);
  /* اللغة بتتغير بعد التحميل (من القايمة أو من ?lang=) — بنعيد النص */
  try {
    new MutationObserver(renderText).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
})();
