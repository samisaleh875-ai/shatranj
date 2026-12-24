/* زرار الألوان — أربع لوحات ألوان في الهيدر، والاختيار بيتحفظ على الجهاز.
   الأيقونة: بالِت فيه أربع نقط بالألوان الأربعة نفسها (مش لوجو الموقع).
   الاختيار بيتكتب في نفس المخزن اللي بيقراه sami-a11y.js (sami.a11y.v2) عشان
   لوحة إمكانية الوصول والزرار يفضلوا متطابقين، والسكربت اللي في <head> بيطبّقه
   قبل أول رسم فالصفحة ما بتومضش. */
(function () {
  'use strict';
  var KEY = 'sami.a11y.v2';
  var P = [
    ['gold', '#b3893f'],
    ['emerald', '#0d6b52'],
    ['bronze', '#a8763f'],
    ['sky', '#1b6d8c']
  ];
  /* اللغات: الصفحات الإنجليزية والإسبانية بتاخد نفس الزرار بأسماء لغتها */
  var L = {
    ar: { t: 'ألوان الموقع', def: 'الأصلي', n: { gold: 'ذهبي', emerald: 'زمردي', bronze: 'برونزي', sky: 'سماوي' } },
    en: { t: 'Site colours', def: 'Default', n: { gold: 'Gold', emerald: 'Emerald', bronze: 'Bronze', sky: 'Sky' } },
    es: { t: 'Colores del sitio', def: 'Original', n: { gold: 'Dorado', emerald: 'Esmeralda', bronze: 'Bronce', sky: 'Cielo' } }
  };
  function uiLang() {
    var l = (document.documentElement.getAttribute('lang') || 'ar').slice(0, 2).toLowerCase();
    return L[l] ? l : 'ar';
  }
  var root = document.documentElement;

  function read() {
    try {
      var o = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      return o && typeof o === 'object' ? o : {};
    } catch (e) { return {}; }
  }
  function current() {
    var v = root.getAttribute('data-jqt');
    return v && P.some(function (p) { return p[0] === v; }) ? v : '';
  }
  /* الاختيار بيتكتب في المخزن، وبعدها بنبلّغ لوحة إمكانية الوصول بنفس الطريقة
     اللي بتفهمها (حدث storage) عشان هي اللي بتحط data-jqt وتشيله. من غير كده
     مراقبها بيمسح أي قيمة أنا بكتبها بإيدي. */
  function apply(key, save) {
    if (save) {
      var o = read();
      o.palette = key || null;
      var json = '';
      try { json = JSON.stringify(o); localStorage.setItem(KEY, json); } catch (e) {}
      try { window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue: json })); } catch (e) {}
    }
    var set = function () {
      if (key) root.setAttribute('data-jqt', key);
      else root.removeAttribute('data-jqt');
      paintState();
    };
    set();
    setTimeout(set, 0);
    setTimeout(set, 120);
  }

  var btn, menu, wrap;
  function build() {
    var bar = document.querySelector('header.site .bar') || document.querySelector('header.site .wrap');
    if (!bar || document.getElementById('palette-btn')) return false;

    var st = document.createElement('style');
    st.textContent = [
      '.pbtn{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:12px;',
      'border:1px solid var(--line,#2a4550);background:transparent;color:inherit;cursor:pointer;padding:0;flex:0 0 auto}',
      '.pbtn:hover{background:rgba(128,128,128,.14)}',
      '.pbtn[aria-expanded="true"]{border-color:var(--gold,#e0b552)}',
      '.pmenu{position:fixed;z-index:9999;min-width:190px;background:var(--panel,#0e2129);color:var(--ink,#eef6f8);',
      'border:1px solid var(--line,#2a4550);border-radius:14px;padding:8px;box-shadow:0 14px 34px rgba(0,0,0,.45)}',
      '.pmenu[hidden]{display:none}',
      '.pmenu button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px 10px;border:0;',
      'border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:16px;cursor:pointer;text-align:start}',
      '.pmenu button:hover{background:rgba(128,128,128,.16)}',
      '.pmenu button[aria-pressed="true"]{outline:2px solid var(--gold,#e0b552);outline-offset:-2px}',
      '.pmenu .sw{width:22px;height:22px;border-radius:50%;flex:0 0 auto;border:1px solid rgba(255,255,255,.35)}',
      '.pmenu .sw.def{background:linear-gradient(135deg,#0a171d 50%,#1b8a6b 50%)}',
      '.pmenu .t{flex:1}'
    ].join('');
    (document.head || root).appendChild(st);

    wrap = document.createElement('span');
    wrap.className = 'pwrap';
    wrap.style.cssText = 'position:relative;display:inline-flex';

    btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'palette-btn';
    btn.className = 'pbtn';
    btn.setAttribute('aria-label', L[uiLang()].t);
    btn.setAttribute('aria-haspopup', 'true');
    btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">'
      + '<path d="M12 3.2c-4.9 0-8.8 3.1-8.8 7.1 0 3.4 2.8 5.6 6.2 5.6h1.1c.9 0 1.5.7 1.5 1.4 0 .9-.7 1.3-.7 2.2 0 1 .8 1.7 1.9 1.7 4.5 0 7.6-3.6 7.6-8.2 0-5.5-4-9.8-8.8-9.8Z" '
      + 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>'
      + '<circle cx="8.1" cy="9.4" r="1.5" fill="#b3893f"/><circle cx="12" cy="7.6" r="1.5" fill="#0d6b52"/>'
      + '<circle cx="15.9" cy="9.4" r="1.5" fill="#a8763f"/><circle cx="7.9" cy="13.4" r="1.5" fill="#1b6d8c"/>'
      + '</svg>';

    menu = document.createElement('div');
    menu.className = 'pmenu';
    menu.id = 'palette-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', L[uiLang()].t);
    menu.hidden = true;
    var T = L[uiLang()];
    var html = P.map(function (p) {
      return '<button type="button" role="menuitemradio" data-k="' + p[0] + '" aria-pressed="false">'
        + '<span class="sw" style="background:' + p[1] + '"></span><span class="t">' + T.n[p[0]] + '</span></button>';
    }).join('');
    html += '<button type="button" role="menuitemradio" data-k="" aria-pressed="false">'
      + '<span class="sw def"></span><span class="t">' + T.def + '</span></button>';
    menu.innerHTML = html;

    wrap.appendChild(btn); wrap.appendChild(menu);
    var slot = document.getElementById('accessibility-slot');
    if (slot && slot.parentNode === bar) bar.insertBefore(wrap, slot);
    else {
      var lang = document.getElementById('lang');
      if (lang && lang.parentNode === bar) bar.insertBefore(wrap, lang);
      else bar.appendChild(wrap);
    }

    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      toggle(menu.hidden);
    });
    menu.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-k]') : null;
      if (!b) return;
      apply(b.getAttribute('data-k'), true);
      toggle(false);
      btn.focus();
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !wrap.contains(e.target)) toggle(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { toggle(false); btn.focus(); }
    });
    window.addEventListener('storage', function (e) {
      if (e.key === KEY || e.key === null) paintState();
    });
    new MutationObserver(paintState).observe(root, { attributes: true, attributeFilter: ['data-jqt'] });
    paintState();
    return true;
  }

  function place() {
    if (!wrap) return;
    /* الإحداثيات نسبة للشاشة (fixed) — القايمة جوّه span فيه position:relative،
       فأي إحداثيات صفحة كانت هتتحسب مرتين وتطلع بعيد عن الزرار. */
    var r = btn.getBoundingClientRect();
    var w = Math.min(210, Math.max(180, document.documentElement.clientWidth - 24));
    var left = r.right - w;
    if (left < 8) left = 8;
    if (left + w > document.documentElement.clientWidth - 8) left = document.documentElement.clientWidth - w - 8;
    menu.style.minWidth = w + 'px';
    menu.style.left = left + 'px';
    menu.style.top = (r.bottom + 8) + 'px';
  }
  function toggle(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) place();
  }
  function paintState() {
    if (!menu) return;
    var cur = current();
    var bs = menu.querySelectorAll('[data-k]');
    for (var i = 0; i < bs.length; i++) {
      bs[i].setAttribute('aria-pressed', String(bs[i].getAttribute('data-k') === cur));
    }
  }

  function boot() {
    if (!build()) {
      var n = 0, t = setInterval(function () {
        if (build() || ++n > 40) clearInterval(t);
      }, 100);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('resize', function () { if (menu && !menu.hidden) place(); });
})();
