(function(){
var D=window.TOURN||[],cat='all',q='',y1=0,y2=9999,desc=true,shown=30,STEP=30;
var $=function(i){return document.getElementById(i)};
var EN=(document.documentElement.lang==='en')||/^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
function T(ar,en){return EN?en:ar}
var CL={wc:T('بطولة العالم','World Championship'),cup:T('كأس العالم','World Cup'),ol:T('أولمبياد','Olympiad'),big:T('بطولة كبيرة','Major tournament')};
function norm(s){return String(s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').toLowerCase()}
D.forEach(function(d){d._k=norm([d.n,d.w,d.p,d.s].join(' '))});
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function list(){
 var nq=norm(q.trim());
 var r=D.filter(function(d){return (cat==='all'||d.c===cat)&&d.y>=y1&&d.y<=y2&&(!nq||d._k.indexOf(nq)>=0)});
 if(desc)r=r.slice().reverse();
 return r}
function render(){
 var r=list(),out=[];
 for(var i=0;i<r.length&&i<shown;i++){var d=r[i];
  out.push('<li class="tn-item"><div class="tn-y"><bdi dir="ltr">'+esc(d.ys)+'</bdi><span class="tn-c tn-'+d.c+'">'+CL[d.c]+'</span></div><div class="tn-b"><h3>'+esc(d.n)+'</h3>'+
  '<p class="small muted">'+(d.p?T('المكان: ','Location: ')+esc(d.p)+' · ':'')+T('الفائز: ','Winner: ')+'<b>'+esc(d.w)+'</b></p><p>'+esc(d.s)+'</p><p class="small"><a href="'+esc(d.u)+'" target="_blank" rel="noopener">'+T('المصدر (ويكيبيديا)','Source (Wikipedia)')+'</a></p></div></li>')}
 $('tnList').innerHTML=out.join('')||'<li class="card">'+T('مفيش نتايج بالفلتر ده. جرّب تغيّر الكلمة أو السنين.','No results for this filter. Try a different word or a different range of years.')+'</li>';
 $('tnCount').textContent=T('العدد: ','Count: ')+r.length;
 $('tnMore').hidden=!(r.length>shown);
}
function chipsUpd(){var b=document.querySelectorAll('#tnChips button');for(var i=0;i<b.length;i++){b[i].setAttribute('aria-pressed',b[i].getAttribute('data-c')===cat?'true':'false');b[i].classList.toggle('on',b[i].getAttribute('data-c')===cat)}}
document.addEventListener('click',function(e){
 var t=e.target.closest&&e.target.closest('#tnChips button');
 if(t){cat=t.getAttribute('data-c');shown=STEP;chipsUpd();render()}
 if(e.target.id==='tnMore'){shown+=STEP;render()}
 if(e.target.id==='tnSort'){desc=!desc;e.target.textContent=desc?T('الأحدث الأول','Newest first'):T('الأقدم الأول','Oldest first');shown=STEP;render()}
 if(e.target.id==='tnReset'){cat='all';q='';y1=0;y2=9999;desc=false;shown=STEP;$('tnQ').value='';$('tnY1').value='';$('tnY2').value='';$('tnSort').textContent=T('الأحدث الأول','Newest first');chipsUpd();render()}
});
function inp(){q=$('tnQ').value;y1=parseInt($('tnY1').value,10)||0;y2=parseInt($('tnY2').value,10)||9999;shown=STEP;render()}
['tnQ','tnY1','tnY2'].forEach(function(i){$(i).addEventListener('input',inp)});
chipsUpd();render();
})();
