/* تعطيل تسجيل service worker — عطل حي ٢٥ ديسمبر: التسجيل كان بيعمل حلقة reload مع sw.js اللي بيلغي نفسه */
try { if (navigator.serviceWorker) { navigator.serviceWorker.register = function () { return Promise.reject(new Error("sw disabled")); }; } } catch (e) {}
/* shared site behaviour: languages, nav, puzzle wiring */
(function () {
  'use strict';

  var LANGS = [
    { code: 'ar', name: 'العربية', en: 'Arabic', es: 'Árabe', dir: 'rtl' },
    { code: 'en', name: 'English', en: 'English', es: 'Inglés', dir: 'ltr' }
  ];
  /* اسم اللغة بلغة الصفحة: صفحة إنجليزية بتقول Arabic مش العربية */
  function langName(l) {
    var d = lang || (document.documentElement.getAttribute('lang') || 'ar').slice(0, 2);
    if (d === 'en') return l.en || l.name;
    if (d === 'es') return l.es || l.name;
    return l.name;
  }
  /* اللغات اللي ليها صفحات فعلية بس. أي لغة جديدة تتضاف هنا لما صفحاتها تبقى جاهزة. */
  var NO_EN = false;
  try { NO_EN = document.documentElement.getAttribute('data-no-en') === '1'; } catch (e) {}
  var SHOWN = LANGS.filter(function (l) { return !(NO_EN && l.code === 'en'); });
  var DICT = {};
  var lang = 'ar';
  var langRequest = 0;
  var routeLanguageRequest = 0;
  var declaredContentLang = (document.documentElement.getAttribute('lang') || '').slice(0, 2);

  function dirOf(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i].dir;
    return 'ltr';
  }

  function siteRoot() {
    var p = location.pathname || '/';
    if (p === '/shatranj' || p.indexOf('/shatranj/') === 0) return '/shatranj';
    return '';
  }
  function pathAfterRoot(path) {
    var root = siteRoot();
    var rest = path || '/';
    if (root) {
      if (rest === root) rest = '/';
      else if (rest.indexOf(root + '/') === 0) rest = rest.slice(root.length) || '/';
    }
    return rest || '/';
  }
  function localeOfPath(path) {
    var rest = pathAfterRoot(path || location.pathname || '/');
    var match = rest.match(/^\/(en|es)(?=\/|$)/);
    return match ? match[1] : 'ar';
  }
  function slugOfPath(path) {
    var rest = pathAfterRoot(path || location.pathname || '/');
    return rest.replace(/^\/(?:en|es)(?=\/|$)/, '') || '/';
  }
  function localizedPath(code, slug) {
    var root = siteRoot();
    var clean = slug || '/';
    if (clean === '/shatranj' || clean.indexOf('/shatranj/') === 0) clean = clean.slice('/shatranj'.length) || '/';
    if (clean.charAt(0) !== '/') clean = '/' + clean;
    if (!code || code === 'ar') return root + (clean === '/' ? '/' : clean);
    return root + '/' + code + (clean === '/' ? '/' : clean);
  }

  function pageLocale() {
    if (LANGS.some(function (item) { return item.code === declaredContentLang; })) return declaredContentLang;
    return localeOfPath(location.pathname || '/');
  }

  function languageNotice(contentLocale) {
    var main = document.querySelector('main');
    if (!main) return;
    var note = document.getElementById('langSourceNote');
    if (lang === contentLocale) {
      if (note) note.remove();
      return;
    }
    if (!note) {
      note = document.createElement('p');
      note.id = 'langSourceNote';
      note.className = 'lang-source-note';
      note.setAttribute('role', 'status');
      note.style.cssText = 'margin:0 0 16px;padding:10px 14px;border:1px solid rgba(190,160,90,.45);border-radius:10px;background:rgba(190,160,90,.08);color:inherit;font-size:.92rem;line-height:1.6';
      main.insertBefore(note, main.firstChild);
    }
    var names = { ar: { en: 'Arabic', es: 'árabe' }, en: { en: 'English', es: 'inglés' }, es: { en: 'Spanish', es: 'español' } };
    var contentName = names[contentLocale] || names.ar;
    note.lang = lang;
    note.dir = dirOf(lang);
    note.textContent = lang === 'es'
      ? 'La interfaz está en español; el contenido principal de esta página sigue en ' + contentName.es + '.'
      : lang === 'ar'
        ? 'واجهة الموقع بالعربية، لكن المحتوى الرئيسي لهذه الصفحة ما زال باللغة ' + (contentLocale === 'en' ? 'الإنجليزية' : 'الإسبانية') + '.'
        : 'The interface is in English; the main content of this page remains in ' + contentName.en + '.';
    note.hidden = false;
  }

  window.T = function (k) {
    var v = DICT[k];
    if (v !== undefined) return v;
    return k;
  };
  window.getLang = function () { return lang; };

  function applyDict() {
    var contentLang = pageLocale();
    /* lang describes the actual page content; dir follows the selected interface. */
    document.documentElement.lang = contentLang;
    document.documentElement.dir = dirOf(lang);
    document.body.setAttribute('data-lang', lang);
    var yr = document.getElementById('year');
    if (yr) yr.textContent = String(new Date().getFullYear()); /* سنة لاتينية دايماً — أوضح للقارئ */

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var k = el.dataset.i18n;
      var v = DICT[k];
      if (v !== undefined) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = DICT[el.dataset.i18nAria];
      if (v !== undefined) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var v = DICT[el.dataset.i18nPh];
      if (v !== undefined) el.setAttribute('placeholder', v);
    });
    /* لو الصفحة نفسها اتترجمت للغة الزائر، صندوق «English summary» ملوش لازمة.
       الصفحات اللي لسه عربي (أو لغة من غير ترجمة) بتفضل شايفاه. */
    var _full = false, _hits = 0;
    var _els = document.querySelectorAll('main [data-i18n]');
    for (var _i = 0; _i < _els.length; _i++) {
      var _k = _els[_i].getAttribute('data-i18n');
      if (DICT[_k] !== undefined) {
        _hits++;
        if (lang !== 'ar' && /_\d{2}$/.test(_k)) _full = true;
      }
    }
    /* الصفحة مترجمة للغة الزائر لو أغلب نصوصها موجودة في القاموس */
    var _translated = _hits >= 3;
    document.body.classList.toggle('lang-full', _full);

    var t = document.querySelector('title');
    var m = document.querySelector('meta[name="description"]');
    /* Do not localize SEO metadata when only the interface changed and the page body did not. */
    if (lang === contentLang) {
      if (t && DICT[t.dataset.titleKey]) t.textContent = DICT[t.dataset.titleKey];
      if (m && DICT[m.dataset.descKey]) m.setAttribute('content', DICT[m.dataset.descKey]);
    }

    /* الميتا الاجتماعية بتتغير مع اللغة كمان */
    var tk = t && t.dataset.titleKey, dk = m && m.dataset.descKey;
    var ogt = lang === contentLang ? DICT[tk] : null;
    var ogd = lang === contentLang ? DICT[dk] : null;
    ['og:title', 'twitter:title'].forEach(function (prop) {
      var el = document.querySelector('meta[property="' + prop + '"], meta[name="' + prop + '"]');
      if (el && ogt) el.setAttribute('content', ogt);
    });
    ['og:description', 'twitter:description'].forEach(function (prop) {
      var el = document.querySelector('meta[property="' + prop + '"], meta[name="' + prop + '"]');
      if (el && ogd) el.setAttribute('content', ogd);
    });
    var LOC = { ar: 'ar_EG', en: 'en_US', fr: 'fr_FR', es: 'es_ES', de: 'de_DE', tr: 'tr_TR', ur: 'ur_PK', id: 'id_ID', ru: 'ru_RU', zh: 'zh_CN' };
    var ogl = document.querySelector('meta[property="og:locale"]');
    if (ogl) ogl.setAttribute('content', LOC[contentLang] || 'ar_EG');

    /* اتجاه المحتوى بيتحدد من لغة المحتوى نفسه مش من لغة القوائم:
       صفحة نصها عربي مكتوب تفضل RTL حتى لو الواجهة إنجليزي،
       والصفحة اللي اترجمت بالكامل تاخد اتجاه اللغة. الصفحات اللي
       محددة dir في الهيكل (أبواب الموسوعة) مبنلمسهاش. */
    var staleLangNote = document.getElementById('langSourceNote');
    if (staleLangNote) staleLangNote.remove();
    var mainEl = document.querySelector('main');
    if (mainEl && (!mainEl.hasAttribute('dir') || mainEl.getAttribute('data-dir-auto'))) {
      var _mt = mainEl.textContent || '';
      var _ar = (_mt.match(/[\u0600-\u06FF]/g) || []).length;
      var _en = (_mt.match(/[A-Za-z]/g) || []).length;
      /* لو الصفحة نفسها اتترجمت للغة الزائر، اتجاهها اتجاه اللغة — مش عدد الحروف.
         الصفحات اللي لسه نصها عربي (زي النهايات) بتفضل RTL. */
      mainEl.setAttribute('dir', (_ar > 40 && _ar > _en * 1.15) ? 'rtl' : dirOf(lang));
      mainEl.setAttribute('data-dir-auto', '1');
    }

    var sel = document.getElementById('lang');
    if (sel && sel.value !== lang) sel.value = lang;

    if (window.__themeLabel) window.__themeLabel();
    if (window.__navLabel) window.__navLabel();
    if (window.__liveLabel) window.__liveLabel();
    if (window.__searchRelang) window.__searchRelang();
    if (window.renderRelease) window.renderRelease();
    if (window.__langQuick) window.__langQuick();
    if (window.__dhRelang) window.__dhRelang();
    if (window.__pageLang) window.__pageLang();
    if (window.__gvRelang) window.__gvRelang();
    if (window.__pp) window.__pp.reLang();
    if (window.__langReady) window.__langReady();
    if (window.__play) window.__play.reLang();
  }

  function loadLang(code) {
    var request = ++langRequest;
    if (DICT.__code === code) { applyDict(); return Promise.resolve(); }
    /* الترجمة بتبدأ تتحمّل من الهيدر قبل الرسم، فبنستنى نفس الطلب بدل ما نعمله تاني */
    var pre = window.__LANG_PRELOAD_P || Promise.resolve(null);
    return pre.then(function (loaded) {
      if (request !== langRequest) return;
      if (loaded && loaded.code === code && loaded.dict) {
        DICT = loaded.dict; DICT.__code = code; applyDict();
        return;
      }
      return fetch('/lang/' + code + '.json', { cache: 'no-cache' })
        .then(function (r) { if (!r.ok) throw new Error('lang'); return r.json(); })
        .then(function (j) { if (request !== langRequest) return; DICT = j; DICT.__code = code; applyDict(); })
        .catch(function () { if (code !== 'ar' && request === langRequest) { return loadLang('ar'); } });
    });
  }

  window.setLang = function (code) {
    if (!LANGS.some(function (l) { return l.code === code; })) return Promise.resolve();
    if (code === 'en' && NO_EN) return Promise.resolve();
    var routeRequest = ++routeLanguageRequest;
    function isCurrentRequest() { return routeRequest === routeLanguageRequest; }

    /* Every language has a canonical route prefix when a translated page exists.
       If a counterpart is missing, stay on the Arabic source route and apply the
       available dictionary rather than sending visitors to a broken URL. */
    var path = location.pathname || '/';
    var currentPrefix = localeOfPath(path);
    var slug = slugOfPath(path);
    var basePath = localizedPath('ar', slug);
    var targetPath = localizedPath(code, slug);

    function saveLanguage() {
      if (!isCurrentRequest()) return;
      try { localStorage.setItem('sc_lang', code); } catch (e) {}
    }
    function goTo(target, keepLangQuery) {
      if (!isCurrentRequest()) return;
      var u = new URL(location.href);
      u.pathname = target;
      if (keepLangQuery) u.searchParams.set('lang', code);
      else u.searchParams.delete('lang');
      saveLanguage();
      location.href = u.toString();
    }
    function keepCurrentPage() {
      if (!isCurrentRequest()) return Promise.resolve();
      lang = code;
      saveLanguage();
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', code);
        history.replaceState(null, '', u.toString());
      } catch (e) {}
      return loadLang(code);
    }
    function applyInPlace() {
      /* If we are on /en or /es and the target locale route is missing,
         prefer a real root-language page before falling back in place. */
      if (currentPrefix !== 'ar') {
        return fetch(basePath, { method: 'HEAD', cache: 'no-store' })
          .then(function (r) {
            if (!isCurrentRequest()) return;
            if (r && r.ok && r.status !== 404) {
              goTo(basePath, true);
              return;
            }
            return keepCurrentPage();
          })
          .catch(function () { if (isCurrentRequest()) return keepCurrentPage(); });
      }
      return keepCurrentPage();
    }

    if (code === currentPrefix) {
      lang = code;
      saveLanguage();
      try {
        var sameUrl = new URL(location.href);
        sameUrl.searchParams.delete('lang');
        history.replaceState(null, '', sameUrl.toString());
      } catch (e) {}
      return loadLang(code);
    }
    if (code === 'ar') {
      return fetch(basePath, { method: 'HEAD', cache: 'no-store' })
        .then(function (r) {
          if (!isCurrentRequest()) return;
          if (r && r.ok && r.status !== 404) { goTo(basePath, false); return; }
          return keepCurrentPage();
        })
        .catch(function () { if (isCurrentRequest()) return keepCurrentPage(); });
    }

    return fetch(targetPath, { method: 'HEAD', cache: 'no-store' })
      .then(function (r) {
        if (!isCurrentRequest()) return;
        if (r && r.ok && r.status !== 404) {
          goTo(targetPath, false);
          return;
        }
        return applyInPlace();
      })
      .catch(function () { if (isCurrentRequest()) return applyInPlace(); });
  };

  /* رابط البحث في القائمة، في أول الشريط */
  function setupSearchLink() {
    var nav = document.querySelector('header.site nav.main');
    if (!nav || nav.querySelector('a[data-page="search"]')) return;
    var a = document.createElement('a');
    a.href = localizedPath(lang === 'ar' ? 'ar' : lang, '/search') + (lang === 'ar' ? '' : '?lang=' + encodeURIComponent(lang));
    a.setAttribute('data-page', 'search');
    a.className = 'navsearch';
    a.setAttribute('data-i18n', 'nav_search');
    var lc = lang || 'ar';
    a.textContent = lc === 'en' ? 'Search' : (lc === 'es' ? 'Buscar' : 'بحث');
    var homes = nav.querySelectorAll('.navhome');
    var anchor = homes.length ? homes[homes.length - 1] : nav.querySelector('a[data-page="index"]');
    if (anchor && anchor.nextSibling) nav.insertBefore(a, anchor.nextSibling);
    else if (anchor && anchor.parentNode === nav) nav.appendChild(a);
    else nav.insertBefore(a, nav.firstChild);
  }

  /* رابط صفحة البث في القايمة العلوية: ظاهر دايمًا، وبينوّر لما يكون فيه بث شغال */
  var LIVE_LINK = null, LIVE_CHIP = null;
  function liveLabel() {
    var a = LIVE_LINK;
    if (!a) return;
    var code = lang || 'ar';
    var en = code !== 'ar' && code !== 'ur';
    var st = a.getAttribute('data-live');
    var on = (st === null) || (st === '1');   /* افتراضيًا مباشر، وبس الـAPI يقدر يقول مش شغال */
    var t = a.querySelector('.live-txt');
    if (t) t.textContent = on ? (en ? 'Championship Live' : 'البطولة مباشر') : (en ? 'Last game' : 'آخر جولة');
    a.href = localizedPath(en ? 'en' : 'ar', '/encyclopedia/live');
    a.title = on ? (en ? 'The championship is streaming now' : 'البطولة بتتبث دلوقتي') : (en ? 'Last game' : 'آخر جولة');
    document.body.classList.toggle('live-now', on);
    if (LIVE_CHIP) {
      LIVE_CHIP.href = a.href;
      LIVE_CHIP.classList.toggle('on', on);
      var ct = LIVE_CHIP.querySelector('.live-txt');
      if (ct) ct.textContent = en ? 'Live' : 'مباشر';
      LIVE_CHIP.setAttribute('aria-label', on ? (en ? 'Championship live now' : 'البطولة مباشر دلوقتي') : (en ? 'Live' : 'مباشر'));
    }
  }

  function setupLiveLink() {
    /* مؤقتًا: مفيش جولة مجدولة، فمفيش لينك بطولة في القايمة ولا شريحة «مباشر». */
    return;
    var nav = document.querySelector('header.site nav.main');
    if (!nav) return;
    var a = nav.querySelector('a[data-page="live"]');
    if (!a) {
      a = document.createElement('a');
      a.setAttribute('data-page', 'live');
      a.className = 'live-link';
      a.innerHTML = '<span class="live-dot" aria-hidden="true"></span><span class="live-txt"></span>';
      /* أول حاجة في القايمة: زرار البطولة */
      nav.insertBefore(a, nav.firstChild);
    }
    LIVE_LINK = a;
    /* شريحة «مباشر» جنب زرار القايمة على الموبايل */
    var bar = document.querySelector('header.site .bar');
    if (bar && !bar.querySelector('.live-chip')) {
      var chip = document.createElement('a');
      chip.className = 'live-chip';
      chip.href = a.href;
      chip.innerHTML = '<span class="live-dot" aria-hidden="true"></span><span class="live-txt">مباشر</span>';
      var tg = bar.querySelector('.navtoggle');
      if (tg) bar.insertBefore(chip, tg); else bar.appendChild(chip);
      LIVE_CHIP = chip;
    }
    liveLabel();
    /* «مباشر» من نفس مصدر اللوحة (/api/live-board) عشان الاسم يبقى واحد في كل الصفحات */
    try {
      /* لو مفيش بث، مش بنسأل تاني لمدة ١٠ دقايق — النداء ده كان بيترمي على كل صفحة */
      var quiet = 0;
      try { quiet = parseInt(sessionStorage.getItem('live_off_until') || '0', 10) || 0; } catch (e2) {}
      if (Date.now() >= quiet) {
        fetch('/api/live-board', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          var on = !!(d && d.ok && d.live && (d.moves || []).length);
          if (on) { a.setAttribute('data-live', '1'); a.classList.add('on'); }
          else {
            a.removeAttribute('data-live'); a.classList.remove('on');
            try { sessionStorage.setItem('live_off_until', String(Date.now() + 600000)); } catch (e3) {}
          }
          liveLabel();
        }).catch(function () {});
      }
    } catch (e) {}
  }
  window.__liveLabel = liveLabel;

  /* الوضع الفاتح/الغامق: الاختيار اليدوي بقى في مكوّن «أ» (sami-a11y v2.1) وهو اللي بيستعيده عند التحميل.
     الموقع بس بيحدد الوضع الافتراضي حسب ساعة الجهاز لو الزائر ما اختارش حاجة. مفيش زرار مظهر تاني. */
  function setupTheme() {
    var root = document.documentElement;
    var key = 'sh_theme';
    function readMode() {
      try {
        if (window.SamiPalette && typeof window.SamiPalette.current === 'function') {
          var pal = window.SamiPalette.current();
          var list = window.SAMI_PALETTES || {};
          if (pal && list[pal] && (list[pal].mode === 'light' || list[pal].mode === 'dark')) return list[pal].mode;
        }
        var attr = root.getAttribute('data-theme');
        if (attr === 'light' || attr === 'dark') return attr;
        var prefs = JSON.parse(localStorage.getItem('sami.a11y.v2') || '{}');
        if (prefs && (prefs.appearance === 'light' || prefs.appearance === 'dark')) return prefs.appearance;
        var saved = localStorage.getItem(key);
        if (saved) {
          try { saved = JSON.parse(saved); } catch (ignore) {}
          if (saved === 'light' || saved === 'dark') return saved;
        }
      } catch (e) {}
      return 'dark';
    }
    function paint(mode, persist) {
      mode = mode === 'dark' ? 'dark' : 'light';
      if (persist && window.SamiPalette && typeof window.SamiPalette.toggleMode === 'function') {
        var current = readMode();
        if (current !== mode) window.SamiPalette.toggleMode();
        mode = readMode();
      } else {
        root.setAttribute('data-theme', mode);
        root.setAttribute('data-color-mode', mode);
      }
      if (persist) document.dispatchEvent(new CustomEvent('sami:appearance-change', { detail: { appearance: mode } }));
      var btn = document.getElementById('shThemeToggle');
      if (btn) {
        var dark = mode === 'dark';
        var enTheme = (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
        btn.setAttribute('aria-label', dark ? (enTheme ? 'Switch to light mode' : 'التبديل إلى الوضع النهاري') : (enTheme ? 'Switch to dark mode' : 'التبديل إلى الوضع الليلي'));
        btn.setAttribute('title', dark ? (enTheme ? 'Dark mode — click for light' : 'الوضع الليلي — اضغط للنهاري') : (enTheme ? 'Light mode — click for dark' : 'الوضع النهاري — اضغط لليلي'));
        btn.setAttribute('aria-pressed', String(dark));
        btn.innerHTML = dark
          ? '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.8"/><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'
          : '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.8 8.8 0 1 0 20.5 14.2Z"/></svg>';
      }
    }
    var wrap = document.querySelector('header.site .langwrap');
    if (wrap && !document.getElementById('shThemeToggle')) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'shThemeToggle';
      btn.className = 'themebtn sh-theme-toggle';
      btn.addEventListener('click', function () {
        if (window.SamiPalette && typeof window.SamiPalette.toggleMode === 'function') {
          window.SamiPalette.toggleMode();
          paint(readMode(), false);
          return;
        }
        var current = root.getAttribute('data-theme') || readMode();
        paint(current === 'dark' ? 'light' : 'dark', true);
      });
      var colorWrap = wrap.querySelector('.sc-wrap');
      if (colorWrap) wrap.insertBefore(btn, colorWrap);
      else wrap.appendChild(btn);
    }
    paint(readMode(), false);
    document.addEventListener('sami:appearance', function (event) {
      var mode = event && event.detail && event.detail.appearance;
      if (mode === 'light' || mode === 'dark') paintButton(mode);
    });
    function paintButton(mode) {
      var btn = document.getElementById('shThemeToggle');
      if (!btn) return;
      var dark = mode === 'dark';
      var enTheme = (document.documentElement.lang || 'ar').slice(0, 2) === 'en';
      btn.setAttribute('aria-label', dark ? (enTheme ? 'Switch to light mode' : 'التبديل إلى الوضع النهاري') : (enTheme ? 'Switch to dark mode' : 'التبديل إلى الوضع الليلي'));
      btn.setAttribute('title', dark ? (enTheme ? 'Dark mode — click for light' : 'الوضع الليلي — اضغط للنهاري') : (enTheme ? 'Light mode — click for dark' : 'الوضع النهاري — اضغط لليلي'));
      btn.setAttribute('aria-pressed', String(dark));
      btn.innerHTML = '<svg class="sh-theme-icon" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path class="sh-theme-moon" d="M14.1 4.3a11.5 11.5 0 1 0 13.6 13.6A10.1 10.1 0 0 1 14.1 4.3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle class="sh-theme-sun" cx="21.8" cy="10.2" r="4.1" stroke="currentColor" stroke-width="1.7"/><path class="sh-theme-rays" d="M21.8 2v2M21.8 16.4v2M13.6 10.2h2M28 10.2h2M16 4.4l1.4 1.4M26.2 14.6l1.4 1.4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
    }
    window.__themeLabel = function () {};
  }

  /* رابط الافتتاحيات في القائمة، بعد «أبطال» */
  function setupOpeningsLink() {
    var nav = document.querySelector('header.site nav.main');
    if (!nav || nav.querySelector('a[data-page="openings"]')) return;
    var a = document.createElement('a');
    a.href = '/openings';
    a.setAttribute('data-page', 'openings');
    a.setAttribute('data-i18n', 'nav_openings');
    a.textContent = (lang === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en' || (document.documentElement.lang || '').slice(0, 2) === 'en') ? 'Openings' : '\u0627\u0641\u062a\u062a\u0627\u062d\u064a\u0627\u062a';
    var ch = nav.querySelector('a[data-page="champions"]');
    if (ch && ch.parentNode === nav) ch.insertAdjacentElement('afterend', a);
    else nav.insertBefore(a, nav.firstChild);
  }

  /* شريط الموبايل: زرار قائمة واحد يفتح الأقسام في لوحة */
  function setupMobileNav() {
    var header = document.querySelector('header.site');
    var bar = header && header.querySelector('.bar');
    var nav = header && header.querySelector('nav.main');
    if (!bar || !nav || bar.querySelector('.navtoggle')) return;
    nav.id = nav.id || 'siteNav';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'navtoggle';
    btn.setAttribute('aria-controls', nav.id);
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = '\u2630';
    bar.appendChild(btn);

    var mq = window.matchMedia('(max-width: 760px)');
    var sel = document.getElementById('lang');

    function setLabel() {
      var k = window.T ? window.T('menu') : 'menu';
      var enPage = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en');
      btn.setAttribute('aria-label', k === 'menu' ? (enPage ? 'Menu' : '\u0627\u0644\u0642\u0627\u0626\u0645\u0629') : k);
    }
    function close() {
      nav.classList.remove('open');
      btn.textContent = '\u2630';
      btn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('nav-open');
      document.documentElement.classList.remove('nav-open');
    }
    function open() {
      nav.classList.add('open');
      btn.textContent = '\u2715';
      btn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('nav-open');
      document.documentElement.classList.add('nav-open');
    }

    btn.addEventListener('click', function () {
      if (nav.classList.contains('open')) close(); else open();
    });
    nav.addEventListener('click', function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a') : null;
      if (a) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });
    document.addEventListener('click', function (e) {
      if (!nav.classList.contains('open')) return;
      if (header.contains(e.target)) return;
      close();
    });

    /* على الموبايل: زرار لغة صغير في الشريط فوق بيفتح قائمة اللغات */
    var quick = null, pop = null;
    function closePop() { if (pop && pop.parentNode) pop.parentNode.removeChild(pop); pop = null; }
    var GLOBE_SVG = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>';
    function paintQuick() {
      if (!quick) return;
      var next = lang === 'en' ? 'ar' : 'en';
      quick.innerHTML = GLOBE_SVG;
      var label = next === 'en' ? 'Switch to English' : 'التبديل إلى العربية';
      var _ln = window.T ? window.T(next === 'en' ? 'lang_to_en' : 'lang_to_ar') : '';
      if (_ln && _ln !== 'lang_to_en' && _ln !== 'lang_to_ar') label = _ln;
      quick.setAttribute('aria-label', label);
      quick.title = label;
    }
    function openPop() {
      closePop();
      pop = document.createElement('div');
      pop.className = 'langpop';
      /* خلفية صلبة مضمونة فوق أي CSS تاني */
      pop.style.background = '#ffffff';
      pop.style.color = '#14202b';
      pop.style.border = '1px solid #d9d2c2';
      pop.style.boxShadow = '0 14px 34px rgba(0,0,0,.30)';
      pop.style.zIndex = '2147483000';
      SHOWN.forEach(function (l) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = langName(l);
        if (l.code === lang) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', function () { closePop(); window.setLang(l.code); });
        pop.appendChild(b);
      });
      /* القايمة على body مش جوه الهيدر — الهيدر عنده backdrop-filter وسياق تراكب
         فالقايمة كانت بتترسم تحت الكارت اللي تحتها */
      document.body.appendChild(pop);
      /* تحت الأيقونة بالظبط، ومحصور جوه الشاشة */
      var _pos = function () {
        try {
          if (!pop || !quick) return;
          var _r = quick.getBoundingClientRect();
          var _w = Math.min(210, window.innerWidth - 16);
          /* الخصائص المنطقية الأول، والفيزيائية بعدها — عشان left هو اللي يكسب */
          pop.style.setProperty('inset-inline-start', 'auto', 'important');
          pop.style.setProperty('inset-inline-end', 'auto', 'important');
          pop.style.setProperty('top', Math.round(_r.bottom + 6) + 'px', 'important');
          pop.style.setProperty('right', 'auto', 'important');
          pop.style.setProperty('bottom', 'auto', 'important');
          pop.style.setProperty('left', Math.max(8, Math.min(Math.round(_r.left), window.innerWidth - _w - 8)) + 'px', 'important');
        } catch (e) {}
      };
      _pos();
      /* التخطيط بيستقر بعد أول فريم — نعيد التموضع عشان القايمة تفضل تحت الأيقونة */
      requestAnimationFrame(_pos);
      setTimeout(_pos, 120);
      setTimeout(_pos, 400);
    }
    window.__langQuick = paintQuick;
    document.addEventListener('click', function () { if (pop) closePop(); });

    function placeLang() {
      if (!sel) return;
      /* أيقونة اللغة واحدة على كل المقاسات — كرة أرضية تبدّل عربي/إنجليزي.
         الـselect الأصلي بيفضل في الصفحة (مخفي) عشان أي كود تاني بيقرا منه. */
      try { sel.style.display = 'none'; } catch (e) {}
      var _wrap = document.querySelector('header.site .langwrap') || document.querySelector('.langwrap');
      if (_wrap) { if (sel.parentNode !== _wrap) _wrap.insertBefore(sel, _wrap.firstChild); }
      else if (sel.parentNode !== nav) nav.appendChild(sel);
      var staleIcon = document.querySelector('header.site .lang-icon');
      if (staleIcon && staleIcon.parentNode) staleIcon.parentNode.removeChild(staleIcon);
      if (!quick) {
        quick = document.createElement('button');
        quick.type = 'button';
        quick.className = 'langquick';
        var _la = window.T ? window.T('lang_aria') : '';
        quick.setAttribute('aria-label', (_la && _la !== 'lang_aria') ? _la : '\u0627\u0644\u0644\u063a\u0629');
        function toggleFromPage() {
          var onEnglish = localeOfPath(location.pathname) === 'en' || document.documentElement.getAttribute('data-force-lang') === 'en';
          window.setLang(onEnglish ? 'ar' : 'en');
        }
        quick.addEventListener('click', function (e) {
          e.stopPropagation();
          closePop();
          toggleFromPage();
        });
        quick.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            toggleFromPage();
          }
        });
        bar.insertBefore(quick, btn);
      }
      paintQuick();
    }

    placeLang();
    close();
    setLabel();
    window.__navLabel = setLabel;
    window.__navClose = close;
    if (mq.addEventListener) {
      mq.addEventListener('change', function () { close(); placeLang(); });
    }
  }

  function initialLang() {
    /* صفحات /en بتعلن لغتها في الهيكل، فمفيش داعي للسؤال */
    var forced = document.documentElement.getAttribute('data-force-lang');
    if (forced) return forced;
    var qs = (location.search.match(/[?&]lang=([a-z]{2})/) || [])[1];
    if (qs) {
      for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === qs) return qs;
    }
    try {
      var saved = localStorage.getItem('sc_lang');
      for (var j = 0; j < LANGS.length; j++) if (LANGS[j].code === saved) return saved;
    } catch (e) {}
    /* لغة الصفحة نفسها هي الأصل: الصفحة العربي عربي، وصفحات /en إنجليزي.
       لغة المتصفح مش دليل، لأن الإنجليزي له مسار لوحده /en. */
    var doc = (document.documentElement.getAttribute('lang') || 'ar').slice(0, 2);
    for (var k = 0; k < LANGS.length; k++) if (LANGS[k].code === doc) return doc;
    return 'ar';
  }

  document.addEventListener('DOMContentLoaded', function () {
    lang = initialLang();
    var sel = document.getElementById('lang');
    if (sel) {
      SHOWN.forEach(function (l) {
        var o = document.createElement('option');
        o.value = l.code;
        o.textContent = langName(l);
        sel.appendChild(o);
      });
      sel.addEventListener('change', function () { window.setLang(sel.value); });
    }
    loadLang(lang);

    setupMobileNav();

    setupTheme();
        setupSearchLink();
    setupLiveLink();
    setupOpeningsLink();

    var page = document.body.dataset.page;
    if (page) {
      var link = document.querySelector('nav.main a[data-page="' + page + '"]');
      if (link) link.setAttribute('aria-current', 'page');
    }
    var y = document.getElementById('year');
    if (y) y.textContent = String(new Date().getFullYear());

    var mini = document.getElementById('miniboard');
    if (mini && window.Chess) {
      var b = new window.Chess.Board(mini);
      var pos = window.Chess.parseFEN('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1');
      b.render(pos, {});
      mini.style.pointerEvents = 'none';
    }

    var root = document.getElementById('puzzle');
    if (root && window.Chess && window.Puzzles) {
      var pp = new window.Chess.PuzzlePlayer(root, window.Puzzles);
      window.__pp = pp;
      var tabs = root.querySelectorAll('.tab[data-tier]');
      /* الألغاز المتدرجة: المجاني سهل + متوسط · الـVIP صعب + خبير */
      var VIP_TIERS = { hard: 1, expert: 1 };
      function isVip() { var u = (window.SCAuth && window.SCAuth.user) || null; return !!(u && u.vip); }
      function vipNote(show) {
        var n = root.querySelector('#vipTierNote');
        if (!show) { if (n) n.style.display = 'none'; return; }
        if (!n) {
          n = document.createElement('p');
          n.id = 'vipTierNote';
          n.style.cssText = 'margin:8px 0 0;font-size:.95rem;line-height:1.7';
          var a = document.createElement('a');
          var en = (document.documentElement.lang || 'ar').slice(0, 2) !== 'ar';
          a.href = localizedPath(en ? 'en' : 'ar', '/vip'); a.textContent = en ? 'Subscribe to VIP' : 'الاشتراك في VIP';
          n.textContent = en ? 'Hard and Expert levels are for VIP members — ' : 'مستويا «صعب» و«خبير» لمشتركي VIP — ';
          n.appendChild(a);
          var host = root.querySelector('.tabs');
          if (host && host.parentNode) host.parentNode.insertBefore(n, host.nextSibling);
          else root.insertBefore(n, root.firstChild);
        }
        n.style.display = '';
      }
      tabs.forEach(function (tb) {
        if (VIP_TIERS[tb.dataset.tier]) tb.setAttribute('data-vip', '1');
        tb.addEventListener('click', function () {
          if (VIP_TIERS[tb.dataset.tier] && !isVip()) { vipNote(true); return; }
          vipNote(false);
          tabs.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
          tb.setAttribute('aria-pressed', 'true');
          pp.tier = tb.dataset.tier;
          pp.next();
        });
      });
      var nb = root.querySelector('#newPuzzle');
      if (nb) nb.addEventListener('click', function () { pp.next(); });
      function withEntitlement(cb) {
        if (window.SCEntitlement) { cb(window.SCEntitlement); return; }
        var tag = document.createElement('script');
        tag.src = '/vip-entitlement.js?v=2';
        tag.onload = function () { cb(window.SCEntitlement || null); };
        tag.onerror = function () { cb(null); };
        document.head.appendChild(tag);
      }
      var hb = root.querySelector('#hintBtn');
      if (hb) hb.addEventListener('click', function () {
        /* حد التلميحات اليومي للمجاني (٣) — الفرض في الواجهة لحد تحصين السيرفر */
        withEntitlement(function (ent) {
          if (!ent) { pp.hint(); return; }
          var gateHint = ent.can('hint');
          if (!gateHint.allowed) {
            ent.notify(ent.limitMessage('hint', gateHint));
            return;
          }
          ent.consume('hint');
          pp.hint();
        });
      });
      var sb = root.querySelector('#solBtn');
      if (sb) sb.addEventListener('click', function () { pp.solution(); });
      pp.next();
      if (window.PZ && window.PZ.init) { window.PZ.init(pp, root); } else {
      /* مكتبة ألغاز إضافية بتتحمّل شوية شوية (ملفات صغيرة) من غير ما تتقل على الموبايل القديم */
      var pzIdx = null, pzLoaded = {}, pzCount = 0;
      function pzMore() {
        if (pzCount >= 8) return;
        var go = function () {
          var tiers = Object.keys(pzIdx), t = tiers[Math.floor(Math.random() * tiers.length)];
          var n = Math.floor(Math.random() * pzIdx[t]), k = t + '-' + n;
          if (pzLoaded[k]) return;
          pzLoaded[k] = 1; pzCount++;
          fetch('/pz/' + k + '.json').then(function (r) { return r.json(); }).then(function (L) {
            var have = {}; pp.all.forEach(function (p) { have[p.id] = 1; });
            L.forEach(function (p) { if (!have[p.id]) pp.all.push(p); });
          }).catch(function () {});
        };
        if (pzIdx) go(); else fetch('/pz/index.json').then(function (r) { return r.json(); }).then(function (j) { pzIdx = j; go(); }).catch(function () {});
      }
      setTimeout(pzMore, 1500);
      if (nb) nb.addEventListener('click', function () { pzMore(); });
      tabs.forEach(function (tb) { tb.addEventListener('click', function () { pzMore(); }); });
      }
    }
  });
})();
(function () { if (window.Sound) return; var s = document.createElement('script'); s.src = '/sound.js'; document.head.appendChild(s); })();

