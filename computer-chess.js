/* computer-chess.js — filter the engine-reference concept cards. */
(function () {
  'use strict';
  var cards = Array.prototype.slice.call(document.querySelectorAll('.lab-concept'));
  var q = document.getElementById('ccSearch');
  var buttons = Array.prototype.slice.call(document.querySelectorAll('[data-filter]'));
  var count = document.getElementById('ccCount');
  if (!q || !count) return;
  var EN = document.documentElement.lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
  var filter = 'all';
  function update() {
    var term = (q.value || '').trim().toLowerCase();
    var n = 0;
    cards.forEach(function (card) {
      var ok = (filter === 'all' || card.getAttribute('data-kind') === filter) && card.textContent.toLowerCase().indexOf(term) >= 0;
      card.hidden = !ok;
      if (ok) n++;
    });
    count.textContent = EN ? ('Concepts shown: ' + n + ' of ' + cards.length) : ('المفاهيم الظاهرة: ' + n + ' من ' + cards.length);
  }
  q.addEventListener('input', update);
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filter = btn.getAttribute('data-filter');
      buttons.forEach(function (other) { other.setAttribute('aria-pressed', String(other === btn)); });
      update();
    });
  });
  update();
})();
