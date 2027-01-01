(()=>{"use strict";
const $=id=>document.getElementById(id);
const STORES=[
{key:"shatranj-course-lab-done-v1",name:"إكمال الدروس",kind:"array",date:false},
{key:"shatranj-assessment-history-v1",name:"نتائج الاختبارات",kind:"array",date:true},
{key:"shatranj-practice-history-v1",name:"جلسات التدريب",kind:"array",date:true},
{key:"shatranj-game-review-notes-v1",name:"مراجعات المباريات",kind:"array",date:true},
{key:"shatranj-coach-plan-v1",name:"خطة المدرب التكيفي",kind:"object",date:false},
{key:"shatranj-spaced-review-v1",name:"المراجعة المتباعدة",kind:"array",date:true},
{key:"shatranj-study-journal-v1",name:"دفتر الدراسة",kind:"array",date:true},
{key:"shatranj.preview.study-planner.v1",name:"مخطط الدراسة",kind:"object",date:false}
];
let lastReport=null;
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function hasDate(x){for(const k of ["updatedAt","createdAt","date","timestamp","completedAt","finishedAt","startedAt","playedAt","reviewedAt"]){const v=x?.[k];if(typeof v==="number"&&Number.isFinite(v)&&v>0)return true;if(typeof v==="string"&&v.trim()&&Number.isFinite(Date.parse(v)))return true}return false}
function inspect(spec){let raw=null;try{raw=localStorage.getItem(spec.key)}catch(e){return {spec,state:"blocked",count:null,bytes:0,issues:["تعذر الوصول إلى التخزين المحلي: "+e.message]}}
if(raw===null)return {spec,state:"missing",count:0,bytes:0,issues:[]};
let value;try{value=JSON.parse(raw)}catch(e){return {spec,state:"invalid",count:null,bytes:new Blob([raw]).size,issues:["قيمة التخزين ليست JSON صالحًا."]}}
const shape=spec.kind==="array"?Array.isArray(value):!!value&&typeof value==="object"&&!Array.isArray(value);
if(!shape)return {spec,state:"invalid",count:null,bytes:new Blob([raw]).size,issues:["نوع البيانات لا يطابق النوع المتوقع ("+spec.kind+")."]};
const issues=[];let count=Array.isArray(value)?value.length:Object.keys(value).length;
if(Array.isArray(value)){const ids=new Map();let noDate=0,empty=0;value.forEach((item,i)=>{if(!item||typeof item!=="object"||Array.isArray(item)){empty++;issues.push("عنصر غير كائني عند الموضع "+(i+1));return}const id=item.id??item.gameId??item.attemptId??item.sessionId??item.cardId;if(id!==undefined&&id!==null&&String(id)!==""){const k=String(id);if(ids.has(k))issues.push("معرّف مكرر («"+k+"») في العنصرين "+(ids.get(k)+1)+" و"+(i+1));else ids.set(k,i)}if(spec.date&&!hasDate(item))noDate++});if(noDate)issues.push(noDate+" سجل/سجلات بلا تاريخ معروف؛ قد لا تظهر في التسلسل الزمني.");}
return {spec,state:issues.length?"warning":"ok",count,bytes:new Blob([raw]).size,issues};}
function run(){const stores=STORES.map(inspect);let totalBytes=stores.reduce((s,x)=>s+x.bytes,0),present=stores.filter(x=>x.state!=="missing").length,problems=stores.reduce((s,x)=>s+x.issues.length,0),missing=stores.filter(x=>x.state==="missing").length;let findings=[];stores.forEach(x=>x.issues.forEach(issue=>findings.push({bad:x.state==="invalid"||x.state==="blocked",title:x.spec.name+" — "+issue,detail:"المفتاح: "+x.spec.key})));
if(!findings.length)findings.push({bad:false,title:"لم تظهر مشكلات بنيوية ضمن الفحوص المحددة.",detail:"هذا لا يثبت صحة المحتوى أو اكتمال كل العلاقات بين السجلات."});
lastReport={format:"shatranj-learner-data-audit",version:1,createdAt:new Date().toISOString(),scope:"read-only current-browser localStorage",summary:{stores:stores.length,present,missing,findings:problems,bytes:totalBytes},stores:stores.map(x=>({key:x.spec.key,name:x.spec.name,expectedType:x.spec.kind,state:x.state,count:x.count,bytes:x.bytes,issues:x.issues}))};
$("da-summary").innerHTML=[["مصادر مفحوصة",stores.length,"ثمانية مفاتيح معروفة"],["مصادر موجودة",present,"في هذا المتصفح"],["مصادر غير منشأة",missing,"ليست بالضرورة مشكلة"],["ملاحظات",problems,"تحتاج إلى مراجعة"]].map(([a,b,c])=>'<article class="da-stat"><small>'+esc(a)+'</small><strong>'+esc(b.toLocaleString("ar-EG"))+'</strong><span>'+esc(c)+'</span></article>').join("");
$("da-stores").innerHTML=stores.map(x=>{const label={ok:"سليم بنيويًا",warning:"ملاحظات",invalid:"تنسيق غير صالح",missing:"غير موجود",blocked:"تعذر الوصول"}[x.state];return '<article class="da-store"><div class="da-store-top"><b>'+esc(x.spec.name)+'</b><span class="da-pill '+(x.state==="invalid"||x.state==="blocked"?"bad":x.state==="warning"?"warn":"")+'">'+label+'</span></div><p>السجلات/المفاتيح: '+(x.count===null?"غير متاح":x.count.toLocaleString("ar-EG"))+' · الحجم: '+x.bytes.toLocaleString("ar-EG")+' بايت</p><p>'+esc(x.spec.key)+'</p></article>'}).join("");
$("da-findings").innerHTML=findings.map(x=>'<article class="da-finding '+(x.bad?"bad":"")+'"><b>'+esc(x.title)+'</b><p>'+esc(x.detail)+'</p></article>').join("");
}
function exportReport(){if(!lastReport)run();const blob=new Blob([JSON.stringify(lastReport,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="shatranj-learner-data-audit-"+new Date().toISOString().slice(0,10)+".json";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("da-run").addEventListener("click",run);$("da-export").addEventListener("click",exportReport);run();
})();