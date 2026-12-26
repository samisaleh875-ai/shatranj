/* أيقونة الألوان الموحّدة — سامي. عجلة ألوان + ١٦ سمة + حجم الخط.
   قايمة السمات بتتقرأ من المصدر الوحيد للألوان (colors-bridge.js → window.SAMI_PALETTES)،
   فمفيش أسماء أو ألوان مكرّرة هنا. */
(function(){
  var TICK = '<span class="sc-tick"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8.6l3.1 3.1L13 4.9"/></svg></span>';

  var SRC = window.SAMI_PALETTES || {};
  var FEATURED = (window.SamiPalette && window.SamiPalette.featured) || ['digital','temerald','velvet','crimson','arctic','obsidian'];
  var enNames = (document.documentElement.lang || "ar").slice(0, 2) === "en";
  var THEMES = FEATURED.filter(function(k){ return SRC[k]; }).map(function(k){
    return {k: k, n: (enNames && SRC[k].nameEn) ? SRC[k].nameEn : SRC[k].name, bg: SRC[k].bg, a: SRC[k].accent};
  });

  function canon(id){
    if (window.SamiPalette && window.SamiPalette.canon) return window.SamiPalette.canon(id);
    return SRC[id] ? id : null;
  }
  function get(){
    return canon(document.documentElement.getAttribute('data-jqt'));
  }
  function set(t){
    if (!SRC[t]) return;
    if (window.SamiPalette && window.SamiPalette.apply) { window.SamiPalette.apply(t); }
    else {
      document.documentElement.setAttribute("data-jqt", t);
      if (document.body) document.body.setAttribute("data-jqt", t);
      try { localStorage.setItem("sami.color", t); } catch(e){}
    }
  }

  function build(wrap){
    var btn = wrap.querySelector(".sc-btn");
    var enUi = (document.documentElement.lang || "ar").slice(0, 2) === "en";
    btn.setAttribute("title", enUi ? "Digital colour system" : "منظومة الألوان الرقمية الذكية");
    btn.setAttribute("aria-label", enUi ? "Open the digital colour system" : "فتح منظومة الألوان الرقمية");
    btn.setAttribute("aria-haspopup", "dialog");
    btn.setAttribute("aria-expanded", "false");
    if (btn.dataset.built) { sync(wrap); return; }
    var _lk = document.querySelector('link[rel="apple-touch-icon"]');
    var ICON = wrap.getAttribute("data-icon") || (_lk && _lk.getAttribute("href")) || "";
    var colors = ["#f04467","#f47a36","#f5c542","#a9c83c","#36b77b","#22a9a7","#319bd5","#536bd5","#805bd0","#b34db9","#d94e91","#e65a68"];
    var slices = colors.map(function(color, i){
      var a1 = (i * 30 - 90) * Math.PI / 180, a2 = ((i + 1) * 30 - 90) * Math.PI / 180;
      var x1 = 20 + 17 * Math.cos(a1), y1 = 20 + 17 * Math.sin(a1);
      var x2 = 20 + 17 * Math.cos(a2), y2 = 20 + 17 * Math.sin(a2);
      return '<path fill="' + color + '" d="M20 20L' + x1.toFixed(3) + ' ' + y1.toFixed(3) + 'A17 17 0 0 1 ' + x2.toFixed(3) + ' ' + y2.toFixed(3) + 'Z"/>';
    }).join("");
    btn.innerHTML = '<svg class="sc-wheel-icon" viewBox="0 0 40 40" fill="none" aria-hidden="true"><rect x="4" y="5" width="32" height="30" rx="9" fill="#102a3a" stroke="#55c8e8" stroke-width="1.4"/><path d="M11 14h18M11 20h18M11 26h18" stroke="#d9eaf3" stroke-width="2" stroke-linecap="round"/><circle cx="17" cy="14" r="3.1" fill="#f1c96d" stroke="#102a3a" stroke-width="1.3"/><circle cx="25" cy="20" r="3.1" fill="#56d5d0" stroke="#102a3a" stroke-width="1.3"/><circle cx="15" cy="26" r="3.1" fill="#62bdf2" stroke="#102a3a" stroke-width="1.3"/><path d="M29 8.5l.8 1.7 1.7.8-1.7.8-.8 1.7-.8-1.7-1.7-.8 1.7-.8z" fill="#f1c96d"/></svg>';
    var menu = document.createElement("div");
    menu.className = "sc-menu"; menu.hidden = true;
    menu.setAttribute("role","dialog"); menu.setAttribute("aria-label", enUi ? "Digital colour system" : "منظومة الألوان الرقمية الذكية");
    menu.innerHTML = enUi
      ? '<div class="sc-menu-head"><span class="sc-menu-mark" aria-hidden="true">◈</span><span><b>Site colour system</b><small>Modern digital palettes — 6 themes</small></span></div>'
      : '<div class="sc-menu-head"><span class="sc-menu-mark" aria-hidden="true">◈</span><span><b>منظومة ألوان الموقع</b><small>لوحات رقمية حديثة — ٦ سمات</small></span></div>';
    wrap._scMenu = menu;
    var grid = document.createElement("div"); grid.className = "sc-grid";
    THEMES.forEach(function(t){
      var b = document.createElement("button");
      b.type = "button"; b.className = "sc-sw"; b.dataset.k = t.k;
      b.title = t.n; b.setAttribute("aria-label", t.n); b.setAttribute("role","menuitemradio");
      b.style.setProperty('background', 'linear-gradient(135deg,' + t.bg + ' 0 44%, ' + t.a + ' 44% 72%, ' + t.bg + ' 72% 100%)', 'important');
      b.innerHTML = '<i></i>' + TICK;
      b.querySelector('i').style.setProperty('background-color', t.a, 'important');
      b.addEventListener("click", function(e){
        e.stopPropagation();
        set(t.k); sync(wrap); close(wrap);
        document.dispatchEvent(new CustomEvent("sami:theme", {detail:{theme:t.k, name:t.n}}));
      });
      grid.appendChild(b);
    });
    menu.appendChild(grid);

    var foot = document.createElement("div"); foot.className = "sc-foot";
    foot.innerHTML = enUi
      ? '<button class="sc-fsbtn" data-fs="down" aria-label="Smaller text">A−</button>' +
        '<span class="sc-fsval" data-fsval>100%</span>' +
        '<button class="sc-fsbtn" data-fs="up" aria-label="Larger text">A+</button>'
      : '<button class="sc-fsbtn" data-fs="down" aria-label="تصغير الخط">أ−</button>' +
        '<span class="sc-fsval" data-fsval>١٠٠٪</span>' +
        '<button class="sc-fsbtn" data-fs="up" aria-label="تكبير الخط">أ+</button>';
    menu.appendChild(foot);
    wrap.appendChild(menu);
    btn.dataset.built = "1";

    var pct = 100;
    try{ var f = localStorage.getItem("sami.font"); if (f) pct = parseInt(f,10) || 100; }catch(e){}
    var AR = "٠١٢٣٤٥٦٧٨٩";
    var ar = function(n){ return String(n).replace(/[0-9]/g, function(d){ return AR[+d]; }); };
    var label = foot.querySelector("[data-fsval]");
    function applyPct(){
      pct = Math.max(85, Math.min(140, pct));
      document.documentElement.style.fontSize = pct + "%";
      label.textContent = enUi ? (pct + "%") : (ar(pct) + "٪");
      try{ localStorage.setItem("sami.font", String(pct)); }catch(e){}
    }
    applyPct();
    foot.addEventListener("click", function(e){
      var b = e.target.closest("[data-fs]"); if (!b) return;
      e.stopPropagation();
      pct += (b.dataset.fs === "up" ? 10 : -10);
      applyPct();
    });

    btn.addEventListener("click", function(e){
      e.stopPropagation();
      if (wrap.dataset.open === "1") close(wrap); else open(wrap);
    });
    function isInsidePicker(target){
      return !!(target && (wrap.contains(target) || (wrap._scMenu && wrap._scMenu.contains(target))));
    }
    function onOutsidePointer(e){
      if (wrap.dataset.open === "1" && !isInsidePicker(e.target)) close(wrap);
    }
    document.addEventListener("pointerdown", onOutsidePointer, true);
    document.addEventListener("click", onOutsidePointer, true);
    window.addEventListener("keydown", function(e){
      if (e.key === "Escape" || e.key === "Esc" || e.keyCode === 27) {
        if (wrap.dataset.open === "1") {
          close(wrap);
          btn.focus();
        }
      }
    });
    window.addEventListener("scroll",function(){if(wrap.dataset.open==="1")close(wrap);});
    window.addEventListener("resize",function(){if(wrap.dataset.open==="1")close(wrap);});
    sync(wrap);
  }
  function open(w){
    var m=w._scMenu||w.querySelector(".sc-menu"),btn=w.querySelector(".sc-btn");
    if(!m)return;
    w.dataset.open="1";m.hidden=false;
    if(m.parentNode!==document.body)document.body.appendChild(m);
    var r=btn.getBoundingClientRect(),vw=document.documentElement.clientWidth||window.innerWidth,vh=window.innerHeight;
    var width=Math.min(286,Math.max(236,vw-20));
    var left=Math.max(10,Math.min(vw-width-10,r.right-width));
    m.style.position="fixed";m.style.width=width+"px";m.style.left=left+"px";m.style.right="auto";m.style.bottom="auto";
    m.style.maxHeight=Math.floor(vh*.62)+"px";m.style.overflowY="auto";
    var height=Math.min(m.scrollHeight,Math.floor(vh*.62));
    var below=vh-r.bottom-12,above=r.top-12;
    var top=(below>=Math.min(height,220)||below>=above)?r.bottom+8:Math.max(10,r.top-height-8);
    top=Math.max(10,Math.min(top,vh-height-10));
    m.style.top=top+"px";
    btn.setAttribute("aria-expanded","true");
  }
  function close(w){
    var m=w._scMenu||w.querySelector(".sc-menu");
    w.dataset.open="0";
    if(m){m.hidden=true;m.style.position="";m.style.left="";m.style.right="";m.style.top="";m.style.bottom="";m.style.width="";m.style.maxHeight="";m.style.overflowY="";if(m.parentNode!==w)w.appendChild(m);}
    w.querySelector(".sc-btn").setAttribute("aria-expanded","false");
  }
  function sync(w){
    var cur=get(),m=w._scMenu||w.querySelector(".sc-menu");
    if(!m)return;
    m.querySelectorAll(".sc-sw").forEach(function(b){b.setAttribute("aria-checked",b.dataset.k===cur?"true":"false");});
  }
  function init(){
    document.querySelectorAll(".sc-wrap").forEach(build);
    var saved=null,current=document.documentElement.getAttribute("data-jqt")||"";
    try{saved=localStorage.getItem("sami:theme");}catch(e){}
    if(!saved){
      var reverse={navy:"ocean",violet:"lavender",charcoal:"graphite",emerald:"forest",gold:"cream",turquoise:"mint",amber:"peach",sky:"sky",rose:"rose",sand:"sand",bronze:"cream",olive:"forest",night:"night"};
      var initial=reverse[current]||"ocean";
      set(initial);
      document.dispatchEvent(new CustomEvent("sami:theme",{detail:{theme:initial,name:"محيطي"}}));
    }
  }
  function init(){
    /* المصدر هو data-jqt/sami.color؛ الجسر بيطبّقه في <head> بدري، وهنا بس نزامن الحالة */
    try {
      var saved = null;
      try { saved = localStorage.getItem("sami.color"); } catch(e){}
      var k = canon(document.documentElement.getAttribute("data-jqt")) || canon(saved);
      if (k) set(k);
      document.querySelectorAll(".sc-wrap").forEach(build);
    } catch(e){}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.SamiColors = {
    themes: THEMES,
    current: get,
    set: function(t){ set(t); document.querySelectorAll(".sc-wrap").forEach(sync);
      document.dispatchEvent(new CustomEvent("sami:theme",{detail:{theme:t}})); }
  };
})();
