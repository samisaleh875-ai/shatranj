// Bounded Swiss-pairing regression fixture.
function swiss(players, priorRounds){const seen=(a,b)=>priorRounds.some(r=>r.some(m=>(m.a===a&&m.b===b)||(m.a===b&&m.b===a)));const priorByes=new Set(priorRounds.flat().filter(m=>m.result==="bye").map(m=>m.a));const byes=players.length%2?players.slice().sort((a,b)=>Number(priorByes.has(a))-Number(priorByes.has(b))):[null];let best=null,score=Infinity;
for(const bye of byes){let bestPairs=null,costBest=Infinity,nodes=0,chosen=[];function walk(rest,cost){if(++nodes>120000||cost>=costBest)return;if(!rest.length){bestPairs=chosen.slice();costBest=cost;return}const a=rest[0],opts=rest.slice(1).sort((x,y)=>Number(seen(a,y))-Number(seen(a,x)));for(const b of opts){chosen.push({a,b,result:"pending"});walk(rest.filter(x=>x!==a&&x!==b),cost+(seen(a,b)?100:0));chosen.pop();if(costBest===0)return}}walk(players.filter(x=>x!==bye),0);if(bestPairs){const s=costBest+(bye&&priorByes.has(bye)?10000:0);if(s<score){score=s;best=bestPairs.concat(bye?[{a:bye,b:null,result:"bye"}]:[])}}if(score===0)break}return best}
const previous=[[{a:"A",b:"B",result:"pending"},{a:"C",b:"D",result:"pending"}]];
const next=swiss(["A","B","C","D"],previous);
if(!next||next.some(m=>m.b&&previous[0].some(p=>(p.a===m.a&&p.b===m.b)||(p.a===m.b&&p.b===m.a))))throw Error("avoidable rematch generated");
const odd=swiss(["A","B","C","D","E"],[[{a:"A",b:null,result:"bye"},{a:"B",b:"C",result:"pending"}]]);
if(!odd||odd.some(m=>m.result==="bye"&&m.a==="A"))throw Error("avoidable repeated bye generated");
console.log("Swiss pairing regression checks passed.");