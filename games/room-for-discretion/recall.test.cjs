const {test}=require('node:test'),A=require('node:assert/strict'),M=require('./case.js');
test('all 26 taught terms have a direct definition recall, including the less frequent terms',()=>{const covered=new Set([...Object.values(M.recallSchedule).flat(),...Object.values(M.definitionRooms)]);A.equal(Object.keys(M.concepts).length,26);for(const term of Object.keys(M.concepts))A.ok(covered.has(term),term);for(const [id,terms]of Object.entries(M.recallSchedule)){let s=M.initial(7);s.index=M.rooms.findIndex(r=>r.id===id);for(const term of terms){const q=M.question(s);A.equal(q.term,term);A.equal(q.recall,true);A.equal(q.options.length,3);A.equal(q.options.filter(o=>o.ok).length,1);A.equal(q.options[0].label,M.concepts[term]);s=M.choose(s,0).state;}A.equal(M.question(s).recall,false);}});
test('incorrect definitions cannot advance; correct recall saves independently of the room task',()=>{let s=M.initial(13);const original=s;const wrong=M.choose(s,1);A.equal(wrong.ok,false);A.equal(wrong.state.recallProgress,undefined);A.equal(M.advance(wrong.state),wrong.state);const good=M.choose(wrong.state,0);A.equal(good.ok,true);A.equal(good.recall,true);A.equal(good.state.solved.length,0);A.equal(good.state.answers.staff,undefined);A.equal(good.state.recallAnswers['staff:MERIT SYSTEM'],M.concepts['MERIT SYSTEM']);A.equal(original.recallAnswers,undefined);s=JSON.parse(JSON.stringify(good.state));A.equal(M.question(s).term,'POLITICAL PATRONAGE');s=M.choose(s,0).state;A.equal(M.question(s).recall,false);A.equal(M.advance(s),s);s=M.choose(s,0).state;A.deepEqual(s.solved,['staff']);A.equal(M.advance(s).index,1);});
test('older solved visits are preserved and unfinished visits acquire only their remaining definition checks',()=>{const s=M.initial(3);s.solved=['staff'];s.answers.staff='The researcher with the right training.';A.equal(M.question(s).recall,false);A.equal(M.advance(s).index,1);const pending={...s,index:18};A.equal(M.question(pending).term,'APPROPRIATION');A.equal(M.question(pending).recall,true);A.equal(s.index,0);});
test('definition and room choices retain seeded variety and never reveal the answer in a pre-question exhibit',()=>{const fs=require('node:fs'),path=require('node:path'),src=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');A.match(src,/if\(!question.recall\)renderExhibit/);A.match(src,/doors=r.kind==='doors'&&!q.recall/);A.match(src,/const nextState=meta.recall\?s:M.advance\(s\)/);const orders=new Set();for(let seed=1;seed<20;seed++){const s=M.initial(seed);orders.add(M.options(s).map(o=>o.id).join());A.deepEqual(M.options(s),M.options(JSON.parse(JSON.stringify(s))));}A.ok(orders.size>1);});

test('notebook review prioritizes distinct terms from retries and preserves progress on reload',()=>{
 const state={...M.initial(9),index:M.rooms.length,attempts:{
  'staff:MERIT SYSTEM':3,staff:2,'staff:POLITICAL PATRONAGE':2,
  comments:2,'comments:PUBLIC COMMENTS':3,funding:2,law:1
 }};
 const questions=M.reviewQuestions(state);
 A.deepEqual(questions.map(q=>q.term),['MERIT SYSTEM','PUBLIC COMMENTS','POLITICAL PATRONAGE']);
 A.deepEqual(questions,M.reviewQuestions(JSON.parse(JSON.stringify(state))));
 for(const q of questions){
  A.equal(q.line,M.concepts[q.term]);
  A.equal(new Set(q.options).size,4);
  A.ok(q.options.includes(q.term));
 }
 A.equal(M.reviewAnswer(state,'PUBLIC COMMENTS'),null);
 let saved=M.reviewAnswer(state,'MERIT SYSTEM');
 A.deepEqual(saved.reviewedTerms,['MERIT SYSTEM']);
 saved=JSON.parse(JSON.stringify(saved));
 saved=M.reviewAnswer(saved,'PUBLIC COMMENTS');
 saved=M.reviewAnswer(saved,'POLITICAL PATRONAGE');
 A.deepEqual(M.reviewQuestions(saved),[]);
 A.deepEqual(M.reviewQuestions({...state,index:0}),[]);
 A.deepEqual(M.reviewQuestions({...state,complete:true}),[]);
 A.deepEqual(M.reviewQuestions({...M.initial(9),index:M.rooms.length}),[]);
 A.equal(state.reviewedTerms,undefined);
});
