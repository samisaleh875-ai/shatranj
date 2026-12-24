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
/* vip.js — صفحة VIP: رقم المحفظة من الإعدادات، والتحقق من حالة الاشتراك. */
(function () {
  'use strict';
  var elW = document.getElementById('vipWallet');
  var elWa = document.getElementById('vipWa');
  var form = document.getElementById('vipCheck');
  var input = document.getElementById('vipPhone');
  var out = document.getElementById('vipResult');
  var WA_FALLBACK = '201015484014';
  var S = {
    ar: { bad: 'اكتب رقم موبايل مصري صحيح (11 رقم).', badCode: 'اكتب الكود اللي وصلك (6 حروف على الأقل).', redeeming: 'بنفعّل…', redeemed: 'اتفعّل! اشتراكك شغال لحد ', planMonth: 'شهر', planYear: 'سنة', wait: 'بنسأل…', active: 'اشتراكك شغال لحد ', expired: 'الاشتراك خلص في ', expired2: '. لو حوّلت تاني، ابعت الصورة على واتساب وهيتفعّل.', none: 'مفيش اشتراك متفعل على الرقم ده. حوّل المبلغ وابعت الصورة على واتساب.', fail: 'مش قادرين نتأكد دلوقتي. جرّب تاني بعد شوية.', dateLocale: 'ar-EG-u-nu-latn' },
    en: { bad: 'Enter a valid Egyptian mobile number (11 digits).', badCode: 'Enter the code you received (at least 6 characters).', redeeming: 'Activating…', redeemed: 'Activated! Your subscription is active until ', planMonth: 'month', planYear: 'year', wait: 'Checking…', active: 'Your subscription is active until ', expired: 'Your subscription ended on ', expired2: '. If you transferred again, send the screenshot on WhatsApp and it will be activated.', none: 'No active subscription on this number. Send the amount and the screenshot on WhatsApp.', fail: 'We cannot check right now. Try again shortly.', dateLocale: 'en-GB' }
  };
  var L = S.ar;
  function relang() { L = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar' ? S.ar : S.en; }
  relang();
  try { new MutationObserver(relang).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}

  function setStatus(txt, kind) {
    if (!out) return;
    out.textContent = txt;
    out.className = 'status ' + (kind || 'info');
  }
  function arDate(iso) {
    try {
      return new Date(iso).toLocaleDateString(L.dateLocale, { year: 'numeric', month: 'long', day: 'numeric' });
    } catch (e) { return iso.slice(0, 10); }
  }

  fetch('/api/vip/config', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (d && d.wallet) {
        if (elW) elW.textContent = d.wallet;
        if (w2 && d.wallet) w2.textContent = d.wallet;
      }
      if (elWa) {
        var num = (d && d.whatsapp) || WA_FALLBACK;
        elWa.href = 'https://wa.me/' + String(num).replace(/[^\d]/g, '') +
          '?text=' + encodeURIComponent('السلام عليكم، حوّلت اشتراك VIP في شطرنج برو. ده رقمي: ');
      }
    })
    .catch(function () {});

  /* ---------- طلب اشتراك جديد: بيتسجل «معلّق» لحد ما سامي يفعّله ---------- */
  var oForm = document.getElementById('vipOrder');
  var oPhone = document.getElementById('vipOPhone');
  var oPlan = document.getElementById('vipOPlan');
  var oRef = document.getElementById('vipORef');
  var oOut = document.getElementById('vipOResult');
  var w2 = document.getElementById('vipWallet2');
  function oStatus(txt, kind) { if (!oOut) return; oOut.textContent = txt || ''; oOut.className = 'status ' + (kind || 'info'); }
  if (oForm) {
    oForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ph = digits(oPhone.value).replace(/[^\d]/g, '');
      var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
      if (!/^01[0125]\d{8}$/.test(ph)) { oStatus(ar ? 'اكتب رقم موبايل مصري صحيح (11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015).' : 'Enter a valid Egyptian mobile number.', 'bad'); return; }
      var rf = digits(oRef.value).replace(/[^0-9A-Za-z]/g, '');
      if (rf.length < 3) { oStatus(ar ? 'اكتب رقم عملية التحويل من فودافون كاش (3 أرقام على الأقل).' : 'Enter the transfer reference (at least 3 digits).', 'bad'); return; }
      oStatus(ar ? 'بنبعت الطلب…' : 'Sending…', 'info');
      fetch('/api/vip/request', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
        body: JSON.stringify({ phone: ph, plan: oPlan.value, ref: rf })
      }).then(function (r) { return r.json().then(function (d) { d.__status = r.status; return d; }); })
        .then(function (d) {
          if (d && d.ok) {
            oStatus(ar ? 'وصلنا طلبك ✓ هنراجع التحويل ونفعّل على ' + ph + ' في خلال 24 ساعة. رقم الطلب ' + (d.id || '') + '.'
                       : 'Request received ✓ We will check the transfer and activate ' + ph + ' within 24 hours. Request ' + (d.id || '') + '.', 'good');
            oForm.reset();
            return;
          }
          oStatus((d && d.message) || (ar ? 'حصلت مشكلة. جرّب تاني.' : 'Something went wrong. Try again.'), 'bad');
        })
        .catch(function () { oStatus(ar ? 'مش قادرين نوصل للسيرفر. جرّب تاني.' : 'Cannot reach the server. Try again.', 'bad'); });
    });
  }

  /* ---------- كود التفعيل ---------- */
  var rForm = document.getElementById('vipRedeem');
  var rPhone = document.getElementById('vipRPhone');
  var rCode = document.getElementById('vipRCode');
  var rOut = document.getElementById('vipRedeemResult');
  var EN = {
    code: 'This code does not exist. Check the letters and numbers.',
    code_used: 'This code has already been used.',
    code_revoked: 'This code was cancelled. Message us on WhatsApp.',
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
  function digits(v) {
    return String(v == null ? '' : v).replace(/[\u0660-\u0669\u06F0-\u06F9]/g, function (ch) {
      var c = ch.charCodeAt(0);
      return String(c >= 0x06F0 ? c - 0x06F0 : c - 0x0660);
    });
  }
  if (rForm) {
    rCode.addEventListener('input', function () {
      rCode.value = digits(rCode.value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    });
    rForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var ph = digits(rPhone.value).replace(/[^\d]/g, '');
      if (!/^01[0125]\d{8}$/.test(ph)) { rStatus(L.bad, 'bad'); return; }
      var cd = digits(rCode.value).toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (cd.length < 6) { rStatus(L.badCode, 'bad'); return; }
      rStatus(L.redeeming, 'info');
      fetch('/api/vip/redeem', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-requested-with': 'sc' },
        body: JSON.stringify({ phone: ph, code: cd })
      }).then(function (r) { return r.json().then(function (d) { d.__status = r.status; return d; }); })
        .then(function (d) {
          if (d && d.ok) {
            rStatus(L.redeemed + arDate(d.until) + '.', 'good');
            rCode.value = '';
            return;
          }
          var code = (d && d.error) || 'server';
          var ar = (document.documentElement.lang || 'ar').slice(0, 2) === 'ar';
          rStatus(ar ? (d.message || 'حصلت مشكلة. جرّب تاني.') : (EN[code] || EN.server), 'bad');
        })
        .catch(function () { rStatus(L.fail, 'bad'); });
    });
  }

  if (!form) return;

  function check(v) {
    if (!/^01[0125]\d{8}$/.test(v)) { setStatus(L.bad, 'bad'); return; }
    setStatus(L.wait, 'info');
    fetch('/api/vip?phone=' + encodeURIComponent(v), { cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (d && d.active) setStatus(L.active + arDate(d.until) + '.', 'good');
        else if (d && d.until) setStatus(L.expired + arDate(d.until) + L.expired2, 'bad');
        else setStatus(L.none, 'info');
      })
      .catch(function () { setStatus(L.fail, 'bad'); });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    check((input.value || '').replace(/[^\d]/g, ''));
  });

  /* لينك الدخول الشخصي بيحفظ الرقم: نعرض حالة الاشتراك على طول من غير ما يكتبه */
  var savedPh = '';
  try {
    var mm = document.cookie.match(/(?:^|; )sc_vip_ph=([0-9]{11})/);
    if (mm) savedPh = mm[1];
  } catch (e) {}
  if (savedPh) {
    if (input && !input.value) input.value = savedPh;
    if (rPhone && !rPhone.value) rPhone.value = savedPh;
    check(savedPh);
  }

  /* فورم طلب الاشتراك: رقم + خطة + رقم العملية + صورة الإثبات. */
  var pay = document.getElementById('vipPay');
  if (pay) {
    var vpRes = document.getElementById('vpResult');
    var vpSend = document.getElementById('vpSend');
    var LNG = (document.documentElement.lang || 'ar').slice(0, 2);
    var MSG = {
      ar: { badPhone: 'اكتب رقم موبايل مصري صح (١١ رقم).', badRef: 'اكتب رقم عملية التحويل من رسالة فودافون كاش.',
            sending: 'بنبعت الطلب…', big: 'الصورة كبيرة. صوّرها بجودة أقل وجرب تاني.',
            ok: 'وصل طلبك. رقمه ', okTail: ' — بنراجعه ونفعّل، وهتلاقي حسابك اتفتح لوحده أول ما نخلص.',
            fail: 'مش قادرين نبعت الطلب دلوقتي. جرّب تاني بعد شوية.', net: 'مش قادرين نوصل للسيرفر. جرّب تاني.' },
      en: { badPhone: 'Enter a valid Egyptian mobile number (11 digits).', badRef: 'Enter the transaction number from the Vodafone Cash message.',
            sending: 'Sending…', big: 'The image is too large. Take a lower-quality photo and try again.',
            ok: 'Request received. Your reference is ', okTail: ' — we review it and activate; your account opens by itself once we are done.',
            fail: 'We could not send the request right now. Please try again shortly.', net: 'We could not reach the server. Please try again.' },
      es: { badPhone: 'Escribe un número móvil egipcio válido (11 dígitos).', badRef: 'Escribe el número de la operación del mensaje de Vodafone Cash.',
            sending: 'Enviando…', big: 'La imagen es muy grande. Haz una foto de menor calidad e inténtalo otra vez.',
            ok: 'Solicitud recibida. Tu referencia es ', okTail: ' — la revisamos y activamos; tu cuenta se abre sola cuando terminemos.',
            fail: 'No pudimos enviar la solicitud ahora. Inténtalo de nuevo en un momento.', net: 'No pudimos conectar con el servidor. Inténtalo otra vez.' }
    };
    var M = MSG[LNG] || MSG.ar;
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
      var phone = (document.getElementById('vpPhone').value || '').replace(/[^\d]/g, '');
      var plan = document.getElementById('vpPlan').value === 'year' ? 'year' : 'month';
      var ref = (document.getElementById('vpRef').value || '').replace(/[^0-9A-Za-z]/g, '');
      var f = document.getElementById('vpProof');
      if (!/^01[0125]\d{8}$/.test(phone)) { say(M.badPhone, 'bad'); return; }
      if (ref.length < 3) { say(M.badRef, 'bad'); return; }
      if (vpSend) { vpSend.disabled = true; }
      say(M.sending);
      readProof(f && f.files && f.files[0]).then(function (proof) {
        if (proof === 'big') { say(M.big, 'bad'); if (vpSend) vpSend.disabled = false; return; }
        return fetch('/api/vip/request', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ phone: phone, plan: plan, ref: ref, proof: proof })
        }).then(function (r) { return r.json().then(function (d) { return { s: r.status, d: d }; }); }).then(function (x) {
          if (x.d && x.d.ok) {
            say(M.ok + x.d.id + M.okTail, 'good');
            pay.reset();
          } else {
            say((x.d && x.d.message) || M.fail, 'bad');
          }
        });
      }).catch(function () { say(M.net, 'bad'); })
        .then(function () { if (vpSend) vpSend.disabled = false; });
    });
  }

})();
