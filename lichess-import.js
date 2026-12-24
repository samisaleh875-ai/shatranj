/* lichess-import.js — «هات ماتشك من ليتشس» في صفحة مراجعة المباراة.
   بيقرا لينك ماتش من ليتشس (أو رقم الماتش لوحده)، بيجيب الـPGN من واجهة ليتشس العامة
   (https://lichess.org/game/export/{id}) اللي بتسمح بالطلب من أي موقع، وبيحطه في الخانة
   اللي موجودة أصلاً وبيدوس «حلّل المباراة». مفيش تخزين ومفيش أي طلب تاني. */
(function () {
  'use strict';
  var lang = (document.documentElement.lang || 'ar').toLowerCase().slice(0, 2);
  var T = {
    ar: {
      title: 'عندك ماتش على ليتشس؟',
      hint: 'الزق لينك الماتش (أو رقمه) وهنجيبه هنا ونجهزه للمراجعة.',
      ph: 'https://lichess.org/abcd1234',
      go: 'هات الماتش',
      loading: 'بنجيب الماتش…',
      bad: 'اللينك مش واضح. الزق لينك ماتش من ليتشس زي https://lichess.org/abcd1234',
      fail: 'مقدرناش نجيب الماتش ده. اتأكد إنه ماتش عام (مش خاص) وإن اللينك صح.',
      ok: 'الماتش وصل. بنبدأ المراجعة…'
    },
    en: {
      title: 'Have a game on Lichess?',
      hint: 'Paste the game link (or its ID) and we will load it for review.',
      ph: 'https://lichess.org/abcd1234',
      go: 'Load game',
      loading: 'Loading the game…',
      bad: 'That link does not look like a Lichess game. Example: https://lichess.org/abcd1234',
      fail: 'Could not load that game. Make sure it is public and the link is correct.',
      ok: 'Game loaded. Starting the review…'
    },
    es: {
      title: '¿Tienes una partida en Lichess?',
      hint: 'Pega el enlace de la partida (o su ID) y la cargamos para revisarla.',
      ph: 'https://lichess.org/abcd1234',
      go: 'Cargar partida',
      loading: 'Cargando la partida…',
      bad: 'Ese enlace no parece una partida de Lichess. Ejemplo: https://lichess.org/abcd1234',
      fail: 'No pudimos cargar esa partida. Comprueba que sea pública y que el enlace sea correcto.',
      ok: 'Partida cargada. Empezamos la revisión…'
    }
  };
  var t = T[lang] || T.ar;

  function idFrom(v) {
    v = (v || '').trim();
    if (!v) return '';
    var m = v.match(/lichess\.org\/([A-Za-z0-9]{8,12})/);
    if (m) return m[1];
    if (/^[A-Za-z0-9]{8,12}$/.test(v)) return v;
    return '';
  }

  function build() {
    var ta = document.getElementById('grPgn');
    var goBtn = document.getElementById('grGo');
    if (!ta || !goBtn || document.getElementById('wq-lichess')) return;
    var wrap = document.createElement('div');
    wrap.id = 'wq-lichess';
    wrap.style.cssText = 'margin:0 0 16px;padding:14px 16px;border:1px solid rgba(224,180,99,.45);border-radius:14px';
    wrap.innerHTML = '<div style="font-weight:800;font-size:18px;margin-bottom:4px">' + t.title + '</div>'
      + '<div style="font-size:15px;opacity:.85;margin-bottom:10px">' + t.hint + '</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap">'
      + '<input id="wq-lichess-url" type="url" dir="ltr" placeholder="' + t.ph + '" '
      + 'style="flex:1 1 260px;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid var(--line,#b9c6d4);background:var(--panel,#fff);color:var(--ink,#111);font:inherit">'
      + '<button type="button" class="btn btn-primary" id="wq-lichess-go">' + t.go + '</button></div>'
      + '<div id="wq-lichess-msg" style="font-size:15px;margin-top:8px;min-height:1.2em"></div>';
    ta.parentNode.insertBefore(wrap, ta);
    var input = document.getElementById('wq-lichess-url');
    var msg = document.getElementById('wq-lichess-msg');
    var btn = document.getElementById('wq-lichess-go');

    function load() {
      var id = idFrom(input.value);
      if (!id) { msg.textContent = t.bad; return; }
      msg.textContent = t.loading;
      btn.disabled = true;
      fetch('https://lichess.org/game/export/' + id + '?clocks=false&evals=false&opening=false', {
        headers: { Accept: 'application/x-chess-pgn' }
      }).then(function (r) {
        if (!r.ok) throw new Error('http ' + r.status);
        return r.text();
      }).then(function (pgn) {
        if (!pgn || pgn.indexOf('1.') < 0) throw new Error('empty');
        ta.value = pgn.trim();
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
        msg.textContent = t.ok;
        btn.disabled = false;
        goBtn.click();
      }).catch(function () {
        msg.textContent = t.fail;
        btn.disabled = false;
      });
    }
    btn.addEventListener('click', load);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); load(); } });
  }

  function boot() {
    if (document.body.getAttribute('data-page') !== 'game-review' && !document.getElementById('grPgn')) return;
    var tries = 0;
    var iv = setInterval(function () {
      build();
      if (document.getElementById('wq-lichess') || ++tries > 50) clearInterval(iv);
    }, 200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
