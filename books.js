(function(){
var $=function(i){return document.getElementById(i)};
var sl=$('bkLang'),st=$('bkTop'),sv=$('bkLvl'),q=$('bkQ'),out=$('bkList'),cnt=$('bkCount'),more=$('bkMore'),shown=0,cur=[],STEP=40;
function esc(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var ENTOP={'openings':'Openings','endgames':'Endgames','history':'History','biography/games':'Biographies and games','tactics':'Tactics','strategy':'Strategy','bibliography':'Reference'};
function opt(sel,all,map,key){map=map||{};var c={};BOOKS.forEach(function(b){var v=String(b[key]||'');c[v]=(c[v]||0)+1});var h='<option value="">'+esc(all)+'</option>';Object.keys(c).sort(function(a,b){return c[b]-c[a]}).forEach(function(k){h+='<option value="'+esc(k)+'">'+esc(map[k]||k)+' ('+c[k]+')</option>'});sel.innerHTML=h}
var isEN0=document.documentElement.lang==='en'||document.documentElement.getAttribute('data-force-lang')==='en'||/^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
opt(sl,isEN0?'All languages':'كل اللغات',isEN0?{}:(BK&&BK.lang)||{},'l');opt(st,isEN0?'All topics':'كل المواضيع',isEN0?ENTOP:(BK&&BK.top)||{},'p');opt(sv,isEN0?'All levels':'كل المستويات',isEN0?{beginner:'Beginner',intermediate:'Intermediate',advanced:'Advanced'}:(BK&&BK.lvl)||{},'v');
function safeURL(value){var s=String(value||'').trim();if(!s||/^(?:javascript|data|vbscript):/i.test(s)||s.slice(0,2)==='//')return '';try{var u=new URL(s,location.href);return (u.protocol==='https:'||u.protocol==='http:')?u.href:''}catch(e){return ''}}
function card(b){
var page=safeURL(b.u),file=safeURL(b.f),cover=safeURL(b.cv);var cov=cover?'<img class="bk-cv" src="'+esc(cover)+'" alt="" loading="lazy" decoding="async" width="120" height="160">':'<span class="bk-cv bk-cv-x" aria-hidden="true">📖</span>';
var pg=Number.isFinite(Number(b.pg))&&Number(b.pg)>0?'<span>'+Math.floor(Number(b.pg))+(isEN0?' pages':' صفحة')+'</span>':'';
return '<li class="bk"><a class="bk-thumb" href="'+esc(page||'#')+'" target="_blank" rel="noopener noreferrer" tabindex="-1" aria-hidden="true">'+cov+'</a><div class="bk-body"><h3 class="bk-t"><bdi dir="auto">'+esc(b.t)+'</bdi></h3><p class="bk-m">'+(b.a?'<bdi dir="auto">'+esc(b.a)+'</bdi> · ':'')+'<bdi dir="ltr">'+esc(b.y)+'</bdi> · '+esc(isEN0?(b.l||''):(BK.lang[b.l]||b.l))+(pg?' · '+pg:'')+'</p><p class="bk-tags"><span>'+esc(isEN0?(ENTOP[b.p]||b.p):(BK.top[b.p]||b.p))+'</span><span>'+esc(isEN0?(b.v||''):(BK.lvl[b.v]||b.v))+'</span><em>'+(isEN0?'Automatic category, not reviewed':'تصنيف تلقائي غير مراجع')+'</em></p><p class="bk-l small muted">'+esc(isEN0 && /[\u0600-\u06FF]/.test(b.c||'') ? (((b.u||'').indexOf('gutenberg')>=0?'Project Gutenberg':'Internet Archive')+'. Published in '+b.y+'. Public domain.') : b.c)+'</p><p class="bk-a"><a class="btn btn-primary" href="'+esc(page||'#')+'" target="_blank" rel="noopener noreferrer">'+(isEN0?'Open the book page':'افتح صفحة الكتاب')+'</a> <a class="btn btn-ghost" href="'+esc(file||'#')+'" target="_blank" rel="noopener noreferrer">'+(b.k==='g'?(isEN0?'Download EPUB':'تحميل EPUB'):(isEN0?'Download PDF':'تحميل PDF'))+'</a></p></div></li>'}
var isEN=function(){return document.documentElement.lang==='en'||document.documentElement.getAttribute('data-force-lang')==='en'||/^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname)};
function tname(k){return isEN()?(ENTOP[k]||k):((BK&&BK.top&&BK.top[k])||k)}
var ORDER=['openings','endgames','history','biography/games','tactics','strategy','bibliography'],PER=6;
function arNum(n){if(isEN())return String(n);return String(n).replace(/[0-9]/g,function(c){return '0123456789'[+c]})}
function bookWord(n){if(isEN())return n+' books';if(n>=3&&n<=10)return arNum(n)+' كتب';return arNum(n)+' كتاب'}
function secHead(p,n){return '<li class="bk-sec"><h2>'+esc(tname(p))+' <span class="small muted">('+bookWord(n)+')</span></h2></li>'}
function drawGrouped(){
  /* من غير فلتر: قايمة مقسومة أقسام، كل قسم بعدد كتبه وأول 6 كتب، والباقي بفلتر القسم */
  var groups={};cur.forEach(function(b){var k=b.p||'strategy';(groups[k]=groups[k]||[]).push(b)});
  var keys=ORDER.filter(function(k){return groups[k]}).concat(Object.keys(groups).filter(function(k){return ORDER.indexOf(k)<0}));
  var h='';keys.forEach(function(k){var g=groups[k];h+=secHead(k,g.length);g.slice(0,PER).forEach(function(b){h+=card(b)});
    if(g.length>PER)h+='<li class="bk-more"><button type="button" class="btn btn-ghost bk-seeall" data-t="'+esc(k)+'">'+(isEN()?'See the '+g.length+' books in '+esc(tname(k)):'شوف الـ'+g.length+' كتاب في '+esc(BK.top[k]||k))+'</button></li>'});
  out.innerHTML=h;shown=cur.length;more.hidden=true;
}
function draw(reset){if(reset){out.innerHTML='';shown=0}var n=Math.min(cur.length,shown+STEP),h='';for(var i=shown;i<n;i++)h+=card(cur[i]);out.insertAdjacentHTML('beforeend',h);shown=n;more.hidden=shown>=cur.length}
function workKey(b){return String(b.t||'').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g,'')}
function uniqN(a){var s={},n=0;a.forEach(function(b){var k=workKey(b);if(!s[k]){s[k]=1;n++}});return n}
function countText(w){var t=uniqN(BOOKS),n=BOOKS.length;if(isEN())return (w===t?w+' works':w+' of '+t+' works')+' \u00b7 '+n+' copies';return (w===t?w+' \u0639\u0645\u0644':w+' \u0645\u0646 '+t+' \u0639\u0645\u0644')+' \u00b7 '+n+' \u0646\u0633\u062e\u0629'}
function run(){var L=sl.value,T=st.value,V=sv.value,s=q.value.trim().toLowerCase();cur=BOOKS.filter(function(b){return(!L||b.l===L)&&(!T||b.p===T)&&(!V||b.v===V)&&(!s||(b.t+' '+b.a).toLowerCase().indexOf(s)>=0)});cnt.textContent=countText(uniqN(cur));
  if(!L&&!T&&!V&&!s){drawGrouped();return}
  draw(true)}
[sl,st,sv].forEach(function(e){e.addEventListener('change',run)});q.addEventListener('input',run);more.addEventListener('click',function(){draw(false)});
out.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.bk-seeall');if(!b)return;st.value=b.getAttribute('data-t');run();window.scrollTo({top:out.getBoundingClientRect().top+window.scrollY-70,behavior:'smooth'});});
var _bookQuery=(new URLSearchParams(location.search).get('q')||'').slice(0,180);if(_bookQuery)q.value=_bookQuery;
run();
})();
