/* phone-link.js — ربط رقم الموبايل بالحساب، وتنبيه رقم فودافون كاش في صفحة الاشتراك.
   بيشتغل على صفحتين: /account (خانة الرقم في إعدادات الحساب) و/vip (تنبيه فوق الفورم).
   حماية من أي تكرار: كل جزء بيتنفّذ مرة واحدة بس. */
(function () {
  'use strict';

  var phoneDone = false;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  /* صفحة الاشتراك: تنبيه واضح عن نفس رقم فودافون كاش */
  function vipNote() {
    var form = document.getElementById('vipCheck');
    if (!form || document.getElementById('vipPhoneNote')) return;
    var p = el('p', 'small muted', 'مهم: اكتب نفس رقم فودافون كاش اللي هتحوّل منه، واربطه بحسابك من صفحة الحساب — الاشتراك بيتفتح على حسابك أول ما الرقم يتطابق.');
    p.id = 'vipPhoneNote';
    form.parentNode.insertBefore(p, form);
  }

  /* صفحة الحساب: خانة رقم الموبايل */
  function phoneForm(attempt) {
    if (phoneDone) return;
    var root = document.getElementById('acRoot');
    if (!root) return;
    if (document.getElementById('acPhoneForm')) { phoneDone = true; return; }
    var SC = window.SCAuth;
    if (!SC) return;
    if (!SC.user) {
      if ((attempt || 0) < 15) setTimeout(function () { phoneForm((attempt || 0) + 1); }, 400);
      return;
    }
    var heads = root.querySelectorAll('h2');
    var card = null;
    for (var i = 0; i < heads.length; i++) {
      if (heads[i].textContent.indexOf('إعدادات الحساب') !== -1) { card = heads[i].parentNode; break; }
    }
    if (!card) {
      if ((attempt || 0) < 15) setTimeout(function () { phoneForm((attempt || 0) + 1); }, 400);
      return;
    }
    phoneDone = true;

    var f = el('form');
    f.id = 'acPhoneForm';
    f.noValidate = true;
    f.appendChild(el('h3', 'ac-h3', 'رقم الموبايل والاشتراك'));
    f.appendChild(el('p', 'small muted', 'لو دفعت بفودافون كاش، اكتب نفس الرقم اللي حوّلت منه. أول ما الرقم يتطابق مع اشتراك مسجّل، الاشتراك بيفتح على حسابك تلقائيًا.'));

    var lab = el('label', null, 'رقم الموبايل');
    lab.setAttribute('for', 'acPhone');
    var inp = el('input');
    inp.type = 'tel';
    inp.id = 'acPhone';
    inp.maxLength = 11;
    inp.dir = 'ltr';
    inp.setAttribute('inputmode', 'numeric');
    inp.setAttribute('autocomplete', 'tel');
    inp.value = SC.user.phone || '';

    var hint = el('p', 'small muted', '11 رقم يبدأ بـ 010 أو 011 أو 012 أو 015.');
    var msg = el('p', 'small muted');
    msg.setAttribute('role', 'status');
    var b = el('button', 'btn btn-primary', 'اربط الرقم');
    b.type = 'submit';

    f.appendChild(lab);
    f.appendChild(inp);
    f.appendChild(hint);
    f.appendChild(msg);
    f.appendChild(b);

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      b.disabled = true;
      msg.textContent = 'بنحفظ…';
      SC.api('/api/phone', 'POST', { phone: String(inp.value || '').replace(/\D/g, '') }).then(function (r) {
        b.disabled = false;
        if (r && r.ok) {
          if (r.vip) msg.textContent = 'الرقم اتربط ✓ والاشتراك مفتوح لحد ' + SC.date(r.vipUntil);
          else msg.textContent = 'الرقم اتربط ✓ — مفيش اشتراك مسجّل على الرقم ده لحد دلوقتي.';
          SC.refresh();
        } else {
          msg.textContent = (r && r.message) ? r.message : 'مش قادرين نحفظ الرقم دلوقتي. جرّب تاني.';
        }
      });
    });

    card.appendChild(f);
  }

  function boot() {
    vipNote();
    phoneForm(0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  setTimeout(boot, 1500);
})();
