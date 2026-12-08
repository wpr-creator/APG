const {test}=require('node:test'),A=require('node:assert/strict'),B=require('./process-board.js'),P=require('./office-puzzles.js'),L=require('./vape-story.js');
function clerical(s){const a=require('./process-work.js').task(s);if(a)s.work[a.key]={count:a.total,done:true,filed:a.items.map(i=>i.id)};return s;}
function go(s,t,p={}){const r=B.apply(s,t,p);A.equal(r.ok,true,t+': '+r.message);return r.s;}
function solve(s,sorters){for(let i=0;i<1600&&!B.ready(s);i++){if(s.pendingRecap){s=go(s,'finishRecap');continue;}if(require('./section-cards.js').needsIntro(s)){s=go(s,'openSection');continue;}if(s.edition===2&&s.story.node==='problem'&&!s.problemStatistic){s=go(s,'enterStatistic',{value:'5.2%'});continue;}if(s.edition===2&&s.story.node==='congress'&&!s.fundingBranch){s=go(s,'fundingBranch',{branch:'legislative'});continue;}if(B.workReady(s)){s=go(s,'tick',{ms:250,visible:true,active:true});continue;}const a=B.progress(s);if(a.kind==='collate')sorters?.add(a.key);if(a.office){const d=B.puzzleDetails(s);if(a.kind==='chaos'){const C=require('./office-chaos.js'),step=require('./chaos-test-helper.cjs'),w=a.windows.find(w=>!w.done&&w.availableAt<=a.elapsed&&!w.busyMs);s=w?go(s,'puzzle',{window:w.id,...step(s,w)}):go(s,'tick',{ms:250,visible:true,active:true});}else if(a.kind==='signal'){s=go(s,'puzzle',{position:a.target,angle:a.angle});s=go(s,'tick',{ms:250,visible:true,active:true});}else if(a.kind==='captcha'){s=go(s,'puzzle',d.unreadable?{refresh:true}:{text:d.code});}else if(a.kind==='ring'){s=go(s,'puzzle',a.count===0?{action:'answer'}:{code:a.code});}else if(a.kind==='password'){const rest=a.digitSum-8,extra=rest>9?'9'+(rest-9):String(rest);s=go(s,'puzzle',{text:'FDAFY26'+extra+'--docketabcdef!'});}else if(a.kind==='process'){const paper=a.items.find(i=>!(a.filed||[]).includes(i.id));s=go(s,'puzzle',a.number?{value:a.number.expected}:{item:paper.id,target:paper.target});}else if(a.kind==='clock'){s=go(s,'tick',{ms:250,visible:true,active:true});}else if(a.kind==='pulse'){s=go(s,'tick',{ms:250,visible:true,active:true});if(B.progress(s).lit)s=go(s,'puzzle',{});}else s=go(s,'puzzle',a.kind==='align'?{position:d.target,angle:d.angle}:a.kind==='dial'?{value:d.target}:a.kind==='seal'?{slot:d.slot}:a.kind==='collate'?{page:a.count+1}:a.kind==='compare'?{row:d.bad}:{spot:Array.from({length:a.total},(_,i)=>i).find(i=>!(a.cleared||[]).includes(i))});}else if(a.kind==='copier'){if(!a.busyMs)s=go(s,'copy');s=go(s,'tick',{ms:250,visible:true,active:true});}else if(a.kind==='scroll')s=go(s,'scroll',{ms:250,moved:true,visible:true,active:true,bottom:true});else if(a.kind==='stamp'||a.kind==='phone'){if(a.kind==='phone'&&!a.started)s=go(s,'pickup');s=go(s,'tick',{ms:250,visible:true,active:true,held:true});}else if(a.kind==='type')s=go(s,'type',{text:a.lines[a.count%a.lines.length]});else if(a.kind==='key')s=go(s,'key',{letter:'c'});else if(a.kind==='verify')s=go(s,'verify',{slot:(a.offset+a.count)%6});else if(a.kind==='schedule')for(let id=0;id<a.total;id++)s=go(s,'schedule',{id,tray:id<a.capacity?'current':'next'});}A.ok(B.ready(s));return s;}
function play(seed,officeEdition,oneSorter,sorters,variedRun,onReady){let s={...B.initial(seed,2),officeEdition,oneSorter,variedRun};s.cardsVersion=1;const recaps=new Set();for(let i=0;i<180&&s.story.node!=='end';i++){while(s.mode==='queue')s=go(s,'tick',{ms:250,visible:true,active:true});s=solve(s,sorters);if(s.story.node==='end')break;onReady?.(s);const r=B.puzzleRoute(s);s=go(s,'resolve',{action:s.story.node==='congress'?'staffing':r.id,explanation:{staffRoll:seed%6+1,choice:'FDA added matching store pages.',returnReason:'The added store pages went back for public comments.',reference:s.story.case.penalty?.reference,amount:s.story.case.penalty?.amount}});if(s.pendingRecap)recaps.add(require('./section-cards.js').key(s));}A.equal(s.story.node,'end');for(const key of ['law','authority','research','proposal','comments','review','final','checks','implementation','inspection','explanation'])A.ok(recaps.has(key),'missing recap: '+key);return s;}
test('puzzle-led journeys keep every required stage, comment return, exact explanations and legitimate outcomes',()=>{const outcomes=new Set(),rules=new Set();for(let seed=1;seed<=128;seed++){const s=play(seed);A.equal(B.earned(s).length,10);A.equal(s.story.case.phase,10);A.equal(s.story.case.round,2);A.ok(s.moves.some(m=>m.kind==='return'&&m.to===11));A.equal(s.story.case.notes.law,'FDA added matching store pages.');A.equal(s.story.case.notes.change,'The added store pages went back for public comments.');if(s.story.case.penalty){A.ok(s.story.case.penalty.paid);A.equal(s.story.case.penalty.destination,'U.S. Treasury');}outcomes.add(s.story.case.penalty?'fine':'compliant');rules.add(JSON.stringify(s.story.case.rule));}A.equal(outcomes.size,2);A.ok(rules.size>1);});
test('office puzzles and quantities vary but restore exactly after saving',()=>{const kinds=new Set(),profiles=new Set();for(let seed=1;seed<=30;seed++)for(const node of ['agency','research','timing','measure','returned']){const s=B.initial(seed,2);s.story.node=node;clerical(s);const a=B.progress(s);kinds.add(a.kind);profiles.add(a.key+':'+a.total+':'+a.interval);A.deepEqual(B.progress(JSON.parse(JSON.stringify(s))),a);A.deepEqual(B.puzzleDetails(JSON.parse(JSON.stringify(s))),B.puzzleDetails(s));}A.equal(kinds.size,10);A.ok(profiles.size>40);});
test('attention machine pauses outside focus, ignores held repeat, and lets missed lights return',()=>{let s=B.initial(9,2);s.story.node='timing';A.equal(B.progress(s).kind,'pulse');s=go(s,'tick',{ms:10000,visible:false,active:true});A.equal(B.progress(s).elapsed,0);A.equal(B.apply(s,'puzzle',{}).ok,false);while(!B.progress(s).lit)s=go(s,'tick',{ms:250,visible:true,active:true});const current=B.progress(s);s=go(s,'puzzle',{repeat:true});A.equal(B.progress(s).count,0);s=go(s,'tick',{ms:250,visible:true,active:false});A.equal(B.progress(s).elapsed,current.elapsed);for(let i=0;i<30;i++)s=go(s,'tick',{ms:250,visible:true,active:true});A.equal(B.progress(s).count,0);s=solve(s);A.ok(B.ready(s));});
test('rush processing needs a burst, preserves work, is saved, and stops after two short checks',()=>{let s=B.initial(13,2);s.story.node='measure';clerical(s);const original=B.progress(s);s=go(s,'puzzle',{row:B.puzzleDetails(s).bad});for(let i=0;i<3;i++){s=go(s,'impatient');s=go(s,'tick',{ms:250,visible:true,active:true});}A.equal(s.auditCount,undefined);s=go(s,'impatient');A.equal(s.auditCount,1);A.equal(B.progress(s).audit,true);A.equal(s.work[original.key].count,1);A.deepEqual(B.progress(JSON.parse(JSON.stringify(s))),B.progress(s));s=solve(s);A.equal(s.work[original.key].count,original.total);s.story.node='timing';for(let i=0;i<4;i++)s=go(s,'impatient');A.equal(s.auditCount,2);s=solve(s);s.story.node='inspection';for(let i=0;i<12;i++)s=go(s,'impatient');A.equal(s.auditCount,2);A.notEqual(B.progress(s).audit,true);});
test('slow separate mistakes do not trigger additional processing or change policy',()=>{let s=B.initial(4,2);s.story.node='measure';const before=JSON.stringify(s.story.case);for(let i=0;i<6;i++){s=go(s,'impatient');for(let n=0;n<7;n++)s=go(s,'tick',{ms:250,visible:true,active:true});}A.equal(s.auditCount,undefined);A.equal(JSON.stringify(s.story.case),before);A.equal(B.apply(s,'puzzle',{row:99}).ok,false);A.equal(B.apply(s,'resolve',{action:'stop'}).ok,false);});
test('old saves keep their in-flight work then enter the new puzzle flow at the next desk',()=>{let s=B.initial(0);s.story.node='returns';s.work['research:0']={count:10,busyMs:0};s.nextEdition=2;s=go(s,'resolve',{action:'continue'});A.equal(s.edition,2);A.equal(s.work['research:0'].count,10);A.equal(B.progress(s).office,true);});
test('leaving the tab clears a partial click burst without erasing puzzle work',()=>{let s=B.initial(8,2);s.puzzleVersion=2;s.story.node='measure';s=go(s,'puzzle',{row:B.puzzleDetails(s).bad});for(let i=0;i<3;i++)s=go(s,'impatient');const work=JSON.stringify(s.work);s=go(s,'tick',{ms:250,visible:false,active:false});s=go(s,'impatient');A.equal(s.auditCount,undefined);A.equal(JSON.stringify(s.work),work);});

