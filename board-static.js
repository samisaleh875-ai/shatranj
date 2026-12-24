/* board-static.js — بيرسم مواقف ثابتة على الرقعة من FEN مكتوب في data-fen */
(function () {
  'use strict';
  var C = window.Chess;
  if (!C) return;
  var els = document.querySelectorAll('[data-fen]');
  for (var i = 0; i < els.length; i++) {
    (function (el) {
      var fen = el.getAttribute('data-fen');
      if (!fen) return;
      var board = new C.Board(el, {});
      board.render(C.parseFEN(fen), {});
    })(els[i]);
  }
})();
