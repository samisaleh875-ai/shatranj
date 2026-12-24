/* One-row desktop nav: open one group panel at a time. */
(function () {
  var nav = document.querySelector('nav.main');
  if (!nav) return;
  var groups = [].slice.call(nav.querySelectorAll('.navg'));
  if (!groups.length) return;

  function closeAll(except) {
    groups.forEach(function (g) {
      if (g === except) return;
      g.classList.remove('open');
      var b = g.querySelector('.navg-b');
      if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function clampPanel(g) {
    var list = g.querySelector('.navg-list');
    if (!list) return;
    list.style.transform = '';
    var r = list.getBoundingClientRect();
    var vw = document.documentElement.clientWidth;
    var pad = 8, dx = 0;
    if (r.left < pad) dx = pad - r.left;
    else if (r.right > vw - pad) dx = (vw - pad) - r.right;
    if (dx) list.style.transform = 'translateX(' + Math.round(dx) + 'px)';
  }
  function open(g) {
    closeAll(g);
    g.classList.add('open');
    var b = g.querySelector('.navg-b');
    if (b) b.setAttribute('aria-expanded', 'true');
    clampPanel(g);
  }
  function toggle(g) {
    if (g.classList.contains('open')) {
      g.classList.remove('open');
      var b = g.querySelector('.navg-b');
      if (b) b.setAttribute('aria-expanded', 'false');
    } else {
      open(g);
    }
  }

  groups.forEach(function (g) {
    var b = g.querySelector('.navg-b');
    if (!b) return;
    b.addEventListener('click', function (e) {
      e.preventDefault();
      toggle(g);
    });
    g.addEventListener('mouseenter', function () {
      if (window.matchMedia('(pointer:fine)').matches) open(g);
    });
    g.addEventListener('mouseleave', function () {
      if (!window.matchMedia('(pointer:fine)').matches) return;
      g.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
    });
    g.addEventListener('focusout', function (e) {
      if (!g.contains(e.relatedTarget)) {
        g.classList.remove('open');
        b.setAttribute('aria-expanded', 'false');
      }
    });
  });

  window.addEventListener('resize', function () {
    var o = nav.querySelector('.navg.open');
    if (o) clampPanel(o);
  });
  document.addEventListener('click', function (e) {
    if (!nav.contains(e.target)) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAll(null);
  });
})();
