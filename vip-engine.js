(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var statusEl=$('veStatus'),lock=$('veLock'),workspace=$('veWorkspace'),lockReason=$('veLockReason');
var start=$('veStart'),stop=$('veStop'),reset=$('veReset'),fen=$('veFen'),depth=$('veDepth'),multi=$('veMulti'),lines=$('veLines'),progress=$('veProgress'),meta=$('veMeta');
var worker=null,ready=false,running=false,uciReady=false,latest={},startedAt=0,initTimer=null;
try{var incomingFen=new URLSearchParams(window.location.search).get('fen');if(incomingFen)fen.value=incomingFen;}catch(e){}
function say(s){statusEl.textContent=s;}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function scoreText(info){if(info.mate!==undefined)return 'M'+info.mate;var n=Number(info.cp||0)/100;return (n>0?'+':'')+n.toFixed(2);}
function render(){
 var keys=Object.keys(latest).map(Number).sort(function(a,b){return a-b;});
 if(!keys.length)return;
 lines.innerHTML=keys.map(function(k){var x=latest[k];return '<article class="ve-line"><div class="ve-line-top"><span>الخط '+k+' · عمق '+(x.depth||'—')+'</span><span class="ve-score">تقييم المحرك: '+escapeHtml(scoreText(x))+'</span></div><div class="ve-pv"><span class="ve-kicker">النقلات بترميز UCI</span><br>'+escapeHtml(x.pv||'بانتظار النقلات…')+'</div></article>';}).join('');
}
function parseInfo(line){
 var m=line.match(/\binfo\s+depth\s+(\d+)/);if(!m)return;
 var x={depth:+m[1]},s=line.match(/\bscore\s+(cp|mate)\s+(-?\d+)/),p=line.match(/\bpv\s+(.+)$/);
 if(s)x[s[1]]=+s[2];if(p)x.pv=p[1];var mp=line.match(/\bmultipv\s+(\d+)/);var k=mp?+mp[1]:1;
 if(x.pv)latest[k]=x;render();
}
function onMessage(e){
 var line=typeof e.data==='string'?e.data:String(e.data||'');
 if(line==='uciok'){uciReady=true;worker.postMessage('setoption name Threads value 1');worker.postMessage('setoption name Hash value 64');worker.postMessage('isready');}
 else if(line==='readyok'){ready=true;if(initTimer){clearTimeout(initTimer);initTimer=null;}say('المحرك جاهز');start.disabled=false;}
 else if(line.indexOf('info depth ')===0){parseInfo(line);var d=line.match(/\bdepth\s+(\d+)/);if(d)progress.textContent='عمق '+d[1];}
 else if(line.indexOf('bestmove ')===0){running=false;start.disabled=false;stop.disabled=true;progress.textContent='اكتمل التحليل';meta.textContent='زمن التحليل: '+((Date.now()-startedAt)/1000).toFixed(1)+' ثانية · Stockfish 18 Lite';}
}
function init(){
 if(worker)return;
 try{worker=new Worker('sf/stockfish-18-lite-single.js');worker.onmessage=onMessage;worker.onerror=function(){if(initTimer){clearTimeout(initTimer);initTimer=null;}ready=false;running=false;start.disabled=true;stop.disabled=true;say('تعذّر تحميل المحرك أو ملف WASM. أعد تحميل الصفحة بعد التحقق من اتصالك.');try{worker.terminate();}catch(e){}worker=null;};worker.postMessage('uci');say('جارٍ تهيئة Stockfish 18 Lite…');initTimer=setTimeout(function(){if(!ready&&worker){say('استغرق تهيئة المحرك أكثر من 30 ثانية. أعد تحميل الصفحة وحاول مجددًا.');try{worker.terminate();}catch(e){}worker=null;ready=false;start.disabled=true;stop.disabled=true;initTimer=null;}},30000);}
 catch(e){say('المتصفح لا يدعم تشغيل المحرك داخل Worker.');}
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
  if(!/^[KQkq]+$/.test(a[2]))return false;
  if(new Set(a[2]).size!==a[2].length)return false;
 }
 if(a[3]!=='-'&&!new RegExp('^[a-h]'+(a[1]==='w'?'6':'3')+'
 if(!/^\d+$/.test(a[4])||!/^\d+$/.test(a[5])||Number(a[5])<1)return false;
 return true;
}
function run(){
 var f=fen.value.trim();if(!validFen(f)){say('صيغة FEN غير مكتملة أو غير صالحة.');return;}
 if(!ready){say('المحرك لم يصبح جاهزًا بعد.');return;}
 latest={};lines.innerHTML='<p class="ve-empty">جارٍ تحليل الموقف…</p>';
 worker.postMessage('stop');worker.postMessage('setoption name MultiPV value '+Math.max(1,Math.min(5,+multi.value||1)));
 worker.postMessage('position fen '+f);worker.postMessage('go depth '+Math.max(1,Math.min(22,+depth.value||12)));
 running=true;startedAt=Date.now();start.disabled=true;stop.disabled=false;progress.textContent='جارٍ البحث';say('تحليل نشط');
}
start.addEventListener('click',run);
stop.addEventListener('click',function(){if(worker&&running)worker.postMessage('stop');running=false;start.disabled=false;stop.disabled=true;progress.textContent='تم الإيقاف';say('تم إيقاف التحليل');});
reset.addEventListener('click',function(){fen.value='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';latest={};lines.innerHTML='<p class="ve-empty">ابدأ التحليل لعرض أفضل النقلات والتقييم.</p>';progress.textContent='جاهز';});
$('veBackStudio').addEventListener('click',function(e){e.preventDefault();window.location.href='/shatranj/encyclopedia/chess-digital-studio.html?fen='+encodeURIComponent(fen.value.trim());});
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
window.addEventListener('beforeunload',function(){if(worker){try{worker.postMessage('quit');worker.terminate();}catch(e){}}});
})();).test(a[3]))return false;
 if(!/^\d+$/.test(a[4])||!/^\d+$/.test(a[5])||Number(a[5])<1)return false;
 return true;
}
function run(){
 var f=fen.value.trim();if(!validFen(f)){say('صيغة FEN غير مكتملة أو غير صالحة.');return;}
 if(!ready){say('المحرك لم يصبح جاهزًا بعد.');return;}
 latest={};lines.innerHTML='<p class="ve-empty">جارٍ تحليل الموقف…</p>';
 worker.postMessage('stop');worker.postMessage('setoption name MultiPV value '+Math.max(1,Math.min(5,+multi.value||1)));
 worker.postMessage('position fen '+f);worker.postMessage('go depth '+Math.max(1,Math.min(22,+depth.value||12)));
 running=true;startedAt=Date.now();start.disabled=true;stop.disabled=false;progress.textContent='جارٍ البحث';say('تحليل نشط');
}
start.addEventListener('click',run);
stop.addEventListener('click',function(){if(worker&&running)worker.postMessage('stop');running=false;start.disabled=false;stop.disabled=true;progress.textContent='تم الإيقاف';say('تم إيقاف التحليل');});
reset.addEventListener('click',function(){fen.value='rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';latest={};lines.innerHTML='<p class="ve-empty">ابدأ التحليل لعرض أفضل النقلات والتقييم.</p>';progress.textContent='جاهز';});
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
window.addEventListener('beforeunload',function(){if(worker){try{worker.postMessage('quit');worker.terminate();}catch(e){}}});
})();