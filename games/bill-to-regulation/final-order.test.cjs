const {test}=require('node:test');
const assert=require('node:assert/strict');
const F=require('./final-order.js');
test('the evidence tray is alphabetical while the answer remains chronological',()=>{
  const state={story:{node:'end',case:{penalty:null}},finalOrderRequired:true};
  assert.deepEqual(F.alphabetical(state),[5,1,3,2,0]);
  assert.deepEqual(F.sequence(state),[0,1,2,3,5]);
  assert.equal(F.correct(F.alphabetical(state),state),false);
  state.story.case.penalty={paid:true};
  assert.deepEqual(F.alphabetical(state),[5,1,3,2,0]);
  assert.equal(F.correct(F.sequence(state),state),true);
});
test('the completion reward stays behind the notebook success gate',()=>{
  const state={story:{node:'end',case:{}},finalOrderRequired:true,certificateAcknowledged:true};
  assert.equal(F.pending(state),true);
  state.finalOrderPassed=true;
  assert.equal(F.pending(state),false);
});
test('cards can be placed in any numbered tray and swapped without moving other trays',()=>{
  const state={story:{case:{penalty:{paid:true}}},finalOrder:[],finalOrderVersion:2};
  state.finalOrder=F.place(state,5,3);
  assert.equal(state.finalOrder[3],5);assert.equal(state.finalOrder[0],null);
  state.finalOrder=F.place(state,0,0);
  state.finalOrder=F.place(state,5,0);
  assert.equal(state.finalOrder[0],5);assert.equal(state.finalOrder[3],0);
  state.finalOrder=F.remove(state,0);
  assert.equal(state.finalOrder[3],null);assert.equal(state.finalOrder[0],5);
  state.finalOrder=F.place(state,1);
  assert.equal(state.finalOrder[1],1);
  assert.equal(F.correct(state.finalOrder,state),false);
});

test('legacy notebooks group final publication/implementation and fines without erasing case progress',()=>{
 const s={story:{node:'end',case:{penalty:{paid:true}}},finalOrder:[6,0,1,2,3,4,5,7],finalOrderRequired:true};
 assert.deepEqual(F.slots(s),[0,1,2,3,5]);assert.equal(F.correct(F.slots(s),s),true);
 assert.equal(F.sequence(s).length,5);s.story.case.penalty=null;assert.equal(F.sequence(s).length,5);
 s.finalOrderPassed=true;assert.equal(F.pending(s),false);
 assert.equal(F.steps[4],null);assert.match(F.steps[5][2],/only when justified/);
});
