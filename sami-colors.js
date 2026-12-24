/* © سامي صالح — ودجت الألوان الموحّد v5
   زر عائم واحد بأيقونة الموقع + لوحة فيها: الأيقونة والاسم · نهاري/ليلي · ١٣ لون · رجوع للأصل.
   مفتاح واحد: sami.color — وبيكتب data-jqt و data-theme على <html> و<body>. */
(function () {
  'use strict';
  var me = document.currentScript;
  var KEY = 'sami.color';
  var site = (me && me.getAttribute('data-site')) || (location.hostname.split('.')[0] || '');
  var icon = (me && me.getAttribute('data-icon')) || ('/brand/' + site + '-v1/header.webp');
  var name = (me && me.getAttribute('data-name')) || document.title || site;
  var THEMES = [
    {id:'bronze',name:'برونزي',dot:'#a8763f'},{id:'gold',name:'ذهبي',dot:'#b3893f'},
    {id:'emerald',name:'زمردي',dot:'#0d6b52'},{id:'sky',name:'سماوي',dot:'#1b6d8c'},
    {id:'sand',name:'رملي',dot:'#a9853f'},{id:'olive',name:'زيتوني',dot:'#7c8a3a'},
    {id:'rose',name:'وردي',dot:'#c25b74'},{id:'amber',name:'عنبري',dot:'#c98429'},
    {id:'turquoise',name:'فيروزي',dot:'#15938c'},{id:'navy',name:'كحلي',dot:'#4f86c0'},
    {id:'violet',name:'بنفسجي',dot:'#7a5fc0'},{id:'charcoal',name:'فحمي',dot:'#8b9aa6'},
    {id:'night',name:'ليلي',dot:'#C4AE86'}
  ];
  var PALETTE = "/* © سامي صالح — الثيمات الأربعة للمواقع اللي ألوانها مكتوبة هيكس مش متغيّرات. */\nhtml[data-jqt=\"bronze\"]{--t-accent:#8a5a30;--t-accent2:#a8763f;--si-bg:#f6f2e8;--si-hd1:#0a4f5c;--si-hd2:#12697a;--si-card:#fffdf8;--si-line:#e2dccb;--si-ink:#1d2a24;--si-muted:#5f6f67}\nhtml[data-jqt=\"gold\"]{--t-accent:#7d5430;--t-accent2:#b3893f;--si-bg:#f7f2e6;--si-hd1:#5b3d1f;--si-hd2:#7d5430;--si-card:#fffdf7;--si-line:#e7dcc2;--si-ink:#2a2214;--si-muted:#6b5a41}\nhtml[data-jqt=\"emerald\"]{--t-accent:#0b5a46;--t-accent2:#0d6b52;--si-bg:#f2f6f2;--si-hd1:#073f32;--si-hd2:#0b5a46;--si-card:#ffffff;--si-line:#d9e5dc;--si-ink:#16241e;--si-muted:#54655c}\nhtml[data-jqt=\"sky\"]{--t-accent:#17607e;--t-accent2:#1b6d8c;--si-bg:#e6f4fd;--si-hd1:#0f4a63;--si-hd2:#17607e;--si-card:#ffffff;--si-line:#cfe3ec;--si-ink:#16242c;--si-muted:#4a6070}\nhtml[data-jqt]{background:var(--si-bg)!important}\nhtml[data-jqt] body{background-color:var(--si-bg)!important;color:var(--si-ink)!important}\nhtml[data-jqt] body *{border-color:var(--si-line)}\nhtml[data-jqt] header,html[data-jqt] header.site,html[data-jqt] .site-header,html[data-jqt] .topbar,html[data-jqt] .navbar,html[data-jqt] #accessibility-slot{\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] header a,html[data-jqt] header button,html[data-jqt] .site-header a{color:#fdf9ee!important}\nhtml[data-jqt] .hero,html[data-jqt] .hero-wrap{background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] .card,html[data-jqt] .box,html[data-jqt] .panel,html[data-jqt] article{\n  background:var(--si-card)!important;border-color:var(--si-line)!important;color:var(--si-ink)!important}\nhtml[data-jqt] .btn,html[data-jqt] .button,html[data-jqt] .b,html[data-jqt] button.primary,html[data-jqt] .cta{\n  background:linear-gradient(180deg,var(--si-hd2),var(--si-hd1))!important;color:#fdf9ee!important;\n  border-color:transparent!important}\nhtml[data-jqt] .btn.ghost,html[data-jqt] .chip{background:transparent!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] a:not(header a):not(.btn):not(.button){color:var(--t-accent)!important}\nhtml[data-jqt] h1,html[data-jqt] h2,html[data-jqt] h3{color:var(--si-hd1)!important}\nhtml[data-jqt] header h1,html[data-jqt] header h2,html[data-jqt] .hero h1,html[data-jqt] .hero h2{color:#fdf9ee!important}\nhtml[data-jqt] footer{background:var(--si-card)!important;color:var(--si-muted)!important;border-color:var(--si-line)!important}\n/* © سامي صالح — الثيمات الأربعة للمواقع اللي ألوانها مكتوبة هيكس مش متغيّرات. */\nhtml[data-jqt=\"bronze\"]{--t-accent:#8a5a30;--t-accent2:#a8763f;--t-bg1:#f6f0e4;--t-bg2:#efe6d4;--t-card:#fffdf8;--t-ink:#2b2118;--t-muted:#6b5b45;--t-line:#dfd3c0;--t-soft:#efe6d4;--si-bg:#f6f0e4;--si-bg2:#efe6d4;--si-hd1:#8a5a30;--si-hd2:#906536;--si-card:#fffdf8;--si-line:#dfd3c0;--si-ink:#2b2118;--si-muted:#6b5b45;--si-soft:#efe6d4}\nhtml[data-jqt=\"gold\"]{--t-accent:#8a6d12;--t-accent2:#b3893f;--t-bg1:#f7f2e6;--t-bg2:#f1e8d4;--t-card:#fffdf7;--t-ink:#2a2214;--t-muted:#6b5a41;--t-line:#e7dcc2;--t-soft:#f1e8d4;--si-bg:#f7f2e6;--si-bg2:#f1e8d4;--si-hd1:#C9A227;--si-hd2:#B8860B;--si-card:#fffdf7;--si-line:#e7dcc2;--si-ink:#2a2214;--si-muted:#6b5a41;--si-soft:#f1e8d4}\nhtml[data-jqt=\"emerald\"]{--t-accent:#0b5a46;--t-accent2:#0d6b52;--t-bg1:#f2f6f2;--t-bg2:#e7efe8;--t-card:#ffffff;--t-ink:#16241e;--t-muted:#54655c;--t-line:#d9e5dc;--t-soft:#e7efe8;--si-bg:#f2f6f2;--si-bg2:#e7efe8;--si-hd1:#0b5a46;--si-hd2:#0d6b52;--si-card:#ffffff;--si-line:#d9e5dc;--si-ink:#16241e;--si-muted:#54655c;--si-soft:#e7efe8}\nhtml[data-jqt=\"sky\"]{--t-accent:#17607e;--t-accent2:#1b6d8c;--t-bg1:#e9f4fb;--t-bg2:#d7ebf7;--t-card:#ffffff;--t-ink:#16242c;--t-muted:#4a6070;--t-line:#cfe3ec;--t-soft:#d7ebf7;--si-bg:#e9f4fb;--si-bg2:#d7ebf7;--si-hd1:#17607e;--si-hd2:#1b6d8c;--si-card:#ffffff;--si-line:#cfe3ec;--si-ink:#16242c;--si-muted:#4a6070;--si-soft:#d7ebf7}\nhtml[data-jqt=\"sand\"]{--t-accent:#8b6b34;--t-accent2:#a9853f;--t-bg1:#f7f0e2;--t-bg2:#efe3cc;--t-card:#fffcf5;--t-ink:#2d2617;--t-muted:#6f6247;--t-line:#e3d6ba;--t-soft:#efe3cc;--si-bg:#f7f0e2;--si-bg2:#efe3cc;--si-hd1:#886933;--si-hd2:#876a32;--si-card:#fffcf5;--si-line:#e3d6ba;--si-ink:#2d2617;--si-muted:#6f6247;--si-soft:#efe3cc}\nhtml[data-jqt=\"olive\"]{--t-accent:#5f6b2a;--t-accent2:#7c8a3a;--t-bg1:#f5f6ec;--t-bg2:#eaecd8;--t-card:#ffffff;--t-ink:#23261a;--t-muted:#5c6347;--t-line:#dde0c4;--t-soft:#eaecd8;--si-bg:#f5f6ec;--si-bg2:#eaecd8;--si-hd1:#5f6b2a;--si-hd2:#687431;--si-card:#ffffff;--si-line:#dde0c4;--si-ink:#23261a;--si-muted:#5c6347;--si-soft:#eaecd8}\nhtml[data-jqt=\"rose\"]{--t-accent:#9d3b52;--t-accent2:#c25b74;--t-bg1:#fdf1f3;--t-bg2:#f8e2e7;--t-card:#fffdfd;--t-ink:#2c1a1e;--t-muted:#6d4a51;--t-line:#f0d3d9;--t-soft:#f8e2e7;--si-bg:#fdf1f3;--si-bg2:#f8e2e7;--si-hd1:#9d3b52;--si-hd2:#ab5066;--si-card:#fffdfd;--si-line:#f0d3d9;--si-ink:#2c1a1e;--si-muted:#6d4a51;--si-soft:#f8e2e7}\nhtml[data-jqt=\"amber\"]{--t-accent:#a8681a;--t-accent2:#c98429;--t-bg1:#fdf6e8;--t-bg2:#f8ead0;--t-card:#fffdf7;--t-ink:#2b2113;--t-muted:#6b5a3d;--t-line:#f0dcb8;--t-soft:#f8ead0;--si-bg:#fdf6e8;--si-bg2:#f8ead0;--si-hd1:#9b6018;--si-hd2:#99641f;--si-card:#fffdf7;--si-line:#f0dcb8;--si-ink:#2b2113;--si-muted:#6b5a3d;--si-soft:#f8ead0}\nhtml[data-jqt=\"turquoise\"]{--t-accent:#0f6f6a;--t-accent2:#15938c;--t-bg1:#eefaf8;--t-bg2:#d9f2ee;--t-card:#ffffff;--t-ink:#12282a;--t-muted:#47635f;--t-line:#c7e8e2;--t-soft:#d9f2ee;--si-bg:#eefaf8;--si-bg2:#d9f2ee;--si-hd1:#0f6f6a;--si-hd2:#127b76;--si-card:#ffffff;--si-line:#c7e8e2;--si-ink:#12282a;--si-muted:#47635f;--si-soft:#d9f2ee}\nhtml[data-jqt=\"navy\"]{--t-accent:#3a6ea5;--t-accent2:#4f86c0;--t-bg1:#101a2b;--t-bg2:#16223a;--t-card:#16223a;--t-ink:#e6edf7;--t-muted:#9fb0c9;--t-line:#24334f;--t-soft:#16223a;--si-bg:#101a2b;--si-bg2:#16223a;--si-hd1:#3a6ea5;--si-hd2:#4271a1;--si-card:#16223a;--si-line:#24334f;--si-ink:#e6edf7;--si-muted:#9fb0c9;--si-soft:#16223a}\nhtml[data-jqt=\"violet\"]{--t-accent:#5b3f9e;--t-accent2:#7a5fc0;--t-bg1:#f4f1fb;--t-bg2:#e9e2f7;--t-card:#ffffff;--t-ink:#221b33;--t-muted:#5a4f74;--t-line:#ddd3f0;--t-soft:#e9e2f7;--si-bg:#f4f1fb;--si-bg2:#e9e2f7;--si-hd1:#5b3f9e;--si-hd2:#785dbc;--si-card:#ffffff;--si-line:#ddd3f0;--si-ink:#221b33;--si-muted:#5a4f74;--si-soft:#e9e2f7}\nhtml[data-jqt=\"charcoal\"]{--t-accent:#6b7a86;--t-accent2:#8b9aa6;--t-bg1:#1b1d20;--t-bg2:#23262a;--t-card:#23262a;--t-ink:#e9ecef;--t-muted:#a3adb6;--t-line:#343a40;--t-soft:#23262a;--si-bg:#1b1d20;--si-bg2:#23262a;--si-hd1:#62707b;--si-hd2:#646f78;--si-card:#23262a;--si-line:#343a40;--si-ink:#e9ecef;--si-muted:#a3adb6;--si-soft:#23262a}\nhtml[data-jqt=\"night\"]{--t-accent:#D8C39A;--t-accent2:#C4AE86;--t-bg1:#0f1620;--t-bg2:#16202c;--t-card:#16202c;--t-ink:#e8eef4;--t-muted:#9fb0bf;--t-line:#26333f;--t-soft:#16202c;--si-bg:#0f1620;--si-bg2:#16202c;--si-hd1:#D8C39A;--si-hd2:#C4AE86;--si-card:#16202c;--si-line:#26333f;--si-ink:#e8eef4;--si-muted:#9fb0bf;--si-soft:#16202c}\nhtml[data-jqt]{background:var(--si-bg)!important}\nhtml[data-jqt] body{background-color:var(--si-bg)!important;color:var(--si-ink)!important}\nhtml[data-jqt] body *{border-color:var(--si-line)}\nhtml[data-jqt] header,html[data-jqt] header.site,html[data-jqt] .site-header,html[data-jqt] .topbar,html[data-jqt] .navbar,html[data-jqt] #accessibility-slot{\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] header a,html[data-jqt] header button,html[data-jqt] .site-header a{color:#fdf9ee!important}\nhtml[data-jqt] .hero,html[data-jqt] .hero-wrap{background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] .card,html[data-jqt] .box,html[data-jqt] .panel,html[data-jqt] article{\n  background:var(--si-card)!important;border-color:var(--si-line)!important;color:var(--si-ink)!important}\nhtml[data-jqt] .btn,html[data-jqt] .button,html[data-jqt] .b,html[data-jqt] button.primary,html[data-jqt] .cta{\n  background:linear-gradient(180deg,var(--si-hd2),var(--si-hd1))!important;color:#fdf9ee!important;\n  border-color:transparent!important}\nhtml[data-jqt] .btn.ghost,html[data-jqt] .chip{background:transparent!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] a:not(header a):not(.btn):not(.button):not(.cta):not(.dl){color:var(--t-accent)!important}\nhtml[data-jqt] h1,html[data-jqt] h2,html[data-jqt] h3{color:var(--si-hd1)!important}\nhtml[data-jqt] header h1,html[data-jqt] header h2,html[data-jqt] .hero h1,html[data-jqt] .hero h2{color:#fdf9ee!important}\nhtml[data-jqt] footer{background:var(--si-card)!important;color:var(--si-muted)!important;border-color:var(--si-line)!important}\n/* هيدرات مركّبة: الخلفية بتتحدد على الأبناء */\nhtml[data-jqt] header > *,html[data-jqt] header .barwrap,html[data-jqt] header .wrap,html[data-jqt] .top > *{\n  background-image:none!important}\nhtml[data-jqt] header,html[data-jqt] header.top,html[data-jqt] .barwrap{\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] header a,html[data-jqt] header button,html[data-jqt] header span{color:#fdf9ee!important}\n\n/* ===== تباين مضمون (18 ديسمبر): كل حاجة جوه الهيدر على التدرّج الداكن ===== */\nhtml[data-jqt] header *,html[data-jqt] .site-header *,html[data-jqt] header.top *{\n  background-color:transparent!important;background-image:none!important;color:#fdf9ee!important}\nhtml[data-jqt] header a,html[data-jqt] header button,html[data-jqt] header span,\nhtml[data-jqt] header p,html[data-jqt] header h1,html[data-jqt] header h2{color:#fdf9ee!important}\n/* أزرار الدعوة: نص كريمي على خلفية الثيم الداكنة */\nhtml[data-jqt] a.cta,html[data-jqt] a.cta.alt,html[data-jqt] a.dl,html[data-jqt] .cta{\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;\n  color:#fdf9ee!important;border-color:transparent!important}\nhtml[data-jqt] a.cta *,html[data-jqt] a.cta.alt *,html[data-jqt] a.dl *{color:#fdf9ee!important}\n/* نصوص الهيرو على الخلفية الداكنة، مع حماية الصناديق الفاتحة جواه */\nhtml[data-jqt] .hero p,html[data-jqt] .hero li,html[data-jqt] .hero small{color:#fdf9ee!important}\nhtml[data-jqt] .warn p,html[data-jqt] .note p,html[data-jqt] .callout p,html[data-jqt] .warn,html[data-jqt] .note{color:var(--si-ink)!important}\nhtml[data-jqt] a.appdl{background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] h4,html[data-jqt] .card h4{color:var(--si-hd1)!important}\nhtml[data-jqt] section,html[data-jqt] .sec,html[data-jqt] .section,html[data-jqt] main,html[data-jqt] .wrap,html[data-jqt] .container{background-color:var(--si-bg)!important}\nhtml[data-jqt] .card,html[data-jqt] .note,html[data-jqt] .warn,html[data-jqt] .callout,html[data-jqt] .panel,html[data-jqt] .box{background-color:var(--si-card)!important}\n/* ===== بلوك APK + توست البحث: ألوان هيكس ثابتة جوه CSS و inline ===== */\nhtml[data-jqt] .rb-apk,html[data-jqt] a.rb-apk,html[data-jqt] a.appdl,html[data-jqt] #stdSearchMsg,\nhtml[data-jqt] [style*=\"1e3a8a\"],html[data-jqt] [style*=\"#1b3479\"]{\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important;\n  border-color:transparent!important;box-shadow:none!important}\nhtml[data-jqt] .rb-apk:hover,html[data-jqt] a.rb-apk:hover,html[data-jqt] [style*=\"1e3a8a\"]:hover{\n  background:linear-gradient(165deg,var(--si-hd2),var(--si-hd1))!important}\nhtml[data-jqt] .rb-apk *,html[data-jqt] a.rb-apk *,html[data-jqt] #stdSearchMsg *,html[data-jqt] [style*=\"1e3a8a\"] *{\n  color:#fdf9ee!important;background-color:transparent!important}\n/* ===== ٢٠ ديسمبر: نص البحث في الهيدر + ودجت الوصولية ===== */\nhtml[data-jqt] header input,html[data-jqt] header textarea,html[data-jqt] #stdQ,\nhtml[data-jqt] .site-header input{\n  color:#fdf9ee!important;background-color:rgba(255,255,255,.14)!important;\n  border-color:rgba(255,255,255,.45)!important;caret-color:#fdf9ee!important}\nhtml[data-jqt] header input::placeholder,html[data-jqt] header textarea::placeholder,html[data-jqt] #stdQ::placeholder{\n  color:rgba(253,249,238,.95)!important;opacity:1!important}\nhtml[data-jqt] header svg,html[data-jqt] header svg *{stroke:#fdf9ee!important;fill:none!important}\nhtml[data-jqt] sami-a11y,html[data-jqt] sami-a11y *{\n  --sami-a11y-bg:var(--si-card);--sami-a11y-fg:var(--si-ink);--sami-a11y-line:var(--si-line)}\nhtml[data-jqt] sami-a11y{background:var(--si-card)!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\n/* ===== ٢٠ ديسمبر: طبقة Tailwind — أسطح فاتحة ونصوص ثابتة بتتحوّل للباليتة ===== */\nhtml[data-jqt] [class*=\"bg-white\"],html[data-jqt] [class*=\"bg-gray-50\"],html[data-jqt] [class*=\"bg-gray-100\"],\nhtml[data-jqt] [class*=\"bg-slate-50\"],html[data-jqt] [class*=\"bg-slate-100\"],html[data-jqt] [class*=\"bg-zinc-50\"],\nhtml[data-jqt] [class*=\"bg-neutral-50\"],html[data-jqt] [class*=\"bg-stone-50\"],html[data-jqt] [class*=\"bg-amber-50\"],\nhtml[data-jqt] [class*=\"bg-emerald-50\"],html[data-jqt] [class*=\"bg-teal-50\"],html[data-jqt] [class*=\"bg-sky-50\"],\nhtml[data-jqt] [class*=\"bg-blue-50\"],html[data-jqt] [class*=\"bg-indigo-50\"],html[data-jqt] [class*=\"bg-rose-50\"]{\n  background-color:var(--si-card)!important;color:var(--si-ink)!important}\nhtml[data-jqt] [class*=\"bg-white\"] *,html[data-jqt] [class*=\"-50\"] *{border-color:var(--si-line)}\nhtml[data-jqt] .text-gray-900,html[data-jqt] .text-gray-800,html[data-jqt] .text-gray-700,\nhtml[data-jqt] .text-slate-900,html[data-jqt] .text-slate-800,html[data-jqt] .text-zinc-900,\nhtml[data-jqt] .text-black{color:var(--si-ink)!important}\nhtml[data-jqt] .text-gray-600,html[data-jqt] .text-gray-500,html[data-jqt] .text-slate-600,\nhtml[data-jqt] .text-slate-500,html[data-jqt] .text-zinc-600{color:var(--si-muted)!important}\nhtml[data-jqt] .border-gray-200,html[data-jqt] .border-gray-100,html[data-jqt] .border-slate-200,\nhtml[data-jqt] .border-slate-100{border-color:var(--si-line)!important}\nhtml[data-jqt] input,html[data-jqt] textarea,html[data-jqt] select{color:var(--si-ink)!important}\nhtml[data-jqt] main input:not([type=\"checkbox\"]):not([type=\"radio\"]),html[data-jqt] main textarea,\nhtml[data-jqt] main select{background-color:var(--si-card)!important;border-color:var(--si-line)!important}\nhtml[data-jqt] main input::placeholder,html[data-jqt] main textarea::placeholder{color:var(--si-muted)!important;opacity:1!important}\n/* أسطح فاتحة مكتوبة inline أو بأسماء كلاسات الموقع */\nhtml[data-jqt] .mk-in,html[data-jqt] .mk-chk,html[data-jqt] .mk-card,\nhtml[data-jqt] [style*=\"background:#fff\"],html[data-jqt] [style*=\"background: #fff\"],\nhtml[data-jqt] [style*=\"background-color:#fff\"],html[data-jqt] [style*=\"background-color: #fff\"],\nhtml[data-jqt] [style*=\"background:#fffdf8\"],html[data-jqt] [style*=\"background: #fffdf8\"]{\n  background-color:var(--si-card)!important;color:var(--si-ink)!important;border-color:var(--si-line)!important}\n/* ===== ربط متغيّرات الموقع نفسها بالباليتة (نمط متكرر في مواقع سامي) ===== */\nhtml[data-jqt]{\n  --paper:var(--si-card);--card:var(--si-card);--surface:var(--si-card);\n  --cream:var(--si-bg);--bg:var(--si-bg);--background:var(--si-bg);\n  --gold-soft:var(--si-bg2);--green-soft:var(--si-bg2);--soft:var(--si-bg2);\n  --ink:var(--si-ink);--text:var(--si-ink);--foreground:var(--si-ink);\n  --line:var(--si-line);--border:var(--si-line);\n  --muted:var(--si-muted);--muted-foreground:var(--si-muted);\n  --navy:var(--si-hd1);--brand:var(--si-hd1);--primary:var(--si-hd1);\n  --gold:var(--t-accent2);--green:var(--t-accent2);--accent:var(--t-accent2);\n  --panel:var(--si-card);--panel2:var(--si-bg2);--bg2:var(--si-bg2);--card2:var(--si-card);\n  --gold2:var(--t-accent2);--green2:var(--t-accent2);--btn-ink:#fdf9ee;\n  --t-acc1:var(--t-accent);--t-p1:var(--si-card)}\n/* شريط التكت/الإعلان العلوي: تدرّج الهيدر ونص كريمي في كل الباليتات */\nhtml[data-jqt] [class*=\"bg-[var(--gold)]\"]{\n  background:linear-gradient(165deg,var(--si-hd1),var(--si-hd2))!important;color:#fdf9ee!important}\nhtml[data-jqt] [class*=\"bg-[var(--gold)]\"] *{color:#fdf9ee!important}\n/* الباليتات الداكنة: أي نص هيكس غامق ثابت يتحوّل لحبر الباليتة */\nhtml[data-jqt=\"night\"] [class*=\"text-[#1d2a24]\"],html[data-jqt=\"navy\"] [class*=\"text-[#1d2a24]\"],\nhtml[data-jqt=\"charcoal\"] [class*=\"text-[#1d2a24]\"]{color:var(--si-ink)!important}\n/* خلفية الصفحة: نلغي توهّج body الفاتح ونخليها باليتة */\nhtml[data-jqt] body{background-image:none!important;background-color:var(--si-bg)!important}\n/* أسماء متغيّرات إضافية شائعة عند سامي */\nhtml[data-jqt]{--bg2:var(--si-bg2);--card2:var(--si-card);--mut:var(--si-muted);\n  --brand-2:var(--si-hd1);--brand-3:var(--si-hd2);--hd1:var(--si-hd1);--hd2:var(--si-hd2)}\n/* نص فوق صور الهيرو: ظلّ قوي عشان يفضل مقروء في الفاتحة والليلية */\nhtml[data-jqt] .hero h1,html[data-jqt] .hero h2,html[data-jqt] .hero p,html[data-jqt] .hero small,\nhtml[data-jqt] .hero .sub,html[data-jqt] .hero-media + * h1,html[data-jqt] .hero * {\n  text-shadow:0 2px 14px rgba(0,0,0,.92),0 0 4px rgba(0,0,0,.8)!important}\nhtml[data-jqt] .hero-media::after{background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,.55))!important}\n/* صورة الهيرو: تعتيم خفيف عشان النص الكريمي يبان فوقها */\nhtml[data-jqt] .hero-media img,html[data-jqt] .hero > img{filter:brightness(.48) saturate(.92)!important}\nhtml[data-jqt] .hero h1,html[data-jqt] .hero h2,html[data-jqt] .hero p,html[data-jqt] .hero small,\nhtml[data-jqt] .hero *{text-shadow:0 1px 6px rgba(0,0,0,.75)!important}\n/* 20 Dec: gold/night headers are light now - dark ink for contrast */\nhtml[data-jqt=\"gold\"] header,html[data-jqt=\"gold\"] .site-header,html[data-jqt=\"gold\"] .topbar,html[data-jqt=\"gold\"] .navbar,html[data-jqt=\"gold\"] #accessibility-slot,html[data-jqt=\"night\"] header,html[data-jqt=\"night\"] .site-header,html[data-jqt=\"night\"] .topbar,html[data-jqt=\"night\"] .navbar,html[data-jqt=\"night\"] #accessibility-slot{color:#1b1408!important}\nhtml[data-jqt=\"gold\"] header *,html[data-jqt=\"gold\"] .site-header *,html[data-jqt=\"gold\"] .topbar *,html[data-jqt=\"gold\"] .navbar *,html[data-jqt=\"night\"] header *,html[data-jqt=\"night\"] .site-header *,html[data-jqt=\"night\"] .topbar *,html[data-jqt=\"night\"] .navbar *{color:#1b1408!important}\nhtml[data-jqt=\"gold\"] header a,html[data-jqt=\"gold\"] header button,html[data-jqt=\"gold\"] .site-header a,html[data-jqt=\"night\"] header a,html[data-jqt=\"night\"] header button,html[data-jqt=\"night\"] .site-header a{color:#1b1408!important}\n";
  var CSS = ''
    + '.sc-colorbtn{position:fixed!important;inset-inline-start:auto!important;inset-inline-end:14px!important;bottom:calc(14px + env(safe-area-inset-bottom))!important;z-index:2147483000!important;width:46px!important;height:46px!important;min-width:46px!important;border-radius:50%!important;border:2px solid rgba(255,255,255,.92)!important;background:#fff!important;box-shadow:0 4px 14px rgba(0,0,0,.28)!important;padding:0!important;overflow:hidden!important;display:block!important;cursor:pointer}'
    + '@media(max-width:600px){.sc-colorbtn{width:44px!important;height:44px!important;min-width:44px!important;bottom:calc(12px + env(safe-area-inset-bottom))!important;inset-inline-end:10px!important}}'
    + '.sc-colorbtn img{width:100%!important;height:100%!important;border-radius:50%!important;object-fit:cover!important;display:block!important}'
    + '.sc-colorbtn.sc-float{display:none!important}'
    + '.sc-colorbtn.sc-noface{background:#0b5a46!important}'
    + '.sc-panel{position:fixed!important;z-index:2147483001!important;inset-inline-end:14px!important;bottom:86px!important;width:min(340px,calc(100vw - 24px))!important;max-height:76vh!important;overflow:auto!important;background:#fff!important;color:#14202b!important;border:1px solid #dcd6c8!important;border-radius:18px!important;box-shadow:0 14px 40px rgba(0,0,0,.32)!important;padding:14px!important;font-family:inherit!important;direction:rtl!important;text-align:right!important}'
    + '.sc-panel[hidden]{display:none!important}'
    + '.sc-pass{opacity:.42!important;pointer-events:none!important}.sc-colorbtn.sc-inbar{position:static!important;inset:auto!important;width:34px!important;height:34px!important;min-width:34px!important;border:1px solid rgba(0,0,0,.12)!important;box-shadow:none!important;background:#fff!important;margin:0 4px!important;vertical-align:middle!important}.sc-colorbtn.sc-inbar img{width:100%!important;height:100%!important;object-fit:cover!important;border-radius:50%!important}.sc-close{position:absolute!important;inset-inline-start:8px!important;top:8px!important;width:32px!important;height:32px!important;border:1px solid #e2dccb!important;background:#faf7f0!important;color:#14202b!important;border-radius:50%!important;font-size:19px!important;line-height:1!important;cursor:pointer!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:0!important}.sc-head{display:flex!important;align-items:center!important;gap:12px!important;margin:0 0 12px!important;padding:0 0 12px!important;border-bottom:1px solid #ece5d6!important}'
    + '.sc-head img{width:72px!important;height:72px!important;border-radius:16px!important;object-fit:cover!important;flex:0 0 auto!important;border:1px solid #e2dccb!important}'
    + '.sc-head b{display:block!important;font-size:20px!important;font-weight:800!important;line-height:1.35!important;color:#14202b!important}'
    + '.sc-head small{display:block!important;font-size:13px!important;color:#5d6470!important;margin-top:2px!important}'
    + '.sc-dn{display:grid!important;grid-template-columns:1fr 1fr!important;gap:8px!important;margin:0 0 12px!important}'
    + '.sc-dn button{font:800 16px/1.2 inherit!important;padding:11px 8px!important;border-radius:12px!important;border:2px solid #d9d2c2!important;background:#faf7f0!important;color:#14202b!important;cursor:pointer!important}'
    + '.sc-dn button[aria-pressed="true"]{border-color:#0b5a46!important;background:#eaf3ef!important}'
    + '.sc-grid{display:grid!important;grid-template-columns:repeat(4,1fr)!important;gap:8px!important;margin:0 0 12px!important}'
    + '.sc-grid button{display:flex!important;flex-direction:column!important;align-items:center!important;gap:4px!important;border:2px solid #ece5d6!important;background:#fff!important;border-radius:11px!important;padding:7px 3px!important;cursor:pointer!important;font:700 12px/1.2 inherit!important;color:#14202b!important}'
    + '.sc-grid button[aria-pressed="true"]{border-color:#0b5a46!important;box-shadow:0 0 0 2px #cfe6dc inset!important}'
    + '.sc-grid .sw{width:24px!important;height:24px!important;border-radius:50%!important;border:1px solid rgba(0,0,0,.18)!important}'
    + '.sc-reset{display:block!important;width:100%!important;font:700 15px/1.2 inherit!important;padding:10px!important;border-radius:12px!important;border:1px solid #d9d2c2!important;background:#faf7f0!important;color:#5d6470!important;cursor:pointer!important}'
    + '.sc-hide{display:none!important}'
    + 'body>.si-bar,body>.saminav,body>.sami-nav,body>.samiui-nav,.si-bar,.saminav,.samiui-nav{display:none!important}'
    + 'sami-a11y{display:none!important}'
    + '.sc-fs{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:8px!important;margin:0 0 12px!important}'
    + '.sc-fs button{font:800 15px/1.2 inherit!important;padding:10px 4px!important;border-radius:11px!important;border:2px solid #d9d2c2!important;background:#faf7f0!important;color:#14202b!important;cursor:pointer!important}'
    + '.sc-fs button[aria-pressed="true"]{border-color:#0b5a46!important;background:#eaf3ef!important}';

  function apply(id) {
    var root = document.documentElement, bd = document.body;
    /* Palette identity is independent from light/dark appearance.
       data-theme is reserved for the appearance controller (light|dark). */
    if (id) {
      root.setAttribute('data-jqt', id);
      if (bd) bd.setAttribute('data-jqt', id);
    } else {
      root.removeAttribute('data-jqt');
      if (bd) bd.removeAttribute('data-jqt');
    }
    try { if (id) localStorage.setItem(KEY, id); else localStorage.removeItem(KEY); } catch (e) {}
  }
  var FS = [1, 1.15, 1.3], fsi = 0;
  try { var f0 = parseInt(localStorage.getItem('sami.font'), 10); if (f0 >= 0 && f0 < 3) fsi = f0; } catch (e) {}
  function applyFont() {
    var z = FS[fsi];
    if (z === 1) document.body.style.zoom = ''; else document.body.style.zoom = String(z);
    try { localStorage.setItem('sami.font', String(fsi)); } catch (e) {}
  }
  applyFont();
  var saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  var st = document.createElement('style'); st.textContent = PALETTE + CSS;
  (document.head || document.documentElement).appendChild(st);

  /* طبقة الوضع: النهاري/الليلي بيملك الأسطح (الخلفية، الهيدر، الهيرو، الكروت) ولون النص،
     واللوحة تلوّن العناصر المميزة (الأزرار، الروابط، الشرائط، الحدود). بنكتب متغيّرات
     اللوحة بخصوصية أعلى (‎[data-jqt][data-theme]‎) فبتكسب مهما كان ترتيب الحقن.
     النتيجة: ١٦ لون × وضعين، ومفيش لون بيدوس على الوضع أو يخلي نص غير مقروء. */
  var MODE = 'html[data-jqt][data-theme="light"]{--si-bg:#faf7ef;--si-card:#ffffff;--si-line:#d9d2c1;--si-ink:#13232a;--si-muted:#4e6572;--si-surface:#ffffff;--si-surface2:#f2eee3}'
    + 'html[data-jqt][data-theme="dark"]{--si-bg:#0a171d;--si-card:#122b34;--si-line:#1d3a45;--si-ink:#eef6f8;--si-muted:#a8bfc9;--si-surface:#122b34;--si-surface2:#16323d}'
    + 'html[data-jqt][data-theme] header.site{background:var(--si-surface)!important;border-bottom-color:var(--si-line)!important}'
    + 'html[data-jqt][data-theme] header.site a,html[data-jqt][data-theme] header.site button,html[data-jqt][data-theme] header.site span,html[data-jqt][data-theme] header.site .brand,html[data-jqt][data-theme] header.site .brand *{color:var(--si-ink)!important}'
    + 'html[data-jqt][data-theme] .hero,html[data-jqt][data-theme] .hero-wrap{background:var(--si-surface)!important;color:var(--si-ink)!important}'
    + 'html[data-jqt][data-theme] .hero :not(.btn):not(.btn *),html[data-jqt][data-theme] .hero-wrap :not(.btn):not(.btn *){color:var(--si-ink)!important}'
    + '/* ٢٤ ديسمبر: حبر الكروت يتبع سطحها في الثيمات — كان أبيض على أبيض */ html[data-jqt][data-theme] .dh-card:not(#sami-x),html[data-jqt][data-theme] .dh-card:not(#sami-x) *,html[data-jqt][data-theme] .livecard:not(#sami-x),html[data-jqt][data-theme] .livecard:not(#sami-x) *,html[data-jqt][data-theme] .navpad:not(#sami-x),html[data-jqt][data-theme] .navpad:not(#sami-x) *{color:var(--si-ink)!important}'
    + 'html[data-jqt][data-theme] .lc-flag:not(#sami-x),html[data-jqt][data-theme] .lc-flag:not(#sami-x) *{color:#fff!important}'
    + 'html[data-jqt][data-theme] .dh-card:not(#sami-x) .btn-primary,html[data-jqt][data-theme] .dh-card:not(#sami-x) .btn-primary *,html[data-jqt][data-theme] .livecard:not(#sami-x) .btn-primary,html[data-jqt][data-theme] .livecard:not(#sami-x) .btn-primary *{color:#fff!important}'
    + 'html[data-jqt][data-theme] header.site svg,html[data-jqt][data-theme] header.site svg *{stroke:var(--si-ink)!important}'
    + 'html[data-jqt][data-theme] .btn-ghost:not(#sami-x),html[data-jqt][data-theme] .btn-ghost:not(#sami-x) *{color:var(--si-ink)!important;border-color:var(--si-line)!important}'
    + 'html[data-jqt][data-theme] h1:not(header h1),html[data-jqt][data-theme] h2:not(header h2),html[data-jqt][data-theme] h3:not(header h3){color:var(--si-ink)!important}'
    + 'html[data-jqt][data-theme] .btn-primary,html[data-jqt][data-theme] .btn-primary *{color:#fff!important}'
    + 'html[data-jqt][data-theme] .btn-primary{background:linear-gradient(180deg,var(--si-hd2,#20637e),var(--si-hd1,#17495f))!important;border-color:transparent!important}'
  
  /* DIGITAL VISUAL SYSTEM v1 — global surfaces, typography, controls and responsive rhythm. */
  var DIGITAL = [
    'html[data-jqt="night"]{--t-accent:#70d7ff;--t-accent2:#28a9d5;--t-bg1:#071522;--t-bg2:#0b2032;--t-card:#10283a;--t-ink:#eaf7ff;--t-muted:#a7c1d2;--t-line:#24485d;--t-soft:#15364a}',
    'html[data-jqt="charcoal"]{--t-accent:#9cc9e8;--t-accent2:#5e9ec7;--t-bg1:#101820;--t-bg2:#1a2732;--t-card:#202f3a;--t-ink:#f0f5f8;--t-muted:#b2c0ca;--t-line:#3a4d5a;--t-soft:#293d4b}',
    'html[data-jqt="violet"]{--t-accent:#c7a7ff;--t-accent2:#9270dc;--t-bg1:#171226;--t-bg2:#211a35;--t-card:#2b2342;--t-ink:#f6f0ff;--t-muted:#c2b5d7;--t-line:#51436b;--t-soft:#352a50}',
    'html[data-jqt="emerald"]{--t-accent:#69dfb3;--t-accent2:#22a77b;--t-bg1:#071b18;--t-bg2:#0d2a25;--t-card:#153b32;--t-ink:#eafff6;--t-muted:#a8d2c3;--t-line:#285b4d;--t-soft:#1b493d}',
    'html[data-jqt="sky"]{--t-accent:#176b91;--t-accent2:#258db7;--t-bg1:#eaf5fb;--t-bg2:#dceef7;--t-card:#ffffff;--t-ink:#132c3b;--t-muted:#526b7b;--t-line:#c8dce7;--t-soft:#e4f1f7}',
    'html[data-jqt="gold"]{--t-accent:#9a6b20;--t-accent2:#c2933e;--t-bg1:#f8f3e8;--t-bg2:#eee3cd;--t-card:#fffdf8;--t-ink:#302718;--t-muted:#71624b;--t-line:#e0d1b5;--t-soft:#f1e7d4}',
    'html[data-jqt="turquoise"]{--t-accent:#087d78;--t-accent2:#19aaa0;--t-bg1:#e8f7f5;--t-bg2:#d8efec;--t-card:#ffffff;--t-ink:#123331;--t-muted:#4c6d69;--t-line:#c5e2de;--t-soft:#e1f2ef}',
    'html[data-jqt="rose"]{--t-accent:#a83e65;--t-accent2:#d05d83;--t-bg1:#fff1f5;--t-bg2:#f7e2e9;--t-card:#fffafd;--t-ink:#351b28;--t-muted:#775566;--t-line:#e8cbd7;--t-soft:#f8e8ee}',
    'html[data-jqt="navy"]{--t-accent:#69b7e5;--t-accent2:#2b82b8;--t-bg1:#081b30;--t-bg2:#102b47;--t-card:#163653;--t-ink:#edf7ff;--t-muted:#b0c8dc;--t-line:#315674;--t-soft:#1c4261}',
    'html[data-jqt="sand"]{--t-accent:#98672a;--t-accent2:#bd8b4b;--t-bg1:#fbf4e8;--t-bg2:#f1e5d1;--t-card:#fffdf8;--t-ink:#302719;--t-muted:#71624e;--t-line:#e2d3bd;--t-soft:#f4ead9}',
    'html[data-jqt="amber"]{--t-accent:#a6531d;--t-accent2:#d17a34;--t-bg1:#fff3e8;--t-bg2:#f8e4d2;--t-card:#fffdfa;--t-ink:#352316;--t-muted:#795b46;--t-line:#ebd1bd;--t-soft:#faeadc}',
    'html[data-jqt]{--bg:var(--t-bg1);--bg2:var(--t-bg2);--panel:var(--t-card);--panel2:var(--t-soft);--ink:var(--t-ink);--muted:var(--t-muted);--line:var(--t-line);--green:var(--t-accent2);--green2:var(--t-accent);--gold:var(--t-accent);--gold2:var(--t-accent2);--paper:var(--t-card);--surface:var(--t-card);--primary:var(--t-accent2);--accent:var(--t-accent);--shadow:0 14px 36px rgba(0,0,0,.14)}',
    
    'html[data-jqt] body{background:radial-gradient(ellipse at 8% 0%,color-mix(in srgb,var(--t-accent) 10%,transparent),transparent 34%),linear-gradient(155deg,var(--t-bg1),var(--t-bg2) 55%,var(--t-bg1))!important;color:var(--t-ink)!important}',
    'html[data-jqt] header.site{background:color-mix(in srgb,var(--t-bg1) 88%,transparent)!important;border-bottom:1px solid var(--t-line)!important;backdrop-filter:blur(18px) saturate(150%)!important;box-shadow:0 8px 28px rgba(0,0,0,.07)}',
    'html[data-jqt] header.site .bar{min-height:72px;gap:10px}',
    'html[data-jqt] .brand{font-weight:850;letter-spacing:-.025em}',
    'html[data-jqt] nav.main a,html[data-jqt] nav.main button{border-radius:12px;transition:background .2s,border-color .2s,transform .2s}',
    'html[data-jqt] nav.main a:hover,html[data-jqt] nav.main button:hover{background:color-mix(in srgb,var(--t-accent) 12%,var(--t-card));border-color:var(--t-line);transform:translateY(-1px)}',
    'html[data-jqt] .hero,html[data-jqt] .hero-wrap{background:radial-gradient(ellipse at 90% 8%,color-mix(in srgb,var(--t-accent) 13%,transparent),transparent 42%)!important;border-radius:0 0 30px 30px}',
    'html[data-jqt] h1,html[data-jqt] h2,html[data-jqt] h3{letter-spacing:-.025em}',
    'html[data-jqt] .lead,html[data-jqt] .muted{color:var(--t-muted)}',
    'html[data-jqt] .card,html[data-jqt] .panel,html[data-jqt] .plan,html[data-jqt] .term,html[data-jqt] .dh-card{background:linear-gradient(145deg,color-mix(in srgb,var(--t-card) 96%,white 4%),var(--t-card))!important;border:1px solid var(--t-line)!important;border-radius:20px!important;box-shadow:0 10px 30px rgba(0,0,0,.07);transition:transform .22s,border-color .22s,box-shadow .22s}',
    'html[data-jqt] .card:hover,html[data-jqt] .plan:hover,html[data-jqt] .dh-card:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--t-accent) 48%,var(--t-line))!important;box-shadow:0 18px 38px rgba(0,0,0,.12)}',
    'html[data-jqt] .btn,html[data-jqt] button:not(.sc-btn):not(.sc-sw):not(.sc-fsbtn):not(.navg-b){border-radius:14px;transition:transform .18s,box-shadow .18s,border-color .18s}',
    'html[data-jqt] .btn-primary,html[data-jqt] .btn-gold{background:linear-gradient(125deg,var(--t-accent2),var(--t-accent))!important;color:#fff!important;border:1px solid color-mix(in srgb,var(--t-accent) 70%,white 30%)!important;box-shadow:0 10px 24px color-mix(in srgb,var(--t-accent) 24%,transparent)!important}',
    'html[data-jqt] .btn-primary:hover,html[data-jqt] .btn-gold:hover{transform:translateY(-2px);filter:saturate(1.12) brightness(1.04)}',
    'html[data-jqt] .btn-ghost,html[data-jqt] .tab,html[data-jqt] .chip{background:color-mix(in srgb,var(--t-card) 82%,transparent)!important;border:1px solid var(--t-line)!important;color:var(--t-ink)!important}',
    'html[data-jqt] input,html[data-jqt] select,html[data-jqt] textarea{background:var(--t-card);color:var(--t-ink);border:1px solid var(--t-line);border-radius:13px}',
    'html[data-jqt] input:focus,html[data-jqt] select:focus,html[data-jqt] textarea:focus{outline:3px solid color-mix(in srgb,var(--t-accent) 22%,transparent);border-color:var(--t-accent)}',
    'html[data-jqt] table.table,html[data-jqt] table.info{border-color:var(--t-line)}',
    'html[data-jqt] table.table th,html[data-jqt] table.table td,html[data-jqt] table.info th,html[data-jqt] table.info td{border-color:var(--t-line)}',
    'html[data-jqt] footer.site{border-color:var(--t-line);background:color-mix(in srgb,var(--t-bg2) 75%,transparent)}',
    'html[data-jqt] .board{border-radius:16px;box-shadow:0 18px 42px rgba(0,0,0,.2)}',
    'html[data-jqt]{--chess-square-light:#eee4cf;--chess-square-dark:#8a987e;--chess-square-frame:#233b45;--chess-square-label-light:#59634f;--chess-square-label-dark:#f4f5e9;--chess-square-select:rgba(239,190,76,.58);--chess-square-last:rgba(24,132,105,.34);--chess-square-hint:rgba(239,190,76,.92)}',
    'html[data-jqt="bronze"]{--chess-square-light:#f0e2cb;--chess-square-dark:#9b7650;--chess-square-frame:#493322;--chess-square-label-dark:#000000}',
    'html[data-jqt="gold"]{--chess-square-light:#f5e9ce;--chess-square-dark:#a58a52;--chess-square-frame:#59431e;--chess-square-label-dark:#18242b}',
    'html[data-jqt="emerald"]{--chess-square-light:#e7efe3;--chess-square-dark:#67917b;--chess-square-frame:#173f34;--chess-square-label-dark:#18242b}',
    'html[data-jqt="sky"]{--chess-square-light:#e5f1f7;--chess-square-dark:#719bad;--chess-square-frame:#17475c;--chess-square-label-dark:#18242b}',
    'html[data-jqt="sand"]{--chess-square-light:#f3e8d1;--chess-square-dark:#aa8b59;--chess-square-frame:#514128;--chess-square-label-dark:#18242b}',
    'html[data-jqt="olive"]{--chess-square-light:#edf0df;--chess-square-dark:#929968;--chess-square-frame:#424a27;--chess-square-label-dark:#18242b}',
    'html[data-jqt="rose"]{--chess-square-light:#f7e7e9;--chess-square-dark:#b77f8e;--chess-square-frame:#542b38;--chess-square-label-dark:#18242b}',
    'html[data-jqt="amber"]{--chess-square-light:#f7ead5;--chess-square-dark:#b9894f;--chess-square-frame:#57391c;--chess-square-label-dark:#18242b}',
    'html[data-jqt="turquoise"]{--chess-square-light:#e3f1ed;--chess-square-dark:#639b94;--chess-square-frame:#174c49;--chess-square-label-dark:#18242b}',
    'html[data-jqt="navy"]{--chess-square-light:#e0e9f4;--chess-square-dark:#617da0;--chess-square-frame:#1b2c49;--chess-square-label-dark:#000000}',
    'html[data-jqt="violet"]{--chess-square-light:#eee8f6;--chess-square-dark:#8b7aa9;--chess-square-frame:#382b58;--chess-square-label-dark:#101820}',
    'html[data-jqt="charcoal"]{--chess-square-light:#e2e5e7;--chess-square-dark:#78838b;--chess-square-frame:#30383e;--chess-square-label-dark:#101820}',
    'html[data-jqt="night"]{--chess-square-light:#dce4eb;--chess-square-dark:#53677b;--chess-square-frame:#172535;--chess-square-label-dark:#f4f5e9}',
    'html[data-jqt] .board{border-color:var(--chess-square-frame)!important;box-shadow:0 14px 34px rgba(0,0,0,.28),0 0 0 3px rgba(35,59,69,.22)!important}',
    'html[data-jqt] .sq.light{background:var(--chess-square-light)!important}',
    'html[data-jqt] .sq.dark{background:var(--chess-square-dark)!important}',
    'html[data-jqt] .sq.sel::after{background:var(--chess-square-select)!important}',
    'html[data-jqt] .sq.last::after{background:var(--chess-square-last)!important}',
    'html[data-jqt] .sq.hint::after{box-shadow:inset 0 0 0 4px var(--chess-square-hint)!important}',
    'html[data-jqt] .sq.light .coords{color:var(--chess-square-label-light)!important}',
    'html[data-jqt] .sq.dark .coords{color:var(--chess-square-label-dark)!important}',
    'html[data-jqt] .badge{border-radius:999px;border-color:var(--t-line)}',
    'html[data-jqt] .dh{background:radial-gradient(ellipse at 12% 12%,color-mix(in srgb,var(--t-accent) 13%,transparent),transparent 42%),radial-gradient(ellipse at 90% 0%,color-mix(in srgb,var(--t-accent2) 10%,transparent),transparent 36%);border-color:var(--t-line)}',
    'html[data-jqt] .dh-kicker{color:var(--t-accent);font-weight:850;letter-spacing:.035em}',
    'html[data-jqt] .dh h1,html[data-jqt] .dh h2{color:var(--t-ink)!important;font-weight:900;letter-spacing:-.035em}',
    'html[data-jqt] .dh-lead{color:var(--t-muted)!important;line-height:1.9}',
    'html[data-jqt] .dh-console{background:radial-gradient(circle at 88% 12%,color-mix(in srgb,var(--t-accent) 24%,transparent),transparent 42%),linear-gradient(145deg,var(--t-card),var(--t-bg2));border:1px solid color-mix(in srgb,var(--t-accent) 42%,var(--t-line));box-shadow:0 20px 50px rgba(0,0,0,.16)}',
    'html[data-jqt] .dh-console:after{border-color:color-mix(in srgb,var(--t-accent) 30%,transparent);box-shadow:0 0 0 18px color-mix(in srgb,var(--t-accent) 7%,transparent),0 0 0 38px color-mix(in srgb,var(--t-accent) 4%,transparent)}',
    'html[data-jqt] .dh-console-top,html[data-jqt] .dh-date{color:var(--t-muted)}',
    'html[data-jqt] .dh-clock{color:var(--t-ink);text-shadow:0 0 24px color-mix(in srgb,var(--t-accent) 18%,transparent)}',
    'html[data-jqt] .dh-state{background:color-mix(in srgb,var(--t-card) 82%,transparent);border-color:var(--t-line);color:var(--t-muted)}',
    'html[data-jqt] .dh-tab{background:var(--t-card);border-color:var(--t-line);color:var(--t-muted);transition:transform .18s,border-color .18s,background .18s}',
    'html[data-jqt] .dh-tab[aria-pressed=true]{background:color-mix(in srgb,var(--t-accent) 12%,var(--t-card));border-color:var(--t-accent);color:var(--t-accent)}',
    'html[data-jqt] .dh-card{background:linear-gradient(145deg,color-mix(in srgb,var(--t-card) 94%,white 6%),var(--t-card));border-color:var(--t-line);color:var(--t-ink);border-radius:18px;box-shadow:0 9px 24px rgba(0,0,0,.07)}',
    'html[data-jqt] .dh-card:hover{background:var(--t-soft);border-color:var(--t-accent);box-shadow:0 16px 34px rgba(0,0,0,.12)}',
    'html[data-jqt] .dh-ico{background:color-mix(in srgb,var(--t-accent) 14%,var(--t-card));color:var(--t-accent);border:1px solid color-mix(in srgb,var(--t-accent) 22%,var(--t-line))}',
    'html[data-jqt] .dh-card small{color:var(--t-muted)}',
    'html[data-jqt] .dh-bottom{border-color:var(--t-line);color:var(--t-muted)}',
    'html[data-jqt] .dh-bottom a{color:var(--t-accent)}',
    'html[data-jqt] .dh-board{border-color:color-mix(in srgb,var(--t-accent) 45%,transparent)}',
    'html[data-jqt] .dh-board i:nth-child(4n+1),html[data-jqt] .dh-board i:nth-child(4n+3){background:color-mix(in srgb,var(--t-accent2) 68%,var(--t-bg2));color:#fff}',
    'html[data-jqt] .dh-board i:nth-child(4n+2),html[data-jqt] .dh-board i:nth-child(4n){background:color-mix(in srgb,var(--t-card) 82%,var(--t-accent));color:var(--t-ink)}',
    'html[data-jqt] .dh-pulse{background:var(--t-accent);box-shadow:0 0 0 5px color-mix(in srgb,var(--t-accent) 15%,transparent)}',
    '@media(max-width:760px){html[data-jqt] header.site .bar{gap:7px;min-height:64px}html[data-jqt] .hero{padding-top:24px}html[data-jqt] .card,html[data-jqt] .panel,html[data-jqt] .plan{border-radius:17px!important}}',
    '@media(prefers-reduced-motion:reduce){html[data-jqt] *,html[data-jqt] *:before,html[data-jqt] *:after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}'
  ].join('');

  /* FINAL APPEARANCE LAYER v2
     Palette controls accent identity; appearance controls surface/ink.
     Never replace the selected palette with one fixed blue/teal theme. */
  DIGITAL += [
    'html[data-jqt][data-theme="light"]{color-scheme:light;--t-bg1:color-mix(in srgb,#f7f9fc 96%,var(--t-accent) 4%);--t-bg2:color-mix(in srgb,#edf2f7 94%,var(--t-accent) 6%);--t-card:#ffffff;--t-soft:color-mix(in srgb,#f1f5f9 88%,var(--t-accent) 12%);--t-ink:#172433;--t-muted:#526273;--t-line:color-mix(in srgb,#d7e0e8 82%,var(--t-accent) 18%);--si-bg:var(--t-bg1);--si-bg2:var(--t-bg2);--si-card:var(--t-card);--si-soft:var(--t-soft);--si-ink:var(--t-ink);--si-muted:var(--t-muted);--si-line:var(--t-line);--si-hd1:color-mix(in srgb,#102638 86%,var(--t-accent) 14%);--si-hd2:color-mix(in srgb,#183b50 76%,var(--t-accent) 24%)}',
    'html[data-jqt][data-theme="dark"]{color-scheme:dark;--t-bg1:color-mix(in srgb,#07131f 94%,var(--t-accent) 6%);--t-bg2:color-mix(in srgb,#0c2030 90%,var(--t-accent) 10%);--t-card:color-mix(in srgb,#122b3b 88%,var(--t-accent) 12%);--t-soft:color-mix(in srgb,#173447 82%,var(--t-accent) 18%);--t-ink:#f1f6fa;--t-muted:#b5c5d1;--t-line:color-mix(in srgb,#355064 78%,var(--t-accent) 22%);--si-bg:var(--t-bg1);--si-bg2:var(--t-bg2);--si-card:var(--t-card);--si-soft:var(--t-soft);--si-ink:var(--t-ink);--si-muted:var(--t-muted);--si-line:var(--t-line);--si-hd1:color-mix(in srgb,#102536 82%,var(--t-accent) 18%);--si-hd2:color-mix(in srgb,#183b50 72%,var(--t-accent) 28%)}',
    'html[data-jqt][data-theme] body{background:radial-gradient(ellipse at 8% 0%,color-mix(in srgb,var(--t-accent) 12%,transparent),transparent 34%),linear-gradient(145deg,var(--t-bg1),var(--t-bg2) 58%,var(--t-bg1))!important;color:var(--t-ink)!important}',
    'html[data-jqt][data-theme] header.site{background:color-mix(in srgb,var(--t-card) 92%,transparent)!important;color:var(--t-ink)!important;border-bottom:1px solid var(--t-line)!important;backdrop-filter:blur(20px) saturate(145%);box-shadow:0 8px 28px rgba(0,0,0,.09)}',
    'html[data-jqt][data-theme] header.site *,html[data-jqt][data-theme] header.site a,html[data-jqt][data-theme] header.site button,html[data-jqt][data-theme] header.site span,html[data-jqt][data-theme] header.site svg{color:var(--t-ink)!important;stroke:var(--t-ink)}',
    'html[data-jqt][data-theme] .hero,html[data-jqt][data-theme] .hero-wrap,html[data-jqt][data-theme] .dh{background:radial-gradient(ellipse at 88% 8%,color-mix(in srgb,var(--t-accent) 14%,transparent),transparent 42%),linear-gradient(145deg,var(--t-card),var(--t-bg2))!important;color:var(--t-ink)!important;border-color:var(--t-line)!important}',
    'html[data-jqt][data-theme] .hero *,html[data-jqt][data-theme] .hero-wrap *,html[data-jqt][data-theme] .dh h1,html[data-jqt][data-theme] .dh h2,html[data-jqt][data-theme] .dh-lead{color:var(--t-ink)!important;text-shadow:none!important}',
    'html[data-jqt][data-theme] .lead,html[data-jqt][data-theme] .muted,html[data-jqt][data-theme] .dh-lead,html[data-jqt][data-theme] .dh-date,html[data-jqt][data-theme] .dh-console-top{color:var(--t-muted)!important}',
    'html[data-jqt][data-theme] .card,html[data-jqt][data-theme] .panel,html[data-jqt][data-theme] .box,html[data-jqt][data-theme] article,html[data-jqt][data-theme] .plan,html[data-jqt][data-theme] .term,html[data-jqt][data-theme] .dh-card,html[data-jqt][data-theme] .livecard{background:linear-gradient(145deg,var(--t-card),var(--t-bg2))!important;color:var(--t-ink)!important;border:1px solid var(--t-line)!important;box-shadow:0 12px 30px rgba(0,0,0,.08)}',
    'html[data-jqt][data-theme] .card *,html[data-jqt][data-theme] .panel *,html[data-jqt][data-theme] .box *,html[data-jqt][data-theme] article *,html[data-jqt][data-theme] .plan *,html[data-jqt][data-theme] .term *,html[data-jqt][data-theme] .dh-card *,html[data-jqt][data-theme] .livecard *{color:inherit}',
    'html[data-jqt][data-theme] .btn-primary,html[data-jqt][data-theme] .btn-gold,html[data-jqt][data-theme] .btn,html[data-jqt][data-theme] .button,html[data-jqt][data-theme] a.cta,html[data-jqt][data-theme] .cta{background:linear-gradient(125deg,var(--t-accent2),var(--t-accent))!important;color:#fff!important;border:1px solid color-mix(in srgb,var(--t-accent) 70%,white 30%)!important;box-shadow:0 8px 22px color-mix(in srgb,var(--t-accent) 22%,transparent)!important}',
    'html[data-jqt][data-theme] .btn-primary *,html[data-jqt][data-theme] .btn-gold *,html[data-jqt][data-theme] .btn *,html[data-jqt][data-theme] .button *,html[data-jqt][data-theme] .cta *{color:#fff!important}',
    'html[data-jqt][data-theme] .btn-ghost,html[data-jqt][data-theme] .tab,html[data-jqt][data-theme] .chip,html[data-jqt][data-theme] .dh-tab{background:var(--t-soft)!important;color:var(--t-ink)!important;border:1px solid var(--t-line)!important}',
    'html[data-jqt][data-theme] .dh-console{background:radial-gradient(ellipse at 85% 10%,color-mix(in srgb,var(--t-accent) 18%,transparent),transparent 45%),linear-gradient(145deg,var(--t-card),var(--t-bg2))!important;border:1px solid var(--t-line)!important;box-shadow:0 18px 44px rgba(0,0,0,.14)!important}',
    'html[data-jqt][data-theme] .dh-clock{color:var(--t-ink)!important;opacity:1!important;text-shadow:0 0 22px color-mix(in srgb,var(--t-accent) 22%,transparent)!important}',
    'html[data-jqt][data-theme] .dh-console-top,html[data-jqt][data-theme] .dh-date,html[data-jqt][data-theme] .dh-state{color:var(--t-muted)!important;opacity:1!important}',
    'html[data-jqt][data-theme] input,html[data-jqt][data-theme] select,html[data-jqt][data-theme] textarea{background:var(--t-card)!important;color:var(--t-ink)!important;border:1px solid var(--t-line)!important}',
    'html[data-jqt][data-theme] input::placeholder,html[data-jqt][data-theme] textarea::placeholder{color:var(--t-muted)!important;opacity:1}',
    'html[data-jqt][data-theme] footer.site{background:var(--t-bg2)!important;color:var(--t-muted)!important;border-color:var(--t-line)!important}',
    'html[data-jqt][data-theme] h1,html[data-jqt][data-theme] h2,html[data-jqt][data-theme] h3,html[data-jqt][data-theme] h4{color:var(--t-ink)!important}',
    'html[data-jqt][data-theme] a:not(.btn):not(.button):not(.cta){color:var(--t-accent)!important}',
    'html[data-jqt][data-theme] .warn,html[data-jqt][data-theme] .note,html[data-jqt][data-theme] .callout{background:var(--t-soft)!important;color:var(--t-ink)!important;border-color:var(--t-line)!important}',
    'html[data-jqt][data-theme] .warn *,html[data-jqt][data-theme] .note *,html[data-jqt][data-theme] .callout *{color:inherit!important}',
    '@media(max-width:760px){html[data-jqt][data-theme] header.site .bar{gap:8px;min-height:64px}html[data-jqt][data-theme] .hero{padding:24px 16px}html[data-jqt][data-theme] .card,html[data-jqt][data-theme] .panel{border-radius:18px!important}}'
  ].join('');

    /* ٢٤ ديسمبر: تغميق الأكسنت في الوضع النهاري (نفس الدرجة، أغمق) — كل نص ≥٤.٥:١ */
  var LIGHTACC = "html[data-jqt=\"bronze\"][data-theme=\"light\"]{--t-accent:#8a5a30;--t-accent2:#8f6436}\nhtml[data-jqt=\"gold\"][data-theme=\"light\"]{--t-accent:#8b601d;--t-accent2:#88672b}\nhtml[data-jqt=\"emerald\"][data-theme=\"light\"]{--t-accent:#34705a;--t-accent2:#187556}\nhtml[data-jqt=\"sky\"][data-theme=\"light\"]{--t-accent:#176b91;--t-accent2:#1e7192}\nhtml[data-jqt=\"sand\"][data-theme=\"light\"]{--t-accent:#906228;--t-accent2:#846134}\nhtml[data-jqt=\"olive\"][data-theme=\"light\"]{--t-accent:#5f6b2a;--t-accent2:#636e2e}\nhtml[data-jqt=\"rose\"][data-theme=\"light\"]{--t-accent:#a83e65;--t-accent2:#a64a69}\nhtml[data-jqt=\"amber\"][data-theme=\"light\"]{--t-accent:#a6531d;--t-accent2:#9d5c27}\nhtml[data-jqt=\"turquoise\"][data-theme=\"light\"]{--t-accent:#087772;--t-accent2:#127770}\nhtml[data-jqt=\"navy\"][data-theme=\"light\"]{--t-accent:#3f6e89;--t-accent2:#256e9c}\nhtml[data-jqt=\"violet\"][data-theme=\"light\"]{--t-accent:#776499;--t-accent2:#755ab0}\nhtml[data-jqt=\"charcoal\"][data-theme=\"light\"]{--t-accent:#566f80;--t-accent2:#426f8b}\nhtml[data-jqt=\"night\"][data-theme=\"light\"]{--t-accent:#386c80;--t-accent2:#1c7695}\nhtml[data-jqt][data-theme] .lc-vn-a:not(#sami-x){color:#fff!important}\nhtml[data-jqt][data-theme=\"light\"] .btn-primary:not(#sami-x),html[data-jqt][data-theme=\"light\"] .btn-primary:not(#sami-x) *{color:#fff!important}";
  var stMode = document.createElement('style'); stMode.id = 'sami-mode-layer'; stMode.textContent = MODE + DIGITAL + LIGHTACC;
  (document.head || document.documentElement).appendChild(stMode);
  if (saved) apply(saved);

  /* جسر أيقونة الألوان الموحّدة (sami-color-icon) → باليتة الشطرنج */
  var SAMI_THEME_MAP = { night:'night', graphite:'charcoal', plum:'violet', forest:'emerald',
    sky:'sky', cream:'gold', mint:'turquoise', rose:'rose', ocean:'navy', sand:'sand',
    lavender:'violet', peach:'amber', slate:'sky', warmgray:'sand', coolgray:'sky', paper:'gold' };
  function samiThemeApply(k) {
    var p = SAMI_THEME_MAP[k];
    if (p) { try { apply(p); } catch (e) {} }
  }
  try { var _st = localStorage.getItem('sami:theme'); if (_st) samiThemeApply(_st); } catch (e) {}
  document.addEventListener('sami:theme', function (e) {
    var d = (e && e.detail) || {};
    if (d.theme) samiThemeApply(d.theme);
  });

  function mount() {
    /* سامي: «مش عايز أشوف الأيقونة خالص» — الثيم بيتطبق من التخزين، ومفيش أي زر ظاهر.
       كل الأيقونات التانية في الموقع زي ما هي. */
    return;
    /* eslint-disable no-unreachable */
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'sc-colorbtn';
    btn.setAttribute('aria-label', 'لون الموقع والوضع الليلي');
    var img = document.createElement('img'); img.src = icon; img.alt = '';
    img.onerror = function () { btn.classList.add('sc-noface'); this.remove(); };
    btn.appendChild(img);

    var panel = document.createElement('div');
    panel.className = 'sc-panel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'لون الموقع');
    var head = '<div class="sc-head"><img src="' + icon + '" alt=""><div><b>' + name + '</b><small>اللون والوضع الليلي</small></div></div><button type="button" class="sc-close" aria-label="إغلاق">×</button>';
    var dn = '<div class="sc-dn"><button type="button" data-dn="light">نهاري</button><button type="button" data-dn="night">ليلي</button></div>';
    var fs = '<div class="sc-fs"><button type="button" data-fs="0">حجم عادي</button><button type="button" data-fs="1">أكبر</button><button type="button" data-fs="2">الأكبر</button></div>';
    var grid = '<div class="sc-grid">';
    THEMES.forEach(function (t) {
      grid += '<button type="button" data-id="' + t.id + '"><span class="sw" style="background:' + t.dot + '"></span><span>' + t.name + '</span></button>';
    });
    grid += '</div>';
    panel.innerHTML = head + dn + fs + grid + '<button type="button" class="sc-reset">رجوع للأصل</button>';

    function cur() { return document.documentElement.getAttribute('data-jqt') || ''; }
    function sync() {
      var c = cur();
      panel.querySelectorAll('.sc-grid button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === c ? 'true' : 'false'); });
      panel.querySelectorAll('.sc-fs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.fs === String(fsi) ? 'true' : 'false'); });
      panel.querySelectorAll('.sc-dn button').forEach(function (b) {
        var on = (b.dataset.dn === 'night' && c === 'night') || (b.dataset.dn === 'light' && c !== 'night' && c !== 'navy' && c !== 'charcoal');
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.fs !== undefined) { fsi = parseInt(b.dataset.fs, 10); applyFont(); }
      else if (b.dataset.dn) apply(b.dataset.dn === 'night' ? 'night' : '');
      else if (b.dataset.id) apply(b.dataset.id);
      else if (b.classList.contains('sc-reset')) apply('');
      else if (b.classList.contains('sc-close')) { panel.hidden = true; btn.focus(); return; }
      sync();
    });
    btn.addEventListener('click', function (e) { e.stopPropagation(); panel.hidden = !panel.hidden; if (!panel.hidden) sync(); });
    document.addEventListener('click', function (e) {
      if (panel.hidden) return;
      if (panel.contains(e.target) || btn.contains(e.target)) return;
      panel.hidden = true;
    }, true);
    document.addEventListener('pointerdown', function (e) {
      if (panel.hidden) return;
      if (panel.contains(e.target) || btn.contains(e.target)) return;
      panel.hidden = true;
    }, true);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { panel.hidden = true; btn.focus(); }
    });
    /* دوسة على أي حاجة برّه القايمة تقفلها حتى لو الصفحة بتوقف انتشار الحدث */
    window.addEventListener('blur', function () { if (!panel.hidden) panel.hidden = true; });
    function guard(){
      if (btn.classList.contains('sc-inbar')) return;
      if (!panel.hidden) { btn.classList.remove('sc-pass'); return; }
      var r = btn.getBoundingClientRect();
      var el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      var over = !!(el && el !== btn && !btn.contains(el) && el.closest('a,button,input,select,textarea,[role="button"]'));
      btn.classList.toggle('sc-pass', over);
    }
    window.addEventListener('scroll', guard, { passive: true });
    window.addEventListener('resize', guard);
    setInterval(guard, 800);
    var slot = document.getElementById('colorsSlot');
    if (slot) { btn.classList.add('sc-inbar'); slot.appendChild(btn); }
    else { btn.classList.add('sc-float'); document.body.appendChild(btn); }
    document.body.appendChild(panel);
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
