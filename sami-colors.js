/* © سامي صالح — موسوعة الشطرنج · طبقة توافق رقيقة
   المصدر الوحيد للألوان هو colors-bridge.js (بيتحمّل في <head> وبيعمل السمات كاملة، والافتراضي الرقمي digital).
   الملف ده مابيكتبش أي لون؛ بيسيب بس إخفاء الأدوات القديمة اللي كانت بتظهر زيادة. */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.id = 'sami-legacy-hide';
  st.textContent =
    'body>.si-bar,body>.saminav,body>.sami-nav,body>.samiui-nav,.si-bar,.saminav,.samiui-nav{display:none!important}' +
    'sami-a11y{display:none!important}' +
    '.sc-colorbtn.sc-float{display:none!important}';
  (document.head || document.documentElement).appendChild(st);

  /* توافق للنداءات القديمة: أي حد بينادي SamiColors.apply(id) يروح للمصدر */
  function apply(id) {
    if (window.SamiPalette && window.SamiPalette.apply) return window.SamiPalette.apply(id);
    var k = id || null;
    if (k) document.documentElement.setAttribute('data-jqt', k);
    else document.documentElement.removeAttribute('data-jqt');
    if (document.body) { if (k) document.body.setAttribute('data-jqt', k); else document.body.removeAttribute('data-jqt'); }
    return k;
  }
  window.SamiColorsApply = apply;
})();
