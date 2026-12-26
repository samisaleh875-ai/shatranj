/* موسوعة الأنماط التكتيكية — شروح أصلية بالعربية والإنجليزية. الأمثلة تُحمَّل من ألغاز CC0 في rated-puzzles.js */
window.MOTIFS_DATA = [
  {
    id: 'fork', tag: 'fork',
    ar: { title: 'الشوكة', body: 'الشوكة نقلة تهاجم قطعتين أو أكثر في الوقت نفسه. الحصان أشهر من ينفّذها، لكن البيدق والوزير والرخ يستطيعون ذلك أيضًا. ابحث عن قطع الخصم غير المحمية أو المتباعدة على مربعات يمكن لقطعة واحدة أن تصل إليها.' },
    en: { title: 'Fork', body: 'A fork is a move that attacks two or more enemy pieces at once. Knights are famous for it, but pawns, queens and rooks can fork as well. Look for undefended or loosely placed enemy pieces that one of your units can hit together.' }
  },
  {
    id: 'pin', tag: 'pin',
    ar: { title: 'التثبيت', body: 'التثبيت يمنع قطعة من الحركة لأنها تحمي قطعة أهم خلفها، وغالبًا الملك. القطعة المثبتة قد تبقى قادرة على الأخذ أحيانًا، لكنها لا تستطيع مغادرة الخط. استغل التثبيت بزيادة الضغط على القطعة المقيّدة.' },
    en: { title: 'Pin', body: 'A pin stops a piece from moving freely because a more valuable piece, often the king, sits behind it. The pinned piece may still capture in some cases, but it cannot leave the line. Increase the pressure on the pinned unit while it is stuck.' }
  },
  {
    id: 'skewer', tag: 'skewer',
    ar: { title: 'السيخ', body: 'السيخ عكس التثبيت في الترتيب: القطعة الأثمن تكون في الأمام، فإذا تحركت كُشفت القطعة التي خلفها. الرخ والوزير والفيل يصنعون الأسياخ على الخطوط المفتوحة. راقب الملك والوزير إذا وقفا على خط واحد.' },
    en: { title: 'Skewer', body: 'A skewer is the reverse order of a pin: the more valuable piece stands in front, and when it steps aside the piece behind it falls. Rooks, queens and bishops create skewers on open lines. Watch for a king and queen sharing one rank, file or diagonal.' }
  },
  {
    id: 'discoveredAttack', tag: 'discoveredAttack',
    ar: { title: 'الهجوم المكتشف', body: 'في الهجوم المكتشف تتحرك قطعة فتكشف هجوم قطعة أخرى كانت خلفها. النقلة نفسها قد تكون هادئة أو تشكل تهديدًا ثانيًا، فيصبح على الخصم مواجهة خطرين. ابحث عن قطعك المتراصة على خط واحد مع هدف ثمين.' },
    en: { title: 'Discovered attack', body: 'In a discovered attack, one piece moves and uncovers an attack from another piece that stood behind it. The moving piece may itself create a second threat, so the opponent faces two problems at once. Look for your own pieces lined up with a valuable target.' }
  },
  {
    id: 'doubleCheck', tag: 'doubleCheck',
    ar: { title: 'الكش المزدوج', body: 'الكش المزدوج يعني أن الملك يتعرّض لهجوم من قطعتين في النقلة نفسها. لا يمكن صدّ الكشين معًا بحجب أو أخذ، لذلك يجب على الملك أن يتحرك. هذا يجعل الكش المزدوج من أقوى أدوات الهجوم.' },
    en: { title: 'Double check', body: 'A double check means the king is attacked by two pieces on the same move. You cannot block both checks or capture both attackers, so the king must move. That is why a double check is one of the strongest attacking tools.' }
  },
  {
    id: 'deflection', tag: 'deflection',
    ar: { title: 'الإبعاد', body: 'الإبعاد يجبر قطعة مدافعة على ترك المربع أو الخط الذي تحميه. قد يتم ذلك بتضحية أو بكش أو بتهديد لا يمكن تجاهله. بعد أن تبتعد القطعة المدافعة يصبح الهدف الأصلي مكشوفًا.' },
    en: { title: 'Deflection', body: 'Deflection forces a defending piece to leave the square or line it is guarding. A sacrifice, a check, or a threat that cannot be ignored can all do the job. Once the defender steps away, the original target is exposed.' }
  },
  {
    id: 'attraction', tag: 'attraction',
    ar: { title: 'الجذب', body: 'الجذب يستدرج قطعة الخصم، وغالبًا الملك، إلى مربع غير مناسب. التضحية هنا طُعم: القطعة المأخوذة تنتقل إلى خانة تسمح بشوكة أو كش أو كسب مادة. راقب المربعات التي يصبح فيها الملك عرضة لهجوم مزدوج.' },
    en: { title: 'Attraction', body: 'Attraction lures an enemy piece, often the king, onto an unfavourable square. The sacrifice is bait: the capturing piece lands where a fork, check or material gain becomes possible. Watch for squares where the king would become vulnerable to a double attack.' }
  },
  {
    id: 'clearance', tag: 'clearance',
    ar: { title: 'إخلاء الخط', body: 'إخلاء الخط يزيل قطعة صديقة تعترض طريق هجوم أو مربعًا تحتاجه قطعة أخرى. قد يكون الإخلاء بتضحية أو بنقلة هادئة تفتح العمود أو القطر. بعد الإخلاء تصل القطعة الأقوى إلى هدفها مباشرة.' },
    en: { title: 'Clearance', body: 'Clearance removes a friendly piece that blocks an attack or occupies a square another piece needs. The clearance may be a sacrifice or a quiet move that opens a file or diagonal. After the path is free, the stronger piece reaches its target at once.' }
  },
  {
    id: 'interference', tag: 'interference',
    ar: { title: 'قطع الاتصال', body: 'قطع الاتصال يضع قطعة بين مدافع وهدفه، فيقطع خط الحماية. الرخ أو الفيل قد يعتمدان على خط مفتوح، وإغلاق هذا الخط يترك القطعة المحمية بلا سند. ابحث عن قطع الخصم التي تحمي بعضها عبر مسافة طويلة.' },
    en: { title: 'Interference', body: 'Interference places a piece between a defender and its target, cutting the line of protection. A rook or bishop may rely on an open line, and closing that line leaves the guarded piece unsupported. Look for enemy pieces that protect each other across a long distance.' }
  },
  {
    id: 'xRayAttack', tag: 'xRayAttack',
    ar: { title: 'هجوم الأشعة', body: 'هجوم الأشعة يعني أن قطعة تهاجم هدفًا عبر قطعة أخرى تقف بينهما، أو تحمي قطعة صديقة من خلفها. الرخ والوزير يظهران هذا النمط كثيرًا على الأعمدة. فهم الأشعة يساعدك على رؤية الحماية غير المباشرة والكشوف البعيدة.' },
    en: { title: 'X-ray attack', body: 'An X-ray attack means a piece attacks a target through another piece standing between them, or defends a friendly piece from behind. Rooks and queens show this pattern often on files and ranks. Seeing the X-ray helps you notice indirect protection and distant threats.' }
  },
  {
    id: 'trappedPiece', tag: 'trappedPiece',
    ar: { title: 'القطعة المحاصرة', body: 'القطعة المحاصرة لا تجد مربعًا آمنًا تهرب إليه، حتى لو لم تكن مهددة بالأخذ فورًا. الوزير المتقدم أكثر من اللازم يقع في هذا الفخ كثيرًا. أغلق طرق الهروب ثم هاجم القطعة بعد أن تفقد حركتها.' },
    en: { title: 'Trapped piece', body: 'A trapped piece has no safe square to escape to, even if it is not captured at once. A queen that has wandered too far forward often falls into this net. Close the escape routes first, then attack the piece after it has lost its mobility.' }
  },
  {
    id: 'intermezzo', tag: 'intermezzo',
    ar: { title: 'النقلة البينية', body: 'النقلة البينية، وتُعرف أيضًا باسم التسفيشنزوغ، هي نقلة تُدرج قبل الرد المتوقع. بدل الأخذ الفوري تعطي كشًا أو تهديدًا أقوى، ثم تعود لإكمال الفكرة. هذا النمط يقلب حساب الخصم لأنه يغيّر ترتيب النقلات.' },
    en: { title: 'Zwischenzug (intermezzo)', body: 'An intermezzo, also called a zwischenzug, is an in-between move played before the expected reply. Instead of recapturing at once, you insert a check or a stronger threat, then return to the original idea. This pattern upsets the opponent’s calculation because it changes the order of moves.' }
  },
  {
    id: 'quietMove', tag: 'quietMove',
    ar: { title: 'النقلة الهادئة', body: 'النقلة الهادئة لا تعطي كشًا ولا تأخذ قطعة، ومع ذلك تكون أقوى نقلة في الموقف. غالبًا تجهّز تهديدًا لا يمكن ردّه، أو تقطع مربع هروب. درّب عينك على النقلات الصامتة بعد سلسلة من الأخذ والكش.' },
    en: { title: 'Quiet move', body: 'A quiet move gives no check and captures nothing, yet it is the strongest move in the position. It often prepares a threat that cannot be met, or takes away an escape square. Train your eye to look for silent moves after a sequence of captures and checks.' }
  },
  {
    id: 'sacrifice', tag: 'sacrifice',
    ar: { title: 'التضحية', body: 'التضحية تقدّم مادة عن قصد مقابل هجوم أو كسب أكبر لاحقًا. ليست كل تضحية صحيحة؛ يجب أن ترى التعويض بوضوح: كش مستمر، أو استعادة المادة، أو مات. احسب النقلات حتى نهاية التسلسل قبل أن تتخلى عن القطعة.' },
    en: { title: 'Sacrifice', body: 'A sacrifice deliberately gives up material for an attack or a larger gain later. Not every sacrifice is sound; you must see the compensation clearly: a lasting attack, recovered material, or mate. Calculate to the end of the sequence before you let the piece go.' }
  },
  {
    id: 'backRankMate', tag: 'backRankMate',
    ar: { title: 'مات الصف الأخير', body: 'مات الصف الأخير يحدث عندما يحاصر الملك بيادقه أو قطعه على الصف الأخير، فيصل رخ أو وزير ويعطي الكش دون مربع هروب. غياب «نافذة» للبيدق يجعل الملك ضعيفًا. راقب الصف الأخير قبل أن تبدأ هجومًا على الجناح.' },
    en: { title: 'Back-rank mate', body: 'Back-rank mate happens when the king is boxed in by its own pawns or pieces on the last rank, and a rook or queen checks with no escape square. Without a pawn “luft” window the king is fragile. Check the back rank before you start a wing attack.' }
  },
  {
    id: 'hangingPiece', tag: 'hangingPiece',
    ar: { title: 'القطعة المعلّقة', body: 'القطعة المعلّقة غير محمية ويمكن أخذها دون مقابل. كثير من الألغاز يبدأ بسؤال بسيط: هل هناك قطعة بلا حماية؟ قبل كل نقلة امسح الرقعة بحثًا عن قطع الخصم المكشوفة وقطعك أنت.' },
    en: { title: 'Hanging piece', body: 'A hanging piece is undefended and can be taken for nothing. Many puzzles begin with a simple question: is any piece unprotected? Before every move, scan the board for loose enemy pieces and for your own.' }
  }
];