test('active student screens give complete instructions and a clear next action throughout varied runs',()=>{for(const seed of [1,2,3,6,14,29]){let s=B.initial(seed,2);for(let i=0;i<180&&s.story.node!=='end';i++){while(s.mode==='queue')s=go(s,'tick',{ms:250,visible:true,active:true});const v=P.view(s);for(const key of ['title','why','changed','nextLabel','institution'])A.ok(v[key]?.trim(),s.story.node+': '+key);const displayed=[v.title,v.why,v.changed,v.nextLabel,v.institution,v.receipt?.text].join(' ');A.doesNotMatch(displayed,/staff blocks|package-to-file|file link|substantive|disposition|allocation|within-noticed|replication|undefined|NaN|NEXT DESK/i,s.story.node);if(s.story.node==='inspection'&&!s.redTapeEvent)A.match(v.why,new RegExp(s.story.case.rule.deadline+' months'));s=solve(s);s=go(s,'resolve',{action:s.story.node==='congress'?'staffing':B.puzzleRoute(s).id,explanation:{staffRoll:seed%6+1,choice:'FDA chose a requirement.',returnReason:'New store pages needed comments.',reference:s.story.case.penalty?.reference,amount:s.story.case.penalty?.amount}});}A.equal(s.story.node,'end');}});
test('machine counters describe the work actually completed',()=>{const labels={align:'sheets accepted',dial:'scans accepted',seal:'stamps matched',collate:'pages filed',compare:'copying errors fixed',blot:'paper scraps removed',pulse:'confirmations received'};for(const [kind,label]of Object.entries(labels))A.equal(P.countLabel({kind,count:2}),'2 '+label);});

 test('fresh players get substantially different workloads, with stable saves and shorter repetition',()=>{const profiles=new Set(),kinds=new Set();for(let seed=1;seed<=80;seed++){let s=B.initial(seed,2);const profile=[];for(const node of ['agency','research','scope','measure','finding','coverage','implementation','inspection']){s.story.node=node;clerical(s);const a=B.progress(s);profile.push(a.kind+':'+a.total);kinds.add(a.kind);A.deepEqual(B.progress(JSON.parse(JSON.stringify(s))),a);if(a.kind==='collate')A.ok(a.total>=5&&a.total<=9);if(a.kind==='key')A.ok(a.total>=12&&a.total<=27);if(a.kind==='type')A.ok(a.total>=2&&a.total<=4);}profiles.add(profile.join('|'));}A.equal(profiles.size,80);A.ok(kinds.size>=9);});
 test('existing in-flight puzzle is unchanged until the next stage',()=>{let s=B.initial(17,2);delete s.puzzleVersion;while(s.story.node!=='agency'){s=solve(s);s=go(s,'resolve',{action:s.story.node==='congress'?'staffing':B.puzzleRoute(s).id,explanation:{staffRoll:2}});delete s.puzzleVersion;}const before=B.progress(s);s.work[before.key]={count:1};A.deepEqual(B.progress(JSON.parse(JSON.stringify(s))),B.progress(s));A.equal(B.progress(s).total,before.total);s=solve(s);s=go(s,'resolve',{action:B.puzzleRoute(s).id});A.equal(s.puzzleVersion,3);A.equal(s.work[before.key].count,before.total);});