/* تثبيت التطبيق (PWA): تسجيل الـservice worker وزرار «ثبّت التطبيق» */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(function (reg) {
        try { reg.update(); } catch (e) {}
        try {
          reg.addEventListener('updatefound', function () {
            var nw = reg.installing;
            if (!nw) return;
            nw.addEventListener('statechange', function () {
              if (nw.state === 'installed' && navigator.serviceWorker.controller) {
                try {
                  if (!sessionStorage.getItem('sc_sw_reload')) { sessionStorage.setItem('sc_sw_reload', '1'); location.reload(); }
                } catch (e) {}
              }
            });
          });
        } catch (e) {}
      }).catch(function () {});
    });
  }
  var standalone = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone;
  /* التحميل المباشر (APK) مش بيعتمد على أي حاجة من PWA، فمفيش return هنا */
  var deferred = null;
  var ua = navigator.userAgent || '';
  var ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  function tt(k, f) {
    var v = window.T ? window.T(k) : k;
    if (v && v !== k) return v;
    var enPage = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
    if (enPage) {
      if (k === 'install_btn') return 'Install the app on your device';
      if (k === 'install_ios') return 'In Safari, tap Share, then Add to Home Screen.';
      if (k === 'apk_btn') return 'Download the app (APK)';
    }
    return f;
  }
  function build() {
    /* قسم التثبيت: آخر حاجة في الصفحة قبل الفوتر (مش جوه الفوتر) */
    var footer = document.querySelector('footer.site');
    var foot = footer && footer.querySelector('.wrap');
    if (!foot || !footer || document.getElementById('installBtn')) return;
    var p = document.createElement('p');
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'installBtn'; b.className = 'btn btn-ghost';
    b.setAttribute('data-i18n', 'install_btn');
    b.textContent = tt('install_btn', 'ثبّت التطبيق على جهازك');
    var note = document.createElement('p');
    note.className = 'small muted'; note.hidden = true; note.id = 'installNote';
    note.setAttribute('data-i18n', 'install_ios');
    note.textContent = tt('install_ios', 'من متصفح Safari: دوس زرار المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية».');
    p.appendChild(b); p.appendChild(note);
    var strip = document.createElement('div');
    strip.className = 'wrap install-strip'; strip.id = 'installStrip';
    strip.appendChild(p);
    /* زرار التحميل بقى لينك حقيقي في الـHTML (#apkHdr). لو موجود، مش بنبني
       نسخة تانية بكود — زرارين تحميل ورا بعض في نفس الصفحة غلط. */
    if (!document.getElementById('apkHdr')) {
      var apk = document.createElement('a');
      apk.id = 'apkBtn'; apk.className = 'btn btn-primary'; apk.href = '/download/latest.apk';
      apk.setAttribute('download', ''); apk.setAttribute('data-i18n', 'apk_btn');
      apk.textContent = tt('apk_btn', 'تحميل التطبيق (APK)');
      apk.style.marginInlineEnd = '10px';
      p.insertBefore(apk, b);
    }
    b.hidden = !(ios || deferred);
    if (b.hidden) b.style.display = 'none';
    var hasApk = !!p.querySelector('#apkBtn');
    if (!hasApk && b.hidden) return;
    footer.parentNode.insertBefore(strip, footer);
    function act() {
      if (deferred) { deferred.prompt(); deferred.userChoice.then(function () { deferred = null; hideAll(); }); }
      else {
        var old = document.getElementById('installToast'); if (old) { old.remove(); return; }
        var t = document.createElement('div'); t.id = 'installToast'; t.className = 'install-toast'; t.setAttribute('role', 'status');
        t.textContent = tt('install_ios', 'من متصفح Safari: دوس زرار المشاركة، وبعدها «إضافة إلى الشاشة الرئيسية».');
        t.addEventListener('click', function () { t.remove(); });
        document.body.appendChild(t); setTimeout(function () { if (t.parentNode) t.remove(); }, 12000);
      }
    }
    b.addEventListener('click', act);
    /* أيقونة التثبيت في الهيدر: نفس السلوك في كل الصفحات */
    var bar = document.querySelector('header.site .bar');
    if (bar && !document.getElementById('installHdr') && !document.getElementById('apkHdr')) {
      var h = document.createElement('a');
      h.id = 'installHdr'; h.className = 'themebtn'; h.href = '/download/latest.apk';
      h.setAttribute('download', '');
      h.setAttribute('data-i18n-aria', 'apk_btn');
      h.setAttribute('aria-label', tt('apk_btn', 'تحميل التطبيق (APK)'));
      h.title = tt('apk_btn', 'تحميل التطبيق (APK)');
      h.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v10"/><path d="M8 11l4 4 4-4"/><path d="M5 19h14"/></svg>';
      var ac = bar.querySelector('.ac-hdr');
      if (ac) bar.insertBefore(h, ac); else bar.appendChild(h);
    }
  }
  function hideAll() { var e = document.getElementById('installBtn'); if (e) { e.hidden = true; e.style.display = 'none'; } }
  function showAll() { var e = document.getElementById('installBtn'); if (e) { e.hidden = false; e.style.display = ''; } }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e; build();
    showAll();
  });
  window.addEventListener('appinstalled', hideAll);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();

