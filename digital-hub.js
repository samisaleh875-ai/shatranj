(function(){
'use strict';
var root=document.getElementById('digitalHub');
if(!root)return;
var clock=root.querySelector('[data-dh-clock]');
var date=root.querySelector('[data-dh-date]');
var lastDateKey='';
var tabs=Array.prototype.slice.call(root.querySelectorAll('[data-dh-tab]'));
var panels=Array.prototype.slice.call(root.querySelectorAll('[data-dh-panel]'));
var linkRevision=0;
var timer=0;

function buildMiniBoard(){
 var board=root.querySelector('[data-dh-mini-board]');
 if(!board||board.dataset.built==='1')return;
 var rows=[
  ['♜','♞','♝','♛','♚','♝','♞','♜'],
  ['♟','♟','♟','♟','♟','♟','♟','♟'],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['','','','','','','',''],
  ['♙','♙','♙','♙','♙','♙','♙','♙'],
  ['♖','♘','♗','♕','♔','♗','♘','♖']
 ];
 var fragment=document.createDocumentFragment();
 rows.forEach(function(row,r){
  row.forEach(function(piece,c){
   var square=document.createElement('span');
   square.className='dh-square '+((r+c)%2===0?'is-light':'is-dark')+(piece?' is-piece':' is-empty');
   square.textContent=piece;
   square.setAttribute('data-square',String(r*8+c));
   fragment.appendChild(square);
  });
 });
 board.appendChild(fragment);
 board.dataset.built='1';
 var flip=function(){
  var flipped=board.classList.toggle('is-flipped');
  board.setAttribute('aria-pressed',flipped?'true':'false');
  board.setAttribute('aria-label',flipped?'لوحة العرض — الاتجاه الأبيض':'لوحة العرض — الاتجاه الأسود');
 };
 board.setAttribute('role','button');
 board.setAttribute('tabindex','0');
 board.setAttribute('aria-pressed','false');
 board.setAttribute('aria-label','لوحة العرض — الاتجاه الأسود');
 board.setAttribute('title','اضغط لتدوير اتجاه لوحة العرض');
 board.addEventListener('click',flip);
 board.addEventListener('keydown',function(event){
  if(event.key==='Enter'||event.key===' '){event.preventDefault();flip();}
 });
}
function currentLanguage(){
 var forced=document.documentElement.getAttribute('data-force-lang');
 if(forced==='en'||forced==='ar') return forced;
 var doc=(document.documentElement.lang||'').slice(0,2);
 if(doc==='en'||doc==='ar') return doc;
 var path=location.pathname||'/';
 if(path==='/shatranj') path='/';
 else if(path.indexOf('/shatranj/')===0) path=path.slice(9)||'/';
 if(path==='/en'||path.indexOf('/en/')===0) return 'en';
 var code=(window.getLang&&window.getLang())||'ar';
 return /^(ar|en|es)$/.test(code)?code:'ar';
}
function tick(){
 var now=new Date();
 var locale=currentLanguage();
 if(clock){
  try{clock.textContent=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(now);}
  catch(e){clock.textContent=now.toLocaleTimeString();}
 }
 var dateKey=now.getFullYear()+'-'+now.getMonth()+'-'+now.getDate()+'|'+locale;
 if(date&&dateKey!==lastDateKey){
  try{date.textContent=new Intl.DateTimeFormat(locale,{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now);}
  catch(e){date.textContent=now.toLocaleDateString();}
  lastDateKey=dateKey;
 }
}
function startClock(){
 if(!timer){tick();timer=window.setInterval(tick,1000);}
}
function stopClock(){
 if(timer){window.clearInterval(timer);timer=0;}
}
function sitePrefix(){
 var path=location.pathname||'/';
 if(path==='/shatranj'||path.indexOf('/shatranj/')===0)return '/shatranj';
 return '';
}
function stripPrefix(route){
 var prefix=sitePrefix();
 if(!route)return '/';
 if(prefix&&(route===prefix||route.indexOf(prefix+'/')===0))route=route.slice(prefix.length)||'/';
 if(route.charAt(0)!=='/')route='/'+route;
 return route;
}
function localizeLinks(){
 var code=currentLanguage();
 var prefix=sitePrefix();
 ++linkRevision;
 Array.prototype.forEach.call(root.querySelectorAll('[data-dh-route]'),function(link){
  var route=stripPrefix(link.getAttribute('data-dh-route'));
  if(code==='ar'){link.href=prefix+(route==='/'?'/':route);return;}
  link.href=prefix+'/'+code+(route==='/'?'/':route);
 });
 Array.prototype.forEach.call(root.querySelectorAll('[data-dh-lab]'),function(link){
  link.href=prefix+'/'+'vip-lab'+(code==='ar'?'':'?lang='+encodeURIComponent(code));
 });
}
function activate(key,focus){
 var found=tabs.some(function(b){return b.getAttribute('data-dh-tab')===key;});
 if(!found)return;
 tabs.forEach(function(button){
  var on=button.getAttribute('data-dh-tab')===key;
  button.setAttribute('aria-pressed',on?'true':'false');
  button.tabIndex=on?0:-1;
  if(on&&focus)button.focus();
 });
 panels.forEach(function(panel){
  panel.hidden=panel.getAttribute('data-dh-panel')!==key;
 });
}
tabs.forEach(function(button,index){
 button.addEventListener('click',function(){activate(button.getAttribute('data-dh-tab'),false);});
 button.addEventListener('keydown',function(event){
  var next=index;
  if(event.key==='ArrowRight'||event.key==='ArrowDown')next=(index+1)%tabs.length;
  else if(event.key==='ArrowLeft'||event.key==='ArrowUp')next=(index-1+tabs.length)%tabs.length;
  else if(event.key==='Home')next=0;
  else if(event.key==='End')next=tabs.length-1;
  else return;
  event.preventDefault();
  activate(tabs[next].getAttribute('data-dh-tab'),true);
 });
});
buildMiniBoard();
activate('play',false);
localizeLinks();
startClock();
document.addEventListener('visibilitychange',function(){
 if(document.hidden)stopClock();else startClock();
});
if(typeof MutationObserver!=='undefined'){
 var observer=new MutationObserver(function(){
  if(date)lastDateKey='';
  tick();
  localizeLinks();
 });
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
}
window.__dhRelang=function(){if(date)lastDateKey='';tick();localizeLinks();};
})();