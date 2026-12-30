/* lab-board.js — validate a FEN with FenCheck, then preview it with the existing board. */
(function (global) {
  'use strict';
  function mount(opts) {
    var C = global.Chess;
    var input = document.getElementById(opts.inputId);
    var status = document.getElementById(opts.statusId);
    var boardEl = document.getElementById(opts.boardId);
    if (!C || !input || !boardEl || !global.FenCheck) return null;
    var board = new C.Board(boardEl, { silent: true });
    var EN = document.documentElement.lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
    var messages = EN ? {
      empty: 'Enter a FEN string.',
      fields: 'A FEN needs exactly six fields.',
      ranks: 'The placement field needs eight ranks.',
      rank: 'A rank cannot be empty.',
      piece: 'The FEN contains an invalid piece symbol.',
      files: 'Every rank must cover exactly eight files.',
      kings: 'The position needs exactly one king of each colour.',
      turn: 'The side to move must be w or b.',
      castling: 'Castling rights are not valid.',
      ep: 'The en passant square is not valid.',
      'ep-rank': 'The en passant rank does not match the side to move.',
      counters: 'The move counters are not valid.',
      ok: 'FEN is valid. The board shows that position.'
    } : {
      empty: 'أدخل سلسلة FEN.',
      fields: 'يجب أن يحتوي FEN على ستة حقول.',
      ranks: 'حقل التوزيع يحتاج ثمانية صفوف.',
      rank: 'لا يجوز أن يكون الصف فارغًا.',
      piece: 'السلسلة تحتوي رمز قطعة غير صالح.',
      files: 'كل صف يجب أن يغطي ثمانية أعمدة.',
      kings: 'الوضعية تحتاج ملكًا واحدًا لكل لون.',
      turn: 'صاحب الدور يجب أن يكون w أو b.',
      castling: 'حقوق التبييت غير صالحة.',
      ep: 'مربع الأخذ بالتجاوز غير صالح.',
      'ep-rank': 'صف الأخذ بالتجاوز لا يطابق صاحب الدور.',
      counters: 'عدادات النقلات غير صالحة.',
      ok: 'صيغة FEN سليمة. الرقعة تعرض هذه الوضعية.'
    };
    function show() {
      var raw = (input.value || '').trim();
      if (!raw) {
        if (status) status.textContent = '';
        board.build();
        return false;
      }
      var checked = global.FenCheck.validateFen(raw);
      if (!checked.ok) {
        if (status) status.textContent = messages[checked.error] || messages.fields;
        board.build();
        return false;
      }
      var pos = C.parseFEN(checked.fen);
      if (!board.squares || board.squares.length !== 64) board.build();
      board.render(pos, {});
      if (status) status.textContent = messages.ok;
      return true;
    }
    input.addEventListener('change', show);
    input.addEventListener('input', function () { if ((input.value || '').trim().length > 12) show(); });
    return { show: show };
  }
  global.LabBoard = { mount: mount };
})(window);
