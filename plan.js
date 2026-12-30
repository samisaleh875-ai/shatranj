/* خطة تدريب أسبوعية — تتولّد من مستواك ووقتك، وبتوصل بأدوات الموقع نفسها. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  if (!$('plDays')) return;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function L(ar, en) { return EN ? en : ar; }
  function siteRoot() {
    var p = location.pathname || '/';
    if (p === '/shatranj' || p.indexOf('/shatranj/') === 0) return '/shatranj';
    return '';
  }
  function U(u) {
    var path = u || '/';
    if (path === '/shatranj' || path.indexOf('/shatranj/') === 0) path = path.slice('/shatranj'.length) || '/';
    if (path.charAt(0) !== '/') path = '/' + path;
    return siteRoot() + (EN ? '/en' : '') + path;
  }

  var LEVELS = {
    beginner: { ar: 'مبتدئ', en: 'Beginner', w: { tac: 0.35, end: 0.20, opn: 0.15, play: 0.30 } },
    mid: { ar: 'متوسط', en: 'Intermediate', w: { tac: 0.30, end: 0.25, opn: 0.20, play: 0.25 } },
    adv: { ar: 'متقدم', en: 'Advanced', w: { tac: 0.25, end: 0.30, opn: 0.20, play: 0.25 } }
  };

  var ACT = {
    tac: { t: 'تكتيكات', te: 'Tactics', d: 'ألغاز وتكتيكات بمؤقت: الهدف دقة عالية مش سرعة.', de: 'Timed puzzles and tactics: the goal is accuracy, not speed.', u: '/tactics', l: 'افتح التكتيكات', le: 'Open tactics' },
    tac2: { t: 'كش مات في 3', te: 'Mate in 3', d: 'أنماط المات السريعة: كل موقف لازم تخلصه قبل ما الوقت يخلص.', de: 'Quick mate patterns: every position has to be finished before the clock runs out.', u: '/mate3', l: 'افتح كش مات في 3', le: 'Open mate in 3' },
    end: { t: 'نهايات', te: 'Endgames', d: 'نهايات أساسية بالأداة: بيدق وملك، رخ وبيدق، ثم نهايات عملية.', de: 'Core endgames with the tool: king and pawn, rook and pawn, then practical endgames.', u: '/endgames', l: 'افتح النهايات', le: 'Open endgames' },
    opn: { t: 'افتتاحيات', te: 'Openings', d: 'شجرة الافتتاحيات: خط واحد لكل لون، من غير حفظ أعمى.', de: 'The opening tree: one line for each colour, with no blind memorising.', u: '/opening-tree', l: 'افتح الشجرة', le: 'Open the tree' },
    play: { t: 'لعب مباراة', te: 'Play a game', d: 'مباراة كاملة بساعة حقيقية، تركيز كامل ومن غير تراجع.', de: 'A full game on a real clock, full focus, no takebacks.', u: '/clock', l: 'افتح الساعة', le: 'Open the clock' },
    ana: { t: 'تحليل مباراة', te: 'Review a game', d: 'راجع مباراتك: الأول من غير محرك، وبعدين شوف الأخطاء.', de: 'Review your game: first without an engine, then look at the mistakes.', u: '/game-review', l: 'افتح مراجعة مباراة', le: 'Open game review' },
    rep: { t: 'مراجعة الأسبوع', te: 'Weekly review', d: 'شوف أخطاءك المتكررة واكتب حاجة واحدة تتغيّر الأسبوع الجاي.', de: 'Look at your repeated mistakes and write down one thing to change next week.', u: '/mistakes', l: 'أخطاء شائعة', le: 'Common mistakes' },
    coords: { t: 'إحداثيات', te: 'Coordinates', d: 'تسخين 5 دقايق على أسماء المربعات قبل أي حاجة.', de: 'A five-minute warm-up on square names before anything else.', u: '/coords', l: 'افتح الإحداثيات', le: 'Open coordinates' }
  };

  var PLAN = {
    2: [['tac', 'play'], ['end', 'opn']],
    3: [['tac', 'play'], ['end', 'ana'], ['opn', 'play']],
    4: [['tac', 'play'], ['end'], ['opn', 'ana'], ['tac', 'play']],
    5: [['tac', 'play'], ['end'], ['opn', 'ana'], ['tac2', 'end'], ['opn', 'play']],
    6: [['tac', 'play'], ['end'], ['opn', 'ana'], ['tac2', 'play'], ['end', 'ana'], ['opn', 'play']],
    7: [['tac', 'play'], ['end'], ['opn', 'ana'], ['tac2', 'play'], ['end', 'ana'], ['opn', 'play'], ['rep']]
  };

  var DAYS = L(['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'],
    ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']);

  var AR = '0123456789';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (c) { return AR.charAt(+c); }); }
  function daysWord(n) {
    if (EN) return n + (n === 1 ? ' day' : ' days');
    if (n === 2) return 'يومين';
    if (n >= 3 && n <= 10) return arNum(n) + ' أيام';
    return arNum(n) + ' يومًا';
  }
  function minWord(n) {
    if (EN) return n + (n === 1 ? ' minute' : ' minutes');
    if (n === 2) return 'دقيقتين';
    if (n >= 3 && n <= 10) return arNum(n) + ' دقائق';
    return arNum(n) + ' دقيقة';
  }

  // نتيجة اختبار المستوى (level.js) بتغذّي الخطة: أعلى مستوى بياخد الأحدث بين الاختبار والاختيار اليدوي.
  var TEST_LVL = { '\u0645\u0628\u062a\u062f\u0626': 'beginner', '\u0645\u0628\u062a\u062f\u0626 \u0645\u062a\u0642\u062f\u0645': 'mid', '\u0645\u062a\u0648\u0633\u0637': 'mid', '\u0645\u062a\u0642\u062f\u0645': 'adv', '\u062e\u0628\u064a\u0631': 'adv' };

  function readState() {
    var lvl = 'mid', mins = 30, days = 4, fromTest = false;
    try {
      var s = JSON.parse(localStorage.getItem('sc_plan') || 'null');
      if (s) { lvl = s.lvl || lvl; mins = s.mins || mins; days = s.days || days; }
      var t = JSON.parse(localStorage.getItem('sc_level') || 'null');
      if (t && t.level && TEST_LVL[t.level]) {
        var tAt = +t.at || 0;
        var sAt = s ? (+s.at || 0) : -1;
        if (tAt > sAt) { lvl = TEST_LVL[t.level]; fromTest = true; }
      }
    } catch (e) {}
    return { lvl: lvl, mins: mins, days: days, fromTest: fromTest };
  }

  function saveState(st) {
    try { localStorage.setItem('sc_plan', JSON.stringify({ lvl: st.lvl, mins: st.mins, days: st.days, at: Date.now() })); } catch (e) {}
  }

  function round5(v) { return Math.max(10, Math.round(v / 5) * 5); }

  function build(st) {
    var patt = PLAN[st.days] || PLAN[4];
    var rows = [];
    var total = 0, playMin = 0;
    for (var i = 0; i < patt.length; i++) {
      var blocks = patt[i];
      var per = round5(st.mins / blocks.length);
      var items = [];
      for (var j = 0; j < blocks.length; j++) {
        var key = blocks[j];
        var a = ACT[key];
        var m = per;
        if (blocks.length === 1) m = Math.max(10, Math.round(st.mins / 5) * 5);
        items.push({ key: key, t: a.t, te: a.te, d: a.d, de: a.de, u: a.u, l: a.l, le: a.le, m: m });
        total += m;
        if (key === 'play') playMin += m;
      }
      rows.push({ day: DAYS[i % 7], items: items });
    }
    return { rows: rows, total: total, play: playMin };
  }

  function render() {
    var st = { lvl: $('plLevel').value, mins: +$('plMins').value, days: +$('plDays').value };
    var plan = build(st);
    var w = LEVELS[st.lvl].w;
    var html = '';
    if (EN) {
      html += '<p class="pl-sum"><b>' + LEVELS[st.lvl].en + '</b> plan — ' + daysWord(plan.rows.length) +
        ' a week, about <b>' + minWord(plan.total) + '</b> of training, including <b>' + minWord(plan.play) +
        '</b> of real play.</p>';
    } else {
      html += '<p class="pl-sum">خطة <b>' + LEVELS[st.lvl].ar + '</b> — ' + daysWord(plan.rows.length) +
        ' في الأسبوع، حوالي <b>' + minWord(plan.total) + '</b> تدريب، منها <b>' + minWord(plan.play) +
        '</b> لعب حقيقي.</p>';
    }
    if (fromTest) {
      html += '<p class="small muted pl-fromtest">' + (EN
        ? 'Your level test set this plan (' + LEVELS[st.lvl].en + '). Change it from the list above whenever you like.'
        : 'الخطة دي متظبطة على نتيجة اختبار المستوى: <b>' + LEVELS[st.lvl].ar + '</b>. غيّرها من القائمة فوق وقت ما تحب.') + '</p>';
    }
    html += '<div class="pl-grid">';
    for (var i = 0; i < plan.rows.length; i++) {
      var r = plan.rows[i];
      html += '<article class="pl-day"><h3>' + r.day + '</h3><ul>';
      for (var j = 0; j < r.items.length; j++) {
        var it = r.items[j];
        html += '<li><span class="pl-min">' + arNum(it.m) + (EN ? ' min' : ' د') + '</span> <b>' +
          (EN ? it.te : it.t) + '</b> — ' + (EN ? it.de : it.d) +
          ' <a href="' + U(it.u) + '">' + (EN ? it.le : it.l) + '</a></li>';
      }
      html += '</ul></article>';
    }
    html += '</div>';
    if (EN) {
      html += '<p class="small muted pl-note">The weights behind this plan: tactics ' + Math.round(w.tac * 100) +
        '%, endgames ' + Math.round(w.end * 100) + '%, openings ' + Math.round(w.opn * 100) +
        '%, play and review ' + Math.round(w.play * 100) + '%. If you have less time, cut days before you cut session time.</p>';
    } else {
      html += '<p class="small muted pl-note">الأوزان اللي بنت الخطة: تكتيك ' + Math.round(w.tac * 100) +
        '٪، نهايات ' + Math.round(w.end * 100) + '٪، افتتاحيات ' + Math.round(w.opn * 100) +
        '٪، لعب وتحليل ' + Math.round(w.play * 100) + '٪. لو عندك وقت أقل، قلّل الأيام قبل ما تقلّل وقت الجلسة.</p>';
    }
    $('plOut').innerHTML = html;
    $('plPrint').hidden = false;
  }

  function userChange() {
    fromTest = false;
    render();
    saveState({ lvl: $('plLevel').value, mins: +$('plMins').value, days: +$('plDays').value });
  }
  $('plLevel').addEventListener('change', userChange);
  $('plMins').addEventListener('change', userChange);
  $('plDays').addEventListener('change', userChange);
  $('plPrint').addEventListener('click', function () { window.print(); });

  var st = readState();
  var fromTest = st.fromTest;
  $('plLevel').value = st.lvl;
  $('plMins').value = String(st.mins);
  $('plDays').value = String(st.days);
  render();
})();
