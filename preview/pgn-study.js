(()=>{"use strict";
const $=id=>document.getElementById(id), C=window.Chess, PL=window.PGNLib;
const symbols={w:{k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"},b:{k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"}};
let game=null,source="",index=0,board=null,loadedGames=[];
const controls=["ps-first","ps-prev","ps-next","ps-last","ps-copy","ps-export","ps-save"];
function say(s,bad=false){$("ps-message").textContent=s;$("ps-message").style.color=bad?"#e9a28e":"var(--sp-cyan)"}
function fenOf(p){const rows=[];for(let r=0;r<8;r++){let line="",empty=0;for(let f=0;f<8;f++){const q=p.b[r*8+f];if(!q){empty++;continue}if(empty){line+=empty;empty=0}line+=q.c==="w"?q.t.toUpperCase():q.t}if(empty)line+=empty;rows.push(line)}return rows.join("/")+" "+p.turn+" "+(p.castling||"-")+" "+(p.ep==null?"-":C.sqName(p.ep))+" "+p.half+" "+p.full}
function render(){if(!game)return;if(reviewBusy)stopReview();if(sfBusy)stopEngine();$("ps-analyze").disabled=false;$("ps-review").disabled=index===0;$("ps-review-all").disabled=false;const p=game.positions[index],root=$("ps-board");root.replaceChildren();for(let r=0;r<8;r++)for(let f=0;f<8;f++){const i=r*8+f,q=p.b[i],sq=document.createElement("div");sq.className="ps-sq "+((r+f)%2===0?"light":"dark");if(index>0){const m=game.moves[index-1];if(m&&(C.sqIndex(m.from)===i||C.sqIndex(m.to)===i))sq.classList.add("last")}sq.textContent=q?symbols[q.c][q.t]:"";root.append(sq)}
$("ps-fen").value=fenOf(p);$("ps-turn").textContent=(p.turn==="w"?"الدور للأبيض":"الدور للأسود")+" · "+(C.inCheck(p)?"كش":"");$("ps-index").textContent=index+" / "+game.moves.length;controls.forEach(id=>$(id).disabled=false);$("ps-first").disabled=index===0;$("ps-prev").disabled=index===0;$("ps-next").disabled=index>=game.moves.length;$("ps-last").disabled=index>=game.moves.length;const buttons=$("ps-move-list").querySelectorAll("button[data-ply]");buttons.forEach(b=>b.classList.toggle("is-current",Number(b.dataset.ply)===index));}
function renderMoves(){const root=$("ps-move-list");root.replaceChildren();for(let i=0;i<game.moves.length;i+=2){const row=document.createElement("div");row.className="ps-move-row";const n=document.createElement("span");n.textContent=(Math.floor(i/2)+1)+".";row.append(n);for(let j=i;j<Math.min(i+2,game.moves.length);j++){const b=document.createElement("button");b.type="button";b.dataset.ply=String(j+1);b.textContent=game.moves[j].san;b.addEventListener("click",()=>{index=j+1;render()});row.append(b)}root.append(row)}}
function applyLoadedGame(entry,selected){if(!entry)return;if(reviewBusy)stopReview();if(sfBusy)stopEngine();game=entry.parsed;source=entry.raw;index=0;batchReport=[];$("ps-batch-results").replaceChildren();$("ps-batch-bar").style.width="0%";renderBatchReport();const t=game.tags||{};$("ps-game-name").textContent=t.Event||"مباراة مستوردة";$("ps-board-title").textContent=(t.Round?"الجولة "+t.Round+" — ":"")+"رقعة المباراة";$("ps-white").textContent=t.White||"غير محدد";$("ps-black").textContent=t.Black||"غير محدد";$("ps-event").textContent=t.Event||"غير محدد";$("ps-result").textContent=game.result||t.Result||"*";$("ps-count").textContent=game.moves.length+" نصف نقلة";renderMoves();render();$("ps-export").disabled=false;$("ps-save").disabled=false;$("ps-copy").disabled=false;$("ps-analyze").disabled=false;$("ps-review").disabled=true;$("ps-review-all").disabled=false;$("ps-batch-stop").disabled=true;$("ps-batch-status").textContent="انتقل إلى مباراة محمّلة لبدء المراجعة الشاملة.";$("ps-review-status").textContent="انتقل إلى نقلة في سجل المباراة لبدء مراجعتها.";$("ps-review-played").textContent="—";$("ps-review-best").textContent="—";$("ps-review-loss").textContent="—";$("ps-review-grade").textContent="—";$("ps-game-select").value=String(selected);say("تم تحميل المباراة "+(selected+1)+" من "+loadedGames.length+". يمكنك التنقل بين "+game.moves.length+" نصف نقلة.")}
function load(){const raw=$("ps-input").value.trim();if(!raw){say("ألصق نص PGN أولًا.",true);return}if(new Blob([raw]).size>1024*1024){say("حجم نص PGN يتجاوز الحد الآمن البالغ ١ ميجابايت؛ قسّم الملف إلى أجزاء أصغر.",true);return}let list;try{list=PL.splitGames(raw)}catch(e){say("تعذر تقسيم ملف PGN.",true);return}if(!list.length){say("لم يتم العثور على مباراة بصيغة PGN.",true);return}const parsed=list.map((text,i)=>{try{return {raw:text,parsed:PL.load(text),sourceIndex:i}}catch(error){return {raw:text,error}}}).filter(x=>x.parsed&&!x.parsed.error&&x.parsed.moves.length);if(!parsed.length){const failed=list.map(x=>{try{return PL.load(x)}catch(e){return {error:"parse"}}})[0];say(failed?.error==="illegal"?"تعذر تفسير النقلة: "+(failed.badSan||"غير معروفة")+" عند الموضع "+failed.badIndex:failed?.error==="fen"?"تعذر تحميل وضعية البداية من FEN.":"لم يتم العثور على مباراة صالحة تحتوي على نقلات.",true);return}loadedGames=parsed;const picker=$("ps-game-select");picker.replaceChildren();parsed.forEach((entry,i)=>{const t=entry.parsed.tags||{},option=document.createElement("option");option.value=String(i);option.textContent=(i+1)+". "+(t.Event||"مباراة")+" — "+(t.White||"الأبيض")+" × "+(t.Black||"الأسود");picker.append(option)});picker.disabled=parsed.length<2;applyLoadedGame(parsed[0],0);if(parsed.length<list.length)say("تم تحميل "+parsed.length+" مباراة صالحة من أصل "+list.length+"؛ تم استبعاد المباريات التي تعذر تحليلها. "+$("ps-message").textContent)}
$("ps-game-select").addEventListener("change",()=>applyLoadedGame(loadedGames[Number($("ps-game-select").value)],Number($("ps-game-select").value)));
$("ps-load").addEventListener("click",load);$("ps-clear").addEventListener("click",()=>{$("ps-input").value="";say("تم مسح النص. المباراة المحمّلة الحالية لم تتغير حتى تحميل مباراة أخرى.")});
$("ps-file").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];if(!f)return;if(f.size>1024*1024){say("حجم الملف يتجاوز ١ ميجابايت.",true);e.target.value="";return}const r=new FileReader();r.onload=()=>{$("ps-input").value=String(r.result||"");say("تمت قراءة الملف. اضغط «تحميل المباراة» للتحقق منه.")};r.onerror=()=>say("تعذرت قراءة الملف.",true);r.readAsText(f);});
$("ps-first").addEventListener("click",()=>{index=0;render()});$("ps-prev").addEventListener("click",()=>{index=Math.max(0,index-1);render()});$("ps-next").addEventListener("click",()=>{index=Math.min(game.moves.length,index+1);render()});$("ps-last").addEventListener("click",()=>{index=game.moves.length;render()});
$("ps-copy").addEventListener("click",async()=>{try{await navigator.clipboard.writeText($("ps-fen").value);say("تم نسخ FEN للوضعية الحالية.")}catch(e){$("ps-fen").focus();$("ps-fen").select();say("حدد النص وانسخه يدويًا.")}});
function download(name,data,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("ps-export").addEventListener("click",()=>download("chess-game.pgn",source,"application/x-chess-pgn;charset=utf-8"));
$("ps-save").addEventListener("click",()=>download("chess-position.fen",$("ps-fen").value+"\n","text/plain;charset=utf-8"));

let sfWorker=null,sfBusy=false,sfReady=false,sfBest=null;
function engineStatus(s){$("ps-engine-status").textContent=s}
function stopEngine(){if(sfWorker){try{sfWorker.postMessage("stop");sfWorker.postMessage("quit")}catch(e){}try{sfWorker.terminate()}catch(e){}sfWorker=null}sfBusy=false;sfReady=false;$("ps-analyze").disabled=!game;$("ps-stop").disabled=true}
function analyzePosition(){if(!game||sfBusy)return;stopEngine();sfBusy=true;sfReady=false;sfBest=null;$("ps-analyze").disabled=true;$("ps-stop").disabled=false;$("ps-score").textContent="…";$("ps-best").textContent="…";$("ps-depth-out").textContent="—";$("ps-pv").textContent="—";engineStatus("جارٍ تشغيل Stockfish 18 Lite وتحميل محرك WebAssembly…");try{const script=new URL("../sf/stockfish-18-lite-single.js",location.href).href;const wasm=new URL("../sf/stockfish-18-lite-single.wasm",location.href).href;const workerUrl=script+"#"+encodeURIComponent(wasm)+",worker";sfWorker=new Worker(workerUrl);sfWorker.onerror=()=>{engineStatus("تعذر تشغيل Stockfish. تحقق من دعم WebAssembly وإمكانية تحميل ملف المحرك.");stopEngine()};sfWorker.onmessage=e=>{const line=String(e.data||"").trim();if(line==="uciok"){sfWorker.postMessage("isready");return}if(line==="readyok"){if(!sfReady){sfReady=true;const fenNow=$("ps-fen").value;sfWorker.postMessage("setoption name Threads value 1");sfWorker.postMessage("setoption name Hash value 32");sfWorker.postMessage("position fen "+fenNow);sfWorker.postMessage("go depth "+$("ps-depth").value);engineStatus("Stockfish يحلل الوضعية الحالية…");}return}if(line.startsWith("info ")){const d=line.match(/\bdepth (\d+)/),sc=line.match(/\bscore (cp|mate) (-?\d+)/),pv=line.match(/\bpv (.+)$/);if(d)$("ps-depth-out").textContent=d[1];if(sc){const n=Number(sc[2]),turn=game.positions[index].turn,whiteScore=turn==="w"?n:-n;$("ps-score").textContent=(sc[1]==="mate"?"M"+(whiteScore>0?"+":"") + whiteScore:(whiteScore>0?"+":"")+(whiteScore/100).toFixed(2))}if(pv)$("ps-pv").textContent=pv[1]}if(line.startsWith("bestmove ")){sfBest=line.split(/\s+/)[1]||"—";$("ps-best").textContent=sfBest;engineStatus("اكتمل تحليل الوضعية عند العمق المتاح. التقييم تقريبي ويتغير باختلاف العمق والوقت.");sfBusy=false;$("ps-analyze").disabled=false;$("ps-stop").disabled=true;try{sfWorker.postMessage("quit")}catch(e){}setTimeout(()=>{if(sfWorker){sfWorker.terminate();sfWorker=null}},300)}}}catch(e){engineStatus("فشل إنشاء عامل Stockfish: "+String(e));stopEngine()}}
$("ps-analyze").addEventListener("click",analyzePosition);$("ps-stop").addEventListener("click",()=>{engineStatus("تم إيقاف التحليل.");stopEngine()});

let reviewWorker=null,reviewBusy=false;
function reviewMove(){
 if(!game||index<1||reviewBusy)return;
 stopReview();if(sfBusy)stopEngine();
 reviewBusy=true;$("ps-review").disabled=true;
 $("ps-review-played").textContent=game.moves[index-1].san;
 $("ps-review-best").textContent="جارٍ الحساب…";$("ps-review-loss").textContent="—";$("ps-review-grade").textContent="—";
 $("ps-review-status").textContent="يحلل المحرك الوضعية السابقة للنقلة…";
 const before=game.positions[index-1],after=game.positions[index],depth=$("ps-depth").value;
 const scoreWhite=(type,n,turn)=>{const v=type==="mate"?(n>0?100000-Math.min(Math.abs(n),99999):-100000+Math.min(Math.abs(n),99999)):n;return turn==="w"?v:-v};
 try{
  const script=new URL("../sf/stockfish-18-lite-single.js",location.href).href,wasm=new URL("../sf/stockfish-18-lite-single.wasm",location.href).href;
  reviewWorker=new Worker(script+"#"+encodeURIComponent(wasm)+",worker");
  let stage=0,vals=[null,null],best="—",failed=false;
  const fail=msg=>{if(failed)return;failed=true;$("ps-review-status").textContent=msg;stopReview()};
  reviewWorker.onerror=()=>fail("تعذر تشغيل المحرك لمراجعة النقلة. تحقق من دعم WebAssembly وتحميل ملفاته.");
  reviewWorker.onmessage=e=>{
   const line=String(e.data||"").trim();
   if(line==="uciok"){reviewWorker.postMessage("isready");return}
   if(line==="readyok"){
    reviewWorker.postMessage("setoption name Threads value 1");
    reviewWorker.postMessage("setoption name Hash value 32");
    reviewWorker.postMessage("position fen "+fenOf(before));
    reviewWorker.postMessage("go depth "+depth);
    return;
   }
   if(line.startsWith("info ")){
    const m=line.match(/\bscore (cp|mate) (-?\d+)/);
    if(m){const n=Number(m[2]);vals[stage]={type:m[1],raw:n,white:scoreWhite(m[1],n,stage===0?before.turn:after.turn)}}
   }
   if(line.startsWith("bestmove ")){
    if(stage===0){
     best=line.split(/\s+/)[1]||"—";stage=1;
     $("ps-review-status").textContent="يحلل المحرك الوضعية الناتجة بعد النقلة…";
     reviewWorker.postMessage("position fen "+fenOf(after));
     reviewWorker.postMessage("go depth "+depth);
    }else{
     if(!vals[0]||!vals[1]){fail("لم يُرجع المحرك تقييمًا صالحًا للوضعيتين؛ لم يتم إصدار تصنيف.");return}
     const mover=before.turn,loss=Math.max(0,mover==="w"?vals[0].white-vals[1].white:vals[1].white-vals[0].white);
     const mateChanged=vals[0].type==="mate"||vals[1].type==="mate";
     const cp=Math.round(loss);
     let grade;
     if(mateChanged)grade=cp>0?"تغيّر تكتيكي حاسم — يحتاج مراجعة":"وضعية تتضمن تهديد مات";
     else grade=cp<=30?"ممتازة / قريبة من الأفضل":cp<=80?"جيدة":cp<=150?"عدم دقة":cp<=300?"خطأ":"خطأ كبير";
     $("ps-review-best").textContent=best+" (UCI)";
     $("ps-review-loss").textContent=mateChanged?"تقييم مات — المقارنة غير خطية":cp+" سنتيبيد";
     $("ps-review-grade").textContent=grade;
     $("ps-review-status").textContent="اكتملت المقارنة عند عمق "+depth+". التقييم تقريبي ومن بحثين منفصلين.";
     stopReview();
    }
   }
  };
 }catch(e){$("ps-review-status").textContent="فشل بدء المراجعة: "+String(e);stopReview()}
}
$("ps-review").addEventListener("click",reviewMove);

let batchActive=false,batchPly=1,batchStage=0,batchValues=[],batchRows=[],batchFailed=false,batchReport=[];
function batchStatus(s){$("ps-batch-status").textContent=s}
function stopReview(){
 const wasBatch=batchActive;
 if(reviewWorker){try{reviewWorker.postMessage("stop");reviewWorker.postMessage("quit")}catch(e){}try{reviewWorker.terminate()}catch(e){}reviewWorker=null}
 reviewBusy=false;batchActive=false;$("ps-review").disabled=!game||index===0;
 $("ps-review-all").disabled=!game;$("ps-batch-stop").disabled=true;
 if(wasBatch)batchStatus("أُلغيت المراجعة بسبب تغيير الوضعية أو بدء إجراء آخر. النتائج المكتملة محفوظة في التقرير.");
}
function addBatchRow(ply,san,best,loss,grade){
 const row=document.createElement("div");row.className="ps-batch-row";
 const n=document.createElement("b");n.textContent=String(ply);
 const m=document.createElement("span");m.textContent=san+" · أفضل: "+best;
 const g=document.createElement("small");g.textContent=grade+" · "+loss;
 row.append(n,m,g);$("ps-batch-results").append(row);
}
function finishBatch(message){batchActive=false;batchStatus(message);stopReview();renderBatchReport()}
function renderBatchReport(){
 const root=$("ps-report-summary");root.replaceChildren();
 const counts={w:{excellent:0,good:0,inaccuracy:0,mistake:0,major:0,mate:0},b:{excellent:0,good:0,inaccuracy:0,mistake:0,major:0,mate:0}};
 batchReport.forEach(x=>{const c=counts[x.side];if(x.mate)c.mate++;else if(x.loss<=30)c.excellent++;else if(x.loss<=80)c.good++;else if(x.loss<=150)c.inaccuracy++;else if(x.loss<=300)c.mistake++;else c.major++});
 const total=batchReport.length;
 const head=document.createElement("p");head.textContent="النقلات المكتملة: "+total+" من "+(game?game.moves.length:0)+" — هذه أرقام إرشادية مبنية على مقارنة بحثين منفصلين.";root.append(head);
 const rated=batchReport.filter(x=>!x.mate),avg=rated.length?Math.round(rated.reduce((sum,x)=>sum+x.loss,0)/rated.length):null,worst=rated.slice().sort((a,b)=>b.loss-a.loss)[0];
 const overall=document.createElement("div");overall.className="ps-report-overall";overall.textContent="متوسط الفقد التقديري: "+(avg===null?"غير متاح":avg+" سنتيبيد")+" · أكبر فقد رقمي: "+(worst?worst.loss+" سنتيبيد في النقلة "+worst.ply+" ("+worst.san+")":"غير متاح");root.append(overall);
 [["الأبيض",counts.w],["الأسود",counts.b]].forEach(([label,c])=>{const box=document.createElement("div");box.className="ps-report-side";const title=document.createElement("b");title.textContent=label;const detail=document.createElement("span");detail.textContent="ممتازة: "+c.excellent+" · جيدة: "+c.good+" · عدم دقة: "+c.inaccuracy+" · خطأ: "+c.mistake+" · خطأ كبير: "+c.major+" · حالات مات: "+c.mate;box.append(title,detail);root.append(box)});
 $("ps-report-export").disabled=!total;$("ps-report-print").disabled=!total;
 const chart=$("ps-performance-chart");chart.replaceChildren();
 const numeric=batchReport.filter(x=>!x.mate);
 if(!numeric.length){const empty=document.createElement("p");empty.textContent="لا توجد تقييمات رقمية مكتملة لعرض المنحنى بعد.";chart.append(empty)}
 else{const max=Math.max(100,...numeric.map(x=>x.loss));numeric.forEach(x=>{const item=document.createElement("div");item.className="ps-performance-item";const label=document.createElement("span");label.textContent=x.ply+" · "+x.san;const track=document.createElement("div");track.className="ps-performance-track";const bar=document.createElement("i");bar.style.width=Math.max(2,Math.min(100,x.loss/max*100))+"%";bar.dataset.level=x.loss>300?"high":x.loss>150?"medium":"low";track.append(bar);const value=document.createElement("b");value.textContent=x.loss+" cp";item.title="النقلة "+x.ply+" — "+x.san+" — "+x.loss+" سنتيبيد";item.append(label,track,value);chart.append(item)})}
 const key=$("ps-key-moves");key.replaceChildren();const heading=document.createElement("b");heading.textContent="أبرز النقلات التي تستحق المراجعة";key.append(heading);
 const worstNumeric=numeric.slice().sort((a,b)=>b.loss-a.loss).slice(0,3);
 if(!worstNumeric.length){const empty=document.createElement("p");empty.textContent="لا توجد نقلات رقمية كافية لاستخراج قائمة.";key.append(empty)}
 worstNumeric.forEach(x=>{const line=document.createElement("p");line.textContent="النقلة "+x.ply+" ("+(x.side==="w"?"الأبيض":"الأسود")+"): "+x.san+" — فقد تقديري "+x.loss+" سنتيبيد؛ الأفضل حسب المحرك: "+x.best;key.append(line)});
}
function exportBatchReport(){if(!batchReport.length)return;const rows=[["ply","side","played_san","best_move_uci","estimated_loss_cp","classification"],...batchReport.map(x=>[x.ply,x.side==="w"?"White":"Black",x.san,x.best,x.mate?"mate":x.loss,x.grade])];const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\r\n");download("chess-game-review.csv","\ufeff"+csv,"text/csv;charset=utf-8")}
$("ps-report-export").addEventListener("click",exportBatchReport);
$("ps-report-print").addEventListener("click",()=>{if(batchReport.length)window.print()});
function reviewAll(){
 if(!game||batchActive||reviewBusy)return;
 if(sfBusy)stopEngine();
 stopReview();batchActive=true;reviewBusy=true;batchPly=1;batchStage=0;batchRows=[];batchValues=[];batchReport=[];batchFailed=false;renderBatchReport();
 $("ps-review").disabled=true;$("ps-review-all").disabled=true;$("ps-batch-results").replaceChildren();$("ps-batch-bar").style.width="0%";
 $("ps-batch-stop").disabled=false;batchStatus("تهيئة المحرك…");
 try{
  const script=new URL("../sf/stockfish-18-lite-single.js",location.href).href,wasm=new URL("../sf/stockfish-18-lite-single.wasm",location.href).href;
  reviewWorker=new Worker(script+"#"+encodeURIComponent(wasm)+",worker");
  const depth=$("ps-depth").value,total=game.moves.length*2;
  const scoreWhite=(type,n,turn)=>{const v=type==="mate"?(n>0?100000-Math.min(Math.abs(n),99999):-100000+Math.min(Math.abs(n),99999)):n;return turn==="w"?v:-v};
  const fail=msg=>{if(batchFailed)return;batchFailed=true;finishBatch(msg)};
  const runStage=()=>{
   const pos=batchStage===0?game.positions[batchPly-1]:game.positions[batchPly];
   reviewWorker.postMessage("position fen "+fenOf(pos));reviewWorker.postMessage("go depth "+depth);
  };
  reviewWorker.onerror=()=>fail("تعذر تشغيل المحرك؛ أُوقفت المراجعة.");
  reviewWorker.onmessage=e=>{
   if(!batchActive)return;
   const line=String(e.data||"").trim();
   if(line==="uciok"){reviewWorker.postMessage("isready");return}
   if(line==="readyok"){reviewWorker.postMessage("setoption name Threads value 1");reviewWorker.postMessage("setoption name Hash value 32");runStage();return}
   if(line.startsWith("info ")){
    const m=line.match(/\bscore (cp|mate) (-?\d+)/);
    if(m){const pos=batchStage===0?game.positions[batchPly-1]:game.positions[batchPly];batchValues[batchStage]={type:m[1],white:scoreWhite(m[1],Number(m[2]),pos.turn)}}
   }
   if(line.startsWith("bestmove ")){
    if(batchStage===0){batchRows[batchPly-1]={best:line.split(/\s+/)[1]||"—"};batchStage=1;runStage();return}
    const before=game.positions[batchPly-1],a=batchValues[0],b=batchValues[1];
    if(!a||!b){fail("لم يرجع المحرك تقييمًا صالحًا عند النقلة "+batchPly+".");return}
    const loss=Math.max(0,before.turn==="w"?a.white-b.white:b.white-a.white),mate=a.type==="mate"||b.type==="mate",cp=Math.round(loss);
    const grade=mate?"تقييم مات / غير خطي":cp<=30?"ممتازة":cp<=80?"جيدة":cp<=150?"عدم دقة":cp<=300?"خطأ":"خطأ كبير";
    const san=game.moves[batchPly-1].san,shownLoss=mate?"تقييم مات":cp+" سنتيبيد";
    batchReport.push({ply:batchPly,side:before.turn,san,best:batchRows[batchPly-1].best,loss:cp,mate,grade});
    addBatchRow(batchPly,san,batchRows[batchPly-1].best,shownLoss,grade);
    const done=batchPly*2;$("ps-batch-bar").style.width=(done/total*100)+"%";
    batchStatus("تمت مراجعة "+batchPly+" من "+game.moves.length+" نقلة كاملة.");
    if(batchPly>=game.moves.length){finishBatch("اكتملت مراجعة "+game.moves.length+" نقلة عند عمق "+depth+". التصنيفات تقريبية.");return}
    batchPly++;batchStage=0;batchValues=[];runStage();
   }
  };
 }catch(e){finishBatch("فشل بدء المراجعة: "+String(e))}
}
$("ps-review-all").addEventListener("click",reviewAll);
$("ps-batch-stop").addEventListener("click",()=>{if(batchActive){$("ps-batch-bar").style.width="";finishBatch("أُوقفت المراجعة بناءً على طلبك. النتائج الظاهرة تخص النقلات التي اكتمل تحليلها فقط.")}});

if(!C||!PL){say("تعذر تحميل محرك الشطرنج أو مكتبة PGN. تحقق من مسارات ملفات المعاينة.",true);return}
try{const journalPGN=sessionStorage.getItem("shatranj-pgn-study-import"),journalPly=Number(sessionStorage.getItem("shatranj-pgn-study-ply")||"0");sessionStorage.removeItem("shatranj-pgn-study-ply");if(journalPGN){sessionStorage.removeItem("shatranj-pgn-study-import");$("ps-input").value=journalPGN;load();if(game&&Number.isInteger(journalPly)&&journalPly>0){index=Math.min(game.moves.length,journalPly);render();}}}catch(e){say("تعذر استعادة المباراة من دفتر الدراسة؛ يمكنك لصق PGN يدويًا.",true)}
})();