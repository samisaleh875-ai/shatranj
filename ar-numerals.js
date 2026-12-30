/* قاعدة سامي (١٨ ديسمبر ٢٠٢٦): كل رقم ظاهر للزائر عربي هندي.
   الاستثناءات: تدوين النقلات، أكواد البرمجة، حقول الإدخال، وروابط URL.
   ملحوظة تاريخية: قبل هذا التاريخ كان الملف فاضياً بناءً على قاعدة قديمة (أرقام لاتينية)،
   والقاعدة اتغيرت بطلب سامي مباشرة. مترجعش القديم من غير طلب جديد منه.
   العمل: بيحوّل أي رقم ظاهر في الصفحات العربية، وبيتابع أي رقم بيتولد بعد كده (العدّاد، الساعة، الأرقام الحية). */
(function () {
  'use strict';
  var lang = (document.documentElement.lang || 'ar').toLowerCase();
  if (lang.indexOf('ar') !== 0) return;
  var MAP = { '0': '\u0660', '1': '\u0661', '2': '\u0662', '3': '\u0663', '4': '\u0664', '5': '\u0665', '6': '\u0666', '7': '\u0667', '8': '\u0668', '9': '\u0669' };
  var SKIP = /^(SCRIPT|STYLE|CODE|PRE|TEXTAREA|INPUT|SELECT|OPTION|KBD|SAMP|SVG)$/;
  var busy = false;

  function conv(t) { return t.replace(/[0-9]/g, function (d) { return MAP[d]; }); }

  function skipEl(el) {
    if (!el || !el.tagName) return true;
    if (SKIP.test(el.tagName)) return true;
    var d = el.getAttribute && el.getAttribute('dir');
    if (d && d.toLowerCase() === 'ltr') return true;
    if (el.hasAttribute && el.hasAttribute('data-no-ar-num')) return true;
    if (el.classList && (el.classList.contains('latin-num') || el.classList.contains('pgn') || el.classList.contains('moves') || el.classList.contains('fen') || el.classList.contains('lab-fen'))) return true;
    return false;
  }

  function walk(node) {
    if (node.nodeType === 3) {
      var p = node.parentNode;
      if (skipEl(p)) return;
      if (p.closest && p.closest('[dir="ltr"],[data-no-ar-num],.latin-num,.pgn,.moves,.fen,.lab-fen,code,pre,textarea,input,select')) return;
      if (/[0-9]/.test(node.nodeValue)) node.nodeValue = conv(node.nodeValue);
    } else if (node.nodeType === 1) {
      if (skipEl(node)) return;
      for (var i = 0; i < node.childNodes.length; i++) walk(node.childNodes[i]);
    }
  }

  function run(root) {
    if (busy) return;
    busy = true;
    try { walk(root || document.body); } catch (e) {}
    busy = false;
  }

  function start() {
    run(document.body);
    try {
      var mo = new MutationObserver(function (muts) {
        if (busy) return;
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === 'characterData') run(m.target.parentNode);
          else for (var j = 0; j < m.addedNodes.length; j++) run(m.addedNodes[j]);
        }
      });
      mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  window.addEventListener('load', function () { run(document.body); });
})();
