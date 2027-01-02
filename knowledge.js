(function(){'use strict';
var KEY='shatranj.knowledge.completed.v1';
var buttons=[].slice.call(document.querySelectorAll('.kn-done[data-stage]'));
var label=document.getElementById('kn-progress-label'),bar=document.getElementById('kn-progress-bar'),reset=document.getElementById('kn-reset');
function read(){try{var v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v.filter(function(n){return Number.isInteger(n)&&n>=1&&n<=6;}):[];}catch(e){return [];}}
function write(v){try{localStorage.setItem(KEY,JSON.stringify(v));return true;}catch(e){return false;}}
function paint(){var done=read();buttons.forEach(function(b){var n=Number(b.getAttribute('data-stage')),yes=done.indexOf(n)!==-1;b.classList.toggle('is-complete',yes);b.setAttribute('aria-pressed',yes?'true':'false');b.textContent=yes?'إلغاء إكمال المرحلة':'علّمت هذه المرحلة مكتملة';});if(label)label.textContent=done.length+' / ٦';if(bar)bar.style.width=(done.length/6*100)+'%';if(bar)bar.parentElement.setAttribute('aria-label','إكمال '+done.length+' من ٦ مراحل');}
buttons.forEach(function(b){b.addEventListener('click',function(){var n=Number(b.getAttribute('data-stage')),v=read(),i=v.indexOf(n);if(i<0)v.push(n);else v.splice(i,1);v.sort();if(!write(v)){window.alert('تعذر الحفظ المحلي. تحقق من إعدادات التخزين في المتصفح.');return;}paint();});});
if(reset)reset.addEventListener('click',function(){if(!window.confirm('هل تريد مسح علامات إكمال المراحل الست؟'))return;try{localStorage.removeItem(KEY);}catch(e){window.alert('تعذر مسح التخزين المحلي.');}paint();});
paint();
})();