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

test('a power dip requires a real reboot before the workstation can be restored',()=>{
  const outage=Desk.start('power',1000,1);
  const boot=Desk.act(outage,'switch',null,1500).fault;
  A.equal(Desk.act(boot,'restore',null,5699).ok,false);
  A.deepEqual(Desk.act(boot,'restore',null,5700),{ok:true,fault:null});
});

test('fax cover sheets must be inspected and sent to their matching tray',()=>{
  const fax=Desk.start('fax',100,1);
  A.equal(Desk.act(fax,'file',fax.tray).ok,false);
  const inspected=Desk.act(fax,'read').fault;
  A.equal(Desk.act(inspected,'file','Records').ok,false);
  A.equal(Desk.act(inspected,'file',fax.tray).fault,null);
});

test('the intercom checks order, preserves partial progress and permits a replay',()=>{
  const first=Desk.start('intercom',100,1);
  let fault=Desk.act(first,'listen').fault;
  A.equal(Desk.act(fault,'readback',first.code[1]).ok,false);
  fault=Desk.act(fault,'readback',first.code[0]).fault;
  A.equal(Desk.act(fault,'repeat').fault.readBack,0);
  fault=Desk.act(fault,'readback',first.code[1]).fault;
  A.deepEqual(Desk.act(fault,'readback',first.code[2]),{ok:true,fault:null});
});
