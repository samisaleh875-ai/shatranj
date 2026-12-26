/* Print helpers for the study-sheet page. */
(function () {
  'use strict';
  function printSheet(id) {
    var sheets = document.querySelectorAll('.print-sheet');
    var i;
    for (i = 0; i < sheets.length; i++) {
      sheets[i].style.display = (!id || sheets[i].id === id) ? '' : 'none';
    }
    window.print();
    for (i = 0; i < sheets.length; i++) sheets[i].style.display = '';
  }
  document.querySelectorAll('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      printSheet(btn.getAttribute('data-print'));
    });
  });
})();
