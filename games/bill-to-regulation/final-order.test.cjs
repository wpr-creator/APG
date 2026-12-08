const {test}=require('node:test');
const assert=require('node:assert/strict');
const F=require('./final-order.js');
test('the evidence tray is alphabetical while the answer remains chronological',()=>{
  const state={story:{node:'end',case:{penalty:null}},finalOrderRequired:true};
  assert.deepEqual(F.alphabetical(state),[5,0,3,4,1,2,6]);
  assert.deepEqual(F.sequence(state),[6,0,1,2,3,4,5]);
  assert.equal(F.correct(F.alphabetical(state),state),false);
  state.story.case.penalty={paid:true};
  assert.deepEqual(F.alphabetical(state),[7,5,0,3,4,1,2,6]);
  assert.equal(F.correct(F.sequence(state),state),true);
});
test('the completion reward stays behind the notebook success gate',()=>{
  const state={story:{node:'end',case:{}},finalOrderRequired:true,certificateAcknowledged:true};
  assert.equal(F.pending(state),true);
  state.finalOrderPassed=true;
  assert.equal(F.pending(state),false);
});
test('cards can be placed in any numbered tray and swapped without moving other trays',()=>{
  const state={story:{case:{penalty:{paid:true}}},finalOrder:[]};
  state.finalOrder=F.place(state,6,3);
  assert.equal(state.finalOrder[3],6);assert.equal(state.finalOrder[0],null);
  state.finalOrder=F.place(state,0,0);
  state.finalOrder=F.place(state,6,0);
  assert.equal(state.finalOrder[0],6);assert.equal(state.finalOrder[3],0);
  state.finalOrder=F.remove(state,0);
  assert.equal(state.finalOrder[3],null);assert.equal(state.finalOrder[0],6);
  state.finalOrder=F.place(state,1);
  assert.equal(state.finalOrder[1],1);
  assert.equal(F.correct(state.finalOrder,state),false);
});
