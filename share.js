/* share.js — زرار مشاركة الموقع.
   بيحط زرار في الهيدر ولينك في الفوتر، وبيملا كارت المشاركة في صفحة VIP لو موجود.
   اللينك اللي بيتشارك دايمًا لينك عام نضيف: من غير توكن الدخول الشخصي، ومن غير أي باراميترز
   (search أو hash بيتشالوا، و/enter/... و/vip-admin بيرجعوا للرئيسية). */
(function () {
  'use strict';

  function curLang() {
    var forced = '';
    try { forced = document.documentElement.getAttribute('data-force-lang') || ''; } catch (e) {}
    if (forced) return String(forced).toLowerCase().slice(0, 2);
    var path = location.pathname || '/';
    if (path === '/shatranj') path = '/';
    else if (path.indexOf('/shatranj/') === 0) path = path.slice('/shatranj'.length) || '/';
    if (path === '/en' || path.indexOf('/en/') === 0) return 'en';
    var doc = '';
    try { doc = (document.documentElement.getAttribute('lang') || '').slice(0, 2); } catch (e2) {}
    if (doc === 'en' || doc === 'ar') return doc;
    var l = '';
    try { if (window.getLang) l = window.getLang(); } catch (e3) {}
    if (!l) { try { l = localStorage.getItem('sc_lang') || ''; } catch (e4) {} }
    if (!l) l = document.documentElement.lang || 'ar';
    return String(l).toLowerCase().slice(0, 2);
  }

  function labels() {
    var l = curLang();
    if (l === 'ar' || l === 'ur') return {
      btn: 'شارك الموقع',
      title: 'شارك موسوعة الشطرنج',
      sub: 'اللينك ده بيفتح لأي حد، من غير تسجيل.',
      text: 'موسوعة الشطرنج: العب شطرنج في المتصفح من غير تحميل، ألغاز يومية، تحليل مباريات، وموسوعة افتتاحيات.',
      copy: 'انسخ اللينك',
      copied: 'اتنسخ',
      native: 'مشاركة',
      wa: 'واتساب',
      tg: 'تليجرام',
      fb: 'فيسبوك',
      x: 'إكس',
      close: 'إغلاق',
      vipTitle: 'شارك موسوعة الشطرنج مع أصحابك',
      vipSub: 'كل حاجة مجانية. اللينك بيفتح على طول من غير تحميل.'
    };
    return {
      btn: 'Share',
      title: 'Share Chess Encyclopedia',
      sub: 'Anyone can open this link. No sign-up.',
      text: 'Chess Encyclopedia: play chess in your browser, nothing to install. Daily puzzles, game review, and an openings encyclopedia.',
      copy: 'Copy link',
      copied: 'Copied',
      native: 'Share',
      wa: 'WhatsApp',
      tg: 'Telegram',
      fb: 'Facebook',
      x: 'X',
      close: 'Close',
      vipTitle: 'Share Chess Encyclopedia with friends',
      vipSub: 'Everything is free. The link opens right away, nothing to install.'
    };
  }

  /* اللينك العام: من غير أي باراميترز ومن غير مسارات شخصية */
  function publicUrl() {
    var p = location.pathname.replace(/\/index\.html$/, '/');
    if (/^\/enter(\/|$)/.test(p)) p = '/';
    if (/^\/vip-admin/.test(p)) p = '/';
    p = p.replace(/\.html$/, '');
    if (p === '') p = '/';
    return location.origin + p;
  }

  var overlay = null;

  function toast(msg) {
    var t = document.getElementById('shToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'shToast';
      t.className = 'sh-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2200);
  }

  function copy(url) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = url;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(url).then(function () { return true; }).catch(function () { return fallback(); });
    }
    return Promise.resolve(fallback());
  }

  function social(net, url, text) {
    var u = encodeURIComponent(url), x = encodeURIComponent(text);
    if (net === 'wa') return 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url);
    if (net === 'tg') return 'https://t.me/share/url?url=' + u + '&text=' + x;
    if (net === 'fb') return 'https://www.facebook.com/sharer/sharer.php?u=' + u;
    if (net === 'x') return 'https://twitter.com/intent/tweet?text=' + x + '&url=' + u;
    return url;
  }

  function netBtn(net, label, url, text) {
    var a = document.createElement('a');
    a.className = 'sh-net ' + (net === 'x' ? 'sh-tw' : 'sh-' + net);
    a.href = social(net, url, text);
    a.target = '_blank';
    a.rel = 'noopener nofollow';
    a.textContent = label;
    return a;
  }

  function netGrid(url, text, T) {
    var grid = document.createElement('div');
    grid.className = 'sh-grid';
    grid.appendChild(netBtn('wa', T.wa, url, text));
    grid.appendChild(netBtn('tg', T.tg, url, text));
    grid.appendChild(netBtn('fb', T.fb, url, text));
    grid.appendChild(netBtn('x', T.x, url, text));
    return grid;
  }

  function urlField(url, label) {
    var field = document.createElement('div');
    field.className = 'sh-field';
    var inp = document.createElement('input');
    inp.type = 'text';
    inp.readOnly = true;
    inp.dir = 'ltr';
    inp.value = url;
    inp.setAttribute('aria-label', label);
    inp.addEventListener('focus', function () { inp.select(); });
    field.appendChild(inp);
    return field;
  }

  function copyBtn(url, cls, T) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn ' + cls;
    b.textContent = T.copy;
    b.addEventListener('click', function () {
      copy(url).then(function (ok) {
        if (!ok) return;
        b.textContent = T.copied;
        toast(T.copied);
        setTimeout(function () { b.textContent = T.copy; }, 1800);
      });
    });
    return b;
  }

  function openSheet() {
    if (overlay) return;
    var T = labels();
    var url = publicUrl(), text = T.text;

    overlay = document.createElement('div');
    overlay.className = 'sh-ov';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', T.title);

    var box = document.createElement('div');
    box.className = 'sh-box';

    var h = document.createElement('h2');
    h.className = 'sh-h';
    h.textContent = T.title;
    box.appendChild(h);

    var sub = document.createElement('p');
    sub.className = 'sh-sub';
    sub.textContent = T.sub;
    box.appendChild(sub);

    box.appendChild(urlField(url, T.title));

    var row = document.createElement('div');
    row.className = 'sh-row';
    if (navigator.share) {
      var nb = document.createElement('button');
      nb.type = 'button';
      nb.className = 'btn btn-primary sh-b';
      nb.textContent = T.native;
      nb.addEventListener('click', function () {
        navigator.share({ title: curLang() === 'ar' ? 'موسوعة الشطرنج' : 'Chess Encyclopedia', text: text, url: url }).then(function () { close(); }).catch(function () {});
      });
      row.appendChild(nb);
    }
    row.appendChild(copyBtn(url, navigator.share ? '' : 'btn-primary', T));
    box.appendChild(row);

    box.appendChild(netGrid(url, text, T));

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'sh-close';
    closeBtn.setAttribute('aria-label', T.close);
    closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', close);
    box.appendChild(closeBtn);

    overlay.appendChild(box);
    overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(overlay);
    document.body.classList.add('sh-lock');
    var f = box.querySelector('button, input, a');
    if (f) f.focus();
  }

  function onKey(e) { if (e.key === 'Escape') close(); }

  function close() {
    if (!overlay) return;
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    document.body.classList.remove('sh-lock');
    document.removeEventListener('keydown', onKey);
  }

  var ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M8 7l4-4 4 4"/><path d="M4 13v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/></svg>';

  function headerBtn(T) {
    var bar = document.querySelector('header.site .bar');
    if (!bar || bar.querySelector('.sh-hdr')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'themebtn sh-hdr';
    b.setAttribute('aria-label', T.btn);
    b.title = T.btn;
    b.innerHTML = ICON;
    b.addEventListener('click', openSheet);
    var spacer = bar.querySelector('.spacer');
    if (spacer && spacer.nextSibling) bar.insertBefore(b, spacer.nextSibling);
    else bar.appendChild(b);
  }

  function footerLink(T) {
    var fl = document.querySelector('footer.site .flinks');
    if (!fl || fl.querySelector('.sh-ftr')) return;
    var a = document.createElement('a');
    a.href = '#';
    a.className = 'sh-ftr';
    a.textContent = T.btn;
    a.addEventListener('click', function (e) { e.preventDefault(); openSheet(); });
    fl.appendChild(a);
  }

  function vipCard(T) {
    var card = document.getElementById('shareCard');
    if (!card || card.dataset.done) return;
    card.dataset.done = '1';
    card.innerHTML = '';
    var url = publicUrl(), text = T.text;
    var h = document.createElement('h2');
    h.className = 'sh-h';
    h.textContent = T.vipTitle;
    card.appendChild(h);
    var p = document.createElement('p');
    p.className = 'sh-sub';
    p.textContent = T.vipSub;
    card.appendChild(p);
    card.appendChild(urlField(url, T.vipTitle));
    var row = document.createElement('div');
    row.className = 'sh-row';
    row.appendChild(copyBtn(url, 'btn-primary', T));
    card.appendChild(row);
    card.appendChild(netGrid(url, text, T));
  }

  function init() {
    var T = labels();
    headerBtn(T);
    footerLink(T);
    vipCard(T);
  }

  /* اللغة بتتغير بعد التحميل: نعيد بناء الزراير باللغة الجديدة */
  function rebuild() {
    close();
    var hb = document.querySelector('.sh-hdr');
    if (hb) hb.parentNode.removeChild(hb);
    var fl = document.querySelector('.sh-ftr');
    if (fl) fl.parentNode.removeChild(fl);
    var card = document.getElementById('shareCard');
    if (card) card.dataset.done = '';
    init();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  try {
    var mo = new MutationObserver(function () { rebuild(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  } catch (e) {}
  window.addEventListener('sc:lang', rebuild);

  window.SCShare = { open: openSheet, url: publicUrl };
})();
