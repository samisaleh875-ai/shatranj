/* معجم مصطلحات الشطرنج — بيانات المصطلحات.
   كل مصطلح: en (الإنجليزي)، ar (العربي)، arDesc، enDesc، وfen اختياري لمثال على الرقعة. */
window.Glossary = [
  { id: 'pin', en: 'Pin', ar: 'التثبيت',
    arDesc: 'قطعة بتمنع قطعة تانية من الخصم إنها تتحرك، لأن حركتها هتكشف قطعة أهم وراها. لو القطعة اللي وراها الملك يبقى تثبيت مطلق وممنوع تتحرك خالص، ولو اللي وراها الوزير أو رخ يبقى تثبيت نسبي وتقدر تتحرك بس بتخسر القطعة اللي وراها.',
    enDesc: 'A piece is frozen because moving it would expose something more valuable behind it. If the king is behind, the pin is absolute and the piece cannot legally move at all; if a queen or rook is behind, the piece may move but at a heavy price.',
    fen: '4r1k1/8/8/8/4N3/8/8/4K3 w - - 0 1' },

  { id: 'fork', en: 'Fork', ar: 'الشوكة',
    arDesc: 'قطعة واحدة بتهدد قطعتين في نفس الوقت، فالخصم يهرب بواحدة وتسقط التانية. الحصان أقدر قطعة على عمل الشوكة لأن حركته مش مستقيمة، وأشهر شوكة هي كش بالحصان مع تهديد الوزير أو الرخ.',
    enDesc: 'One piece attacks two targets at once, so the opponent can save only one of them. The knight is the best forking piece because its move is not straight, and the most common fork is a knight check that also hits a queen or rook.',
    fen: 'k3r3/2N5/8/8/8/8/8/6K1 w - - 0 1' },

  { id: 'skewer', en: 'Skewer', ar: 'الخنجر',
    arDesc: 'عكس التثبيت: قطعة كبيرة بتهدد قطعة أهم، فلما تهرب القطعة الأهم بتتكشف قطعة أقل قيمة وراها وتسقط. أشهر صوره كش على الملك أو الوزير على نفس العمود أو القطر مع رخ أو وزير مستخبي وراه.',
    enDesc: 'The reverse of a pin: a piece attacks a valuable piece, and when that piece moves away it uncovers a lesser piece behind it that is then lost. The classic form is a check or queen attack along a line with a rook hidden behind it.',
    fen: 'r7/k7/8/8/8/8/8/R5K1 w - - 0 1' },

  { id: 'discovered', en: 'Discovered attack', ar: 'الهجوم المكشوف',
    arDesc: 'بتنقل قطعة فبتفتح الطريق لقطعة تانية عندك كانت مستخبية وراها، فتصبح القطعة اللي اتحركت هي التهديد الظاهر والتانية هي الخطر الحقيقي. أخطر أنواعه الكش المكشوف، لأن نقلتك بتبقى تهديد وكشف كش في نفس الوقت.',
    enDesc: 'You move one piece and open the line for another piece of yours behind it, so the moved piece becomes the visible threat while the hidden one does the damage. The most dangerous form is a discovered check, where your move attacks something and uncovers a check at the same time.',
    fen: '6k1/6p1/8/4N3/8/8/1B6/6K1 w - - 0 1' },

  { id: 'enpassant', en: 'En passant', ar: 'أخذ التجاوز',
    arDesc: 'بيدقك في الصف الخامس، وبيدق الخصم بيعدّي مربعين في نقلة واحدة من مكانه الأصلي فيبقى جنب بيدقك. في النقلة اللي بعدها بس تقدر تاكله كأنه عدّى مربع واحد، والمربع اللي بيقف عليه هو اللي كان هيتعداه. لو ما أخذتوش في نفس النقلة الفرصة بتضيع.',
    enDesc: 'Your pawn stands on the fifth rank, and an enemy pawn crosses two squares in one move from its starting square and lands beside it. On that next move only you may capture it as if it had moved one square. Miss the chance and it is gone.',
    fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1' },

  { id: 'fianchetto', en: 'Fianchetto', ar: 'الفيانكيتو',
    arDesc: 'إنك تطلع الفيل على الجناح في البيتا الطويلة (b2 أو g2 للأبيض، وb7 أو g7 للأسود) بحيث يبقى بعيد عن الطريق وبيحكم القطر الطويل. أغلب الافتتاحيات الحديثة بتستخدمه لأن الفيل في الزاوية بيبقى قوي طول المباراة.',
    enDesc: 'Developing a bishop onto the long diagonal by pushing the knight pawn (b2 or g2 for White, b7 or g7 for Black). It keeps the bishop safe and gives it a long line; most modern openings use it because a bishop on the corner stays strong all game.',
    fen: '6k1/pppppp1p/6p1/8/8/6P1/PPPPPPBP/6K1 w - - 0 1' },

  { id: 'backrank', en: 'Back-rank mate', ar: 'مات الصف الأخير',
    arDesc: 'الملك محبوس ورا بيادقه في الصف الأخير، فرخ أو وزير الخصم بينزل على نفس الصف ويعمل مات. أشهر أخطاء المبتدئين: إنهم يعملوا «شباك» للملك ببيدق واحد في الأول أو الأخير من غير ما يسيبوا مربع هروب.',
    enDesc: 'The king is trapped behind its own pawns on the back rank, and an enemy rook or queen lands on that rank and mates. It is the classic beginner mistake: a solid pawn wall with no escape square for the king.',
    fen: '6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1' },

  { id: 'passed', en: 'Passed pawn', ar: 'بيدق حر',
    arDesc: 'بيدق مفيش أي بيدق للخصم قدامه في نفس العمود ولا في العمودين اللي جنبه، يعني الطريق للترقية مفتوح. البيدق الحر في نهاية المباراة بيبقى أقوى من قطعة، وكل ما يتقدم بيبقى أخطر.',
    enDesc: 'A pawn with no enemy pawn ahead of it on its own file or the two next to it, so nothing blocks its way to promotion. In the endgame a passed pawn is often stronger than a piece, and it gets more dangerous with every step.',
    fen: '4k3/8/4P3/8/8/8/8/4K3 w - - 0 1' },

  { id: 'isolated', en: 'Isolated pawn', ar: 'بيدق معزول',
    arDesc: 'بيدق مفيش بيادق ليك على العمودين اللي جنبه، فمش ممكن بيدق تاني يحميه. ضعفه إنه بيتحول لهدف ثابت في نهاية المباراة، وقوته إنه بيفتح عمودين وأربع مربعات لقطعك.',
    enDesc: 'A pawn with no friendly pawns on the files beside it, so no other pawn can ever defend it. It is a fixed target in the endgame, but in exchange it opens two files and gives your pieces room.',
    fen: '4k3/pppppppp/8/8/3P4/8/PP3PPP/4K3 w - - 0 1' },

  { id: 'zugzwang', en: 'Zugzwang', ar: 'الإجبار على الحركة (تسفانج)',
    arDesc: 'وضع تكون فيه كل نقلة متاحة ليك خسارة، ويتمنى اللاعب لو يقدر يعدّي دوره. بيحصل أكتر في نهايات الملك والبيدق، ولما تعمل وضع تسفانج لخصمك معناها إنك بتحكم المربعات وتخليه هو اللي يتحرك الأول.',
    enDesc: 'A position where every legal move makes things worse and the side to move would rather pass. It happens most in king and pawn endings: putting your opponent in zugzwang means you control the squares and force them to move first.',
    fen: '8/8/8/8/8/5k2/5p2/5K2 b - - 0 1' },

  { id: 'zwischenzug', en: 'Zwischenzug', ar: 'النقلة البينية',
    arDesc: 'إنك متجاوبش على تهديد الخصم على طول، لكن تلعب نقلة أقوى في النص، عادةً كش أو تهديد بتحضير مات، وبعد ما الخصم يرد ترجع تعمل النقلة اللي كان لازم تعملها. كتير من الحسابات بتبوظ لأن اللاعب بينسى النقلة البينية.',
    enDesc: 'Instead of answering a threat immediately you slip in a stronger move first, usually a check or a mating threat, and only after the forced reply do you deal with the original threat. Many calculations fail because the in-between move is missed.',
    fen: '' },

  { id: 'gambit', en: 'Gambit', ar: 'الغامبيت',
    arDesc: 'تضحية ببيدق أو أكتر في الافتتاحية مقابل التطوير بسرعة والسيطرة على المركز. لو الخصم قبل التضحية لازم يلعب بدقة، ولو رفضها بيرجع البيدق بموقف أهدى شوية.',
    enDesc: 'Sacrificing a pawn or more in the opening for faster development and control of the centre. If the opponent accepts, they must play precisely; if they decline, the pawn is usually returned for a quieter position.',
    fen: '' },

  { id: 'tempo', en: 'Tempo', ar: 'التيمبو',
    arDesc: 'نقلة واحدة من وقتك. كسب تيمبو معناه إنك عملت هدفين في نقلة واحدة، زي تهديد مع تطوير قطعة. وخسارة تيمبو إنك تحرك نفس القطعة أكتر من مرة في الافتتاحية من غير داعي.',
    enDesc: 'One move of your own time. Gaining a tempo means doing two useful things at once, such as developing a piece with a threat. Losing a tempo means moving the same piece twice in the opening for no reason.',
    fen: '' },

  { id: 'castling', en: 'Castling', ar: 'التبييت',
    arDesc: 'نقلة واحدة بتحرك فيها الملك مربعين ناحية الرخ والرخ بيقف على المربع اللي الملك عدّاه. بتحمي الملك وتطلّع الرخ في نفس الوقت، وبشرط إن الملك والرخ ما اتحركوش قبل كده، ومفيش قطع بينهم، والملك مش في كش ولا بيعدّي على مربع مهدد.',
    enDesc: 'One move that takes the king two squares toward a rook and puts the rook on the square the king crossed. It shelters the king and activates the rook at once, provided neither piece has moved, the squares between are empty, and the king is not in check or passing through an attacked square.',
    fen: 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1' },

  { id: 'promotion', en: 'Promotion', ar: 'الترقية',
    arDesc: 'لما البيدق يوصل لآخر صف عند الخصم بيتحوّل لأي قطعة تختارها من نفس لونك، إلا الملك. الغالب وزير، وأحياناً الحصان بيبقى أحسن لأنه بيعمل شوكة أو كش من غير ما يعمل بات.',
    enDesc: 'A pawn that reaches the far rank becomes any piece of its own colour except a king. A queen is usual, but sometimes a knight is better because it forks or checks without causing stalemate.',
    fen: '8/4P3/8/8/8/8/8/4K2k w - - 0 1' },

  { id: 'stalemate', en: 'Stalemate', ar: 'الجمود (البات)',
    arDesc: 'اللاعب اللي عليه الدور مش في كش ومفيش عنده أي نقلة قانونية، فالنتيجة تعادل حتى لو عنده قطع كتير. أشهر كارثة في نهايات المات: تحصر الملك من غير كش.',
    enDesc: 'The side to move is not in check but has no legal move, so the game is drawn even with a big material advantage. It is the classic way to throw away a won game: trap the king without giving check.',
    fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1' },

  { id: 'checkmate', en: 'Checkmate', ar: 'كش مات',
    arDesc: 'الملك في كش ومفيش أي طريقة تخلص منه: ما فيش هروب، ولا أكل للقطعة اللي بتكش، ولا حجب للكش. النقلة اللي بتعمل كده هي اللي بتخلص المباراة.',
    enDesc: 'The king is in check and there is no way out: nowhere to run, nothing to capture the checking piece, nothing to block with. The move that produces this ends the game.',
    fen: 'R5k1/5ppp/8/8/8/8/8/6K1 b - - 0 1' },

  { id: 'doublecheck', en: 'Double check', ar: 'كش مزدوج',
    arDesc: 'قطعتين بيكشوا الملك في نفس الوقت. الحماية الوحيدة الممكنة هي حركة الملك، لأن أكل قطعة أو حجب واحدة مش بيمنع الكش التاني. عشان كده الكش المزدوج أخطر أنواع الكش.',
    enDesc: 'Two pieces give check at the same time. The only defence is a king move, because capturing or blocking one checker does not stop the other. That makes double check the most dangerous kind of check.',
    fen: '6k1/5p1p/6p1/8/4N3/8/1B6/6K1 w - - 0 1' },

  { id: 'outpost', en: 'Outpost', ar: 'المركز المتقدم',
    arDesc: 'مربع في نص رقعة الخصم محمي ببيدق عندك ومش ممكن بيدق للخصم يطرده منه. القطعة اللي بتقف عليه، غالباً الحصان، بتتحكم في مربعات كتير وبتضايق الخصم طول المباراة.',
    enDesc: 'A square in the opponent half that is protected by one of your pawns and cannot be chased away by an enemy pawn. A piece there, usually a knight, controls many squares and cramps the opponent for the whole game.',
    fen: 'r1bqk2r/pppp1ppp/2n5/8/1n2P3/2N5/PPPP1PPP/R1BQKB1R w KQkq - 0 1' },

  { id: 'openfile', en: 'Open file', ar: 'العمود المفتوح',
    arDesc: 'عمود مفيهوش بيادق خالص، فالرخاخ بتقدر تدخل فيه من أول الصف لآخره. السيطرة على عمود مفتوح، وكمان على المربع اللي قبل الصف الأخير، هي أهم أساس لهجوم الرخاخ.',
    enDesc: 'A file with no pawns of either colour on it, so rooks can run from one end to the other. Controlling an open file, and the square just in front of the back rank, is the basis of every rook attack.',
    fen: 'r4rk1/pp3ppp/8/8/8/8/PP3PPP/R4RK1 w - - 0 1' },

  { id: 'halfopen', en: 'Half-open file', ar: 'العمود نصف المفتوح',
    arDesc: 'عمود مفيهوش بيادق ليك بس فيه بيدق للخصم. الرخ بيهاجم البيدق ده من بعيد، وأشهر خطة هي مضاعفة الرخاخ على العمود وضغط البيدق لحد ما يسقط.',
    enDesc: 'A file with none of your own pawns but at least one enemy pawn. Your rook attacks that pawn from a distance, and the usual plan is to double rooks on the file and squeeze the pawn until it falls.',
    fen: 'r4rk1/pp1p1ppp/8/8/8/8/PP3PPP/R4RK1 w - - 0 1' },

  { id: 'opposition', en: 'Opposition', ar: 'التقابل',
    arDesc: 'في نهاية الملك والبيدق، الملكين على نفس العمود أو الصف بينهم مربع واحد. اللي مش عليه الدور بيبقى في وضع أقوى، لأن الخصم لازم يتنحى ويسيب الطريق. من غير التقابل مفيش بيدق بيترقى.',
    enDesc: 'In a king and pawn ending the two kings face each other on a file or rank with one square between them. The side that is not to move is stronger, because the opponent must step aside. Without the opposition a pawn cannot be forced through.',
    fen: '8/8/4k3/8/4K3/8/4P3/8 w - - 0 1' },

  { id: 'sacrifice', en: 'Sacrifice', ar: 'التضحية',
    arDesc: 'إنك تسلّم قطعة عن قصد مقابل حاجة أكبر: مات، أو تدمير تحصين الملك، أو بيدق بيترقى. التضحية الصح بتبقى محسوبة، والتضحية العشوائية اسمها خطأ فادح.',
    enDesc: 'Giving up material on purpose for something bigger: a mate, the destruction of the enemy king shelter, or a pawn that will promote. A sound sacrifice is calculated; an unsound one is just a blunder.',
    fen: '' },

  { id: 'blunder', en: 'Blunder', ar: 'الخطأ الفادح',
    arDesc: 'نقلة بتحوّل المباراة في نقلة واحدة: تسيب قطعة، أو تسمح بمات، أو تضيّع ميزة كبيرة. أخطر وقت للخطأ الفادح هو لما تبقى مستعجل أو لما تحس إنك كسبت خلاص.',
    enDesc: 'A single move that turns the game: hanging a piece, allowing mate, or throwing away a big advantage. The risk is highest when you are in a hurry or already feel you have won.',
    fen: '' },

  { id: 'development', en: 'Development', ar: 'التطوير',
    arDesc: 'إنزال قطعك من الصف الأول لمربعات بتتحكم في المركز. القاعدة للمبتدئ: طلّع الحصنة والفيلة، بيّت بدري، ووصّل الرخاخ، قبل ما تبدأ هجوم. اللي بيطوّر أسرع بيبقى عنده أفضلية تلقائيًا.',
    enDesc: 'Bringing your pieces off the back rank to squares that control the centre. The beginner rule: knights and bishops out, castle early, connect the rooks, and only then attack. The side that develops faster has the advantage for free.',
    fen: '' },

  { id: 'battery', en: 'Battery', ar: 'البطارية',
    arDesc: 'قطعتين أو أكتر على نفس العمود أو القطر، واحدة ورا التانية، بيوجّهوا نفس التهديد. أشهرها وزير ورا رخ على عمود، أو فيلين على قطر واحد ضد تحصين الملك.',
    enDesc: 'Two or more of your pieces lined up on the same file or diagonal so they point at the same target. The common forms are a queen behind a rook on a file, or two bishops on one diagonal aimed at the enemy king.',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R4QK1 w - - 0 1' },

  { id: 'xray', en: 'X-ray', ar: 'أشعة إكس',
    arDesc: 'قطعة بتحمي أو بتهدد مربع من ورا قطعة تانية، كأنها بتشوف من خلالها. بيبقى خطير جدًا في الدفاع، لأن القطعة اللي قدام بتبان محمية وهي فعليًا مش محمية.',
    enDesc: 'A piece defends or attacks a square through another piece, as if seeing through it. It is especially dangerous in defence: the front piece looks defended when in fact it is not.',
    fen: '' },

  { id: 'deflection', en: 'Deflection', ar: 'صرف القطعة',
    arDesc: 'إنك تجبر قطعة دفاع عند الخصم تسيب المربع اللي بتحميه، عادةً بتهديد أو تضحية. لو المدافع مشي، القطعة اللي كان بيحميها بتبقى مكشوفة.',
    enDesc: 'Forcing one of the opponent defenders to leave the square or line it guards, usually with a threat or a sacrifice. Once the defender moves, whatever it was protecting is exposed.',
    fen: '' },

  { id: 'decoy', en: 'Decoy', ar: 'الاستدراج',
    arDesc: 'إنك تجرّ قطعة للخصم لمربع معين بتضحية صغيرة، بحيث تقف في مكان يضرّه. عكس الصرف: هنا بتجيب القطعة لمربع وحش بدل ما تطردها.',
    enDesc: 'Luring an enemy piece onto a particular square with a small sacrifice, so that it ends up somewhere harmful. It is the reverse of deflection: you pull the piece in instead of driving it away.',
    fen: '' },

  { id: 'smothered', en: 'Smothered mate', ar: 'المات المخنوق',
    arDesc: 'كش مات بالحصان والملك محاصر بقطعه هو نفسه، فمفيش مربع فاضي يتحرك له. أشهر صورة: كش بالحصان على ملك محبوس ورا رخاخه وبيادقه، ومعاه وزير الخصم جنبه.',
    enDesc: 'A knight delivers mate to a king smothered by its own pieces, with no empty square to escape to. The classic picture is a knight check on a king boxed in by its own rooks and pawns.',
    fen: '' }
];
