(function(root){'use strict';
const c=(label,ok,reply)=>({label,ok,reply});
const rooms=[
{ id:'law',wing:'1 · Pass the law',art:'legal',speaker:'Agency lawyer',line:'A bill has become law. Who passed the bill assigning FDA the job of setting label rules?',term:'DELEGATED AUTHORITY',source:'TB 2.4 #5, #35',options:[c('Congress',true,'Congress passed the bill. The law gives FDA power to set label requirements.'),c('Manufacturers’ association',false,'The industry group can ask for a policy. It cannot give FDA government power.'),c('The president’s policy office',false,'The president can set lawful priorities, but Congress’s law gives FDA this packaging assignment and authority.')]},
{ id:'staff', wing:'People who do the work', art:'personnel', speaker:'Personnel clerk', line:'A director gives a career job to a campaign helper instead of the best qualified applicant. What happened?', term:'MERIT SYSTEM', source:'Practice merit item; notes Part 2', options:[c('POLITICAL PATRONAGE is replacing merit.',true,'POLITICAL PATRONAGE rewards political loyalty with jobs. The MERIT SYSTEM uses qualifications and performance. Many career CIVIL SERVICE staff keep their expertise when administrations change.'),c('The MERIT SYSTEM rewards campaign work.',false,'Political loyalty does not show someone is qualified for a career job. That confuses POLITICAL PATRONAGE with the MERIT SYSTEM.'),c('The CIVIL SERVICE elects every employee.',false,'Career CIVIL SERVICE jobs are unelected. Qualifications and performance are the basis of the MERIT SYSTEM.')] },
{ id:'continuity',wing:'People who do the work',art:'personnel',speaker:'Career researcher',line:'What do we call the civilian workforce that keeps agencies running across elections?',term:'CIVIL SERVICE',source:'TB 2.4 #4',options:[c('The CIVIL SERVICE.',true,'Career CIVIL SERVICE employees often serve across administrations. That continuity gives agencies knowledge and experience.'),c('The FEDERAL BUREAUCRACY.',false,'The FEDERAL BUREAUCRACY is the wider organization. CIVIL SERVICE names its civilian workforce.'),c('An ISSUE NETWORK.',false,'An ISSUE NETWORK includes varied participants in a policy debate. The CIVIL SERVICE is the civilian government workforce.')]},
{ id:'organization',wing:'People who do the work',art:'mailroom',speaker:'Directory clerk',line:'What do we call the federal offices that carry out laws?',term:'FEDERAL BUREAUCRACY',source:'Notes Part 1',options:[c('The FEDERAL BUREAUCRACY.',true,'The FEDERAL BUREAUCRACY divides work among departments, agencies, commissions and government corporations. FDA is an agency within HHS.'),c('POLITICAL PATRONAGE.',false,'POLITICAL PATRONAGE rewards political loyalty with jobs. Departments and agencies that carry out laws are the FEDERAL BUREAUCRACY.'),c('An ISSUE NETWORK.',false,'An ISSUE NETWORK brings varied participants into a policy debate. These departments and agencies form the FEDERAL BUREAUCRACY.')]},
{ id:'commission',wing:'People who do the work',art:'directory',speaker:'Directory clerk',line:'Which type of organization often has several leaders?',term:'COMMISSION',source:'TB 2.4 #34, #48',options:[c('A COMMISSION.',true,'A COMMISSION often has several leaders. Independent regulatory commissions generally have more insulation from direct presidential control, while still facing legal limits and accountability.'),c('A DEPARTMENT.',false,'A DEPARTMENT handles a broad policy area. A COMMISSION often shares leadership among several commissioners.'),c('A GOVERNMENT CORPORATION.',false,'A GOVERNMENT CORPORATION supplies a public service using business-like practices. The clue here is several commissioners sharing leadership.')]},
{ id:'details',wing:'2 · Draft the rule',art:'lab',speaker:'FDA supervisor',line:'Congress wants clearer labels. What does DISCRETIONARY AUTHORITY let FDA do?',term:'DISCRETIONARY AUTHORITY',source:'TB 2.4 #13',options:[c('Choosing details within the law.',true,'FDA can choose the label format. This law gives it no power to create a new tax.'),c('Giving specialists a new legal assignment.',false,'Giving a legal assignment is DELEGATED AUTHORITY. DISCRETIONARY AUTHORITY is choosing details within that assignment.'),c('Deciding the budget for a public program.',false,'Congress’s funding decisions use the POWER OF THE PURSE. DISCRETIONARY AUTHORITY concerns details within a legal assignment.')]},
{ id:'research',wing:'2 · Draft the rule',art:'lab',speaker:'Researcher',line:'FDA studies labels, proposes a rule, hears comments and finalizes it. What is this process?',term:'RULEMAKING',source:'Notes Part 2 research',exhibit:'packages',options:[c('RULEMAKING.',true,'The study in this case finds candy pictures create mix-ups. Clear nicotine/flavor labels distinguish products; batch codes link them to company records. FDA uses these findings in RULEMAKING.'),c('ENFORCEMENT.',false,'ENFORCEMENT responds to a violation of an existing requirement. Developing a rule is RULEMAKING.'),c('CONGRESSIONAL OVERSIGHT.',false,'CONGRESSIONAL OVERSIGHT checks how agencies carry out laws. Developing a regulation is RULEMAKING.')]},
{ id:'proposal',wing:'2 · Draft the rule',art:'publication',speaker:'Publication clerk',line:'What do we call the draft FDA publishes for feedback?',term:'PROPOSED RULE',source:'TB 2.4 #18; notes Part 2',options:[c('A proposed rule.',true,'FDA publishes the PROPOSED RULE and its explanation in the Federal Register. It is a draft, not an enforceable final requirement.'),c('An AUTHORIZATION.',false,'An AUTHORIZATION establishes or continues a program. FDA is publishing a PROPOSED RULE for public response.'),c('A final REGULATION.',false,'A final REGULATION follows the required review. This document is still a PROPOSED RULE, open to comments.')]},
{ id:'comments',wing:'3 · Hear feedback and revise',art:'public',speaker:'Public-comment clerk',line:'A shop owner sends photos showing a problem with our draft. What are these submissions called?',term:'PUBLIC COMMENTS',source:'Notes Part 2; practice issue-network item',options:[c('PUBLIC COMMENTS',true,'FDA considers the photos as evidence. Comments can change a draft.'),c('CONGRESSIONAL OVERSIGHT',false,'That would involve Congress checking FDA. This evidence came from the public.'),c('JUDICIAL REVIEW',false,'A court reviews legality. A shop owner is offering evidence on a draft.')]},
{ id:'retest',wing:'3 · Hear feedback and revise',art:'retest',speaker:'Researcher',line:'The photos show confusing online labels. What should FDA do next?',term:'RULEMAKING',source:'Notes Part 2 evidence return',options:[c('Return to research and consider revisions.',true,'The new evidence sends the case back to research. FDA must connect its decision to evidence, not simply keep moving forward.'),c('Penalize shops for violating the draft.',false,'This is new evidence about the proposal. It is not an established violation of an enforceable final rule.'),c('Finalize the draft before evaluating the photos.',false,'The point of comments is to let the agency learn about problems before finalizing its decision.')]},
{ id:'newNotice',wing:'3 · Hear feedback and revise',art:'publication',speaker:'Rulemaking clerk',line:'Our revised draft now covers online listings. What comes before we finalize this addition?',term:'PUBLIC COMMENTS',source:'Notes process plus retained game return',options:[c('Publish the change for PUBLIC COMMENTS.',true,'The new store-page requirement goes back for PUBLIC COMMENTS. The route returns because the proposal changed, not because your earlier work disappeared.'),c('Use CONGRESSIONAL OVERSIGHT to approve the change.',false,'CONGRESSIONAL OVERSIGHT does not replace public comments. People need a chance to respond to this new part of the proposal.'),c('Start ENFORCEMENT before collecting new evidence.',false,'ENFORCEMENT addresses existing violations. This new requirement still needs public procedure before becoming final.')]},
{ id:'final',wing:'4 · Finalize and put into practice',art:'press',speaker:'Publication clerk',line:'What makes this final label rule a REGULATION?',term:'REGULATION',source:'Notes Part 2 step 4',exhibit:'final',options:[c('An AGENCY requirement under a federal law.',true,'FDA publishes the final REGULATION: clear nicotine/flavor labels, batch codes, matching store information, and no candy pictures. These address the observed mix-ups and make products traceable.'),c('A PROPOSED RULE that still invites changes.',false,'A PROPOSED RULE is still a draft. A final REGULATION sets requirements under the law Congress already passed.'),c('An AUTHORIZATION establishing a new program.',false,'An AUTHORIZATION establishes or continues a program. The agency’s final requirement under that law is a REGULATION.')]},
{ id:'implementation',wing:'4 · Finalize and put into practice',art:'company',speaker:'Company manager',line:'Which action puts the rule into practice through IMPLEMENTATION?',term:'IMPLEMENTATION',source:'TB 2.4 #16, #41, #57',exhibit:'packages',options:[c('Change products and prepare staff to run the program.',true,'IMPLEMENTATION makes the policy work. Companies adapt their products; FDA organizes its own staff, guidance and monitoring.'),c('Publish a final announcement without making changes.',false,'FDA provides requirements and guidance. The company must change its own products and listings; FDA checks compliance.'),c('Hold another hearing instead of updating products.',false,'A legal instruction still needs people, systems and real changes to put it into practice.')]},
{ id:'dates',wing:'4 · Finalize and put into practice',art:'company',speaker:'Company manager',line:'The rule takes effect in 30 days. Product changes are due in 18 months. Which date governs those changes?',term:'IMPLEMENTATION',source:'Notes effective versus compliance dates',options:[c('The COMPLIANCE DEADLINE: 18 months.',true,'The effective date starts the rule’s legal operation. The compliance deadline is when these company changes must be finished.'),c('The EFFECTIVE DATE: 30 days.',false,'The EFFECTIVE DATE starts the rule’s legal operation. The COMPLIANCE DEADLINE gives companies 18 months to finish these changes.'),c('The PUBLIC COMMENTS deadline.',false,'The PUBLIC COMMENTS deadline ends input on the proposal. The COMPLIANCE DEADLINE is when company changes must be finished.')]},
{ id:'summons',wing:'Who checks the work?',art:'hall',kind:'doors',speaker:'Messenger',line:'Congress wants FDA to explain a backlog. Where should the official testify?',term:'CONGRESSIONAL OVERSIGHT',source:'TB 2.4 #23',options:[c('Committee hearing room',true,'Testifying before a congressional committee is one way agencies answer to CONGRESSIONAL OVERSIGHT.'),c('Company inspection room',false,'An inspection checks a specific company requirement. This summons asks the agency to explain its own work.'),c('Campaign planning office',false,'This is a formal congressional check, not a campaign assignment.')]},
{ id:'testimony',wing:'Who checks the work?',art:'hearing',speaker:'Committee chair',line:'The committee requests FDA records and testimony. What check is this?',term:'CONGRESSIONAL OVERSIGHT',source:'TB 2.4 #30',exhibit:'workload',options:[c('CONGRESSIONAL OVERSIGHT of FDA.',true,'The committee asks for evidence about agency performance. FDA explains its backlog and supplies records; this is CONGRESSIONAL OVERSIGHT.'),c('COMPLIANCE MONITORING of a company.',false,'COMPLIANCE MONITORING checks a specific requirement. This committee is checking the agency itself through CONGRESSIONAL OVERSIGHT.'),c('RULEMAKING by the congressional committee.',false,'A hearing lets Congress investigate and ask questions. It does not itself issue FDA’s regulation.')]},
{ id:'hearingLimit',wing:'Who checks the work?',art:'hearing',speaker:'Committee chair',line:'The committee recommends more funding. Can FDA spend that money yet?',term:'POWER OF THE PURSE',source:'TB 2.4 #33; notes Part 3',options:[c('No. Congress still has to enact the funding.',true,'A committee can recommend action. The full Congress must enact an APPROPRIATION to provide spending authority.'),c('Yes. A chair’s promise releases the money.',false,'A hearing statement is not an enacted appropriation.'),c('Yes. Authorizing the program already provided the money.',false,'AUTHORIZATION gives the program its job and powers. An APPROPRIATION provides spending authority; the hearing did not enact it.')]},
{ id:'funding',wing:'Who checks the work?',art:'budget',speaker:'Budget clerk',line:'Which measure gives FDA spending authority for more reviewers?',term:'APPROPRIATION',source:'TB 2.4 #33',options:[c('An APPROPRIATION.',true,'Congress uses the POWER OF THE PURSE through an APPROPRIATION. Authorization gives the program its job; an appropriation provides spending authority.'),c('An AUTHORIZATION.',false,'An AUTHORIZATION establishes or continues a program. An APPROPRIATION provides spending authority.'),c('The president’s AGENDA.',false,'The president can propose a budget. Congress decides which funding to enact.')]},
{ id:'president',wing:'Who checks the work?',art:'president',speaker:'New agency leader',line:'The president wants FDA to focus on misleading labels. What do we call these policy priorities?',term:'AGENDA',source:'CED 2.14B; notes Part 3',options:[c('The president’s AGENDA.',true,'An agenda sets priorities. FDA still has to follow the law.'),c('An APPROPRIATION.',false,'An appropriation provides money. The president is choosing a focus.'),c('A final REGULATION.',false,'A priority guides the work. A regulation sets a binding requirement.')] },
{ id:'mission',wing:'Who checks the work?',art:'president',speaker:'Department leader',line:'Why might a department leader defend existing work when a president changes priorities?',term:'FEDERAL BUREAUCRACY',source:'TB 2.4 #22',options:[c('Commitment to the office’s assigned mission.',true,'Officials may defend their department’s priorities and expertise. Executive direction and institutional commitments can pull in different directions.'),c('Freedom from lawful presidential directions.',false,'Commitment to an office’s mission does not free its leaders from lawful presidential direction.'),c('Legal control by the industry’s interest groups.',false,'Outside groups can influence agencies. That does not make them the agency’s legal supervisors.')]},
{ id:'inspection',wing:'5 · Check and correct',art:'inspection',speaker:'FDA inspector',line:'Inspectors compare actual packages to the final rule. What are they doing?',term:'COMPLIANCE MONITORING',source:'Notes Part 3',exhibit:'inspection',options:[c('COMPLIANCE MONITORING',true,'Checking real conduct against the final rule reveals whether a violation occurred.'),c('CONGRESSIONAL OVERSIGHT',false,'Congress checks the agency. Here inspectors check the company.'),c('RULEMAKING',false,'The rule already exists. Inspectors are checking whether the company follows it.')]},
{ id:'finding',wing:'5 · Check and correct',art:'inspection',speaker:'FDA inspector',line:'The evidence confirms a missing nicotine label after the deadline. What follows?',term:'ENFORCEMENT',source:'Notes Part 2 step 5',options:[c('An authorized ENFORCEMENT response.',true,'ENFORCEMENT addresses an established violation. The company receives the finding and can respond; correction and any authorized penalty follow the evidence.'),c('A new RULEMAKING process to replace the penalty.',false,'RULEMAKING develops requirements. An established violation of an existing requirement calls for an authorized ENFORCEMENT response.'),c('A vote during PUBLIC COMMENTS to settle the case.',false,'Public comments are not a vote that excuses violations of the final rule.')]},
{ id:'correction',wing:'5 · Check and correct',art:'correction',speaker:'Company manager',line:'The company pays a fine. Should FDA still check the corrected listing?',term:'ENFORCEMENT',source:'Notes monitoring/correction',exhibit:'corrected',options:[c('Yes. A FINE alone cannot prove compliance.',true,'The goal is a requirement that works in practice. FDA verifies the corrected sample. A FINE is one authorized response, not an automatic result or a score.'),c('No. A FINE proves all products now meet the rule.',false,'Payment alone does not establish that the package or listing now meets the requirement.'),c('No. Paying a FINE cancels the label requirement.',false,'The label requirement still applies after payment.')]},
{ id:'triangle',kind:'triangle',wing:'Who gets a say?',art:'triangle',speaker:'Association representative',line:'Place each partner beside what it contributes. Then name their continuing three-way relationship.',term:'IRON TRIANGLE',source:'TB 2.4 #49; notes Part 4',exhibit:'triangle',options:[c('An IRON TRIANGLE.',true,'FDA contributes expertise and administration. Industry supplies practical information and political support. Committee members recommend legislation and resources. Repeated exchanges form an IRON TRIANGLE; outsiders may have less access.'),c('An ISSUE NETWORK with changing participants.',false,'An ISSUE NETWORK has wider participation and shifting coalitions. These three regular partners form an IRON TRIANGLE.'),c('JUDICIAL REVIEW.',false,'JUDICIAL REVIEW is a court checking legality. Here the clue is a continuing relationship among an agency, committee and interest group.')]},
{ id:'network',wing:'Who gets a say?',art:'meeting',speaker:'Meeting facilitator',line:'What is an ISSUE NETWORK?',term:'ISSUE NETWORK',source:'Notes Part 4; concept-practice issue-network item',options:[c('People with varied roles debating one policy issue.',true,'An ISSUE NETWORK includes people with different interests and expertise. Participants and alliances can change.'),c('Career employees working in one government office.',false,'Career staff belong to the CIVIL SERVICE. Think about who else joins the debate.'),c('Three regular partners exchanging policy support.',false,'Three continuing agency–committee–interest-group partners describe an IRON TRIANGLE. An ISSUE NETWORK is wider and more changeable.')]},
{ id:'influence',wing:'Who gets a say?',art:'meeting',speaker:'Interest-group representative',line:'Scientists, companies and advocates form shifting alliances over labels. What does this illustrate?',term:'ISSUE NETWORK',source:'Notes Part 4; concept-practice triangle/network contrast',options:[c('An ISSUE NETWORK.',true,'An ISSUE NETWORK has wider participation and shifting alliances. An IRON TRIANGLE links three regular partners: an agency, a congressional committee and an interest group. Either can influence decisions; influence does not give participants government authority.'),c('An IRON TRIANGLE.',false,'An IRON TRIANGLE describes the relatively stable agency–committee–interest-group relationship. The wider, changing group is an ISSUE NETWORK.'),c('CONGRESSIONAL OVERSIGHT.',false,'CONGRESSIONAL OVERSIGHT is Congress checking agency work. An ISSUE NETWORK is the wider, changing set of policy participants.')]},
{ id:'court',wing:'Who checks the work?',art:'court',speaker:'Agency lawyer',line:'A company challenges the final rule. What does a court examine in JUDICIAL REVIEW?',term:'JUDICIAL REVIEW',source:'Notes legal authority; unit synthesis transfer',options:[c('Legal power, required procedure and reasons.',true,'JUDICIAL REVIEW checks legality. A court can require a lawful explanation or reconsideration; it does not simply choose its favorite label.'),c('The judge’s favorite product policy.',false,'A policy preference alone is not the legal basis for reviewing an agency rule.'),c('Which position received the most public messages.',false,'Comments are evidence and arguments, not a popularity vote that settles legality.')]},
{ id:'transfer',wing:'A new file · Use what you learned',art:'hall',kind:'doors',speaker:'Records clerk',line:'A new law assigns water standards to EPA. Who chooses the detailed limits?',term:'DISCRETIONARY AUTHORITY',source:'TB 2.4 #35; independent transfer',options:[c('EPA’s water-standards office',true,'New agency, same relationship: Congress delegates a job; agency specialists use DISCRETIONARY AUTHORITY within it.'),c('A private water company’s board',false,'The company may supply evidence, but Congress assigned the government standard-setting job to EPA.'),c('The campaign office',false,'Political campaigning is not the agency’s rulemaking process.')]},
{ id:'transferCheck',wing:'A new file · Use what you learned',art:'water',speaker:'Committee chair',line:'A committee questions EPA about spending water funds on a display. What is this check?',term:'CONGRESSIONAL OVERSIGHT',source:'TB 2.4 #23, #30; independent transfer',options:[c('CONGRESSIONAL OVERSIGHT.',true,'CONGRESSIONAL OVERSIGHT checks how the agency used its authority and resources. This spending check is separate from whether a company meets a water standard.'),c('COMPLIANCE MONITORING.',false,'The question is about agency spending, not a company’s compliance with a water requirement.'),c('RULEMAKING.',false,'A hearing can investigate and press for answers. It does not itself adopt the agency’s rule.')]}
];
const concepts={
'MERIT SYSTEM':'Career jobs based on qualifications and performance.',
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
'PUBLIC COMMENTS':'Evidence and arguments submitted about a proposed rule.',
'REGULATION':'An agency requirement issued under legal authority.',
'IMPLEMENTATION':'Putting a policy into practice through real changes.',
'CONGRESSIONAL OVERSIGHT':'Congress checking how officials carry out laws.',
'POWER OF THE PURSE':'Congress’s control over government funding.',
'APPROPRIATION':'A law authorizing public spending for a stated purpose.',
'AUTHORIZATION':'A law establishing or continuing a public program.',
'AGENDA':'An administration’s policy priorities.',
'COMPLIANCE MONITORING':'Checking conduct against a specific requirement.',
'ENFORCEMENT':'An authorized response to an established violation.',
'FINE':'A monetary penalty authorized for a violation.',
'IRON TRIANGLE':'An ongoing agency, committee and interest-group link.',
'ISSUE NETWORK':'A wider policy debate with varied participants and changing alliances.',
'JUDICIAL REVIEW':'Courts checking legal power, procedure and reasons.'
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
const recallViews={
 'MERIT SYSTEM':{x:30,y:56},
 'POLITICAL PATRONAGE':{x:30,y:56},
 'DEPARTMENT':{x:77,y:55},
 'AGENCY':{x:77,y:55},
 'GOVERNMENT CORPORATION':{speaker:'Postal clerk',x:83,y:63},
 'POWER OF THE PURSE':{x:72,y:50},
 'AUTHORIZATION':{x:72,y:50},
 'FINE':{speaker:'FDA inspector',x:76,y:55}
};
function scene(s){
 const room=rooms[s.index],q=question(s);
 if(!q?.recall)return room||null;
 const view=q.adaptive?room.view:recallViews[q.term];
 return {...room,kind:'conversation',speaker:view?.speaker||room.speaker,view};
}
const stages=['Pass the law','Draft the rule','Hear feedback and revise','Finalize and put into practice','Check and correct'];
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
function finish(old){if(old.index!==rooms.length||old.solved.length!==rooms.length||!orderCorrect(old.order)||!old.orderPassed||!(old.reflections.choice.trim()||old.reflections.check.trim()))return {ok:false,state:old};return {ok:true,state:{...old,complete:true}};}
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
 'DISCRETIONARY AUTHORITY':'The law requires clearer labels but leaves the exact batch-code format up to the agency. What lets the agency choose that detail?',
 'RULEMAKING':'Researchers test options, the agency publishes a draft, and the staff revise it after considering evidence. What process are they carrying out?',
 'PROPOSED RULE':'The agency publishes its new draft website requirement and invites a response before making a final decision. What has it published?',
 'PUBLIC COMMENTS':'A consumer group submits screenshots and explains a flaw in the agency’s draft. What kind of input has the group provided?',
 'REGULATION':'An inspector uses the agency’s binding batch-code requirement as the benchmark. What kind of requirement is that?',
 'IMPLEMENTATION':'Once the final requirement takes effect, staff train inspectors and the company replaces its labels. What part of the work do those changes illustrate?',
 'CONGRESSIONAL OVERSIGHT':'A committee asks an agency for records so it can see how the agency used its resources. What check is the committee using?',
 'POWER OF THE PURSE':'Congress increases funding for reviewers and specifies how the agency may spend it. Which congressional power is at work?',
 'AUTHORIZATION':'Congress establishes a new testing program and defines what the agency may do. Which kind of law does that?',
 'APPROPRIATION':'Congress enacts a separate measure providing money for an agency’s tests. Which funding tool provides that spending authority?',
 'AGENDA':'The administration makes misleading labels its first priority while the agency continues to carry out the same law. What has changed?',
 'COMPLIANCE MONITORING':'The case file shows inspectors comparing actual listings with the final requirement before deciding whether they found a violation. What were they doing at that point?',
 'ENFORCEMENT':'Records show a violation, and the agency orders the company to correct it using a remedy the law permits. What is that response called?',
 'FINE':'The company disputes a monetary penalty the agency assessed for a documented violation. What kind of penalty is it disputing?',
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

const api={rooms,concepts,stages,recallSchedule,definitionRooms,question,scene,triangleMembers,placeTriangle,triangleCorrect,initial,validate,restore,options,choose,advance,orderCorrect,finish};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DiscretionCase=api;
})(typeof window==='undefined'?globalThis:window);
