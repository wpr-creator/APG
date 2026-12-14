const {test}=require('node:test'),A=require('node:assert/strict');
const M=require('./process.js'),old=require('./case.js'),B=require('./basics.js'),R=require('./route.js');
test('signed bill is context and the first decision belongs to the agency',()=>{
 A.match(M.opening,/Congress passes a bill.*president signs.*agency/);
 A.equal(M.question(M.initial()).term,'DELEGATED AUTHORITY');
 A.deepEqual(M.rooms.map(r=>r.id),['delegation','grant','discretion','choice','rulemaking','draft','proposal','draftLimit','comments','revision','final','binding','practice','training','enforce','remedy','agenda','direction','oversight','testimony','purse','funds','judicial']);
 A.doesNotMatch(JSON.stringify([M.rooms.map(({line,options,speaker})=>[line,options,speaker]),M.report]),/FDA|vape|GSA|compliance monitoring|fine\b|inspection/i);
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
  A.equal(R.markers(s).findIndex(m=>m.state==='current'),6);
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
test('each paired term is followed by a new situation in its own room at the same stage',()=>{
 A.equal(M.rooms.length,23);
 for(let i=0;i<M.rooms.length-1;i+=2){
  const [recall,apply]=M.rooms.slice(i,i+2);
  A.equal(recall.application,false);A.equal(apply.application,true);
  A.equal(recall.term,apply.term);A.equal(recall.stage,apply.stage);
  A.notEqual(recall.art,apply.art);
  if(recall.id==='agenda') A.equal(recall.options[0].label,'Set priorities within the law');
  else A.equal(recall.options[0].label,recall.term);
  A.ok(apply.options[0].reply.includes(recall.term));
 }
});
test('ten-question saves keep their notebook, prior completion and next topic',()=>{
 const state={...M.initial(23),version:3,index:4,solved:['delegation','discretion','draft','proposal']};
 A.equal(M.question(M.restore(state)).id,'comments');
 const notebook=M.restore({...state,index:10,order:[0,1,2,3,4],orderPassed:true,reportOpen:true});
 A.equal(notebook.index,16);A.ok(notebook.reportOpen);
 A.ok(M.restore({...state,index:10,complete:true}).complete);
});
test('direction and oversight follow the process without changing the five-stage sort',()=>{
 const checks=M.rooms.slice(16);
 A.deepEqual(checks.map(r=>r.art),['president','briefing','hearing','water','budget','hearing','court']);
 A.deepEqual(checks.filter(r=>!r.application).map(r=>r.term),['AGENDA','CONGRESSIONAL OVERSIGHT','POWER OF THE PURSE','JUDICIAL REVIEW']);
 A.equal(M.stages.length,5);
 const old={...M.initial(),version:4,index:16,solved:M.rooms.slice(0,16).map(r=>r.id),order:[0,1,2,3,4],orderPassed:true,reportOpen:true,reportWords:M.report.map(r=>r[2])};
 const s=M.restore(old);
 A.equal(M.question(s).id,'agenda');A.equal(M.finish(s).ok,false);
 A.deepEqual(s.reportWords,old.reportWords);
 A.ok(M.restore({...old,complete:true}).complete);
 for(const room of M.rooms){
  A.ok(require('./rooms.js').places[room.art]);
  A.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'assets',room.art+'.webp')));
 }
});
test('the red pin stays on the ribbon at every step and centers on each stop',()=>{
 R.stops.forEach(({start},i)=>A.ok(Math.abs(R.pinPercent({index:start})-100*(i+.5)/R.stops.length)<.001));
 for(let index=0;index<=M.rooms.length;index++)for(const f of [0,1])A.ok(R.pinPercent({index},f)>0&&R.pinPercent({index},f)<100);
});
test('illustrations match what the student is asked to do, including review visits',()=>{
 const scenes=Object.fromEntries(M.rooms.map(r=>[r.id,r.art]));
 for(const [id,art] of Object.entries({discretion:'meeting',choice:'deadline',draft:'research',practice:'training',training:'broadcast',remedy:'factory',revision:'meeting',comments:'public'})) A.equal(scenes[id],art,id);
 for(const [term,art,retry] of [['Implementation','training','training'],['Discretionary Authority','meeting','deadline'],['Enforcement','factory','factory'],['Political Patronage','personnel','personnel']]){
  const i=B.cards.findIndex(row=>row[0]===term);
  A.equal(B.cards[i][1],art);A.equal(B.reviewArt[i],retry);
 }
});

test('the five outline terms appear in sequence after their rooms, with court review before the notebook',()=>{
 A.deepEqual(R.stops.map(x=>x.start),[0,4,8,10,14,16,23]);
 A.deepEqual(M.stages,['DELEGATED AUTHORITY','PROPOSED RULE','PUBLIC COMMENTS','REGULATION & IMPLEMENTATION','ENFORCEMENT']);
 M.stages.forEach((term,i)=>{
  A.equal(R.markers({index:R.stops[i].start})[i].label,(i+1)+'. '+M.stageActions[i]);
  A.equal(R.markers({index:R.stops[i+1].start})[i].label,(i+1)+'. '+term);
 });
 const old={...M.initial(),version:5,index:22,solved:M.rooms.slice(0,22).map(r=>r.id),order:[0,1,2,3,4],orderPassed:true,reportWords:M.report.map(r=>r[2])};
 const s=M.restore(old);
 A.equal(M.question(s).term,'JUDICIAL REVIEW');
 A.ok(!M.finish(s).ok);
 A.ok(M.finish(M.advance(M.choose(s,0).state)).ok);
 A.equal(M.restore({...old,complete:true}).index,M.rooms.length);
});

test('only misplaced slips are flagged and only after all five are placed',()=>{
 A.equal(M.stageNotes.length,M.stages.length);
 A.deepEqual(M.misplaced([2,1,null,3,4]),[]);
 A.deepEqual(M.misplaced([2,1,0,3,4]),[0,2]);
 A.deepEqual(M.misplaced([0,1,2,3,4]),[]);
});

test('the long route follows the lesson from assignment through enforcement, then checks',()=>{
 const groups=[['DELEGATED AUTHORITY','DISCRETIONARY AUTHORITY'],['RULEMAKING','PROPOSED RULE'],['PUBLIC COMMENTS'],['REGULATION','IMPLEMENTATION'],['ENFORCEMENT'],['AGENDA','CONGRESSIONAL OVERSIGHT','POWER OF THE PURSE','JUDICIAL REVIEW']];
 groups.forEach((terms,i)=>A.deepEqual(M.rooms.filter(r=>r.stage===i&&!r.application).map(r=>r.term),terms));
 A.deepEqual(M.report.map(r=>r[0]).filter(Number.isInteger),[0,1,2,3,4]);
 for(const r of M.rooms) A.ok(!require('./rooms.js').view(r).name.toUpperCase().includes(r.term));
});
