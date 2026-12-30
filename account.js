/* account.js: صفحة الحساب: دخول، حساب جديد، استرجاع، والبروفايل الشخصي. */
(function () {
  'use strict';
  var SC = window.SCAuth;
  var root = document.getElementById('acRoot');
  if (!SC || !root) return;

  var AR = !((document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname));
  function tx(ar, en) { return AR ? ar : en; }
  var LBL = AR ? { show: 'إظهار كلمة السر', hide: 'إخفاء كلمة السر' }
               : { show: 'Show password', hide: 'Hide password' };
  var pendingCode = false; // كود استرجاع ظاهر ولسه المستخدم ما أكّدش إنه حفظه
  window.addEventListener('beforeunload', function (e) {
    if (pendingCode) { e.preventDefault(); e.returnValue = ''; return ''; }
  });

  function $(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function field(label, type, id, opts) {
    opts = opts || {};
    var wrap = $('div', 'ac-field');
    var l = $('label', null, label); l.setAttribute('for', id);
    var i = $('input'); i.type = type; i.id = id; i.autocomplete = opts.auto || 'off';
    i.setAttribute('autocapitalize', 'none'); i.setAttribute('autocorrect', 'off'); i.spellcheck = false;
    if (opts.max) i.maxLength = opts.max;
    if (opts.value) i.value = opts.value;
    if (type === 'email') i.dir = 'ltr';
    var iw = $('div', 'ac-inp'); iw.appendChild(i);
    wrap.appendChild(l); wrap.appendChild(iw);
    if (opts.hint) wrap.appendChild($('p', 'small muted', opts.hint));
    if (type === 'password') {
      i.className = 'ac-pw';
      var EYE_ON = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M1.6 12S5.1 5.6 12 5.6 22.4 12 22.4 12 18.9 18.4 12 18.4 1.6 12 1.6 12Z"/><circle cx="12" cy="12" r="3.1"/></svg>';
      var EYE_OFF = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M2.2 2.2 21.8 21.8"/><path d="M6.9 7.1C3.7 9 1.6 12 1.6 12s3.5 6.4 10.4 6.4c1.6 0 3-.4 4.2-1"/><path d="M10 5.9c.6-.1 1.3-.2 2-.2 6.9 0 10.4 6.3 10.4 6.3a19.5 19.5 0 0 1-2.5 3.2"/><path d="M9.8 9.8a3.1 3.1 0 0 0 4.3 4.3"/></svg>';
      var t = $('button', 'ac-eye');
      t.type = 'button';
      t.innerHTML = EYE_ON;
      t.setAttribute('aria-label', LBL.show);
      t.setAttribute('title', LBL.show);
      t.setAttribute('aria-pressed', 'false');
      t.addEventListener('click', function () {
        var hidden = i.type === 'password';
        i.type = hidden ? 'text' : 'password';
        t.innerHTML = hidden ? EYE_OFF : EYE_ON;
        var lbl = hidden ? LBL.hide : LBL.show;
        t.setAttribute('aria-label', lbl);
        t.setAttribute('title', lbl);
        t.setAttribute('aria-pressed', String(hidden));
        i.focus();
      });
      iw.appendChild(t);
    }
    return wrap;
  }
  function msgBox() { var m = $('p', 'ac-msg'); m.setAttribute('role', 'alert'); return m; }
  function setMsg(m, text, ok) { m.textContent = text || ''; m.className = 'ac-msg' + (text ? (ok ? ' ok' : ' bad') : ''); }
  function val(id) { return document.getElementById(id).value; }
  function busy(btn, on, label) { btn.disabled = on; if (label) btn.textContent = on ? 'استنى...' : label; }

  function countrySelect(id, cur) {
    var s = $('select'); s.id = id;
    var none = $('option', null, 'من غير تحديد'); none.value = ''; s.appendChild(none);
    SC.countries.forEach(function (c) {
      var o = $('option', null, SC.flag(c) + ' ' + SC.countryName(c)); o.value = c; if (c === cur) o.selected = true; s.appendChild(o);
    });
    return s;
  }
  function avatarPicker(cur) {
    var box = $('div', 'ac-avs'); box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'الصورة الرمزية');
    var chosen = cur || 0;
    SC.avatars.forEach(function (a, i) {
      var b = $('button', 'ac-avbtn'); b.type = 'button'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(i === chosen)); b.setAttribute('aria-label', 'صورة ' + (i + 1));
      b.appendChild(SC.avatarEl(i, 44));
      b.addEventListener('click', function () {
        chosen = i; box.dataset.val = String(i);
        Array.prototype.forEach.call(box.children, function (c, k) { c.setAttribute('aria-checked', String(k === i)); });
      });
      box.appendChild(b);
    });
    box.dataset.val = String(chosen);
    return box;
  }

  /* ---------- شاشة كود الاسترجاع ---------- */
  function showCode(code, then, title) {
    pendingCode = true;
    root.innerHTML = '';
    var card = $('section', 'card ac-card');
    card.appendChild($('h2', null, title || 'كود الاسترجاع بتاعك'));
    var warn = $('p', 'ac-warn', 'احفظ الكود ده، مش هيتعرض تاني.');
    card.appendChild(warn);
    card.appendChild($('p', null, 'لو نسيت كلمة السر، الكود ده هو الطريقة الوحيدة ترجع بيها لحسابك، لأننا ما بنطلبش إيميل. اكتبه في مكان آمن أو صوّره.'));
    var box = $('div', 'ac-code', code); box.dir = 'ltr'; box.id = 'acCode'; box.tabIndex = 0;
    card.appendChild(box);
    var row = $('div', 'ac-row');
    var copy = $('button', 'btn btn-ghost', 'نسخ الكود'); copy.type = 'button';
    copy.addEventListener('click', function () {
      function done() { copy.textContent = 'اتنسخ ✓'; setTimeout(function () { copy.textContent = 'نسخ الكود'; }, 2000); }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, fallback); else fallback();
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(box);
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        try { document.execCommand('copy'); done(); } catch (e) { copy.textContent = 'اضغط مطوّلًا وانسخ يدوي'; }
      }
    });
    var dl = $('button', 'btn btn-ghost', 'حفظ كملف'); dl.type = 'button';
    dl.addEventListener('click', function () {
      var blob = new Blob(['شطرنج برو - كود استرجاع الحساب\n' + (SC.user ? 'اسم المستخدم: ' + SC.user.username + '\n' : '') + 'الكود: ' + code + '\nاحتفظ بالملف في مكان آمن.\n'], { type: 'text/plain;charset=utf-8' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'chess-recovery-code.txt';
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
    row.appendChild(copy); row.appendChild(dl);
    card.appendChild(row);
    var lab = $('label', 'ac-check');
    var cb = $('input'); cb.type = 'checkbox'; cb.id = 'acSaved';
    lab.appendChild(cb); lab.appendChild(document.createTextNode(' حفظت الكود في مكان آمن'));
    card.appendChild(lab);
    var go = $('button', 'btn btn-primary btn-xl', 'كمّل لحسابي'); go.type = 'button'; go.disabled = true;
    cb.addEventListener('change', function () { go.disabled = !cb.checked; });
    go.addEventListener('click', function () { pendingCode = false; then(); });
    card.appendChild(go);
    var skip = $('p', 'small muted', 'لو خرجت من الصفحة من غير ما تحفظه، هنحذّرك. تقدر تطلب كود جديد من إعدادات الحساب بعد ما تدخل.');
    card.appendChild(skip);
    root.appendChild(card);
    window.scrollTo(0, 0);
    box.focus();
  }

  /* ---------- الزائر: دخول / حساب جديد / استرجاع ---------- */
  function guestView(mode) {
    root.innerHTML = '';
    var card = $('section', 'card ac-card');
    var tabs = $('div', 'ac-tabs'); tabs.setAttribute('role', 'tablist');
    [['login', tx('دخول', 'Sign in')], ['register', tx('حساب جديد', 'New account')]].forEach(function (t) {
      var b = $('button', 'ac-tab', t[1]); b.type = 'button'; b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(mode === t[0] || (mode === 'recover' && false)));
      b.addEventListener('click', function () { guestView(t[0]); });
      tabs.appendChild(b);
    });
    if (mode !== 'recover') card.appendChild(tabs);
    var msg = msgBox();
    if (mode === 'login' && /[?&]enter=bad/.test(location.search)) {
      setMsg(msg, 'لينك الدخول ده مش صالح. تقدر تدخل بكلمة السر من هنا.');
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    }
    var form = $('form'); form.noValidate = true;
    var btn;
    if (mode === 'login') {
      card.appendChild($('h2', null, tx('ادخل لحسابك', 'Sign in to your account')));
      form.appendChild(field(tx('اسم المستخدم', 'Username'), 'text', 'acUser', { auto: 'username', max: 20 }));
      form.appendChild(field(tx('كلمة السر', 'Password'), 'password', 'acPass', { auto: 'current-password', max: 128 }));
      btn = $('button', 'btn btn-primary btn-xl', tx('دخول', 'Sign in')); btn.type = 'submit';
      form.appendChild(msg); form.appendChild(btn);
      var fg = $('p', 'small'); var a = $('a', null, tx('نسيت كلمة السر؟', 'Forgot your password?')); a.href = '#'; a.addEventListener('click', function (e) { e.preventDefault(); guestView('recover'); }); fg.appendChild(a);
      form.appendChild(fg);
      form.addEventListener('submit', function (e) {
        e.preventDefault(); setMsg(msg, '');
        if (!val('acUser').trim() || !val('acPass')) { setMsg(msg, 'اكتب اسم المستخدم وكلمة السر.'); return; }
        busy(btn, true, 'دخول');
        SC.api('/api/login', 'POST', { username: val('acUser'), password: val('acPass') }).then(function (r) {
          busy(btn, false, 'دخول');
          if (r.ok) { SC.refresh().then(render); } else setMsg(msg, r.message || 'مش قادر أدخل.');
        });
      });
    } else if (mode === 'register') {
      card.appendChild($('h2', null, 'اعمل حساب جديد (مجاني)'));
      form.appendChild(field('اسم المستخدم', 'text', 'acUser', { auto: 'username', max: 20, hint: '3 إلى 20 حرف: حروف وأرقام وشرطة. ده الاسم اللي هيظهر للناس.' }));
      form.appendChild(field('كلمة السر', 'password', 'acPass', { auto: 'new-password', max: 128, hint: '8 حروف على الأقل.' }));
      form.appendChild(field('كرر كلمة السر', 'password', 'acPass2', { auto: 'new-password', max: 128 }));
      var cw = $('div', 'ac-field'); var cl = $('label', null, 'البلد (اختياري)'); cl.setAttribute('for', 'acCountry');
      cw.appendChild(cl); cw.appendChild(countrySelect('acCountry', '')); form.appendChild(cw);
      var aw = $('div', 'ac-field'); aw.appendChild($('p', 'ac-lab', 'الصورة الرمزية (اختياري)')); var ap = avatarPicker(0); aw.appendChild(ap); form.appendChild(aw);
      form.appendChild(field('الإيميل (اختياري)', 'email', 'acEmail', { auto: 'email', max: 100, hint: 'للتواصل معاك بس. مش بنتحقق منه ومش بيظهر لأي حد، وبرضه مش بيسترجع الحساب لوحده.' }));
      form.appendChild($('p', 'small muted', 'هتاخد كود استرجاع مرة واحدة بعد التسجيل، احتفظ بيه، هو الطريقة الوحيدة لاسترجاع الحساب لو نسيت كلمة السر.'));
      btn = $('button', 'btn btn-primary btn-xl', 'إنشاء الحساب'); btn.type = 'submit';
      form.appendChild(msg); form.appendChild(btn);
      form.addEventListener('submit', function (e) {
        e.preventDefault(); setMsg(msg, '');
        if (val('acPass') !== val('acPass2')) { setMsg(msg, 'كلمتين السر مش متطابقين.'); return; }
        busy(btn, true, 'إنشاء الحساب');
        SC.api('/api/register', 'POST', { username: val('acUser'), password: val('acPass'), country: val('acCountry'), email: val('acEmail'), avatar: +ap.dataset.val }).then(function (r) {
          busy(btn, false, 'إنشاء الحساب');
          if (r.ok) { SC.refresh().then(function () { showCode(r.recovery_code, render, 'حسابك اتعمل. دا كود الاسترجاع'); }); }
          else setMsg(msg, r.message || 'مش قادر أعمل الحساب.');
        });
      });
    } else {
      card.appendChild($('h2', null, 'استرجاع الحساب'));
      card.appendChild($('p', 'small muted', 'اكتب اسم المستخدم وكود الاسترجاع اللي خدته وقت التسجيل، وكلمة سر جديدة.'));
      form.appendChild(field('اسم المستخدم', 'text', 'acUser', { auto: 'username', max: 20 }));
      var cf = field('كود الاسترجاع', 'text', 'acCodeIn', { max: 30 }); cf.querySelector('input').dir = 'ltr'; form.appendChild(cf);
      form.appendChild(field('كلمة السر الجديدة', 'password', 'acPass', { auto: 'new-password', max: 128 }));
      btn = $('button', 'btn btn-primary btn-xl', 'غيّر كلمة السر'); btn.type = 'submit';
      form.appendChild(msg); form.appendChild(btn);
      var back = $('p', 'small'); var b2 = $('a', null, 'رجوع للدخول'); b2.href = '#'; b2.addEventListener('click', function (e) { e.preventDefault(); guestView('login'); }); back.appendChild(b2); form.appendChild(back);
      form.addEventListener('submit', function (e) {
        e.preventDefault(); setMsg(msg, '');
        busy(btn, true, 'غيّر كلمة السر');
        SC.api('/api/recover', 'POST', { username: val('acUser'), code: val('acCodeIn'), password: val('acPass') }).then(function (r) {
          busy(btn, false, 'غيّر كلمة السر');
          if (r.ok) { SC.refresh().then(function () { showCode(r.recovery_code, render, 'اتغيّرت كلمة السر. دا كود استرجاع جديد'); }); }
          else setMsg(msg, r.message || 'مش قادر أسترجع الحساب.');
        });
      });
    }
    card.appendChild(form);
    root.appendChild(card);
    var intro = $('p', 'small muted ac-note', tx('اللعب والألغاز والتحليل شغالين لأي زائر من غير حساب. الحساب بيحفظ تقدمك وتقييمك وبيدخلك لوحة الصدارة.', 'Play, puzzles and analysis work for any visitor without an account. An account saves your progress and rating, and puts you on the leaderboard.'));
    root.appendChild(intro);
  }

  /* ---------- الحساب الشخصي ---------- */
  function memberView() {
    root.innerHTML = '';
    var u = SC.user;
    var prof = $('section', 'card ac-card'); prof.id = 'acProfile';
    root.appendChild(prof);
    SC.renderProfile(prof, u, null);
    SC.api('/api/history').then(function (h) {
      if (h && h.games) SC.renderProfile(prof, SC.user, h);
    });
    var links = $('p', 'ac-row');
    var a1 = $('a', 'btn btn-ghost', 'صفحتي العامة'); a1.href = '/player?u=' + encodeURIComponent(u.username);
    var a2 = $('a', 'btn btn-ghost', 'لوحة الصدارة'); a2.href = '/leaderboard';
    links.appendChild(a1); links.appendChild(a2); root.appendChild(links);

    // إعدادات
    var set = $('section', 'card ac-card');
    set.appendChild($('h2', null, 'إعدادات الحساب'));
    var f3 = $('form'); f3.noValidate = true; f3.id = 'acRecForm';
    f3.appendChild($('h3', 'ac-h3', 'كود الاسترجاع'));
    f3.appendChild($('p', 'small muted', 'الكود محفوظ عندنا مشفّر، فمش بنقدر نعرضه زي ما هو. دوس الزرار وهنولّد كود جديد ونعرضه لك مرة واحدة — احفظه في مكان آمن، والكود القديم بيبطل فورًا.'));
    f3.appendChild(field('كلمة السر', 'password', 'acRecPw', { auto: 'current-password', max: 128 }));
    var m3 = msgBox(); var b3 = $('button', 'btn btn-primary', 'اعرض كود الاسترجاع'); b3.type = 'submit'; f3.appendChild(m3); f3.appendChild(b3);
    f3.addEventListener('submit', function (e) {
      e.preventDefault(); busy(b3, true, 'اعرض كود الاسترجاع');
      SC.api('/api/recovery-code', 'POST', { password: val('acRecPw') }).then(function (r) {
        busy(b3, false, 'اعرض كود الاسترجاع');
        if (r.ok) showCode(r.recovery_code, render, 'كود الاسترجاع الجديد'); else setMsg(m3, r.message);
      });
    });
    set.appendChild(f3);

    var f1 = $('form'); f1.noValidate = true;
    f1.appendChild($('h3', 'ac-h3', 'الصورة والبلد'));
    var cw = $('div', 'ac-field'); var cl = $('label', null, 'البلد'); cl.setAttribute('for', 'acCountry'); cw.appendChild(cl); cw.appendChild(countrySelect('acCountry', u.country)); f1.appendChild(cw);
    f1.appendChild(field('الإيميل (اختياري)', 'email', 'acEmail', { auto: 'email', max: 100, value: u.email || '', hint: 'للتواصل بس. مش متحقق منه ومش ظاهر لأي حد، وماينفعش يسترجع الحساب لوحده، كود الاسترجاع هو الأساس.' }));
    var ap = avatarPicker(u.avatar); f1.appendChild(ap);
    var m1 = msgBox(); var b1 = $('button', 'btn btn-primary', 'احفظ'); b1.type = 'submit'; f1.appendChild(m1); f1.appendChild(b1);
    f1.addEventListener('submit', function (e) {
      e.preventDefault(); busy(b1, true, 'احفظ');
      SC.api('/api/profile', 'POST', { country: val('acCountry'), email: val('acEmail'), avatar: +ap.dataset.val }).then(function (r) {
        busy(b1, false, 'احفظ');
        if (r.ok) { setMsg(m1, 'اتحفظ ✓', true); SC.refresh().then(function () { SC.renderProfile(prof, SC.user, null); SC.api('/api/history').then(function (h) { if (h && h.games) SC.renderProfile(prof, SC.user, h); }); }); }
        else setMsg(m1, r.message);
      });
    });
    set.appendChild(f1);

    var f2 = $('form'); f2.noValidate = true;
    f2.appendChild($('h3', 'ac-h3', 'تغيير كلمة السر'));
    f2.appendChild(field('كلمة السر الحالية', 'password', 'acCur', { auto: 'current-password', max: 128 }));
    f2.appendChild(field('كلمة السر الجديدة', 'password', 'acNew', { auto: 'new-password', max: 128 }));
    var m2 = msgBox(); var b2 = $('button', 'btn btn-primary', 'غيّر كلمة السر'); b2.type = 'submit'; f2.appendChild(m2); f2.appendChild(b2);
    f2.addEventListener('submit', function (e) {
      e.preventDefault(); busy(b2, true, 'غيّر كلمة السر');
      SC.api('/api/password', 'POST', { current: val('acCur'), password: val('acNew') }).then(function (r) {
        busy(b2, false, 'غيّر كلمة السر');
        if (r.ok) { setMsg(m2, 'اتغيّرت كلمة السر ✓ وخرجنا الأجهزة التانية.', true); f2.reset(); } else setMsg(m2, r.message);
      });
    });
    set.appendChild(f2);


    root.appendChild(set);

    var out = $('section', 'card ac-card');
    var lo = $('button', 'btn btn-ghost', 'تسجيل الخروج'); lo.type = 'button';
    lo.addEventListener('click', function () { SC.api('/api/logout', 'POST', {}).then(function () { location.reload(); }); });
    out.appendChild(lo);
    var f4 = $('form'); f4.noValidate = true;
    f4.appendChild($('h3', 'ac-h3', 'حذف الحساب'));
    f4.appendChild($('p', 'small muted', 'بيمسح حسابك وكل مبارياتك وألغازك نهائيًا، ومفيش رجوع.'));
    f4.appendChild(field('كلمة السر للتأكيد', 'password', 'acDelPw', { auto: 'current-password', max: 128 }));
    var m4 = msgBox(); var b4 = $('button', 'btn btn-ghost ac-danger', 'احذف حسابي نهائيًا'); b4.type = 'submit'; f4.appendChild(m4); f4.appendChild(b4);
    f4.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!window.confirm('متأكد إنك عايز تحذف الحساب نهائيًا؟')) return;
      busy(b4, true, 'احذف حسابي نهائيًا');
      SC.api('/api/delete', 'POST', { password: val('acDelPw') }).then(function (r) {
        busy(b4, false, 'احذف حسابي نهائيًا');
        if (r.ok) location.reload(); else setMsg(m4, r.message);
      });
    });
    out.appendChild(f4);
    root.appendChild(out);
  }

  function render() {
    if (SC.user) memberView(); else guestView(location.hash === '#register' ? 'register' : 'login');
  }
  root.appendChild($('p', 'muted', tx('بحمّل...', 'Loading...')));
  SC.ready.then(render);
})();
