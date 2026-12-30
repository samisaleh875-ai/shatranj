/* pagelang.js — ترجمة النصوص اللي بتتولد من الجافاسكريبت أو اللي جوها وسوم.
   بتشتغل مع app.js: أول ما اللغة تبقى en بنستبدل النص، ولما ترجع عربي بنرجّع الأصل. */
(function () {
  'use strict';
  var MAP = {
    'مستويات الألغاز':'Puzzle levels','مسار المستويات':'Level path',
    'تدريب التصوّر':'Visualisation trainer','إحصائياتي':'My stats','مولّد القرعة':'Pairing generator',
    'قوانين الشطرنج':'Laws of Chess','شطرنج 960 والأنواع':'Chess960 and variants','شطرنج ٩٦٠ والأنواع':'Chess960 and variants',
    'أوراق الدراسة':'Study sheets','عارض الافتتاحيات':'Opening explorer','مدرّب الافتتاحيات':'Opening trainer',
    'مدرب الألغاز':'Puzzle trainer','دروس فيديو':'Video lessons','آراء واقتراحات':'Feedback and suggestions',
    'الأنماط التكتيكية':'Tactical Motifs','١٦ نمطًا مع تدريبات':'16 motifs plus drills',
    'أنماط الكش مات':'Checkmate Patterns','شبكات المات الأشهر خطوة بخطوة':'Classic mating nets, step by step',
    'تكرار متباعد لحفظ الخطوط':'Spaced repetition for opening lines',
    'موسوعة النهايات':'Endgames','ضد ستوكفيش وجداول النهايات':'Vs Stockfish and tablebases',
    'تخيّل الرقعة دون النظر إليها':'Visualise the board without looking',
    'محرّر الرقعة والتحليل':'Board Editor & Analysis','حرّر الموقف وحلّله فورًا':'Edit a position and analyse it at once',
    'مولّد قرعة البطولات':'Tournament Pairing','نظام سويسري ودوري كامل':'Swiss and round-robin draws',
    'شطرنج ٩٦٠ وأنواع أخرى للعب':'Chess960 and other playable variants',
    'قوانين الشطرنج FIDE':'FIDE Laws of Chess','القوانين الرسمية بصياغة واضحة':'Official laws in clear language',
    'أوراق المذاكرة للطباعة':'Printable Study Sheets','أوراق جاهزة للطباعة والمراجعة':'Ready-to-print review sheets',
    'أقسام الموسوعة العالمية الجديدة':'New Global Encyclopedia Sections',
    'عشرة أقسام جديدة للتدريب والتحليل والقوانين، ظاهرة هنا مباشرة من أول زيارة.':'Ten new training, analysis, and rules sections, visible here on the first visit.',
    'الموسوعة الرقمية · الموجة ١–٣':'Digital encyclopedia · Wave 1–3',
    'الموسوعة الرقمية · الموجة ١–٤':'Digital encyclopedia · Wave 1–4',
    'رؤية الرقعة':'Board vision','إحداثيات ولون المربع ومسار الحصان':'Coordinates, square colour, and knight paths',
    'اندفاع الألغاز والسلسلة':'Puzzle rush and streak','ثلاث دقائق أو بقاء أو حياة واحدة':'Three minutes, survival, or one life',
    'حاسبة تقييم فيدي':'FIDE rating calculator','تغيّر التقييم وأداء البطولة':'Rating change and tournament performance',
    'حاسبة التقييم':'Rating calculator','الاندفاع والسلسلة':'Rush and streak',
    'فهرس الموسوعة':'Encyclopedia index','كل الدروس':'All lessons','موسوعة الافتتاحيات':'Openings encyclopedia',
    'التكتيكات':'Tactics','أبطال العالم':'World champions','أساطير الشطرنج':'Chess legends','تاريخ الشطرنج':'History of chess',
    'قواعد اللعب':'Rules of play','مصطلحات الشطرنج':'Chess glossary','الكتب والمكتبة':'Books and library',
    'المتحف':'Museum','البطولات':'Tournaments','أخبار الشطرنج':'Chess news','فيديو ودروس':'Videos and lessons',
    'خلفيات':'Wallpapers','الألغاز':'Puzzles','تحليل ومحرر الرقعة':'Analysis and board editor',
    'لغز اليوم':'Puzzle of the day','تعلّم من الصفر':'Learn from zero','خطة تدريب':'Training plan',
    'كل الأدوات':'All tools','مدرّب الإحداثيات':'Coordinate trainer','كش مات في ٣':'Mate in 3','كش مات في 3':'Mate in 3',
    'شجرة الافتتاحيات':'Opening tree','اختبار':'Quiz','أخطاء شائعة':'Common mistakes','إحصاءات':'Stats',
    'لوحة الصدارة':'Leaderboard','English version':'English version','بحث':'Search','ملف اللاعب':'Player profile',
    'اللعب الحي':'Live play','إحصاءات الافتتاحيات':'Opening stats',
    'الرقعة والقطع — البداية':'Board and pieces — the start','الكش والمات والتبييت':'Check, mate and castling',
    'قيمة القطع والتبادل':'Piece values and trading','تسجيل النقلات وقراءة المباريات':'Notation and reading games',
    'مبادئ الافتتاح':'Opening principles','الشوكة والتثبيت':'The fork and the pin','إزاي تفكر في نقلة':'How to think about a move',
    'مولّد القرعة':'Pairing generator',

    /* أسماء الأبطال */
    'ماجنوس كارلسن':'Magnus Carlsen','جاري كاسباروف':'Garry Kasparov','بوبي فيشر':'Bobby Fischer',
    'أناتولي كاربوف':'Anatoly Karpov','ميخائيل تال':'Mikhail Tal','فيشفاناثان أناند':'Viswanathan Anand',
    'فلاديمير كرامنيك':'Vladimir Kramnik','ميخائيل بوتفنيك':'Mikhail Botvinnik','فاسيلي سميسلوف':'Vasily Smyslov',
    'تيجران بيتروسيان':'Tigran Petrosian','بوريس سباسكي':'Boris Spassky','خوسيه راؤول كابابلانكا':'José Raúl Capablanca',
    'ألكسندر أليخين':'Alexander Alekhine','ماكس أويفي':'Max Euwe','إيمانويل لاسكر':'Emanuel Lasker',
    'فيلهلم شتاينيتز':'Wilhelm Steinitz','دينج ليرين':'Ding Liren','جوكيش دوماراجو':'Gukesh Dommaraju','جافوخير سينداروف':'Javokhir Sindarov',
    /* الافتتاحيات */
    'الصقلية':'The Sicilian','الإيطالية':'The Italian','الإسبانية':'The Spanish','الفرنسية':'The French',
    'الكارو-كان':'The Caro-Kann','الهندية الملكية':"The King's Indian",'النمر الهندي':'The Nimzo-Indian',
    'جامبيت الوزير':"The Queen's Gambit",'جامبيت الملك':"The King's Gambit",'الإنجليزية':'The English',"الاسكندنافية":"The Scandinavian","الأليخين":"Alekhine's Defence","بيرك":"The Pirc","الدفاع الحديث":"The Modern Defence","البتروف":"The Petrov","الاسكتلندية":"The Scotch","الفيينية":"The Vienna","اللندنية":"The London System","السلافية":"The Slav","الكاتالونية":"The Catalan","الجرونفيلد":"The Grünfeld","الهولندية":"The Dutch","البنوني":"The Benoni","الهندية الوزيرية":"The Queen's Indian","الترومبوفسكي":"The Trompowsky",
    'الصقلي':'Sicilian','الإسباني':'Spanish','الهندي الملكي':"King's Indian",'الاسكندنافي':'Scandinavian',
    'الفرنسي':'French','الإنجليزي':'English Opening','الروسي':'Russian Game',
    'جامبيت الوزير المرفوض':"Queen's Gambit Declined",'الدفاع الكارو-كان':'Caro-Kann Defence',
    'السلافي':'Slav Defence','الكتالوني':'Catalan','النيمزوفيتش':'Nimzo-Indian','الروي لوبيز':'Ruy López',
    'الهندي الوزيري':"Queen's Indian",'الافتتاح الإيطالي':'Italian Game','الدفاع الهولندي':'Dutch Defence',
    'الإسباني المفتوح':'Open Spanish','الافتتاح الإنجليزي':'English Opening','غامبيت الوزيرة':"Queen's Gambit",
    'غامبيت الوزيرة المرفوض':"Queen's Gambit Declined",'غامبيت الملك المرفوض':"King's Gambit Declined",
    'افتتاح إنجليزي':'English Opening','افتتاح الوزير':"Queen's Pawn Opening",'افتتاح ريتي':'Réti Opening',
    'الفرنسي، فيناور':'French, Winawer','النيمزوفيتش-الهندي':'Nimzo-Indian','الروي لوبيز المتبادل':'Ruy López Exchange',
    'الصقلي المغلق':'Closed Sicilian','الصقلي الناجدورف':'Sicilian, Najdorf','الافتتاح الفرنسي':'French Defence',
    'الدفاع الفرنسي':'French Defence','الإيطالي':'Italian Game','الافتتاح الإسباني، هجوم مارشال':'Spanish, Marshall Attack',
    'غامبيت كيسريتزكي':'Kieseritzky Gambit','غامبيت إيفانز':'Evans Gambit','الهندي الملكي، كلاسيكي':"King's Indian, Classical",
    'الأبيض كسب':'White won','الأسود كسب':'Black won','تعادل':'Draw',
    'اضغط «اللي بعده» أو «شغّل» عشان تبدأ الدور.':'Press Next or Play to start the game.',
    'في خطوط الصقلية كتير من الفخاخ بتدور على الوزير: Bxf7+ أو Nxe6 بيكسبوا بيدق أو قطعة لو الأسود مش منتبه.':'In Sicilian lines many traps revolve around the queen: Bxf7+ or Nxe6 wins a pawn or a piece if Black is not careful.',
    'شطرنج برو': 'Shatranj Pro',
    'تثبيت التطبيق': 'Install the app',
    'ثبّت التطبيق': 'Install the app',
    'شطرنج برو — the site and the app are free, with no ads and no sign-up.': 'Shatranj Pro — the site and the app are free, with no ads and no sign-up.',
    'سامي صالح — All rights reserved': 'Sami Saleh — All rights reserved',
    /* عناصر القائمة اللي كانت فاضية من الترجمة */
    'ساعة الشطرنج': 'Chess clock',
    'خطة تدريب أسبوعية': 'Weekly training plan',
    'أ+': 'A+',
    'المصادر:':'Sources:',
    'الفيديوهات بتتفتح من يوتيوب نفسه، والموقع مش بيستضيف أي فيديو.':'The videos open on YouTube itself, and the site does not host any video.',
    '. الفيديوهات بتتفتح من يوتيوب نفسه، والموقع مش بيستضيف أي فيديو.':'. The videos open on YouTube itself, and the site does not host any video.',
    /* شرح المتحف */
    'بول مورفي لعب الدور ده وهو قاعد في صندوق في دار الأوبرا في باريس، ضد الدوق دي برونزفيك والكونت إيزوار اللي كانوا بيستشيروا بعض. بقى أشهر درس في تطوير القطع بسرعة: الأسود لسه ما طلّعش قطعه، ومورفي كمل هجوم من غير ما يديله وقت.': 'Morphy played this game sitting in a box at the Paris Opera House, against the Duke of Brunswick and Count Isouard, who were conferring with each other. It became the most famous lesson in developing your pieces fast: Black had not brought his pieces out, and Morphy attacked without giving him time.',
    '— ضحية رخ تسحب رخ الأسود بعيد، وتفتح عمود d.': "— a rook sacrifice drags Black's rook away and opens the d-file.",
    '— ضحية الوزير: الحصان لازم ياخده، وكده d8 بقت فاضية.': '— a queen sacrifice: the knight has to take it, and d8 is left empty.',
    '— الرخ التاني يعمل كش مات، والأسود عنده كل قطعه تقريبًا.': '— the second rook delivers mate while Black still has almost all his pieces.',
    'المصادر: نقلات الدور منشورة في صفحته على ويكيبيديا (': 'Sources: the moves of this game are published on its Wikipedia page (',
    '). الشرح والفحص الآلي من شغل الموقع.': "). The commentary and the automated check are the site's own work.",
    'أندرسن ضحّى بالرخين والوزير وكمّل ينتصر بثلاث قطع صغيرة. اتلعب بين جولات بطولة لندن الدولية 1851 (أول بطولة دولية)، واتسمّى الخالد لأنه أشهر مثال إن المات أهم من عدد القطع.': 'Anderssen sacrificed both rooks and the queen and still won with three minor pieces. It was played during the London International 1851 (the first international tournament), and it is called the Immortal because it is the most famous example that mate matters more than material.',
    '— الفيل بيسد الطريق على الملك، حتى مع وزن القطع اللي راحت.': "— the bishop blocks the king's path, even with all the material that went.",
    '— ضحية الوزير: الحصان لازم ياخده، والملك ينسحب.': '— a queen sacrifice: the knight has to take it, and the king has to step away.',
    '— كش مات بفيل وحصانين، والأبيض ناقصه رخين ووزير.': '— mate with a bishop and two knights, with White missing both rooks and the queen.',
    'اتلعب في الجولة الرابعة من بطولة هوجوفينس في فيك آن زي سنة 1999. كاسباروف ضحّى برخ بعد رخ في نص الدور، وبعدها طارد ملك توبالوف من الجناح الوزير لحد الصف الأول عند الأبيض. كتير من محبي الشطرنج بيسمّوه «خالد كاسباروف».': "Played in round four of the Hoogovens tournament in Wijk aan Zee, 1999. Kasparov sacrificed rook after rook in the middle of the game, then chased Topalov's king from the queenside all the way to the first rank. Many chess fans call it 'Kasparov's Immortal'.",
    '— ضحية رخ بتفتح الملك الأسود وتجبره يتحرك.': "— a rook sacrifice opens up Black's king and forces it to move.",
    '— رخ تاني بيدخل ويضغط على الملك، والأبيض لسه مش بيخاف من خسارة المادة.': '— a second rook comes in and presses the king, and White is still not afraid of losing material.',
    '— بيدق بيفتح الطريق، والملك الأسود بقى بعيد عن حمايته.': "— a pawn opens the path, and Black's king is left far from its defenders.",
    '— الأبيض كسب في آخر الأمر، والأسود استسلم.': '— White won in the end, and Black resigned.',
    'المصادر: نقلات الدور اتقارنت بين صفحتين (': 'Sources: the moves of this game were compared across two pages (',
    ') واتطابقت، والمحرك بتاعنا فحص كل نقلة إنها قانونية. الشرح من شغل الموقع.': ") and they matched, and our engine checked that every move is legal. The commentary is the site's own work.",
    'فرانك مارشال حضر التكتيك ده من سنين عشان يوقّع بكابابلانكا، ولما جه اليوم فتحه. كابابلانكا ما كانش يعرف الخط، وقعد يحسب على الرقعة لحد ما لقى الرد، وكسب الدور.': 'Frank Marshall prepared this tactic years in advance to spring it on Capablanca, and when the day came he played it. Capablanca did not know the line, sat calculating at the board until he found the answer, and won the game.',
    '— كابابلانكا جهّز d4 زي العادة في الافتتاح الإسباني. وده بالظبط اللي مارشال كان مستنيه.': '— Capablanca played d4 as usual in the Spanish, and that is exactly what Marshall was waiting for.',
    '— الفيل وقف قصاد h2، والوزير جاي على h4. الهجوم بقى جاهز.': '— the bishop took up station in front of h2 and the queen came to h4. The attack was ready.',
    '— كش، والملك الأبيض لسه في النص.': '— check, and the white king is still in the middle.',
    '— مارشال استسلم. النظرية بعد كده لقيت تحسينات للأسود في هجوم مارشال، بس وقتها الرد ده كان كفاية.': '— Marshall resigned. Theory later found improvements for Black in the Marshall Attack, but on the day this answer was enough.',
    'الدور ده أشهر حاجة فيه مسيرة الملك: كابابلانكا طلع بالملك من g1 لـg3 لـh4 لـg5 لـf6 في وسط الرقعة، وده حاجة بيعملها عادةً في النهايات البسيطة بس. الدور اتسمى بعد كده «مسيرة الملك».': "The most famous thing in this game is the king walk: Capablanca took his king from g1 to g3 to h4 to g5 to f6 in the middle of the board, something players normally do only in simple endgames. The game became known as 'the king walk'.",
    '— تارتاكور لعب الدفاع الهولندي، وده افتتاح بيدي الأسود مساحة على جناح الملك.': '— Tartakower played the Dutch Defence, an opening that gives Black space on the kingside.',
    '— المادة بقت متساوية، والدور دخل نهاية قلعتين وبيادق، ودي بالظبط نوع النهايات اللي كابابلانكا كان أقوى واحد فيها.': '— material was level and the game went into a rook and pawn endgame, exactly the kind of endgame Capablanca was the strongest player in.',
    '— الملك على h4، والبيادق بتدعمه.': '— the king is on h4 and the pawns support it.',
    '— تارتاكور استسلم هنا.': '— Tartakower resigned here.',
    'أشهر دور في مسيرة لاسكر. نهاية ملك وبيادق ضد ملك وبيادق، لعبها بمشي الملك لحد f4 وحسمها في 42 نقلة.': "The most famous game of Lasker's career. A king and pawn endgame, played by walking the king up to f4 and settled in 42 moves.",
    '— لاسكر قفل النص بالبيدق f5، والدور دخل نهاية ملك وبيادق من بدري.': '— Lasker closed the centre with f5, and the game went into a king and pawn endgame early.',
    '— الحصان دخل e6 وقفل على القلعة والعمود.': '— the knight came to e6 and clamped the rook and the file.',
    '— الملك وصل g3 وحمى البيادق، والأسود مابقاش عنده أي خطة.': '— the king reached g3 and protected the pawns, and Black had no plan left.',
    '— كابابلانكا استسلم. الحصان بياخد على b7 والبيدق e5 بيكسب.': '— Capablanca resigned. The knight takes on b7 and the e5 pawn wins.',
    'أشهر دور بيرتبط باسم أليخين. من غير أي تضحية ولا كش، لَفّ القلعتين والوزير على عمود c ولزّق الأسود في وضع ميّت، لحد ما نيمزوفيتش استسلم وهو لسه عنده كل قطعه.': "The most famous game tied to Alekhine's name. With no sacrifice and no check, he doubled rooks and queen on the c-file and glued Black into a dead position, until Nimzowitsch resigned with every piece still on the board.",
    '— الفرنسي بصيغة فيناور. الأسود بيضغط على e4 وبيدفع c5، والأبيض بيرد بغزو المساحة على الجناح.': '— the French, Winawer variation. Black presses on e4 and pushes c5, and White answers by grabbing space on the wing.',
    '— أليخين ساب الحصان القوي وخد الفيل، بس المهم إنه قفل عمود b تمامًا وسدّ كل مداخل الأسود.': '— Alekhine let the strong knight go and took the bishop, but the point is that he sealed the b-file completely and shut every entry Black had.',
    '— القلعة التانية جت ورا الأولى على c2. الشكل ده هو اللي بيتسمى «مدفع أليخين»: قلعتين ورا بعض على نفس العمود.': "— the second rook came behind the first on c2. This shape is called 'Alekhine's gun': two rooks one behind the other on the same file.",
    '— الأسود استسلم. كل قطعه في مكانها ومفيش ولا نقلة تخرج من الزنقة؛ ده نموذج «زوجزوانج» كامل من غير أي كش.': '— Black resigned. Every piece is still on its square and there is not one move out of the squeeze: a complete zugzwang with no check at all.',
    'أشهر دور في مسيرة بوتفينيك. خد الحصان على a6 وقفل على الجناح، وبعدها ضحّى بالحصان والفيل في نفس الوقت.': "The most famous game of Botvinnik's career. He took the knight on a6 and clamped the wing, then sacrificed the knight and the bishop at the same time.",
    '— تضحية قلعة على e6 عشان يفتح العمود ويقرب الوزير من الملك.': '— a rook sacrifice on e6 to open the file and bring the queen closer to the king.',
    '— تضحية فيل: بوتفينيك عرض الفيل على الوزير الأسود عشان يفتح خانة e7 للبيدق.': "— a bishop sacrifice: Botvinnik offered the bishop to Black's queen to open the e7 square for the pawn.",
    '— الوزير دخل بكش على g5، والملك الأسود مش لاقي مكان.': "— the queen came in with check on g5, and Black's king had nowhere to go.",
    '— البيدق e7 قفل على الملك، وكابابلانكا استسلم بعدها.': '— the e7 pawn clamped the king, and Capablanca resigned after that.',
    'أشهر دور في مباراة اللقب 1972، وسباسكي نفسه صفّق ليه بعد المباراة. فيشر لعب جامبيت الوزير لأول مرة في حياته، ودخل نهاية متفوقة تمامًا.': "The most famous game of the 1972 title match, and Spassky himself applauded it afterwards. Fischer played the Queen's Gambit for the first time in his life and reached a completely winning endgame.",
    '— فيشر لعب جامبيت الوزير لأول مرة في مسيرته كلها، وده كان مفاجأة لسباسكي.': "— Fischer played the Queen's Gambit for the first time in his whole career, and that surprised Spassky.",
    '— الحصان خد الفيل على e6، وبكده بقى الأسود عنده بيدق مزدوج على e6 للأبد.': '— the knight took the bishop on e6, leaving Black with doubled pawns on e6 for good.',
    '— البيدق طلع على f5، وبدأ الحصار على الجناح الملكي.': '— the pawn went to f5 and the siege of the kingside began.',
    '— سباسكي استسلم. مفيش دفاع على h6 ولا على f6، والوزير الأبيض بيدخل على g7 وh6.': "— Spassky resigned. There is no defence of h6 or f6, and White's queen comes in on g7 and h6.",
    /* تصنيفات الكتب */
    'لغة أخرى':'Other languages','سير ومباريات':'Biography and games','فهارس ومراجع':'Indexes and references',
    'تعليم وأساسيات':'Teaching and basics','تحليل مباريات':'Game analysis','افتتاحيات':'Openings',
    'نهايات':'Endgames','تاريخ':'History','تكتيك':'Tactics','استراتيجية':'Strategy',
    /* نصوص إنجليزية للصفحات المترجمة */
    'إنت بتلعب ضد الكمبيوتر، وبعد كل نقلة المدرّب بيحلل بمحرّك Stockfish شغال على موبايلك (مفيش سيرفر ولا حساب)، ويعلّق بالعربي: قيّم نقلتك، وإيه الغلط، وإيه الأحسن وليه. التعليق بقوالب عربي مكتوبة على أنواع الأفكار، مش شات مفتوح.': 'You play against the computer, and after every move the coach analyses with a Stockfish engine running on your phone (no server, no account) and comments on the move: how good it was, what went wrong, and what was better and why. The comments come from written templates built for each kind of idea, not an open chat.',
    'المحرّك': 'Engine',
    'برنامج حر برخصة GPL-3.0، ومجمّع للمتصفح بمشروع': 'Free software under the GPL-3.0 licence, compiled for the browser by the project',
    'لـNathan Rugg. الملفات بتتحمل من موقعنا نفسه، ونص الرخصة هنا:': 'by Nathan Rugg. The files load from our own site, and the licence text is here:',
    '. الكود المصدري عند الأصل:': '. The source code is at the original project:',
    '. التحليل بيتم على جهازك ومفيش حاجة بتتبعت لأي حد.': '. The analysis runs on your device and nothing is sent to anyone.',
    '— الموقف قدامك زي ما كان قدام البطل، وانت تختار النقلة، والموقع يقولك ليه صح أو غلط.': '— the position in front of you as the champion saw it, you pick the move, and the site tells you why it is right or wrong.',
    'جافوخير سينداروف كسب جوكيش دوماراجو ٧٫٥–٥٫٥ في جنيف بسويسرا، وحسم اللقب يوم 10 ديسمبر 2026 في الجولة 13. سينداروف هو بطل العالم رقم 19 من 2026، وجوكيش كان البطل رقم 18 من 2024 لـ2026.': "Javokhir Sindarov beat Gukesh Dommaraju 7½–5½ in Geneva, Switzerland, and clinched the title on 10 December 2026 in game 13. Sindarov is the 19th world champion (2026–present). Gukesh was the 18th world champion (2024–2026).",
    'بطل العالم': 'World Champion',
    '، وخصم فيشر في أشهر مباراة في التاريخ.': ", and Fischer's opponent in the most famous match in history.",
    'المعلومات في الصفحات دي متطابقة مع المراجع العامة:': 'The information on these pages matches the public references:',
    "، وصفحات ويكيبيديا للأدوار المشهورة (Game of the Century، Kasparov's Immortal، Botvinnik versus Capablanca 1938)، وموقع الاتحاد الدولي للشطرنج (FIDE) لمباراة 2024 ومباراة 2026.": ", the Wikipedia pages for the famous games (Game of the Century, Kasparov's Immortal, Botvinnik versus Capablanca 1938), and the International Chess Federation (FIDE) site for the 2024 and the 2026 matches.",
    'الأبيض: بول مورفي · الأسود: الدوق دي برونزفيك والكونت إيزوار · النتيجة 1-0 · آخر نقلة': 'White: Paul Morphy · Black: the Duke of Brunswick and Count Isouard · Result 1-0 · Last move',
    'مورفي لعب على حاجة واحدة: إن الأسود لسه ما طوّرش قطعه. بعد': 'Morphy played for one thing: Black had not developed his pieces yet. After',
    'طلع الوزير الأبيض على f3 والفيل على c4، وبقى فيه تهديد مباشر على f7، والحصان الأسود لما جه على f6 اتحبس بفيل g5. بعدها ضحّى مورفي بحصانه على b5 عشان يفتح الخطوط، ونزّل الرخ على عمود d.': "White's queen came out to f3 and the bishop to c4, with a direct threat on f7, and when Black's knight came to f6 it was pinned by Bg5. Morphy then gave up his knight on b5 to open the lines and dropped a rook on the d-file.",
    'الأبيض: أدولف أندرسن · الأسود: ليونيل كيزيريتسكي · النتيجة 1-0 · آخر نقلة': 'White: Adolf Anderssen · Black: Lionel Kieseritzky · Result 1-0 · Last move',
    'أندرسن ضحّى في الدور ده بالرخين والوزير، ولعب آخر نقلة بالفيلين والحصان. الفكرة إن ملك الأسود فضل في نص الرقعة، وكل تضحية كانت بتقرّبه من مربع واحد.': "Anderssen sacrificed both rooks and the queen in this game and finished with two bishops and a knight. The idea: Black's king stayed in the middle of the board, and every sacrifice drove it toward one square.",
    'سدّ الطريق على الملك، و': "cut the king's escape, and",
    'ضحية وزير سحبت الحصان بعيد عن الدفاع.': 'a queen sacrifice dragged the knight away from the defence.',
    'الأبيض: أدولف أندرسن · الأسود: جان دوفريسن · النتيجة 1-0 · آخر نقلة': 'White: Adolf Anderssen · Black: Jean Dufresne · Result 1-0 · Last move',
    'هجوم من أول نقلة تقريبًا: أندرسن رمى بيدقين وفيل عشان يفتح عمود e وقطر a3-f8. النقلة اللي بتتدرّس لحد النهارده هي': 'An attack from almost the first move: Anderssen threw in two pawns and a bishop to open the e-file and the a3-f8 diagonal. The move still studied today is',
    '— رخ بيتحرك ويستفز الوزير الأسود ياخد الحصان على f3، فتفتح الطريق لسلسلة التضحيات.': "— a rook move that baits Black's queen into taking the knight on f3, opening the way for a chain of sacrifices.",
    'الأبيض: ليجال دو كيرمور · الأسود: سان بري · النتيجة 1-0 · آخر نقلة': 'White: Légal de Kermeur · Black: Saint Brie · Result 1-0 · Last move',
    'الأبيض: إستيبان كانال · الأسود: لاعب غير معروف · النتيجة 1-0 · آخر نقلة': 'White: Esteban Canal · Black: unknown player · Result 1-0 · Last move',
    'كانال ضحّى بالرخين والوزير في دور واحد، والمات جه بفيلين.': 'Canal sacrificed both rooks and the queen in one game, and the mate came with two bishops.',
    '— الوزير الأسود خد الرخين، وفي الوقت ده الأبيض كان بيجهّز النهاية.': "— Black's queen took both rooks while White was setting up the finish.",
    'مشغّل الأدوار بياخد أي دور بصيغة PGN، من ملف أو من نص، ويشغّله نقلة نقلة.': 'The game replayer takes any game in PGN, from a file or pasted text, and plays it move by move.',
    'المصادر: نقلات كل مباراة منشورة في صفحتها على ويكيبيديا —': 'Sources: the moves of each game are published on its Wikipedia page —',
    '. الشرح والفحص الآلي من شغل الموقع.': ". The commentary and the automated check are the site's own work.",
    /* الأدوات */
    'تقييمك': 'Your rating',
    'تقييم الخصم': "Opponent's rating",
    'معامل K': 'K factor',
    'فرصتك المتوقعة في الماتش:': 'Your expected score in the game:',
    'لو كسبت:': 'If you win:',
    'لو تعادلت:': 'If you draw:',
    'لو خسرت:': 'If you lose:',
    'الحساب بمعادلة الاتحاد الدولي: النتيجة المتوقعة = 1 مقسومة على (1 + 10 أُس فرق التقييم على 400)، والتقييم الجديد = القديم + K × (النتيجة ناقص المتوقعة).': 'The maths uses the FIDE formula: expected score = 1 divided by (1 + 10 to the power of the rating difference over 400), and the new rating = the old one + K x (score minus expected).',
    'البيدق على': 'Pawn on',
    'ملك الخصم على': 'Enemy king on',
    'الدور': 'To move',
    'خطوات البيدق للترقية:': 'Pawn steps to promotion:',
    '· ضلع المربع:': '· Side of the square:',
    'مربعات.': 'squares.',
    'الملك بره المربع.': 'The king is outside the square.',
    'البيدق بيوصل ويترقى قبل ما الملك يلحقه.': 'The pawn gets there and promotes before the king catches it.',
    'الملك جوه المربع.': 'The king is inside the square.',
    'الملك ورا البيدق.': 'The king is behind the pawn.',
    'الـFEN': 'FEN',
    'الدور على:': 'To move:',
    'الأسود': 'Black',
    '· عدد النقلات القانونية:': '· Number of legal moves:',
    'الرابط:': 'Link:',
    'افتح الأداة': 'Open the tool',
    '— الصق نفس الـFEN عندك في أي وقت.': '— paste the same FEN here any time.',
    'الأدوات دي كلها كود الموقع نفسه وحساباته، مفيش فيها أي مواد أو صور من حد تاني، فمفيش تراخيص خارجية. معادلة إيلو هي المعادلة الرسمية المعلنة من الاتحاد الدولي للشطرنج، وقاعدة المربع من نظرية النهايات المعروفة.': "All of these tools are the site's own code and calculations, with no material or images from anyone else, so there are no external licences. The Elo formula is the official one published by the International Chess Federation, and the square rule comes from standard endgame theory.",
    /* الألعاب الصغيرة */
    'بتقوّي حسك بالرقعة من غير ما تلعب ماتش: جولة الفارس (عدّي على كل مربع بحركة الحصان)، الوزيرات الثمانية (حط 8 وزيرات ما بيتهددوش بعض)، وحفظ الموقف (بص على قطع وافتكر مكانها). كلها شغالة على جهازك، مفيش حساب ولا نت بعد ما الصفحة تفتح.': 'Games that sharpen your feel for the board without playing a match: the knight\'s tour (visit every square with the knight move), the eight queens (place 8 queens so none attack another), and remembering the position (look at the pieces and remember where they were). All of them run on your device, with no account and no internet once the page is open.',
    'المربعات:': 'Squares:',
    'الوقت:': 'Time:',
    'الفارس في a1. لف على الـ25 مربع، كل مربع مرة واحدة.': 'The knight is on a1. Tour all 25 squares, each square once.',
    'لسه مفيش وقت مسجّل. أول جولة كاملة بتتسجل.': 'No time recorded yet. Your first full tour will be saved.',
    'الوزيرات:': 'Queens:',
    'دوس على أي مربع عشان تحط وزير، ودوس تاني عشان تشيله.': 'Tap any square to place a queen, and tap again to take it off.',
    'لسه مفيش وقت مسجّل.': 'No time recorded yet.',
    'مجموعك:': 'Your total:',
    'لسه مفيش مجموع مسجّل.': 'No total recorded yet.',
    /* الأخبار */
    'من المصدر الرسمي: عناوين أخبار الاتحاد الدولي للشطرنج (FIDE) بتتحدّث لوحدها كل نص ساعة. العناوين سايبينها زي ما المصدر كتبها عشان مفيش ترجمة تغيّر المعنى، واللينك بيفتح الخبر كامل عند المصدر.': 'From the official source: news headlines from the International Chess Federation (FIDE), refreshed every half hour. The headlines are left exactly as the source wrote them so no translation can change the meaning, and the link opens the full story at the source.',
    'الاتحاد الدولي للشطرنج': 'FIDE',
    'المصدر:': 'Source:',
    '. الموقع هنا بيعرض العناوين واللينك بس، ومش بينشر الخبر نفسه.': '. This site only shows the headline and the link; it does not publish the story itself.',
    /* المكتبة */
    'بحث بالعنوان أو المؤلف': 'Search by title or author',
    'اللغة': 'Language',
    'كل اللغات': 'All languages',
    'تحميل EPUB': 'Download EPUB',
    'تحميل PDF': 'Download PDF',
    'عرض المزيد': 'Show more',
    'مستوى كل كتاب وموضوعه': 'each book\'s level and subject',
    /* النهايات */
    'اقرأ الهدف والقاعدة، وبص على الرقعة، وبعدين جرّب «دورك إنت» بإيدك. المواقف دي من نظرية الشطرنج المعروفة (نهايات الملك والبيدق والرخ)، مكتوبة بكلامنا.': 'Read the goal and the rule, look at the board, then try "your turn" by hand. These positions come from standard chess theory (king, pawn and rook endgames), written in our own words.',
    'الكل': 'All',
    'كش مات أساسي': 'Basic mates',
    'البيدق والملك': 'Pawn and king',
    'الرخ': 'Rook',
    'الهدف:': 'Goal:',
    'القاعدة:': 'Rule:',
    'دورك إنت:': 'Your turn:',
    'دوس على القطعة وبعدها على المربع اللي عايزه.': 'Tap the piece and then the square you want.',
    '↺ رجّع': '↺ Undo',
    'من الأول': 'Start over',

    /* المكتبة: التصنيفات والفلاتر */
    'الموضوع': 'Subject',
    'كل المواضيع': 'All subjects',
    'المستوى': 'Level',
    'كل المستويات': 'All levels',
    'استراتيجية': 'Strategy',
    'تكتيك': 'Tactics',
    'افتتاحيات': 'Openings',
    'سير ومباريات': 'Biography and games',
    'تاريخ': 'History',
    'نهايات': 'Endgames',
    'فهارس ومراجع': 'Indexes and reference',
    'متوسط': 'Intermediate',
    'مبتدئ': 'Beginner',
    'متقدم': 'Advanced',
    'لغة أخرى': 'Other language',
    'تشيكي': 'Czech',
    'هولندي': 'Dutch',
    'دنماركي': 'Danish',
    'سويدي': 'Swedish',
    'روسي': 'Russian',
    'بولندي': 'Polish',
    'مجري': 'Hungarian',
    'برتغالي': 'Portuguese',
    'تصنيف تلقائي غير مراجع': 'Automatic, unchecked category',
    'افتح صفحة الكتاب': 'Open the book page',
    /* النهايات: المواقف */
    'الوزير والملك ضد الملك': 'Queen and king against the king',
    'تعمل مات لأي ملك لوحده بالوزير ومعاه ملكك.': 'Mate any lone king with the queen and your king.',
    'الوزير لوحده مش بيعمل مات. لازم ملكك يقف على بعد مربع من ملك الخصم ويحمي الوزير وقت الكش. الأول قرّب ملكك، وفي الآخر الوزير بيدي الكش من مربع محمي.': "The queen alone does not mate. Your king has to stand a square away from the enemy king and guard the queen as it gives check. First bring your king up, then the queen gives check from a guarded square.",
    'الملكين على بعد مربع واحد، والوزير بيدي الكش جنب ملك الخصم.': 'The two kings are one square apart, and the queen gives check beside the enemy king.',
    'قرّب ملكك لحد ما يبقى على بعد مربع من ملك الخصم.': 'Bring your king up until it is one square from the enemy king.',
    'خلي بالك من التقابل: ملك الخصم لازم يبقى هو اللي عليه الدور.': 'Watch the opposition: the enemy king must be the one to move.',
    'الوزير بيدي الكش الأخير من مربع محمي بملكك.': 'The queen gives the final check from a square your king guards.',
    'حرّك الوزير من a1 لـ a8 — ده المات الأخير.': 'Move the queen from a1 to a8 — that is the final mate.',
    'الرخ والملك ضد الملك': 'Rook and king against the king',
    'تعمل مات بالرخ لما ملك الخصم يوصل للحرف.': 'Mate with the rook once the enemy king reaches the edge.',
    'الرخ لوحده مش بيعمل مات. الفكرة: الرخ يقفل صف أو عمود ويضيّق على الملك، وملكك يزحزحه لحد الحرف، وبعدها الكش على صف الحرف بيبقى مات.': 'The rook alone does not mate. The idea: the rook cuts off a rank or file and squeezes the king, your king pushes it to the edge, and then a check along the edge rank is mate.',
    'ملك الخصم على الحرف، وملكك قدامه بمربع، والرخ بيدي الكش على صف الحرف.': 'The enemy king is on the edge, your king is a square in front of it, and the rook checks along the edge rank.',
    'الرخ يقفل صف كامل عشان يمنع الملك من الهروب.': 'The rook cuts off a whole rank so the king cannot run.',
    'الملك يزحزح ملك الخصم خطوة خطوة لحد الحرف.': 'The king pushes the enemy king step by step to the edge.',
    'الكش الأخير من الرخ على صف الحرف.': 'The final check from the rook along the edge rank.',
    'اعمل المات بالرخ.': 'Deliver mate with the rook.',
    'مات الصف الأخير': 'Back-rank mate',
    'تشوف أشهر ماتة في الشطرنج قبل ما تحصل لك.': 'See the most famous mate in chess before it happens to you.',
    'الملك اللي قاعد ورا بيادقه بيبقى محبوس ومش لاقي مربع يهرب له. أي كش على صفه من غير ما حد يقدر يسدّه يبقى مات. نفس الحكاية بتحصل لك لو سيبت صف ملكك مفتوح.': 'A king sitting behind its own pawns is boxed in with no square to run to. Any check on its rank that nobody can block is mate. The same thing happens to you if you leave your king\'s rank open.',
    'بيدق واحد متحرك في صف الملك = باب مفتوح لمات الصف الأخير.': "One pawn that has moved in front of the king = an open door for the back-rank mate.",
    'بص على صف ملك الخصم: مين واقف فيه؟': "Look at the enemy king's rank: who is standing on it?",
    'لو الحاجز بيادق، يبقى الصف ضعيف.': 'If the barrier is pawns, the rank is weak.',
    'هات رخك أو وزيرك على نفس الصف وادّي الكش.': 'Bring your rook or queen to the same rank and give check.',
    'حرّك الرخ من a1 لـ a8.': 'Move the rook from a1 to a8.',
    'مات الحصان المسدود': 'Smothered mate',
    'تعمل مات بحصان واحد بس، من غير ما تلمس حاجة تانية.': 'Mate with a single knight, without touching anything else.',
    'لما ملك الخصم يبقى مسدود بقطعه هو نفسه، الحصان بيعمل مات لوحده. الحصان هو القطعة الوحيدة اللي بتضرب مربعات محدش بيراقبها، وده اللي بيخلي الماتة دي ممكنة.': "When the enemy king is blocked in by its own pieces, the knight mates on its own. The knight is the only piece that attacks squares nobody is watching, and that is what makes this mate possible.",
    'ملك محبوس بقطعه + حصان بيدي كش من مربع محدش بيشوفه = مات.': 'A king boxed in by its own pieces + a knight checking from a square nobody covers = mate.',
    'شوف ملك الخصم: إيه اللي قافل عليه؟': 'Look at the enemy king: what is closing it in?',
    'لو قطعه هي اللي قافلة، الحصان بيكفي.': 'If its own pieces are doing the closing, the knight is enough.',
    'الحصان بيدي الكش من مربع مفيش قطعة تقدر تاخده منه.': 'The knight checks from a square no piece can take it from.',
    'انط بالحصان من g5 لـ f7 — ده كش مات.': 'Jump the knight from g5 to f7 — that is checkmate.',
    'الوزير والملك: الملك على الحرف': 'Queen and king: the king on the edge',
    'تعمل الماتة الأخيرة بالوزير لما الملك يبقى على الحرف.': 'Deliver the final mate with the queen once the king is on the edge.',
    'الملك على الحرف بيفقد نص مربعاته. الوزير بيدي الكش من مربع جنبه ومحمي بملكك، والملك مش لاقي غير مربعات مهددة.': 'A king on the edge loses half its squares. The queen checks from a square beside it guarded by your king, and the king finds only squares under attack.',
    'ملك الخصم على الحرف + ملكك على بعد مربع + الوزير محمي = مات.': 'Enemy king on the edge + your king a square away + a guarded queen = mate.',
    'زحزح الملك للحرف بالتقابل.': 'Push the king to the edge using the opposition.',
    'هات الوزير على مربع جنب الملك.': 'Bring the queen to a square beside the king.',
    'اتأكد إن ملكك هو اللي بيحمي الوزير.': 'Make sure your king is the one guarding the queen.',
    'حرّك الوزير لـ h7 واعمل المات.': 'Move the queen to h7 and deliver mate.',
    'ترقية البيدق': 'Pawn promotion',
    'توصل بالبيدق لآخر صف وتاخد وزير مكانه.': 'Get the pawn to the last rank and take a queen in its place.',
    'البيدق اللي بيوصل الصف التامن بيترقى لأي قطعة: وزير، رخ، فيل أو حصان. أغلب الوقت الوزير هو الاختيار الصح، وساعات الحصان بيعمل مات أحسن.': 'A pawn that reaches the eighth rank promotes to any piece: queen, rook, bishop or knight. Most of the time the queen is the right choice, and sometimes a knight mates better.',
    'البيدق بيترقى لما يوصل آخر صف، ومحدش بيقدر يمنعه لو الطريق فاضي.': 'The pawn promotes when it reaches the last rank, and nobody can stop it if the way is clear.',
    'فضّي الطريق قدام البيدق.': 'Clear the way in front of the pawn.',
    'غطّي مربع الترقية لو الخصم قريب.': 'Cover the promotion square if the opponent is close.',
    'اختار الوزير، إلا لو الحصان بيعمل مات أسرع.': 'Take the queen, unless a knight mates faster.',
    'وصّل البيدق لـ a8 ورقّيه.': 'Get the pawn to a8 and promote it.',
    'قاعدة المربع': 'The square rule',
    'تعرف بسرعة إذا ملك الخصم بيلحق البيدق ولا لأ.': 'Know quickly whether the enemy king catches the pawn or not.',
    'ارسم مربع من البيدق لآخر صف على نفس العمود. لو ملك الخصم واقف جوه المربع بيلحق البيدق، ولو بره المربع البيدق بيوصل قبله. القاعدة دي بتوفر عليك حسابات كتير في النهاية.': 'Draw a square from the pawn to the last rank along its file. If the enemy king stands inside the square it catches the pawn, and if it is outside the pawn gets there first. This rule saves you a lot of counting in the endgame.',
    'ملك الخصم جوه المربع = بيلحق. بره المربع = البيدق بيفوز.': 'Enemy king inside the square = it catches the pawn. Outside = the pawn wins.',
    'عدّ خطوات البيدق لآخر صف.': 'Count the pawn\'s steps to the last rank.',
    'ارسم مربع بنفس العرض من البيدق.': 'Draw a square of the same width from the pawn.',
    'شوف ملك الخصم جوه ولا بره.': 'See whether the enemy king is inside or outside.',
    'الملك قدام البيدق': 'The king in front of the pawn',
    'تعرف إمتى تمشي بالملك وإمتى تزق البيدق.': 'Know when to move the king and when to push the pawn.',
    'في نهاية الملك والبيدق، الملك هو اللي بيشتغل: يمشي قدام البيدق ويحميه ويسدّ طريق ملك الخصم. زقّ البيدق بدري من غير حماية بيخليه يتاخد.': 'In a king and pawn endgame the king does the work: it walks in front of the pawn, guards it and blocks the enemy king. Pushing the pawn early without cover lets it be taken.',
    'ملكك قدام البيدق، والبيدق وراه بيتحرك لما الملك يوسّع الطريق.': 'Your king in front of the pawn, and the pawn moves up behind it once the king has opened the way.',
    'طلّع ملكك قدام البيدق.': 'Bring your king up in front of the pawn.',
    'خد المربعات من ملك الخصم بالتقابل.': 'Take squares from the enemy king with the opposition.',
    'زقّ البيدق خطوة لما تلاقي الطريق فاضي.': 'Push the pawn a step when the way is clear.',
    'بيدقين متصلين': 'Connected pawns',
    'تعرف ليه البيدقين اللي جنب بعض أقوى من بيدقين متفرقين.': 'Understand why two pawns side by side are stronger than two apart.',
    'البيدقين المتصلين بيحموا بعض، فملك الخصم مش يقدر ياخد واحد منهم. واحد منهم بيتقدّم والتاني بيحميه، وفي الآخر واحد بيترقى.': 'Connected pawns guard each other, so the enemy king cannot take one of them. One moves forward while the other guards it, and in the end one of them promotes.',
    'بيدقين جنب بعض = قوة واحدة. بيدقين متفرقين = هدفين سهلين.': 'Two pawns together = one force. Two pawns apart = two easy targets.',
    'قدّم البيدق اللي مش محمي الأول.': 'Advance the pawn that is not guarded first.',
    'خلي التاني يحمي الأول.': 'Let the other one guard it.',
    'استخدم الملك يوسّع الطريق للترقية.': 'Use the king to open the way to promotion.',
    'الرخ بيقفل الصفوف': 'The rook cuts off ranks',
    'تعرف إزاي الرخ لوحده بيمنع الملك من التقدم.': 'See how the rook alone stops the king advancing.',
    'الرخ مش محتاج ياخد حاجة عشان يبقى قوي: يقفل صف أو عمود، وملك الخصم يبقى محبوس في مستطيل صغير. كل ما تضيّق المستطيل، الملك يقرب أكتر لحد المات.': 'The rook does not need to take anything to be strong: it cuts off a rank or file and the enemy king is boxed into a small rectangle. The more you tighten the rectangle, the closer the king comes to mate.',
    'الرخ بيقفل صف، والملك بيقرب، والمستطيل بيصغر لحد المات.': 'The rook cuts off a rank, the king comes closer, and the rectangle shrinks to mate.',
    'اختار صف أو عمود يقطع طريق الملك.': 'Choose a rank or file that cuts the king off.',
    'خلّي الرخ بعيد عن متناول الملك.': 'Keep the rook out of the king\'s reach.',
    'قرّب ملكك وأنت مأمّن الرخ.': 'Bring your king up while the rook is safe.',
    'رخين ضد ملك': 'Two rooks against the king',
    'تعمل مات سريع برخين من غير مساعدة الملك.': 'Mate quickly with two rooks without the king\'s help.',
    'رخين بيعملوا مات لوحدهم: واحد بيقفل الصف اللي ورا الملك، والتاني بيدي الكش على الصف اللي قبله. الملك بيتراجع خطوة كل نقلة لحد الحرف.': 'Two rooks mate on their own: one cuts off the rank behind the king, and the other checks along the rank in front of it. The king steps back one rank each move until it reaches the edge.',
    'رخ بيقفل، رخ بيكش. مفيش حاجة تسدّ الكش، فالملك بيمشي لحد الحرف.': 'One rook cuts off, the other checks. Nothing can block the check, so the king walks to the edge.',
    'رخ يقفل الصف اللي ورا الملك.': 'One rook cuts off the rank behind the king.',
    'الرخ التاني بيدي كش على الصف اللي قبله.': 'The other rook checks along the rank in front of it.',
    'كرّر لحد ما الملك يوصل للحرف.': 'Repeat until the king reaches the edge.',
    /* المكتبة: النصوص الجوها لينكات */
    'الموقع ما بيستضيفش أي كتاب. كل زر بيفتح الكتاب على موقعه الرسمي (أرشيف الإنترنت أو مشروع جوتنبرج أو ويكي مصدر). كتب ويكي مصدر نص بتقرأه على الإنترنت، مش ملف. كل الكتب اتنشرت قبل 1924، وتحت كل كتاب الأساس اللي اعتمدنا عليه في إنه ملكية عامة. الحكم القانوني بيختلف من بلد لبلد، فالمسجّل هنا هو أساس كل كتاب، مش استشارة قانونية.': "The site does not host any book. Every button opens the book on its official home (the Internet Archive, Project Gutenberg or Wikisource). Wikisource books are text you read online, not a file. Every book was published before 1924, and under each book is the basis we relied on for calling it public domain. The legal position differs from country to country, so what is recorded here is the basis for each book, not legal advice.",
    '، فممكن يكون غلط في بعض الكتب. استثنينا كتب الألعاب العامة والدوريات والمسرحيات. معظم الكتب بالإنجليزي والألماني والإيطالي والفرنسي.': ", so it can be wrong for some books. We left out general game books, periodicals and plays. Most of the books are in English, German, Italian and French.",
    '— William Caxton (ترجمة إنجليزية لكتاب Jacobus de Cessolis اللاتيني)، طُبع سنة 1474. من أقدم كتب الشطرنج المطبوعة، وفيه شرح القطع والقواعد وأخلاق اللاعب على طريقة زمانه.': '— William Caxton (an English translation of the Latin book by Jacobus de Cessolis), printed in 1474. One of the oldest printed chess books, explaining the pieces, the rules and a player\'s conduct in the manner of its time.',
    'ملكية عامة (Public Domain). الكتاب نُشر سنة 1474 — قبل 1924 — ومؤلفه تُوفي سنة 1492، ومشروع جوتنبرج بيوزّعه مجانًا للقراءة والتحميل. مفيش أي قيود على النسخ أو الاستخدام.': 'Public domain. The book was published in 1474 — before 1924 — its author died in 1492, and Project Gutenberg distributes it free to read and download. There are no restrictions on copying or use.',

  };

  var EXTRA = {
"كارپوف – أناند، ربع نهائي المرشحين 1991": "Karpov – Anand, 1991 Candidates quarter-final",
"الدور على الأبيض": "White to move",
"و": "and",
"، ثم": ", then",
"،": ",",
"، و": ", and",
"— الدفاع الفرنسي · 32 نقلة · الأبيض كسب · «مدفع أليخين»": "— French Defence · 32 moves · White won · \"Alekhine's Gun\"",
"— الكاتالوني · 21 نقلة · الأبيض كسب": "— Catalan · 21 moves · White won",
"— الكاتالوني · 66 نقلة · الأبيض كسب": "— Catalan · 66 moves · White won",
"— الكاتالوني · 48 نقلة · الأبيض كسب": "— Catalan · 48 moves · White won",
"أليخين كسب المباراة: 6 فوز مقابل 3 خسائر و25 تعادل، في 34 دور. وكانت أطول مباراة على اللقب لحد مباراة كاربوف وكاسباروف": "Alekhine won the match 6 wins to 3 losses with 25 draws, over 34 games. It stayed the longest world championship match until Karpov–Kasparov.",
"رجع في": "came back in",
": رابع في هاستنجز، وتاني في مارجيت 1935 و1936، ورابع في موسكو 1935، وبعدها كسب موسكو 1936 بفارق نقطة عن بوتفنيك، وتقاسم المركز الأول مع بوتفنيك في نوتنجهام 1936.": ": fourth at Hastings, second at Margate 1935 and 1936, fourth at Moscow 1935, then won Moscow 1936 by a point over Botvinnik, and shared first with Botvinnik at Nottingham 1936.",
"— افتتاح بيادق الوزيرة · 36 نقلة · الأبيض كسب": "— Queen's Pawn Opening · 36 moves · White won",
"/ حقبة": "/ Era",
"أبطال فيديه في زمن انقسام اللقب (": "FIDE champions during the split title (",
"— الصقلي، التنين · 46 نقلة · الأبيض كسب": "— Sicilian, Dragon · 46 moves · White won",
"— الصقلي، التنين · 31 نقلة · الأبيض كسب": "— Sicilian, Dragon · 31 moves · White won",
"— الصقلي، التنين · 42 نقلة · الأبيض كسب": "— Sicilian, Dragon · 42 moves · White won",
"/ أدواره": "/ His games",
"، ومع لقب فيديه": ", and with the FIDE title",
": بطل عالم فيديه في فترة انقسام اللقب.": ": FIDE world champion during the split title period.",
"— الروي لوبيز المفتوح · 28 نقلة · الأبيض كسب": "— Open Ruy Lopez · 28 moves · White won",
"، وبعدها لقب منفصل لحد 2000": ", and after that a separate title until 2000",
": تنازل عن اللقب لكابابلانكا.": ": gave up the title to Capablanca.",
"— الهولندي · 38 نقلة · الأبيض كسب": "— Dutch Defence · 38 moves · White won",
"— رفض وزن الكوينز · 36 نقلة · الأبيض كسب": "— Queen's Gambit Declined · 36 moves · White won",
"/ العب زي البطل": "/ Play like a champion",
"إيمانويل لاسكر ·": "Emanuel Lasker ·",
"ميخائيل تال ·": "Mikhail Tal ·",
"تيجران بيتروسيان ·": "Tigran Petrosian ·",
"كش مات في 3": "Mate in 3",
"كل الأبواب →": "All chapters →",
"النقاط:": "Score:",
"لسه معندكش أفضل نتيجة. ابدأ أول جولة.": "No best score yet. Play your first round.",
"اكتبوا الأسماء، والموقع ينبّه على صاحب الدور في كل نقلة، ويقول «كش» و«كش مات» بنفسه.": "Type in the names: the site tells you whose turn it is every move, and calls \"check\" and \"checkmate\" itself.",
"المعلومات التاريخية في الفصول دي متطابقة مع المراجع العامة عن تاريخ اللعبة، وأهمها كتاب": "The history in these chapters matches general references on the game, above all the book",
"، وويكيبيديا في مواد: Chaturanga، History of chess، Luis Ramírez de Lucena، World Chess Championship 1886.": ", and the Wikipedia articles: Chaturanga, History of chess, Luis Ramírez de Lucena, World Chess Championship 1886.",
"أليخين – مارشال، بادن بادن 1925 · النقلة 59": "Alekhine – Marshall, Baden-Baden 1925 · Move 59",
"أنت ناقصك 5 · 2 نقلة قانونية": "You are down 5 · 2 legal moves",
"الملك في كش. في نقلة واحدة بس بتنجّيك من المات.": "Your king is in check. Only one move saves you from mate.",
"حلّيت": "Solved",
"من 23 موقف في الجلسة دي (العدّاد على جهازك).": "of 23 positions in this session (the counter is on your device).",
"اللوحة فاضية لحد دلوقتي. اعمل حساب، العب مباراة أو حل لغز، وكن أول واحد فيها.": "The board is empty so far. Create an account, play a game or solve a puzzle, and be the first on it.",
"سؤال 1 من 6": "Question 1 of 6",
"سؤال 1 من 6 · النتيجة: 0": "Question 1 of 6 · Score: 0",
"الفيل بيتحرك إزاي؟": "How does the bishop move?",
"على الأقطار بس": "Diagonals only",
"على الخطوط الأفقية والرأسية": "Along ranks and files",
"حركة L": "L-shaped move",
"مربع واحد أي اتجاه": "One square in any direction",
"♞ مفيش إنترنت دلوقتي": "♞ No internet right now",
"الصفحة دي لسه ما اتحمّلتش على جهازك. افتح الصفحة الرئيسية، أو ارجع لما النت يرجع.": "This page has not loaded on your device yet. Open the home page, or come back when the internet does.",
"الصفحة الرئيسية": "Home page",
"جرّب تاني": "Try again",
"دي أول نقلات الافتتاح. تعرفه؟": "These are the opening moves. Do you know it?",
"الصقلية — نايدورف": "Sicilian — Najdorf",
"النيمز الهندي": "Nimzo-Indian",
"افتتاح جروب (Grob Opening)": "Grob Opening",
"قاعدة مباريات أساتذة مفتوحة. اللقطة اتاخدت بتاريخ": "Open master games database. The snapshot was taken on",
"مرة واحدة، ومخزنة على موقعنا. مفيش نداء لأي خدمة وانت بتتصفح. النسب بتتحسب من أعداد الألعاب.": "once and stored on our site. No calls to any service while you browse. Percentages are worked out from game counts.",
"فخ مشهور: لو الأبيض دفع h4 بسرعة على الفيل f5، الأسود عنده h6 وBh7 وبيكسب وقت.": "A known trap: if White pushes h4 quickly against the bishop on f5, Black has h6 and Bh7 and gains time.",
"لو الأبيض لعب c4 وNc3 وg3 بسرعة ونسي التطوير، الأسود بيدفع d4 ويقفل اللعب في صالحه.": "If White plays c4, Nc3 and g3 quickly and forgets development, Black pushes d4 and closes the position on his own terms.",
"خط الفخ الشهير: الأبيض بيدفع e5 ويقفل الفيل c8، وبعدها بيبني على الجناح الملكي كله.": "The famous trap line: White pushes e5 and shuts in the bishop on c8, then builds on the whole kingside.",
"الفخ المشهور في الإيطالية: لو الأسود لعب Nxe4 في خط معين، الأبيض بيرد بـQh5 أو Bxf7+ وبيكسب قطعة.": "The well-known trap in the Italian: if Black plays Nxe4 in a certain line, White answers Qh5 or Bxf7+ and wins a piece.",
"أشهر فخ: لو الأسود دافع بالبيدق g5 وطلع ملكه، الأبيض عنده تضحيات على f7 وh5 بتقلب الدور في كام نقلة.": "The most famous trap: if Black defends with the g5 pawn and brings his king out, White has sacrifices on f7 and h5 that turn the game in a few moves.",
"لو الأبيض أخّر التطوير واشتغل بالبيادق على الجناح، الأسود بيقفل النص وبعدها الهجوم بيبقى مش قابل للرد.": "If White delays development and works with pawns on the wing, Black closes the centre and the attack cannot be answered.",
"لو الأبيض دفع a3 بسرعة عشان يطرد الفيل، الأسود بيرد Bxc3+ وbxc3 ويبقى عنده ضعف بيادق دايم.": "If White pushes a3 quickly to drive the bishop away, Black answers Bxc3+ and bxc3 and leaves White with lasting doubled pawns.",
"الفخ الكلاسيكي: الأسود بياخد c4 ويحاول يحتفظ بالبيدق، فيبقى بعيد عن التطوير والأبيض بيستغل ده في هجوم سريع.": "The classic trap: Black takes on c4 and tries to hold the pawn, falls behind in development, and White turns that into a quick attack.",
"الفيل على b5 بيشد الحصان c6 بعيد عن الدفاع، ولو الأسود أهمل، البيدق e5 بيقع والمركز بيتفتح على ملكه.": "The bishop on b5 pulls the c6 knight away from defence, and if Black is careless the e5 pawn falls and the centre opens up against his king.",
"مفيش اسم لاعب في الرابط.": "No player name in that link.",
"جاوبت 0 من 5.": "You answered 0 of 5.",
"صفحة القواعد فيها حركة كل قطعة بالتفصيل، ومدرّب الإحداثيات بيساعدك تحفظ أسماء المربعات.": "The rules page explains how every piece moves, and the coordinates trainer helps you learn the square names.",
"مش عارف تبدأ بإيه؟": "Not sure where to start?",
"اختار ملف PGN": "Choose a PGN file",
"الصق دور بصيغة PGN أو اختار ملف، وبعدين اضغط «حمّل الدور».": "Paste a game in PGN or choose a file, then press \"Load game\".",
"ده يشمل نسخ الكود أو التصميم أو المحتوى أو إعادة نشره أو بيعه أو استعماله في منتج أو موقع تاني.": "That covers copying the code, design or content, republishing it, selling it, or using it in another product or site.",
"دقيقة واحدة · 3 محاولات · الألغاز بتتغيّر لوحدها. اضغط «ابدأ».": "One minute · 3 tries · the puzzles change by themselves. Press \"Start\".",
"ألغاز محلولة على الجهاز:": "Puzzles solved on this device:",
"10 ألغاز ورا بعض، والوقت هو الخصم. أول ما تحل لغز بيظهر اللي بعده على طول. في الآخر بيطلعلك وقتك وعدد غلطاتك، والنتيجة = الوقت + 5 ثواني على كل غلطة. المسابقة مش بتغيّر تقييمك ولا عدّاد ألغازك، هي للسرعة بس.": "10 puzzles in a row, and the clock is the opponent. The moment you solve one the next appears. At the end you see your time and your mistakes, and the score is the time plus 5 seconds for every mistake. The race does not change your rating or your puzzle counter, it is for speed only.",
"لغز:": "Puzzle:",
"غلطات:": "Mistakes:",
"لسه مفيش نتيجة في المستوى ده. أول مسابقة كاملة بتتسجل.": "No score at this level yet. Your first full race gets recorded.",
"آخر تحديث للأرقام:": "Last updated:",
"فاز": "won",
"بنتيجة": "with a score of",
"ضد": "against",
"تعادلوا": "drew",
"انتهت بالتعادل": "ended in a draw",
"ضد يوهانس زوكرتورت": "against Johannes Zukertort",
"يوهانس زوكرتورت": "Johannes Zukertort",
"ضد ميخائيل تشيجورين": "against Mikhail Chigorin",
"ميخائيل تشيجورين": "Mikhail Chigorin",
"ضد إيزيدور جونسبرج": "against Isidor Gunsberg",
"إيزيدور جونسبرج": "Isidor Gunsberg",
"ضد فرانك مارشال": "against Frank Marshall",
"فرانك مارشال": "Frank Marshall",
"ضد زيجبرت تارّاش": "against Siegbert Tarrasch",
"زيجبرت تارّاش": "Siegbert Tarrasch",
"ضد كارل شليختر": "against Carl Schlechter",
"كارل شليختر": "Carl Schlechter",
"ضد داويد يانوفسكي": "against Dawid Janowski",
"داويد يانوفسكي": "Dawid Janowski",
"ضد إفيم بوجوليوبوف": "against Efim Bogoljubov",
"إفيم بوجوليوبوف": "Efim Bogoljubov",
"ضد ديفيد برونشتاين": "against David Bronstein",
"ديفيد برونشتاين": "David Bronstein",
"واضغط": "and press",
"اضغط": "press",
"اختار": "choose",
"وبعدين": "then",
"إظهار": "Show",
"بحث": "Search",
"دخول": "Log in",
"خروج": "Log out",
"كش مات": "Checkmate",
"من سنة": "from",
"المجر": "Hungary",
"بولندا": "Poland",
"أمريكا": "United States",
"آيفون": "iPhone",
"الخنجر": "The dagger",
"الصقلي، التنين": "Sicilian, Dragon",
"الكاتالوني": "Catalan",
"الروي لوبيز المفتوح": "Open Ruy Lopez",
"افتتاح بيادق الوزيرة": "Queen's Pawn Opening",
"الهولندي": "Dutch Defence",
"رفض وزن الكوينز": "Queen's Gambit Declined",
"الصقلي، التنين المتسارع": "Sicilian, Accelerated Dragon",
"الفرنسي، ويناوير": "French, Winawer"
};
  for (var _k in EXTRA) { if (!( _k in MAP)) MAP[_k] = EXTRA[_k]; }


var COACH={"المدرّب العربي": "The Arabic coach", "خلصت": "Done", "من": "of", "تمارين.": "exercises.", "الشرح": "The lesson", "تمارين على الرقعة": "Board exercises", "دوس على القطعة وبعدين على المربع اللي عايز تروحه. مفيش خسارة: تقدر تعيد من الأول.": "Tap the piece, then the square you want to move to. Nothing is lost: you can start again.", "تلميح": "Hint", "فيديوهات للباب ده": "Videos for this chapter", "من قنوات يوتيوب الرسمية (Saint Louis Chess Club). الفيديو بيفتح لما تدوس عليه، عشان الصفحة تفضل خفيفة على النت الضعيف.": "From the official YouTube channels (Saint Louis Chess Club). The video opens when you tap it, so the page stays light on a slow connection.", "اتفرج على يوتيوب": "Watch on YouTube", "كتب مجانية قانونًا": "Free books, legally", "كتب ملكية عامة (نُشرت قبل 1929 ومؤلفوها متوفيين من سنين)، بتفتح على مشروع جوتنبرج أو أرشيف الإنترنت. أغلبها بالإنجليزي، فخدها كمصدر إضافي مش كأول كتاب.": "Public domain books (published before 1929, authors long dead), opening on Project Gutenberg or the Internet Archive. Most are in English, so treat them as extra reading, not your first book.", "اقرأ": "Read", "كمّل من هنا": "Keep going from here", "العب مباراة على مستوى الباب ده": "Play a game at this chapter's level", "شوف الحركة": "Show the move", "مبتدئ تماماً · 10–20 دقيقة": "Complete beginner · 10-20 minutes", "مبتدئ · 10–20 دقيقة": "Beginner · 10-20 minutes", "مبتدئ متقدم · 10–20 دقيقة": "Improving beginner · 10-20 minutes", "متوسط · 10–20 دقيقة": "Intermediate · 10-20 minutes", "متقدم · 10–20 دقيقة": "Advanced · 10-20 minutes", "احترافي · 10–20 دقيقة": "Professional · 10-20 minutes", "تمرين 1.": "Exercise 1.", "تمرين 2.": "Exercise 2.", "تمرين 3.": "Exercise 3.", "الباب 1: من الصفر": "Chapter 1: From zero", "تتعرف على الرقعة والقطع والقواعد، وتلعب أول نقلة في حياتك.": "Get to know the board, the pieces and the rules, and play the first move of your life.", "🔊 اسمع مقدمة الباب": "🔊 Hear the chapter intro", "الرقعة: 64 مربع": "The board: 64 squares", "الرقعة شبكة 8×8، لونين بالتبادل. كل مربع له اسم: حرف للعمود (a–h) ورقم للصف (1–8). المربع اللي على يمينك وإنت بتلعب بالأبيض اسمه h1. مش لازم تحفظهم دلوقتي، هتيجي لوحدها مع اللعب.": "The board is an 8x8 grid of alternating colours. Every square has a name: a letter for the file (a to h) and a number for the rank (1 to 8). The square on your right when you play White is h1. You don't need to memorise them now; they come on their own with play.", "مين بيمشي إزاي": "How each piece moves", "البيدق: خطوة لقدام، وبياخد على الجنبة. الحصان: حركة L وبينط فوق القطع. الفيل: على الأقطار بس. الرخ: على الخطوط المستقيمة. الوزير: الرخ والفيل في قطعة واحدة. الملك: مربع واحد في أي اتجاه.": "Pawn: one step forward, captures diagonally. Knight: an L shape, jumping over pieces. Bishop: diagonals only. Rook: straight lines. Queen: rook and bishop in one piece. King: one square in any direction.", "إزاي تكسب": "How you win", "الهدف مش تاخد كل القطع، الهدف تسدّ ملك الخصم. لو ملكه مهدد (كش) ومفيش حل: لا هروب، ولا حماية، ولا أكل للقطعة اللي بتهدد، يبقى كش مات والمات خلص.": "The aim is not to take every piece; the aim is to trap the opponent's king. If the king is attacked and there is no answer, no escape, no defence and nothing to take the attacking piece, that is checkmate and the game is over.", "قاعدتين لأول أسبوع": "Two rules for your first week", "1) متسيبش قطعة من غير حماية. 2) خرّج الحصنة والفيلة قبل ما تحرّك الوزير. القاعدتين دول وحدهم بيفرقوا مع أغلب المبتدئين.": "1) Never leave a piece undefended. 2) Bring out the knights and bishops before you move the queen. Those two rules alone make the difference for most beginners.", "القطع واحدة واحدة": "The pieces, one by one", "كل قطعة على رقعة لوحدها، والأسهم بتوريك كل المربعات اللي تقدر تروحها. دوس «اسمع» تسمع شرحها، و«شوف الحركة» تشوفها بتتحرك خطوة خطوة، وبعدها تلعبها إنت بنفسك في «دورك إنت» — ولو غلطت هنقولك السبب.": "Each piece has its own board, and the arrows show every square it can reach. Tap Listen to hear it explained, and Show the move to watch it move step by step, then play it yourself in Your turn; if you go wrong we tell you why.", "البيدق": "The pawn", "🔊 اسمع: البيدق": "🔊 Listen: the pawn", "حرّك البيدق من e2 لـ e4 — خطوتين لقدام.": "Move the pawn from e2 to e4: two squares forward.", "الحصان": "The knight", "🔊 اسمع: الحصان": "🔊 Listen: the knight", "انط بالحصان من d4 لـ f5.": "Jump the knight from d4 to f5.", "الفيل": "The bishop", "🔊 اسمع: الفيل": "🔊 Listen: the bishop", "حرّك الفيل على القطر من d4 لـ g7.": "Move the bishop along the diagonal from d4 to g7.", "الرخ": "The rook", "🔊 اسمع: الرخ": "🔊 Listen: the rook", "حرّك الرخ على العمود من d4 لـ d8.": "Move the rook along the file from d4 to d8.", "الوزير": "The queen", "🔊 اسمع: الوزير": "🔊 Listen: the queen", "حرّك الوزير على القطر من d4 لـ a7.": "Move the queen along the diagonal from d4 to a7.", "الملك": "The king", "🔊 اسمع: الملك": "🔊 Listen: the king", "حرّك الملك خطوة واحدة على الجنب من e1 لـ f1.": "Move the king one square sideways from e1 to f1.", "دوس على البيدق وبعدها على المربع اللي عايزه.": "Tap the pawn, then the square you want.", "دوس على الحصان وبعدها على المربع اللي عايزه.": "Tap the knight, then the square you want.", "دوس على الفيل وبعدها على المربع اللي عايزه.": "Tap the bishop, then the square you want.", "دوس على الرخ وبعدها على المربع اللي عايزه.": "Tap the rook, then the square you want.", "دوس على الوزير وبعدها على المربع اللي عايزه.": "Tap the queen, then the square you want.", "دوس على الملك وبعدها على المربع اللي عايزه.": "Tap the king, then the square you want.", "حرّك الحصان من g1 لـ f3": "Move the knight from g1 to f3", "حرّك الفيل من c1 لـ e3": "Move the bishop from c1 to e3", "حرّك الرخ من a1 لـ d1": "Move the rook from a1 to d1", "حركة الرخ بأمثلة بسيطة · Saint Louis Chess Club ·": "How the rook moves, with simple examples · Saint Louis Chess Club ·", "نصايح سريعة للمبتدئين · Saint Louis Chess Club ·": "Quick tips for beginners · Saint Louis Chess Club ·", "درس كامل للمبتدئ من الصفر · Saint Louis Chess Club ·": "A complete beginner lesson from zero · Saint Louis Chess Club ·", "أشهر كتاب للمبتدئين، بسيط وواضح": "The best known beginners' book, simple and clear", "دروس مرتبة من الأسهل للأصعب": "Lessons ordered from easiest to hardest", "أدوار قديمة قصيرة، حلوة للبداية": "Short old games, good for a start", "قواعد الشطرنج بالعربي": "The chess rules in Arabic", "اختبار حركة القطع": "Piece movement quiz", "مدرّب الإحداثيات": "Coordinate trainer", "← كل الأبواب": "← All chapters", "الباب 2: أول كش مات": "Chapter 2: Your first checkmate", "تعرف الكش، وتعمل كش مات في نقلة، وتشوف مات الصف الأخير بعينك.": "Learn what check is, deliver mate in one, and see back-rank mate with your own eyes.", "الكش: ملكك في خطر": "Check: your king is in danger", "لما ملكك يبقى مهدد، عندك 3 حلول بس: تهرب بملكك لمربع آمن، أو تحط قطعة بين الملك واللي بيهدد، أو تاخد القطعة اللي بتهدد. لو التلاتة مش متاحين، دي كش مات.": "When your king is attacked you have only three answers: move the king to a safe square, put a piece between the king and the attacker, or take the attacking piece. If none of the three is available, that is checkmate.", "الملك اللي قاعد ورا بيادقه بيبقى محبوس ومش لاقي مكان. لو جبت رخك أو وزيرك على نفس الصف، خلص. دي أشهر ماتة في الشطرنج كله.": "A king sitting behind its pawns is trapped with nowhere to go. Bring your rook or queen to the same rank and it is over. This is the most common mate in all of chess.", "إزاي تشوفه قبل الخصم": "How to see it before your opponent", "قبل أي نقلة، بص على صف الملك: مين واقف فيه؟ وإيه اللي بيمنع ملكه من الهروب؟ لو الحاجز بيادق، يبقى الصف ضعيف.": "Before any move, look at the king's rank: who is on it? And what stops the king from escaping? If the barrier is pawns, the rank is weak.", "تمرين العين": "Eye training", "المواقف اللي تحت كل واحد فيها كش مات في نقلة واحدة بس. خد وقتك، ومتخمّنش: عدّ المربعات اللي ملك الخصم يقدر يهرب منها.": "Each position below has a mate in one. Take your time and don't guess: count the squares the enemy king can escape to.", "كش مات في نقلة": "Mate in one", "تلات مواقف مات جاهزة. بص على ملك الخصم الأول: فين يقدر يهرب؟ لو مفيش مكان، يبقى أي كش بيخلص المات.": "Three ready mate positions. Look at the enemy king first: where can it escape? If there is nowhere, any check finishes it.", "مات الصف الأخير بالرخ": "Back-rank mate with the rook", "الرخ بيطلع لآخر صف. ملك الخصم محبوس ورا بيادقه ومش لاقي مربع يهرب له، والصف التامن فاضي قدام الرخ.": "The rook comes to the back rank. The enemy king is trapped behind its pawns with no square to run to, and the eighth rank is clear in front of the rook.", "حرّك الرخ من a1 لـ a8 — ده كش مات في نقلة.": "Move the rook from a1 to a8: that is mate in one.", "مات الصف الأخير بالوزير": "Back-rank mate with the queen", "نفس فكرة الرخ، بس بالوزير: بيغطي الصف التامن كله من بعيد، والملك مش لاقي مخرج.": "The same idea as the rook, with the queen: it covers the whole eighth rank from a distance, and the king has no way out.", "حرّك الوزير من d1 لـ d8.": "Move the queen from d1 to d8.", "مات الوزير بمساعدة الملك": "Queen mate with the king's help", "الوزير لوحده مش بيعمل مات. لازم ملكك يقف جنب ملك الخصم ويحمي الوزير وهو بيدي الكش.": "The queen cannot mate on her own. Your king has to stand next to the enemy king and protect the queen as she gives check.", "حرّك الوزير من a1 لـ a8 — المات بمساعدة الملك في g6.": "Move the queen from a1 to a8: mate with the king's help on g6.", "الأبيض يلعب وياخد كش مات في نقلة": "White to play and mate in one", "الأبيض يلعب: كش مات في نقلة بالوزير": "White to play: mate in one with the queen", "الأبيض يلعب: كش مات بالرخ في نقلة": "White to play: mate in one with the rook", "مات العالِم خطوة بخطوة · Saint Louis Chess Club ·": "The Scholar's Mate step by step · Saint Louis Chess Club ·", "إزاي تلاقي النقلات القوية · Saint Louis Chess Club ·": "How to find strong moves · Saint Louis Chess Club ·", "درّب عينك على التكتيك · Saint Louis Chess Club ·": "Train your eye for tactics · Saint Louis Chess Club ·", "مقدمة سهلة فيها مواقف مات كتير": "An easy introduction full of mating positions", "أول خطوات الافتتاح": "First steps in the opening", "أساسيات من بطل العالم الأول": "Fundamentals from the first world champion", "كش مات في 3 نقلات": "Mate in 3", "ألغاز سهلة": "Easy puzzles", "أخطاء شائعة": "Common mistakes", "الباب 3: متبلّعش قطع": "Chapter 3: Don't lose pieces", "تحمي قطعك، وتعرف إمتى تبادل وإمتى لأ، وتاخد القطعة السايبة.": "Protect your pieces, know when to trade and when not to, and take the loose piece.", "قيمة القطع": "Piece values", "بيدق 1، حصان 3، فيل 3، رخ 5، وزير 9. القيمة دي مش دقة رياضية، لكنها كافية تقرر بيها تبادل ولا لأ.": "Pawn 1, knight 3, bishop 3, rook 5, queen 9. These values are not mathematical precision, but they are enough to decide whether to trade.", "التبادل": "Trading", "لو بتاخد قطعة وبتدي واحدة، شوف الأغلى. رخ مقابل حصان مكسب واضح. وزير مقابل رخ خسارة كبيرة، حتى لو شكلها هجوم.": "If you take a piece and give one, look at the more valuable. A rook for a knight is a clear gain. A queen for a rook is a big loss, even if it looks like an attack.", "القطعة المعلّقة": "The hanging piece", "أي قطعة من غير حماية هدف. قبل ما تلعب، عدّي على قطعك واحدة واحدة: مين بيحميها؟ لو الإجابة «محدش»، دي أول حاجة تصلحها.": "Any undefended piece is a target. Before you move, go through your pieces one by one: who defends it? If the answer is nobody, that is the first thing to fix.", "العادة اللي بتفرق": "The habit that makes the difference", "بعد كل نقلة للخصم، اسأل سؤال واحد: «هو بيهدد إيه دلوقتي؟» اللي بيسأل السؤال ده بيسيب قطع أقل بكتير من غيره.": "After every opponent move, ask one question: what is he threatening now? The player who asks that leaves far fewer pieces hanging than everyone else.", "خد القطعة السايبة": "Take the loose piece", "قبل أي نقلة، عدّي على قطع الخصم: مين واقف من غير حماية؟ التلات بطاقات دي كلها قطع سايبة بتتكسب.": "Before any move, go through the enemy pieces: which one is standing undefended? The three cards below are all loose pieces you can win.", "قطعة الخصم السايبة (بالرخ)": "The enemy's loose piece (with the rook)", "وزير الخصم واقف في d4 لوحده، ومفيش أي قطعة سوداء بتحميه. الرخ بيطلع وياخده ببلاش.": "The enemy queen stands alone on d4, with no black piece defending it. The rook comes out and takes it for free.", "خد وزير الخصم بالرخ.": "Take the enemy queen with the rook.", "قطعة الخصم السايبة (بالحصان)": "The enemy's loose piece (with the knight)", "الحصان في f3 بيوصل لـ d4 بحركة L، والوزير السايب هناك في مرماه.": "The knight on f3 reaches d4 in an L shape, and the loose queen there is in its sights.", "خد الوزير بالحصان.": "Take the queen with the knight.", "قطعة الخصم السايبة (بالفيل)": "The enemy's loose piece (with the bishop)", "الفيل في c1 بيشوف القطر لحد f4، ورخ الخصم واقف هناك من غير حماية.": "The bishop on c1 sees down the diagonal to f4, and the enemy rook stands there undefended.", "خد رخ الخصم بالفيل.": "Take the enemy rook with the bishop.", "وزير الخصم واقف لوحده. خده": "The enemy queen is standing alone. Take it", "حصان الخصم من غير حماية. خده": "The enemy knight is undefended. Take it", "الأبيض يلعب ويفوز. فكّر في القطعة اللي مش محمية": "White to play and win. Think about the undefended piece", "إزاي تختار نقلتك وتحسبها · Saint Louis Chess Club ·": "How to choose and calculate your move · Saint Louis Chess Club ·", "حصة أساسيات كاملة · Saint Louis Chess Club ·": "A full fundamentals class · Saint Louis Chess Club ·", "درس محلّل لمباراة كاملة · Saint Louis Chess Club ·": "An annotated full game · Saint Louis Chess Club ·", "بطل العالم يشرح الأفكار الأساسية": "A world champion explains the basic ideas", "أشهر الأخطاء": "Common mistakes", "ألغاز": "Puzzles", "تكتيكات الأبطال": "Champions' tactics", "الباب 4: التكتيك: الشوكة والتثبيت": "Chapter 4: Tactics: the fork and the pin", "تشوف الأفكار اللي بتكسب قطع: شوكة، تثبيت، كش مكشوف، تخليل.": "See the ideas that win pieces: the fork, the pin, the discovered check and the skewer.", "الشوكة": "The fork", "قطعة واحدة بتهدد اتنين في نفس الوقت. الحصان أشهر واحد فيها لأنه بيهدد مربعات محدش شايفها. لو الخصم خد واحدة، بتاخد إنت التانية.": "One piece threatens two at once. The knight is the most famous for it, because it threatens squares nobody is watching. If the opponent takes one, you take the other.", "التثبيت": "The pin", "قطعة مش بتقدر تتحرك لأن وراها حاجة أهم: ملك أو وزير. القطعة المثبتة بتبقى شبه مش موجودة، فتقدر تهاجمها براحتك.": "A piece that cannot move because something more important is behind it: the king or the queen. A pinned piece is almost not there, so you can attack it freely.", "الكش المكشوف": "The discovered check", "بتحرّك قطعة، والقطعة اللي وراها بتدي كش. الخصم لازم يرد على الكش، وإنت بتبقى كسبت نقلة مجانية.": "You move one piece and the piece behind it gives check. The opponent must answer the check, and you have won a free move.", "التخليل": "The skewer", "عكس التثبيت: بتخلي القطعة الغالية تتحرك، وبعدها تاخد اللي وراها. أشهر مثال: كش على الملك فيتحرك، وتاخد الوزير اللي وراه.": "The opposite of the pin: you make the valuable piece move, then take what was behind it. The classic example: check on the king, the king moves, and you take the queen behind it.", "الشوكة والتثبيت": "The fork and the pin", "تلات أفكار تكتيكية بتكسب قطع من غير مات: شوكة، تثبيت، وكش مكشوف. كل واحدة في نقلة واحدة.": "Three tactical ideas that win pieces without mate: the fork, the pin and the discovered check. Each in a single move.", "الشوكة بالحصان": "The knight fork", "الحصان بيروح c7 ويهدد حاجتين مرة واحدة: الملك في e8 والرخ في a8. الخصم لازم يهرب بالملك، وإنت بتاخد الرخ.": "The knight goes to c7 and threatens two things at once: the king on e8 and the rook on a8. The opponent has to move the king, and you take the rook.", "روح بالحصان لـ c7 واعمل شوكة على الملك والرخ.": "Send the knight to c7 and fork the king and the rook.", "الفيل بيروح b5 ويثبّت الحصان في c6: الحصان مش يقدر يتحرك لأن وراه الملك.": "The bishop goes to b5 and pins the knight on c6: the knight cannot move because the king is behind it.", "ثبّت الحصان بالفيل: من d3 لـ b5.": "Pin the knight with the bishop: from d3 to b5.", "الفيل في e5 سادد الكش على الملك. أول ما يتحرك على أي مربع، الرخ في e1 بيدي كش من ورا.": "The bishop on e5 is blocking the check on the king. The moment it moves to any square, the rook on e1 gives check from behind.", "حرّك الفيل من e5 وافتح الكش بالرخ.": "Move the bishop off e5 and open the check from the rook.", "الأبيض يلعب. فين أقوى نقلة؟": "White to play. Where is the strongest move?", "الأبيض يلعب: دور على تكتيك على جناح الملك": "White to play: look for a tactic on the kingside", "الأبيض يلعب: الوزير والرخ عندهم فكرة": "White to play: the queen and rook have an idea", "درس افتتاح للمبتدئين · Saint Louis Chess Club ·": "An opening lesson for beginners · Saint Louis Chess Club ·", "الافتتاح الإيطالي · Saint Louis Chess Club ·": "The Italian Game · Saint Louis Chess Club ·", "افتتاحيات وتكتيك للمبتدئ · Saint Louis Chess Club ·": "Openings and tactics for beginners · Saint Louis Chess Club ·", "أفكار وسط اللعب: أعمدة، أقطار، خطط": "Middlegame ideas: files, diagonals, plans", "ألغاز مصنّفة": "Graded puzzles", "موسوعة الافتتاحيات": "Openings encyclopedia", "الباب 5: النهايات: البيدق ملك": "Chapter 5: Endgames: the pawn is king", "تعرف إمتى البيدق يفوز، وإزاي تستخدم ملكك، وإزاي تعمل مات بالرخ.": "Learn when a pawn wins, how to use your king, and how to mate with a rook.", "في النهاية، البيدق هو البطل": "In the endgame, the pawn is the hero", "لو وصل البيدق لآخر صف، بيترقى لأي قطعة (غالباً وزير). كل نهاية ملك وبيدق بتتحسم بسؤال واحد: هل ملكك بيوصل قدام البيدق ولا لأ؟": "If the pawn reaches the far rank it promotes to any piece, usually a queen. Every king-and-pawn ending comes down to one question: can your king get in front of the pawn or not?", "ملكك قطعة قوية": "Your king is a strong piece", "في وسط اللعب بتخبي ملكك. في النهاية بيطلع يشتغل: يحمي البيادق، ياخد مربعات، ويسد طريق ملك الخصم.": "In the middlegame you hide your king. In the endgame it comes out to work: guarding pawns, taking squares, and blocking the enemy king.", "التقابل": "The opposition", "لما الملكين يقفوا قصاد بعض بمربع فاضي بينهم، اللي عليه الدور بيخسر مربع. الفكرة البسيطة دي بتحسم نهايات كتير.": "When the two kings stand opposite each other with one empty square between them, the side to move loses a square. That simple idea settles many endgames.", "مات بالرخ": "Mate with the rook", "رخ وملك بيعملوا مات لأي ملك لوحده. الطريقة: الملك بيقرب، والرخ بيقفل الصفوف واحدة واحدة، لحد ما الملك يبقى على الحرف.": "A rook and king mate a lone king. The method: the king comes closer and the rook shuts the ranks one by one, until the king is on the edge.", "النهايات على الرقعة": "Endgames on the board", "النهاية بتحسم بحاجتين: بيدق بيترقى، أو رخ وملك بيعملوا مات. جرّبهم بإيدك.": "An endgame is settled by two things: a pawn promoting, or a rook and king mating. Try both yourself.", "البيدق اللي بيوصل آخر صف بيترقى لأي قطعة — غالبًا وزير. ده أكبر مكسب في النهاية.": "A pawn that reaches the far rank promotes to any piece, usually a queen. That is the biggest gain in an endgame.", "مات بالرخ والملك": "Mate with the rook and king", "ملكك في g6 قافل على ملك الخصم، والرخ بيطلع لـ a8 ويدي الكش الأخير. الرخ لوحده مش بيعمل مات، لازم الملك يساعده.": "Your king on g6 is blocking the enemy king, and the rook comes to a8 for the final check. A rook alone does not mate; the king has to help.", "البيدق على a7. ترقّيه": "The pawn is on a7. Promote it", "الأبيض يلعب: كش مات بالرخ": "White to play: mate with the rook", "الأبيض يلعب: النهاية بتحسم بالتكتيك": "White to play: the endgame is settled by tactics", "نهايات أساسية لازم تعرفها · Saint Louis Chess Club ·": "Basic endgames you must know · Saint Louis Chess Club ·", "نهايات الرخ · Saint Louis Chess Club ·": "Rook endgames · Saint Louis Chess Club ·", "دراسات نهايات للمبتدئين · Saint Louis Chess Club ·": "Endgame studies for beginners · Saint Louis Chess Club ·", "مجموعة نهايات مصنّفة": "A graded set of endgames", "تفصيل نهاية الوزير ضد الملك": "Queen against king in detail", "تحليل موقف": "Position analysis", "الباب 6: من التحليل للاحتراف": "Chapter 6: From analysis to professionalism", "تحلل مباراتك بنفسك، وتلاقي نمط أخطائك، وتدرّب عليه.": "Analyse your own games, find the pattern in your mistakes, and train it.", "3 أسئلة بعد كل مباراة": "Three questions after every game", "فين أول نقلة حسّيت إنك مش مرتاح فيها؟ ليه؟ وإيه اللي هتعمله المرة الجاية؟ الإجابات دي أهم من نتيجة المباراة نفسها.": "Where was the first move you felt uncomfortable with? Why? And what will you do next time? Those answers matter more than the result itself.", "نمطك بيتكرر": "Your pattern repeats", "أغلب اللاعبين بيغلطوا نفس الغلطة 5 مرات في 10 مباريات: بيسيبوا قطع، أو بيفتحوا ملكهم، أو بيطلعوا الوزير بدري. المدرّب بيسجّل النمط ده بعد كل مباراة.": "Most players make the same mistake five times in ten games: leaving pieces hanging, opening up their king, or bringing the queen out early. The coach records that pattern after every game.", "أسبوع على نمط واحد": "One week on one pattern", "اختار نمط واحد، ودرّب عليه 10 دقايق كل يوم لمدة أسبوع. التحسن في نقطة واحدة أقوى من القراءة عن عشرة مواضيع.": "Pick one pattern and train it ten minutes a day for a week. Improving at one thing beats reading about ten.", "افتتاح واحد لكل لون": "One opening for each colour", "مش محتاج 20 افتتاحية. محتاج افتتاح واحد بالأبيض وواحد بالأسود تعرفهم كويس، وتفهم خطتهم مش نقلاتهم بس.": "You don't need twenty openings. You need one with White and one with Black that you know well, and you understand their plans, not just their moves.", "تكتيك المستوى العالي": "Higher-level tactics", "الفرق بين اللاعب القوي والاحترافي إنه بيشوف الفكرة قبل ما يلعبها. الفكرتين دول بيجيبوا قطعة غالية من غير ماتش طويل.": "The difference between a strong player and a professional is seeing the idea before playing it. These two ideas win a valuable piece without a long fight.", "الفيل بيروح d4 ويدي كش على الملك في g7، والوزير في h8 واقف وراه على نفس القطر. الملك يهرب، وإنت بتاخد الوزير.": "The bishop goes to d4 and gives check to the king on g7, with the queen on h8 standing behind it on the same diagonal. The king moves, and you take the queen.", "خالل: حرّك الفيل لـ d4 بحيث يهدد الملك والوزير.": "Skewer: move the bishop to d4 so it threatens the king and the queen.", "شوكة الوزير": "The queen fork", "الوزير بيروح b3 ويدي كش على الملك في g8، وفي نفس الوقت بيشوف الرخ في a2. كش وتهديد في نقلة واحدة.": "The queen goes to b3, checks the king on g8 and sees the rook on a2 at the same time. Check and a threat in one move.", "روح بالوزير لـ b3 واعمل شوكة على الملك والرخ.": "Send the queen to b3 and fork the king and the rook.", "مستوى صعب: الأبيض يلعب. فين الفكرة؟": "Hard level: White to play. Where is the idea?", "مستوى صعب: الأبيض يلعب. دور على أطول سلسلة": "Hard level: White to play. Look for the longest sequence", "تحليل مباراة كاملة بأسلوب المدرب · Saint Louis Chess Club ·": "A full game analysed the way a coach does · Saint Louis Chess Club ·", "مباريات تستحق الحفظ · Saint Louis Chess Club ·": "Games worth memorising · Saint Louis Chess Club ·", "شرح مباراة تاريخية نقلة بنقلة · Saint Louis Chess Club ·": "A historic game explained move by move · Saint Louis Chess Club ·", "شرح افتتاحيات وأدوار": "Openings and games explained", "أدوار مورفي: أسلوب هجومي نضيف": "Morphy's games: clean attacking style", "أقدم كتاب شرح البيادق والخطط": "The oldest book on pawns and plans"};
  for (var ck in COACH) { if (MAP[ck] === undefined) MAP[ck] = COACH[ck]; }
  var CATS = {
    'افتتاحيات':'openings','نهايات':'endgames','تاريخ':'history','سير ومباريات':'biography and games',
    'تكتيك':'tactics','استراتيجية':'strategy','تعليم وأساسيات':'teaching and basics',
    'تحليل مباريات':'game analysis','لغة أخرى':'other languages','فهارس ومراجع':'indexes and references'
  };
  function tailfix(s) {
    s = s.replace(/تاريخ وفاة المؤلف غير مذكور، والنشر قبل 1901/g, "The author's death date is not recorded, and the book came out before 1901.");
    s = s.replace(/وفاة المؤلف: ([^()]+?) \(توفي (\d+)\)/g, 'Author: $1 (died $2)');
    s = s.replace(/وفاة المؤلف: (\d+)/g, 'Author died in $1');
    return s;
  }
  function catfix(s) {
    /* Exact whole-string matches only. Substring replacement used to turn
       مدرّب الافتتاحيات into مدرّب الopenings and موسوعة النهايات into موسوعة الendgames. */
    if (CATS[s]) return CATS[s];
    return s;
  }

  var RULES = [
    [/^(\d+) فيديو من (\d+)$/, '$1 of $2 videos'],
    [/^(.*public domain)\. تاريخ وفاة المؤلف غير مذكور، والنشر قبل 1901$/, "$1. The author's death date is not recorded, and the book came out before 1901."],
    [/^(.*public domain)\. وفاة المؤلف: ([^()]+?) \(توفي (\d+)\)$/, '$1. Author: $2 (died $3).'],
    [/^(.*public domain)\. وفاة المؤلف: (\d+)$/, '$1. Author died in $2.'],
    [/^شوف الـ(\d+) كتاب في (.+)$/, 'See the $1 books in $2'],
    [/^(\d+) موقف$/, '$1 positions'],
    [/^([\d.]+) ألف مشترك$/, '$1 thousand subscribers'],
    [/^([\d.]+) مليون مشترك$/, '$1 million subscribers'],
    [/^آخر تحديث: (.*)$/, 'Last updated: $1'],
    [/^(\d+) من (\d+)$/, '$1 of $2'],
    [/^(\d+) من (\d+) كتاب$/, '$1 of $2 books'],
    [/^(\d+) صفحة$/, '$1 pages'],
    [/^وفاة المؤلف: (\d{4})$/, "Author's death: $1"],
    [/^تاريخ وفاة المؤلف غير مذكور، والنشر قبل (\d{4})$/, "The author's death date is not recorded, and publication was before $1"],
    [/^نسخة مصوّرة من أرشيف الإنترنت \(عن مكتبة الهند الرقمية\)\. نُشر سنة (\d{4})، قبل (\d{4})، فهو ملكية عامة\./, 'Scanned copy from the Internet Archive (via the Digital Library of India). Published in $1, before $2, so it is in the public domain.'],
    [/^نسخة مصوّرة من أرشيف الإنترنت\. نُشر سنة (\d{4})، قبل (\d{4})، فهو ملكية عامة\./, 'Scanned copy from the Internet Archive. Published in $1, before $2, so it is in the public domain.'],
    [/^مشروع جوتنبرج\. نُشر سنة (\d{4})، قبل (\d{4})، فهو ملكية عامة\./, 'Project Gutenberg. Published in $1, before $2, so it is in the public domain.'],
    [/^نص مُراجَع على ويكي مصدر\. نُشر سنة (\d{4})، قبل (\d{4})، فهو ملكية عامة\./, 'Proofread text from Wikisource. Published in $1, before $2, so it is in the public domain.'],
    [/^تاريخ وفاة المؤلف غير مذكور، والنشر قبل 1901$/, 'The author\'s death date is not recorded, and publication was before 1901'],
    [/^وفاة المؤلف غير مذكور$/, 'The author\'s death is not recorded'],
    [/^وفاة المؤلف: (.*) \(توفي (\d{4})\)$/, "Author's death: $1 (died $2)"]
  ];

  var LANGS = { 'إنجليزي': 'English', 'إيطالي': 'Italian', 'ألماني': 'German', 'فرنسي': 'French',
    'إسباني': 'Spanish', 'لاتيني': 'Latin', 'أردو': 'Urdu', 'سنسكريتي': 'Sanskrit', 'عربي': 'Arabic' };


  var ARD = {'0':'0','1':'1','2':'2','3':'3','4':'4','5':'5','6':'6','7':'7','8':'8','9':'9'};
  function ad(s) { return s.replace(/[0-9]/g, function (c) { return ARD[c]; }); }

  function tr(s) {
    s = s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
    var gm = s.match(/^(—|–|-)?\s*(.+?)\s*·\s*([0-90-9]+)\s*نقلة\s*·\s*(الأبيض كسب|الأسود كسب|تعادل)$/);
    if (gm && MAP[gm[2]]) return (gm[1] ? '— ' : '') + MAP[gm[2]] + ' · ' + ad(gm[3]) + ' moves · ' + MAP[gm[4]];
    var bc = s.match(/^\/\s*(.+)$/);
    if (bc) {
      if (MAP[bc[1]]) return '/ ' + MAP[bc[1]];
      var bc2 = bc[1].match(/^(البطل|الفصل|الدرس|الباب)\s*([0-90-9]+)$/);
      if (bc2) return '/ ' + ({ 'البطل':'Champion', 'الفصل':'Chapter', 'الدرس':'Lesson', 'الباب':'Chapter' })[bc2[1]] + ' ' + ad(bc2[2]);
    }
    var ar2 = s.match(/^(←|→)?\s*(البطل|الفصل|الدرس|الباب)\s*([0-90-9]+)\s*(←|→)?$/);
    if (ar2) return (ar2[1] ? ar2[1] + ' ' : '') + ({ 'البطل':'Champion', 'الفصل':'Chapter', 'الدرس':'Lesson', 'الباب':'Chapter' })[ar2[2]] + ' ' + ad(ar2[3]) + (ar2[4] ? ' ' + ar2[4] : '');
    if (/^[0-9]+$/.test(s)) return ad(s);
    var ch = s.match(/^(البطل|الفصل|الدرس|الباب)\s*([0-90-9]+)$/);
    if (ch) return ({ 'البطل':'Champion', 'الفصل':'Chapter', 'الدرس':'Lesson', 'الباب':'Chapter' })[ch[1]] + ' ' + ad(ch[2]);
    var mv = s.match(/^النقلة\s*([0-90-9]+)\s*من\s*([0-90-9]+)$/);
    if (mv) return 'Move ' + ad(mv[1]) + ' of ' + ad(mv[2]);
    var wc = s.match(/^(.+?)\s*—\s*بطل العالم\s*$/);
    if (wc && MAP[wc[1]]) return MAP[wc[1]] + ' — World Champion';

    var rl = s.match(/^—\s*(.+?)\s*·\s*([0-9\u0660-\u0669]+)\s*نقلة\s*·\s*(.+)$/);
    if (rl) {
      var _on = MAP[rl[1]];
      if (!_on) return null;
      var _rs = rl[3].replace(/[«»]/g, '"').trim();
      var _rsm = { 'الأبيض كسب':'White won', 'الأسود كسب':'Black won', 'تعادل':'Draw', 'تعادلوا':'Draw' };
      return '— ' + _on + ' · ' + ad(rl[2]) + ' moves · ' + (_rsm[_rs] || MAP[_rs] || _rs);
    }
    if (MAP[s] !== undefined) return MAP[s];
    var sq = s.replace(/\s+/g, ' ');
    if (sq !== s && MAP[sq] !== undefined) return MAP[sq];
    var lm = s.match(/^(\S+) \((\d+)\)$/);
    if (lm) { var nm = LANGS[lm[1]] || MAP[lm[1]]; if (nm) return nm + ' (' + lm[2] + ')'; }
    var sm = s.match(/^·\s*(\S+?)\s*·?$/);
    if (sm) { var sn = LANGS[sm[1]] || MAP[sm[1]]; if (sn) return '· ' + sn; }
    var km = s.match(/^الفارس في ([a-h][1-8])\. لف على الـ25 مربع، كل مربع مرة واحدة\.$/);
    if (km) return 'The knight is on ' + km[1] + '. Tour all 25 squares, each square once.';
    for (var i = 0; i < RULES.length; i++) {
      if (RULES[i][0].test(s)) return tailfix(s.replace(RULES[i][0], RULES[i][1]));
    }
    var cf = catfix(s);
    if (cf !== s) return cf;
    return null;
  }

  var orig = [];   /* [{node, text}] */
  var busy = false;

  function pageIsEnglish() {
    try {
      if (document.documentElement.getAttribute('data-force-lang') === 'en') return true;
      if ((document.documentElement.getAttribute('lang') || '').slice(0, 2) === 'en') return true;
      var path = location.pathname || '/';
      if (path === '/shatranj') path = '/';
      else if (path.indexOf('/shatranj/') === 0) path = path.slice('/shatranj'.length) || '/';
      if (path === '/en' || path.indexOf('/en/') === 0) return true;
    } catch (e) {}
    return typeof window.getLang === 'function' && window.getLang() === 'en';
  }
  function apply() {
    var en = pageIsEnglish();
    if (!en) {
      for (var i = 0; i < orig.length; i++) {
        try { orig[i].node.nodeValue = orig[i].text; } catch (e) {}
      }
      orig = [];
      return;
    }
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    var n = w.nextNode();
    while (n) {
      var raw = n.nodeValue;
      var t = raw.trim();
      if (t.length > 0 && (/[\u0600-\u06FF]/.test(t) || /^[\u0660-\u0669]+$/.test(t))) {
        var p = n.parentElement;
        if (p && !p.closest('.sitesbar') && !p.closest('#lang') && !p.closest('script') && !p.closest('style')) {
          var out;
          var bcx = t.match(/^[\u2190\u2192]\s*(\u0627\u0644\u0628\u0627\u0628|\u0627\u0644\u0641\u0635\u0644|\u0627\u0644\u062f\u0631\u0633|\u0627\u0644\u0628\u0637\u0644)\s*([0-9\u0660-\u0669]+)$/);
          if (bcx && !/^A$/i.test(p.tagName)) {
            out = '\u203a ' + ({ '\u0627\u0644\u0628\u0637\u0644':'Champion', '\u0627\u0644\u0641\u0635\u0644':'Chapter', '\u0627\u0644\u062f\u0631\u0633':'Lesson', '\u0627\u0644\u0628\u0627\u0628':'Chapter' })[bcx[1]] + ' ' + ad(bcx[2]);
          } else { out = tr(t); }
          if (out) {
            orig.push({ node: n, text: raw });
            n.nodeValue = raw.replace(t, out);
          }
        }
      }
      n = w.nextNode();
    }
  }

  window.__pageLang = function () {
    if (busy) return;
    busy = true;
    setTimeout(function () { busy = false; try { apply(); } catch (e) {} }, 30);
  };

  function startApply() { setTimeout(apply, 60); setTimeout(apply, 400); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startApply);
  else startApply();
  window.addEventListener('load', function () { setTimeout(apply, 80); });
  /* المحتوى اللي بيتولد بعد كده (كتب، أخبار، نهايات، ألعاب) */
  var t = null;
  function watch() {
    if (!window.MutationObserver || !document.body) return;
    var mo = new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(apply, 150);
    });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
  else watch();
})();
