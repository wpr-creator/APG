const {test}=require('node:test'),A=require('node:assert/strict'),M=require('./case.js'),R=require('./rooms.js'),Route=require('./route.js');
function questions(){const list=[];let s=M.initial(105);while(s.index<M.rooms.length){const room=M.rooms[s.index];if(room.kind==='triangle')for(let i=0;i<3;i++)s=M.placeTriangle(s,i,i);while(!s.solved.includes(room.id)){list.push({q:M.question(s),scene:M.scene(s),state:s});s=M.choose(s,M.question(s).options.findIndex(o=>o.ok)).state;}s=M.advance(s);}return list;}
test('recall visits the office responsible for each concept',()=>{
 const route=questions();
 A.equal(route.length,38);
 A.equal(new Set(route.map(item=>item.scene.art)).size,20);
 A.equal(route[0].scene.id,'law');
 A.deepEqual(route.filter(item=>item.q.recall).map(item=>item.scene.art),
 ['legal','personnel','personnel','directory','lab','mailroom','budget','legal','correction']);
 for(const term of Object.keys(M.concepts)) A.ok(R.places[M.recallOffices[term][0]],term);
 const visits=[];
 for(const {scene} of route){
  if(visits.at(-1)?.art!==scene.art)visits.push({art:scene.art,tasks:0});
  visits.at(-1).tasks++;
  A.ok(R.view(scene).name);
 }
 for(const [art,count] of Object.entries({personnel:4,mailroom:1,lab:2,hearing:1,inspection:2,correction:2,meeting:2})){
  A.ok(visits.some(visit=>visit.art===art&&visit.tasks>=count),art);
 }
 A.deepEqual(route.filter(item=>item.scene.kind==='doors').map(item=>item.q.id),['summons','transfer']);
});
test('red-string markers distinguish visited, current, and unfinished notebook',()=>{let previous=-1;for(let index=0;index<=M.rooms.length;index++){const s={...M.initial(2),index},markers=Route.markers(s),position=Route.position(s);A.equal(markers.filter(m=>m.state==='current').length,1);A.ok(position>=previous&&position>=0&&position<=100);previous=position;}A.equal(Route.markers({...M.initial(2),index:M.rooms.length}).at(-1).state,'current');A.ok(Route.markers({...M.initial(2),complete:true}).every(m=>m.state==='done'));});
test('answer length and bold-term cues do not single out correct responses',()=>{const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'game.js'),'utf8'),helpers=src.slice(src.indexOf('const esc='),src.indexOf('\nlet audio;'));const list=questions();let longest=0;for(const {q}of list){const right=q.options.find(o=>o.ok),wrong=q.options.filter(o=>!o.ok);if(right.label.length>Math.max(...wrong.map(o=>o.label.length)))longest++;const marked=q.options.map(o=>vm.runInNewContext(helpers+';teach('+JSON.stringify(o.label)+')').includes('<strong>'));A.ok(!marked[0]||marked.every(Boolean),q.id+' has a bold-only correct answer');}A.ok(longest<=Math.ceil(list.length/3),longest+' uniquely longest correct answers');});

test('red-string pin moves between markers during a short recall exchange',()=>{const s={...M.initial(2),index:2};A.ok(Route.position(s,.5)>Route.position(s));A.ok(Route.position(s,.5)<Route.position({...s,index:3}));});
