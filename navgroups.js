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
      g.removeAttribute('data-nav-lock');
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
  function open(g, focusFirst) {
    closeAll(g);
    g.classList.add('open');
    var b = g.querySelector('.navg-b');
    if (b) b.setAttribute('aria-expanded', 'true');
    clampPanel(g);
    if (focusFirst) {
      var first = g.querySelector('.navg-list a');
      if (first) first.focus();
    }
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
      e.stopPropagation();
      /* Hover may already have opened the panel. A click must keep it open
         so the first tap/click never looks like a no-op. */
      if (g.classList.contains('open') && g.getAttribute('data-nav-lock') === '1') {
        g.classList.remove('open');
        g.removeAttribute('data-nav-lock');
        b.setAttribute('aria-expanded', 'false');
      } else {
        open(g);
        g.setAttribute('data-nav-lock', '1');
      }
    });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); open(g, true);
      } else if (e.key === 'Escape') {
        closeAll(null); b.focus();
      }
    });
    g.addEventListener('keydown', function (e) {
      var links = [].slice.call(g.querySelectorAll('.navg-list a'));
      if (!links.length) return;
      var at = links.indexOf(document.activeElement);
      if (e.key === 'Escape') {
        e.preventDefault(); closeAll(null); b.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (at < 0) return;
        e.preventDefault(); links[(at + (e.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length].focus();
      } else if (e.key === 'Home' && at >= 0) {
        e.preventDefault(); links[0].focus();
      } else if (e.key === 'End' && at >= 0) {
        e.preventDefault(); links[links.length - 1].focus();
      }
    });
    g.addEventListener('mouseenter', function () {
      if (window.matchMedia && window.matchMedia('(pointer:fine)').matches) open(g);
    });
    g.addEventListener('mouseleave', function () {
      if (!(window.matchMedia && window.matchMedia('(pointer:fine)').matches)) return;
      if (g.getAttribute('data-nav-lock') === '1') return;
      g.classList.remove('open');
      b.setAttribute('aria-expanded', 'false');
    });
    g.addEventListener('focusout', function (e) {
      if (!g.contains(e.relatedTarget)) {
        g.classList.remove('open');
        g.removeAttribute('data-nav-lock');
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
