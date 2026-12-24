(function(){
'use strict';

var grid=document.getElementById('vlFeatures');
var selector=document.getElementById('vlLang');
var buttons=[].slice.call(document.querySelectorAll('[data-filter]'));
var cards=grid?[].slice.call(grid.querySelectorAll('[data-kind]')):[];
var languageRequest=0;

/* نصوص الصفحة بعد ما بقت صفحة حقيقية: الحدود الفعلية ولينكات كل ميزة.
   بتتحقن فوق قاموس اللغة عشان الصفحة تفضل متسقة من غير ما نلمس ملفات /lang المشتركة. */
var VL_TEXT={
 ar:{
  vl_page_title:'مختبر VIP — الباقة وحدودها | موسوعة الشطرنج',
  vl_page_desc:'الموسوعة والتطبيق مجانيين. الاشتراك المميز اختياري: بيرفع الحدود ويفتح الإحصائيات المتقدمة وخطة التدريب الأسبوعية والشارات.',
  vl_preview:'الباقة',
  vl_hero_desc:'الموسوعة والتطبيق مجانيين، والاشتراك المميز اختياري. VIP بيرفع الحدود (مراجعات وألغاز وتلميحات ودراسات وافتتاحيات بلا حد) ويفتح الإحصائيات المتقدمة وخطة التدريب الأسبوعية والمسارات والشارات. تحت كل بند في الباقة وحالته ولينكه.',
  vl_status_label:'حدود الباقة',
  vl_lab_code:'VIP / 01',
  vl_concept:'إيه اللي بيتغير مع VIP',
  vl_status_desc:'نفس الموقع، بحدود أعلى. المجاني بيفضل شغال بالكامل.',
  vl_lim_reviews:'مراجعات المباريات',
  vl_lim_reviews_v:'٣ في اليوم',
  vl_lim_puzzles:'الألغاز',
  vl_lim_puzzles_v:'١٠ في اليوم',
  vl_lim_hints:'التلميحات',
  vl_lim_hints_v:'٣ في اليوم',
  vl_lim_studies:'الدراسات المحفوظة',
  vl_lim_studies_v:'٥ دراسات',
  vl_lim_vip_v:'بلا حد مع VIP',
  vl_lim_only:'وأقسام VIP بس',
  vl_lim_only_v:'إحصائيات متقدمة · خطة أسبوعية · مسارات تعلّم · شارات',
  vl_lim_openings:'الافتتاحيات',
  vl_lim_openings_v:'٣ في اليوم',
  vl_paths:'مسارات تعلّم منظّمة',
  vl_paths_desc:'أربعة مسارات كاملة: تكتيك، استراتيجية، نهايات، وافتتاحيات. خطوات بالترتيب مع متابعة إنجازك على جهازك.',
  vl_explorer:'مكتشف الافتتاحيات',
  vl_explorer_desc:'٣ افتتاحيات في اليوم على المجاني، وبلا حد مع VIP. العب النقلات وشوف الاسم ورقم ECO والامتدادات.',
  vl_features_title:'الباقة بند بند',
  vl_features_desc:'كل بند هنا شغال فعلًا، واللينك جنبه بيفتحه. الحدود المجانية مطبقة على الموقع، وVIP بيرفعها.',
  vl_live_tag:'متاح الآن',
  vl_vip_tag:'VIP فقط',
  vl_open:'افتح الصفحة',
  vl_levels:'المستويات',
  vl_game_review:'مراجعة المباراة',
  vl_game_review_desc:'٣ مراجعات في اليوم على المجاني، وبلا حد مع VIP. تصنيف النقلات وتحديد الأخطاء والفرص.',
  vl_puzzles_hints:'الألغاز والتلميحات',
  vl_puzzles_hints_desc:'١٠ ألغاز و٣ تلميحات في اليوم على المجاني، وبلا حد مع VIP. مستويات من المبتدئ للأسطوري.',
  vl_stats:'إحصائيات متقدمة',
  vl_stats_desc:'أداؤك حسب الوقت والخصم وتطور تقييمك، في قسم مفتوح لمشتركي VIP جوه إحصائياتي.',
  vl_weekly_plan:'خطة تدريب أسبوعية',
  vl_weekly_plan_desc:'خطة بتتولّد من نتايجك وأخطائك، بأربع مهام في الأسبوع، وبتتحفظ حالتها على جهازك.',
  vl_studies:'مكتبة دراسات شخصية',
  vl_studies_desc:'٥ دراسات على المجاني، وبلا حد مع VIP. احفظ المواقف والملاحظات من التحليل والمراجعة والافتتاحيات.',
  vl_studies_link:'دراساتي',
  vl_badges:'شارات وملف شخصي',
  vl_badges_desc:'شارات محسوبة من بياناتك الحقيقية: أول فوز، ١٠ مباريات، ٥٠ لغز، سلسلة ٧ أيام، تقييم ١٢٠٠، و٥ دراسات.',
  vl_footer_eyebrow:'الاشتراك المميز',
  vl_footer_title:'الاشتراك اختياري. الموقع مجاني.',
  vl_footer_desc:'لو حابب ترفع الحدود وتفتح أقسام VIP (إحصائيات متقدمة، خطة أسبوعية، مسارات، شارات)، التفاصيل والأسعار وطريقة الدفع في صفحة الاشتراك.',
  vl_vip_cta:'اذهب إلى صفحة الاشتراك VIP',
  vl_disclaimer:'الموسوعة والتطبيق مجانيين. الاشتراك المميز اختياري، وبيرفع الحدود ويفتح أقسام VIP. الأسعار وشروط الاشتراك في صفحة الاشتراك.'
 },
 en:{
  vl_page_title:'VIP Lab — the package and its limits | Shatranj Encyclopedia',
  vl_page_desc:'The encyclopedia and the app are free. The optional premium subscription raises the limits and opens advanced stats, the weekly training plan and badges.',
  vl_preview:'The package',
  vl_hero_desc:'The encyclopedia and the app are free, and the premium subscription is optional. VIP raises the limits (unlimited reviews, puzzles, hints, studies and openings) and opens advanced stats, the weekly training plan, the learning paths and badges. Every item below is listed with its status and its link.',
  vl_status_label:'PACKAGE LIMITS',
  vl_lab_code:'VIP / 01',
  vl_concept:'What changes with VIP',
  vl_status_desc:'Same site, higher limits. Everything free keeps working in full.',
  vl_lim_reviews:'Game reviews',
  vl_lim_reviews_v:'3 per day',
  vl_lim_puzzles:'Puzzles',
  vl_lim_puzzles_v:'10 per day',
  vl_lim_hints:'Hints',
  vl_lim_hints_v:'3 per day',
  vl_lim_studies:'Saved studies',
  vl_lim_studies_v:'5 studies',
  vl_lim_vip_v:'unlimited with VIP',
  vl_lim_only:'VIP sections only',
  vl_lim_only_v:'advanced stats · weekly plan · learning paths · badges',
  vl_lim_openings:'Openings',
  vl_lim_openings_v:'3 per day',
  vl_paths:'Structured learning paths',
  vl_paths_desc:'Four complete paths: tactics, strategy, endgames and openings. Ordered steps with your progress saved on your device.',
  vl_explorer:'Opening explorer',
  vl_explorer_desc:'3 openings a day free, unlimited with VIP. Play the moves and see the name, the ECO code and the continuations.',
  vl_features_title:'The package, item by item',
  vl_features_desc:'Every item here works today, and the link beside it opens it. The free limits are enforced on the site, and VIP lifts them.',
  vl_live_tag:'Available now',
  vl_vip_tag:'VIP only',
  vl_open:'Open page',
  vl_levels:'Levels',
  vl_game_review:'Game review',
  vl_game_review_desc:'3 reviews a day free, unlimited with VIP. Move classification, mistakes and missed chances.',
  vl_puzzles_hints:'Puzzles and hints',
  vl_puzzles_hints_desc:'10 puzzles and 3 hints a day free, unlimited with VIP. Levels from beginner to legendary.',
  vl_stats:'Advanced stats',
  vl_stats_desc:'Your results by time control and opponent, and how your rating moves, in a VIP section inside My stats.',
  vl_weekly_plan:'Weekly training plan',
  vl_weekly_plan_desc:'A plan generated from your own results and mistakes: four tasks a week, with progress saved on your device.',
  vl_studies:'Personal studies library',
  vl_studies_desc:'5 studies free, unlimited with VIP. Save positions and notes from analysis, game review and openings.',
  vl_studies_link:'My studies',
  vl_badges:'Badges and profile',
  vl_badges_desc:'Badges computed from your real data: first win, 10 games, 50 puzzles, a 7-day streak, rating 1200, and 5 studies.',
  vl_footer_eyebrow:'PREMIUM SUBSCRIPTION',
  vl_footer_title:'The subscription is optional. The site is free.',
  vl_footer_desc:'If you want higher limits and the VIP sections (advanced stats, weekly plan, learning paths, badges), the details, prices and payment steps are on the subscription page.',
  vl_vip_cta:'Go to the VIP subscription page',
  vl_disclaimer:'The encyclopedia and the app are free. The premium subscription is optional and raises the limits and opens the VIP sections. Prices and terms are on the subscription page.'
 },
 es:{
  vl_page_title:'Laboratorio VIP — el paquete y sus límites | Enciclopedia de Ajedrez',
  vl_page_desc:'La enciclopedia y la app son gratis. La suscripción premium es opcional: sube los límites y abre estadísticas avanzadas, el plan semanal y las insignias.',
  vl_preview:'El paquete',
  vl_hero_desc:'La enciclopedia y la app son gratis, y la suscripción premium es opcional. VIP sube los límites (repasos, problemas, pistas, estudios y aperturas sin límite) y abre estadísticas avanzadas, el plan semanal, las rutas de aprendizaje y las insignias. Cada punto aparece con su estado y su enlace.',
  vl_status_label:'LÍMITES DEL PAQUETE',
  vl_lab_code:'VIP / 01',
  vl_concept:'Qué cambia con VIP',
  vl_status_desc:'El mismo sitio, con límites más altos. Todo lo gratis sigue funcionando completo.',
  vl_lim_reviews:'Repasos de partidas',
  vl_lim_reviews_v:'3 al día',
  vl_lim_puzzles:'Problemas',
  vl_lim_puzzles_v:'10 al día',
  vl_lim_hints:'Pistas',
  vl_lim_hints_v:'3 al día',
  vl_lim_studies:'Estudios guardados',
  vl_lim_studies_v:'5 estudios',
  vl_lim_vip_v:'sin límite con VIP',
  vl_lim_only:'Solo en VIP',
  vl_lim_only_v:'estadísticas avanzadas · plan semanal · rutas · insignias',
  vl_lim_openings:'Aperturas',
  vl_lim_openings_v:'3 al día',
  vl_paths:'Rutas de aprendizaje organizadas',
  vl_paths_desc:'Cuatro rutas completas: táctica, estrategia, finales y aperturas. Pasos en orden con tu progreso guardado en el dispositivo.',
  vl_explorer:'Explorador de aperturas',
  vl_explorer_desc:'3 aperturas al día gratis, sin límite con VIP. Juega las jugadas y mira el nombre, el código ECO y las continuaciones.',
  vl_features_title:'El paquete, punto por punto',
  vl_features_desc:'Cada punto funciona hoy, y el enlace de al lado lo abre. Los límites gratis se aplican en el sitio, y VIP los levanta.',
  vl_live_tag:'Disponible ahora',
  vl_vip_tag:'Solo VIP',
  vl_open:'Abrir página',
  vl_levels:'Niveles',
  vl_game_review:'Repaso de partida',
  vl_game_review_desc:'3 repasos al día gratis, sin límite con VIP. Clasificación de jugadas, errores y ocasiones perdidas.',
  vl_puzzles_hints:'Problemas y pistas',
  vl_puzzles_hints_desc:'10 problemas y 3 pistas al día gratis, sin límite con VIP. Niveles de principiante a legendario.',
  vl_stats:'Estadísticas avanzadas',
  vl_stats_desc:'Tus resultados por ritmo de juego y por rival, y cómo se mueve tu puntuación, en una sección VIP dentro de Mis estadísticas.',
  vl_weekly_plan:'Plan de entrenamiento semanal',
  vl_weekly_plan_desc:'Un plan generado de tus resultados y errores: cuatro tareas por semana, con el progreso guardado en tu dispositivo.',
  vl_studies:'Biblioteca de estudios personal',
  vl_studies_desc:'5 estudios gratis, sin límite con VIP. Guarda posiciones y notas del análisis, el repaso y las aperturas.',
  vl_studies_link:'Mis estudios',
  vl_badges:'Insignias y perfil',
  vl_badges_desc:'Insignias calculadas con tus datos reales: primera victoria, 10 partidas, 50 problemas, racha de 7 días, puntuación 1200 y 5 estudios.',
  vl_footer_eyebrow:'SUSCRIPCIÓN PREMIUM',
  vl_footer_title:'La suscripción es opcional. El sitio es gratis.',
  vl_footer_desc:'Si quieres límites más altos y las secciones VIP (estadísticas avanzadas, plan semanal, rutas de aprendizaje, insignias), los detalles, los precios y los pasos de pago están en la página de suscripción.',
  vl_vip_cta:'Ir a la página de suscripción VIP',
  vl_disclaimer:'La enciclopedia y la app son gratis. La suscripción premium es opcional y sube los límites y abre las secciones VIP. Los precios y las condiciones están en la página de suscripción.'
 }
};

function mergePageText(dict,code){
 var extra=VL_TEXT[code];
 if(!extra||!dict)return dict;
 Object.keys(extra).forEach(function(key){dict[key]=extra[key];});
 return dict;
}

function applyFilter(filter){
 buttons.forEach(function(button){
  button.setAttribute('aria-pressed',button.getAttribute('data-filter')===filter?'true':'false');
 });
 cards.forEach(function(card){
  card.hidden=filter!=='all'&&card.getAttribute('data-kind')!==filter;
 });
}
buttons.forEach(function(button){
 button.addEventListener('click',function(){
  applyFilter(button.getAttribute('data-filter'));
 });
});

function selectedLanguage(){
 var code='ar';
 var query=(location.search.match(/[?&]lang=([a-z]{2})/)||[])[1];
 if(query==='en'||query==='es'||query==='ar')return query;
 try{
  var saved=localStorage.getItem('sc_lang');
  if(saved==='en'||saved==='es'||saved==='ar')code=saved;
 }catch(e){}
 return code;
}

var linkLocalizationRequest=0;
function localizeLinks(code){
 var request=++linkLocalizationRequest;
 [].slice.call(document.querySelectorAll('[data-vl-route]')).forEach(function(link){
  var route=link.getAttribute('data-vl-route');
  if(!route)return;
  if(code==='ar'){link.href=route;return;}
  var target=route==='/'?'/'+code+'/':'/'+code+route;
  var fallback=route+(route.indexOf('?')===-1?'?':'&')+'lang='+encodeURIComponent(code);
  link.href=fallback;
  fetch(target,{method:'HEAD',cache:'no-store'}).then(function(response){
   if(request!==linkLocalizationRequest||!link.isConnected||link.getAttribute('data-vl-route')!==route)return;
   if(response&&response.ok&&response.status!==404)link.href=target;
  }).catch(function(){});
 });
}

function applyDictionary(code,dict){
 dict=mergePageText(dict,code);
 document.documentElement.lang=code;
 document.documentElement.dir=code==='ar'?'rtl':'ltr';
 document.body.setAttribute('data-lang',code);
 document.querySelectorAll('[data-i18n]').forEach(function(el){
  var key=el.getAttribute('data-i18n');
  if(Object.prototype.hasOwnProperty.call(dict,key))el.textContent=dict[key];
 });
 document.querySelectorAll('[data-i18n-aria]').forEach(function(el){
  var key=el.getAttribute('data-i18n-aria');
  if(Object.prototype.hasOwnProperty.call(dict,key))el.setAttribute('aria-label',dict[key]);
 });
 var title=document.querySelector('title[data-title-key]');
 if(title&&dict[title.getAttribute('data-title-key')])document.title=dict[title.getAttribute('data-title-key')];
 var description=document.querySelector('meta[name="description"][data-desc-key]');
 if(description&&dict[description.getAttribute('data-desc-key')])description.setAttribute('content',dict[description.getAttribute('data-desc-key')]);
 if(selector&&selector.value!==code)selector.value=code;
 localizeLinks(code);
}

function loadLanguage(code){
 if(['ar','en','es'].indexOf(code)===-1)code='ar';
 var request=++languageRequest;
 return fetch('/lang/'+code+'.json',{cache:'no-cache'})
  .then(function(response){if(!response.ok)throw new Error('language dictionary unavailable');return response.json();})
  .then(function(dict){
   if(request!==languageRequest)return;
   applyDictionary(code,dict);
   try{localStorage.setItem('sc_lang',code);}catch(e){}
   try{var url=new URL(location.href);if(code==='ar')url.searchParams.delete('lang');else url.searchParams.set('lang',code);history.replaceState(null,'',url.toString());}catch(e){}
  })
  .catch(function(){
   if(code!=='ar'&&request===languageRequest)return loadLanguage('ar');
  });
}

if(selector){
 selector.value=selectedLanguage();
 selector.addEventListener('change',function(){loadLanguage(selector.value);});
}
loadLanguage(selectedLanguage());
})();