/* يخفي الأزرار العائمة (.si-fab و .navpad) عندما تكون واقفة فوق صف أزرار،
   حتى لا تغطي زرًّا يحتاجه المستخدم — خصوصًا على شاشة 360. */
(function () {
  var last = null, ticking = false;
  function check() {
    ticking = false;
    var H = window.innerHeight || 0, hot = false;
    var nodes = document.querySelectorAll('.rowbtns, .timegrid');
    for (var i = 0; i < nodes.length; i++) {
      var r = nodes[i].getBoundingClientRect();
      if (r.height > 0 && r.bottom > H - 104 && r.top < H - 4) { hot = true; break; }
    }
    if (hot !== last) { last = hot; document.body.classList.toggle('hide-floats', hot); }
  }
  function onScroll() { if (!ticking) { ticking = true; (window.requestAnimationFrame || setTimeout)(check); } }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', check); } else { check(); }
})();

/* ---------- in-app update check ----------
 * The installed app sends its build in the user agent (ShatranjProApp/1.28.1)
 * or as ?appv=1.28.1. The site compares it with version.json's `latest` object
 * (version + url + bytes + sha256 — the same numbers release.js shows) and, if
 * the build is older, shows a full-width bar at the top that installs the new
 * APK over the old one. Nothing is shown in a normal browser.
 * An older version.json that still carries `latest` as a plain version string
 * keeps working; the rest of the fields just fall back to their defaults.
 */
