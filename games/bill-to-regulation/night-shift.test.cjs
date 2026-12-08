const {test}=require('node:test');
const assert=require('node:assert/strict');
const shift=require('./night-shift.js');

test('there is no early ending or empty clock-out at the end of the shift',()=>{
  assert.equal(shift.progress(shift.initial(),shift.length).ready,false);
  const done={...shift.initial(),files:['water:1'],orders:[{channel:'email'},{channel:'fax'},{channel:'email'}],routines:1,lunchDone:true};
  assert.equal(shift.progress(done,shift.length-1).ready,false);
  assert.equal(shift.progress(done,shift.length).ready,true);
  assert.equal(shift.progress({...done,routines:0},shift.length).ready,false);
  assert.equal(shift.progress({...done,orders:[{channel:'email'},{channel:'email'},{channel:'email'}]},shift.length).ready,false);
});

test('a scare can add a report and waiting never closes or resets the day',()=>{
  const day={...shift.initial(),files:['water:1']};
  const incident=shift.encounter(day,'eagle');
  assert.match(incident.incidents[0].note,/Paper cut/);
  assert.deepEqual(incident.files,day.files);
  const id=incident.incidents[0].id;
  const pending=shift.report(incident,id,32000);
  assert.equal(shift.progress(pending,36999).checks.reports,false);
  assert.equal(shift.report(pending,id,36999).incidents[0].filed,false);
  const filed=shift.report(pending,id,37000);
  assert.equal(shift.progress(filed,37000).checks.reports,true);
  assert.equal(filed.closed,false);
});

test('a new shift requires lunch before clock-out',()=>{const day={...shift.initial(),files:['passport:1'],orders:[{channel:'fax'},{channel:'email'},{channel:'email'}],routines:1};assert.equal(shift.progress(day,480000).ready,false);assert.equal(shift.progress({...day,lunchDone:true},480000).ready,true);});
