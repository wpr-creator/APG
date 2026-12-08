const {test}=require('node:test');
const assert=require('node:assert/strict');
const dispatch=require('./night-dispatch.js');
const {check}=require('./copy-check.js');

test('work orders arrive during a shift or when a file needs to be handed off',()=>{
  const ticket={arrives:26000,draft:'',sent:false};
  assert.equal(dispatch.ready(ticket,25000),false);
  assert.equal(dispatch.ready(ticket,25000,true),true);
  assert.equal(dispatch.ready(ticket,26000),true);
  assert.equal(dispatch.ready({...ticket,sent:true},26000,true),false);
  assert.equal(new Set(Object.values(dispatch.assignments).map(([,line])=>line)).size,4);
});

test('exact replies clear the handoff and rejected replies retain the draft',()=>{
  const ticket={arrives:26000,draft:'',sent:false};
  const [,expected]=dispatch.assignments.safety;
  const typo=expected.toLowerCase();
  const rejected=dispatch.submit(ticket,expected,typo,check);
  assert.equal(rejected.ok,false);
  assert.equal(rejected.ticket.draft,typo);
  assert.equal(rejected.ticket.sent,false);
  const accepted=dispatch.submit(rejected.ticket,expected,expected,check);
  assert.equal(accepted.ok,true);
  assert.equal(accepted.ticket.draft,'');
  assert.equal(accepted.ticket.sent,true);
});
