/* level.js — حاسبة المستوى: 6 أسئلة قصيرة → مستوى تقريبي + مسار مقترح. */
(function () {
  'use strict';
  var root = document.getElementById('lvRoot');
  if (!root) return;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);

  var Q = EN ? [
    { q: 'How many squares are on a chessboard?', a: ['48', '64', '72', '100'], c: 1, d: 1 },
    { q: 'How does the bishop move?', a: ['Only on diagonals', 'On ranks and files', 'In an L shape', 'One square in any direction'], c: 0, d: 1 },
    { q: 'What is the move called when the rook jumps beside the king and the king moves two squares?', a: ['Castling', 'En passant', 'Promotion', 'Capturing'], c: 1, d: 2 },
    { q: 'Which piece is the strongest in terms of movement?', a: ['Rook', 'Bishop', 'Queen', 'Knight'], c: 2, d: 1 },
    { q: 'The king is in check, and there is no move that stops the check, no escape square, and no piece that can be captured. What is this called?', a: ['Stalemate', 'Checkmate', 'Draw', 'Replay'], c: 1, d: 2 },
    { q: 'What does a fork mean in chess?', a: ['A piece attacking two pieces at once', 'Two pawns side by side', 'A trade of pieces', 'Surrounding the king'], c: 0, d: 2 },
    { q: 'What is the difference between stalemate and checkmate?', a: ['There is no difference', 'Stalemate is a draw: no legal moves and the king is not in check', 'Stalemate is a loss', 'Stalemate happens only in endings'], c: 1, d: 3 },
    { q: 'What is the approximate value of a rook compared with a knight?', a: ['The rook is worth more (5 against 3)', 'The knight is worth more', 'They are equal', 'The rook is worth less'], c: 0, d: 2 },
    { q: 'In a king-and-pawn ending, what does the opposition give?', a: ['The advantage to the king standing opposite the enemy king', 'An immediate draw', 'An extra pawn', 'Checkmate'], c: 0, d: 3 },
    { q: 'Why do we develop the knight and bishop early in the opening?', a: ['For the look of the board', 'So they join the game and protect the king before castling', 'So they can take a pawn', 'Development does not matter'], c: 1, d: 2 },
    { q: 'What marks a good opening?', a: ['Control of the centre, piece development, and early castling', 'Moving the queen in the first two moves', 'Moving a rook early', 'There are no rules'], c: 0, d: 3 },
    { q: 'If you have a hanging piece that is not protected, what is the safest reply?', a: ['Leave it', 'Protect it or move it', 'Move the king', 'Castle'], c: 1, d: 1 }
  ] : [
    { q: 'كم مربع في رقعة الشطرنج؟', a: ['48', '64', '72', '100'], c: 1, d: 1 },
    { q: 'الفيل بيتحرك إزاي؟', a: ['على الأقطار بس', 'على الخطوط الأفقية والرأسية', 'حركة L', 'مربع واحد أي اتجاه'], c: 0, d: 1 },
    { q: 'النقلة اللي بيقفز فيها الرخ جنب الملك وبيتحرك الملك مربعين اسمها إيه؟', a: ['التبييت', 'التقليع', 'الترقية', 'الأخذ بالتجاوز'], c: 1, d: 2 },
    { q: 'إيه أقوى قطعة في الشطرنج من ناحية الحركة؟', a: ['الرخ', 'الفيل', 'الوزير', 'الحصان'], c: 2, d: 1 },
    { q: 'الملك في كش، ومفيش نقلة تمنع الكش ولا مربع يهرب ولا قطعة تتاخد — الوضع اسمه إيه؟', a: ['ستالميت', 'كش مات', 'تعادل', 'إعادة'], c: 1, d: 2 },
    { q: '«الشوكة» في الشطرنج معناها إيه؟', a: ['قطعة بتهدد قطعتين في نفس الوقت', 'بيدقين جنب بعض', 'تبادل قطع', 'حصار الملك'], c: 0, d: 2 },
    { q: 'الفرق بين الستالميت وكش المات؟', a: ['مفيش فرق', 'الستالميت تعادل: مفيش نقلات قانونية والملك مش في كش', 'الستالميت خسارة', 'الستالميت في النهايات بس'], c: 1, d: 3 },
    { q: 'القيمة التقريبية للرخ مقارنة بالحصان؟', a: ['الرخ أغلى (5 مقابل 3)', 'الحصان أغلى', 'متساويين', 'الرخ أرخص'], c: 0, d: 2 },
    { q: 'في نهاية ملك وبيدق، «التقابل» (opposition) بيدي إيه؟', a: ['الأفضلية للملك اللي بيقف قصاد ملك الخصم', 'تعادل فوري', 'بيدق زيادة', 'كش مات'], c: 0, d: 3 },
    { q: 'ليه بنطوّر الحصان والفيل بدري في الافتتاح؟', a: ['عشان شكل اللوحة', 'عشان يشاركوا في اللعب ويحموا الملك قبل التقليع', 'عشان ياخدوا بيدق', 'مش مهم التطوير'], c: 1, d: 2 },
    { q: 'إيه اللي بيميّز الافتتاح الجيد؟', a: ['السيطرة على المركز وتطوير القطع والتقليع بدري', 'تحريك الوزير في أول نقلتين', 'تحريك الرخ بدري', 'مفيش قواعد'], c: 0, d: 3 },
    { q: 'لو عندك قطعة معلّقة (مش محمية)، أسلم حل إيه؟', a: ['تسيبها', 'تحميها أو تحركها', 'تحرّك الملك', 'تعمل تقليع'], c: 1, d: 1 }
  ];

  var LEVELS = EN ? [
    { min: 0, name: 'Beginner', elo: [400, 800], about: 'You are just starting, and this is a good time. Focus on the rules and how the pieces move.',
      path: [['/en/rules', 'Rules of chess'], ['/en/coords', 'Square trainer'], ['/en/puzzles', 'Easy puzzles'], ['/en/glossary', 'Glossary']] },
    { min: 2, name: 'Advanced beginner', elo: [800, 1100], about: 'You know the basics. Next: stop giving pieces away and spot one-move checks.',
      path: [['/en/puzzles', 'Puzzles'], ['/en/tactics', 'Tactics'], ['/en/rush', 'One-minute challenge'], ['/en/mistakes', 'Common mistakes']] },
    { min: 4, name: 'Intermediate', elo: [1100, 1400], about: 'A solid level. Learn the basic openings and read whole positions.',
      path: [['/en/openings', 'Openings'], ['/en/legends', 'Legendary games'], ['/en/analyze', 'Analyse your games'], ['/en/coach', 'Coach']] },
    { min: 5, name: 'Advanced', elo: [1400, 1700], about: 'Strong. Focus on middlegame plans and accurate endings.',
      path: [['/en/opening-tree', 'Opening tree'], ['/en/mate3', 'Mate in 3'], ['/en/replay', 'PGN viewer'], ['/en/analyze', 'Analysis']] },
    { min: 6, name: 'Expert', elo: [1700, 2000], about: 'Excellent. Review your games and work on endings.',
      path: [['/en/analyze', 'Analysis'], ['/en/mate3', 'Mate in 3'], ['/en/legends', 'Legendary games'], ['/en/books', 'Library']] }
  ] : [
    { min: 0, name: 'مبتدئ', elo: [400, 800], about: 'لسه في البداية — وده وقت ممتاز. ركّز على قواعد اللعب وشكل القطع وحركتها قبل أي حاجة تانية.',
      path: [['/rules', 'قواعد الشطرنج'], ['/coords', 'تدريب على المربعات'], ['/puzzles', 'ألغاز سهلة'], ['/glossary', 'مصطلحات']] },
    { min: 2, name: 'مبتدئ متقدم', elo: [800, 1100], about: 'عرفت الأساسيات. الخطوة الجاية: متخسروش قطع مجانًا وتشوف الكش في نقلة واحدة.',
      path: [['/puzzles', 'ألغاز'], ['/tactics', 'التكتيك'], ['/rush', 'تحدي الدقيقة'], ['/mistakes', 'أشهر الأخطاء']] },
    { min: 4, name: 'متوسط', elo: [1100, 1400], about: 'مستوى حلو. وقت إنك تتعلم الافتتاحيات الأساسية وتقرأ مواقف كاملة.',
      path: [['/openings', 'الافتتاحيات'], ['/legends', 'أدوار أسطورية'], ['/analyze', 'تحليل مبارياتك'], ['/coach', 'المدرّب العربي']] },
    { min: 5, name: 'متقدم', elo: [1400, 1700], about: 'قوي. هتركّز على الخطط في وسط اللعب والنهايات الدقيقة.',
      path: [['/opening-tree', 'شجرة الافتتاحيات'], ['/mate3', 'مات في 3'], ['/replay', 'عارض PGN'], ['/analyze', 'تحليل']] },
    { min: 6, name: 'خبير', elo: [1700, 2000], about: 'ممتاز. بقى عندك أساس متين — راجع مبارياتك بالتحليل واشتغل على النهايات.',
      path: [['/analyze', 'تحليل'], ['/mate3', 'مات في 3'], ['/legends', 'أدوار أساطير'], ['/books', 'المكتبة']] }
  ];

  var picks = [], idx = 0, score = 0, wScore = 0, wTotal = 0, answered = false;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function start() {
    picks = shuffle(Q.slice()).slice(0, 6);
    idx = 0; score = 0; wScore = 0;
    wTotal = picks.reduce(function (a, q) { return a + (q.d || 1); }, 0);
    render();
  }

  function render() {
    if (idx >= picks.length) return result();
    var q = picks[idx];
    answered = false;
    var h = '<p class="lv-prog"><span style="width:' + Math.round((idx / picks.length) * 100) + '%"></span></p>';
    h += '<p class="small muted">سؤال ' + (idx + 1) + ' من ' + picks.length + '</p>';
    h += '<h2 class="lv-q">' + q.q + '</h2><div class="lv-opts">';
    q.a.forEach(function (t, i) {
      h += '<button type="button" class="lv-opt" data-i="' + i + '">' + t + '</button>';
    });
    h += '</div><p class="lv-fb" id="lvFb" aria-live="polite"></p>';
    root.innerHTML = h;
    root.querySelectorAll('.lv-opt').forEach(function (b) {
      b.addEventListener('click', function () { pick(parseInt(b.getAttribute('data-i'), 10)); });
    });
  }

  function pick(i) {
    if (answered) return;
    answered = true;
    var q = picks[idx];
    var right = i === q.c;
    if (right) { score++; wScore += (q.d || 1); }
    root.querySelectorAll('.lv-opt').forEach(function (b, k) {
      b.disabled = true;
      if (k === q.c) b.classList.add('ok');
      else if (k === i) b.classList.add('bad');
    });
    var fb = document.getElementById('lvFb');
    fb.className = 'lv-fb ' + (right ? 'ok' : 'bad');
    fb.textContent = right ? 'صح ✓' : 'الإجابة الصح: ' + q.a[q.c];
    setTimeout(function () { idx++; render(); }, right ? 700 : 1500);
  }

  function result() {
    var lv = LEVELS[0];
    for (var i = 0; i < LEVELS.length; i++) if (score >= LEVELS[i].min) lv = LEVELS[i];
    var pct = wTotal ? wScore / wTotal : 0;
    var lo = lv.elo[0], hi = lv.elo[1];
    var est = Math.round((lo + (hi - lo) * pct) / 25) * 25;
    try { localStorage.setItem('sc_level', JSON.stringify({ score: score, level: lv.name, elo: est, at: Date.now() })); } catch (e) {}
    var links = lv.path.map(function (p) { return '<a class="btn btn-ghost" href="' + p[0] + '">' + p[1] + '</a>'; }).join(' ');
    root.innerHTML = '<div class="lv-res"><p class="small muted">نتيجتك: ' + score + ' من ' + picks.length + '</p>' +
      '<h2>مستواك التقريبي: ' + lv.name + '</h2>' +
      '<p class="lv-elo" style="font-size:1.2rem;margin:10px 0 4px">تقديرك التقريبي: حوالي <b>' + est + '</b> <span class="small muted">(مدى مستواك: ' + lo + '–' + hi + ')</span></p>' +
      '<p>' + lv.about + '</p>' +
      '<p class="small muted">الرقم ده تقدير من 6 أسئلة على معلوماتك، مش تقييم رسمي ومش من الاتحاد الدولي. لو عايز رقم أدق، العب مباريات على الموقع والتحليل هيوريك مستواك الحقيقي.</p>' +
      '<p style="margin-top:16px">' + links + '</p>' +
      '<p style="margin-top:16px"><a class="btn btn-primary" href="/plan">اعمل خطة دراسة على مقاسك</a></p>' +
      '<p style="margin-top:18px"><button class="btn btn-primary" type="button" id="lvAgain">جرّب تاني بأسئلة تانية</button></p></div>';
    document.getElementById('lvAgain').addEventListener('click', start);
  }

  start();
})();
