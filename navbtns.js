/* أزرار التنقّل السريع: رجوع، تقدم، أعلى، أسفل. بتتحمّل في كل الصفحات. */
(function () {
  if (document.querySelector('.pgnav')) return;
  var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
  var L = ar ? { back: 'رجوع', fwd: 'تقدم', top: 'أعلى', bottom: 'أسفل', group: 'تنقّل سريع' }
             : { back: 'Back', fwd: 'Forward', top: 'Top', bottom: 'Bottom', group: 'Quick navigation' };
  var A = ar ? {  /* في العربي: رجوع لليمين، تقدم للشمال */
    back: 'M9 5l7 7-7 7',
    fwd: 'M15 5l-7 7 7 7',
    top: 'M12 19V6M6 12l6-6 6 6',
    bottom: 'M12 5v13M6 12l6 6 6-6'
  } : {
    back: 'M15 5l-7 7 7 7',
    fwd: 'M9 5l7 7-7 7',
    top: 'M12 19V6M6 12l6-6 6 6',
    bottom: 'M12 5v13M6 12l6 6 6-6'
  };
  function make(kind, label, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pgnav-b';
    b.setAttribute('aria-label', label);
    b.setAttribute('title', label);
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + A[kind] + '"/></svg>';
    b.addEventListener('click', fn);
    return b;
  }
  var box = document.createElement('div');
  box.className = 'pgnav';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', L.group);
  box.appendChild(make('back', L.back, function () { history.back(); }));
  box.appendChild(make('fwd', L.fwd, function () { history.forward(); }));
  box.appendChild(make('top', L.top, function () { window.scrollTo({ top: 0, behavior: 'smooth' }); }));
  box.appendChild(make('bottom', L.bottom, function () { window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' }); }));
  document.body.appendChild(box);
  document.body.classList.add('pgnav-on');

  /* الشريط ما يغطّيش القراءة: يختفي وإنت نازل، ويختفي كمان بعد وقفة قصيرة، ويرجع بأي لمسة */
  var lastY = window.pageYOffset || 0, idleTimer = null;
  function scheduleHide() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () { box.classList.add('pgnav-hide'); }, 900);
  }
  function reveal() { box.classList.remove('pgnav-hide'); scheduleHide(); }
  function onScroll() {
    var y = window.pageYOffset || 0;
    if (y > lastY + 6 && y > 160) { box.classList.add('pgnav-hide'); clearTimeout(idleTimer); }
    else if (y < lastY - 6 || y <= 160) { reveal(); }
    else { scheduleHide(); }
    lastY = y;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  ['touchstart', 'pointerdown', 'keydown'].forEach(function (ev) {
    window.addEventListener(ev, reveal, { passive: true });
  });
  box.addEventListener('focusin', reveal);
  scheduleHide();
})();
