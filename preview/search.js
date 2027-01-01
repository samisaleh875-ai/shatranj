(()=>{"use strict";
const $=id=>document.getElementById(id),q=$("sx-query"),list=$("sx-list"),filters=$("sx-filters"),count=$("sx-count"),total=$("sx-total"),sort=$("sx-sort"),type=$("sx-type"),moreWrap=$("sx-more-wrap");
let items=[],group="all",limit=40;
const labels={page:"صفحة",content:"محتوى",material:"مادة مؤلف",book:"كتاب",opening:"افتتاحية",endgame:"نهاية",tactic:"نمط تكتيكي",lesson:"درس",question:"سؤال",task:"تمرين"};
const loaded=new Set(),pending={};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").toLocaleLowerCase("ar").normalize("NFKC").replace(/[\u064B-\u065F\u0670\u0640]/g,"").replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/[ؤ]/g,"و").replace(/[ئ]/g,"ي").replace(/[ـ]/g,"").replace(/[^\p{L}\p{N}\s]/gu," ").replace(/\s+/g," ").trim();
const seen=new Set();
function add(x){const key=x.type+"|"+(x.id||x.path||((x.title||"")+"|"+(x.href||"")));if(seen.has(key))return;seen.add(key);items.push(x)}
function score(x,term){
 if(!term)return 1;
 const title=norm(x.title),body=norm([x.keywords,x.description,...(x.headings||[]),x.body,x.path,x.author,x.eco].join(" "));
 const stop=new Set(["the","and","of","a","an","in","to","for","on","with","في","من","على","عن","الى","إلى","و"]);
 const tokens=[...new Set(term.split(/\s+/).filter(t=>t&&!stop.has(t)))];if(!tokens.length)return 1;
 const titleHits=tokens.filter(t=>title.includes(t)).length,bodyHits=tokens.filter(t=>body.includes(t)).length;
 const allHits=tokens.filter(t=>title.includes(t)||body.includes(t)).length;
 if(title===term)return 240;
 if(title.startsWith(term))return 190;
 if(title.includes(term))return 150+titleHits*8;
 if(titleHits===tokens.length)return 120+titleHits*8;
 if(allHits===tokens.length)return 60+titleHits*8+bodyHits*3;
 return 0;
}
function makeFilters(){
 const groups=[...new Set(items.map(x=>x.group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
 if(group!=="all"&&!groups.includes(group))group="all";
 filters.innerHTML='<button class="'+(group==="all"?"is-active":"")+'" data-group="all" type="button">كل المجموعات <b>'+items.length+'</b></button>'+groups.map(g=>'<button type="button" class="'+(group===g?"is-active":"")+'" data-group="'+esc(g)+'">'+esc(g)+' <b>'+items.filter(x=>x.group===g).length+'</b></button>').join("");
}
function render(){
 const term=norm(q.value),kind=type.value;
 let found=items.map(x=>({...x,score:score(x,term)})).filter(x=>x.score>0&&(kind==="all"||x.type===kind)&&(group==="all"||x.group===group));
 if(sort.value==="az")found.sort((a,b)=>a.title.localeCompare(b.title,"ar"));else found.sort((a,b)=>b.score-a.score||a.title.localeCompare(b.title,"ar"));
 count.textContent=new Intl.NumberFormat("ar-EG").format(found.length)+" نتيجة";
 const shown=found.slice(0,limit);
 list.innerHTML=shown.length?shown.map(x=>'<a class="sx-result" href="'+esc(x.href||"#")+'" data-kind="'+esc(x.type)+'"><span class="sx-result-icon" aria-hidden="true">'+esc(x.icon||"♞")+'</span><span class="sx-result-copy"><b>'+esc(x.title)+'</b><small><span class="sx-kind">'+labels[x.type]+'</span> · '+esc(x.description||x.group||"")+'</small></span><i>فتح المصدر ↗</i></a>').join(""):'<div class="sx-empty">لا توجد نتائج مطابقة. جرّب مصطلحًا آخر أو غيّر نوع النتيجة والمجموعة.</div>';
 moreWrap.hidden=found.length<=limit;
 $("sx-more").textContent="عرض "+Math.min(40,Math.max(0,found.length-limit))+" نتيجة إضافية";
 $("sx-time").textContent="آخر تحديث محلي: "+new Date().toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"});
}
filters.addEventListener("click",e=>{const b=e.target.closest("button[data-group]");if(!b)return;group=b.dataset.group;limit=40;makeFilters();render()});
function loadScript(src,globalName){
 if(window[globalName])return Promise.resolve(window[globalName]);
 if(pending[src])return pending[src];
 pending[src]=new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=src;s.async=true;s.onload=()=>window[globalName]?resolve(window[globalName]):reject(Error("لم يُنشأ مصدر "+globalName));s.onerror=()=>reject(Error("تعذر تحميل "+src));document.head.appendChild(s)});
 return pending[src];
}
async function ensureSource(kind){
 if(loaded.has(kind))return;
 if(kind==="book"){
  const data=await loadScript("../books-data.js","BOOKS");
  const topics={openings:"الافتتاحيات",endgames:"النهايات",history:"التاريخ",tactics:"التكتيكات",strategy:"الاستراتيجية","biography/games":"السير والمباريات",bibliography:"المراجع"};
  (data||[]).forEach((b,i)=>{const title=String(b.t||"كتاب بلا عنوان"),author=String(b.a||"");add({id:"book-"+i+"-"+title+"-"+String(b.y||""),type:"book",title,description:[author,b.y||"",b.l||""].filter(Boolean).join(" · "),keywords:[b.p,b.v,b.k].join(" "),body:[b.c,b.l,b.y].join(" "),author,href:"../books.html?q="+encodeURIComponent(title),group:"مكتبة الكتب · "+(topics[b.p]||b.p||"متنوع"),icon:"▤"})});
 }else if(kind==="opening"){
  const data=await loadScript("../openings-data.js","OPENINGS");
  (data||[]).forEach((o,i)=>{const eco=o[0]||"",english=o[1]||"",moves=o[2]||"",arabic=o[3]||english;add({id:"opening-"+eco+"-"+i,type:"opening",title:arabic,description:eco+" · "+english,keywords:[eco,english,arabic].join(" "),body:moves,eco,href:"../opening-explorer.html?m="+encodeURIComponent(moves),group:"الافتتاحيات · "+String(eco).slice(0,1),icon:"♞"})});
 }else if(kind==="endgame"){
  const data=await loadScript("../endgames-data.js","Endgames");
  const cats={mate:"كش مات أساسي",pawn:"الملك والبيادق",rook:"نهايات القلعة",piece:"القطع الخفيفة",queen:"نهايات الوزير"};
  (data||[]).forEach((e,i)=>{add({id:"endgame-"+(e.id||i),type:"endgame",title:e.title||"نهاية شطرنجية",description:e.goal||e.idea||"موقف تدريبي في النهايات",keywords:[e.id,e.cat,e.rule].join(" "),body:[e.idea,e.rule,(e.steps||[]).join(" ")].join(" "),href:"../endgames.html?q="+encodeURIComponent(e.title||""),group:"النهايات · "+(cats[e.cat]||e.cat||"متنوعة"),icon:"♔"})});
 }else if(kind==="tactic"){
  const data=await loadScript("../mate-patterns-data.js","MATE_PATTERNS");
  (data||[]).forEach((p,i)=>{const a=p.ar||{};add({id:"tactic-"+(p.id||i),type:"tactic",title:a.title||p.id||"نمط تكتيكي",description:a.body||"",keywords:[p.id,p.tag,p.en?.title].join(" "),body:p.en?.body||"",href:"../mate-patterns.html#mate-"+encodeURIComponent(p.id||""),group:"التكتيكات · أنماط الكش مات",icon:"✣"})});
 }
 loaded.add(kind);makeFilters();updateTotal();
}
function updateTotal(){
 const extra=[["book","كتب المكتبة"],["opening","الافتتاحيات"],["endgame","النهايات"],["tactic","أنماط التكتيك"]].filter(([k])=>loaded.has(k)).map(([,v])=>v);
 total.textContent=new Intl.NumberFormat("ar-EG").format(items.length)+" عنصرًا متاحًا للبحث · فهرس الصفحات والمحتوى والدروس والمواد الأصلية"+(extra.length?" · مصادر إضافية: "+extra.join("، "):" · تُحمّل فهارس المكتبة والأقسام المتخصصة عند الحاجة");
}
async function ensureAllSources(){await Promise.all(["book","opening","endgame","tactic"].map(ensureSource))}
async function loadBase(){
 const urls=["./search-index.json","./search-content.json","./course-lessons.json","./assessment-questions.json","./practice-tasks.json","./book-materials.json"];
 const responses=await Promise.all(urls.map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(u+" · HTTP "+r.status);return r.json()})));
 const [index,rich,lessonData,questionData,taskData,materialData]=responses;
 const richItems=rich.items||[],lessons=lessonData.lessons||[],questions=questionData.questions||[],tasks=taskData.tasks||[],materials=materialData.items||[];
 const richByPath=new Map(richItems.map(x=>[x.path,x]));
 (index.items||[]).forEach(x=>{const r=richByPath.get(x.path);add({type:"page",title:r?.title||x.title,description:r?.description||x.group,keywords:x.keywords,headings:r?.headings||[],body:r?.body||"",path:x.path,href:"../"+x.path,group:x.group,icon:"▤"})});
 richItems.forEach(r=>add({type:"content",title:r.title||r.path,description:r.description||"محتوى صفحة مفهرس",keywords:"",headings:r.headings||[],body:r.body||"",path:r.path,href:"../"+r.path,group:"محتوى الصفحات",icon:"◫"}));
 lessons.forEach(l=>add({id:l.id,type:"lesson",title:l.moduleTitle,description:l.objective,keywords:[l.courseTitle,l.nextModule,l.content,l.activity,l.assignment].join(" "),body:[l.question,l.answer].join(" "),href:"./course-lab.html?lesson="+encodeURIComponent(l.id),group:l.courseTitle,icon:"♘"}));
 const lessonById=new Map(lessons.map(l=>[l.id,l]));
 questions.forEach(x=>{const l=lessonById.get(x.lessonId);add({id:x.id,type:"question",title:x.question,description:x.explanation||"سؤال تقييم مرتبط بدرس "+(l?.moduleTitle||""),keywords:[x.options?.join(" "),x.difficulty,l?.courseTitle,l?.moduleTitle].join(" "),body:x.explanation||"",href:"./practice-lab.html?question="+encodeURIComponent(x.id),group:l?.courseTitle||"أسئلة التقييم",icon:"✓"})});
 tasks.forEach(x=>{const l=lessons.find(z=>z.courseId===x.courseId);add({id:x.id,type:"task",title:x.title,description:x.prompt,keywords:[x.kind,...(x.criteria||[]),l?.courseTitle].join(" "),body:x.prompt,href:"./practice-lab.html?task="+encodeURIComponent(x.id),group:l?.courseTitle||"التمارين",icon:"✎"})});
 materials.forEach(x=>add({id:x.path,type:"material",title:x.title,description:x.description||"مسودة أصلية قابلة للتحرير في مصنع الكتب",keywords:[x.keywords,x.group,(x.headings||[]).join(" ")].join(" "),body:x.body||"",path:x.path,href:"./book-studio.html?q="+encodeURIComponent(x.title),group:x.group||"مواد المؤلف الأصلية",icon:"▤"}));
 makeFilters();updateTotal();render();
}
const params=new URLSearchParams(location.search);
if(params.has("q"))q.value=params.get("q").slice(0,180);
if(["all","page","content","material","book","opening","endgame","tactic","lesson","question","task"].includes(params.get("type")))type.value=params.get("type");
q.addEventListener("input",()=>{limit=40;const term=norm(q.value);if(term.length>=2&&type.value==="all")ensureAllSources().then(render).catch(e=>{total.textContent="تعذر تحميل بعض الفهارس الإضافية: "+e.message;render()});else if(["book","opening","endgame","tactic"].includes(type.value))ensureSource(type.value).then(render).catch(e=>{total.textContent=e.message;render()});else render()});
type.addEventListener("change",()=>{limit=40;group="all";if(["book","opening","endgame","tactic"].includes(type.value))ensureSource(type.value).then(render).catch(e=>{total.textContent=e.message;render()});else{makeFilters();render()}});
sort.addEventListener("change",render);
$("sx-clear").addEventListener("click",()=>{q.value="";limit=40;render();q.focus()});
$("sx-more").addEventListener("click",()=>{limit+=40;render()});
document.addEventListener("keydown",e=>{if(e.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();q.focus()}if(e.key==="Escape"&&document.activeElement===q){q.value="";render();q.blur()}});
loadBase().then(async()=>{if(["book","opening","endgame","tactic"].includes(type.value))await ensureSource(type.value);else if(norm(q.value).length>=2&&type.value==="all")await ensureAllSources();render()}).catch(e=>{total.textContent="تعذر تحميل أحد مصادر البحث";list.innerHTML='<div class="sx-empty">'+esc(e.message)+'</div>'});
})();