const {test}=require('node:test'),A=require('node:assert/strict');
const M=require('./process.js'),old=require('./case.js'),B=require('./basics.js'),R=require('./route.js');
test('signed bill is context and the first decision belongs to the agency',()=>{
 A.match(M.opening,/Congress passes a bill.*president signs.*agency/);
 A.equal(M.question(M.initial()).term,'DELEGATED AUTHORITY');
 A.deepEqual(M.rooms.map(r=>r.id),['delegation','discretion','draft','proposal','comments','revision','final','practice','check','enforce']);
 A.doesNotMatch(JSON.stringify([M.rooms,M.report]),/FDA|vape|GSA|compliance monitoring|fine\b|inspection/i);
});
test('the ribbon and notebook follow the same five steps through mistakes and reloads',()=>{
 for(let seed=1;seed<21;seed++){
  let s=M.initial(seed);
  for(const r of M.rooms){
   A.equal(R.markers(s).findIndex(m=>m.state==='current'),r.stage);
   const choices=M.options(s);
   A.equal(choices.filter(o=>o.ok).length,1);
   s=M.choose(s,choices.find(o=>!o.ok).id).state;
   A.equal(M.advance(s),s);
   s=M.restore(JSON.parse(JSON.stringify(M.choose(s,choices.find(o=>o.ok).id).state)));
   s=M.advance(s);
  }
  A.equal(R.markers(s).findIndex(m=>m.state==='current'),5);
  s.order=[0,1,2,3,4];s.orderPassed=true;
  A.equal(M.finish(s).ok,false);
  M.report.forEach((row,i)=>{s=M.placeWord(s,row[2],i)});
  A.ok(M.finish(s).ok);
  A.ok(B.completedRoutes(M.finish(s).state)['full-case']);
 }
});
test('older reports and completion dates are preserved, partial work resumes in sequence',()=>{
 const oldState={...old.initial(),started:true,solved:['law','staff','continuity'],index:3};
 A.equal(M.question(M.restore(oldState)).id,'discretion');
 const prior={...oldState,complete:true,index:old.rooms.length,reportWords:old.report.map(r=>r[2]),completedRoutes:{'full-case':{completedAt:'first'}}};
 const migrated=M.restore(prior);
 A.ok(migrated.legacyReport&&migrated.complete);
 A.deepEqual(migrated.earlierWork.reportWords,prior.reportWords);
 A.deepEqual(B.completedRoutes(migrated),prior.completedRoutes);
});
