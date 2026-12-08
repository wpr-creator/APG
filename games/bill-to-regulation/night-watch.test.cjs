const {test}=require('node:test');
const assert=require('node:assert/strict');
const watch=require('./night-watch.js');

test('a hall check handles a warning or an approaching visitor without a jump',()=>{
  const start=watch.initial(1000);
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
