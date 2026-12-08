const {test}=require('node:test');
const A=require('node:assert/strict');
const Desk=require('./desk-interruptions.js');

test('a call requires answering and routing to the correct extension',()=>{
  const call=Desk.start('phone',45,1);
  A.equal(Desk.act(call,'route',call.extension).ok,false);
  const answered=Desk.act(call,'answer').fault;
  A.equal(Desk.act(answered,'route','0000').fault,answered);
  A.deepEqual(Desk.act(answered,'route',call.extension),{ok:true,fault:null});
});

test('a jam is saved between stopping, removing the paper and restarting',()=>{
  let fault=Desk.start('printer',54,2);
  A.equal(Desk.act(fault,'resume').ok,false);
  fault=Desk.act(fault,'stop').fault;
  fault=JSON.parse(JSON.stringify(fault));
  A.equal(Desk.act(fault,'resume').ok,false);
  fault=Desk.act(fault,'pull').fault;
  A.deepEqual(Desk.act(fault,'resume'),{ok:true,fault:null});
});
