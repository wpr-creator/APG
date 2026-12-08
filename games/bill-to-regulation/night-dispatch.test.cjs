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

test('email and fax recur while the shift is running and wait states survive reopening',()=>{
  const initial={arrives:26000,draft:'',sent:false};
  const [,line]=dispatch.assignments.water;
  let ticket=dispatch.submit(initial,line,line,check,30000).ticket;
  assert.equal(dispatch.advance(ticket,75999),ticket);
  ticket=dispatch.advance(ticket,76000);
  const order=dispatch.workOrder('water',ticket);
  assert.equal(order.channel,'fax');
  assert.equal(dispatch.fax(ticket,order.extension,'send','1111',76000).ok,false);
  ticket=dispatch.fax(ticket,order.extension,'send',order.extension,76000).ticket;
  assert.equal(ticket.faxPhase,'busy');
  assert.equal(dispatch.advance(ticket,82999).faxPhase,'busy');
  ticket=dispatch.advance(ticket,83000);
  ticket=dispatch.fax(ticket,order.extension,'send',order.extension,83000).ticket;
  assert.equal(ticket.faxPhase,'sending');
  ticket=dispatch.advance(ticket,87500);
  assert.equal(ticket.faxPhase,'receipt');
  ticket=dispatch.fax(ticket,order.extension,'file','',87500).ticket;
  assert.equal(dispatch.workOrder('water',dispatch.advance(ticket,133500)).channel,'email');
  assert.equal(dispatch.advance(ticket,480000),ticket);
});

test('the next fax cycle can be incoming and its cover sheet is fileable after the wait',()=>{
  let ticket={round:3,arrives:0,sent:false,faxPhase:'receiving',faxUntil:4500};
  assert.equal(dispatch.workOrder('safety',ticket).incoming,true);
  ticket=dispatch.advance(ticket,4500);
  assert.equal(ticket.faxPhase,'receipt');
  assert.equal(dispatch.fax(ticket,'0412','file','',4500).ticket.sent,true);
});

test('an understaffed shift can get required outstanding orders in overtime',()=>{
  const ticket={round:1,sent:true,nextArrival:470000};
  assert.equal(dispatch.advance(ticket,490000),ticket);
  assert.equal(dispatch.advance(ticket,490000,true).round,2);
});

test('expired outbox windows preserve the draft and require reconnecting',()=>{
  const line='Route to records.';
  let ticket=dispatch.openReply({draft:'Route to'},1000);
  const check=(expected,given)=>({ok:expected===given});
  const expired=dispatch.submit(ticket,line,line,check,ticket.replyBy);
  assert.equal(expired.expired,true);
  assert.equal(expired.ticket.draft,line);
  ticket=dispatch.reopenReply(expired.ticket,40000);
  assert.equal(ticket.draft,line);
  assert.equal(ticket.replyBy,80000);
  assert.equal(dispatch.submit(ticket,line,line,check,40500).ok,true);
});
