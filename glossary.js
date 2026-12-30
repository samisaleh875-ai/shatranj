/* glossary page: render terms, filter by search, draw example boards */
(function () {
  'use strict';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function drawBoard(fen) {
    if (!fen || !window.Chess) return null;
    var wrap = el('div', 'mini');
    var board = el('div', 'board');
    wrap.appendChild(board);
    var pos = window.Chess.parseFEN(fen);
    var b = new window.Chess.Board(board);
    b.render(pos, {});
    wrap.style.pointerEvents = 'none';
    return wrap;
  }

  var EN = (document.documentElement.lang === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function card(t) {
    var c = el('article', 'card term');
    var h = el('h3');
    if (!EN) { h.appendChild(el('span', 't-ar', t.ar)); h.appendChild(document.createTextNode(' ')); }
    var en = el('span', 't-en', t.en);
    en.setAttribute('dir', 'ltr');
    en.setAttribute('lang', 'en');
    h.appendChild(en);
    c.appendChild(h);
    if (!EN) c.appendChild(el('p', 't-desc', t.arDesc));
    var enP = el('p', 't-desc t-en-desc', t.enDesc);
    enP.setAttribute('dir', 'ltr');
    enP.setAttribute('lang', 'en');
    c.appendChild(enP);
    var bd = drawBoard(t.fen);
    if (bd) c.appendChild(bd);
    return c;
  }

  function init() {
    var list = document.getElementById('glossaryList');
    var input = document.getElementById('glosSearch');
    var empty = document.getElementById('glosEmpty');
    if (!list || !window.Glossary) return;
    var ALLT = window.Glossary.concat(window.Glossary2 || []);

    function render() {
      var q = (input && input.value ? input.value : '').trim().toLowerCase();
      var rows = ALLT.filter(function (t) {
        if (!q) return true;
        return (t.ar + ' ' + t.en + ' ' + t.arDesc + ' ' + t.enDesc).toLowerCase().indexOf(q) >= 0;
      });
      list.innerHTML = '';
      rows.forEach(function (t) { list.appendChild(card(t)); });
      if (empty) empty.hidden = rows.length > 0;
    }

    if (input) {
      input.addEventListener('input', render);
      input.addEventListener('search', render);
    }
    var q0 = (location.search.match(/[?&]q=([^&]*)/) || [])[1];
    if (q0 && input) {
      try { input.value = decodeURIComponent(q0.replace(/\+/g, ' ')); } catch (e) { input.value = q0; }
    }
    render();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
