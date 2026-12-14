(function(root){
'use strict';
// Lesson 2.4, The Fourth Branch, Parts 1–4. Each group supplies its own distractors.
const groups=[
 [
  ['Federal Bureaucracy','directory','What is the nickname “fourth branch” referring to?',
   'The federal bureaucracy includes the departments and agencies that put laws into action.'],
  ['Civil Service','personnel','What do we call the civilian government workforce?',
   'The civil service includes scientists, inspectors and program staff. Many stay on after elections.'],
  ['Merit System','personnel','What system bases hiring and promotion on qualifications and performance?',
   'Under the merit system, a trained inspector can earn a promotion through good work.'],
  ['Political Patronage','president','Someone gets a government job as a reward for campaign work. What is this called?',
   'Political patronage rewards political loyalty or service with jobs. The merit system rewards qualifications.']
 ],
 [
  ['Delegated Authority','legal','Congress gives GSA the power to ban a catchphrase in announcements. What is that power called?',
   'Delegated authority is the power the law gives an agency to do a job. Congress assigned this job to GSA.'],
  ['Discretionary Authority','broadcast','The law leaves the details to GSA. What power lets GSA choose how to detect the phrase?',
   'Discretionary authority is the room a law leaves an agency to choose how to do its job.'],
  ['Rulemaking','publication','GSA tests recordings, publishes a draft and revises it. What process develops the rule?',
   'Rulemaking develops a regulation. A proposed rule is still a draft.'],
  ['Public Comments','public','GSA asks for feedback on a proposed rule. People send suggestions through Regulations.gov. What are those suggestions called?',
   'Before GSA makes the rule final, it considers what people sent in. One good example can lead to a change. It’s not a vote.']
 ],
 [
  ['Regulation','press','GSA issues a final rule under the law. What do we call that rule?',
   'A regulation sets a requirement under a law. Rulemaking is how the agency develops it.'],
  ['Implementation','broadcast','Staff train coworkers and replace recordings. What do we call putting a policy into practice?',
   'Implementation turns a law into action. Training staff is one way to make a rule work.'],
  ['Compliance Monitoring','broadcast','An inspector compares an announcement with the final rule. What is the inspector doing?',
   'Compliance monitoring checks what people actually do against a specific requirement.'],
  ['Enforcement','broadcast','An announcement breaks the rule. GSA requires a correction. What is this response called?',
   'Enforcement responds to a violation. Checking the replacement afterward is compliance monitoring.']
 ],
 [
  ['Congressional Oversight','hearing','A committee calls agency officials to explain a backlog of vehicle safety reviews. What check is this?',
   'Congressional oversight checks how agencies carry out laws. Committees can request records or testimony.'],
  ['Power of the Purse','budget','What power lets Congress provide, limit or withhold funding?',
   'Congress uses the power of the purse to shape what agencies can do. The president can propose funding.'],
  ['Authorization','legal','Congress establishes a vehicle safety program and spells out what it can do. What is this called?',
   'An authorization creates or continues a program and defines its job.'],
  ['Appropriation','budget','What gives the program money to hire engineers?',
   'An appropriation gives spending authority. An authorization sets out what the program can do.']
 ],
 [
  ['Iron Triangle','triangle','A congressional committee, the Department of Agriculture and a farm interest group work together regularly. What relationship is this?',
   'An iron triangle has three regular partners. They share expertise, information and support.'],
  ['Issue Network','meeting','Different groups join and leave a debate over water quality. Which term describes this changing group?',
   'An issue network brings more people into a policy debate. Alliances can change from one proposal to the next.']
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
