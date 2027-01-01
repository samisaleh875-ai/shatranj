#!/usr/bin/env node
/**
 * Isolated runtime smoke tests for the three learner-data pages.
 * No browser profile, real learner data, network, or repository writes are used.
 */
import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";

const root=process.cwd();
const cases=[
 {html:"preview/learner-data-center.html",js:"preview/learner-data-center.js",name:"backup-center"},
 {html:"preview/data-audit.html",js:"preview/data-audit.js",name:"data-audit"},
 {html:"preview/learner-activity.html",js:"preview/learner-activity.js",name:"activity-journey"}
];
const keys=[
 "shatranj-course-lab-done-v1","shatranj-assessment-history-v1",
 "shatranj-practice-history-v1","shatranj-game-review-notes-v1",
 "shatranj-coach-plan-v1","shatranj-spaced-review-v1",
 "shatranj-study-journal-v1","shatranj.preview.study-planner.v1"
];
const fixture=new Map([
 [keys[0],JSON.stringify(["lesson-1","lesson-2"])],
 [keys[1],JSON.stringify([{id:"a1",completedAt:"2026-12-29T10:00:00Z",percent:80}])],
 [keys[2],JSON.stringify([{id:"p1",createdAt:"2026-12-29T11:00:00Z",percent:70}])],
 [keys[3],JSON.stringify([{id:"r1",reviewedAt:"2026-12-29T12:00:00Z",category:"tactics"}])],
 [keys[4],JSON.stringify({days:[{title:"اليوم الأول",activities:[{id:"c1",done:true,completedAt:"2026-12-29T13:00:00Z"}]}]})],
 [keys[5],JSON.stringify([{id:"v1",lessonTitle:"درس تجريبي",dueAt:"2026-12-29T14:00:00Z"}])],
 [keys[6],JSON.stringify([{id:"j1",createdAt:"2026-12-29T15:00:00Z",title:"مباراة تجريبية",moves:24}])],
 [keys[7],JSON.stringify({week:"demo"})]
]);
const initial=new Map(fixture);
const results=[];
for(const item of cases){
 const html=fs.readFileSync(item.html,"utf8"),source=fs.readFileSync(item.js,"utf8");
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
 const handlers=new Map();
 const makeElement=id=>({id,value:"all",innerHTML:"",textContent:"",hidden:true,files:[],addEventListener(type,fn){handlers.set(id+":"+type,fn)},remove(){},click(){}});
 const elements=new Map(ids.map(id=>[id,makeElement(id)]));
 const document={getElementById(id){if(!elements.has(id))elements.set(id,makeElement(id));return elements.get(id)},createElement(){return {click(){},remove(){},style:{}}},body:{append(){},appendChild(){}}};
 let allowWrites=false,failOnceKey=null,failedOnce=false;
 const storage={getItem(k){return fixture.has(k)?fixture.get(k):null},setItem(k,v){if(!allowWrites)throw Error("unexpected storage write");if(k===failOnceKey&&!failedOnce){failedOnce=true;throw Error("synthetic quota failure")}fixture.set(k,String(v))},removeItem(k){if(!allowWrites)throw Error("unexpected storage removal");fixture.delete(k)}};
 const context={document,localStorage:storage,Blob,Date,URL:{createObjectURL(){return "blob:test"},revokeObjectURL(){}},setTimeout(){},console,TextEncoder,TextDecoder,Map,Set,JSON,Math,Number,String,Array,Object,RegExp,Error};
 vm.runInNewContext(source,context,{filename:item.js,timeout:1500});
 assert.deepEqual([...fixture], [...initial], item.name+" mutated localStorage during startup");
 if(item.name==="backup-center"){
   const backup={format:"shatranj-learner-data-center",version:1,stores:keys.map((key,i)=>({key,raw:i===0?JSON.stringify(["restored-lesson"]):fixture.get(key)}))};
   const changed=handlers.get("ldc-file:change");
   const restore=handlers.get("ldc-restore:click");
   const cancel=handlers.get("ldc-cancel:click");
   assert.equal(typeof changed,"function","backup file input handler missing");
   assert.equal(typeof restore,"function","restore handler missing");
   assert.equal(typeof cancel,"function","cancel handler missing");
   await changed({target:{files:[{size:JSON.stringify(backup).length,text:async()=>JSON.stringify(backup)}]}});
   assert.equal(elements.get("ldc-preview").hidden,false,"valid backup preview should open");
   assert.equal(fixture.get(keys[0]),initial.get(keys[0]),"preview must not mutate storage");
   cancel();
   assert.equal(elements.get("ldc-preview").hidden,true,"cancel should close preview");
   assert.deepEqual([...fixture],[...initial],"cancel must not mutate storage");
   results.push({name:"backup-preview-cancel",status:"PASS"});
   const malformed={...backup,stores:backup.stores.slice(1)};
   await changed({target:{files:[{size:JSON.stringify(malformed).length,text:async()=>JSON.stringify(malformed)}]}});
   assert.equal(elements.get("ldc-preview").hidden,true,"incomplete backup must not open preview");
   assert.deepEqual([...fixture],[...initial],"invalid backup must not mutate storage");
   results.push({name:"backup-reject-incomplete-file",status:"PASS"});
  await changed({target:{files:[{size:8,text:async()=>"not-json"}]}});
  assert.equal(elements.get("ldc-preview").hidden,true,"corrupt JSON must not open preview");
  assert.deepEqual([...fixture],[...initial],"corrupt JSON must not mutate storage");
  assert.match(elements.get("ldc-restore-status").textContent,/تعذر اعتماد النسخة/,"corrupt JSON should explain rejection");
  results.push({name:"backup-reject-corrupt-json",status:"PASS"});
  const duplicate={...backup,stores:[...backup.stores.slice(0,7),backup.stores[0]]};
  await changed({target:{files:[{size:JSON.stringify(duplicate).length,text:async()=>JSON.stringify(duplicate)}]}});
  assert.equal(elements.get("ldc-preview").hidden,true,"duplicate keys must not open preview");
  assert.deepEqual([...fixture],[...initial],"duplicate keys must not mutate storage");
  results.push({name:"backup-reject-duplicate-key",status:"PASS"});
   await changed({target:{files:[{size:JSON.stringify(backup).length,text:async()=>JSON.stringify(backup)}]}});
   allowWrites=true;
   restore();
   allowWrites=false;
   assert.equal(JSON.parse(fixture.get(keys[0]))[0],"restored-lesson","restore should apply validated data");
   assert.equal(elements.get("ldc-preview").hidden,true,"successful restore should close preview");
   results.push({name:"backup-import-restore",status:"PASS",changedKeys:1});
   for(const [key,value] of initial)fixture.set(key,value);
   await changed({target:{files:[{size:JSON.stringify(backup).length,text:async()=>JSON.stringify(backup)}]}});
   failOnceKey=keys[1];failedOnce=false;allowWrites=true;
   restore();
   allowWrites=false;failOnceKey=null;
   assert.equal(failedOnce,true,"synthetic storage failure should be triggered");
   assert.deepEqual([...fixture],[...initial],"failed restore should roll back every original key");
   assert.match(elements.get("ldc-restore-status").textContent,/تم التراجع عن التغييرات/,"rollback success should be reported");
   results.push({name:"backup-restore-rollback",status:"PASS"});

   for(const [key,value] of initial)fixture.set(key,value);
 }
 results.push({name:item.name,status:"PASS",htmlIds:ids.length,scriptBytes:source.length});
}
console.log(JSON.stringify({suite:"SHAT-PRV-001 learner tools isolated runtime smoke",fixture:"synthetic data only",results,storageUnchanged:true},null,2));
