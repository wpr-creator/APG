const {test}=require('node:test'),A=require('node:assert/strict'),M=require('./case.js'),fs=require('node:fs'),path=require('node:path');
test('both modes skip the hallway and old arrivals retain the first decision',()=>{
 const game=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
 A.doesNotMatch(game,/showJourney|journeyKnob|journeyPath/);
 A.match(game,/delete s.arrival/);
 for(const arrival of ['entry','long','near','office','inside']){
  const state=M.restore({...M.initial(14),arrival,started:true});
  A.equal(M.scene(state).id,'law');
  A.ok(M.question(state).options.length>1);
 }
});
test('every remaining door asks a graded question',()=>{
 const doors=M.rooms.filter(r=>r.kind==='doors');
 A.equal(doors.length,2);
 for(const room of doors){
  A.ok(room.term&&room.line&&room.options.length>1);
  A.equal(room.options.filter(o=>o.ok).length,1);
 }
});
