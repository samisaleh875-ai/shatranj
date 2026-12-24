/* paths.js — مسارات التعلّم: أربعة مسارات، كل واحد خطوات بالترتيب، والتقدّم محفوظ على الجهاز. */
(function () {
  'use strict';

  var KEY = 'sc.paths.v1';
  var box = document.getElementById('ptTracks');
  var locked = document.getElementById('ptLocked');
  var lockedNote = document.getElementById('ptLockedNote');
  var statusEl = document.getElementById('ptStatus');
  if (!box) return;

  var TRACKS = [
    {
      id: 'tactic',
      title: 'مسار التكتيك',
      desc: 'تبدأ بالقواعد السريعة، وبعدين تتعلم أنماط الكش والتكتيك، وتنهي بمراجعة أخطائك.',
      steps: [
        { t: 'القواعد في جلسة واحدة', d: 'لو لسه بتبدأ: قواعد الحركة والكش والتبييت.', href: '/rules' },
        { t: 'مدرّب الإحداثيات', d: 'اعرف المربعات بسرعة قبل أي حاجة تانية.', href: '/coords' },
        { t: 'ألغاز مصنّفة — سهل ومتوسط', d: 'ابدأ من لغز قريب من تقييمك، وخد تلميح واحد بس لو احتجت.', href: '/puzzles' },
        { t: 'أنماط التكتيك', d: 'شوكة، تعليق، تخليل، هجوم مكتشف.', href: '/tactics' },
        { t: 'كش مات في ٣ نقلات', d: 'تدريب على حساب النقلات القصيرة.', href: '/mate3' },
        { t: 'راجع مباراة خسرتها', d: 'شوف النقلة اللي كلّفتك، وحطها في دراساتي.', href: '/game-review' }
      ]
    },
    {
      id: 'strategy',
      title: 'مسار الاستراتيجية',
      desc: 'المبادئ العامة، الأخطاء الشائعة، وإزاي تقرا الافتتاحية كفكرة مش نقلات.',
      steps: [
        { t: 'مبادئ اللعب', d: 'المركز، تطوير القطع، أمان الملك.', href: '/rules' },
        { t: 'أخطاء شائعة', d: 'الأخطاء اللي بتتكرر في المباريات العادية.', href: '/mistakes' },
        { t: 'موسوعة الافتتاحيات', d: 'اقرا فكرة كل افتتاحية قبل ما تلعبها.', href: '/openings' },
        { t: 'شجرة الافتتاحيات', d: 'شوف التفرعات والامتدادات.', href: '/opening-tree' },
        { t: 'عارض الافتتاحيات', d: 'العب النقلات بنفسك وشوف اسم الموقف ورقم ECO.', href: '/opening-explorer' },
        { t: 'احفظ موقف في دراساتي', d: 'حافظ على المواقف اللي بتحب ترجع لها.', href: '/studies' }
      ]
    },
    {
      id: 'endgame',
      title: 'مسار النهايات',
      desc: 'أكتر جزء بيحدد نتيجة المباراة، وأكتر جزء بيتنسي في التدريب.',
      steps: [
        { t: 'موسوعة النهايات', d: 'أنواع النهايات وقواعدها.', href: '/endgames' },
        { t: 'مواقف مستحيلة', d: 'تمارين على مواقف صعبة ومفاجئة.', href: '/impossible' },
        { t: 'تدريب الألغاز على النهايات', d: 'اختار موضوع النهايات في الألغاز.', href: '/puzzles' },
        { t: 'راجع نهاية لعبتها', d: 'مراجعة مباراة بتبيّن أخطاء النهاية بوضوح.', href: '/game-review' },
        { t: 'المدرّب العربي', d: 'شرح مبسّط لما تلاقي صعوبة.', href: '/coach' }
      ]
    },
    {
      id: 'opening',
      title: 'مسار الافتتاحيات',
      desc: 'من مبادئ الافتتاح لحد اختيار افتتاحية تلعبها بثقة.',
      steps: [
        { t: 'مبادئ الافتتاح', d: 'ليه بنطوّر القطع وبنحتل المركز.', href: '/rules' },
        { t: 'موسوعة الافتتاحيات', d: 'الأسماء والأكواد والأفكار.', href: '/openings' },
        { t: 'شجرة الافتتاحيات', d: 'امتدادات كل افتتاحية.', href: '/opening-tree' },
        { t: 'عارض الافتتاحيات', d: 'جرّب النقلات وشوف الموقف.', href: '/opening-explorer' },
        { t: 'خمّن الافتتاح', d: 'اختبار سريع على الأسماء.', href: '/opening-quiz' },
        { t: 'المدرّب العربي', d: 'شرح عربي للخطة اللي بتلعبها.', href: '/coach' }
      ]
    }
  ];

  function readProgress() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { raw = null; }
    return raw && typeof raw === 'object' ? raw : {};
  }
  function writeProgress(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }

  function num(n) {
    try { return Number(n).toLocaleString('ar-EG-u-nu-latn'); } catch (e) { return String(n); }
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (typeof text === 'string') n.textContent = text;
    return n;
  }

  function render() {
    var prog = readProgress();
    box.innerHTML = '';
    var totalDone = 0, totalSteps = 0;

    TRACKS.forEach(function (track) {
      var card = el('article', 'pt-track');
      var head = el('div', 'pt-head');
      head.appendChild(el('h2', '', track.title));
      var done = 0;
      track.steps.forEach(function (s, i) { if (prog[track.id] && prog[track.id][i]) done++; });
      head.appendChild(el('span', 'pt-count', num(done) + ' من ' + num(track.steps.length)));
      card.appendChild(head);
      card.appendChild(el('p', 'small muted', track.desc));

      var bar = el('div', 'pt-bar');
      var fill = el('i');
      fill.style.width = Math.round(100 * done / track.steps.length) + '%';
      bar.appendChild(fill);
      card.appendChild(bar);

      var ol = el('ol', 'pt-steps');
      track.steps.forEach(function (s, i) {
        var li = el('li', 'pt-step' + (prog[track.id] && prog[track.id][i] ? ' done' : ''));
        var cb = el('input');
        cb.type = 'checkbox';
        cb.checked = !!(prog[track.id] && prog[track.id][i]);
        cb.setAttribute('aria-label', 'تم إنجاز: ' + s.t);
        cb.addEventListener('change', function () {
          var p = readProgress();
          if (!p[track.id]) p[track.id] = {};
          p[track.id][i] = cb.checked;
          writeProgress(p);
          render();
        });
        var body = el('div', 'pt-body');
        body.appendChild(el('b', '', s.t));
        body.appendChild(el('span', 'small muted', s.d));
        var a = el('a', '', 'افتح');
        a.href = s.href;
        body.appendChild(a);
        li.appendChild(cb);
        li.appendChild(body);
        ol.appendChild(li);
      });
      card.appendChild(ol);
      box.appendChild(card);
      totalDone += done;
      totalSteps += track.steps.length;
    });

    if (statusEl) {
      statusEl.textContent = 'خلصت ' + num(totalDone) + ' من ' + num(totalSteps) + ' خطوة في المسارات الأربعة.';
    }
  }

  function boot() {
    var ent = window.SCEntitlement;
    var ready = ent ? ent.ready() : Promise.resolve({ state: 'unknown' });
    ready.then(function (st) {
      if (st && st.state === 'vip') {
        if (locked) locked.hidden = true;
        if (lockedNote) lockedNote.hidden = true;
        render();
        return;
      }
      if (locked) locked.hidden = false;
      if (lockedNote) lockedNote.hidden = false;
      if (statusEl) statusEl.textContent = '';
      box.innerHTML = '';
    });
  }

  boot();
})();
