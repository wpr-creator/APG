const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('./mundane.js');
test('mundane jobs appear before rare scares and complete through easy repeated actions',()=>{let a=M.initial(0),r=M.tick(a,9000);a=r.s;assert.equal(a.task,'stamp');assert.equal(r.events.some(e=>e.kind==='scare'),false);for(let i=0;i<3;i++)a=M.tap(a,10000).s;assert.equal(a.task,null);assert.deepEqual(a.completed,['stamp']);assert.equal(a.nextTask,65000);});
test('scares are separated by at least ninety active seconds and do not repeat the previous type',()=>{let a=M.initial();let r=M.tick(a,42000,0);a=r.s;assert.equal(a.lastScare,'sam');assert.equal(a.nextScare,132000);r=M.tick(a,50000,.9);assert.equal(r.events.filter(e=>e.kind==='scare').length,0);r=M.tick(a,132000,0);assert.notEqual(r.s.lastScare,'sam');assert.equal(r.s.scares,2);});
test('blocked scheduling does not force a scare or alter case decisions',()=>{let a=M.initial(),r=M.tick(a,100000,.7,true);assert.equal(r.s.scares,0);assert.equal(r.s.task,'stamp');assert.equal('policy' in r.s,false);});
test('all four office routines are available and have no academic answer choices',()=>{assert.deepEqual(Object.keys(M.jobs),['stamp','ribbon','stack','switchboard']);for(const j of Object.values(M.jobs)){assert.ok(j.taps>=3&&j.taps<=5);assert.equal('answers' in j,false);}});
test('office checklists match the saved step counts and reject unrelated actions',()=>{
  for(const [id,job] of Object.entries(M.jobs)){
    assert.equal(M.checklists[id].steps.length,job.taps);
    const active={...M.initial(),task:id};
    assert.equal(M.tap(active,12000,1).s,active);
    assert.equal(M.tap(active,12000,1).wrong,true);
    assert.equal(M.tap(active,12000,0).s.taps,1);
  }
});
