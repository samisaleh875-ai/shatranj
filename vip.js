/* مفتاح الاشتراك: التغيير الوحيد المطلوب لتشغيل الدفع.
   VIP_LIVE = false  → الصفحة عرض جاهز: مفيش دفع ولا تحويل ولا كود.
   VIP_LIVE = true   → تظهر خطوات فودافون كاش والتحويل وكود التفعيل. */
var VIP_LIVE = true;
var VIP_PRICES = { month: 50, year: 399 };
(function () {
  function vipBoot() {
    document.body.setAttribute('data-vip', VIP_LIVE ? 'live' : 'soon');
    var els = document.querySelectorAll('[data-vip-price]');
    for (var i = 0; i < els.length; i++) {
      var k = els[i].getAttribute('data-vip-price');
      if (VIP_PRICES[k] != null) els[i].textContent = VIP_PRICES[k];
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vipBoot);
  else vipBoot();
})();
/* vip.js — صفحة VIP: رقم المحفظة، طلب الاشتراك مربوط بالحساب، وحالة الاشتراك بعد تسجيل الدخول. */
(function () {
  'use strict';
  var elW = document.getElementById('vipWallet');
  var elWa = document.getElementById('vipWa');
  var form = document.getElementById('vipCheck');
  var out = document.getElementById('vipResult');
  var copyBtn = document.getElementById('vipCopyWallet');
  var WA_FALLBACK = '201015484014';
  var S = {
    ar: {
      wait: 'بنسأل…',
      active: 'اشتراكك شغال لحد ',
      expired: 'الاشتراك خلص في ',
      expired2: '. تقدر تجدّد من الفورم فوق، والحساب هيفتح لوحده بعد التفعيل.',
      none: 'مفيش اشتراك VIP شغال على الحساب ده.',
      fail: 'مش قادرين نتأكد دلوقتي. جرّب تاني بعد شوية.',
      needLogin: 'سجّل دخول عشان تشوف حالة اشتراكك. مش بنعرض حالة رقم موبايل لأي حد.',
      loginBtn: 'تسجيل الدخول',
      copied: 'تم النسخ',
      copy: 'نسخ الرقم',
      dateLocale: 'ar-EG-u-nu-latn'
    },
    en: {
      wait: 'Checking…',
      active: 'Your subscription is active until ',
      expired: 'Your subscription ended on ',
      expired2: '. You can renew from the form above; the account opens by itself after activation.',
      none: 'There is no active VIP subscription on this account.',
      fail: 'We cannot check right now. Try again shortly.',
      needLogin: 'Sign in to see your subscription status. We do not look up a phone number for anyone who asks.',
      loginBtn: 'Sign in',
      copied: 'Copied!',
      copy: 'Copy',
      dateLocale: 'en-GB'
    }
  };
  var L = S.ar;
  function isAr() { return (document.documentElement.lang || 'ar').slice(0, 2) === 'ar'; }
  function relang() { L = isAr() ? S.ar : S.en; }
  relang();
  try { new MutationObserver(relang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}

  function accountHref() { return isAr() ? '/account' : '/en/account'; }

  function setStatus(txt, kind) {
    if (!out) return;
    out.textContent = txt;
    out.className = 'status ' + (kind || 'info');
  }
  function setStatusHtml(nodes, kind) {
    if (!out) return;
    out.innerHTML = '';
    for (var i = 0; i < nodes.length; i++) out.appendChild(nodes[i]);
    out.className = 'status ' + (kind || 'info');
  }
  function arDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(L.dateLocale, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) { return String(iso || '').slice(0, 10); }
  }
  function digits(v) {
    return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      var c = ch.charCodeAt(0);
      return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
    });
  }
  function api(path, opt) {
    opt = opt || {};
    opt.credentials = 'same-origin';
    opt.cache = opt.cache || 'no-store';
    opt.headers = opt.headers || {};
    if (!opt.headers['x-requested-with']) opt.headers['x-requested-with'] = 'sc';
    return fetch(path, opt).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!d || typeof d !== 'object') d = {};
        d.__status = r.status;
        return d;
      });
    });
  }
  function currentUser() {
    if (window.SCAuth && window.SCAuth.user) return Promise.resolve(window.SCAuth.user);
    return api('/api/me').then(function (d) { return d && d.user ? d.user : null; }).catch(function () { return null; });
  }
  function vipUntilOf(user) {
    if (!user) return '';
    return user.vipUntil || user.vip_until || user.until || '';
  }
  function showLoginPrompt() {
    var span = document.createElement('span');
    span.textContent = L.needLogin + ' ';
    var a = document.createElement('a');
    a.href = accountHref();
    a.textContent = L.loginBtn;
    setStatusHtml([span, a], 'info');
  }
  function showVipState(active, until) {
    if (active) setStatus(L.active + arDate(until) + '.', 'good');
    else if (until) setStatus(L.expired + arDate(until) + L.expired2, 'bad');
    else setStatus(L.none, 'info');
  }

  fetch('/api/vip/config', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (d && d.wallet) {
        if (elW) elW.textContent = d.wallet;
        var w2 = document.getElementById('vipWallet2');
        if (w2) w2.textContent = d.wallet;
      }
      if (elWa) {
        var num = (d && d.whatsapp) || WA_FALLBACK;
        elWa.href = 'https://wa.me/' + String(num).replace(/[^\d]/g, '') +
          '?text=' + encodeURIComponent(isAr()
            ? 'السلام عليكم، حوّلت اشتراك VIP في موسوعة الشطرنج. ده رقمي: '
            : 'Hello, I transferred a VIP subscription for Chess Encyclopedia. My number is: ');
      }
    })
    .catch(function () {});

  function walletNumber() {
    var t = (elW && elW.textContent) || '';
    t = digits(t).replace(/[^\d]/g, '');
    return t || '01015484014';
  }
  function flashCopied() {
    if (!copyBtn) return;
    copyBtn.textContent = L.copied;
    copyBtn.setAttribute('data-copied', '1');
    clearTimeout(copyBtn._t);
    copyBtn._t = setTimeout(function () {
      copyBtn.textContent = L.copy;
      copyBtn.removeAttribute('data-copied');
    }, 1800);
  }
  function copyWallet() {
    var num = walletNumber();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(num).then(flashCopied).catch(fallbackCopy);
      return;
    }
    fallbackCopy();
    function fallbackCopy() {
      try {
        var ta = document.createElement('textarea');
        ta.value = num;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        flashCopied();
      } catch (e) {}
    }
  }
  if (copyBtn) copyBtn.addEventListener('click', copyWallet);

  /* ---------- طلب اشتراك قديم إن وُجد ---------- */
  var oForm = document.getElementById('vipOrder');
  var oPhone = document.getElementById('vipOPhone');
  var oPlan = document.getElementById('vipOPlan');
  var oRef = document.getElementById('vipORef');
  var oOut = document.getElementById('vipOResult');
  function oStatus(txt, kind) { if (!oOut) return; oOut.textContent = txt || ''; oOut.className = 'status ' + (kind || 'info'); }
  if (oForm) {
    oForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ph = digits(oPhone.value).replace(/[^\d]/g, '');
      var ar = isAr();
      if (!/^01[0125]\d{8}$/.test(ph)) { oStatus(ar ? 'اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015).' : 'Enter a valid Egyptian mobile number.', 'bad'); return; }
      var rf = digits(oRef.value).replace(/[^0-9A-Za-z]/g, '');
      if (rf.length < 3) { oStatus(ar ? 'اكتب رقم عملية التحويل من فودافون كاش (3 أرقام على الأقل).' : 'Enter the transfer reference (at least 3 digits).', 'bad'); return; }
      oStatus(ar ? 'بنبعت الطلب…' : 'Sending…', 'info');
      currentUser().then(function (user) {
        var body = { phone: ph, plan: oPlan.value, ref: rf };
        if (user && user.username) body.username = user.username;
        return api('/api/vip/request', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
          body: JSON.stringify(body)
        });
      }).then(function (d) {
          if (d && d.ok) {
            oStatus(ar ? 'وصلنا طلبك ✓ هنراجع التحويل ونفعّل الحساب في خلال 24 ساعة. رقم الطلب ' + (d.id || '') + '.'
                       : 'Request received ✓ We will check the transfer and activate the account within 24 hours. Request ' + (d.id || '') + '.', 'good');
            oForm.reset();
            return;
          }
          oStatus(requestError(d, ar), 'bad');
        })
        .catch(function () { oStatus(ar ? 'مش قادرين نوصل للسيرفر. جرّب تاني.' : 'Cannot reach the server. Try again.', 'bad'); });
    });
  }

  function requestError(d, ar) {
    var status = d && d.__status;
    var code = (d && (d.error || d.code)) || '';
    if (status === 429 || code === 'rate' || code === 'rate_limit') {
      return ar ? 'طلبات كتير في وقت قصير. استنى شوية وجرّب تاني.' : 'Too many requests in a short time. Wait a bit and try again.';
    }
    if (status === 409 || code === 'duplicate' || code === 'dup_ref' || code === 'ref_used') {
      return ar ? 'رقم العملية ده اتبعت قبل كده. لو التحويل حقيقي، استنى المراجعة أو تواصل معانا.' : 'This transaction number was already submitted. If the transfer is real, wait for review or contact us.';
    }
    return (d && d.message) || (ar ? 'حصلت مشكلة. جرّب تاني.' : 'Something went wrong. Try again.');
  }

  /* ---------- كود التفعيل ---------- */
  var rForm = document.getElementById('vipRedeem');
  var rPhone = document.getElementById('vipRPhone');
  var rCode = document.getElementById('vipRCode');
  var rOut = document.getElementById('vipRedeemResult');
  var EN = {
    code: 'This code does not exist. Check the letters and numbers.',
    code_used: 'This code has already been used.',
    code_revoked: 'This code was cancelled. Contact us from the contact page.',
    rate: 'Too many attempts. Wait a while and try again.',
    phone: 'Enter a valid Egyptian mobile number.',
    json: 'The request was not understood.',
    server: 'Something went wrong on our side. Try again shortly.'
  };
  function rStatus(txt, kind) {
    if (!rOut) return;
    rOut.textContent = txt;
    rOut.className = 'status ' + (kind || 'info');
  }
  if (rForm) {
    rCode.addEventListener('input', function () {
      rCode.value = digits(rCode.value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    });
    rForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ph = digits(rPhone.value).replace(/[^\d]/g, '');
      if (!/^01[0125]\d{8}$/.test(ph)) { rStatus(isAr() ? 'اكتب رقم موبايل مصري صحيح (11 رقم).' : 'Enter a valid Egyptian mobile number (11 digits).', 'bad'); return; }
      var cd = digits(rCode.value).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cd.length < 6) { rStatus(isAr() ? 'اكتب الكود اللي وصلك (6 حروف على الأقل).' : 'Enter the code you received (at least 6 characters).', 'bad'); return; }
      rStatus(isAr() ? 'بنفعّل…' : 'Activating…', 'info');
      api('/api/vip/redeem', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
        body: JSON.stringify({ phone: ph, code: cd })
      }).then(function (d) {
          if (d && d.ok) {
            rStatus((isAr() ? 'اتفعّل! اشتراكك شغال لحد ' : 'Activated! Your subscription is active until ') + arDate(d.until) + '.', 'good');
            rCode.value = '';
            return;
          }
          var code = (d && d.error) || 'server';
          rStatus(isAr() ? (d.message || 'حصلت مشكلة. جرّب تاني.') : (EN[code] || EN.server), 'bad');
        })
        .catch(function () { rStatus(L.fail, 'bad'); });
    });
  }

  function checkOwnStatus() {
    setStatus(L.wait, 'info');
    currentUser().then(function (user) {
      if (!user) { showLoginPrompt(); return; }
      if (typeof user.vip === 'boolean' || vipUntilOf(user)) {
        var until = vipUntilOf(user);
        var active = !!user.vip && (!until || Date.parse(until) > Date.now());
        if (user.vip && !until) active = true;
        showVipState(active, until);
        return;
      }
      return api('/api/vip').then(function (d) {
        if (d.__status === 401 || d.__status === 403 || d.error === 'auth' || d.error === 'login') {
          showLoginPrompt();
          return;
        }
        if (d.__status === 429) {
          setStatus(isAr() ? 'محاولات كتير. استنى شوية وجرّب تاني.' : 'Too many attempts. Wait a bit and try again.', 'bad');
          return;
        }
        if (d && (d.active || d.vip)) showVipState(true, d.until || d.vipUntil || '');
        else if (d && (d.until || d.vipUntil)) showVipState(false, d.until || d.vipUntil);
        else showVipState(false, '');
      });
    }).catch(function () { setStatus(L.fail, 'bad'); });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      checkOwnStatus();
    });
    currentUser().then(function (user) {
      if (user) checkOwnStatus();
      else showLoginPrompt();
    });
  }

  /* فورم طلب الاشتراك: حساب + رقم + خطة + رقم العملية + صورة الإثبات. */
  var pay = document.getElementById('vipPay');
  var userField = document.getElementById('vpUser');
  var userWrap = document.getElementById('vpUserWrap');
  var signedNote = document.getElementById('vpSignedNote');
  function paintAccountFields(user) {
    if (user && user.username) {
      if (userField) { userField.value = user.username; userField.readOnly = true; }
      if (userWrap) userWrap.hidden = false;
      if (signedNote) {
        signedNote.hidden = false;
        signedNote.textContent = isAr()
          ? 'هيتفعّل على حسابك: ' + user.username + '. المزايا بتفتح لوحدها على أي جهاز تدخل منه.'
          : 'This will activate on your account: ' + user.username + '. Benefits unlock by themselves on every device you sign in from.';
      }
    } else {
      if (userField) userField.readOnly = false;
      if (signedNote) {
        signedNote.hidden = false;
        signedNote.innerHTML = '';
        var t = document.createElement('span');
        t.textContent = isAr()
          ? 'لو عندك حساب، سجّل دخول الأول عشان VIP يتفتح لوحده على كل أجهزتك. '
          : 'If you have an account, sign in first so VIP unlocks by itself on all your devices. ';
        var a = document.createElement('a');
        a.href = accountHref();
        a.textContent = isAr() ? 'تسجيل الدخول' : 'Sign in';
        signedNote.appendChild(t);
        signedNote.appendChild(a);
      }
    }
  }
  if (pay) {
    currentUser().then(paintAccountFields);
    var vpRes = document.getElementById('vpResult');
    var vpSend = document.getElementById('vpSend');
    function msgs() {
      return isAr() ? {
        badPhone: 'اكتب رقم موبايل مصري صح (١١ رقم).',
        badRef: 'اكتب رقم عملية التحويل من رسالة فودافون كاش.',
        badUser: 'اسم المستخدم من ٣ لـ ٢٠ حرف: حروف وأرقام وشرطة.',
        sending: 'بنبعت الطلب…',
        big: 'الصورة كبيرة. صوّرها بجودة أقل وجرب تاني.',
        ok: 'وصل طلبك. رقمه ',
        okTail: ' — بنراجعه ونفعّل، وهتلاقي الحساب اتفتح لوحده أول ما نخلص.',
        fail: 'مش قادرين نبعت الطلب دلوقتي. جرّب تاني بعد شوية.',
        net: 'مش قادرين نوصل للسيرفر. جرّب تاني.',
        rate: 'طلبات كتير في وقت قصير. استنى شوية وجرّب تاني.',
        dup: 'رقم العملية ده اتبعت قبل كده. لو التحويل حقيقي، استنى المراجعة.'
      } : {
        badPhone: 'Enter a valid Egyptian mobile number (11 digits).',
        badRef: 'Enter the transaction number from the Vodafone Cash message.',
        badUser: 'Username must be 3 to 20 letters, numbers, hyphen or underscore.',
        sending: 'Sending…',
        big: 'The image is too large. Take a lower-quality photo and try again.',
        ok: 'Request received. Your reference is ',
        okTail: ' — we review it and activate; the account opens by itself once we are done.',
        fail: 'We could not send the request right now. Please try again shortly.',
        net: 'We could not reach the server. Please try again.',
        rate: 'Too many requests in a short time. Wait a bit and try again.',
        dup: 'This transaction number was already submitted. If the transfer is real, wait for review.'
      };
    }
    function say(txt, cls) { if (vpRes) { vpRes.textContent = txt; vpRes.className = 'status ' + (cls || 'info'); } }
    function readProof(file) {
      return new Promise(function (res) {
        if (!file) return res('');
        if (file.size > 300000) return res('big');
        var fr = new FileReader();
        fr.onload = function () { res(String(fr.result || '')); };
        fr.onerror = function () { res(''); };
        fr.readAsDataURL(file);
      });
    }
    pay.addEventListener('submit', function (e) {
      e.preventDefault();
      var M = msgs();
      var phone = digits((document.getElementById('vpPhone') || {}).value || '').replace(/[^\d]/g, '');
      var plan = document.getElementById('vpPlan').value === 'year' ? 'year' : 'month';
      var ref = digits((document.getElementById('vpRef') || {}).value || '').replace(/[^0-9A-Za-z]/g, '');
      var typedUser = userField ? String(userField.value || '').trim() : '';
      var f = document.getElementById('vpProof');
      if (!/^01[0125]\d{8}$/.test(phone)) { say(M.badPhone, 'bad'); return; }
      if (ref.length < 3) { say(M.badRef, 'bad'); return; }
      if (typedUser && !/^[\p{L}\p{N}_-]{3,20}$/u.test(typedUser)) { say(M.badUser, 'bad'); return; }
      if (vpSend) { vpSend.disabled = true; }
      say(M.sending);
      Promise.all([readProof(f && f.files && f.files[0]), currentUser()]).then(function (pair) {
        var proof = pair[0];
        var user = pair[1];
        if (proof === 'big') { say(M.big, 'bad'); if (vpSend) vpSend.disabled = false; return; }
        var username = (user && user.username) || typedUser;
        var body = { phone: phone, plan: plan, ref: ref, proof: proof };
        if (username) body.username = username;
        return api('/api/vip/request', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
          body: JSON.stringify(body)
        }).then(function (d) {
          if (d && d.ok) {
            say(M.ok + d.id + M.okTail, 'good');
            pay.reset();
            paintAccountFields(user);
          } else if (d.__status === 429) {
            say(M.rate, 'bad');
          } else if (d.__status === 409) {
            say(M.dup, 'bad');
          } else {
            say((d && d.message) || M.fail, 'bad');
          }
        });
      }).catch(function () { say(M.net, 'bad'); })
        .then(function () { if (vpSend) vpSend.disabled = false; });
    });
  }

})();
