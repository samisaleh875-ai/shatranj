/* © سامي صالح — جسر الألوان v2 · المصدر الوحيد لألوان موسوعة الشطرنج.
   كل سمة من الـ16 بتعرّف مجموعة توكنز كاملة (خلفية، سطح، حبر، ثانوي، حدود، أكسنت، هيدر)
   وكل النصوص متحقَّق من تباينها ≥ 4.5:1. أي طبقة تانية في الموقع بتقرأ من هنا بس.
   الملف بيتحمّل في <head> قبل أول رسم، فمفيش وميض لون غلط. */
(function () {
  'use strict';
  var KEY = 'sami.color';
  var PALETTES = {
    night:{name:"أزرق ليلي",mode:"dark",bg:"#0a1016",card:"#23282d",ink:"#eef4f8",muted:"#b9c7d2",accent:"#4ec3ff",accent2:"#7ad2ff",hd1:"#152d3b",hd2:"#214d65",onHd:"#fdf9ee"},
    graphite:{name:"رصاصي غامق",mode:"dark",bg:"#15181c",card:"#2c2f33",ink:"#eef4f8",muted:"#b9c7d2",accent:"#7dc8ff",accent2:"#9ed6ff",hd1:"#263440",hd2:"#385469",onHd:"#fdf9ee"},
    plum:{name:"بنفسجي غامق",mode:"dark",bg:"#140e21",card:"#2c2637",ink:"#eef4f8",muted:"#b9c7d2",accent:"#b89cff",accent2:"#cab5ff",hd1:"#2e2545",hd2:"#4c3e6c",onHd:"#fdf9ee"},
    forest:{name:"أخضر غامق",mode:"dark",bg:"#09170f",card:"#222e27",ink:"#eef4f8",muted:"#b9c7d2",accent:"#61d6a1",accent2:"#89e0b9",hd1:"#173626",hd2:"#275841",onHd:"#fdf9ee"},
    ocean:{name:"محيطي",mode:"dark",bg:"#0b3346",card:"#234759",ink:"#eef4f8",muted:"#b9c7d2",accent:"#80e3ff",accent2:"#a0eaff",hd1:"#1e4f64",hd2:"#336f85",onHd:"#fdf9ee"},
    sky:{name:"سماوي",mode:"light",bg:"#d8e9f7",card:"#f4f9fd",ink:"#141c24",muted:"#41505e",accent:"#0b5d89",accent2:"#09496b",hd1:"#084667",hd2:"#095076",onHd:"#fdf9ee"},
    cream:{name:"كريمي",mode:"light",bg:"#fbf6ea",card:"#fefcf9",ink:"#141c24",muted:"#41505e",accent:"#1d5e89",accent2:"#17496b",hd1:"#164767",hd2:"#195176",onHd:"#fdf9ee"},
    mint:{name:"نعناعي",mode:"light",bg:"#d9eee2",card:"#f4faf7",ink:"#141c24",muted:"#41505e",accent:"#0c6b4b",accent2:"#0b5e42",hd1:"#095038",hd2:"#0a5c41",onHd:"#fdf9ee"},
    rose:{name:"وردي فاتح",mode:"light",bg:"#f7dfe6",card:"#fdf6f8",ink:"#141c24",muted:"#41505e",accent:"#9a2a4c",accent2:"#78213b",hd1:"#742039",hd2:"#852542",onHd:"#fdf9ee"},
    sand:{name:"رملي",mode:"light",bg:"#f0e0bd",card:"#fbf6ed",ink:"#141c24",muted:"#41505e",accent:"#7a5000",accent2:"#5f3e00",hd1:"#5c3c00",hd2:"#6a4500",onHd:"#fdf9ee"},
    lavender:{name:"لافندر",mode:"light",bg:"#e6dff7",card:"#f8f6fd",ink:"#141c24",muted:"#41505e",accent:"#5a3eb6",accent2:"#46308e",hd1:"#442f89",hd2:"#4e369d",onHd:"#fdf9ee"},
    peach:{name:"خوخي",mode:"light",bg:"#f9ddc9",card:"#fdf5f0",ink:"#141c24",muted:"#41505e",accent:"#934110",accent2:"#81390e",hd1:"#6e310c",hd2:"#7f380e",onHd:"#fdf9ee"},
    slate:{name:"أردوازي",mode:"light",bg:"#dbe3ea",card:"#f5f7f9",ink:"#141c24",muted:"#41505e",accent:"#2a5a79",accent2:"#21465e",hd1:"#20445b",hd2:"#254e69",onHd:"#fdf9ee"},
    warmgray:{name:"رمادي دافئ",mode:"light",bg:"#ece5da",card:"#faf8f5",ink:"#141c24",muted:"#41505e",accent:"#395e79",accent2:"#2c495e",hd1:"#2b475b",hd2:"#315169",onHd:"#fdf9ee"},
    coolgray:{name:"رمادي بارد",mode:"light",bg:"#dfe6ec",card:"#f6f8fa",ink:"#141c24",muted:"#41505e",accent:"#26556e",accent2:"#1e4256",hd1:"#1d4053",hd2:"#21495f",onHd:"#fdf9ee"},
    paper:{name:"ورقي",mode:"light",bg:"#f2ecdf",card:"#fbfaf6",ink:"#141c24",muted:"#41505e",accent:"#2f5e6a",accent2:"#254953",hd1:"#234750",hd2:"#28515c",onHd:"#fdf9ee"},
    obsidian:{name:"سبج ملكي ذهبي",nameEn:"Royal Gold Obsidian",mode:"dark",bg:"#0b0c10",card:"#1a1c22",ink:"#f4efe4",muted:"#c2b8a4",accent:"#d4af37",accent2:"#f0d78c",hd1:"#1a160c",hd2:"#3a3014",onHd:"#fdf9ee"},
    temerald:{name:"زمرد سيبراني",nameEn:"Cyber Emerald",mode:"dark",bg:"#04140f",card:"#0d2a20",ink:"#eefcf6",muted:"#b4d8c8",accent:"#2dffb0",accent2:"#7dffd0",hd1:"#083024",hd2:"#0f4a38",onHd:"#f4fff9"},
    sapphire:{name:"ياقوت ليلي عميق",mode:"dark",bg:"#07101c",card:"#152033",ink:"#eef4fb",muted:"#b4c4d6",accent:"#5aa2ff",accent2:"#8cbcff",hd1:"#10243f",hd2:"#1b3d68",onHd:"#fdf9ee"},
    ivory:{name:"رق عاجي دافئ",mode:"light",bg:"#f6efe0",card:"#fffaf1",ink:"#1b1710",muted:"#5a5144",accent:"#8a5a12",accent2:"#6d460c",hd1:"#5a3b10",hd2:"#6e4a16",onHd:"#fdf9ee"},
    velvet:{name:"بنفسجي الأستاذ الكبير",nameEn:"Grandmaster Violet",mode:"dark",bg:"#0d0716",card:"#1c1230",ink:"#f7f1ff",muted:"#cbbce4",accent:"#c084ff",accent2:"#e0b8ff",hd1:"#22143a",hd2:"#3a2260",onHd:"#f7f1ff"},
    digital:{name:"الديجيتال الملكي",nameEn:"Royal Obsidian",mode:"dark",bg:"#040711",card:"#0a1224",ink:"#f4f8ff",muted:"#b6cce4",accent:"#32e0ff",accent2:"#f5c451",hd1:"#060c1a",hd2:"#0a1224",onHd:"#f4f8ff"},
    crimson:{name:"حلبة قرمزية",nameEn:"Crimson Arena",mode:"dark",bg:"#14080c",card:"#2a1218",ink:"#fff4f6",muted:"#e0b8c0",accent:"#ff5d73",accent2:"#f5c451",hd1:"#2a1016",hd2:"#4a1c28",onHd:"#fff4f6"},
    arctic:{name:"نهاري لؤلؤي",nameEn:"Pearl Daylight",mode:"light",bg:"#f4efe6",card:"#fffaf3",ink:"#102033",muted:"#3d5166",accent:"#0b6f86",accent2:"#8a5a12",hd1:"#f7f1e6",hd2:"#efe6d6",onHd:"#102033"}
  };
  var FEATURED = ['digital','temerald','velvet','crimson','arctic','obsidian'];
  var DEFAULT = 'digital';
  var REV_KEY = 'sami.palette.rev';
  var REV = '4';
  var OLD_DEFAULTS = {ocean:1, night:1, navy:1, turquoise:1, digital:1};

  /* ترحيل أسماء الباليتات القديمة لسمة من الـ16 */
  var ALIAS = {bronze:'sand',gold:'cream',emerald:'forest',sky:'sky',sand:'sand',olive:'mint',
    rose:'rose',amber:'peach',turquoise:'mint',navy:'ocean',violet:'plum',charcoal:'graphite',
    night:'night',cream:'cream',mint:'mint',graphite:'graphite',plum:'plum',forest:'forest',
    ocean:'ocean',lavender:'lavender',peach:'peach',slate:'slate',warmgray:'warmgray',
    coolgray:'coolgray',paper:'paper',obsidian:'obsidian',temerald:'temerald',
    sapphire:'sapphire',ivory:'ivory',velvet:'velvet',digital:'digital',
    crimson:'crimson',arctic:'arctic'};
  function canon(id) {
    if (!id) return null;
    var k = ALIAS[id] || id;
    return PALETTES[k] ? k : null;
  }

  var CSS = "html[data-jqt=\"night\"]{color-scheme:dark;--si-bg:#0a1016;--si-bg2:#1b2126;--si-card:#23282d;--si-soft:#11222d;--si-line:#404549;--si-ink:#eef4f8;--si-muted:#b9c7d2;--si-surface:#23282d;--si-surface2:#11222d;--si-hd1:#152d3b;--si-hd2:#214d65;--si-on-hd:#fdf9ee;--si-on-accent:#101820;--t-bg1:#0a1016;--t-bg2:#1b2126;--t-card:#23282d;--t-soft:#11222d;--t-line:#404549;--t-ink:#eef4f8;--t-muted:#b9c7d2;--t-accent:#4ec3ff;--t-accent2:#7ad2ff;--chess-square-light:#abadaf;--chess-square-dark:#275b78;--chess-square-frame:#080c11;--chess-board-frame:#080c11;--chess-square-label-light:#2b3327;--chess-square-label-dark:#fdf9ee;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"graphite\"]{color-scheme:dark;--si-bg:#15181c;--si-bg2:#25282c;--si-card:#2c2f33;--si-soft:#1f2a33;--si-line:#484b4e;--si-ink:#eef4f8;--si-muted:#b9c7d2;--si-surface:#2c2f33;--si-surface2:#1f2a33;--si-hd1:#263440;--si-hd2:#385469;--si-on-hd:#fdf9ee;--si-on-accent:#101820;--t-bg1:#15181c;--t-bg2:#25282c;--t-card:#2c2f33;--t-soft:#1f2a33;--t-line:#484b4e;--t-ink:#eef4f8;--t-muted:#b9c7d2;--t-accent:#7dc8ff;--t-accent2:#9ed6ff;--chess-square-light:#afb0b1;--chess-square-dark:#41627b;--chess-square-frame:#101215;--chess-board-frame:#101215;--chess-square-label-light:#2b3327;--chess-square-label-dark:#fdf9ee;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"plum\"]{color-scheme:dark;--si-bg:#140e21;--si-bg2:#241f31;--si-card:#2c2637;--si-soft:#241c37;--si-line:#484352;--si-ink:#eef4f8;--si-muted:#b9c7d2;--si-surface:#2c2637;--si-surface2:#241c37;--si-hd1:#2e2545;--si-hd2:#4c3e6c;--si-on-hd:#fdf9ee;--si-on-accent:#101820;--t-bg1:#140e21;--t-bg2:#241f31;--t-card:#2c2637;--t-soft:#241c37;--t-line:#484352;--t-ink:#eef4f8;--t-muted:#b9c7d2;--t-accent:#b89cff;--t-accent2:#cab5ff;--chess-square-light:#afadb3;--chess-square-dark:#594a7e;--chess-square-frame:#0f0b19;--chess-board-frame:#0f0b19;--chess-square-label-light:#2b3327;--chess-square-label-dark:#fdf9ee;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"forest\"]{color-scheme:dark;--si-bg:#09170f;--si-bg2:#1a2720;--si-card:#222e27;--si-soft:#122a1e;--si-line:#3f4a44;--si-ink:#eef4f8;--si-muted:#b9c7d2;--si-surface:#222e27;--si-surface2:#122a1e;--si-hd1:#173626;--si-hd2:#275841;--si-on-hd:#fdf9ee;--si-on-accent:#101820;--t-bg1:#09170f;--t-bg2:#1a2720;--t-card:#222e27;--t-soft:#122a1e;--t-line:#3f4a44;--t-ink:#eef4f8;--t-muted:#b9c7d2;--t-accent:#61d6a1;--t-accent2:#89e0b9;--chess-square-light:#abb0ad;--chess-square-dark:#2e674c;--chess-square-frame:#07110b;--chess-board-frame:#07110b;--chess-square-label-light:#2b3327;--chess-square-label-dark:#fdf9ee;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"ocean\"]{color-scheme:dark;--si-bg:#0b3346;--si-bg2:#1c4153;--si-card:#234759;--si-soft:#174559;--si-line:#41606f;--si-ink:#eef4f8;--si-muted:#b9c7d2;--si-surface:#234759;--si-surface2:#174559;--si-hd1:#1e4f64;--si-hd2:#336f85;--si-on-hd:#fdf9ee;--si-on-accent:#101820;--t-bg1:#0b3346;--t-bg2:#1c4153;--t-card:#234759;--t-soft:#174559;--t-line:#41606f;--t-ink:#eef4f8;--t-muted:#b9c7d2;--t-accent:#80e3ff;--t-accent2:#a0eaff;--chess-square-light:#abb9c0;--chess-square-dark:#3c7d94;--chess-square-frame:#082635;--chess-board-frame:#082635;--chess-square-label-light:#2b3327;--chess-square-label-dark:#ffffff;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"sky\"]{color-scheme:light;--si-bg:#d8e9f7;--si-bg2:#cbdbe8;--si-card:#f4f9fd;--si-soft:#c4dbec;--si-line:#b5c4cf;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#f4f9fd;--si-surface2:#c4dbec;--si-hd1:#084667;--si-hd2:#095076;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#d8e9f7;--t-bg2:#cbdbe8;--t-card:#f4f9fd;--t-soft:#c4dbec;--t-line:#b5c4cf;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#0b5d89;--t-accent2:#09496b;--chess-square-light:#fafcfe;--chess-square-dark:#74a3bd;--chess-square-frame:#073c58;--chess-board-frame:#073c58;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"cream\"]{color-scheme:light;--si-bg:#fbf6ea;--si-bg2:#ece7dc;--si-card:#fefcf9;--si-soft:#e5e7e0;--si-line:#d3cfc5;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#fefcf9;--si-surface2:#e5e7e0;--si-hd1:#164767;--si-hd2:#195176;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#fbf6ea;--t-bg2:#ece7dc;--t-card:#fefcf9;--t-soft:#e5e7e0;--t-line:#d3cfc5;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#1d5e89;--t-accent2:#17496b;--chess-square-light:#fffefc;--chess-square-dark:#82a5bb;--chess-square-frame:#133c58;--chess-board-frame:#133c58;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"mint\"]{color-scheme:light;--si-bg:#d9eee2;--si-bg2:#cce0d4;--si-card:#f4faf7;--si-soft:#c5e2d4;--si-line:#b6c8be;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#f4faf7;--si-surface2:#c5e2d4;--si-hd1:#095038;--si-hd2:#0a5c41;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#d9eee2;--t-bg2:#cce0d4;--t-card:#f4faf7;--t-soft:#c5e2d4;--t-line:#b6c8be;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#0c6b4b;--t-accent2:#0b5e42;--chess-square-light:#fafdfb;--chess-square-dark:#74ab98;--chess-square-frame:#084430;--chess-board-frame:#084430;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"rose\"]{color-scheme:light;--si-bg:#f7dfe6;--si-bg2:#e8d2d8;--si-card:#fdf6f8;--si-soft:#eecdd7;--si-line:#cfbbc1;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#fdf6f8;--si-surface2:#eecdd7;--si-hd1:#742039;--si-hd2:#852542;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#f7dfe6;--t-bg2:#e8d2d8;--t-card:#fdf6f8;--t-soft:#eecdd7;--t-line:#cfbbc1;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#9a2a4c;--t-accent2:#78213b;--chess-square-light:#fefbfc;--chess-square-dark:#c78699;--chess-square-frame:#631b30;--chess-board-frame:#631b30;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"sand\"]{color-scheme:light;--si-bg:#f0e0bd;--si-bg2:#e2d3b2;--si-card:#fbf6ed;--si-soft:#e4d2aa;--si-line:#cabc9f;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#fbf6ed;--si-surface2:#e4d2aa;--si-hd1:#5c3c00;--si-hd2:#6a4500;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#f0e0bd;--t-bg2:#e2d3b2;--t-card:#fbf6ed;--t-soft:#e4d2aa;--t-line:#cabc9f;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#7a5000;--t-accent2:#5f3e00;--chess-square-light:#fdfbf7;--chess-square-dark:#b49b6b;--chess-square-frame:#4e3300;--chess-board-frame:#4e3300;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"lavender\"]{color-scheme:light;--si-bg:#e6dff7;--si-bg2:#d8d2e8;--si-card:#f8f6fd;--si-soft:#d8cff1;--si-line:#c1bbcf;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#f8f6fd;--si-surface2:#d8cff1;--si-hd1:#442f89;--si-hd2:#4e369d;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#e6dff7;--t-bg2:#d8d2e8;--t-card:#f8f6fd;--t-soft:#d8cff1;--t-line:#c1bbcf;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#5a3eb6;--t-accent2:#46308e;--chess-square-light:#fcfbfe;--chess-square-dark:#a191d6;--chess-square-frame:#3a2874;--chess-board-frame:#3a2874;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"peach\"]{color-scheme:light;--si-bg:#f9ddc9;--si-bg2:#ead0bd;--si-card:#fdf5f0;--si-soft:#f1ceb7;--si-line:#d1baa9;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#fdf5f0;--si-surface2:#f1ceb7;--si-hd1:#6e310c;--si-hd2:#7f380e;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#f9ddc9;--t-bg2:#ead0bd;--t-card:#fdf5f0;--t-soft:#f1ceb7;--t-line:#d1baa9;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#934110;--t-accent2:#81390e;--chess-square-light:#fefbf8;--chess-square-dark:#c39275;--chess-square-frame:#5e2a0a;--chess-board-frame:#5e2a0a;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"slate\"]{color-scheme:light;--si-bg:#dbe3ea;--si-bg2:#ced5dc;--si-card:#f5f7f9;--si-soft:#c9d5df;--si-line:#b8bfc5;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#f5f7f9;--si-surface2:#c9d5df;--si-hd1:#20445b;--si-hd2:#254e69;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#dbe3ea;--t-bg2:#ced5dc;--t-card:#f5f7f9;--t-soft:#c9d5df;--t-line:#b8bfc5;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#2a5a79;--t-accent2:#21465e;--chess-square-light:#fbfbfc;--chess-square-dark:#85a1b3;--chess-square-frame:#1b3a4d;--chess-board-frame:#1b3a4d;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"warmgray\"]{color-scheme:light;--si-bg:#ece5da;--si-bg2:#ded7cd;--si-card:#faf8f5;--si-soft:#dad8d0;--si-line:#c6c0b7;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#faf8f5;--si-surface2:#dad8d0;--si-hd1:#2b475b;--si-hd2:#315169;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#ece5da;--t-bg2:#ded7cd;--t-card:#faf8f5;--t-soft:#dad8d0;--t-line:#c6c0b7;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#395e79;--t-accent2:#2c495e;--chess-square-light:#fdfcfb;--chess-square-dark:#90a3b1;--chess-square-frame:#253c4d;--chess-board-frame:#253c4d;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"coolgray\"]{color-scheme:light;--si-bg:#dfe6ec;--si-bg2:#d2d8de;--si-card:#f6f8fa;--si-soft:#cdd8df;--si-line:#bbc1c6;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#f6f8fa;--si-surface2:#cdd8df;--si-hd1:#1d4053;--si-hd2:#21495f;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#dfe6ec;--t-bg2:#d2d8de;--t-card:#f6f8fa;--t-soft:#cdd8df;--t-line:#bbc1c6;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#26556e;--t-accent2:#1e4256;--chess-square-light:#fbfcfd;--chess-square-dark:#849ead;--chess-square-frame:#193647;--chess-board-frame:#193647;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\nhtml[data-jqt=\"paper\"]{color-scheme:light;--si-bg:#f2ecdf;--si-bg2:#e3ded2;--si-card:#fbfaf6;--si-soft:#dfded3;--si-line:#cbc6bb;--si-ink:#141c24;--si-muted:#41505e;--si-surface:#fbfaf6;--si-surface2:#dfded3;--si-hd1:#234750;--si-hd2:#28515c;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#f2ecdf;--t-bg2:#e3ded2;--t-card:#fbfaf6;--t-soft:#dfded3;--t-line:#cbc6bb;--t-ink:#141c24;--t-muted:#41505e;--t-accent:#2f5e6a;--t-accent2:#254953;--chess-square-light:#fdfdfb;--chess-square-dark:#8ba4a9;--chess-square-frame:#1e3c44;--chess-board-frame:#1e3c44;--chess-square-label-light:#59634f;--chess-square-label-dark:#101820;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}\n/* ربط أسماء متغيّرات الموقع بالتوكنز — كلها قراءة من المصدر، مفيش قيمة لون هنا */\nhtml[data-jqt]:not(#_nx){\n  --bg:var(--si-bg);--bg2:var(--si-bg2);--background:var(--si-bg);--cream:var(--si-bg);\n  --card:var(--si-card);--card2:var(--si-card);--paper:var(--si-card);--surface:var(--si-card);\n  --panel:var(--si-card);--panel2:var(--si-soft);--t-p1:var(--si-card);\n  --ink:var(--si-ink);--text:var(--si-ink);--foreground:var(--si-ink);\n  --muted:var(--si-muted);--muted-foreground:var(--si-muted);--mut:var(--si-muted);\n  --line:var(--si-line);--border:var(--si-line);\n  --soft:var(--si-soft);--gold-soft:var(--si-soft);--green-soft:var(--si-soft);\n  --navy:var(--si-hd1);--brand:var(--si-hd1);--brand-2:var(--si-hd1);--brand-3:var(--si-hd2);\n  --hd1:var(--si-hd1);--hd2:var(--si-hd2);--primary:var(--si-hd1);\n  --gold:var(--t-accent);--gold2:var(--t-accent2);--green:var(--t-accent2);--green2:var(--t-accent);\n  --accent:var(--t-accent);--t-acc1:var(--t-accent);--btn-ink:var(--si-on-hd);\n}\nhtml[data-jqt]:not(#_nx){background-color:var(--si-bg)!important}\nhtml[data-jqt] body:not(#_nx){background-color:var(--si-bg)!important;background-image:none!important;color:var(--si-ink)!important}\nhtml[data-jqt] body *{border-color:var(--si-line)}\n\n/* الهيدر والهيرو */\nhtml[data-jqt] header:not(#_nx),html[data-jqt] header.site:not(#_nx),html[data-jqt] .site-header:not(#_nx),\nhtml[data-jqt] .topbar:not(#_nx),html[data-jqt] .navbar:not(#_nx),html[data-jqt] #accessibility-slot:not(#_nx),\nhtml[data-jqt] .hero:not(#_nx),html[data-jqt] .hero-wrap:not(#_nx){\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;\n  color:var(--si-on-hd)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] header *:not(#_nx),html[data-jqt] .site-header *:not(#_nx){\n  color:var(--si-on-hd)!important;background-color:transparent!important;background-image:none!important}\nhtml[data-jqt] header .sc-wrap .sc-btn:not(#_nx){background:transparent!important}\nhtml[data-jqt] header input:not(#_nx),html[data-jqt] header textarea:not(#_nx),html[data-jqt] #stdQ:not(#_nx){\n  color:var(--si-on-hd)!important;background-color:rgba(255,255,255,.14)!important;\n  border-color:rgba(255,255,255,.45)!important;caret-color:var(--si-on-hd)!important}\nhtml[data-jqt] header input::placeholder,html[data-jqt] header textarea::placeholder{color:var(--si-on-hd)!important;opacity:.9!important}\nhtml[data-jqt] header svg:not(#_nx):not(.sc-wheel-icon),html[data-jqt] header svg:not(.sc-wheel-icon) *{stroke:var(--si-on-hd)!important;fill:none!important}\nhtml[data-jqt] .hero p:not(#_nx),html[data-jqt] .hero li,html[data-jqt] .hero small,html[data-jqt] .hero h1,\nhtml[data-jqt] .hero h2,html[data-jqt] .hero .sub{color:var(--si-on-hd)!important;text-shadow:0 1px 6px rgba(0,0,0,.5)!important}\n\n/* الأسطح */\nhtml[data-jqt] .card:not(#_nx),html[data-jqt] .box:not(#_nx),html[data-jqt] .panel:not(#_nx),\nhtml[data-jqt] article:not(#_nx),html[data-jqt] .plan:not(#_nx),html[data-jqt] .term:not(#_nx),\nhtml[data-jqt] .tcard:not(#_nx),html[data-jqt] .dh-card:not(#_nx),html[data-jqt] .livecard:not(#_nx),\nhtml[data-jqt] .navpad:not(#_nx),html[data-jqt] .mk-card:not(#_nx),html[data-jqt] .note:not(#_nx),\nhtml[data-jqt] .warn:not(#_nx),html[data-jqt] .callout:not(#_nx){\n  background-color:var(--si-card)!important;background-image:none!important;\n  color:var(--si-ink)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] .card *,html[data-jqt] .box *,html[data-jqt] .panel *,html[data-jqt] article *,\nhtml[data-jqt] .plan *,html[data-jqt] .tcard *,html[data-jqt] .dh-card *,html[data-jqt] .livecard *,\nhtml[data-jqt] .navpad *,html[data-jqt] .note *,html[data-jqt] .warn *,html[data-jqt] .callout *{\n  color:var(--si-ink)!important}\nhtml[data-jqt] .card .muted,html[data-jqt] .card small,html[data-jqt] .card .lead,\nhtml[data-jqt] .dh-card small,html[data-jqt] .livecard small,html[data-jqt] .panel small,\nhtml[data-jqt] .dh-card .dh-lead,html[data-jqt] .dh-date,html[data-jqt] .dh-console-top{\n  color:var(--si-muted)!important}\n/* استثناءات: عناصر ليها لونها الخاص أو خلفيتها الخاصة */\nhtml[data-jqt] .pc.w:not(#_nx){color:#ffffff!important;text-shadow:0 0 1px #101010,0 1px 0 #101010,1px 0 0 #101010,-1px 0 0 #101010,0 -1px 0 #101010,0 2px 3px rgba(0,0,0,.35)!important}\nhtml[data-jqt] .pc.b:not(#_nx){color:#1c1c1c!important;text-shadow:0 0 1px #f2f2f2,0 1px 0 #eaeaea,1px 0 0 #eaeaea,-1px 0 0 #eaeaea,0 -1px 0 #eaeaea,0 2px 3px rgba(0,0,0,.25)!important}\nhtml[data-jqt] .lc-flag:not(#_nx),html[data-jqt] .lc-flag *:not(#_nx){color:#ffffff!important}\nhtml[data-jqt] .lc-flag.on:not(#_nx),html[data-jqt] .lc-flag.on *:not(#_nx){color:#ffffff!important}\nhtml[data-jqt] .sq.light .coords:not(#_nx){color:var(--chess-square-label-light)!important}\nhtml[data-jqt] .sq.dark .coords:not(#_nx){color:var(--chess-square-label-dark)!important}\nhtml[data-jqt] .sq.sel::after{background:var(--chess-square-select)!important}\nhtml[data-jqt] .sq.last::after{background:var(--chess-square-last)!important}\nhtml[data-jqt] .sq.hint::after{box-shadow:inset 0 0 0 4px var(--chess-square-hint)!important}\nhtml[data-jqt] .board:not(#_nx){border-color:var(--chess-square-frame)!important}\n\nhtml[data-jqt] section,html[data-jqt] .sec,html[data-jqt] .section,html[data-jqt] main,\nhtml[data-jqt] .wrap,html[data-jqt] .container{background-color:transparent!important}\nhtml[data-jqt] footer:not(#_nx),html[data-jqt] footer.site:not(#_nx){background-color:var(--si-bg2)!important;background-image:none!important;color:var(--si-muted)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] footer *:not(#_nx){color:var(--si-muted)!important}\n\n/* النصوص */\nhtml[data-jqt] h1:not(#_nx),html[data-jqt] h2:not(#_nx),html[data-jqt] h3:not(#_nx),\nhtml[data-jqt] h4:not(#_nx),html[data-jqt] h5:not(#_nx),html[data-jqt] .card h4:not(#_nx){color:var(--si-ink)!important}\nhtml[data-jqt] .lead:not(#_nx),html[data-jqt] .muted:not(#_nx),html[data-jqt] small:not(#_nx){color:var(--si-muted)!important}\nhtml[data-jqt] a:not(header a):not(.btn):not(.button):not(.cta):not(.dl):not(.appdl):not(.lc-vn-a):not(.enc-cta):not(#_nx){color:var(--t-accent)!important}\n/* روابط بشكل زر: خلفيتها أكسنت، فنصّها لون الأكسنت المقروء */\nhtml[data-jqt] a.lc-vn-a:not(#_nx),html[data-jqt] .lc-vnote .lc-vn-a:not(#_nx),html[data-jqt] a.enc-cta:not(#_nx){color:var(--si-on-accent)!important}\n\n/* الأزرار */\nhtml[data-jqt] .btn:not(.btn-ghost):not(#_nx),html[data-jqt] .button:not(.btn-ghost):not(#_nx),\nhtml[data-jqt] button.primary:not(#_nx),html[data-jqt] .cta:not(#_nx),html[data-jqt] a.cta:not(#_nx),\nhtml[data-jqt] a.cta.alt:not(#_nx),html[data-jqt] a.dl:not(#_nx),html[data-jqt] a.appdl:not(#_nx),\nhtml[data-jqt] .rb-apk:not(#_nx),html[data-jqt] a.rb-apk:not(#_nx),\nhtml[data-jqt] .btn-primary:not(#_nx),html[data-jqt] .btn-gold:not(#_nx){\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;\n  color:var(--si-on-hd)!important;border-color:transparent!important}\nhtml[data-jqt] .btn:not(.btn-ghost) *:not(#_nx),html[data-jqt] .button:not(.btn-ghost) *:not(#_nx),\nhtml[data-jqt] .cta *:not(#_nx),html[data-jqt] a.cta *:not(#_nx),html[data-jqt] a.dl *:not(#_nx),\nhtml[data-jqt] a.appdl *:not(#_nx),html[data-jqt] .rb-apk *:not(#_nx),\nhtml[data-jqt] .btn-primary *:not(#_nx),html[data-jqt] .btn-gold *:not(#_nx){\n  color:var(--si-on-hd)!important;background-color:transparent!important}\nhtml[data-jqt] .btn.ghost:not(#_nx),html[data-jqt] .btn-ghost:not(#_nx),html[data-jqt] .chip:not(#_nx),\nhtml[data-jqt] .tab:not(#_nx),html[data-jqt] .dh-tab:not(#_nx){\n  background-color:var(--si-soft)!important;background-image:none!important;\n  color:var(--si-ink)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] .tab[aria-pressed=\"true\"]:not(#_nx),html[data-jqt] .dh-tab[aria-pressed=\"true\"]:not(#_nx),\nhtml[data-jqt] .tcard[aria-pressed=\"true\"]:not(#_nx),html[data-jqt] button.tab[aria-pressed=\"true\"]:not(#_nx),\nhtml[data-jqt] .tcard[aria-pressed=\"true\"] *:not(#_nx),html[data-jqt] button.tab[aria-pressed=\"true\"] *:not(#_nx){\n  background-color:var(--t-accent)!important;background-image:none!important;\n  color:var(--si-on-accent)!important;border-color:var(--t-accent)!important}\nhtml[data-jqt] .dl-meta .sep:not(#_nx),html[data-jqt] .sep:not(#_nx){color:var(--si-muted)!important}\nhtml[data-jqt] .badge:not(#_nx){border-radius:999px;border-color:var(--si-line);background-color:var(--si-soft)!important;color:var(--si-ink)!important}\n\n/* المدخلات والجداول */\nhtml[data-jqt] input:not(#_nx),html[data-jqt] textarea:not(#_nx),html[data-jqt] select:not(#_nx){\n  background-color:var(--si-card)!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] input::placeholder,html[data-jqt] textarea::placeholder{color:var(--si-muted)!important;opacity:1!important}\nhtml[data-jqt] input:focus,html[data-jqt] textarea:focus,html[data-jqt] select:focus{border-color:var(--t-accent)!important}\nhtml[data-jqt] table.table,html[data-jqt] table.info{border-color:var(--si-line)}\nhtml[data-jqt] table.table th,html[data-jqt] table.table td,\nhtml[data-jqt] table.info th,html[data-jqt] table.info td{border-color:var(--si-line);color:var(--si-ink)}\n\n/* طبقة Tailwind والأسطح المكتوبة هيكس */\nhtml[data-jqt] [class*=\"bg-white\"]:not(#_nx),html[data-jqt] [class*=\"bg-gray-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-gray-100\"]:not(#_nx),html[data-jqt] [class*=\"bg-slate-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-slate-100\"]:not(#_nx),html[data-jqt] [class*=\"bg-zinc-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-neutral-50\"]:not(#_nx),html[data-jqt] [class*=\"bg-stone-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-amber-50\"]:not(#_nx),html[data-jqt] [class*=\"bg-emerald-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-teal-50\"]:not(#_nx),html[data-jqt] [class*=\"bg-sky-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-blue-50\"]:not(#_nx),html[data-jqt] [class*=\"bg-indigo-50\"]:not(#_nx),\nhtml[data-jqt] [class*=\"bg-rose-50\"]:not(#_nx),html[data-jqt] .mk-in:not(#_nx),html[data-jqt] .mk-chk:not(#_nx),\nhtml[data-jqt] [style*=\"background:#fff\"]:not(#_nx),html[data-jqt] [style*=\"background: #fff\"]:not(#_nx),\nhtml[data-jqt] [style*=\"background-color:#fff\"]:not(#_nx),html[data-jqt] [style*=\"background-color: #fff\"]:not(#_nx),\nhtml[data-jqt] [style*=\"background:#fffdf8\"]:not(#_nx),html[data-jqt] [style*=\"background: #fffdf8\"]:not(#_nx){\n  background-color:var(--si-card)!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] .text-gray-900,html[data-jqt] .text-gray-800,html[data-jqt] .text-gray-700,\nhtml[data-jqt] .text-slate-900,html[data-jqt] .text-slate-800,html[data-jqt] .text-zinc-900,\nhtml[data-jqt] .text-black{color:var(--si-ink)!important}\nhtml[data-jqt] .text-gray-600,html[data-jqt] .text-gray-500,html[data-jqt] .text-slate-600,\nhtml[data-jqt] .text-slate-500,html[data-jqt] .text-zinc-600{color:var(--si-muted)!important}\nhtml[data-jqt] .border-gray-200,html[data-jqt] .border-gray-100,\nhtml[data-jqt] .border-slate-200,html[data-jqt] .border-slate-100{border-color:var(--si-line)!important}\n\n/* لوحة الألوان نفسها (الزر والقايمة) */\nhtml[data-jqt] .sc-wrap,html[data-jqt] .sc-wrap *{color:var(--si-ink)}\nhtml[data-jqt] header .sc-wrap,html[data-jqt] header .sc-wrap *{color:var(--si-on-hd)}\nhtml[data-jqt] sami-a11y,html[data-jqt] sami-a11y *{--sami-a11y-bg:var(--si-card);--sami-a11y-fg:var(--si-ink);--sami-a11y-line:var(--si-line)}\nhtml[data-jqt] sami-a11y{background:var(--si-card)!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\n";

  /* أسماء الباليتات القديمة (13 اسم من ودجت الوصولية) بتاخد نفس توكنز الباليتة اللي بتقابلها،
     فمفيش اسم قديم يخلي الصفحة من غير ألوان. */
  var ALIAS_CSS = (function () {
    var out = '';
    for (var a in ALIAS) {
      if (!Object.prototype.hasOwnProperty.call(ALIAS, a)) continue;
      var p = ALIAS[a];
      if (a === p) continue;
      var open = 'html[data-jqt="' + p + '"]{';
      var i = CSS.indexOf(open);
      if (i < 0) continue;
      var j = CSS.indexOf('}', i);
      if (j < 0) continue;
      out += 'html[data-jqt="' + a + '"]{' + CSS.slice(i + open.length, j) + '}\n';
    }
    return out;
  })();

  /* Digital Arena layer: append after palette normalization so its surfaces remain visible. */
  var ARENA_CSS = `
    html[data-jqt] body:not(#_nx){
      background-image:
        radial-gradient(ellipse at 8% 0%,transparent,transparent 34rem),
        linear-gradient(180deg,var(--si-bg),var(--si-bg) 52%,var(--si-bg)) !important;
      background-image:
        radial-gradient(ellipse at 8% 0%,color-mix(in srgb,var(--t-accent) 10%,transparent),transparent 34rem),
        linear-gradient(180deg,var(--si-bg),color-mix(in srgb,var(--si-bg) 90%,var(--si-card)) 52%,var(--si-bg)) !important;
    }
    html[data-jqt] header.site:not(#_nx){
      border-bottom:1px solid var(--t-accent) !important;
      border-bottom:1px solid color-mix(in srgb,var(--t-accent) 42%,var(--si-line)) !important;
      box-shadow:0 8px 30px rgba(0,0,0,.16) !important;
      -webkit-backdrop-filter:blur(14px);
      backdrop-filter:blur(14px);
    }
    html[data-jqt] .card:not(#_nx),html[data-jqt] .panel:not(#_nx),html[data-jqt] .plan:not(#_nx){
      background-image:linear-gradient(145deg,var(--si-card),var(--si-card)) !important;
      background-image:linear-gradient(145deg,color-mix(in srgb,var(--si-card) 94%,var(--t-accent) 6%),var(--si-card)) !important;
      box-shadow:0 12px 32px rgba(0,0,0,.13),inset 0 1px rgba(255,255,255,.035) !important;
    }
    html[data-jqt] nav.main a[aria-current="page"]:not(#_nx){
      background:linear-gradient(135deg,transparent,var(--si-card)) !important;
      background:linear-gradient(135deg,color-mix(in srgb,var(--t-accent) 18%,transparent),var(--si-card)) !important;
      box-shadow:inset 0 -2px var(--t-accent),0 0 18px transparent !important;
      box-shadow:inset 0 -2px var(--t-accent),0 0 18px color-mix(in srgb,var(--t-accent) 18%,transparent) !important;
    }
    html[data-jqt] .btn-primary:not(#_nx){
      background:linear-gradient(120deg,var(--t-accent),var(--t-accent2)) !important;
      color:var(--si-on-accent) !important;
      box-shadow:0 8px 22px transparent,inset 0 1px rgba(255,255,255,.16) !important;
      box-shadow:0 8px 22px color-mix(in srgb,var(--t-accent) 22%,transparent),inset 0 1px rgba(255,255,255,.16) !important;
    }
    html[data-jqt] :where(a,button,input,select,textarea,[tabindex]):focus-visible{
      outline:2px solid var(--t-accent) !important;
      outline-offset:3px;
    }
    html[data-jqt] :where(.board,.enc-board,.lc-board){
      box-shadow:0 0 0 4px transparent,0 16px 38px rgba(0,0,0,.28) !important;
      box-shadow:0 0 0 4px color-mix(in srgb,var(--t-accent) 18%,transparent),0 16px 38px rgba(0,0,0,.28) !important;
    }
    @media(prefers-reduced-motion:reduce){
      html[data-jqt] *,html[data-jqt] *::before,html[data-jqt] *::after{
        scroll-behavior:auto !important;animation-duration:.01ms !important;
        animation-iteration-count:1 !important;transition-duration:.01ms !important;
      }
    }
    html[data-jqt="digital"] body:not(#_nx){
      background-color:#040711 !important;
      background-image:
        radial-gradient(ellipse at 10% -12%,rgba(50,224,255,.18),transparent 34rem),
        radial-gradient(ellipse at 92% -4%,rgba(245,196,81,.12),transparent 28rem),
        linear-gradient(180deg,#040711,#070d1c 50%,#040711) !important;
      color:#f4f8ff !important;
    }
    html[data-jqt="digital"] .dh-card:not(#_nx),
    html[data-jqt="digital"] .dh-console:not(#_nx),
    html[data-jqt="digital"] .ns-card:not(#_nx),
    html[data-jqt="digital"] .ns-bento-card:not(#_nx),
    html[data-jqt="digital"] .idxgrid a:not(#_nx){
      background-image:linear-gradient(145deg,#101c34,#0a1224) !important;
      background-color:#0a1224 !important;
      border-color:rgba(50,224,255,.32) !important;
      color:#f4f8ff !important;
      box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 14px 30px rgba(0,0,0,.26) !important;
    }
    html[data-jqt="digital"] body[data-page="index"]:not(#_nx){
      background-color:#040711 !important;
      background-image:none !important;
    }
    html[data-theme="light"] body[data-page="index"]:not(#_nx){
      background-color:#f4efe6 !important;
      background-image:none !important;
      color:#102033 !important;
    }
    html[data-jqt][data-theme="dark"] body[data-page="index"] header.site:not(#_nx){
      background:#060c1a !important;
      background:rgba(6,12,26,.78) !important;
      background-image:none !important;
      color:#f4f8ff !important;
      border-color:rgba(50,224,255,.22) !important;
    }
    html[data-jqt][data-theme="light"] body[data-page="index"] header.site:not(#_nx){
      background:#f7f1e6 !important;
      background:rgba(247,241,230,.92) !important;
      background-image:none !important;
      color:#102033 !important;
      border-color:rgba(11,127,153,.28) !important;
    }
    html[data-jqt][data-theme="light"] header.site:not(#_nx),
    html[data-jqt][data-theme="light"] header.site:not(#_nx) *{
      color:#102033 !important;
    }
    html[data-jqt] body[data-page="index"] .dh-actions .btn-primary:not(#_nx){
      background:linear-gradient(110deg,#f5c451,#32e0ff) !important;
      background-image:linear-gradient(110deg,#f5c451,#32e0ff) !important;
      color:#041018 !important;
      border-color:rgba(255,244,210,.55) !important;
    }
    html[data-jqt] body[data-page="index"] .dh-actions .btn-primary:not(#_nx) *{
      color:#041018 !important;
      background:transparent !important;
      background-image:none !important;
    }
    html[data-jqt][data-theme="dark"] body[data-page="index"] .dh-actions .btn-ghost:not(#_nx){
      background:rgba(10,18,36,.72) !important;
      background-image:none !important;
      color:#e8f7ff !important;
      border-color:rgba(50,224,255,.40) !important;
    }
    html[data-jqt][data-theme="light"] body[data-page="index"] .dh-actions .btn-ghost:not(#_nx){
      background:#fffaf3 !important;
      background-image:none !important;
      color:#102033 !important;
      border-color:rgba(11,127,153,.40) !important;
    }
    html[data-jqt="digital"]{color-scheme:dark;--si-bg:#040711;--si-bg2:#070d1c;--si-card:#0a1224;--si-soft:#101c34;--t-bg1:#040711;--t-bg2:#070d1c;--t-card:#0a1224}
  `;

  var WAVE3_CSS = [
    'html[data-jqt="obsidian"]{color-scheme:dark;--si-bg:#0b0c10;--si-bg2:#16171c;--si-card:#1a1c22;--si-soft:#221e14;--si-line:#3a3424;--si-ink:#f4efe4;--si-muted:#c2b8a4;--si-surface:#1a1c22;--si-surface2:#221e14;--si-hd1:#1a160c;--si-hd2:#3a3014;--si-on-hd:#fdf9ee;--si-on-accent:#1a1408;--t-bg1:#0b0c10;--t-bg2:#16171c;--t-card:#1a1c22;--t-soft:#221e14;--t-line:#3a3424;--t-ink:#f4efe4;--t-muted:#c2b8a4;--t-accent:#d4af37;--t-accent2:#f0d78c;--chess-square-light:#d8c89a;--chess-square-dark:#6a5420;--chess-square-frame:#08070a;--chess-board-frame:#08070a;--chess-square-label-light:#2b2414;--chess-square-label-dark:#fdf9ee;--chess-square-select:rgba(212,175,55,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(212,175,55,.92)}',
    'html[data-jqt="temerald"]{color-scheme:dark;--si-bg:#04140f;--si-bg2:#082018;--si-card:#0d2a20;--si-soft:#12382a;--si-line:#1f5a44;--si-ink:#eefcf6;--si-muted:#b4d8c8;--si-surface:#0d2a20;--si-surface2:#12382a;--si-hd1:#083024;--si-hd2:#0f4a38;--si-on-hd:#f4fff9;--si-on-accent:#042016;--t-bg1:#04140f;--t-bg2:#082018;--t-card:#0d2a20;--t-soft:#12382a;--t-line:#1f5a44;--t-ink:#eefcf6;--t-muted:#b4d8c8;--t-accent:#2dffb0;--t-accent2:#7dffd0;--chess-square-light:#c9d8cc;--chess-square-dark:#1f7a54;--chess-square-frame:#03100c;--chess-board-frame:#03100c;--chess-square-label-light:#243028;--chess-square-label-dark:#f4fff9;--chess-square-select:rgba(45,255,176,.5);--chess-square-last:rgba(45,255,176,.28);--chess-square-hint:rgba(45,255,176,.92)}',
    'html[data-jqt="sapphire"]{color-scheme:dark;--si-bg:#07101c;--si-bg2:#101a2b;--si-card:#152033;--si-soft:#13243a;--si-line:#2c415c;--si-ink:#eef4fb;--si-muted:#b4c4d6;--si-surface:#152033;--si-surface2:#13243a;--si-hd1:#10243f;--si-hd2:#1b3d68;--si-on-hd:#fdf9ee;--si-on-accent:#071422;--t-bg1:#07101c;--t-bg2:#101a2b;--t-card:#152033;--t-soft:#13243a;--t-line:#2c415c;--t-ink:#eef4fb;--t-muted:#b4c4d6;--t-accent:#5aa2ff;--t-accent2:#8cbcff;--chess-square-light:#c5d2e2;--chess-square-dark:#2d5688;--chess-square-frame:#050b14;--chess-board-frame:#050b14;--chess-square-label-light:#243044;--chess-square-label-dark:#fdf9ee;--chess-square-select:rgba(90,162,255,.5);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(90,162,255,.92)}',
    'html[data-jqt="ivory"]{color-scheme:light;--si-bg:#f6efe0;--si-bg2:#ebe2d0;--si-card:#fffaf1;--si-soft:#efe4cf;--si-line:#d4c6ae;--si-ink:#1b1710;--si-muted:#5a5144;--si-surface:#fffaf1;--si-surface2:#efe4cf;--si-hd1:#5a3b10;--si-hd2:#6e4a16;--si-on-hd:#fdf9ee;--si-on-accent:#fdf9ee;--t-bg1:#f6efe0;--t-bg2:#ebe2d0;--t-card:#fffaf1;--t-soft:#efe4cf;--t-line:#d4c6ae;--t-ink:#1b1710;--t-muted:#5a5144;--t-accent:#8a5a12;--t-accent2:#6d460c;--chess-square-light:#fbf6ea;--chess-square-dark:#b08958;--chess-square-frame:#4a3210;--chess-board-frame:#4a3210;--chess-square-label-light:#5a4a32;--chess-square-label-dark:#1b1710;--chess-square-select:rgba(138,90,18,.4);--chess-square-last:rgba(24,132,105,.28);--chess-square-hint:rgba(138,90,18,.85)}',
    'html[data-jqt="velvet"]{color-scheme:dark;--si-bg:#0d0716;--si-bg2:#150c24;--si-card:#1c1230;--si-soft:#271844;--si-line:#46306a;--si-ink:#f7f1ff;--si-muted:#cbbce4;--si-surface:#1c1230;--si-surface2:#271844;--si-hd1:#22143a;--si-hd2:#3a2260;--si-on-hd:#f7f1ff;--si-on-accent:#160c24;--t-bg1:#0d0716;--t-bg2:#150c24;--t-card:#1c1230;--t-soft:#271844;--t-line:#46306a;--t-ink:#f7f1ff;--t-muted:#cbbce4;--t-accent:#c084ff;--t-accent2:#e0b8ff;--chess-square-light:#d8c8de;--chess-square-dark:#6a3d98;--chess-square-frame:#0a0612;--chess-board-frame:#0a0612;--chess-square-label-light:#2c2030;--chess-square-label-dark:#f7f1ff;--chess-square-select:rgba(192,132,255,.5);--chess-square-last:rgba(192,132,255,.28);--chess-square-hint:rgba(192,132,255,.92)}',
    'html[data-jqt="digital"]{color-scheme:dark;--si-bg:#040711;--si-bg2:#070d1c;--si-card:#0a1224;--si-soft:#101c34;--si-line:#2a4468;--si-ink:#f4f8ff;--si-muted:#b6cce4;--si-surface:#0a1224;--si-surface2:#101c34;--si-hd1:#060c1a;--si-hd2:#0a1224;--si-on-hd:#f4f8ff;--si-on-accent:#041521;--t-bg1:#040711;--t-bg2:#070d1c;--t-card:#0a1224;--t-soft:#101c34;--t-line:#2a4468;--t-ink:#f4f8ff;--t-muted:#b6cce4;--t-accent:#32e0ff;--t-accent2:#f5c451;--chess-square-light:#d5e6f2;--chess-square-dark:#1d5f86;--chess-square-frame:#040711;--chess-board-frame:#040711;--chess-square-label-light:#1a3348;--chess-square-label-dark:#f4f8ff;--chess-square-select:rgba(245,196,81,.58);--chess-square-last:rgba(50,224,255,.28);--chess-square-hint:rgba(245,196,81,.92)}',
    'html[data-jqt="crimson"]{color-scheme:dark;--si-bg:#14080c;--si-bg2:#1d0d12;--si-card:#2a1218;--si-soft:#3a1820;--si-line:#5a2a34;--si-ink:#fff4f6;--si-muted:#e0b8c0;--si-surface:#2a1218;--si-surface2:#3a1820;--si-hd1:#2a1016;--si-hd2:#4a1c28;--si-on-hd:#fff4f6;--si-on-accent:#2a0c12;--t-bg1:#14080c;--t-bg2:#1d0d12;--t-card:#2a1218;--t-soft:#3a1820;--t-line:#5a2a34;--t-ink:#fff4f6;--t-muted:#e0b8c0;--t-accent:#ff5d73;--t-accent2:#f5c451;--chess-square-light:#f0d8dc;--chess-square-dark:#8a3040;--chess-square-frame:#0e0608;--chess-board-frame:#0e0608;--chess-square-label-light:#3a1820;--chess-square-label-dark:#fff4f6;--chess-square-select:rgba(245,196,81,.58);--chess-square-last:rgba(255,93,115,.28);--chess-square-hint:rgba(245,196,81,.92)}',
    'html[data-jqt="arctic"]{color-scheme:light;--si-bg:#f4efe6;--si-bg2:#ebe3d4;--si-card:#fffaf3;--si-soft:#f3ebe0;--si-line:#d5cbb8;--si-ink:#102033;--si-muted:#3d5166;--si-surface:#fffaf3;--si-surface2:#f3ebe0;--si-hd1:#f7f1e6;--si-hd2:#efe6d6;--si-on-hd:#102033;--si-on-accent:#fffaf3;--t-bg1:#f4efe6;--t-bg2:#ebe3d4;--t-card:#fffaf3;--t-soft:#f3ebe0;--t-line:#d5cbb8;--t-ink:#102033;--t-muted:#3d5166;--t-accent:#0b6f86;--t-accent2:#8a5a12;--chess-square-light:#f7f1e6;--chess-square-dark:#7aa8b8;--chess-square-frame:#0b4f63;--chess-board-frame:#0b4f63;--chess-square-label-light:#3a5166;--chess-square-label-dark:#102033;--chess-square-select:rgba(154,107,18,.4);--chess-square-last:rgba(11,111,153,.28);--chess-square-hint:rgba(154,107,18,.85)}'
  ].join('\n');

  function style() {
    var el = document.getElementById('sami-palette');
    if (!el) {
      el = document.createElement('style');
      el.id = 'sami-palette';
      (document.head || document.documentElement).appendChild(el);
    }
    var all = CSS + ALIAS_CSS + WAVE3_CSS + ARENA_CSS;
    if (el.textContent !== all) el.textContent = all;
    return el;
  }

  function apply(id, opts) {
    var k = canon(id);
    var root = document.documentElement;
    if (k) root.setAttribute('data-jqt', k); else root.removeAttribute('data-jqt');
    if (document.body) {
      if (k) document.body.setAttribute('data-jqt', k); else document.body.removeAttribute('data-jqt');
    }
    if (k) {
      var m = PALETTES[k].mode;
      root.setAttribute('data-theme', m);
      root.setAttribute('data-color-mode', m);
      if (document.body) document.body.setAttribute('data-theme', m);
      try {
        var a11y = JSON.parse(localStorage.getItem('sami.a11y.v2') || '{}') || {};
        if (a11y.appearance !== m) {
          a11y.appearance = m;
          localStorage.setItem('sami.a11y.v2', JSON.stringify(a11y));
        }
      } catch (eA11y) {}
    }
    if (!opts || opts.persist !== false) {
      try {
        if (k) localStorage.setItem(KEY, k); else localStorage.removeItem(KEY);
        if (k) localStorage.setItem('sh_theme', JSON.stringify(PALETTES[k].mode));
      } catch (e) {}
    }
    return k;
  }

  style();

  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  /* ترحيل اللوحة الافتراضية: الزائر اللي ما اختارش سمة مخصّصة، أو كان على التركواز القديم،
     ياخد الديجيتال الملكي فورًا. السمات اللي اختارها بنفسه بتفضل زي ما هي. */
  try {
    var rev = localStorage.getItem(REV_KEY);
    if (rev !== REV) {
      var savedCanon = canon(saved);
      if (!savedCanon || OLD_DEFAULTS[saved] || OLD_DEFAULTS[savedCanon]) saved = DEFAULT;
      localStorage.setItem(REV_KEY, REV);
      if (saved) localStorage.setItem(KEY, canon(saved) || DEFAULT);
    }
  } catch (eRev) {}
  /* تهيئة أول تحميل: مزامنة data-theme مع الباليتة المحفوظة أو الممرّرة من سكربت التوافق المبكر.
     من دون ذلك تبقى قواعد الوضع الفاتح/الداكن الخاصة بالمكونات خارج نمط الألوان الأساسي. */
  var cur = canon(saved || document.documentElement.getAttribute('data-jqt'));
  if (!cur) {
    var explicitLight = false;
    try {
      var prefs = JSON.parse(localStorage.getItem('sami.a11y.v2') || '{}');
      if (prefs && prefs.appearance === 'light') explicitLight = true;
      var themePref = localStorage.getItem('sh_theme');
      if (themePref) {
        try { themePref = JSON.parse(themePref); } catch (eTheme) {}
        if (themePref === 'light') explicitLight = true;
      }
    } catch (ePref) {}
    var savedMode = null;
    try {
      savedMode = localStorage.getItem('sh_theme');
      if (savedMode) { try { savedMode = JSON.parse(savedMode); } catch (eMode) {} }
    } catch (eMode2) {}
    if (explicitLight || savedMode === 'light') {
      apply('arctic', { persist: false });
      cur = 'arctic';
    } else {
      apply(DEFAULT, { persist: true });
      cur = DEFAULT;
    }
  }
  try {
    var persistMode = localStorage.getItem('sh_theme');
    if (persistMode) { try { persistMode = JSON.parse(persistMode); } catch (ePM) {} }
    if (cur && persistMode === 'light' && PALETTES[cur] && PALETTES[cur].mode !== 'light') {
      apply('arctic');
      cur = 'arctic';
    } else if (cur && persistMode === 'dark' && PALETTES[cur] && PALETTES[cur].mode !== 'dark') {
      apply('digital');
      cur = 'digital';
    }
  } catch (eSync) {}
  if (cur) {
    var initialMode = PALETTES[cur].mode;
    document.documentElement.setAttribute('data-jqt', cur);
    document.documentElement.setAttribute('data-theme', initialMode);
    document.documentElement.setAttribute('data-color-mode', initialMode);
    try {
      var a11yInit = JSON.parse(localStorage.getItem('sami.a11y.v2') || '{}') || {};
      if (a11yInit.appearance !== initialMode) {
        a11yInit.appearance = initialMode;
        localStorage.setItem('sami.a11y.v2', JSON.stringify(a11yInit));
      }
    } catch (eA11yInit) {}
    if (document.body) {
      document.body.setAttribute('data-jqt', cur);
      document.body.setAttribute('data-theme', initialMode);
    }
    if (saved && saved !== cur) { try { localStorage.setItem(KEY, cur); } catch (e) {} }
  }

  /* لوحة الوصولية كانت بتحتفظ بباليتة قديمة وبتفرضها بعد كده — نفضّيها مرة واحدة */
  try {
    var a = JSON.parse(localStorage.getItem('sami.a11y.v2') || '{}');
    if (a && a.palette) { a.palette = null; localStorage.setItem('sami.a11y.v2', JSON.stringify(a)); }
    localStorage.removeItem('jq_theme');
  } catch (e) {}

  window.SAMI_PALETTES = PALETTES;
  window.SamiPalette = {
    apply: apply,
    canon: canon,
    fix: function () { try { paletteFix(); return 'ok'; } catch (e) { return 'ERR ' + e.message; } },
    list: function () {
      return FEATURED.filter(function (k) { return PALETTES[k]; }).map(function (k) {
        return {k: k, name: PALETTES[k].name, mode: PALETTES[k].mode, bg: PALETTES[k].bg, accent: PALETTES[k].accent};
      });
    },
    featured: FEATURED.slice(),
    current: function () { return canon(document.documentElement.getAttribute('data-jqt')); }
  };

  /* شبكة أمان: أي نص لسه بلون مكتوب هيكس ومش مقروء على خلفيته الحقيقية في السمة الحالية
     بياخد أقرب توكن مقروء من المصدر. مابيلمسش الأزرار ولا الرقعة ولا الصور. */
  function rgb(c) {
    if (!c) return null;
    if (c === 'transparent') return [0, 0, 0, 0];
    if (c.charAt(0) === '#') {
      var h = c.slice(1);
      if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join('');
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
    }
    var m = c.match(/[0-9.]+/g);
    if (!m) return null;
    if (c.indexOf('color(') === 0) return [+m[0] * 255, +m[1] * 255, +m[2] * 255, m[3] !== undefined ? +m[3] : 1];
    return [+m[0], +m[1], +m[2], m[3] !== undefined ? +m[3] : 1];
  }
  function L(c) {
    var a = [0, 1, 2].map(function (i) { var v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  }
  function cr(a, b) { var x = L(a), y = L(b); var hi = Math.max(x, y), lo = Math.min(x, y); return (hi + 0.05) / (lo + 0.05); }
  function toHex(c) { return '#' + c.slice(0, 3).map(function (v) { return Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0'); }).join(''); }
  function stops(img) {
    var out = [];
    if (!img || img.indexOf('gradient') < 0) return out;
    var hexes = img.match(/#[0-9a-fA-F]{3,8}/g) || [];
    for (var i = 0; i < hexes.length; i++) {
      var h = hexes[i].slice(1);
      if (h.length === 3) h = h.split('').map(function (x) { return x + x; }).join('');
      if (h.length >= 6) out.push([parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]);
    }
    var rgbs = img.match(/rgba?\([^)]*\)/g) || [];
    for (var j = 0; j < rgbs.length; j++) { var t = rgb(rgbs[j]); if (t && t[3] > 0.5) out.push(t); }
    var srgbs = img.match(/color\(\s*srgb\s+[0-9.]+\s+[0-9.]+\s+[0-9.]+(?:\s*\/\s*[0-9.]+)?\s*\)/g) || [];
    for (var k = 0; k < srgbs.length; k++) {
      var m = srgbs[k].match(/[0-9.]+/g);
      if (!m) continue;
      var a = m[3] !== undefined ? +m[3] : 1;
      if (a > 0.5) out.push([+m[0] * 255, +m[1] * 255, +m[2] * 255, a]);
    }
    return out;
  }
  function effBg(el, fg) {
    var n = el;
    while (n && n.nodeType === 1) {
      var cs = getComputedStyle(n);
      var c = rgb(cs.backgroundColor);
      if (c && c[3] > 0.6) return c;
      var st = stops(cs.backgroundImage);
      if (st.length) {
        if (!fg) return st[0];
        var worst = st[0], worstC = 99;
        for (var i = 0; i < st.length; i++) { var r = cr(fg, st[i]); if (r < worstC) { worstC = r; worst = st[i]; } }
        return worst;
      }
      n = n.parentElement;
    }
    var h = rgb(getComputedStyle(document.documentElement).backgroundColor);
    return (h && h[3] > 0) ? h : [255, 255, 255, 1];
  }
  function clearPaletteFix() {
    if (!document.body) return;
    var marked = document.body.querySelectorAll('[data-sami-fix]');
    for (var i = 0; i < marked.length; i++) {
      marked[i].style.removeProperty('color');
      marked[i].style.removeProperty('background-color');
      marked[i].style.removeProperty('border-color');
      marked[i].removeAttribute('data-sami-fix');
    }
  }
  function markFix(el) { el.setAttribute('data-sami-fix', '1'); }
  var SKIP = '.sc-wrap,.sc-menu,sami-a11y,header,.site-header,.hero,.hero-wrap,.pc,.sq,.board,.lc-flag,.badge,.dh-telemetry,.dh-lead,#dhTitle,.dh-status,.dh-actions,.btn';
  var SMALL = /^(BUTTON|A|SPAN|I|B|STRONG|EM|SMALL|LABEL|CODE|KBD|TD|TH)$/;
  function paletteFix() {
    if (!document.body) return;
    clearPaletteFix();
    var k = canon(document.documentElement.getAttribute('data-jqt'));
    if (!k) return;
    var P = PALETTES[k], dark = P.mode === 'dark';
    var ink = rgb(P.ink), onHd = rgb(P.onHd), muted = rgb(P.muted);
    var DARKINK = [16, 24, 32, 1], CREAM = [253, 249, 238, 1];
    function bestFor(bg) {
      var opts = [ink, onHd, muted, DARKINK, CREAM], best = null, bestC = 0;
      for (var o = 0; o < opts.length; o++) { var r = cr(opts[o], bg); if (r > bestC) { bestC = r; best = opts[o]; } }
      return { c: best, ratio: bestC };
    }
    var els = document.body.getElementsByTagName('*');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.tagName === 'IMG' || el.tagName === 'SVG' || el.closest('svg')) continue;
      if (el.closest(SKIP)) continue;
      var cs = getComputedStyle(el);
      var ownBg = rgb(cs.backgroundColor);
      var hasOwn = ownBg && ownBg[3] > 0.6;
      var hasImg = cs.backgroundImage && cs.backgroundImage !== 'none';
      var fg = rgb(cs.color);
      /* سطح محلي بلون مش من السمة (أبيض في سمة غامقة أو أسود في فاتحة) → سطح السمة */
      if (hasOwn) {
        var bL = L(ownBg);
        var mismatch = (dark && bL > 0.6) || (!dark && bL < 0.12);
        if (mismatch && !hasImg && !SMALL.test(el.tagName)) {
          el.style.setProperty('background-color', P.card, 'important');
          el.style.setProperty('color', P.ink, 'important');
          el.style.setProperty('border-color', 'var(--si-line)', 'important');
          markFix(el);
          continue;
        }
        /* نص على سطحه الخاص: لو التباين ضعيف نختار أقرب توكن مقروء */
        if (fg && !hasImg && cr(fg, ownBg) < 4.5) {
          var b = bestFor(ownBg);
          if (b.ratio >= 4.5) { el.style.setProperty('color', toHex(b.c), 'important'); markFix(el); }
        }
        continue;
      }
      if (hasImg) continue;
      var hasText = false;
      for (var t = 0; t < el.childNodes.length; t++) {
        if (el.childNodes[t].nodeType === 3 && el.childNodes[t].nodeValue.trim()) { hasText = true; break; }
      }
      if (!hasText || !fg) continue;
      var bg = effBg(el, fg);
      if (!bg || cr(fg, bg) >= 4.5) continue;
      var pick = bestFor(bg);
      if (pick.ratio >= 4.5) { el.style.setProperty('color', toHex(pick.c), 'important'); markFix(el); }
    }
  }
  var fixTimer = null;
  function scheduleFix() {
    clearTimeout(fixTimer);
    fixTimer = setTimeout(function () { try { paletteFix(); } catch (e) {} }, 120);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scheduleFix);
  else scheduleFix();
  window.addEventListener('load', scheduleFix);
  document.addEventListener('sami:theme', scheduleFix);






  function resyncMode() {
    var k = canon(document.documentElement.getAttribute('data-jqt')) || cur;
    if (!k || !PALETTES[k]) return;
    var m = PALETTES[k].mode;
    if (document.documentElement.getAttribute('data-theme') !== m) {
      document.documentElement.setAttribute('data-theme', m);
    }
    document.documentElement.setAttribute('data-color-mode', m);
    if (document.body) {
      document.body.setAttribute('data-jqt', k);
      document.body.setAttribute('data-theme', m);
    }
    scheduleFix();
  }
  if (cur) {
    document.addEventListener('DOMContentLoaded', resyncMode);
    window.addEventListener('load', resyncMode);
    setTimeout(resyncMode, 80);
    setTimeout(resyncMode, 400);
  }
  /* ——— زرار الليل/النهار في الهيدر ———
     يبدّل الوضع بباليتة من نفس العائلة، ويسيب عجلة الألوان تختار أي باليتة بحرّية.
     الاختيار بيتحفظ في نفس مفتاح الباليتة، فبيفضل بعد إعادة التحميل. */
  function modeOf(k) { var P = PALETTES[k]; return P ? P.mode : null; }
  function toggleMode() {
    var k = canon(document.documentElement.getAttribute('data-jqt'));
    var m = modeOf(k) || 'light';
    var target = (m === 'dark') ? 'arctic' : 'digital';
    apply(target);
    document.dispatchEvent(new CustomEvent('sami:appearance-change', { detail: { appearance: modeOf(target) } }));
    document.dispatchEvent(new CustomEvent('sami:theme', { detail: { theme: target, name: PALETTES[target].name } }));
    return target;
  }
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#shThemeToggle');
    if (!b) return;
    e.preventDefault();
    e.stopPropagation();
    toggleMode();
  }, true);

  function syncA11y() {
    var k = canon(document.documentElement.getAttribute('data-jqt'));
    var m = modeOf(k);
    if (m) document.dispatchEvent(new CustomEvent('sami:appearance-change', { detail: { appearance: m } }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(syncA11y, 60); });
  else setTimeout(syncA11y, 60);
  document.addEventListener('sami:theme', function () { setTimeout(syncA11y, 0); });

  window.SamiPalette.toggleMode = toggleMode;
})();
