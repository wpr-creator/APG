const {test}=require('node:test'), assert=require('node:assert/strict');
const B=require('./basics.js'), M=require('./case.js'), R=require('./rooms.js');
test('18 classroom terms have art, explanations and four balanced choices',()=>{
 assert.equal(new Set(B.cards.map(card=>card[0])).size,18);
 let state=B.start();
 const counts=[0,0,0,0];
 for(const [index,[term,art,prompt,reply]] of B.cards.entries()){
  assert.ok(M.concepts[term.toUpperCase()]&&R.places[art]&&prompt&&reply);
  const choices=B.choices(state);
  assert.equal(new Set(choices).size,4);
  counts[choices.indexOf(index)]++;
  const miss=choices.find(id=>id!==index);
  state=B.answer(B.answer(state,miss),miss);
  assert.equal(state.missed.length,index+1);
  assert.equal(state.answered,false);
  state=B.answer(state,index);
  assert.ok(state.answered);
  const full=M.restore(JSON.parse(JSON.stringify({...M.initial(),basics:state})));
  assert.ok(B.valid(full.basics));
  assert.deepEqual(B.choices(full.basics),choices);
  assert.equal(full.started,false);
  state={...state,index:index+1,answered:false};
 }
 assert.deepEqual(counts.sort(),[4,4,5,5]);
 assert.ok(B.valid(state));
 assert.equal(B.valid({...state,index:19}),false);
});
test('misses come back later in a fresh scenario, including after reopening, at most twice',()=>{
 for(const errors of [[],[2],[15],B.cards.map((_,i)=>i)]){
  let state=B.start(),count=0;
  while(state.index<B.cards.length||state.review!==undefined){
   assert.ok(++count<=20);
   const id=state.review??state.index;
   if(state.review!==undefined){
    assert.ok(state.index-id>=3);
    assert.ok(M.recheckPrompts[B.cards[id][0].toUpperCase()]);
    assert.ok(R.places[B.reviewArt[id]]);
   }
   if(errors.includes(id))state=B.answer(state,B.choices(state).find(n=>n!==id));
   state=JSON.parse(JSON.stringify(B.answer(state,id)));
   assert.ok(B.valid(state));
   state=B.advance(state);
  }
  assert.equal(count,18+Math.min(errors.length,2));
  assert.deepEqual(state.missed,errors);
 }
});

test('route milestones survive restarts and replays, including a final Basics review',()=>{
 const b={...B.start(),index:17,missed:[2],answered:true};
 assert.deepEqual(B.completedRoutes({basics:b}),{});
 const pending=B.advance(b);
 assert.equal(pending.review,2);
 assert.deepEqual(B.completedRoutes({basics:pending}),{});
 const basics=B.answer(pending,2);
 const first=B.completedRoutes({basics},'first');
 assert.deepEqual(first,{basics:{completedAt:'first'}});
 const restart={...M.initial(),basics:B.start(),completedRoutes:first};
 assert.deepEqual(B.completedRoutes(restart),first);
 const both=B.completedRoutes({...restart,complete:true},'second');
 assert.deepEqual(both,{...first,'full-case':{completedAt:'second'}});
 assert.deepEqual(B.completedRoutes({basics,complete:true,completedRoutes:both},'later'),both);
 assert.deepEqual(B.completedRoutes({complete:true}),{'full-case':{completedAt:null}});
});

test('announcement practice uses the recording studio and all review scenes have artwork',()=>{
 const fs=require('node:fs'),path=require('node:path');
 for(const [i,[term,art]] of B.cards.entries()){
  if(['Implementation','Compliance Monitoring','Enforcement','Discretionary Authority'].includes(term))assert.equal(art,'broadcast');
  for(const scene of [art,B.reviewArt[i]])assert.ok(fs.statSync(path.join(__dirname,'assets',scene+'.webp')).size>1000);
 }
});

test('public feedback questions identify a proposal and an invitation to respond',()=>{
 const basic=B.cards.find(([term])=>term==='Public Comments')[2];
 const room=M.rooms.find(r=>r.id==='comments');
 for(const prompt of [basic,room.line,M.recheckPrompts['PUBLIC COMMENTS']]){
  assert.match(prompt,/proposed rule/i);
  assert.match(prompt,/asks|invites/i);
  assert.doesNotMatch(prompt,/public comments/i);
 }
 assert.match(basic,/Regulations\.gov/);
 assert.doesNotMatch(room.speaker,/comment/i);
});

test('examples distinguish the actor, the authority and the action',()=>{
 const prompt=term=>B.cards.find(c=>c[0]===term)[2];
 const room=id=>M.rooms.find(r=>r.id===id);
 assert.match(prompt('Delegated Authority'),/Congress bans/);
 assert.match(prompt('Discretionary Authority'),/GSA free to choose/);
 assert.match(prompt('Appropriation'),/existing.*spend/);
 assert.match(prompt('Authorization'),/creating.*program/);
 assert.match(prompt('Power of the Purse'),/power.*Congress/i);
 assert.match(prompt('Compliance Monitoring'),/check whether/);
 assert.match(prompt('Enforcement'),/confirms.*orders/);
 assert.match(room('staff').line,/reward/);
 assert.equal(room('staff').term,'POLITICAL PATRONAGE');
 for(const term of Object.keys(M.concepts))assert.ok(M.recheckPrompts[term]?.endsWith('?'),term);
});
