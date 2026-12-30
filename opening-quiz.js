/* opening-quiz.js — خمّن الافتتاح من أول 4 نقلات. */
(function () {
  'use strict';
  var root = document.getElementById('oqRoot');
  if (!root) return;
  var EN = (document.documentElement.getAttribute('data-force-lang') === 'en') || ((document.documentElement.lang || '').slice(0, 2) === 'en') || /^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
  function tx(ar, en) { return EN ? en : ar; }

  var OPENINGS = EN ? [
    { moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6', name: 'Sicilian Najdorf', player: 'Bobby Fischer', about: 'The best-known Sicilian line. Black plays ...a6 and builds play on the queenside.' },
    { moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5', name: 'Ruy Lopez', player: 'Jose Raul Capablanca', about: 'The bishop pressures the knight that defends e5. One of the oldest and deepest openings.' },
    { moves: '1.d4 d5 2.c4', name: "Queen's Gambit", player: 'Garry Kasparov', about: 'White offers the c-pawn in return for central control.' },
    { moves: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6', name: "King's Indian", player: 'Bobby Fischer', about: 'Black lets White build a centre and then strikes at it.' },
    { moves: '1.d4 d5 2.Nf3 Nf6 3.Bf4', name: 'London System', player: 'Magnus Carlsen', about: 'A simple setup: the bishop comes outside the pawn chain and the centre stays solid.' },
    { moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4', name: 'Italian Game', player: 'Paul Morphy', about: 'One of the oldest recorded openings, aimed at f7.' },
    { moves: '1.e4 c6 2.d4 d5', name: 'Caro-Kann', player: 'Anatoly Karpov', about: 'Black prepares ...d5 without shutting in the light-squared bishop.' },
    { moves: '1.e4 e6 2.d4 d5', name: 'French Defence', player: 'Tigran Petrosian', about: 'Black accepts a slightly closed game and later strikes on the queenside.' },
    { moves: '1.d4 Nf6 2.c4 e6 3.Nc3 Bb4', name: 'Nimzo-Indian', player: 'Garry Kasparov', about: 'The bishop pins the knight and unsettles White before development is finished.' },
    { moves: '1.d4 Nf6 2.c4 g6 3.Nc3 d5', name: 'Grunfeld', player: 'Garry Kasparov', about: 'Black challenges the centre from a distance with ...d5.' },
    { moves: '1.c4', name: 'English Opening', player: 'Mikhail Botvinnik', about: 'A quiet queenside start that avoids the best-known 1.e4 theory.' },
    { moves: '1.e4 d5', name: 'Scandinavian', player: 'Magnus Carlsen', about: 'Black challenges the centre at once and aims for quick development.' }
  ] : [
    { moves: '1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6', name: 'الصقلية — نايدورف', player: 'بوبي فيشر', about: 'أشهر فرع في الصقلية. الأسود بيلعب a6 بعدين ويبني هجوم على جناح الوزير.' },
    { moves: '1.e4 e5 2.Nf3 Nc6 3.Bb5', name: 'الافتتاح الإسباني (روي لوبيز)', player: 'خوسيه راؤول كابابلانكا', about: 'الفيل بيضغط على الحصان اللي بيحمي e5. من أقدم وأعمق الافتتاحيات.' },
    { moves: '1.d4 d5 2.c4', name: 'تقليع الوزير', player: 'غاري كاسباروف', about: 'الأبيض بيقدّم بيدق جناح الوزير مقابل السيطرة على المركز.' },
    { moves: '1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6', name: 'الهندي الملكي', player: 'بوبي فيشر', about: 'الأسود بيسيب الأبيض يبني المركز وبعدين بيهجم عليه.' },
    { moves: '1.d4 d5 2.Nf3 Nf6 3.Bf4', name: 'نظام لندن', player: 'ماجنوس كارلسن', about: 'بناء بسيط وسريع: الفيل بره السلسلة والمركز محكم.' },
    { moves: '1.e4 e5 2.Nf3 Nc6 3.Bc4', name: 'الافتتاح الإيطالي', player: 'بول مورفي', about: 'أقدم افتتاح مسجّل، وبيستهدف أضعف مربع عند الأسود: f7.' },
    { moves: '1.e4 c6 2.d4 d5', name: 'كارو-كان', player: 'أناتولي كاربوف', about: 'الأسود بيحضّر d5 من غير ما يقفل فيله، وده اللي بيميّزه عن الفرنسي.' },
    { moves: '1.e4 e6 2.d4 d5', name: 'الافتتاح الفرنسي', player: 'تيغران بتروسيان', about: 'الأسود بيقفل اللعب شوية وبعدين بيهجم على جناح الوزير.' },
    { moves: '1.d4 Nf6 2.c4 e6 3.Nc3 Bb4', name: 'النيمز الهندي', player: 'غاري كاسباروف', about: 'الفيل بيثبّت الحصان ويشتت الأبيض قبل ما يكمّل.' },
    { moves: '1.d4 Nf6 2.c4 g6 3.Nc3 d5', name: 'الجرونفيلد', player: 'غاري كاسباروف', about: 'الأسود بيضرب المركز من بعيد ببيدق d5.' },
    { moves: '1.c4', name: 'الافتتاح الإنجليزي', player: 'ميخائيل بوتفينيك', about: 'بداية هادية بجناح الوزير، بتبعد عن نظريات e4 المعروفة.' },
    { moves: '1.e4 d5', name: 'الاسكندنافي', player: 'ماجنوس كارلسن', about: 'الأسود بياخد البيدق فورًا وبيتخلى عن المركز مقابل تطوير سريع.' }
  ];

  var picked = null, answered = false, score = 0, round = 0, TOTAL = 6;

  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  function next() {
    if (round >= TOTAL) return done();
    round++;
    answered = false;
    picked = shuffle(OPENINGS.slice()).slice(0, 3);
    var right = picked[Math.floor(Math.random() * 3)];
    picked.right = right;
    var h = '<p class="oq-prog"><span style="width:' + Math.round(((round - 1) / TOTAL) * 100) + '%"></span></p>';
    h += '<p class="small muted">' + tx('سؤال ', 'Question ') + round + tx(' من ', ' of ') + TOTAL + tx(' · النتيجة: ', ' · Score: ') + score + '</p>';
    h += '<p class="oq-moves" dir="ltr">' + right.moves + '</p>';
    h += '<p class="small muted">' + tx('دي أول نقلات الافتتاح. تعرفه؟', 'These are the opening moves. Do you recognise it?') + '</p><div class="lv-opts">';
    shuffle(picked.slice()).forEach(function (o) {
      h += '<button type="button" class="lv-opt" data-n="' + o.name + '">' + o.name + '</button>';
    });
    h += '</div><p class="lv-fb" id="oqFb" aria-live="polite"></p>';
    root.innerHTML = h;
    root.querySelectorAll('.lv-opt').forEach(function (b) {
      b.addEventListener('click', function () { answer(b); });
    });
  }

  function answer(btn) {
    if (answered) return;
    answered = true;
    var right = picked.right;
    var ok = btn.getAttribute('data-n') === right.name;
    if (ok) score++;
    root.querySelectorAll('.lv-opt').forEach(function (b) {
      b.disabled = true;
      if (b.getAttribute('data-n') === right.name) b.classList.add('ok');
      else if (b === btn) b.classList.add('bad');
    });
    var fb = document.getElementById('oqFb');
    fb.className = 'lv-fb ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = (ok ? tx('صح ✓ ', 'Correct. ') : tx('الإجابة: ', 'Answer: ') + right.name + '. ') +
      '<br><span class="small muted">' + right.about + tx(' · أشهر اللي لعبوه: ', ' · Famous player: ') + '<b>' + right.player + '</b></span>';
    setTimeout(next, ok ? 1600 : 2600);
  }

  function done() {
    var msg = score >= 5 ? tx('ما شاء الله، عندك مكتبة افتتاحيات في دماغك.', 'You know these openings well.') :
      score >= 3 ? tx('مستوى حلو — تعرف أشهر الافتتاحيات وبتفرّق بينها.', 'Good. You can tell the main openings apart.') :
      tx('لسه في البداية، وده طبيعي. جرّب صفحة الافتتاحيات وهتلاقي الفرق واضح.', 'This is a normal start. The openings pages will make the difference clearer.');
    root.innerHTML = '<div class="lv-res"><h2>' + tx('نتيجتك: ', 'Your score: ') + score + tx(' من ', ' of ') + TOTAL + '</h2><p>' + msg + '</p>' +
      '<p style="margin-top:16px"><a class="btn btn-ghost" href="' + (EN ? '/en/openings' : '/openings') + '">' + tx('الافتتاحيات', 'Openings') + '</a> <a class="btn btn-ghost" href="' + (EN ? '/en/opening-tree' : '/opening-tree') + '">' + tx('شجرة الافتتاحيات', 'Opening tree') + '</a> <a class="btn btn-ghost" href="' + (EN ? '/en/openings-stats' : '/openings-stats') + '">' + tx('إحصائيات الافتتاحيات', 'Opening stats') + '</a></p>' +
      '<p style="margin-top:18px"><button class="btn btn-primary" type="button" id="oqAgain">' + tx('جرّب تاني', 'Try again') + '</button></p></div>';
    document.getElementById('oqAgain').addEventListener('click', function () { score = 0; round = 0; next(); });
  }

  next();
})();
