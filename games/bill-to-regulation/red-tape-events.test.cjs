const {test}=require('node:test'),A=require('node:assert/strict'),B=require('./process-board.js'),E=require('./red-tape-events.js'),P=require('./office-puzzles.js');
const tick=(s,p={})=>B.apply(s,'tick',{ms:250,visible:true,active:true,...p}).s;
test('effective date clock cannot be clicked through and pauses outside the game',()=>{let s=B.initial(12,2);s.story.node='funding';s.story.case.rule={deadline:24};s.pos=s.target=20;E.start(s,'adoption');A.equal(s.redTapeEvent.id,'midnight');const duration=B.progress(s).durationMs;A.ok(duration>=90000&&duration<=150000);A.equal(B.apply(s,'resolve',{action:'continue'}).ok,false);A.equal(B.apply(s,'puzzle',{}).ok,false);s=tick(s,{ms:100000});A.equal(B.progress(s).elapsed,250);s=tick(s,{visible:false});A.equal(B.progress(s).elapsed,250);s=tick(s,{active:false});A.equal(B.progress(s).elapsed,250);s=JSON.parse(JSON.stringify(s));while(!B.ready(s))s=tick(s);A.equal(B.progress(s).elapsed,duration);const result=B.apply(s,'resolve',{action:'anything'});A.equal(result.ok,true);s=result.s;A.equal(s.story.node,'funding');A.equal(s.redTapeEvent,undefined);A.equal(s.story.case.rule.deadline,24);A.equal(s.redTapeHistory[0].id,'midnight');A.equal(E.next(s,'adoption'),null);});
test('setbacks vary, return to affected work, retain the policy, and have a finite limit',()=>{const profiles=new Set(),waits=new Set();for(let seed=1;seed<=100;seed++){let s=B.initial(seed,2);s.story.case.rule={deadline:18,conditions:'wet'};const rule=JSON.stringify(s.story.case.rule),profile=[];for(const [node,pos]of [['scope',11],['implementation',23],['inspection',26]]){s.story.node=node;s.pos=s.target=pos;E.start(s,'previous');if(s.redTapeEvent){const e=s.redTapeEvent;profile.push(e.id);A.ok(e.pos<pos);A.ok(e.why&&e.changed);A.equal(B.apply(s,'resolve',{action:'continue'}).ok,false);A.deepEqual(P.view(JSON.parse(JSON.stringify(s))),P.view(s));E.finish(s);A.equal(s.pos,pos);A.equal(JSON.stringify(s.story.case.rule),rule);}}A.ok(profile.length<=2);profiles.add(profile.join('|'));s.story.node='funding';const clock=E.next(s,'adoption');waits.add(clock.task.durationMs);}A.ok(profiles.size>=5);A.ok(waits.size>=50);});

test('fresh runs keep the effective-date wait without a multi-minute idle screen',()=>{
  const s={...B.initial(25,2),variedRun:true};
  s.story.node='funding';
  s.story.case.rule={deadline:24};
  const event=E.next(s,'adoption');
  A.ok(event.task.durationMs>=38000&&event.task.durationMs<=58000);
  A.match(event.changed,/24-month deadline/);
});
