/* style.js — «بصمة أسلوبك»: 5 أسئلة، نتيجة أسلوب، وكارت صورة قابل للتنزيل والمشاركة.
   يعتمد على style-quiz.js (window.StyleQuiz). */
(function () {
  'use strict';
  var Q = window.StyleQuiz;
  var root = document.getElementById('styleQuiz');
  if (!Q || !root) return;

  function T(k) { return window.T ? window.T(k) : k; }
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  var QEN = {
    'الدور بدأ، وقدامك نقلة هادية بتقوّي مركزك، ونقلة تانية بتهدد ملك الخصم. تختار إيه؟': 'The game has started. One quiet move strengthens your centre, and another threatens the enemy king. Which do you choose?',
    'التهديد على طول — الهجوم هو اللي بيجيب الفوز': 'The threat at once — attack is what wins',
    'الهادية — المركز الأول وبعدين الهجوم': 'The quiet move — centre first, then the attack',
    'أقعد أحسب الاتنين للآخر وأختار اللي بيضمن': 'Calculate both to the end and choose the safer one',
    'خصمك ضحّى بقطعة وفتح على ملكك. أول رد فعلك؟': 'Your opponent sacrificed a piece and opened lines against your king. What is your first reaction?',
    'آخد القطعة وأدافع بهدوء': 'Take the piece and defend calmly',
    'أرجّع القطعة وأقلب الهجوم عليه': 'Give the piece back and turn the attack around',
    'أوقف وأحسب الخط كله لآخره': 'Stop and calculate the whole line',
    'افتتاحيتك المفضلة؟': 'What is your favourite opening?',
    'غامبيت وافتتاحيات حادة من أول نقلة': 'Gambits and sharp openings from the first move',
    'بنا هادي ومركز قوي': 'Quiet development and a strong centre',
    'بحفظ خطوط كتير وألعب اللي عارفه': 'I memorise many lines and play what I know',
    'بتحب الدور يخلص إزاي؟': 'How do you like a game to finish?',
    'هجوم على الملك وكش مات': 'An attack on the king and checkmate',
    'نهاية ملك وبيادق محسوبة': 'A calculated king-and-pawn ending',
    'تضحية تحسم الدور': 'A sacrifice that decides the game',
    'بعد خسارة دور، أول حاجة بتعملها؟': 'After losing a game, what do you do first?',
    'أراجع الغلطة وأفهمها': 'Review the mistake and understand it',
    'ألعب دور تاني على طول': 'Play another game straight away',
    'أفتح دور لبطل وأشوف هو عمل إيه': 'Open a champion game and see what he did'
  };
  function qText(s) { return EN && QEN[s] ? QEN[s] : s; }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  var answers = [];
  var formEl = root.querySelector('#sqForm');
  var submitBtn = root.querySelector('#sqSubmit');
  var resultEl = root.querySelector('#sqResult');
  var barEl = root.querySelector('#sqBar');
  var canvas = root.querySelector('#sqCanvas');
  var dlBtn = root.querySelector('#sqDownload');
  var shareBtn = root.querySelector('#sqShare');

  function renderQuestions() {
    Q.questions.forEach(function (q, qi) {
      var sec = el('section', 'card sq-q');
      sec.appendChild(el('h2', '', (qi + 1) + '. ' + qText(q.q_ar)));
      var box = el('div', 'sq-opts');
      q.options.forEach(function (o, oi) {
        var b = el('button', 'sq-opt');
        b.type = 'button';
        b.setAttribute('aria-pressed', 'false');
        b.appendChild(el('span', 'sq-mark', '\u25C7'));
        b.appendChild(el('span', 'sq-txt', qText(o.t_ar)));
        b.addEventListener('click', function () {
          answers[qi] = oi;
          var all = box.querySelectorAll('.sq-opt');
          for (var i = 0; i < all.length; i++) {
            all[i].setAttribute('aria-pressed', String(i === oi));
            var mk = all[i].querySelector('.sq-mark');
            if (mk) mk.textContent = i === oi ? '\u25C6' : '\u25C7';
          }
          updateSubmit();
        });
        box.appendChild(b);
      });
      sec.appendChild(box);
      formEl.appendChild(sec);
    });
  }

  function updateSubmit() {
    var done = 0;
    for (var i = 0; i < Q.questions.length; i++) if (answers[i] !== undefined) done++;
    if (barEl) barEl.style.width = Math.round((done / Q.questions.length) * 100) + '%';
    if (submitBtn) {
      submitBtn.disabled = done < Q.questions.length;
      submitBtn.textContent = done < Q.questions.length
        ? T('sq_progress') + ' ' + done + ' / ' + Q.questions.length
        : T('sq_show');
    }
  }

  function compute() {
    var p = {}, ax = {};
    Q.questions.forEach(function (q, qi) {
      var o = q.options[answers[qi]];
      Object.keys(o.p || {}).forEach(function (k) { p[k] = (p[k] || 0) + o.p[k]; });
      Object.keys(o.ax || {}).forEach(function (k) { ax[k] = (ax[k] || 0) + o.ax[k]; });
    });
    var best = null, bestV = -1;
    Object.keys(Q.profiles).forEach(function (k) {
      var v = p[k] || 0;
      if (v > bestV) { bestV = v; best = k; }
    });
    /* أقصى قيمة ممكنة لكل محور عشان النسبة تبقى عادلة */
    var maxAx = {};
    Q.questions.forEach(function (q) {
      var m = {};
      q.options.forEach(function (o) {
        Object.keys(o.ax || {}).forEach(function (k) { m[k] = Math.max(m[k] || 0, o.ax[k]); });
      });
      Object.keys(m).forEach(function (k) { maxAx[k] = (maxAx[k] || 0) + m[k]; });
    });
    var axes = Q.axes.map(function (a) {
      var v = ax[a.id] || 0;
      var pct = maxAx[a.id] ? Math.round((v / maxAx[a.id]) * 100) : 0;
      return { id: a.id, name_ar: a.name_ar, pct: Math.max(4, Math.min(100, pct)) };
    });
    return { profile: Q.profiles[best], key: best, axes: axes };
  }

  function renderResult(res) {
    resultEl.innerHTML = '';
    resultEl.hidden = false;

    var head = el('div', 'card sq-res');
    head.appendChild(el('p', 'small muted', T('sq_result')));
    head.appendChild(el('h2', 'sq-name', res.profile.name_ar));
    var champ = el('p', 'sq-champ');
    champ.appendChild(document.createTextNode(T('sq_closest') + ' '));
    var a = el('a', '', res.profile.champ_ar);
    a.href = '/champions/' + res.profile.slug;
    champ.appendChild(a);
    head.appendChild(champ);
    head.appendChild(el('p', '', res.profile.desc_ar));

    var bars = el('div', 'sq-bars');
    res.axes.forEach(function (x) {
      var row = el('div', 'sq-bar');
      row.appendChild(el('span', 'sq-bar-l', x.name_ar));
      var track = el('span', 'sq-track');
      var fill = el('i', 'sq-fill');
      fill.style.width = x.pct + '%';
      track.appendChild(fill);
      row.appendChild(track);
      row.appendChild(el('span', 'sq-pct', x.pct + '%'));
      bars.appendChild(row);
    });
    head.appendChild(bars);

    var acts = el('p', 'sq-acts');
    var p1 = el('a', 'btn btn-primary', T('sq_play'));
    p1.href = '/champions/play';
    acts.appendChild(p1);
    var p2 = el('a', 'btn btn-ghost', T('sq_again'));
    p2.href = '/style';
    acts.appendChild(p2);
    head.appendChild(acts);
    resultEl.appendChild(head);

    var cardWrap = el('div', 'card sq-card');
    cardWrap.appendChild(el('h3', '', T('sq_card')));
    var prev = el('img', 'sq-prev');
    prev.alt = res.profile.name_ar;
    cardWrap.appendChild(prev);
    var btns = el('p', 'sq-acts');
    var dl = el('a', 'btn btn-primary', T('sq_download'));
    btns.appendChild(dl);
    var sh = el('button', 'btn btn-ghost', T('sq_share'));
    sh.type = 'button';
    btns.appendChild(sh);
    cardWrap.appendChild(btns);
    cardWrap.appendChild(el('p', 'small muted', T('sq_cardnote')));
    resultEl.appendChild(cardWrap);

    var url = drawCard(res);
    prev.src = url;
    dl.href = url;
    dl.setAttribute('download', 'style-' + res.key + '.jpg');
    sh.addEventListener('click', function () {
      if (!navigator.canShare) { dl.click(); return; }
      var blob = dataURLtoBlob(url);
      var mime = blob.type || 'image/jpeg';
      var file = new File([blob], 'style.' + (mime === 'image/png' ? 'png' : 'jpg'), { type: mime });
      if (navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: T('sq_card'), text: res.profile.name_ar }).catch(function () {});
      } else {
        dl.click();
      }
    });

    resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function dataURLtoBlob(u) {
    var parts = u.split(',');
    var bin = atob(parts[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: /^data:image\/png/.test(u) ? 'image/png' : 'image/jpeg' });
  }

  function wrap(g, text, maxW) {
    var words = String(text).split(' ');
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var t = line ? line + ' ' + words[i] : words[i];
      if (g.measureText(t).width > maxW && line) { lines.push(line); line = words[i]; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }

  function drawCard(res) {
    var W = 1080, H = 1350;
    var c = canvas || document.createElement('canvas');
    c.width = W; c.height = H;
    var g = c.getContext('2d');
    var FONT = '"Segoe UI","Noto Sans Arabic",Tahoma,Arial,sans-serif';

    var grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#0a171d');
    grd.addColorStop(0.55, '#0e2129');
    grd.addColorStop(1, '#0a171d');
    g.fillStyle = grd;
    g.fillRect(0, 0, W, H);

    g.strokeStyle = '#1f4451';
    g.lineWidth = 4;
    g.strokeRect(40, 40, W - 80, H - 80);

    /* شعار بسيط: مربعين */
    g.fillStyle = '#0f5c4a';
    g.fillRect(90, 90, 46, 46);
    g.fillStyle = '#e0b552';
    g.fillRect(140, 140, 46, 46);

    g.direction = 'rtl';
    g.textAlign = 'right';
    g.textBaseline = 'alphabetic';

    g.fillStyle = '#a9c0c9';
    g.font = '600 40px ' + FONT;
    g.fillText('شطرنج برو', W - 90, 140);

    g.fillStyle = '#e0b552';
    g.font = '700 42px ' + FONT;
    g.fillText('بصمة أسلوبك', W - 90, 200);

    g.fillStyle = '#eef6f8';
    g.font = '700 96px ' + FONT;
    g.fillText(res.profile.name_ar, W - 90, 340);

    g.fillStyle = '#a9c0c9';
    g.font = '500 44px ' + FONT;
    g.fillText('أقرب أسلوب ليك: ' + res.profile.champ_ar, W - 90, 420);

    /* البارات */
    var y = 520;
    var trackW = 620;
    var trackX = W - 90 - trackW;
    res.axes.forEach(function (x) {
      g.fillStyle = '#eef6f8';
      g.font = '600 38px ' + FONT;
      g.textAlign = 'right';
      g.fillText(x.name_ar, W - 90, y);
      g.textAlign = 'left';
      g.fillStyle = '#e0b552';
      g.font = '700 38px ' + FONT;
      g.fillText(x.pct + '%', 90, y);
      g.fillStyle = '#16323d';
      g.fillRect(trackX, y + 20, trackW, 22);
      g.fillStyle = '#1b8a6b';
      g.fillRect(trackX + trackW - (trackW * x.pct) / 100, y + 20, (trackW * x.pct) / 100, 22);
      y += 108;
    });

    /* الوصف */
    g.textAlign = 'right';
    g.fillStyle = '#a9c0c9';
    g.font = '400 36px ' + FONT;
    var lines = wrap(g, res.profile.desc_ar, W - 220).slice(0, 6);
    var dy = y + 40;
    lines.forEach(function (ln) {
      g.fillText(ln, W - 90, dy);
      dy += 58;
    });

    /* الفوتر */
    g.strokeStyle = '#1f4451';
    g.beginPath();
    g.moveTo(90, H - 170);
    g.lineTo(W - 90, H - 170);
    g.stroke();

    g.fillStyle = '#e0b552';
    g.font = '700 36px ' + FONT;
    g.textAlign = 'right';
    g.fillText('اعرف أسلوبك في 5 أسئلة', W - 90, H - 110);

    g.fillStyle = '#a9c0c9';
    g.font = '500 32px ' + FONT;
    g.textAlign = 'left';
    g.direction = 'ltr';
    g.fillText('mawso3at-alshatranj.pages.dev', 90, H - 110);

    try { return c.toDataURL('image/jpeg', 0.92); } catch (e) { return c.toDataURL('image/png'); }
  }

  renderQuestions();
  updateSubmit();
  if (submitBtn) submitBtn.addEventListener('click', function () {
    var done = 0;
    for (var i = 0; i < Q.questions.length; i++) if (answers[i] !== undefined) done++;
    if (done < Q.questions.length) return;
    renderResult(compute());
  });

  window.__styleRelang = function () { updateSubmit(); };
})();