(function (w, d) {
  'use strict';
  var LS = 'shatranjAppVersion';
  function appVersion() {
    var ua = navigator.userAgent || '';
    var m = ua.match(/ShatranjProApp\/(\d+(?:\.\d+){0,3})/i);
    if (m) { try { localStorage.setItem(LS, m[1]); } catch (e) {} return m[1]; }
    try {
      var q = new URLSearchParams(location.search).get('appv');
      if (q && /^\d+(\.\d+){0,3}$/.test(q)) { localStorage.setItem(LS, q); return q; }
      return localStorage.getItem(LS) || '';
    } catch (e) { return ''; }
  }
  function parts(v) { return String(v).split('.').map(function (n) { return parseInt(n, 10) || 0; }); }
  function older(a, b) {
    var x = parts(a), y = parts(b), i;
    for (i = 0; i < Math.max(x.length, y.length); i++) {
      var p = x[i] || 0, q = y[i] || 0;
      if (p < q) return true;
      if (p > q) return false;
    }
    return false;
  }
  function mount(cur, meta, L) {
    if (d.getElementById('appUpdBar')) return;
    var uiLang = (d.body && d.body.getAttribute('data-lang')) || d.documentElement.lang || 'ar';
    var ar = uiLang.toLowerCase().indexOf('ar') === 0;
    var needUninstall = (meta.debug_signed || []).indexOf(cur) !== -1;
    var style = d.createElement('style');
    style.textContent =
      '#appUpdBar{position:fixed;top:0;left:0;right:0;width:100%;z-index:99999;background:#12232b;' +
      'border-bottom:3px solid #e0b552;padding:7px 10px;display:flex;align-items:center;gap:10px;' +
      'box-shadow:0 4px 16px rgba(0,0,0,.55);direction:' + (ar ? 'rtl' : 'ltr') + ';' +
      'font-family:Tahoma,"Segoe UI",Arial,sans-serif}' +
      '#appUpdBar .au-txt{flex:1 1 auto;color:#f6ecd0;font-size:16px;line-height:1.45;font-weight:700}' +
      '#appUpdBar .au-txt small{display:block;font-weight:400;font-size:15px;line-height:1.4;color:#cfe0d8;margin-top:2px}' +
      '#appUpdBar a.au-go{flex:0 0 auto;background:#e0b552;color:#111;text-decoration:none;font-weight:800;' +
      'font-size:16px;padding:10px 16px;border-radius:10px;white-space:nowrap}' +
      '#appUpdBar button.au-x{flex:0 0 auto;background:transparent;border:2px solid #4b6b73;color:#e8e2d4;' +
      'font-size:20px;line-height:1;width:40px;height:40px;border-radius:10px;cursor:pointer;padding:0}' +
      '@media(max-width:420px){#appUpdBar{padding:8px 10px;gap:8px;flex-wrap:wrap}#appUpdBar .au-txt{font-size:16px;flex:1 1 100%}#appUpdBar a.au-go{flex:1 1 auto;text-align:center}' +
      '#appUpdBar a.au-go{padding:9px 12px;font-size:16px}}';
    d.head.appendChild(style);

    var bar = d.createElement('div');
    bar.id = 'appUpdBar';
    bar.setAttribute('role', 'alert');
    var sub = [];
    if (L.bytes > 0) sub.push(ar ? 'الحجم ' + (L.bytes / 1048576).toFixed(1) + ' ميجا'
                               : (L.bytes / 1048576).toFixed(1) + ' MB');
    if (needUninstall) sub.push(ar ? 'نسختك تجريبية، فامسحها مرة واحدة الأول.' : 'Your build is debug-signed: uninstall it once first.');
    if (cur === '1.28.0') sub.push(ar ? 'لو نسختك 1.28.0 امسحها الأول، لأن التحديث مش هيتثبت فوقها.' : 'If you have 1.28.0, uninstall it first: this update cannot install over that version.');
    var subHtml = sub.length ? '<small>' + sub.join(' · ') + '</small>' : '';
    var t = ar
      ? (cur === '1.28.0'
          ? '<span class="au-txt">نسخة جديدة (' + L.version + '): امسح 1.28.0 الأول وبعدين ثبّت التحديث.' + subHtml + '</span>'
          : '<span class="au-txt">نسخة جديدة (' + L.version + '): دوس تحديث وتتثبت فوق القديمة.' + subHtml + '</span>')
      : (cur === '1.28.0'
          ? '<span class="au-txt">New version (' + L.version + '): uninstall 1.28.0 first, then install the update.' + subHtml + '</span>'
          : '<span class="au-txt">New version (' + L.version + '): tap update, it installs over the old one.' + subHtml + '</span>');
    bar.innerHTML = t +
      '<a class="au-go" href="' + L.url + '"' + (L.filename ? ' download="' + L.filename + '"' : ' download') + '>' + (ar ? 'تحديث' : 'Update') + '</a>' +
      '<button class="au-x" type="button" aria-label="' + (ar ? 'إغلاق' : 'Close') + '">×</button>';
    d.body.appendChild(bar);
    function pad() { d.body.style.paddingTop = bar.offsetHeight + 'px'; }
    pad();
    w.addEventListener('resize', pad);
    bar.querySelector('.au-x').addEventListener('click', function () {
      d.body.style.paddingTop = '';
      bar.remove();
    });
  }
  /* `latest` في version.json هو المصدر الوحيد لرقم إصدار التطبيق وملفه:
     { version, url, bytes, sha256, filename } — نفس أرقام release.js. */
  function latestOf(meta) {
    var L = meta && meta.latest;
    if (!L) return null;
    if (typeof L === 'string' || typeof L === 'number') L = { version: L };
    var v = String(L.version == null ? '' : L.version).trim();
    if (!/^\d+(?:\.\d+){0,3}$/.test(v)) return null;
    return {
      version: v,
      url: L.url || meta.apk || '/download/latest.apk',
      filename: L.filename || '',
      bytes: parseInt(L.bytes, 10) || 0,
      sha256: String(L.sha256 || '')
    };
  }
  function check() {
    var cur = appVersion();
    if (!cur) return;
    fetch('/version.json?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (meta) {
        var L = latestOf(meta);
        if (!L) return;
        if (older(cur, L.version)) mount(cur, meta, L);
      })
      .catch(function () {});
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', check);
  else check();
})(window, document);

/* روابط الأدوات الجديدة في قائمة «الأدوات» على كل الصفحات */
(function () {
  'use strict';
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  var LINKS = EN
    ? [['/en/clock', 'Chess clock', 'clock'], ['/en/plan', 'Weekly training plan', 'plan']]
    : [['/clock', '\u0633\u0627\u0639\u0629 \u0627\u0644\u0634\u0637\u0631\u0646\u062c', 'clock'], ['/plan', '\u062e\u0637\u0629 \u062a\u062f\u0631\u064a\u0628 \u0623\u0633\u0628\u0648\u0639\u064a\u0629', 'plan']];
  function add() {
    var list = document.querySelector('header.site .navg[data-navgrp="tools"] .navg-list');
    if (!list) return;
    for (var i = 0; i < LINKS.length; i++) {
      var href = LINKS[i][0];
      var page = LINKS[i][2];
      if (list.querySelector('a[data-page="' + page + '"]')) continue;
      var a = document.createElement('a');
      a.href = href;
      a.setAttribute('data-page', page);
      a.textContent = LINKS[i][1];
      list.appendChild(a);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
