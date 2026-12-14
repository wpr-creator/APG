const {test}=require('node:test'),A=require('node:assert/strict'),R=require('./rooms.js'),M=require('./case.js');

test('office art supports different speakers and locations',()=>{
 for(const room of M.rooms){
  const view=R.view(room);
  A.ok(view.name);
  A.ok(view.x>10&&view.x<90&&view.y>20&&view.y<80);
 }
 const staff=M.rooms.find(room=>room.id==='staff');
 const researcher=M.rooms.find(room=>room.id==='continuity');
 A.equal(staff.art,researcher.art);
 A.notEqual(R.view(staff).x,R.view(researcher).x);
});

test('older doorway and approach saves resume the pending task in its current office',()=>{
 for(const phase of ['door','approach','ready']){
  const initial={...M.initial(8),index:1};
  const completed=M.choose(initial,0).state;
  const restored=JSON.parse(JSON.stringify({...completed,roomVisit:{id:'staff:POLITICAL PATRONAGE',art:'president',phase}}));
  A.ok(M.validate(restored));
  A.equal(M.scene(restored).art,'personnel');
  A.equal(M.question(restored).term,'POLITICAL PATRONAGE');
  A.equal(restored.recallAnswers['staff:MERIT SYSTEM'],M.concepts['MERIT SYSTEM']);
  A.deepEqual(restored.solved,[]);
 }
});

test('academic terms are uppercase semantic bold without nesting or matching parts of words',()=>{const fs=require('node:fs'),vm=require('node:vm'),src=fs.readFileSync(require('node:path').join(__dirname,'game.js'),'utf8'),start=src.indexOf('const esc='),end=src.indexOf('\nlet audio;');const result=vm.runInNewContext(src.slice(start,end)+`;teach('An agency uses discretionary authority. Regulations need delegated authority. <img>')`);A.equal(result,'An <strong>AGENCY</strong> uses <strong>DISCRETIONARY AUTHORITY</strong>. <strong>REGULATIONS</strong> need <strong>DELEGATED AUTHORITY</strong>. &lt;img&gt;');A.equal(vm.runInNewContext(src.slice(start,end)+`;teach('finely tuned')`),'finely tuned');});
test('triangle partner matching swaps seats, survives restore and gates the concept response',()=>{let s=M.initial(77);s.index=M.rooms.findIndex(r=>r.kind==='triangle');const r=M.rooms[s.index],correct=r.options.findIndex(o=>o.ok);A.equal(M.choose(s,correct).ok,false);s=M.placeTriangle(s,0,1);s=M.placeTriangle(s,1,0);s=M.placeTriangle(s,2,2);A.equal(M.triangleCorrect(s),false);const before=JSON.stringify(s);A.equal(M.placeTriangle(s,-1,1),s);A.equal(JSON.stringify(s),before);s=M.placeTriangle(s,0,0);A.deepEqual(s.triangleSlots,[0,1,2]);s=JSON.parse(JSON.stringify(s));A.equal(M.triangleCorrect(s),true);A.equal(M.choose(s,correct).ok,true);A.equal(M.finish(s).ok,false);});
