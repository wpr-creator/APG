(function(root){
'use strict';
// Lesson 2.4, The Fourth Branch, Parts 1–4. Each group supplies its own distractors.
const groups=[
 [
  ['Federal Bureaucracy','directory','Which term describes all the federal departments and agencies that carry out laws?',
   'People sometimes call these offices the “fourth branch.” They put federal laws into action.'],
  ['Civil Service','personnel','What do we call the civilian workforce of the federal government?',
   'Inspectors, scientists and other career employees often keep their jobs when presidents change.'],
  ['Merit System','personnel','A hiring panel chooses the applicant with the strongest skills and test results. What system is it using?',
   'Hiring and promotion depend on qualifications and performance.'],
  ['Political Patronage','president','A federal official gives someone a government job as a reward for helping win the election. What is this called?',
   'The person got the job for political loyalty. Under the merit system, qualifications matter.']
 ],
 [
  ['Delegated Authority','legal','In our example, Congress bans “six-seven” in federal announcements. What do we call the power Congress gives GSA to carry out the ban?',
   'Congress gave the General Services Administration (GSA) a job and the legal power to do it.'],
  ['Discretionary Authority','broadcast','Congress banned the catchphrase but left GSA free to choose how to detect it. What power lets GSA make that choice?',
   'Congress set the goal. GSA can choose a method within the limits of the law.'],
  ['Rulemaking','publication','GSA drafts a rule, asks for feedback, revises it and publishes the final version. What is this whole process called?',
   'Rulemaking is the process. A regulation is the rule that comes out of it.'],
  ['Public Comments','public','GSA asks for feedback on a proposed rule. People send suggestions through Regulations.gov. What are those suggestions called?',
   'Before GSA makes the rule final, it considers what people sent in. One good example can lead to a change. It’s not a vote.']
 ],
 [
  ['Regulation','press','GSA publishes a final rule that federal offices must follow. What do we call that binding rule?',
   'A regulation sets a requirement under a law. A proposed rule is still a draft.'],
  ['Implementation','broadcast','To put the new rule into practice, GSA trains staff and replaces old recordings. What stage is this?',
   'Implementation is the work that makes a policy operate day to day.'],
  ['Compliance Monitoring','broadcast','An inspector listens to announcements to check whether offices follow the rule. What is this check called?',
   'The inspector is checking for a violation. Enforcement comes after a violation is confirmed.'],
  ['Enforcement','broadcast','An inspector confirms an office used the banned phrase. GSA orders the office to replace the recording. What is that order an example of?',
   'Checking the recording is compliance monitoring. Requiring the office to fix a violation is enforcement.']
 ],
 [
  ['Congressional Oversight','hearing','A committee in Congress asks federal officials to explain delays in vehicle safety reviews. What is Congress doing?',
   'Congress can hold hearings and ask for records to check how agencies carry out laws.'],
  ['Power of the Purse','budget','Which power lets Congress increase, cut or withhold funding for a federal agency?',
   'Congress can shape an agency’s work by controlling how much money it gets.'],
  ['Authorization','legal','Congress passes a law creating a vehicle safety program and defining its job. What type of law sets up the program?',
   'An authorization defines what the program can do. Funding is a separate question.'],
  ['Appropriation','budget','Congress passes a law letting an existing safety program spend money to hire engineers. What is that funding law called?',
   'An appropriation provides spending authority. The power of the purse is Congress’s broader control over funding.']
 ],
 [
  ['Iron Triangle','triangle','For years, a congressional committee, a farm agency and a farm lobby have traded information and support. What is this lasting partnership called?',
   'The same three partners work together over time. Their close ties can make it harder for outsiders to be heard.'],
  ['Issue Network','meeting','Farmers, scientists, residents and officials debate water rules. Their alliances change as new concerns arise. What is this pattern called?',
   'An issue network has many participants. Who works with whom can change as the debate develops.']
 ]
];
const cards=groups.flat();
function start(){
 const positions=cards.map((_,i)=>i%4);
 for(let i=positions.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [positions[i],positions[j]]=[positions[j],positions[i]];
 }
 return {index:0,positions,missed:[],checked:[],answered:false};
}
function valid(state){
 return state&&typeof state.answered==='boolean'&&Array.isArray(state.checked)&&state.checked.length<=2&&
  (state.review===undefined||Number.isInteger(state.review)&&state.review>=0&&state.review<state.index)&&
  Number.isInteger(state.index)&&state.index>=0&&state.index<=cards.length&&
  Array.isArray(state.missed)&&state.missed.every(i=>Number.isInteger(i)&&i>=0&&i<cards.length)&&
  Array.isArray(state.positions)&&state.positions.length===cards.length&&
  state.positions.every(n=>Number.isInteger(n)&&n>=0&&n<4);
}
// Revisit an earlier topic in a different setting after at least two other terms.
function advance(state){
 if(!state.answered)return state;
 if(state.review!==undefined){
  const {review,...rest}=state;
  return {...rest,answered:false,checked:[...state.checked,review]};
 }
 const next={...state,index:state.index+1,answered:false};
 if([8,12,16,18].includes(next.index)&&state.checked.length<2){
  const id=state.missed.find(i=>i<=next.index-3&&!state.checked.includes(i));
  if(id!==undefined)next.review=id;
 }
 return next;
}
const reviewArt=['directory','lab','personnel','personnel','legal','lab','publication','public','press','company','inspection','correction','hearing','budget','legal','budget','triangle','meeting'];
function choices(state){
 const index=state.review??state.index;
 const group=groups.find(items=>items.includes(cards[index]));
 const ids=group.map(card=>cards.indexOf(card)).filter(id=>id!==index);
 if(group.length===2)ids.push(0,11);
 ids.splice((state.positions[index]+(state.review===undefined?0:2))%4,0,index);
 return ids;
}
function answer(state,id){
 const target=state.review??state.index;
 if(state.answered||target>=cards.length||!choices(state).includes(id))return state;
 if(id===target)return {...state,answered:true};
 return {...state,missed:[...new Set([...state.missed,target])]};
}
// Stable keys for the Civic Collection. Older finished saves have no known finish date.
function completedRoutes(state,at=null){
 const routes={...state.completedRoutes};
 const b=state.basics;
 const end=valid(b)&&b.answered?advance(b):b;
 if(valid(end)&&end.index===cards.length&&end.review===undefined)
  routes.basics??={completedAt:at};
 if(state.complete===true)routes['full-case']??={completedAt:at};
 return routes;
}
const api={completedRoutes,cards,start,valid,choices,answer,advance,reviewArt};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.DiscretionBasics=api;
})(typeof window==='undefined'?globalThis:window);
