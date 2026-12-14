(function(root){
'use strict';
const previous=typeof module!=='undefined'?require('./case.js'):root.DiscretionCase;
const opening='Congress passes a bill. The president signs it into law. The law gives your agency the job of writing the rules.';
const stages=['DELEGATED AUTHORITY','PROPOSED RULE','PUBLIC COMMENTS','REGULATION & IMPLEMENTATION','ENFORCEMENT'];
const stageNotes=[
 'The signed bill gives an agency a job.',
 'The agency shares a draft for feedback.',
 'People suggest changes. The agency weighs them.',
 'The agency publishes the rule and puts it to work.',
 'The agency acts when someone breaks the rule.'
];
function misplaced(order){
 if(!stages.every((_,i)=>order[i]!=null))return [];
 return stages.map((_,i)=>i).filter(i=>order[i]!==i);
}
const stageActions=['Congress assigns the job','Agency drafts a rule','Public gives feedback','Agency puts the rule into practice','Agency corrects violations'];
function step(stage,id,art,speaker,line,answer,why,other,another,clue){
 return {stage,id,art,speaker,line,wing:stageActions[stage]||"Direction and oversight",term:answer,options:[{label:answer,ok:true,reply:why},...[other,another].map(label=>({label,ok:false,reply:clue}))]};
}
const rooms=[
 step(0,'delegation','legal','Agency lawyer',
 'What do we call the power Congress gave our agency through this law?',
 'DELEGATED AUTHORITY','Congress gives an agency the legal power to carry out a specific job.',
 'DISCRETIONARY AUTHORITY','CONGRESSIONAL OVERSIGHT','Congress gave the agency power to act. The agency hasn’t chosen the details yet.'),
 step(0,'grant','hearing','Committee counsel',
 'A safety agency needs legal power to set workplace standards. Which action gives it that power?',
 'A law gives the agency that job','DELEGATED AUTHORITY comes from the law. A hearing or a presidential priority alone cannot give the agency a new legal power.',
 'A committee holds a safety hearing','The president prioritizes safety','Which action changes what the agency is legally allowed to do?'),
 step(0,'discretion','meeting','Agency director',
 'A law sets a goal but leaves the details open. What lets the agency choose those details?',
 'DISCRETIONARY AUTHORITY','The agency can choose how to meet the goal within the limits Congress set.',
 'DELEGATED AUTHORITY','JUDICIAL REVIEW','Focus on the agency’s freedom to choose how to do the job.'),
 step(0,'choice','deadline','Planning director',
 'A law requires companies to report accidents but leaves the deadline open. What can the agency decide?',
 'How soon reports are due','Choosing a deadline uses DISCRETIONARY AUTHORITY. The agency still has to require reports.',
 'Whether reports are required','Whether to repeal the law','Congress already decided that companies must report accidents. What detail is still open?'),
 step(1,'rulemaking','publication','Policy adviser',
 'What is the whole process an agency uses to develop and issue rules under a law?',
 'RULEMAKING','The agency researches a problem, proposes a rule, considers feedback and issues a final rule.',
 'IMPLEMENTATION','ENFORCEMENT','The agency is developing requirements. It is too early to enforce them.'),
 step(1,'draft','research','Staff researcher',
 'Congress calls for safer equipment. Which agency action is part of writing a new rule?',
 'Study injuries and draft a safety standard','Research and drafting are part of RULEMAKING. Training and enforcing deal with rules already in place.',
 'Train employers to follow an existing standard','Order a factory to correct a proven violation','Look for the action that creates a new requirement.'),
 step(1,'proposal','publication','Publication clerk',
 'An agency publishes a draft in the Federal Register so people can respond. What is this draft called?',
 'PROPOSED RULE','The agency is showing what it wants to require. The draft is still open to changes.',
 'REGULATION','PUBLIC COMMENTS','Look for the name of the draft, before the rule is final.'),
 step(1,'draftLimit','legal','Agency lawyer',
 'An agency shares a draft of a new safety rule. What can people do now?',
 'Suggest changes to the draft','A PROPOSED RULE gives people a chance to respond. Publishing a draft alone creates no new duty.',
 'Vote to make the draft a law','Enforce the draft immediately','A draft is still open for feedback.'),
 step(2,'comments','public','Public feedback desk',
 'An agency invites feedback on a proposed rule. People send suggestions through Regulations.gov. What are those responses called?',
 'PUBLIC COMMENTS','Anyone can share evidence, point out problems or suggest a change.',
 'CONGRESSIONAL OVERSIGHT','JUDICIAL REVIEW','These suggestions come from people responding to a draft.'),
 step(2,'revision','meeting','Policy adviser',
 'A thousand messages support a draft. One engineer shows a safety flaw. What should the agency do?',
 'Weigh the evidence and revise if needed','PUBLIC COMMENTS are not votes. One well-supported concern can justify a change even when most people like the draft.',
 'Adopt whichever idea gets the most votes','Ask Congress to pass the draft as a new law','The agency must consider the reasons people give. This is not an election.'),
 step(3,'final','press','Publication clerk',
 'After considering public input, an agency publishes a final rule under a law. What do we call that rule?',
 'REGULATION','A regulation sets requirements. The process of developing it is called RULEMAKING.',
 'PROPOSED RULE','RULEMAKING','Choose the finished rule itself, not the process used to write it.'),
 step(3,'binding','legal','Records clerk',
 'A school needs to know which safety requirement it must follow today. Which document should it use?',
 'The final rule that applies today','A REGULATION can create a binding requirement. A draft or a suggestion cannot do that on its own.',
 'The draft circulated for public feedback','A recommendation from a hearing','Which document actually sets a requirement for the school?'),
 step(3,'practice','training','Training officer',
 'The final rule is published. The agency trains staff and explains what people must do. What is this stage called?',
 'IMPLEMENTATION','The agency puts the rule into practice so people can follow it.',
 'ENFORCEMENT','RULEMAKING','The rule is already written. Staff are getting it working.'),
 step(3,'training','broadcast','Training supervisor',
 'A new rule requires emergency announcements in two languages. Which action puts the rule into practice?',
 'Train staff to record both versions','Training helps staff carry out the rule. That is IMPLEMENTATION.',
 'Invite suggestions on a proposed change','Ask Congress to expand the program','The rule is final. What helps people carry it out?'),
 step(4,'enforce','inspection','Agency director',
 'An agency confirms that someone broke a rule and orders them to fix it. What is that action called?',
 'ENFORCEMENT','Once a violation is confirmed, the agency can require a correction if the law allows it.',
 'IMPLEMENTATION','RULEMAKING','The rule is in place. The agency is responding to a proven violation.'),
 step(4,'remedy','factory','Safety inspector',
 'A law lets an agency order repairs. It confirms a factory broke a safety rule. Which action uses that power?',
 'Require the factory to fix the problem','Ordering a repair is ENFORCEMENT. Checking the facts comes first. A penalty is not automatic.',
 'Ask the factory for additional records','Publish a draft of a new safety rule','The agency already confirmed the violation. Which action requires a fix?'),
 step(5,'agenda','president','White House adviser',
 'What do we call the priorities the president sets for executive agencies?',
 'AGENDA','The president can set priorities within the law. The president also nominates many agency leaders, subject to Senate confirmation.',
 'APPROPRIATION','CONGRESSIONAL OVERSIGHT','Think about the goals a president wants agencies to pursue.'),
 step(5,'direction','briefing','Disaster relief director',
 'A law lets our agency decide which aid requests to review first. How can the president speed up help after a flood?',
 'Prioritize applications from flood victims','Directing our work is part of the president’s AGENDA. We still have to follow the law and use funds Congress provided.',
 'Increase our funding without asking Congress','Cancel the eligibility rules in the law',
 'The president can set priorities where the law gives us a choice.'),
 step(5,'oversight','hearing','Committee chair',
 'Members of Congress call an agency director to a hearing to explain how the agency carries out a law. What is this check called?',
 'CONGRESSIONAL OVERSIGHT','Congress can question officials and request records to see whether an agency is doing its job.',
 'JUDICIAL REVIEW','DISCRETIONARY AUTHORITY','Which branch is asking the agency to explain its work?'),
 step(5,'testimony','water','Committee member',
 'Towns say a federal agency is slow to test drinking water. How can our congressional committee find out why?',
 'Request records and question the director','Requesting records and testimony is CONGRESSIONAL OVERSIGHT. The agency still runs the program.',
 'Send committee staff to run the water program','Have the committee issue a new water rule',
 'The committee needs evidence about delays. The agency is responsible for the tests.'),
 step(5,'purse','budget','Budget analyst',
 'Which power lets Congress influence agencies by increasing, limiting or withholding funds?',
 'POWER OF THE PURSE','Congress can shape what an agency can do by deciding how much money it may spend and for what purpose.',
 'DISCRETIONARY AUTHORITY','JUDICIAL REVIEW','Think about who controls federal spending.'),
 step(5,'funds','personnel','Hiring director',
 'The president wants more staff at an agency. Which action gives the agency new money to hire them?',
 'Congress enacts a funding law','Congress uses the POWER OF THE PURSE. An APPROPRIATION gives the agency spending authority. A request alone does not.',
 'The president proposes a larger budget','A committee recommends more hiring',
 'Which action makes funding legally available instead of just recommending it?'),
 step(5,'judicial','court','Agency lawyer',
 'A judge strikes down an agency rule because Congress never gave the agency that power. Which check did the court use?',
 'JUDICIAL REVIEW','Courts can set aside a rule that goes beyond the authority Congress gave the agency.',
 'CONGRESSIONAL OVERSIGHT','POWER OF THE PURSE','Who decided whether the rule was legal?')
];
rooms.forEach((room,i)=>{
 room.application=i%2===1;
 if(room.application)room.term=rooms[i-1].term;
});
const concepts=previous.concepts;
const report=[
 [0,'Congress passes a bill and the president signs it. The law gives the agency ','DELEGATED AUTHORITY','.','Which power comes from the law?'],
 [1,'When drafting a proposed rule, the agency uses ','DISCRETIONARY AUTHORITY',' to choose details the law leaves open.','Who gets to decide the details?'],
 [2,'People suggest changes to a draft through ','PUBLIC COMMENTS','. The agency weighs the evidence and revises the draft if needed.','How can people respond to a draft?'],
 [3,'The agency publishes its final rule, called a ','REGULATION','.','What is the finished rule called?'],
 ['Putting it to work','Training staff to carry out the rule is part of ','IMPLEMENTATION','.','Which term means putting a policy into practice?'],
 [4,'The agency checks the facts. Ordering a fix for a proven violation is ','ENFORCEMENT','.','Which term means taking action after a violation?'],
 ['Presidential direction','The president sets priorities for executive agencies through a policy ','AGENDA','.','Which term describes policy priorities?'],
 ['Congressional checks','When a committee asks agency leaders to explain their work, it exercises ','CONGRESSIONAL OVERSIGHT','.','Which branch is checking agency performance?']
];
function initial(seed){return {...previous.initial(seed),version:6,reportWords:[]};}
function validate(s){
 if(![3,4,5,6].includes(s?.version))return previous.validate(s);
 return Number.isInteger(s.index)&&s.index>=0&&s.index<=rooms.length&&Array.isArray(s.solved)&&s.solved.every(id=>(s.version===3&&id==="check")||rooms.some(r=>r.id===id));
}
function restore(old){
 if(!validate(old))return null;
 if(old.version===6)return old;
 if(old.version===4||old.version===5){
  if(!old.complete)return {...old,version:6};
  return {...old,version:6,index:rooms.length};
 }
 if(old.version===3){
  const prior=['delegation','discretion','draft','proposal','comments','revision','final','practice','check','enforce'];
  const index=old.complete?rooms.length:old.index>=prior.length?16:
   (old.index===8?14:rooms.findIndex(r=>r.id===prior[old.index]));
  const solved=rooms.slice(0,index).map(r=>r.id);
  if(old.solved.includes(rooms[index]?.id))solved.push(rooms[index].id);
  return {...old,version:6,index,solved};
 }
 // Keep previous answers, milestones and notebook work. Resume at the first equivalent unfinished step.
 const s={...initial(old.seed),started:old.started,basics:old.basics,completedRoutes:old.completedRoutes,reflections:old.reflections||{choice:'',check:''},complete:!!old.complete,
  earlierWork:{solved:old.solved,answers:old.answers,recallAnswers:old.recallAnswers,reportWords:old.reportWords,order:old.order}};
 const done=old.complete||old.index===(old.version===1?32:previous.rooms.length);
 const equivalents=['law','law','details','details','research','research','proposal','proposal','comments','retest','final','final','implementation','implementation','finding','finding'];
 for(const [i,r] of rooms.entries()){
  if(i>=16&&!old.complete)break;
  if(!done&&!old.solved.includes(equivalents[i])&&!(i===0&&old.recallAnswers?.['law:DELEGATED AUTHORITY']))break;
  s.solved.push(r.id);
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
const api={rooms,opening,stages,stageNotes,misplaced,stageActions,concepts,report,initial,validate,restore,question,scene:question,options,choose,advance,reportCorrect,finish,
 essentialQuestion:previous.essentialQuestion,orderCorrect:previous.orderCorrect,placeWord,legacyRows:previous.report,recheckPrompts:{...previous.recheckPrompts,
 'DISCRETIONARY AUTHORITY':'The law leaves the deadline open. What lets an agency choose a deadline?',
 'REGULATION':'What do we call a final rule an agency issues under a law?',
 'IMPLEMENTATION':'Staff start running a program Congress created. What is this stage called?',
 'AGENDA':'What is the name for the policy priorities a president wants agencies to pursue?'
 }};
if(typeof module!=='undefined')module.exports=api;else root.DiscretionProcess=api;
})(typeof window==='undefined'?globalThis:window);
