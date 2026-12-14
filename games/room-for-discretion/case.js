(function(root){'use strict';
const c=(label,ok,reply)=>({label,ok,reply});
const rooms=[
{ id:'law',wing:'1 · Pass the law',art:'legal',speaker:'Agency lawyer',line:'The president signed the vape labeling bill. Who passed it?',term:'DELEGATED AUTHORITY',source:'TB 2.4 #5, #35',options:[c('Congress',true,'Congress passed the bill. The law gives FDA power to set label rules. That power is DELEGATED AUTHORITY.'),c('Manufacturers’ association',false,'The industry group can ask for a policy. It cannot give FDA government power.'),c('The president’s policy office',false,'The president can set lawful priorities, but Congress’s law gives FDA this packaging assignment and authority.')]},
{ id:'staff', wing:'People who do the work', art:'personnel', speaker:'Personnel clerk', line:'A director gives a government job to a campaign supporter. Which hiring practice is this?', term:'MERIT SYSTEM', source:'Practice merit item; notes Part 2', options:[c("POLITICAL PATRONAGE",true,"The supporter got the job for political loyalty. The MERIT SYSTEM rewards skills and performance."),c("MERIT SYSTEM",false,"The director rewarded campaign work. The MERIT SYSTEM rewards qualifications."),c("CIVIL SERVICE",false,"CIVIL SERVICE names the workforce. How did this person get the job?")] },
{ id:'continuity',wing:'People who do the work',art:'personnel',speaker:'Career researcher',line:'What do we call the civilian workforce that keeps agencies running across elections?',term:'CIVIL SERVICE',source:'TB 2.4 #4',options:[c('The CIVIL SERVICE.',true,'Career CIVIL SERVICE employees often serve across administrations. That continuity gives agencies knowledge and experience.'),c('The FEDERAL BUREAUCRACY.',false,'The FEDERAL BUREAUCRACY is the wider organization. CIVIL SERVICE names its civilian workforce.'),c('An ISSUE NETWORK.',false,'An ISSUE NETWORK includes varied participants in a policy debate. The CIVIL SERVICE is the civilian government workforce.')]},
{ id:'organization',wing:'People who do the work',art:'directory',speaker:'Directory clerk',line:'What do we call the federal offices that carry out laws?',term:'FEDERAL BUREAUCRACY',source:'Notes Part 1',options:[c('The FEDERAL BUREAUCRACY.',true,'The FEDERAL BUREAUCRACY divides work among departments, agencies, commissions and government corporations. FDA is an agency within HHS.'),c('POLITICAL PATRONAGE.',false,'POLITICAL PATRONAGE rewards political loyalty with jobs. Departments and agencies that carry out laws are the FEDERAL BUREAUCRACY.'),c('An ISSUE NETWORK.',false,'An ISSUE NETWORK brings varied participants into a policy debate. These departments and agencies form the FEDERAL BUREAUCRACY.')]},
{ id:'commission',wing:'People who do the work',art:'directory',speaker:'Directory clerk',line:'Which type of federal organization is often run by a board of several leaders?',term:'COMMISSION',source:'TB 2.4 #34, #48',options:[c('A COMMISSION.',true,'A COMMISSION often has several leaders. Sharing power among several leaders can limit how quickly a president changes policy.'),c('A DEPARTMENT.',false,'A DEPARTMENT handles a broad policy area. A COMMISSION often shares leadership among several commissioners.'),c('A GOVERNMENT CORPORATION.',false,'A GOVERNMENT CORPORATION supplies a public service using business-like practices. The clue here is several commissioners sharing leadership.')]},
{ id:'details',wing:'2 · Draft the rule',art:'lab',speaker:'FDA supervisor',line:'The law requires clearer vape labels. Which choice shows FDA using DISCRETIONARY AUTHORITY?',term:'DISCRETIONARY AUTHORITY',source:'TB 2.4 #13',options:[c("Set the size of the warning.",true,"Congress set the goal. FDA can choose how large the warning must be."),c("Pass a new law on vape sales.",false,"Congress passes laws. Look for a detail of the existing label law."),c("Approve the federal budget.",false,"Congress controls funding. Which decision concerns the label itself?")]},
{ id:'research',wing:'2 · Draft the rule',art:'lab',speaker:'Researcher',line:'FDA studies labels, proposes a rule, hears comments and finalizes it. What is this process?',term:'RULEMAKING',source:'Notes Part 2 research',exhibit:'packages',options:[c('RULEMAKING.',true,'RULEMAKING is how an agency develops a regulation. FDA uses evidence about confusing labels to write a draft.'),c('ENFORCEMENT.',false,'ENFORCEMENT responds to a violation of an existing requirement. Developing a rule is RULEMAKING.'),c('CONGRESSIONAL OVERSIGHT.',false,'CONGRESSIONAL OVERSIGHT checks how agencies carry out laws. Developing a regulation is RULEMAKING.')]},
{ id:'proposal',wing:'2 · Draft the rule',art:'publication',speaker:'Publication clerk',line:'What do we call the draft FDA publishes for feedback?',term:'PROPOSED RULE',source:'TB 2.4 #18; notes Part 2',options:[c('A proposed rule.',true,'FDA publishes the PROPOSED RULE and its explanation in the Federal Register. It is a draft, not an enforceable final requirement.'),c('An AUTHORIZATION.',false,'An AUTHORIZATION establishes or continues a program. FDA is publishing a PROPOSED RULE for public response.'),c('A final REGULATION.',false,'A final REGULATION follows the required review. This document is still a PROPOSED RULE, open to comments.')]},
{ id:'comments',wing:'3 · Hear feedback and revise',art:'public',speaker:'FDA staff member',line:'FDA invites feedback on its proposed rule. Shop owners submit photos through Regulations.gov to show a problem. What are these responses called?',term:'PUBLIC COMMENTS',source:'Notes Part 2; practice issue-network item',options:[c('PUBLIC COMMENTS',true,'FDA considers the photos as evidence. Comments can change a draft.'),c('CONGRESSIONAL OVERSIGHT',false,'That would involve Congress checking FDA. This evidence came from the public.'),c('JUDICIAL REVIEW',false,'A court reviews legality. A shop owner is offering evidence on a draft.')]},
{ id:'retest',wing:'3 · Hear feedback and revise',art:'retest',speaker:'Researcher',line:'A shop owner shows that the warning disappears online. How should FDA use that evidence?',term:'RULEMAKING',source:'Notes Part 2 evidence return',options:[c("Test the problem and revise the draft.",true,"FDA tests the website and adds online warnings to its draft. One example can reveal a problem."),c("Fine the store for breaking the draft rule.",false,"The draft is still a proposal. FDA cannot enforce it."),c("Count how many people agree with the owner.",false,"Popularity cannot tell FDA whether shoppers can see the warning.")]},
{ id:'newNotice',wing:'3 · Hear feedback and revise',art:'public',speaker:'Rulemaking clerk',line:'FDA asks for PUBLIC COMMENTS on the new online warning. What matters most?',term:'PUBLIC COMMENTS',source:'Notes process plus retained game return',options:[c("Evidence about how the warning works.",true,"Comments give FDA evidence to weigh. They are not votes. FDA keeps the online warning so shoppers can see it before buying."),c("Which side sends the most comments.",false,"A group can send thousands of identical messages. FDA still needs reasons."),c("Which group has the largest membership.",false,"Even one shopper can show that a warning is hard to see.")]},
{ id:'final',wing:'4 · Finalize and put into practice',art:'press',speaker:'Publication clerk',line:'What makes this final label rule a REGULATION?',term:'REGULATION',source:'Notes Part 2 step 4',exhibit:'final',options:[c('An AGENCY requirement under a federal law.',true,'A REGULATION is a rule an agency issues under a law. Here FDA requires clear nicotine labels on packages and online.'),c('A PROPOSED RULE that still invites changes.',false,'A PROPOSED RULE is still a draft. A final REGULATION sets requirements under the law Congress already passed.'),c('An AUTHORIZATION establishing a new program.',false,'An AUTHORIZATION establishes or continues a program. The agency’s final requirement under that law is a REGULATION.')]},
{ id:'implementation',wing:'4 · Finalize and put into practice',art:'company',speaker:'Company manager',line:'Which action shows FDA putting the rule into practice?',term:'IMPLEMENTATION',source:'TB 2.4 #16, #41, #57',exhibit:'packages',options:[c("Train inspectors to check labels.",true,"Training staff to apply the rule is IMPLEMENTATION."),c("Ask Congress to pass a labeling law.",false,"The law already passed. What would help staff carry it out?"),c("Ask the public to discuss a draft.",false,"Comments help shape a draft. The final rule is ready to use.")]},
{ id:'dates',wing:'4 · Finalize and put into practice',art:'company',speaker:'Company manager',line:'Who changes the labels, and who checks them?',term:'IMPLEMENTATION',source:'Notes Part 2 step 4',options:[c('Companies change labels. FDA checks them.',true,'Companies follow the rule by changing labels. FDA trains inspectors to check the changes.'),c('FDA changes labels. Congress checks each one.',false,'Congress checks the agency’s work. Companies update their own labels.'),c('Congress changes labels. Companies check FDA.',false,'Congress sets the goal in law. Companies must follow the agency’s rule.')]},
{ id:'summons',wing:'Who checks the work?',art:'hall',kind:'doors',speaker:'Messenger',line:'Congress wants FDA to explain a backlog. Where should the official testify?',term:'CONGRESSIONAL OVERSIGHT',source:'TB 2.4 #23',options:[c('Committee hearing room',true,'Testifying before a congressional committee is one way agencies answer to CONGRESSIONAL OVERSIGHT.'),c('Company inspection room',false,'An inspection checks a specific company requirement. This summons asks the agency to explain its own work.'),c('Campaign planning office',false,'This is a formal congressional check, not a campaign assignment.')]},
{ id:'testimony',wing:'Who checks the work?',art:'hearing',speaker:'Committee chair',line:'The committee requests FDA records and testimony. What check is this?',term:'CONGRESSIONAL OVERSIGHT',source:'TB 2.4 #30',exhibit:'workload',options:[c('CONGRESSIONAL OVERSIGHT of FDA.',true,'The committee asks for evidence about agency performance. FDA explains its backlog and supplies records; this is CONGRESSIONAL OVERSIGHT.'),c('COMPLIANCE MONITORING of a company.',false,'COMPLIANCE MONITORING checks a specific requirement. This committee is checking the agency itself through CONGRESSIONAL OVERSIGHT.'),c('RULEMAKING by the congressional committee.',false,'A hearing lets Congress investigate and ask questions. It does not itself issue FDA’s regulation.')]},
{ id:'hearingLimit',wing:'Who checks the work?',art:'hearing',speaker:'Committee chair',line:'Congress limits how much FDA can spend on inspections. Which power is it using?',term:'POWER OF THE PURSE',source:'TB 2.4 #33; notes Part 3',options:[c("POWER OF THE PURSE",true,"Congress can fund a program or limit its funding. A committee recommendation alone cannot release money."),c("JUDICIAL REVIEW",false,"Courts review legality. Which power lets Congress control spending?"),c("DISCRETIONARY AUTHORITY",false,"FDA can choose some details within the law. Congress sets the funding limit.")]},
{ id:'funding',wing:'Who checks the work?',art:'budget',speaker:'Budget clerk',line:'Congress created the program. What provides the money to run it?',term:'APPROPRIATION',source:'TB 2.4 #33',options:[c('An APPROPRIATION.',true,'Congress uses the POWER OF THE PURSE through an APPROPRIATION. Authorization gives the program its job; an appropriation provides spending authority.'),c('An AUTHORIZATION.',false,'An AUTHORIZATION establishes or continues a program. An APPROPRIATION provides spending authority.'),c('The president’s AGENDA.',false,'The president can propose a budget. Congress decides which funding to enact.')]},
{ id:'president',wing:'Who checks the work?',art:'president',speaker:'New agency leader',line:'The president wants FDA to focus on misleading labels. What do we call these policy priorities?',term:'AGENDA',source:'CED 2.14B; notes Part 3',options:[c('The president’s AGENDA.',true,'An agenda sets priorities. FDA still has to follow the law.'),c('An APPROPRIATION.',false,'An appropriation provides money. The president is choosing a focus.'),c('A final REGULATION.',false,'A priority guides the work. A regulation sets a binding requirement.')] },
{ id:'mission',wing:'Who checks the work?',art:'president',speaker:'Department leader',line:'How can the president guide FDA while the label law stays in place?',term:'AGENDA',source:'Lesson 2.4 presidential priorities',options:[c("Direct FDA to focus on online warnings.",true,"The president can set priorities for executive agencies. FDA still has to carry out the law Congress passed."),c("Cancel the parts of the law FDA dislikes.",false,"A president cannot erase part of a law by directing an agency to ignore it."),c("Give FDA more money without congressional approval.",false,"A president can request more money. Congress decides whether to provide it.")]},
{ id:'inspection',wing:'5 · Check and correct',art:'inspection',speaker:'FDA inspector',line:'Inspectors compare actual packages to the final rule. What are they doing?',term:'COMPLIANCE MONITORING',source:'Notes Part 3',exhibit:'inspection',options:[c('COMPLIANCE MONITORING',true,'Checking real conduct against the final rule reveals whether a violation occurred.'),c('CONGRESSIONAL OVERSIGHT',false,'Congress checks the agency. Here inspectors check the company.'),c('RULEMAKING',false,'The rule already exists. Inspectors are checking whether the company follows it.')]},
{ id:'finding',wing:'5 · Check and correct',art:'inspection',speaker:'FDA inspector',line:'The deadline passed. FDA proves a company left off the warning. What is ordering a fix called?',term:'ENFORCEMENT',source:'Notes Part 2 step 5',options:[c("ENFORCEMENT",true,"FDA uses its legal authority to require a correction after it confirms a violation."),c("COMPLIANCE MONITORING",false,"Inspectors already checked the label. Now FDA is taking action."),c("RULEMAKING",false,"The rule already exists. FDA is responding to a violation.")]},
{ id:'correction',wing:'5 · Check and correct',art:'correction',speaker:'Company manager',line:'The company paid a fine. How can FDA tell if it fixed the problem?',term:'ENFORCEMENT',source:'Notes monitoring/correction',exhibit:'corrected',options:[c("Check the updated label.",true,"Paying a FINE is a penalty. Inspectors check the new listing to see whether the warning is visible."),c("Check the payment receipt.",false,"A receipt proves the company paid. Does it show what shoppers see?"),c("Count the public comments.",false,"Comments helped shape the rule. Now FDA needs to see the label.")]},
{ id:'triangle',kind:'triangle',wing:'Who gets a say?',art:'triangle',speaker:'Association representative',line:'Place each partner beside what it contributes. Then name their continuing three-way relationship.',term:'IRON TRIANGLE',source:'TB 2.4 #49; notes Part 4',exhibit:'triangle',options:[c('An IRON TRIANGLE.',true,'FDA contributes expertise and administration. Industry supplies practical information and political support. Committee members recommend legislation and resources. Repeated exchanges form an IRON TRIANGLE; outsiders may have less access.'),c('An ISSUE NETWORK with changing participants.',false,'An ISSUE NETWORK has wider participation and shifting coalitions. These three regular partners form an IRON TRIANGLE.'),c('JUDICIAL REVIEW.',false,'JUDICIAL REVIEW is a court checking legality. Here the clue is a continuing relationship among an agency, committee and interest group.')]},
{ id:'network',wing:'Who gets a say?',art:'meeting',speaker:'Meeting facilitator',line:'What is an ISSUE NETWORK?',term:'ISSUE NETWORK',source:'Notes Part 4; concept-practice issue-network item',options:[c('People with varied roles debating one policy issue.',true,'An ISSUE NETWORK includes people with different interests and expertise. Participants and alliances can change.'),c('Career employees working in one government office.',false,'Career staff belong to the CIVIL SERVICE. Think about who else joins the debate.'),c('Three regular partners exchanging policy support.',false,'Three continuing agency–committee–interest-group partners describe an IRON TRIANGLE. An ISSUE NETWORK is wider and more changeable.')]},
{ id:'influence',wing:'Who gets a say?',art:'meeting',speaker:'Interest-group representative',line:'Scientists, companies and advocates form shifting alliances over labels. What does this illustrate?',term:'ISSUE NETWORK',source:'Notes Part 4; concept-practice triangle/network contrast',options:[c('An ISSUE NETWORK.',true,'An ISSUE NETWORK has wider participation and shifting alliances. An IRON TRIANGLE links three regular partners: an agency, a congressional committee and an interest group. Either can influence decisions; influence does not give participants government authority.'),c('An IRON TRIANGLE.',false,'An IRON TRIANGLE describes the relatively stable agency–committee–interest-group relationship. The wider, changing group is an ISSUE NETWORK.'),c('CONGRESSIONAL OVERSIGHT.',false,'CONGRESSIONAL OVERSIGHT is Congress checking agency work. An ISSUE NETWORK is the wider, changing set of policy participants.')]},
{ id:'court',wing:'Who checks the work?',art:'court',speaker:'Agency lawyer',line:'A company challenges the rule in court. What can a judge decide through JUDICIAL REVIEW?',term:'JUDICIAL REVIEW',source:'Notes legal authority; unit synthesis transfer',options:[c("Did FDA follow the law?",true,"A court can check whether FDA stayed within the power Congress gave it."),c("Which label would sell best?",false,"Product sales do not determine whether FDA acted legally."),c("How much funding should FDA get?",false,"Congress decides funding. A judge checks whether the rule is lawful.")]},
{ id:'transfer',wing:'A new file · Use what you learned',art:'hall',kind:'doors',speaker:'Records clerk',line:'A new law assigns water standards to EPA. Who chooses the detailed limits?',term:'DISCRETIONARY AUTHORITY',source:'TB 2.4 #35; independent transfer',options:[c('EPA’s water-standards office',true,'New agency, same relationship: Congress delegates a job; agency specialists use DISCRETIONARY AUTHORITY within it.'),c('A private water company’s board',false,'The company may supply evidence, but Congress assigned the government standard-setting job to EPA.'),c('The campaign office',false,'Political campaigning is not the agency’s rulemaking process.')]},
{ id:'transferCheck',wing:'A new file · Use what you learned',art:'water',speaker:'Committee chair',line:'A committee questions EPA about spending water funds on a display. What is this check?',term:'CONGRESSIONAL OVERSIGHT',source:'TB 2.4 #23, #30; independent transfer',options:[c('CONGRESSIONAL OVERSIGHT.',true,'CONGRESSIONAL OVERSIGHT checks how the agency used its authority and resources. This spending check is separate from whether a company meets a water standard.'),c('COMPLIANCE MONITORING.',false,'The question is about agency spending, not a company’s compliance with a water requirement.'),c('RULEMAKING.',false,'A hearing can investigate and press for answers. It does not itself adopt the agency’s rule.')]}
];
const concepts={
'MERIT SYSTEM':'Hiring and promotion based on skills and performance.',
'POLITICAL PATRONAGE':'Government jobs rewarding political loyalty or service.',
'CIVIL SERVICE':'The civilian government workforce; many career staff stay across administrations.',
'DEPARTMENT':'An organization responsible for a broad policy area.',
'AGENCY':'An organization carrying out a specific public function.',
'COMMISSION':'An organization often led by several commissioners.',
'GOVERNMENT CORPORATION':'A public-service provider using business-like methods.',
'FEDERAL BUREAUCRACY':'The departments and agencies that put federal laws into action.',
'DELEGATED AUTHORITY':'Power a law gives an agency for an assigned job.',
'DISCRETIONARY AUTHORITY':'Room the law leaves an agency to decide the details.',
'RULEMAKING':'The process an agency uses to develop regulations.',
'PROPOSED RULE':'An agency’s draft requirement, open for public response.',
'PUBLIC COMMENTS':'Feedback people send an agency about a proposed rule before it becomes final.',
'REGULATION':'An agency requirement issued under legal authority.',
'IMPLEMENTATION':'Putting a policy into practice through real changes.',
'CONGRESSIONAL OVERSIGHT':'Congress checking how officials carry out laws.',
'POWER OF THE PURSE':'Congress’s power to provide, limit or withhold funds.',
'APPROPRIATION':'A law giving spending authority for a specific purpose.',
'AUTHORIZATION':'A law creating or continuing a program and defining its job.',
'AGENDA':'An administration’s policy priorities.',
'COMPLIANCE MONITORING':'Checking whether people follow a rule.',
'ENFORCEMENT':'Taking action when someone breaks a rule.',
'FINE':'Money someone must pay for breaking a rule.',
'IRON TRIANGLE':'A steady partnership among an agency, a congressional committee and an interest group.',
'ISSUE NETWORK':'A wider policy debate with varied participants and changing alliances.',
'JUDICIAL REVIEW':'Courts checking whether government actions follow the law.'
};
// First-use definition exchanges stay with the relevant person, not in a glossary room.
const recallSchedule={
 law:['DELEGATED AUTHORITY'],
 staff:['MERIT SYSTEM','POLITICAL PATRONAGE'],
 organization:['DEPARTMENT','AGENCY','GOVERNMENT CORPORATION'],
 hearingLimit:['POWER OF THE PURSE','AUTHORIZATION'],
 correction:['FINE']
};
const recallDistractors={
  "DELEGATED AUTHORITY": [
    "An agency’s freedom to act outside its legal assignment.",
    "An agency’s spending request sent to the president."
  ],
  "MERIT SYSTEM": [
    "Career jobs awarded as a reward for political loyalty.",
    "Career jobs filled by public elections for each position."
  ],
  "POLITICAL PATRONAGE": [
    "Government jobs based on training and skills.",
    "Government jobs chosen by voters, not supervisors."
  ],
  "DEPARTMENT": [
    "An organization handling one specialized public task.",
    "An outside group seeking changes to public policy."
  ],
  "AGENCY": [
    "Private organizations selling goods to customers.",
    "Citizens voting directly on proposed federal laws."
  ],
  "GOVERNMENT CORPORATION": [
    "Private businesses without public-service duties.",
    "Legislative groups investigating executive officials."
  ],
  "POWER OF THE PURSE": [
    "The president’s control over enacted spending laws.",
    "A company’s control over the public review budget."
  ],
  "AUTHORIZATION": [
    "A law providing spending authority for a public program.",
    "A budget proposal asking for program money."
  ],
  "FINE": [
    "A fee owed even when all requirements are met.",
    "A payment requested to join a public policy debate."
  ]
};
const definitionRooms={
 continuity:'CIVIL SERVICE',organization:'FEDERAL BUREAUCRACY',commission:'COMMISSION',
 details:'DISCRETIONARY AUTHORITY',research:'RULEMAKING',proposal:'PROPOSED RULE',
 comments:'PUBLIC COMMENTS',final:'REGULATION',implementation:'IMPLEMENTATION',
 testimony:'CONGRESSIONAL OVERSIGHT',funding:'APPROPRIATION',president:'AGENDA',
 inspection:'COMPLIANCE MONITORING',finding:'ENFORCEMENT',triangle:'IRON TRIANGLE',
 network:'ISSUE NETWORK',court:'JUDICIAL REVIEW'
};
function question(s){
 const room=rooms[s.index];
 if(!room)return null;
 if(s.solved.includes(room.id))return {...room,recall:false};

 const count=s.recallProgress?.[room.id]||0,term=recallSchedule[room.id]?.[count];
 if(term){
  return {id:room.id+':'+term,term,recall:true,
   line:term==='PUBLIC COMMENTS'?'What are PUBLIC COMMENTS?':'What does '+term+' mean?',
   options:[c(concepts[term],true,term+': '+concepts[term]),...recallDistractors[term].map(label=>c(label,false,'Not quite. '+term+' means: '+concepts[term]))]};
 }
 return officeRecheck(s,room)||{...room,recall:false};
}
// Recall stays with the casework it prepares the player to do.
const recallOffices={
 'MERIT SYSTEM':['personnel','Hiring clerk'],'POLITICAL PATRONAGE':['personnel','Hiring clerk'],
 'CIVIL SERVICE':['personnel','Career employee'],'DEPARTMENT':['directory','Directory clerk'],
 'AGENCY':['lab','Agency researcher'],'COMMISSION':['directory','Directory clerk'],
 'GOVERNMENT CORPORATION':['mailroom','Postal clerk'],'FEDERAL BUREAUCRACY':['directory','Directory clerk'],
 'DELEGATED AUTHORITY':['legal','Agency lawyer'],'DISCRETIONARY AUTHORITY':['lab','Agency researcher'],
 'RULEMAKING':['publication','Rulemaking clerk'],'PROPOSED RULE':['publication','Publication clerk'],
 'PUBLIC COMMENTS':['public','Public-comment clerk'],'REGULATION':['press','Publication clerk'],
 'IMPLEMENTATION':['company','Company manager'],'CONGRESSIONAL OVERSIGHT':['hearing','Committee chair'],
 'POWER OF THE PURSE':['budget','Budget clerk'],'AUTHORIZATION':['legal','Agency lawyer'],
 'APPROPRIATION':['budget','Budget clerk'],'AGENDA':['president','Agency leader'],
 'COMPLIANCE MONITORING':['inspection','Inspector'],'ENFORCEMENT':['correction','Inspector'],
 'FINE':['correction','Inspector'],'IRON TRIANGLE':['triangle','Committee member'],
 'ISSUE NETWORK':['meeting','Meeting facilitator'],'JUDICIAL REVIEW':['court','Agency lawyer']
};
function scene(s){
 const room=rooms[s.index],q=question(s);
 if(!q?.recall)return room||null;
 const [art,speaker]=recallOffices[q.term];
 return {...room,kind:'conversation',art,speaker,view:undefined};
}
const stages=['Pass the law','Draft the rule','Review comments and revise','Apply the final rule','Check and fix violations'];
function initial(seed=Date.now()){return {version:2,seed:seed>>>0,index:0,solved:[],attempts:{},answers:{},order:[],orderPassed:false,reflections:{choice:'',check:''},complete:false,started:false};}
const previousIds=['staff', 'continuity', 'organization', 'commission', 'law', 'details', 'limit', 'research', 'proposal', 'comments', 'retest', 'newNotice', 'final', 'implementation', 'dates', 'summons', 'testimony', 'hearingLimit', 'funding', 'president', 'mission', 'inspection', 'finding', 'correction', 'triangleRoute', 'triangle', 'network', 'coalition', 'influence', 'court', 'transfer', 'transferCheck'];
function validate(s){
 if(!s||![1,2].includes(s.version)||!Array.isArray(s.solved))return false;
 const ids=s.version===1?previousIds:rooms.map(room=>room.id);
 return Number.isInteger(s.index)&&s.index>=0&&s.index<=ids.length&&s.solved.every(id=>ids.includes(id));
}
function restore(s){
 if(!validate(s))return null;
 if(s.version===2)return s;
 const solved=s.solved.filter(id=>rooms.some(room=>room.id===id));
 const remaining=rooms.findIndex(room=>!solved.includes(room.id));
 const inOffice=s.index<4&&!s.arrival&&(s.roomVisit||s.solved.length||Object.keys(s.attempts||{}).length);
 const index=inOffice?s.index+1:remaining<0?rooms.length:remaining;
 return {...s,version:2,solved,index};
}
function options(s){const q=question(s);return q.options.map((x,i)=>({...x,id:i})).sort((a,b)=>rank(s.seed,q.id+':'+a.id)-rank(s.seed,q.id+':'+b.id));}
function rank(seed,key){let h=seed>>>0;for(const ch of key)h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;h=Math.imul(h^(h>>>16),2246822507)>>>0;return (h^(h>>>13))>>>0;}
function choose(old,id){
 const r=rooms[old.index],q=question(old),o=q?.options[id];if(!o)return {ok:false,state:old};
 if(!q.recall&&r.kind==='triangle'&&!triangleCorrect(old))return {ok:false,state:old,reply:'Match the three partners to their contributions first.'};
 const attemptKey=q.recall?q.id:r.id,s={...old,attempts:{...old.attempts,[attemptKey]:(old.attempts[attemptKey]||0)+1},answers:{...old.answers}};
 if(o.ok){if(q.adaptive){s.rechecks={...old.rechecks,[r.id]:q.term};}else if(q.recall){s.recallProgress={...old.recallProgress,[r.id]:(old.recallProgress?.[r.id]||0)+1};s.recallAnswers={...old.recallAnswers,[q.id]:o.label};}else{s.solved=[...new Set([...old.solved,r.id])];s.answers[r.id]=o.label;}}
 const hint=!o.ok&&s.attempts[attemptKey]>=2&&concepts[q.term];
 return {ok:o.ok,state:s,reply:hint?'Clue — '+hint:o.reply,term:q.term,recall:q.recall};
}

function advance(old){
 const room=rooms[old.index];
 if(!room||!old.solved.includes(room.id))return old;
 // A saved game from the original office-first route still needs the law.
 let index=room.id==='commission'&&!old.solved.includes('law')?0:old.index+1;
 while(rooms[index]&&old.solved.includes(rooms[index].id))index++;
 return {...old,index};
}
const triangleMembers=[{label:'FDA',role:'Carries out the program and supplies expertise'},{label:'Congressional committee',role:'Develops legislation and checks the agency'},{label:'Manufacturers’ association',role:'Supplies industry information and political support'}];
function placeTriangle(old,member,slot){if(!Number.isInteger(member)||member<0||member>2||!Number.isInteger(slot)||slot<0||slot>2)return old;const slots=[0,1,2].map(i=>old.triangleSlots?.[i]??null),from=slots.indexOf(member),displaced=slots[slot];slots[slot]=member;if(from>=0&&from!==slot)slots[from]=displaced;return {...old,triangleSlots:slots,triangleChecked:false};}
function triangleCorrect(s){return [0,1,2].every(i=>s.triangleSlots?.[i]===i);}
function orderCorrect(order){return order.length===5&&stages.every((_,i)=>order[i]===i);}
const essentialQuestion='How do federal agencies turn laws into action, and who shapes or checks that work?';
// The stage numbers reuse the student's ordered slips. Direction and oversight can occur throughout.
const report=[
 [0,'Congress passes a law. The power it gives an agency to act is called ','DELEGATED AUTHORITY','.','Who gave the agency its power?'],
 ['The president','The president sets priorities for executive agencies through a policy ','AGENDA','.','Look for the term for policy priorities.'],
 [1,'An agency uses ','DISCRETIONARY AUTHORITY',' to choose details the law leaves open.','Which power lets the agency make choices within the law?'],
 [2,'People send evidence and ideas as ','PUBLIC COMMENTS','. The agency uses them to improve the draft.','What can people submit about a draft rule?'],
 [3,'The agency publishes a final rule. Training staff to put it into practice is ','IMPLEMENTATION','.','Which term means putting a policy into practice?'],
 [4,'Inspectors check whether people follow the rule. This is ','COMPLIANCE MONITORING','.','Inspectors are checking for a violation. They have not found one yet.'],
 ['If a rule is broken','Requiring a company to fix a proven violation is an example of ','ENFORCEMENT','.','Which term means taking action after a violation?'],
 ['Congress checks','When a committee asks agency leaders to explain their work, it exercises ','CONGRESSIONAL OVERSIGHT','.','Who is checking the agency itself?']
];
function reportCorrect(s){
 return report.every((row,i)=>s.reportWords?.[i]===row[2]);
}
function placeWord(s,word,index){
 if(!report.some(row=>row[2]===word)||!Number.isInteger(index)||index<0||index>=report.length)return s;
 const reportWords=report.map((_,i)=>s.reportWords?.[i]||null);
 const from=reportWords.indexOf(word);
 if(from>=0)reportWords[from]=reportWords[index];
 reportWords[index]=from===index?null:word;
 return {...s,reportWords};
}
function finish(old){
 if(old.index!==rooms.length||!rooms.every(r=>old.solved.includes(r.id))||!orderCorrect(old.order)||!old.orderPassed||!reportCorrect(old))return {ok:false,state:old};
 return {ok:true,state:{...old,complete:true}};
}
const reviewGroups=[
 ['MERIT SYSTEM','POLITICAL PATRONAGE','CIVIL SERVICE','FEDERAL BUREAUCRACY'],
 ['DEPARTMENT','AGENCY','COMMISSION','GOVERNMENT CORPORATION'],
 ['DELEGATED AUTHORITY','DISCRETIONARY AUTHORITY','AUTHORIZATION','APPROPRIATION'],
 ['AUTHORIZATION','APPROPRIATION','POWER OF THE PURSE','CONGRESSIONAL OVERSIGHT'],
 ['RULEMAKING','PROPOSED RULE','PUBLIC COMMENTS','REGULATION'],
 ['IMPLEMENTATION','RULEMAKING','ENFORCEMENT','COMPLIANCE MONITORING'],
 ['COMPLIANCE MONITORING','ENFORCEMENT','FINE','JUDICIAL REVIEW'],
 ['IRON TRIANGLE','ISSUE NETWORK','FEDERAL BUREAUCRACY','CIVIL SERVICE'],
 ['AGENDA','CONGRESSIONAL OVERSIGHT','JUDICIAL REVIEW','POWER OF THE PURSE']
];

// These hosts can use a missed idea in a different part of the case.
const recheckHosts={
 organization:['MERIT SYSTEM','POLITICAL PATRONAGE'],
 research:['CIVIL SERVICE','DEPARTMENT','AGENCY','COMMISSION','GOVERNMENT CORPORATION','FEDERAL BUREAUCRACY','DELEGATED AUTHORITY'],
 newNotice:['RULEMAKING','PROPOSED RULE','PUBLIC COMMENTS','DISCRETIONARY AUTHORITY'],
 funding:['POWER OF THE PURSE','AUTHORIZATION','CONGRESSIONAL OVERSIGHT'],
 mission:['MERIT SYSTEM','POLITICAL PATRONAGE','CIVIL SERVICE','DEPARTMENT','AGENCY','COMMISSION','GOVERNMENT CORPORATION','FEDERAL BUREAUCRACY'],
 inspection:['FEDERAL BUREAUCRACY','IMPLEMENTATION','REGULATION','AGENDA','PUBLIC COMMENTS','PROPOSED RULE','RULEMAKING'],
 network:['IRON TRIANGLE','PUBLIC COMMENTS'],
 court:['RULEMAKING','PUBLIC COMMENTS','COMPLIANCE MONITORING','ENFORCEMENT','FINE','REGULATION'],
 transferCheck:['IRON TRIANGLE','DELEGATED AUTHORITY','DISCRETIONARY AUTHORITY','CONGRESSIONAL OVERSIGHT','APPROPRIATION','AUTHORIZATION','POWER OF THE PURSE','ISSUE NETWORK','JUDICIAL REVIEW']
};
const recheckPrompts={
 'MERIT SYSTEM':'Two applicants want a public-service job. The hiring office compares work samples and chooses the stronger candidate. What hiring principle are they using?',
 'POLITICAL PATRONAGE':'A supervisor offers a public-service job as a reward for working on her campaign. What does that example illustrate?',
 'CIVIL SERVICE':'The lab’s career chemists keep testing products after a new administration takes office. Which group do the chemists belong to?',
 'DEPARTMENT':'HHS oversees public health, medical research and other federal health responsibilities through several organizations. What kind of organization is HHS?',
 'AGENCY':'FDA handles a specialized part of HHS’s work, including regulating particular products. Which category describes FDA here?',
 'COMMISSION':'At another regulator, five members share responsibility for the organization’s major decisions. What structure does that suggest?',
 'GOVERNMENT CORPORATION':'The Postal Service delivers mail as a public service and charges for postage and other services. Which kind of organization does this illustrate?',
 'FEDERAL BUREAUCRACY':'Departments, regulators and career staff across government put Congress’s laws into action. Which term names that wider system?',
 'DELEGATED AUTHORITY':'A law assigns an agency the job of setting product standards. What gives the agency the legal power to act on that assignment?',
 'DISCRETIONARY AUTHORITY':'The law requires clearer labels but leaves the size of the warning up to the agency. What lets the agency choose that detail?',
 'RULEMAKING':'Researchers test options, the agency publishes a draft, and the staff revise it after considering evidence. What process are they carrying out?',
 'PROPOSED RULE':'The agency publishes its new draft website requirement and invites a response before making a final decision. What has it published?',
 'PUBLIC COMMENTS':'An agency asks people to respond to a proposed rule before a deadline. Residents submit letters suggesting changes. What are those letters called?',
 'REGULATION':'An inspector uses the agency’s final label rule as the benchmark. What kind of requirement is that?',
 'IMPLEMENTATION':'Once the final requirement takes effect, staff train inspectors and the company replaces its labels. What part of the work do those changes illustrate?',
 'CONGRESSIONAL OVERSIGHT':'A committee asks an agency for records so it can see how the agency used its resources. What check is the committee using?',
 'POWER OF THE PURSE':'Congress increases funding for reviewers and specifies how the agency may spend it. Which congressional power is at work?',
 'AUTHORIZATION':'Congress establishes a new testing program and defines what the agency may do. Which kind of law does that?',
 'APPROPRIATION':'Congress enacts a separate measure providing money for an agency’s tests. Which funding tool provides that spending authority?',
 'AGENDA':'The administration makes misleading labels its first priority while the agency continues to carry out the same law. What has changed?',
 'COMPLIANCE MONITORING':'The case file shows inspectors comparing actual listings with the final requirement before deciding whether they found a violation. What were they doing at that point?',
 'ENFORCEMENT':'Records show a violation, and the agency orders the company to correct it using a remedy the law permits. What is that response called?',
 'FINE':'FDA requires a company to pay money for breaking the rule. What is this penalty called?',
 'IRON TRIANGLE':'The wider public meeting is new. For years, the same committee, agency office and manufacturers’ association have exchanged information and support. What describes the continuing three-way relationship?',
 'ISSUE NETWORK':'Scientists, local officials, businesses and advocates take different sides on an EPA proposal, and the groups shift as the debate changes. What describes that pattern?',
 'JUDICIAL REVIEW':'After the hearing, a company files suit. A judge checks whether the agency acted within its legal power and followed required procedures. What is the judge doing?'
};

function officeRecheck(s,host){
 const eligible=recheckHosts[host.id];
 if(!eligible||s.rechecks?.[host.id]||Object.keys(s.rechecks||{}).length>=6)return null;
 const reviewed=new Set();
 const support=new Set();
 for(const [id,term] of Object.entries(s.rechecks||{})){
  if((s.attempts?.[id+':recheck:'+term]||0)>1&&!support.has(term))support.add(term);
  else reviewed.add(term);
 }
 const misses=new Map(eligible.filter(term=>!reviewed.has(term)).map(term=>[term,0]));
 for(const room of rooms.slice(0,s.index)){
  if(room.art===host.art||!s.solved.includes(room.id))continue;
  const checks=[[room.id,room.term],...(recallSchedule[room.id]||[]).map(term=>[room.id+':'+term,term])];
  for(const [id,term] of checks){
   if(misses.has(term))misses.set(term,misses.get(term)+Math.max(0,(s.attempts?.[id]||0)-1));
  }
 }
 const [term,count]=[...misses].sort((a,b)=>b[1]-a[1])[0]||[];
 if(!count)return null;
 const needsHelp=support.has(term)||count>1;
 const choices=reviewGroups.find(group=>group.includes(term));
 return {id:host.id+':recheck:'+term,term,recall:true,adaptive:true,line:needsHelp?'Which term fits? '+concepts[term]:recheckPrompts[term],
  options:choices.map(label=>c(label,label===term,label+': '+concepts[label]+(label===term?'':' Try the clue in this case again.')))};
}

const api={recallOffices,essentialQuestion,report,reportCorrect,placeWord,rooms,concepts,recheckPrompts,stages,recallSchedule,definitionRooms,question,scene,triangleMembers,placeTriangle,triangleCorrect,initial,validate,restore,options,choose,advance,orderCorrect,finish};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionCase=api;
})(typeof window==='undefined'?globalThis:window);
