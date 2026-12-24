/* rules.js — يرسم أمثلة الرقعة في دروس القواعد من data-fen / data-piece */
(function () {
  'use strict';

  function draw(el) {
    if (!window.Chess) return;
    var pos = window.Chess.parseFEN(el.dataset.fen);
    var marks = {};
    if (el.dataset.piece) {
      var from = window.Chess.sqIndex(el.dataset.piece);
      marks.sel = from;
      marks.targets = window.Chess.movesFrom(pos, from).map(function (m) { return m.to; });
    }
    var b = new window.Chess.Board(el);
    b.render(pos, marks);
  }

  function init() {
    document.querySelectorAll('[data-fen]').forEach(draw);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
