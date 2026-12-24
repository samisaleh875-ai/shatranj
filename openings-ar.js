/* أسماء الافتتاحيات بالعربي — مشتركة بين عارض الافتتاحيات وقايمة الافتتاحيات.
   القاعدة: الأعلام تتنقل صوتيًا زي ما هي معروفة (مش ترجمة حرفية)، والمشهور بس هو اللي معرَّب.
   الباقي بيفضل بالإنجليزي المعتمد عالميًا. */
(function () {
  'use strict';
  var AR = {
    "Sicilian Defense": "الدفاع الصقلي",
    "Ruy Lopez": "الافتتاحية الإسبانية",
    "French Defense": "الدفاع الفرنسي",
    "Queen's Gambit Declined": "غامبيت الوزير المرفوض",
    "Queen's Gambit Accepted": "غامبيت الوزير المقبول",
    "Queen's Gambit": "غامبيت الوزير",
    "Italian Game": "الافتتاحية الإيطالية",
    "English Opening": "الافتتاحية الإنجليزية",
    "King's Gambit Accepted": "غامبيت الملك المقبول",
    "King's Gambit Declined": "غامبيت الملك المرفوض",
    "King's Gambit": "غامبيت الملك",
    "King's Indian Defense": "الدفاع الهندي الملكي",
    "King's Indian Attack": "الهجوم الهندي الملكي",
    "Caro-Kann Defense": "الدفاع كارو-كان",
    "Nimzo-Indian Defense": "الدفاع نيمزوفيتش الهندي",
    "Queen's Pawn Game": "افتتاحية بيدق الوزير",
    "King's Pawn Game": "افتتاحية بيدق الملك",
    "King's Knight Opening": "افتتاحية فرس الملك",
    "Semi-Slav Defense": "الدفاع السلافي النصفي",
    "Slav Defense": "الدفاع السلافي",
    "Dutch Defense": "الدفاع الهولندي",
    "Benoni Defense": "الدفاع البنوني",
    "Grünfeld Defense": "دفاع جرونفيلد",
    "Neo-Grünfeld Defense": "دفاع جرونفيلد الجديد",
    "Queen's Indian Defense": "الدفاع الهندي الوزيري",
    "Indian Defense": "الدفاع الهندي",
    "Old Indian Defense": "الدفاع الهندي القديم",
    "Bogo-Indian Defense": "الدفاع بوغو الهندي",
    "Alekhine Defense": "دفاع أليخين",
    "Scotch Game": "الافتتاحية الإسكتلندية",
    "Petrov's Defense": "الدفاع الروسي",
    "Four Knights Game": "لعبة الفرسان الأربعة",
    "Two Knights Defense": "دفاع الفرسان",
    "Zukertort Opening": "افتتاحية زوكرتورت",
    "Scandinavian Defense": "الدفاع الإسكندنافي",
    "Philidor Defense": "دفاع فيليدور",
    "Nimzowitsch Defense": "دفاع نيمزوفيتش",
    "Nimzo-Larsen Attack": "هجوم نيمزوفيتش-لارسن",
    "Réti Opening": "افتتاحية ريتي",
    "Bishop's Opening": "افتتاحية الفيل",
    "Vienna Game": "افتتاحية فيينا",
    "Modern Defense": "الدفاع الحديث",
    "Van Geet Opening": "افتتاحية فان خيت",
    "Pterodactyl Defense": "دفاع التيروداكتيل",
    "Catalan Opening": "الافتتاحية الكاتالونية",
    "Bird Opening": "افتتاحية بيرد",
    "Pirc Defense": "دفاع بيرك",
    "Tarrasch Defense": "دفاع تاراش",
    "Semi-Tarrasch Defense": "دفاع تاراش النصفي",
    "Polish Opening": "الافتتاحية البولندية",
    "Blackmar-Diemer Gambit": "غامبيت بلاكمار-ديمر",
    "Blackmar-Diemer Gambit Accepted": "غامبيت بلاكمار-ديمر المقبول",
    "Grob Opening": "افتتاحية جروب",
    "Hungarian Opening": "الافتتاحية المجرية",
    "Center Game": "لعبة المركز",
    "Latvian Gambit": "الغامبيت اللاتفي",
    "Latvian Gambit Accepted": "الغامبيت اللاتفي المقبول",
    "Ponziani Opening": "افتتاحية بونزياتي",
    "Trompowsky Attack": "هجوم ترومبوفسكي",
    "Benko Gambit": "غامبيت بنكو",
    "Benko Gambit Accepted": "غامبيت بنكو المقبول",
    "Kádas Opening": "افتتاحية كاداس",
    "Englund Gambit": "غامبيت إنغلوند",
    "Amar Opening": "افتتاحية عمار",
    "Anderssen's Opening": "افتتاحية أندرسن",
    "Barnes Opening": "افتتاحية بارنز",
    "Clemenz Opening": "افتتاحية كليمنز",
    "Budapest Gambit": "غامبيت بودابست",
    "Albin Countergambit": "غامبيت ألبين المضاد",
    "Evans Gambit": "غامبيت إيفانز",
    "Danish Gambit": "الغامبيت الدنماركي",
    "Giuoco Piano": "جوكو بيانو",
    "Marshall Attack": "هجوم مارشال",
    "Colle System": "نظام كول",
    "London System": "نظام لندن",
    "Chigorin Defense": "دفاع تشيغورين",
    "Blumenfeld Gambit": "غامبيت بلومينفيلد",
    "Torre Attack": "هجوم توري",
    "Veresov Attack": "هجوم فيريسوف",
    "Owen Defense": "دفاع أوين",
    "St. George Defense": "دفاع القديس جورج",
    "Ware Opening": "افتتاحية وير",
    "Blumenfeld Countergambit": "غامبيت بلومينفيلد",
    "Elephant Gambit": "غامبيت الفيل",
    "Three Knights Opening": "افتتاحية الفرسان الثلاثة",
    "Danish Gambit Accepted": "الغامبيت الدنماركي المقبول",
    "Englund Gambit Declined": "غامبيت إنغلوند المرفوض",
    "Semi-Slav Defense Accepted": "الدفاع السلافي النصفي المقبول",
    "Richter-Veresov Attack": "هجوم ريختر-فيريسوف",
    "King's Pawn Opening": "افتتاحية بيدق الملك",
    "Polish Defense": "الدفاع البولندي",
    "Mikenas Defense": "دفاع ميكيناس",
    "Saragossa Opening": "افتتاحية ساراغوسا",
    "Portuguese Opening": "الافتتاحية البرتغالية",
    "Valencia Opening": "افتتاحية فالنسيا",
    "Mieses Opening": "افتتاحية ميزس",
  };

  function arOpeningName(en) {
    if (!en) return '';
    if (AR[en]) return AR[en];
    var ci = en.indexOf(',');
    if (ci > 0) {
      var base = en.slice(0, ci);
      if (AR[base]) return AR[base] + en.slice(ci);
    }
    var li = en.lastIndexOf(':');
    if (li > 0) {
      var seg = en.slice(li + 1).replace(/^\s+/, '');
      var c2 = seg.indexOf(',');
      var head = c2 > 0 ? seg.slice(0, c2) : seg;
      if (AR[head]) return AR[head] + seg.slice(head.length);
    }
    var fi = en.indexOf(':');
    if (fi > 0 && AR[en.slice(0, fi)]) return AR[en.slice(0, fi)] + en.slice(fi);
    return en;
  }
  window.OPENING_AR = AR;
  window.arOpeningName = arOpeningName;
})();
