/* paths.js — مسارات التعلّم: أربعة مسارات، كل واحد خطوات بالترتيب، والتقدّم محفوظ على الجهاز. */
(function () {
  'use strict';

  var KEY = 'sc.paths.v1';
  var box = document.getElementById('ptTracks');
  var locked = document.getElementById('ptLocked');
  var lockedNote = document.getElementById('ptLockedNote');
  var statusEl = document.getElementById('ptStatus');
  if (!box) return;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  function siteRoot() {
    var p = location.pathname || '/';
    if (p === '/shatranj' || p.indexOf('/shatranj/') === 0) return '/shatranj';
    return '';
  }
  function hrefOf(path) {
    var clean = path || '/';
    if (clean === '/shatranj' || clean.indexOf('/shatranj/') === 0) clean = clean.slice('/shatranj'.length) || '/';
    if (!EN) return siteRoot() + clean;
    if (clean === '/studies' || clean === '/motifs') return clean === '/motifs' ? siteRoot() + '/en/motifs' : siteRoot() + '/studies';
    return siteRoot() + '/en' + clean;
  }

  var TRACKS_AR = [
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

  var TRACKS_EN = [
    {
      id: 'tactic',
      title: 'Tactics track',
      desc: 'Start with the quick rules, then learn check and tactic patterns, and finish by reviewing your mistakes.',
      steps: [
        { t: 'Rules in one session', d: 'If you are just starting: piece moves, check and castling.', href: '/rules' },
        { t: 'Coordinate trainer', d: 'Learn the squares quickly before anything else.', href: '/coords' },
        { t: 'Rated puzzles — easy and medium', d: 'Start from a puzzle near your rating, and take one hint only if you need it.', href: '/puzzles' },
        { t: 'Tactical motifs', d: 'Fork, pin, skewer and discovered attack.', href: '/motifs' },
        { t: 'Mate in 3', d: 'Practice calculating short combinations.', href: '/mate3' },
        { t: 'Review a game you lost', d: 'Find the move that cost you the game and save it in Studies.', href: '/game-review' }
      ]
    },
    {
      id: 'strategy',
      title: 'Strategy track',
      desc: 'General principles, common mistakes, and how to read an opening as an idea rather than a list of moves.',
      steps: [
        { t: 'Playing principles', d: 'The centre, piece development and king safety.', href: '/rules' },
        { t: 'Common mistakes', d: 'Errors that repeat in ordinary games.', href: '/mistakes' },
        { t: 'Openings encyclopedia', d: 'Read the idea of each opening before you play it.', href: '/openings' },
        { t: 'Opening tree', d: 'See the branches and continuations.', href: '/opening-tree' },
        { t: 'Opening explorer', d: 'Play the moves yourself and see the position name and ECO code.', href: '/opening-explorer' },
        { t: 'Save a position in Studies', d: 'Keep the positions you want to revisit.', href: '/studies' }
      ]
    },
    {
      id: 'endgame',
      title: 'Endgame track',
      desc: 'The phase that most often decides the game, and the one most often skipped in training.',
      steps: [
        { t: 'Endgame encyclopedia', d: 'Endgame types and their rules.', href: '/endgames' },
        { t: 'Impossible positions', d: 'Practice on hard and surprising positions.', href: '/impossible' },
        { t: 'Endgame puzzle training', d: 'Choose the endgame theme in puzzles.', href: '/puzzles' },
        { t: 'Review an ending you played', d: 'A game review shows endgame mistakes clearly.', href: '/game-review' },
        { t: 'The coach', d: 'A simple explanation when you get stuck.', href: '/coach' }
      ]
    },
    {
      id: 'opening',
      title: 'Opening track',
      desc: 'From opening principles to choosing an opening you can play with confidence.',
      steps: [
        { t: 'Opening principles', d: 'Why we develop pieces and occupy the centre.', href: '/rules' },
        { t: 'Openings encyclopedia', d: 'Names, codes and ideas.', href: '/openings' },
        { t: 'Opening tree', d: 'Continuations of each opening.', href: '/opening-tree' },
        { t: 'Opening explorer', d: 'Try the moves and see the position.', href: '/opening-explorer' },
        { t: 'Guess the opening', d: 'A quick quiz on opening names.', href: '/opening-quiz' },
        { t: 'The coach', d: 'A short explanation of the plan you are playing.', href: '/coach' }
      ]
    }
  ];

  var TRACKS = (EN ? TRACKS_EN : TRACKS_AR).map(function (track) {
    return {
      id: track.id,
      title: track.title,
      desc: track.desc,
      steps: track.steps.map(function (s) {
        return { t: s.t, d: s.d, href: hrefOf(s.href) };
      })
    };
  });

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
      head.appendChild(el('span', 'pt-count', num(done) + L(' من ', ' of ') + num(track.steps.length)));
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
        cb.setAttribute('aria-label', L('تم إنجاز: ', 'Completed: ') + s.t);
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
        var a = el('a', '', L('افتح', 'Open'));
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
      statusEl.textContent = L('أكملت ', 'You completed ') + num(totalDone) + L(' من ', ' of ') + num(totalSteps) + L(' خطوة في المسارات الأربعة.', ' steps across the four tracks.');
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
