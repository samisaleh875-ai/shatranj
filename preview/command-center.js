(()=>{"use strict";
const $=id=>document.getElementById(id);
const KEYS={lessons:"shatranj-course-lab-done-v1",tests:"shatranj-assessment-history-v1",practice:"shatranj-practice-history-v1",reviews:"shatranj-game-review-notes-v1",coach:"shatranj-coach-plan-v1",revision:"shatranj-spaced-review-v1",journal:"shatranj-study-journal-v1",planner:"shatranj.preview.study-planner.v1"};
const MODULES=[
["المعرفة الشخصية","personal-knowledge.html","تحليل محلي للتقدم ومؤشرات الأداء."],
["ملف المتعلّم","learner-dashboard.html","ملخص الدروس والاختبارات والتدريب."],
["مكتبة الدروس","course-lab.html","الدروس والأنشطة التعليمية."],
["مركز التقييم","assessment-lab.html","اختبارات المعرفة ونتائج المحاولات."],
["مختبر التدريب العملي","practice-lab.html","جلسات تدريب مستقلة عن الاختبارات."],
["مختبر تحليل المباريات","game-review.html","مراجعة النقلات وتوثيق الأخطاء."],
["المدرب التكيفي","coach.html","خطة تدريب محلية مبنية على السجلات."],
["المراجعة المتباعدة","revision-center.html","بطاقات مراجعة ومواعيدها."],
["دفتر الدراسة","study-journal.html","مكتبة مباريات PGN وملاحظاتها."],
["مخطط الدراسة","study-planner.html","تنظيم الجلسات والأهداف الأسبوعية."],
["مركز المعرفة المترابط","knowledge-graph.html","العلاقات بين الدورات والدروس والأسئلة."]
];
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function read(key,kind){try{const raw=localStorage.getItem(key);if(raw===null)return {state:"missing",value:kind==="object"?null:[]};const v=JSON.parse(raw);if(kind==="array"&&!Array.isArray(v))return {state:"invalid",value:[]};if(kind==="object"&&(!v||typeof v!=="object"||Array.isArray(v)))return {state:"invalid",value:null};return {state:"ok",value:v}}catch(e){return {state:"invalid",value:kind==="object"?null:[]}}}
function fmtDate(v){const d=new Date(v);return Number.isNaN(d.getTime())?"":d.toLocaleString("ar-EG",{dateStyle:"medium",timeStyle:"short"})}
function timestamp(x){for(const k of ["updatedAt","createdAt","date","timestamp","completedAt","finishedAt","startedAt"]){const v=x?.[k];if(typeof v==="number"&&Number.isFinite(v)){const d=new Date(v<1e12?v*1000:v);if(!Number.isNaN(d.getTime()))return d.getTime()}if(typeof v==="string"){const n=Date.parse(v);if(Number.isFinite(n))return n}}return null}
function load(){const data={};for(const [k,key] of Object.entries(KEYS))data[k]=read(key,k==="coach"||k==="planner"?"object":"array");
const count=k=>data[k].state==="ok"?data[k].value.length:null;
const lessonCount=count("lessons"),tests=count("tests"),practice=count("practice"),reviews=count("reviews"),journal=count("journal"),revision=count("revision");
const validTests=data.tests.value.filter(x=>x&&typeof x==="object"&&Number.isFinite(Number(x.percent)));
const avg=validTests.length?Math.round(validTests.reduce((s,x)=>s+Number(x.percent),0)/validTests.length):null;
const due=data.revision.value.filter(x=>x&&typeof x==="object"&&(x.dueAt||x.nextReviewAt)&&Date.parse(x.dueAt||x.nextReviewAt)<=Date.now()).length;
const metrics=[["دروس مكتملة",lessonCount===null?"—":lessonCount,"من سجل الدروس المحلي"],["محاولات الاختبار",tests===null?"—":tests,"محاولات محفوظة"],["متوسط النتائج",avg===null?"—":avg+"%","من المحاولات ذات النتيجة الرقمية"],["جلسات التدريب",practice===null?"—":practice,"سجل التدريب العملي"],["مراجعات المباريات",reviews===null?"—":reviews,"بطاقات المراجعة المحفوظة"],["مباريات دفتر الدراسة",journal===null?"—":journal,"سجلات PGN المحلية"],["بطاقات المراجعة",revision===null?"—":revision,"إجمالي البطاقات المحفوظة"],["مراجعات مستحقة",revision===null?"—":due,"حسب موعد صالح قابل للقراءة"]];
$("cc-metrics").innerHTML=metrics.map(([a,b,c])=>'<article class="cc-metric"><small>'+esc(a)+'</small><strong>'+esc(b)+'</strong><em>'+esc(c)+'</em></article>').join("");
const health=Object.entries(KEYS).map(([k,key])=>({name:{lessons:"الدروس",tests:"الاختبارات",practice:"التدريب",reviews:"مراجعات المباريات",coach:"المدرب",revision:"المراجعة المتباعدة",journal:"دفتر الدراسة",planner:"مخطط الدراسة"}[k],state:data[k].state,count:data[k].state==="ok"?(Array.isArray(data[k].value)?data[k].value.length:Object.keys(data[k].value).length):null}));
$("cc-data-health").innerHTML=health.map(x=>'<div class="cc-health-row"><span>'+x.name+'</span><span>'+(x.state==="ok"?"مقروء · "+x.count:x.state==="missing"?"لم يُنشأ بعد":"تنسيق غير صالح")+'</span></div>').join("");
$("cc-modules").innerHTML=MODULES.map(([name,url,desc])=>'<article class="cc-module"><b>'+esc(name)+'</b><p>'+esc(desc)+'</p><span class="cc-status">صفحة ضمن نسخة المعاينة</span><a href="./'+url+'">فتح المركز ↗</a></article>').join("");
const activity=[];for(const [k,label] of [["tests","محاولة اختبار"],["practice","جلسة تدريب"],["reviews","مراجعة مباراة"],["journal","مباراة في دفتر الدراسة"]])if(data[k].state==="ok")data[k].value.forEach(x=>{const t=timestamp(x);if(t!==null)activity.push({t,label,title:x.title||x.course||x.gameTitle||x.name||label})});
activity.sort((a,b)=>b.t-a.t);$("cc-activity").innerHTML=activity.length?activity.slice(0,8).map(x=>'<div class="cc-activity-row"><b>'+esc(x.title)+' · '+esc(x.label)+'</b><small>'+esc(fmtDate(x.t))+'</small></div>').join(""):'<div class="cc-empty">لا توجد أنشطة مؤرخة صالحة في السجلات الحالية. لا يعني ذلك عدم وجود نشاط؛ قد تكون السجلات بلا تاريخ قابل للقراءة.</div>';
$("cc-last-activity").textContent=activity.length?fmtDate(activity[0].t):"لا يوجد تاريخ نشاط قابل للتحقق";
let next;if(lessonCount===null&&tests===null&&practice===null&&reviews===null)next=["ابدأ من مكتبة الدروس","لا توجد سجلات تعلم مقروءة بعد. افتح أول درس واحفظ تقدمك محليًا.","course-lab.html"];else if(due>0)next=["راجع البطاقات المستحقة","لديك "+due+" بطاقة وفق تواريخ المراجعة المسجلة.","revision-center.html"];else if(data.tests.state==="ok"&&validTests.some(x=>Number(x.percent)<70))next=["راجع آخر اختبار يحتاج إلى تثبيت","توجد محاولة بنتيجة أقل من 70%؛ راجع تفسير الإجابات قبل إعادة الاختبار.","assessment-lab.html"];else if(data.reviews.state==="ok"&&reviews>0)next=["حوّل مراجعة المباراة إلى تدريب","راجع ملاحظاتك وحدد تمرينًا مرتبطًا بنقطة التحسين.","game-review.html"];else if(lessonCount===0||lessonCount===null)next=["ابدأ درسًا من المسار التعليمي","افتح مكتبة الدروس واختر موضوعًا مناسبًا.","course-lab.html"];else next=["تابع خطتك التعليمية","راجع لوحة المتعلّم لتحديد الدورة أو المهارة التالية.","learner-dashboard.html"];
$("cc-next-action").innerHTML='<b>'+esc(next[0])+'</b><p>'+esc(next[1])+'</p><a href="./'+next[2]+'">تنفيذ الخطوة ↗</a>';
}
$("cc-refresh").addEventListener("click",load);$("cc-search-form").addEventListener("submit",e=>{e.preventDefault();const term=$("cc-search-input").value.trim();location.href="./search.html"+(term?"?q="+encodeURIComponent(term):"")});load();
})();