test('new shifts reach the ending with distinct proposal and implementation desktops',()=>{for(let seed=1;seed<=24;seed++){const s=play(seed,1);A.equal(s.story.node,'end');A.deepEqual(s.chaosHistory.map(key=>key.split(':')[1]),['scope','implementation']);A.equal(new Set(s.accessKinds||[]).size,(s.accessKinds||[]).length);}});

test('fresh games use only one sorting desk across agency work and interruptions',()=>{for(let seed=1;seed<=24;seed++){const sorters=new Set();const s=play(seed,1,true,sorters);A.equal(s.story.node,'end');A.equal(sorters.size,1);A.ok([...sorters][0].startsWith('office:agency:'));}});


test('new classroom runs finish with either budget and preserve varied returns',()=>{
  const budgets=new Set(),returns=new Set();
  for(let seed=1;seed<=18;seed++){
    const s=play(seed,1,true,undefined,true);
    budgets.add(s.story.choices.resources);
    returns.add(s.redTapeHistory?.map(event=>event.id).join(','));
  }
  A.equal(budgets.size,2);
  A.ok(returns.size>2);
});

test('replay changes desk mechanics and lower funding raises workload at the same desk',()=>{
  const kinds=new Set();
  for(let seed=1;seed<=24;seed++){
    const s={...B.initial(seed,2),officeEdition:1,oneSorter:true,variedRun:true};
    s.story.node='research';
    s.story.choices.resources=9;
    const funded=P.progress(s);
    kinds.add(funded.kind);
    s.story.choices.resources=6;
    const limited=P.progress(s);
    A.equal(limited.kind,funded.kind);
    A.equal(limited.total,funded.total+1);
    A.deepEqual(P.progress(JSON.parse(JSON.stringify(s))),limited);
    s.previousDeskKind=limited.kind;
    A.notEqual(P.progress(s).kind,limited.kind);
  }
  A.equal(kinds.size,3);
});

