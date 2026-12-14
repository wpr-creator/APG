(function(root){
'use strict';
const previous=typeof module!=='undefined'?require('./case.js'):root.DiscretionCase;
const opening='Congress passes a bill. The president signs it into law. The law gives your agency the job of writing the rules.';
const stages=['Pass the law','Draft the rule','Review comments and revise','Publish and apply the final rule','Check and correct'];
function step(stage,id,art,speaker,line,answer,why,other,another,clue){
 return {stage,id,art,speaker,line,wing:stages[stage],term:answer,options:[{label:answer,ok:true,reply:why},...[other,another].map(label=>({label,ok:false,reply:clue}))]};
}
const rooms=[
 step(0,'delegation','legal','Agency lawyer',
 'What do we call the power Congress gave our agency through this law?',
 'DELEGATED AUTHORITY','Congress gives an agency the legal power to carry out a specific job.',
 'DISCRETIONARY AUTHORITY','CONGRESSIONAL OVERSIGHT','Congress gave the agency power to act. The agency hasn’t chosen the details yet.'),
 step(1,'discretion','directory','Agency director',
 'A law sets a goal but leaves the details open. What lets the agency choose those details?',
 'DISCRETIONARY AUTHORITY','The agency can choose how to meet the goal within the limits Congress set.',
 'DELEGATED AUTHORITY','JUDICIAL REVIEW','Focus on the agency’s freedom to choose how to do the job.'),
 step(1,'draft','publication','Staff researcher',
 'An agency needs a new rule to carry out a law. What should it do before asking the public for feedback?',
 'Study the issue and draft a rule','The agency uses research to decide what to propose and why.',
 'Publish the final rule right away','Require everyone to follow the draft','People need a draft to read before they can suggest changes.'),
 step(1,'proposal','press','Publication clerk',
 'An agency publishes a draft in the Federal Register so people can respond. What is this draft called?',
 'PROPOSED RULE','The agency is showing what it wants to require. The draft is still open to changes.',
 'REGULATION','PUBLIC COMMENTS','Look for the name of the draft, before the rule is final.'),
 step(2,'comments','public','Public feedback desk',
 'An agency invites feedback on a proposed rule. People send suggestions through Regulations.gov. What are those responses called?',
 'PUBLIC COMMENTS','Anyone can share evidence, point out problems or suggest a change.',
 'CONGRESSIONAL OVERSIGHT','JUDICIAL REVIEW','These suggestions come from people responding to a draft.'),
 step(2,'revision','meeting','Policy adviser',
 'People have sent feedback on a proposed rule. What should the agency do next?',
 'Weigh the evidence and revise if needed','The agency explains why it kept or changed the proposal. Comments are evidence, not votes.',
 'Adopt whichever idea gets the most votes','Ask Congress to pass the draft as a new law','The agency must consider the reasons people give. This is not an election.'),
 step(3,'final','press','Publication clerk',
 'After considering public input, an agency publishes a final rule under a law. What do we call that rule?',
 'REGULATION','A regulation sets requirements. The process of developing it is called RULEMAKING.',
 'PROPOSED RULE','RULEMAKING','Choose the finished rule itself, not the process used to write it.'),
 step(3,'practice','personnel','Training officer',
 'The final rule is published. The agency trains staff and explains what people must do. What is this stage called?',
 'IMPLEMENTATION','The agency puts the rule into practice so people can follow it.',
 'ENFORCEMENT','RULEMAKING','The rule is already written. Staff are getting it working.'),
 step(4,'check','legal','Agency lawyer',
 'A rule now applies. Someone reports a possible violation. What should the agency do first?',
 'Check the facts against the rule','A report is a reason to check. It does not prove anyone broke the rule.',
 'Order a correction based on the report','Ask Congress to rewrite the rule','Find out whether the rule was actually broken.'),
 step(4,'enforce','directory','Agency director',
 'An agency confirms that someone broke a rule and orders them to fix it. What is that action called?',
 'ENFORCEMENT','Once a violation is confirmed, the agency can require a correction if the law allows it.',
 'IMPLEMENTATION','RULEMAKING','The rule is in place. The agency is responding to a proven violation.')
];
const concepts=previous.concepts;
const report=[
 [0,'Congress passes a bill and the president signs it. The law gives the agency ','DELEGATED AUTHORITY','.','Which power comes from the law?'],
 [1,'An agency uses ','DISCRETIONARY AUTHORITY',' to choose details the law leaves open.','Who gets to decide the details?'],
 [2,'People suggest changes to a draft through ','PUBLIC COMMENTS','. The agency considers their reasons.','How can people respond to a draft?'],
 [3,'The agency publishes its final rule, called a ','REGULATION','.','What is the finished rule called?'],
 ['Putting it to work','Training staff to carry out the rule is part of ','IMPLEMENTATION','.','Which term means putting a policy into practice?'],
 [4,'The agency checks the facts. Ordering a fix for a proven violation is ','ENFORCEMENT','.','Which term means taking action after a violation?'],
 ['Presidential direction','The president sets priorities for executive agencies through a policy ','AGENDA','.','Which term describes policy priorities?'],
 ['Congressional checks','When a committee asks agency leaders to explain their work, it exercises ','CONGRESSIONAL OVERSIGHT','.','Which branch is checking agency performance?']
];
function initial(seed){return {...previous.initial(seed),version:3,reportWords:[]};}
function validate(s){
 if(s?.version!==3)return previous.validate(s);
 return Number.isInteger(s.index)&&s.index>=0&&s.index<=rooms.length&&Array.isArray(s.solved)&&s.solved.every(id=>rooms.some(r=>r.id===id));
}
function restore(old){
 if(!validate(old))return null;
 if(old.version===3)return old;
 // Keep previous answers, milestones and notebook work. Resume at the first equivalent unfinished step.
 const s={...initial(old.seed),started:old.started,basics:old.basics,completedRoutes:old.completedRoutes,reflections:old.reflections||{choice:'',check:''},complete:!!old.complete,
  earlierWork:{solved:old.solved,answers:old.answers,recallAnswers:old.recallAnswers,reportWords:old.reportWords,order:old.order}};
 const done=old.complete||old.index===(old.version===1?32:previous.rooms.length);
 const equivalents=['law','details','research','proposal','comments','retest','final','implementation','inspection','finding'];
 for(const [i,r] of rooms.entries()){
  if(!done&&!old.solved.includes(equivalents[i])&&!(i===0&&old.recallAnswers?.['law:DELEGATED AUTHORITY']))break;
  s.solved.push(r.id);s.answers[r.id]=r.options[0].label;
 }
 s.index=s.solved.length;
 if(s.basics?.missed?.includes(10)){
  s.basics={...s.basics,missed:s.basics.missed.filter(i=>i!==10),checked:s.basics.checked.filter(i=>i!==10)};
  if(s.basics.review===10){delete s.basics.review;s.basics.answered=false;}
 }
 if(done){
  s.order=old.order||[];s.orderPassed=!!old.orderPassed;
  s.reportWords=report.map(row=>old.reportWords?.[previous.report.findIndex(x=>x[2]===row[2])]===row[2]?row[2]:null);
  s.reportOpen=!!old.reportOpen&&s.orderPassed;
  if(old.complete&&previous.reportCorrect(old))s.legacyReport=true;
 }
 return s;
}
const question=s=>rooms[s.index]||null;
function options(s){
 const list=question(s).options.map((o,id)=>({...o,id}));
 let n=(s.seed+Math.imul(s.index+1,2654435761))>>>0;
 for(let i=list.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=(n>>>8)%(i+1);[list[i],list[j]]=[list[j],list[i]];}
 return list;
}
function choose(s,id){
 const r=question(s),o=r?.options[id];
 if(!o||s.solved.includes(r.id))return {ok:false,state:s};
 const state={...s,attempts:{...s.attempts,[r.id]:(s.attempts[r.id]||0)+1}};
 if(o.ok){state.solved=[...s.solved,r.id];state.answers={...s.answers,[r.id]:o.label};}
 return {state,ok:o.ok,reply:o.reply};
}
function advance(s){return s.solved.includes(question(s)?.id)?{...s,index:s.index+1}:s;}
function reportCorrect(s){return report.every((r,i)=>s.reportWords?.[i]===r[2]);}
function finish(s){
 if(s.index!==rooms.length||!rooms.every(r=>s.solved.includes(r.id))||!s.orderPassed||!previous.orderCorrect(s.order)||!reportCorrect(s))return {ok:false,state:s};
 return {ok:true,state:{...s,complete:true}};
}
function placeWord(s,word,index){
 if(!report.some(row=>row[2]===word)||!Number.isInteger(index)||index<0||index>=report.length)return s;
 const reportWords=report.map((_,i)=>s.reportWords?.[i]||null);
 const from=reportWords.indexOf(word);
 if(from>=0)reportWords[from]=reportWords[index];
 reportWords[index]=from===index?null:word;
 return {...s,reportWords};
}
const api={rooms,opening,stages,concepts,report,initial,validate,restore,question,scene:question,options,choose,advance,reportCorrect,finish,
 essentialQuestion:previous.essentialQuestion,orderCorrect:previous.orderCorrect,placeWord,legacyRows:previous.report,recheckPrompts:{...previous.recheckPrompts,
 'DISCRETIONARY AUTHORITY':'The law leaves the deadline open. What lets an agency choose a deadline?',
 'REGULATION':'What do we call a final rule an agency issues under a law?',
 'IMPLEMENTATION':'Staff start running a program Congress created. What is this stage called?',
 'AGENDA':'What is the name for the policy priorities a president wants agencies to pursue?'
 }};
if(typeof module!=='undefined')module.exports=api;else root.DiscretionProcess=api;
})(typeof window==='undefined'?globalThis:window);
