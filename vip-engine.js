(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var statusEl=$('veStatus'),lock=$('veLock'),workspace=$('veWorkspace'),lockReason=$('veLockReason');
var start=$('veStart'),stop=$('veStop'),reset=$('veReset'),fen=$('veFen'),depth=$('veDepth'),multi=$('veMulti'),lines=$('veLines'),progress=$('veProgress'),meta=$('veMeta');
var worker=null,ready=false,running=false,latest={},startedAt=0,initTimer=null,stoppedByUser=false,resetPending=false;
var startFen='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
try{var incomingFen=new URLSearchParams(window.location.search).get('fen');if(incomingFen)fen.value=incomingFen;}catch(e){}
function say(s){statusEl.textContent=s;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function scoreText(info){
 if(info.mate!==undefined)return 'M'+info.mate;
 var n=Number(info.cp||0)/100;
 return (n>0?'+':'')+n.toFixed(2);
}
function render(){
 var keys=Object.keys(latest).map(Number).sort(function(a,b){return a-b;});
 if(!keys.length)return;
 lines.innerHTML=keys.map(function(k){
  var x=latest[k],bound=x.lowerbound?' (حد أدنى)':x.upperbound?' (حد أعلى)':'';
  return '<article class="ve-line"><div class="ve-line-top"><span>الخط '+k+' · عمق '+(x.depth||'—')+'</span><span class="ve-score">تقييم المحرك: '+escapeHtml(scoreText(x)+bound)+'</span></div><div class="ve-pv"><span class="ve-kicker">النقلات بترميز UCI</span><br>'+escapeHtml(x.pv||'بانتظار النقلات…')+'</div></article>';
 }).join('');
}
function parseInfo(line){
 var m=line.match(/\bdepth\s+(\d+)/);if(!m)return;
 var x={depth:+m[1]},s=line.match(/\bscore\s+(cp|mate)\s+(-?\d+)/),p=line.match(/\bpv\s+(.+)$/);
 if(s)x[s[1]]=+s[2];
 if(p)x.pv=p[1];
 x.lowerbound=/\blowerbound\b/.test(line);
 x.upperbound=/\bupperbound\b/.test(line);
 var mp=line.match(/\bmultipv\s+(\d+)/),nodes=line.match(/\bnodes\s+(\d+)/),nps=line.match(/\bnps\s+(\d+)/),time=line.match(/\btime\s+(\d+)/);
 if(nodes)x.nodes=+nodes[1];
 if(nps)x.nps=+nps[1];
 if(time)x.time=+time[1];
 var k=mp?+mp[1]:1;
 if(x.pv)latest[k]=x;
 render();
 if(x.nodes||x.nps||x.time){
  meta.textContent='العُقد: '+(x.nodes?x.nodes.toLocaleString('en-US'):'—')+' · سرعة البحث: '+(x.nps?x.nps.toLocaleString('en-US'):'—')+' عقدة/ث · زمن المحرك: '+(x.time!==undefined?(x.time/1000).toFixed(1)+' ث':'—');
 }
}
function onMessage(e){
 var line=typeof e.data==='string'?e.data:String(e.data||'');
 if(line==='uciok'){
  worker.postMessage('setoption name Threads value 1');
  worker.postMessage('setoption name Hash value 64');
  worker.postMessage('isready');
 }else if(line==='readyok'){
  ready=true;
  if(initTimer){clearTimeout(initTimer);initTimer=null;}
  say('المحرك جاهز');
  start.disabled=false;
 }else if(line.indexOf('info depth ')===0){
  parseInfo(line);
  var d=line.match(/\bdepth\s+(\d+)/);
  if(d)progress.textContent='عمق '+d[1];
 }else if(line.indexOf('bestmove ')===0){
  running=false;
  start.disabled=false;
  stop.disabled=true;
  progress.textContent=stoppedByUser?'توقف التحليل':'اكتمل التحليل';
  say(stoppedByUser?'تم إيقاف التحليل.':'اكتمل التحليل.');
  stoppedByUser=false;
  if(resetPending){resetPending=false;applyReset();return;}
  meta.textContent+=' · إجمالي الزمن: '+((Date.now()-startedAt)/1000).toFixed(1)+' ثانية · Stockfish 18 Lite';
 }
}
function failWorker(message){
 if(initTimer){clearTimeout(initTimer);initTimer=null;}
 ready=false;running=false;resetPending=false;start.disabled=true;stop.disabled=true;reset.disabled=false;
 say(message);
 if(worker){try{worker.terminate();}catch(e){}}
 worker=null;
}
function init(){
 if(worker)return;
 try{
  worker=new Worker('sf/stockfish-18-lite-single.js');
  worker.onmessage=onMessage;
  worker.onerror=function(){failWorker('تعذّر تحميل المحرك أو ملف WASM. تحقق من اتصالك ثم أعد تحميل الصفحة.');};
  worker.onmessageerror=function(){failWorker('تعذّرت قراءة رسالة من المحرك. أعد تحميل الصفحة وحاول مجددًا.');};
  worker.postMessage('uci');
  say('جارٍ تهيئة Stockfish 18 Lite…');
  initTimer=setTimeout(function(){
   if(!ready&&worker)failWorker('استغرق تهيئة المحرك أكثر من 30 ثانية. أعد تحميل الصفحة وحاول مجددًا.');
  },30000);
 }catch(e){failWorker('المتصفح لا يدعم تشغيل المحرك داخل Worker.');}
}
function validFen(value){
 var a=String(value||'').trim().split(/\s+/);
 if(a.length!==6)return false;
 var ranks=a[0].split('/');
 if(ranks.length!==8)return false;
 var wk=0,bk=0;
 for(var r=0;r<8;r++){
  var sum=0,rank=ranks[r];
  for(var i=0;i<rank.length;i++){
   var ch=rank.charAt(i);
   if(/[1-8]/.test(ch)){sum+=Number(ch);continue;}
   if(!/[prnbqkPRNBQK]/.test(ch))return false;
   sum++;
   if(ch==='K')wk++;
   if(ch==='k')bk++;
   if((ch==='P'||ch==='p')&&(r===0||r===7))return false;
  }
  if(sum!==8)return false;
 }
 if(wk!==1||bk!==1)return false;
 if(a[1]!=='w'&&a[1]!=='b')return false;
 if(a[2]!=='-'){
  if(!/^[KQkq]+$/.test(a[2])||new Set(a[2]).size!==a[2].length)return false;
 }
 if(a[3]!=='-'&&!new RegExp('^[a-h]'+(a[1]==='w'?'6':'3')+'$').test(a[3]))return false;
 if(!/^\d+$/.test(a[4])||!/^\d+$/.test(a[5])||Number(a[5])<1)return false;
 return true;
}
function run(){
 var f=fen.value.trim();
 if(!validFen(f)){say('صيغة FEN غير مكتملة أو غير صالحة بنيويًا.');return;}
 if(!ready||!worker){say('المحرك لم يصبح جاهزًا بعد.');return;}
 latest={};meta.textContent='جارٍ جمع بيانات البحث…';
 lines.innerHTML='<p class="ve-empty">جارٍ تحليل الموقف…</p>';
 worker.postMessage('setoption name MultiPV value '+Math.max(1,Math.min(5,+multi.value||1)));
 worker.postMessage('position fen '+f);
 worker.postMessage('go depth '+Math.max(1,Math.min(22,+depth.value||12)));
 running=true;stoppedByUser=false;startedAt=Date.now();
 start.disabled=true;stop.disabled=false;progress.textContent='جارٍ البحث';say('تحليل نشط');
}
start.addEventListener('click',run);
stop.addEventListener('click',function(){
 if(worker&&running){stoppedByUser=true;worker.postMessage('stop');stop.disabled=true;progress.textContent='جارٍ إيقاف البحث…';say('جارٍ إيقاف التحليل…');}
});
function applyReset(){
 fen.value=startFen;latest={};
 lines.innerHTML='<p class="ve-empty">ابدأ التحليل لعرض أفضل النقلات والتقييم.</p>';
 progress.textContent='جاهز';meta.textContent='Stockfish 18 Lite · يعمل داخل Web Worker';
 reset.disabled=false;start.disabled=!ready;stop.disabled=true;
 say(ready?'تمت إعادة الوضع الابتدائي.':'المحرك غير جاهز.');
}
reset.addEventListener('click',function(){
 if(worker&&running){
  resetPending=true;stoppedByUser=true;reset.disabled=true;
  worker.postMessage('stop');progress.textContent='جارٍ إيقاف البحث قبل إعادة الضبط…';
  say('جارٍ إنهاء التحليل الحالي بأمان…');return;
 }
 applyReset();
});
$('veBackStudio').addEventListener('click',function(e){
 e.preventDefault();
 window.location.href='/shatranj/encyclopedia/chess-digital-studio.html?fen='+encodeURIComponent(fen.value.trim());
});
start.disabled=true;
if(window.SCEntitlement&&typeof window.SCEntitlement.ready==='function'){
 window.SCEntitlement.ready().then(function(s){
  if(s&&s.isVip){lock.hidden=true;workspace.hidden=false;say('عضوية VIP مفعّلة');init();}
  else{
   lock.hidden=false;workspace.hidden=true;
   if(s&&s.state==='unknown'){
    say('خدمة التحقق غير متاحة');
    if(lockReason)lockReason.textContent='تعذّر الاتصال بخدمة التحقق من العضوية. لن نفتح المحرك دون تأكيد موثوق لاشتراكك.';
   }else{
    say('VIP مطلوب');
    if(lockReason)lockReason.textContent=s&&s.user?'حسابك الحالي لا يظهر اشتراك VIP نشطًا. راجع صفحة الاشتراك.':'سجّل الدخول أولًا، ثم أعد فتح المحرك بعد التحقق من اشتراك VIP.';
   }
  }
 }).catch(function(){lock.hidden=false;workspace.hidden=true;say('تعذّر التحقق من العضوية');});
}else{lock.hidden=false;workspace.hidden=true;say('نظام العضوية غير متاح');}
window.addEventListener('beforeunload',function(){
 if(worker){try{worker.postMessage('quit');worker.terminate();}catch(e){}}
});
})();