test('research and deployment forks affect playable downstream work',()=>{
  const flow=require('./task-flow.js');
  const states={};
  play(37,1,true,undefined,true,s=>{if(P.playerFork(s))states[s.story.node]=s;});
  const research=states.research;
  A.equal(flow.automatic(research,B),false);
  const wide=go(research,'resolve',{action:'visibility'});
  const narrow=go(research,'resolve',{action:'feasibility'});
  A.notDeepEqual(wide.story.case.research,narrow.story.case.research);
  const desk=s=>B.activity({...s,officeChaos:null,officeInterruption:null,redTapeEvent:null}).total;
  A.equal(desk(wide),desk(narrow)+2);
  const implementation=states.implementation;
  A.equal(flow.automatic(implementation,B),false);
  const broad=go(implementation,'resolve',{action:'broad'});
  const targeted=go(implementation,'resolve',{action:'targeted'});
  A.equal(desk(broad),3);
  A.equal(desk(targeted),2);
});

test('copy notices explain the current step and use the saved company deadline',()=>{
  const s={...B.initial(37,2),officeEdition:1};s.story.case.plan.deadline=18;s.story.node='scope';
  const draft=P.descriptor(s);
  A.equal(new Set(draft.lines).size,draft.lines.length);
  A.ok(draft.lines.some(line=>line.includes('18 months')));
  A.ok(draft.lines.some(line=>line.includes('not enforceable')));
  s.story.node='funds';const spending=P.descriptor(s);
  A.ok(spending.lines.every(line=>/money|spending|charge|funding|Congress/.test(line)));
  A.notDeepEqual(spending.lines,draft.lines);
});
