const {test}=require('node:test'),A=require('node:assert/strict'),M=require('./case.js');
test('all 26 taught terms have a direct definition recall, including the less frequent terms',()=>{const covered=new Set([...Object.values(M.recallSchedule).flat(),...Object.values(M.definitionRooms)]);A.equal(Object.keys(M.concepts).length,26);for(const term of Object.keys(M.concepts))A.ok(covered.has(term),term);for(const [id,terms]of Object.entries(M.recallSchedule)){let s=M.initial(7);s.index=M.rooms.findIndex(r=>r.id===id);for(const term of terms){const q=M.question(s);A.equal(q.term,term);A.equal(q.recall,true);A.equal(q.options.length,3);A.equal(q.options.filter(o=>o.ok).length,1);A.equal(q.options[0].label,M.concepts[term]);s=M.choose(s,0).state;}A.equal(M.question(s).recall,false);}});
test('incorrect definitions cannot advance; correct recall saves independently of the room task',()=>{let s={...M.initial(13),index:1};const original=s;const wrong=M.choose(s,1);A.equal(wrong.ok,false);A.equal(wrong.state.recallProgress,undefined);A.equal(M.advance(wrong.state),wrong.state);const good=M.choose(wrong.state,0);A.equal(good.ok,true);A.equal(good.recall,true);A.equal(good.state.solved.length,0);A.equal(good.state.answers.staff,undefined);A.equal(good.state.recallAnswers['staff:MERIT SYSTEM'],M.concepts['MERIT SYSTEM']);A.equal(original.recallAnswers,undefined);s=JSON.parse(JSON.stringify(good.state));A.equal(M.question(s).term,'POLITICAL PATRONAGE');s=M.choose(s,0).state;A.equal(M.question(s).recall,false);A.equal(M.advance(s),s);s=M.choose(s,0).state;A.deepEqual(s.solved,['staff']);A.equal(M.advance(s).index,2);});
test('old saves keep solved work, unfinished recall and written answers',()=>{
 const old={...M.initial(3),version:1,index:1,solved:['staff'],answers:{staff:'Earlier response'}};
 let s=M.restore(old);

 A.equal(M.question(s).id,'continuity');
 A.equal(s.answers.staff,'Earlier response');
 const completed=M.restore({...old,index:32,solved:[...M.rooms.map(r=>r.id),'coalition','limit','triangleRoute'],
  order:[0,1,2,3,4],orderPassed:true,reflections:{choice:'One',check:'Two'}});
 A.equal(M.finish(completed).ok,true);
 A.deepEqual(completed.reflections,{choice:'One',check:'Two'});
 A.equal(M.finish({...completed,reflections:{choice:'One',check:''}}).ok,true);
 A.equal(M.finish({...completed,reflections:{choice:' ',check:''}}).ok,false);
});
test('definition and room choices retain seeded variety and never reveal the answer in a pre-question exhibit',()=>{const fs=require('node:fs'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');A.match(src,/if\(!question.recall\)renderExhibit/);A.match(src,/doors=r.kind==='doors'&&!q.recall/);A.match(src,/const nextState=meta.recall\?s:M.advance\(s\)/);const orders=new Set();for(let seed=1;seed<20;seed++){const s=M.initial(seed);orders.add(M.options(s).map(o=>o.id).join());A.deepEqual(M.options(s),M.options(JSON.parse(JSON.stringify(s))));}A.ok(orders.size>1);});

test('a missed term comes back in a later relevant office and resumes independently',()=>{
 const answer=(state)=>M.choose(state,M.question(state).options.findIndex(option=>option.ok)).state;
 let state={...M.initial(9),index:1};
 state=M.choose(state,1).state;
 state=answer(state);
 A.equal(M.question(state).term,'POLITICAL PATRONAGE');
 A.equal(M.question(state).adaptive,undefined);
 state=M.advance(answer(answer(state)));
 A.equal(M.question(state).term,'CIVIL SERVICE');
 state=M.advance(answer(state));
 for(const term of ['DEPARTMENT','AGENCY','GOVERNMENT CORPORATION']){
  A.equal(M.question(state).term,term);
  state=answer(state);
 }
 const question=M.question(state);
 A.equal(question.adaptive,true);
 A.equal(question.term,'MERIT SYSTEM');
 A.match(question.line,/Two applicants/);
 A.equal(question.options.length,4);
 A.equal(M.scene(state).art,'mailroom');
 A.equal(M.advance(state),state);
 const wrong=M.choose(state,question.options.findIndex(option=>!option.ok));
 A.equal(wrong.ok,false);
 state=JSON.parse(JSON.stringify(wrong.state));
 A.deepEqual(M.question(state),question);
 state=JSON.parse(JSON.stringify(answer(state)));
 A.deepEqual(state.rechecks,{organization:'MERIT SYSTEM'});
 A.equal(state.recallProgress.organization,3);
 A.equal(M.question(state).id,'organization');
 A.equal(M.question({...state,index:M.rooms.length}),null);
});

test('the office picks the most-missed eligible term and moves on after one follow-up',()=>{
 const index=M.rooms.findIndex(room=>room.id==='funding');
 const initial=M.initial(42);
 const state={
  ...initial,index,solved:M.rooms.slice(0,index).map(room=>room.id),recallProgress:{funding:1},
  attempts:{'law:DELEGATED AUTHORITY':7,'hearingLimit:POWER OF THE PURSE':2,'hearingLimit:AUTHORIZATION':4}
 };
 const question=M.question(state);
 A.equal(question.term,'AUTHORIZATION');
 A.equal(M.question({...state,rechecks:{funding:'AUTHORIZATION'}}).id,'funding');
 A.equal(M.question({...state,attempts:{...state.attempts,'hearingLimit:AUTHORIZATION':1}}).term,'POWER OF THE PURSE');
 A.equal(M.question({...state,attempts:{},solved:[...state.solved,'funding']}).adaptive,undefined);
});

test('repeated mistakes earn a clue and no more than six extra checks',()=>{
 let s=M.initial(17),total=0,adaptive=0;
 while(M.question(s)){
  if(M.rooms[s.index].kind==='triangle')s.triangleSlots=[0,1,2];
  const q=M.question(s);
  const wrong=q.options.findIndex(o=>!o.ok);
  const retry=M.choose(M.choose(s,wrong).state,wrong);
  A.match(retry.reply,/Clue/);
  if(q.adaptive){
   adaptive++;
   A.match(q.line,/Which term fits/);
  }
  s=M.advance(M.choose(retry.state,q.options.findIndex(o=>o.ok)).state);
  total++;
 }
 A.equal(adaptive,6);
 A.equal(total,44);
});
