/* mate.js — بحث كش مات إجباري بالمحرك. الإثبات بالكود نفسه، من غير أي مكتبة خارجية. */
(function (global) {
  'use strict';
  var C = global.Chess;

  function noMoves(pos) { return C.legalMoves(pos).length === 0; }
  function isMated(pos) { return C.inCheck(pos) && noMoves(pos); }

  // الطرف اللي عليه الدور يقدر يعمل مات إجباري في n نقلات أو أقل؟
  function canMate(pos, n) {
    if (n < 1) return false;
    var mv = C.legalMoves(pos);
    for (var i = 0; i < mv.length; i++) if (winsWith(pos, mv[i], n)) return true;
    return false;
  }
  function winsWith(pos, m, n) {
    var q = C.makeMove(pos, m);
    if (n < 2 && !C.inCheck(q)) return false;           // المات في نقلة لازم يبدأ بكش
    var rep = C.legalMoves(q);
    if (rep.length === 0) return C.inCheck(q);          // مات (ومش جمود)
    if (n < 2) return false;
    for (var j = 0; j < rep.length; j++) {
      if (!canMate(C.makeMove(q, rep[j]), n - 1)) return false;
    }
    return true;
  }
  // كل النقلات اللي بتكسب بالمات في n أو أقل
  function winningMoves(pos, n) {
    return C.legalMoves(pos).filter(function (m) { return winsWith(pos, m, n); });
  }
  // أقل عدد نقلات للمات (لحد max) أو 0 لو مفيش
  function minMate(pos, max) {
    for (var n = 1; n <= max; n++) if (canMate(pos, n)) return n;
    return 0;
  }
  // رد الخصم الأصعب (q بعد نقلة المهاجم، و n عدد نقلات المهاجم الباقية): اللي يطوّل المات أكتر (ثابت: أول واحد لو اتساوت)
  function bestDefence(q, n) {
    var rep = C.legalMoves(q), best = null, bestLen = -1;
    for (var j = 0; j < rep.length; j++) {
      var p = C.makeMove(q, rep[j]), len = minMate(p, n) || 99;
      if (len > bestLen) { bestLen = len; best = rep[j]; }
    }
    return best;
  }
  function uci(m) { return C.sqName(m.from) + C.sqName(m.to) + (m.promo || ''); }
  function fromUci(pos, s) {
    var mv = C.legalMoves(pos);
    for (var i = 0; i < mv.length; i++) if (uci(mv[i]) === s) return mv[i];
    return null;
  }

  global.Mate = { canMate: canMate, winsWith: winsWith, winningMoves: winningMoves, minMate: minMate, bestDefence: bestDefence, isMated: isMated, uci: uci, fromUci: fromUci };
  if (typeof module !== 'undefined') module.exports = global.Mate;
})(typeof window !== 'undefined' ? window : globalThis);
