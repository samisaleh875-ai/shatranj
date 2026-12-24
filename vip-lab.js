(function(){
'use strict';

var grid=document.getElementById('vlFeatures');
var selector=document.getElementById('vlLang');
var buttons=[].slice.call(document.querySelectorAll('[data-filter]'));
var cards=grid?[].slice.call(grid.querySelectorAll('[data-kind]')):[];
var languageRequest=0;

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
