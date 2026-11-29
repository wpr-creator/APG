// Lesson numbers are course lessons, not AP topic numbers.
const lessons=[
 {id:'1.1',unit:1,title:'The Founding Promise',practice:'unit1-founding-promise-concept-practice'},
 {id:'1.2',unit:1,title:'Democracy, Filtered',practice:'unit1-democracy-filtered-concept-practice'},
 {id:'1.3',unit:1,title:'The History Lesson',practice:'unit1-history-concept-practice'},
 {id:'1.4',unit:1,title:'Ambition Checks Ambition',practice:'unit1-topic-16-concept-practice'},
 {id:'1.5',unit:1,title:'…but a composition of both.',practice:'unit1-topic-17-19-concept-practice'},
 {id:'2.1',unit:2,title:'Two Houses, One Congress',practice:'unit2-concept-practice'},
 {id:'2.2',unit:2,title:'Whose Congress?',practice:'unit2-topic-23-concept-practice'},
 {id:'2.3',unit:2,title:'The Energetic Executive',practice:'unit2-executive-concept-practice'}
];
function practiceLessons(id,q){
 if(id==='unit1-concept-practice'){
  const foundingComparison=/^Which statement correctly separates (?:popular sovereignty|natural rights|social contract) |^The Constitution forbids Congress |^House members are chosen |^A president can be investigated |^A state gains a House seat after the census |^An argument says government should rarely /;
  return [/^CLUSTER 1 /.test(q.lesson)||foundingComparison.test(q.prompt)?'1.1':'1.2'];
 }
 return lessons.filter(l=>l.practice===id).map(l=>l.id);
}
function contentLessons(q){
 const term=q.correct.toLowerCase(),href=q.href||'';
 if(q.category==='Cases')return /baker|shaw/.test(term)?['2.2']:/mcculloch|lopez/.test(term)?['1.5']:[];
 if(q.category==='Documents'){
  if(/70/.test(term))return ['2.3'];if(/51/.test(term))return ['1.4'];if(/39/.test(term))return ['1.5'];if(/10|brutus/.test(term))return ['1.2'];if(/declaration/.test(term))return ['1.1'];if(/articles of confederation/.test(term))return ['1.3'];if(/constitution/.test(term))return ['1.3','1.4','1.5'];return [];
 }
 if(q.unit===1){
  if(q.group==='Federalism')return ['1.5'];
  if(q.group==='Constitutional Foundations')return /article v|amend|ratification|ratify|proposal/.test(term)?['1.4']:['1.3'];
  if(q.group==='Government Types and Political Theory')return ['1.2'];
  if(q.group==='Founding Principles and Documents')return /federalist.*51|separation of powers|checks and balances/.test(term)?['1.4']:/federalis|supremacy|reserved|concurrent/.test(term)?['1.5']:/faction|plural|elite|participat|brutus|federalist.*10/.test(term)?['1.2']:['1.1'];
 }
 if(q.unit===2){
  if(q.group==='Congress')return ['2.1'];if(q.group==='Representation and Legislative Roles')return ['2.2'];if(q.group==='The Presidency')return ['2.3'];if(q.group==='Separation of Powers and Checks and Balances')return ['2.1','2.3'];
 }
 return [];
}
module.exports={lessons,practiceLessons,contentLessons};
