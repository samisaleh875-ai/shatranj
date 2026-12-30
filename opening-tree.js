(function(){'use strict';
var C=window.Chess,T=window.OTREE,el=document.getElementById('otBoard');if(!C||!T||!el)return;
var EN=(document.documentElement.getAttribute('data-force-lang')==='en')||((document.documentElement.lang||'').slice(0,2)==='en')||/^\/(?:shatranj\/)?en(\/|$)/.test(location.pathname);
function tx(ar,en){return EN?en:ar;}
var board=new C.Board(el,{silent:true});
var path=[];// array of nodes
function cur(){return path.length?path[path.length-1]:null;}
function kids(){return cur()?cur().k:T;}
function $(i){return document.getElementById(i);}
function num(i){return Math.floor(i/2)+1+(i%2?'...':'.');}
function draw(){
  var n=cur();var pos=C.parseFEN(n?n.fen:C.START);
  var marks={};if(n){marks.lastFrom=n.f;marks.lastTo=n.t;}
  board.render(pos,marks);
  // breadcrumb
  var bc=$('otPath');bc.textContent='';
  var b0=document.createElement('button');b0.type='button';b0.className='btn btn-ghost ot-crumb';b0.textContent=tx('البداية','Start');b0.onclick=function(){path=[];draw();};bc.appendChild(b0);
  path.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.className='btn btn-ghost ot-crumb';b.textContent=num(i)+' '+x.s;b.onclick=function(){path=path.slice(0,i+1);draw();};bc.appendChild(b);});
  // info
  var nm=n&&n.n?n.n:'';
  var name='',idea='';
  for(var i=path.length-1;i>=0;i--){if(path[i].n){name=path[i].n;break;}}
  $('otName').textContent=EN?(n?(num(path.length-1)+' '+n.s):'Choose your first move'):(name||(n?'':'اختار نقلتك الأولى'));
  $('otIdea').textContent=EN?(n?'Follow the line and compare the available replies.': 'Tap a move below to see the idea behind it, and the tree continues with you.'):(n&&n.i?n.i:(n?'':'دوس على نقلة من تحت وشوف الفكرة وراها، والشجرة بتكمّل معاك.'));
  var turn=path.length%2===0?tx('الأبيض','White'):tx('الأسود','Black');
  var ks=kids();var box=$('otNext');box.textContent='';
  if(!ks.length){$('otEnd').hidden=false;$('otEnd').textContent=tx('وصلت لآخر الخط الموجود في الشجرة. جرّب تراجع وتختار فرع تاني.','You have reached the end of this line in the tree. Go back and try another branch.');}
  else{$('otEnd').hidden=true;
    var h=$('otNextH');h.textContent=tx('النقلات المتاحة للـ','Available moves for ')+turn+':';
    ks.forEach(function(k){var b=document.createElement('button');b.type='button';b.className='btn btn-primary ot-next';
      var s=document.createElement('b');s.textContent=num(path.length)+' '+k.s;b.appendChild(s);
      if(k.n && !EN){var sp=document.createElement('span');sp.textContent=k.n;b.appendChild(sp);}
      b.onclick=function(){path.push(k);draw();};box.appendChild(b);});}
  $('otBack').disabled=!path.length;
}
$('otBack').onclick=function(){path.pop();draw();};
$('otReset').onclick=function(){path=[];draw();};
draw();
})();
