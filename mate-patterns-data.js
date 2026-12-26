/* أنماط الكش مات — شروح أصلية. التدريبات من ألغاز CC0 في rated-puzzles.js حسب الوسم th. */
window.MATE_PATTERNS = [
  {
    id: 'backRankMate', tag: 'backRankMate',
    ar: { title: 'مات الصف الأخير', body: 'الرخ أو الوزير يعطي الكش على الصف الأخير بينما الملك محبوس خلف بيادقه. الحل الدفاعي الأشهر هو فتح نافذة لأحد البيادق قبل فوات الأوان.' },
    en: { title: 'Back-rank mate', body: 'A rook or queen checks along the last rank while the king is trapped behind its own pawns. The classic defence is to give a pawn a luft window before it is too late.' }
  },
  {
    id: 'smotheredMate', tag: 'smotheredMate',
    ar: { title: 'المات الخانق', body: 'الحصان يعطي الكش والملك محاط بقطعه هو، فلا يستطيع الحركة ولا أخذ الحصان. يظهر كثيرًا بعد تضحية وزير تجبر القطع على الالتصاق بالملك.' },
    en: { title: 'Smothered mate', body: 'A knight checks while the king is hemmed in by its own pieces, so it cannot move or capture the knight. It often appears after a queen sacrifice that forces the pieces to cling to the king.' }
  },
  {
    id: 'arabianMate', tag: 'arabianMate',
    ar: { title: 'المات العربي', body: 'الرخ والحصان يتعاونان: الحصان يغطي مربعات الهروب ويحمي الرخ، والرخ يعطي الكش من زاوية قريبة من الملك.' },
    en: { title: 'Arabian mate', body: 'Rook and knight work together: the knight covers escape squares and protects the rook, while the rook checks from a square close to the king.' }
  },
  {
    id: 'anastasiaMate', tag: 'anastasiaMate',
    ar: { title: 'مات أناستازيا', body: 'الحصان والرخ يحبسان الملك على حافة الرقعة. الحصان يغطي مربعات الهروب الداخلية، والرخ يعطي الكش على العمود أو الصف المفتوح.' },
    en: { title: 'Anastasia’s mate', body: 'Knight and rook trap the king on the edge of the board. The knight covers the inner escape squares, and the rook checks along the open file or rank.' }
  },
  {
    id: 'bodenMate', tag: 'bodenMate',
    ar: { title: 'مات بودن', body: 'فيلان على قطرين متقاطعين يعطيان الكش للملك، وغالبًا بعد التبييت الطويل. أحد الفيلين يكش والآخر يقطع مربعات الهروب.' },
    en: { title: 'Boden’s mate', body: 'Two bishops on crossing diagonals mate the king, often after queenside castling. One bishop checks while the other cuts off the escape squares.' }
  },
  {
    id: 'hookMate', tag: 'hookMate',
    ar: { title: 'مات الخطاف', body: 'الرخ والحصان والبيدق يصنعون خطافًا حول الملك. الحصان يحمي الرخ ويغطي مربعًا، والبيدق يغطي مربعًا آخر، فلا يبقى للملك مهرب.' },
    en: { title: 'Hook mate', body: 'Rook, knight and pawn form a hook around the king. The knight protects the rook and covers one square, the pawn covers another, and the king has no flight.' }
  },
  {
    id: 'dovetailMate', tag: 'dovetailMate',
    ar: { title: 'مات ذيل الحمامة', body: 'الوزير يعطي الكش من مربع ملاصق للملك، ومربعا الهروب القطريان مغلقان لأن الملك نفسه يمنعهما أو لأن قطعه تشغلهما.' },
    en: { title: 'Dovetail mate', body: 'The queen checks from a square next to the king, and the two diagonal escape squares are closed because the king itself blocks them or its own pieces occupy them.' }
  },
  {
    id: 'epauletteMate', tag: 'epauletteMate',
    ar: { title: 'مات الكتّاف', body: 'الملك يقف بين قطعتين من قطعه على الصف نفسه، مثل كتّافي المعطف. الوزير أو الرخ يعطي الكش من الأمام، والملك لا يستطيع الحركة جانبًا.' },
    en: { title: 'Epaulette mate', body: 'The king stands between two of its own pieces on the same rank, like epaulettes on a coat. The queen or rook checks from the front, and the king cannot step sideways.' }
  },
  {
    id: 'operaMate', tag: 'operaMate',
    ar: { title: 'مات الأوبرا', body: 'الرخ يعطي الكش على الصف الأخير أو قرب الملك، والفيل يقطع مربع الهروب. النمط معروف من مباريات الهجوم الكلاسيكية على الملك غير الآمن.' },
    en: { title: 'Opera mate', body: 'A rook checks on the last rank or close to the king, and a bishop cuts off the escape square. The pattern is known from classical attacking games against an unsafe king.' }
  },
  {
    id: 'pillsburysMate', tag: 'pillsburysMate',
    ar: { title: 'مات بيلسبري', body: 'الرخ يعطي الكش والفيل يسيطر على مربعات الهروب، مع مشاركة الملك المهاجم أحيانًا في إغلاق الشبكة. يظهر في نهايات فيها رخ وفيل ضد ملك مكشوف.' },
    en: { title: 'Pillsbury’s mate', body: 'The rook checks and a bishop controls the escape squares, sometimes with the attacking king helping to close the net. It appears in endings with rook and bishop against an exposed king.' }
  },
  {
    id: 'doubleBishopMate', tag: 'doubleBishopMate',
    ar: { title: 'مات الفيلين', body: 'الفيلان يعملان على قطرين متجاورين فيحاصران الملك. أحدهما يكش والآخر يغطي المربعات المجاورة، وغالبًا بمساعدة بيدق أو قطعة أخرى.' },
    en: { title: 'Double bishop mate', body: 'The two bishops work on neighbouring diagonals and box the king in. One bishop checks and the other covers adjacent squares, often with help from a pawn or another piece.' }
  },
  {
    id: 'killBoxMate', tag: 'killBoxMate',
    ar: { title: 'مات صندوق القتل', body: 'الرخ يعطي الكش على صف أو عمود، والملك المهاجم يقف قريبًا فيغلق مربعات الهروب كصندوق حول ملك الخصم.' },
    en: { title: 'Kill-box mate', body: 'A rook checks along a rank or file, and the attacking king stands close enough to seal the escape squares like a box around the enemy king.' }
  },
  {
    id: 'triangleMate', tag: 'triangleMate',
    ar: { title: 'مات المثلث', body: 'الوزير يعطي الكش من مسافة قصيرة، ويغطي مثلثًا من المربعات حول الملك بمساعدة قطعة أخرى، فلا يجد الملك مربعًا آمنًا.' },
    en: { title: 'Triangle mate', body: 'The queen checks from a short distance and, with help from another piece, covers a triangle of squares around the king so that no safe square remains.' }
  },
  {
    id: 'cornerMate', tag: 'cornerMate',
    ar: { title: 'مات الزاوية', body: 'الملك محشور في زاوية الرقعة، والحصان أو الرخ يعطي الكش بينما مربعات الخروج مغطاة. الزاوية تقلّل عدد مربعات الهروب إلى اثنين أو ثلاثة فقط.' },
    en: { title: 'Corner mate', body: 'The king is stuck in a corner of the board, and a knight or rook checks while the exit squares are covered. The corner itself reduces the flight squares to only two or three.' }
  }
];
