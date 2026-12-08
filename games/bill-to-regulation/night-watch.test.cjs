const {test}=require('node:test');
const assert=require('node:assert/strict');
const watch=require('./night-watch.js');

test('a hall check handles a warning or an approaching visitor without a jump',()=>{
  const initial=watch.initial(1000);
  const start=watch.advance(initial,initial.ambientDue,'tick').state;
  assert.ok(start.due-1000>=40000);
  assert.equal(watch.advance(start,start.due-1,'tick').state,start);
  const alert=watch.advance(start,start.due,'tick');
  assert.equal(alert.cue,'signal');
  assert.equal(watch.advance(alert.state,start.due+50,'check').cue,'cleared');
  const near=watch.advance(alert.state,alert.state.due,'tick');
  assert.equal(near.cue,'near');
  const check=watch.advance(near.state,near.state.due-1,'check');
  assert.equal(check.cue,'cleared');
  assert.equal(watch.advance(check.state,check.state.due-1,'tick').cue,undefined);
});

test('unanswered warnings stage a context-specific encounter without immediately repeating it',()=>{
  let state=watch.advance(watch.initial(0),10,'phone').state;
  state=watch.advance(state,state.due,'tick').state;
  state=watch.advance(state,state.due,'tick').state;
  let event=watch.advance(state,state.due,'tick');
  assert.equal(event.encounter,'eagle');
  state=watch.advance(event.state,event.state.due-1,'phone').state;
  state=watch.advance(state,state.due,'tick').state;
  state=watch.advance(state,state.due,'tick').state;
  event=watch.advance(state,state.due,'tick');
  assert.notEqual(event.encounter,'eagle');
  assert.equal(event.state.phase,'clear');
});

test('ambient sounds and the CRT visit alternate between warnings',()=>{
  const start=watch.initial(0);
  const pipe=watch.advance(start,22000,'tick');
  assert.equal(pipe.encounter,'pipe');
  assert.equal(pipe.state.phase,'clear');
  const warning=watch.advance(pipe.state,41000,'tick');
  const cleared=watch.advance(warning.state,43000,'check');
  const ghost=watch.advance(cleared.state,100000,'tick');
  assert.equal(ghost.encounter,'washington');
  assert.equal(ghost.state.due,cleared.state.due);
});

test('live shifts deal both warning signals and penalize the wrong response',()=>{
  const signals=new Set(),delays=new Set();
  for(let seed=1;seed<=32;seed++){
    const start=watch.initial(0,seed);
    const warning=watch.advance(start,start.due,'tick').state;
    signals.add(warning.response);
    delays.add(start.due);
    const wrong=warning.response==='check'?'reset':'check';
    const miss=watch.advance(warning,start.due+100,wrong);
    assert.equal(miss.cue,'wrong');
    assert.ok(miss.state.due<warning.due);
    assert.equal(watch.advance(miss.state,miss.state.due,'tick').cue,'fault');
    const clear=watch.advance(warning,start.due+100,warning.response);
    assert.equal(clear.cue,'cleared');
    assert.equal(clear.state.phase,'clear');
  }
  assert.deepEqual([...signals].sort(),['check','reset','stop']);
  assert.ok(delays.size>8);
});

test('active desk work advances interruptions and sound-only events span a seeded rotation',()=>{
  const cues=new Set();
  for(let seed=1;seed<=80;seed++){
    const state=watch.initial(0,seed);
    const when=state.due-4000;
    assert.notEqual(watch.advance(state,when,'tick').cue,'signal');
    assert.equal(watch.advance(state,when,'working').cue,'signal');
    const surprise=watch.advance({...state,due:28000,activeRound:1},state.ambientDue,'working');
    assert.equal(surprise.cue,'ambient');
    cues.add(surprise.encounter);
    assert.notEqual(watch.advance({...surprise.state,due:40000},surprise.state.ambientDue,'working').encounter,surprise.encounter);
  }
  assert.deepEqual([...cues].sort(),['deadLine','drawer','fax','footsteps','intercom','paperBurst','pipe','power']);
});


test('supernatural scares require a tense late miss and a cooldown between peaks',()=>{
  const missed={...watch.initial(0,21),phase:'near',response:'check',due:50000,pressure:12};
  const early=watch.advance(missed,50000,'tick');
  assert.equal(early.cue,'fault');
  assert.equal(early.encounter,'drawer');
  const peak=watch.advance({...missed,due:80000},80000,'working');
  assert.equal(peak.cue,'encounter');
  assert.equal(peak.state.pressure,0);
  const repeat=watch.advance({...peak.state,phase:'near',response:'check',due:100000,pressure:12},100000,'tick');
  assert.equal(repeat.cue,'fault');
  const next=watch.advance({...peak.state,phase:'near',response:'check',due:150000,pressure:12},150000,'tick');
  assert.equal(next.cue,'encounter');
  assert.notEqual(next.encounter,peak.encounter);
});


test('playable desk faults alternate and leave ordinary disturbances between them',()=>{
  let state={...watch.initial(0,45),due:200000};
  const sequence=[];
  for(let i=0;i<12;i++){
    const event=watch.advance(state,state.ambientDue,'working');
    sequence.push(event.encounter);
    state=event.state;
  }
  assert.deepEqual(sequence.filter(kind=>kind?.startsWith('desk')),['deskPhone','deskPrinter','deskPower','deskFax','deskIntercom','deskPhone']);
});

test('a desk interruption can run alongside a hall warning and leaves time to respond',()=>{
  const start=watch.initial(0,19);
  const warning=watch.advance(start,5000,'holding');
  assert.equal(warning.cue,'signal');
  assert.equal(warning.state.response,'check');
  assert.equal(warning.state.due,10700);
  const near=watch.advance(warning.state,10700,'holding');
  assert.equal(near.cue,'near');
  assert.equal(watch.advance(near.state,10800,'check').cue,'cleared');
});

test('attentive players still get spaced apparitions throughout a full shift',()=>{
  for(let seed=1;seed<=80;seed++){
    let state=watch.initial(0,seed),events=[];
    for(let now=0;now<480000;now+=250){
      const surprise=watch.surprise(state,now);state=surprise.state;
      if(surprise.cue)events.push({now,type:surprise.encounter});
      const step=watch.advance(state,now,['signal','near'].includes(state.phase)?state.response:'working');state=step.state;
    }
    assert.ok(events.length>=4&&events.length<=7,`seed ${seed}: ${events.length}`);
    assert.ok(events[0].now>=45000&&events[0].now<=65000);
    for(let i=1;i<events.length;i++){assert.ok(events[i].now-events[i-1].now>=55000);assert.notEqual(events[i].type,events[i-1].type);}
    assert.equal(watch.surprise(state,480000).cue,undefined);
  }
});

test('faults cannot starve the apparition clock; saved older shifts migrate safely',()=>{
  let state={...watch.initial(0,12),phase:'clear'};
  state=watch.surprise(state,state.surpriseDue).state;
  const due=state.surpriseDue;
  const held=watch.surprise(state,due);
  assert.equal(held.cue,'encounter');
  const old={...watch.initial(0,15)};delete old.surpriseDue;
  const migrated=watch.surprise(old,200000);
  assert.equal(migrated.cue,undefined);
  assert.ok(migrated.state.surpriseDue>200000);
  const missed={...state,lastScareAt:due-1000};
  assert.equal(watch.surprise(missed,due).cue,undefined);
});
