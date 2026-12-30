/* tablebase.js — حكم النهاية من قاعدة lichess للأدوار الكاملة (≤٧ قطع) + أفضل نقلة. */
(function () {
  'use strict';
  var API = 'https://tablebase.lichess.ovh/standard';
  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function T(ar, en) { return EN ? ar === null ? en : en : ar; }
  var cache = {};

  function countPieces(fen) {
    var b = (fen || '').split(' ')[0] || '', n = 0;
    for (var i = 0; i < b.length; i++) { var c = b.charAt(i); if (/[a-zA-Z]/.test(c)) n++; }
    return n;
  }
  function turnName(fen) {
    var t = (fen || '').split(' ')[1] === 'b' ? 'black' : 'white';
    return t;
  }
  function ar(side) { return side === 'white' ? 'الأبيض' : 'الأسود'; }
  function arLi(side) { return side === 'white' ? 'للأبيض' : 'للأسود'; }

  function render(el, d, fen) {
    var who = EN ? (turnName(fen) === 'white' ? 'White' : 'Black') : ar(turnName(fen));
    var other = EN
      ? (turnName(fen) === 'white' ? 'Black' : 'White')
      : (turnName(fen) === 'white' ? 'الأسود' : 'الأبيض');
    var side = EN ? (turnName(fen) === 'white' ? 'White' : 'Black') : arLi(turnName(fen));
    var verdict, cls;
    if (d.checkmate) { verdict = EN ? ('Checkmate — ' + who + ' wins') : ('كش مات — ' + who + ' كسب'); cls = 'win'; }
    else if (d.stalemate) { verdict = EN ? 'Draw by stalemate' : 'تعادل بالجمود (الملك مش بيتحرك ومش في كش)'; cls = 'draw'; }
    else if (d.insufficient_material) { verdict = EN ? 'Draw — insufficient material' : 'تعادل — قطع مش كفاية للمات'; cls = 'draw'; }
    else if (d.category === 'win') { verdict = EN ? ('Win for ' + side + (d.dtm > 0 ? ' — mate in ' + d.dtm : '')) : ('فوز ' + arLi(turnName(fen)) + (d.dtm > 0 ? ' — مات في ' + d.dtm + ' نقلة' : '')); cls = 'win'; }
    else if (d.category === 'loss') { verdict = EN ? ('Loss for ' + side + ' — ' + other + ' wins' + (d.dtm > 0 ? ', mate in ' + d.dtm : '')) : ('خسارة ' + arLi(turnName(fen)) + ' — ' + other + ' بيكسب' + (d.dtm > 0 ? ' ومات في ' + d.dtm + ' نقلة' : '')); cls = 'loss'; }
    else { verdict = EN ? 'Draw with correct play' : 'تعادل — مفيش طريق للفوز لو الطرف التاني لعب صح'; cls = 'draw'; }
    var best = d.moves && d.moves[0];
    var html = '<b>' + T('الحكم:', 'Verdict:') + '</b> <span class="tb-verdict">' + verdict + '</span>';
    if (best) {
      html += ' · <b>' + T('أفضل نقلة:', 'Best move:') + '</b> <span class="latin-num" dir="ltr">' + best.san + '</span>';
    }
    html += ' · <span class="tb-src">' + T('المصدر: قاعدة نهايات lichess (Syzygy)', 'Source: lichess tablebase (Syzygy)') + '</span>';
    el.innerHTML = html;
    el.className = 'eg-tb tb-' + cls;
  }

  function load(el) {
    var fen = el.getAttribute('data-tb-fen');
    if (!fen) return;
    if (countPieces(fen) > 7) {
      el.textContent = T('الحكم: القاعدة بتغطي لحد ٧ قطع بس.', 'Verdict: the tablebase covers up to 7 pieces.');
      el.className = 'eg-tb tb-na';
      return;
    }
    el.textContent = T('بنحسب الحكم من قاعدة النهايات…', 'Checking the tablebase…');
    el.className = 'eg-tb tb-load';
    if (cache[fen]) { render(el, cache[fen], fen); return; }
    queue.push({ el: el, fen: fen, tries: 0 });
    pump();
  }

  var queue = [], busy = false;
  function pump() {
    if (busy || !queue.length) return;
    busy = true;
    var job = queue.shift();
    var url = API + '?fen=' + encodeURIComponent(job.fen);
    fetch(url, { cache: 'force-cache' })
      .then(function (r) {
        if (r.status === 400) { var e = new Error('bad'); e.bad = true; throw e; }
        if (!r.ok) throw new Error('http ' + r.status);
        return r.json();
      })
      .then(function (d) { cache[job.fen] = d; render(job.el, d, job.fen); })
      .catch(function (err) {
        if (err && err.bad) {
          job.el.textContent = T('الحكم: الوضع ده مش في القاعدة (أو مش قانوني).', 'Verdict: not in the tablebase (or illegal position).');
          job.el.className = 'eg-tb tb-na';
        } else if (job.tries < 2) {
          job.tries++; setTimeout(function () { queue.push(job); pump(); }, 1200);
          return;
        } else {
          job.el.textContent = T('الحكم: تعذّر الوصول لقاعدة النهايات دلوقتي.', 'Verdict: the tablebase is unreachable right now.');
          job.el.className = 'eg-tb tb-na';
        }
      })
      .then(function () { busy = false; setTimeout(pump, 180); });
  }

  window.Tablebase = { load: load, loadAll: function (root) {
    Array.prototype.forEach.call((root || document).querySelectorAll('.eg-tb[data-tb-fen]'), load);
  } };
  if (document.readyState !== 'loading') window.Tablebase.loadAll();
  else document.addEventListener('DOMContentLoaded', function () { window.Tablebase.loadAll(); });
})();
