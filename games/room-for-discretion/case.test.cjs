const {test}=require('node:test'),A=require('node:assert/strict'),M=require('./case.js');
function played(seed=19){let s=M.initial(seed);s.started=true;for(const r of M.rooms){if(r.kind==='triangle')for(let i=0;i<3;i++)s=M.placeTriangle(s,i,i);let turns=0;while(!s.solved.includes(r.id)){const q=M.question(s),bad=q.options.findIndex(o=>!o.ok),wrong=M.choose(s,bad);A.equal(wrong.ok,false);A.equal(wrong.state.index,s.index);A.equal(wrong.state.solved.length,s.solved.length);A.equal(M.advance(wrong.state),wrong.state);s=wrong.state;const good=M.choose(s,q.options.findIndex(o=>o.ok));A.equal(good.ok,true);s=JSON.parse(JSON.stringify(good.state));A.equal(M.validate(s),true);if(q.recall)A.equal(M.advance(s),s);A.ok(++turns<=5);}s=M.advance(s);}return s;}

test('whole adventure requires each encounter, preserves retries and restores across every room',()=>{for(let seed=1;seed<=32;seed++){const s=played(seed);A.equal(s.index,M.rooms.length);A.equal(s.solved.length,M.rooms.length);A.equal(M.finish(s).ok,false);}});
test('only ordered process and correct report allow final success',()=>{let s=played();s.order=[0,1,3,2,4];s.orderPassed=true;s.reflections={choice:'FDA chose label details within the packaging law.',check:'A committee requested records about the review backlog.'};A.equal(M.finish(s).ok,false);s.order=[0,1,2,3,4];s.orderPassed=false;A.equal(M.finish(s).ok,false);s.orderPassed=true;A.equal(M.finish(s).ok,false);s.reportWords=M.report.map(row=>row[2]);const result=M.finish(s);A.equal(result.ok,true);A.equal(result.state.complete,true);A.deepEqual(result.state.reflections,s.reflections);A.equal(M.finish({...s,solved:s.solved.slice(1)}).ok,false);});
test('all rooms carry visible art, specific feedback, a source and a valid unique answer',()=>{A.equal(new Set(M.rooms.map(r=>r.id)).size,M.rooms.length);for(const r of M.rooms){A.ok(r.art&&r.source&&r.line&&r.term);A.equal(r.options.filter(o=>o.ok).length,1);A.ok(r.options.every(o=>o.reply));}A.ok(new Set(M.rooms.map(r=>r.art)).size>=10);});
test('door/response positions vary deterministically without changing meaning',()=>{const orders=new Set();for(let seed=1;seed<30;seed++){let s=M.initial(seed);const first=M.options(s).map(o=>o.id);A.deepEqual(M.options(s).map(o=>o.id),first);orders.add(first.join());}A.ok(orders.size>1);});
test('institutional checks and influence do not replace the five law-to-action stages',()=>{for(const id of ['law','details','research','proposal','comments','retest','newNotice','final','implementation','dates','inspection','finding','correction','testimony','hearingLimit','funding','president','triangle','network','influence'])A.ok(M.rooms.some(r=>r.id===id));A.equal(M.stages.length,5);});
test('every scene has a shipped raster and every public link uses the new main game',()=>{
 const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..');
 for(const art of new Set(M.rooms.map(r=>r.art)))A.ok(fs.statSync(path.join(__dirname,'assets',art+'.webp')).size>1000);
 for(const name of ['lesson-2-4.html','unit2-synthesis.html','planning/templates/unit2-synthesis.html.template']){const html=fs.readFileSync(path.join(root,name),'utf8');A.match(html,/href="room-for-discretion.html"/);A.ok(!html.includes('href="bill-to-regulation.html"'));}
});
test('review adventure supports account checkpoints and guest play; bonus guard preserved',()=>{
 const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'../..'),game=fs.readFileSync(path.join(__dirname,'game.js'),'utf8'),entry=fs.readFileSync(path.join(root,'room-for-discretion.html'),'utf8');
 A.match(game,/const guest=!progress.account/);A.match(game,/rfd-account-v1/);A.match(game,/rfd-guest-v1/);A.ok(!entry.includes('CLASS CHECK-IN'));A.ok(!entry.includes('launchChoices'));A.ok(!entry.includes('game-completion.js'));A.ok(!game.includes('recordClassroomCompletion'));A.match(entry,/<div id="playChoices">/);
 const old=fs.readFileSync(path.join(root,'games/bill-to-regulation/board-game.js'),'utf8');A.match(old,/if\(!GUEST&&!BONUS&&s.story.node==='end'/);
});

test('five steps connect executive priorities to carrying out a law',()=>{
 A.deepEqual(M.stages,['Pass the law','Draft the rule','Review comments and revise','Apply the final rule','Check and fix violations']);
 const action=id=>M.rooms.find(r=>r.id===id).options.find(o=>o.ok).label;
 A.match(action('details'),/size of the warning/);
 A.match(action('mission'),/online warnings/);
 A.equal(action('finding'),'ENFORCEMENT');
 A.match(action('correction'),/updated label/);
});

test('report terms swap, return, resume and require the five steps',()=>{
 let s=played(),terms=M.report.map(row=>row[2]);
 A.equal(new Set(terms).size,terms.length);
 A.ok(terms.every(term=>M.concepts[term]));
 A.deepEqual(M.report.filter(row=>Number.isInteger(row[0])).map(row=>row[0]),[0,1,2,3,4]);
 terms.forEach((word,i)=>{s=M.placeWord(s,word,i)});
 A.equal(M.finish(s).ok,false);
 s={...s,order:[0,1,2,3,4],orderPassed:true};
 s=M.placeWord(s,terms[1],0);
 A.equal(s.reportWords[1],terms[0]);
 A.equal(M.finish(s).ok,false);
 s=M.placeWord(M.restore(JSON.parse(JSON.stringify(s))),terms[1],1);
 s=M.placeWord(s,terms[1],1);
 A.equal(s.reportWords[1],null);
 A.equal(M.finish(s).ok,false);
 A.equal(M.finish(M.placeWord(s,terms[1],1)).ok,true);
});
