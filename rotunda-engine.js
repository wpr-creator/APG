/* Shared by the browser and the content/answer-matching checks. */
(function(root){
'use strict';
function normalize(value){return String(value||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,' and ').replace(/\bversus\b/g,'v').replace(/\bv\./g,'v').replace(/[^a-z0-9 ]/g,' ').replace(/\b(?:the|a|an)\b/g,' ').replace(/\s+/g,' ').trim();}
function distance(a,b){const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));for(let i=0;i<=a.length;i++)d[i][0]=i;for(let j=0;j<=b.length;j++)d[0][j]=j;for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);}return d[a.length][b.length];}
// Only remove harmless answer frames; never discard arbitrary words or negation.
function answerText(value){return normalize(value).replace(/^(?:(?:i think|i believe|my answer is|my guess is|answer is|answer would be|i would say|i d say|maybe|probably|it would be|it is|it s|its|that is|that s|this is|one of them is|one example is|example is|for example) )+/,'').replace(/^(?:would be|is called) /,'').split(/ (?:because|since|which means|meaning that) /)[0].trim();}
function typoLimit(a,b){if(/\d/.test(a+b)||Math.min(a.length,b.length)<4)return 0;return Math.max(a.length,b.length)>=10?2:1;}
// Spelling help must not silently reverse a correctly spelled concept.
const opposites=[['limited','unlimited'],['constitutional','unconstitutional'],['equal','unequal'],['equally','unequally'],['reasonable','unreasonable'],['just','unjust'],['fair','unfair']].map(pair=>pair.map(word=>new RegExp('\\b'+word+'\\b')));
function oppositeMeaning(a,b){return opposites.some(([positive,negative])=>positive.test(a)&&negative.test(b)||negative.test(a)&&positive.test(b));}
function match(prompt,value){const n=answerText(value);if(!n)return{type:'empty'};if(n.length>120)return{type:'miss'};
 // A real president outside a constrained category is not a spelling mistake.
 if(prompt.rejectedAnswers?.some(value=>answerText(value)===n))return{type:'miss'};
 const exact=prompt.answers.filter(a=>[a.label,...a.aliases].some(s=>answerText(s)===n));if(exact.length===1)return{type:'correct',answer:exact[0]};if(exact.length>1&&prompt.allowAmbiguous)return{type:'choice',answers:exact};
 // Whole-answer distance only: no substring matches, no numeric guessing, no ambiguous ties.
 const guesses=prompt.answers.map(answer=>{let best=999;for(const s of [answer.label,...answer.aliases]){const v=answerText(s),negative=t=>/\b(?:no|not|never|cannot|cant)\b/.test(t),limit=negative(n)!==negative(v)?0:typoLimit(n,v);if(!limit||Math.abs(n.length-v.length)>limit||oppositeMeaning(n,v))continue;const d=distance(n,v);if(d<=limit)best=Math.min(best,d);}return{answer,d:best};}).sort((a,b)=>a.d-b.d);
 const first=guesses[0];if(first&&first.d<999&&(!guesses[1]||first.d<guesses[1].d))return{type:'correct',answer:first.answer,spellingAdjusted:true};if(first&&first.d<999&&prompt.allowAmbiguous)return{type:'choice',answers:guesses.filter(g=>g.d===first.d).map(g=>g.answer)};return{type:'miss'};}
const ranks=[{"points": 0, "title": "Intern", "short": "Intern"}, {"points": 20, "title": "Staff Assistant", "short": "Staff Asst."}, {"points": 40, "title": "Legislative Correspondent", "short": "Correspondent"}, {"points": 60, "title": "Legislative Aide", "short": "Leg. Aide"}, {"points": 80, "title": "Policy Analyst", "short": "Analyst"}, {"points": 100, "title": "Legislative Assistant", "short": "Leg. Asst."}, {"points": 130, "title": "Senior Legislative Assistant", "short": "Sr. Leg. Asst."}, {"points": 160, "title": "Legislative Director", "short": "Leg. Director"}, {"points": 200, "title": "Deputy Chief of Staff", "short": "Deputy Chief"}, {"points": 240, "title": "Chief of Staff", "short": "Chief of Staff"}, {"points": 280, "title": "Congressional Candidate", "short": "Candidate"}, {"points": 320, "title": "Representative-Elect", "short": "Rep.-Elect"}, {"points": 360, "title": "Representative", "short": "Representative"}, {"points": 400, "title": "Subcommittee Member", "short": "Subcmte. Member"}, {"points": 440, "title": "Subcommittee Ranking Member", "short": "Subcmte. Ranking"}, {"points": 480, "title": "Subcommittee Chair", "short": "Subcmte. Chair"}, {"points": 530, "title": "Committee Ranking Member", "short": "Cmte. Ranking"}, {"points": 580, "title": "Committee Chair", "short": "Cmte. Chair"}, {"points": 640, "title": "Majority Leader", "short": "Majority Leader"}, {"points": 700, "title": "Speaker of the House", "short": "Speaker"}];
function rankFor(points){return [...ranks].reverse().find(r=>points>=r.points)||ranks[0];}
function hash(s){let n=2166136261;for(const c of s){n^=c.charCodeAt(0);n=Math.imul(n,16777619);}return n>>>0;}
function shuffle(list,seed){const a=[...list];let n=hash(seed);for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;const j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
function dateKey(date=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(date);}
function deck(bank,mode,units,seed){const selected=units==='all'?[1,2,3,4,5]:(Array.isArray(units)?units:[units]).map(Number).filter(u=>Number.isInteger(u)&&u>=1&&u<=5);const list=bank.filter(p=>selected.includes(p.unit));return shuffle(list,seed).slice(0,7);}
function nextDateKey(day) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0,10);
}
function isSchoolDay(day, calendar) {
  const weekday = new Date(day + 'T12:00:00Z').getUTCDay();
  return calendar.gameWeekdays.includes(weekday) &&
    !calendar.closures.some(([first,last]) => day >= first && day <= last);
}
function numberedSchedule(today, calendar) {
  let activeDate = null, nextDate = null, number = 0;
  for (let day = calendar.firstGame; day <= calendar.lastSchoolDay; day = nextDateKey(day)) {
    if (!isSchoolDay(day,calendar)) continue;
    if (day > today) {
      nextDate = day;
      break;
    }
    activeDate = day;
    if (!calendar.variations?.[day]) number++;
  }
  return {today,activeDate,open:activeDate===today,nextDate,number:number||null,nextNumber:nextDate?number+(calendar.variations?.[nextDate]?0:1):null};
}
function gameNumber(day, calendar) {
  if (!calendar || day < calendar.firstGame || day > calendar.lastSchoolDay) return null;
  const schedule = numberedSchedule(day,calendar);
  return schedule.open ? schedule.number : null;
}
// Pair eligible play dates for display. The score service still keys climbs by date.
function editionTitle(day, calendar, fallbackNumber) {
  const playDay = day && calendar ? gameNumber(day, {...calendar, variations: {}}) : null;
  if (!playDay) return fallbackNumber ? 'Rotunda #' + fallbackNumber : 'Rotunda';
  return 'Rotunda #' + Math.ceil(playDay / 2) + ' · Variation ' + (playDay % 2 ? 'A' : 'B');
}
function schoolSchedule(date=new Date(),calendar) {
  const today=dateKey(date);
  if (calendar) return numberedSchedule(today,calendar);
  const d=new Date(today+'T12:00:00Z'),day=d.getUTCDay(),shift=n=>{const copy=new Date(d);copy.setUTCDate(copy.getUTCDate()+n);return copy.toISOString().slice(0,10);};
  return {today,activeDate:day===6?shift(-1):day===0?shift(-2):today,open:day>0&&day<6,nextDate:shift(day===5?3:day===6?2:1)};
}
function courseBank(bank,curriculum){const[maxUnit,maxTopic]=curriculum.apTopicLimit.split('.').map(Number);return bank.filter(p=>curriculum.lessons.includes(p.lesson)&&p.apTopics.every(topic=>{const[unit,n]=topic.split('.').map(Number);return unit>0&&(unit<maxUnit||unit===maxUnit&&n<=maxTopic);}));}
function legacyCourseDeck(bank,curriculum,day){const active=courseBank(bank,curriculum),groups=curriculum.units.map(unit=>shuffle(active.filter(p=>p.unit===unit),curriculum.id+'|unit|'+unit)),sequence=[];for(let i=0;groups.some(g=>i<g.length);i++)for(const group of groups)if(group[i])sequence.push(group[i]);if(!sequence.length)return[];const days=Math.floor((Date.parse(day+'T12:00:00Z')-Date.parse('2020-01-06T12:00:00Z'))/86400000),ordinal=Math.floor(days/7)*5+Math.min(days%7,5),count=Math.min(curriculum.promptsPerDay,sequence.length),start=ordinal*count%sequence.length;return shuffle(Array.from({length:count},(_,i)=>sequence[(start+i)%sequence.length]),day+'|'+curriculum.id);}
function effectiveCurriculum(curriculum,day){return curriculum.previous&&day<curriculum.effectiveFrom?curriculum.previous:curriculum;}
function selectBank(current,previous,curriculum,day){return effectiveCurriculum(curriculum,day)===curriculum.previous?previous:current;}
function rotationBank(bank,curriculum,day){
 const rotation=curriculum.rotationReview;
 return bank.filter(p=>(!p.availableFrom||day>=p.availableFrom)&&
  (!rotation||day<rotation.effectiveFrom||!rotation.retired.includes(p.id)));
}
function answerSetKey(prompt){return prompt.answers.map(a=>normalize(a.label)).sort().join('|');}
function guestDeck(bank,curriculum,day){
 const c=effectiveCurriculum(curriculum,day),today=courseDeck(bank,curriculum,day);
 const scoredIds=new Set(today.map(p=>p.id)),scoredSets=new Set(today.map(answerSetKey));
 const available=courseBank(rotationBank(bank,c,day),c).filter(p=>!scoredIds.has(p.id)&&!scoredSets.has(answerSetKey(p)));
 if(!c.roundDifficulties)return shuffle(available,day+'|guest').slice(0,c.promptsPerDay);
 const picked=[],families=new Set(),scoredFamilies=new Set(today.map(p=>p.family));
 for(const level of c.roundDifficulties){
  const pool=shuffle(available.filter(p=>p.difficulty===level&&!picked.includes(p)),day+'|guest|'+level);
  const prompt=pool.find(p=>!families.has(p.family)&&!scoredFamilies.has(p.family))
   ||pool.find(p=>!families.has(p.family))||pool[0];
  if(prompt){picked.push(prompt);families.add(prompt.family);}
 }
 return picked;
}
function courseDeck(bank,curriculum,day){const c=effectiveCurriculum(curriculum,day);if(!c.roundDifficulties)return legacyCourseDeck(bank,c,day);const eligibleBank=courseBank(bank,c),override=c.dailyOverrides?.[day];if(override){const deck=override.map(id=>eligibleBank.find(p=>p.id===id));if(deck.length!==c.promptsPerDay||deck.some(p=>!p)||new Set(override).size!==override.length)throw Error('Invalid daily category set.');return deck;}const active=rotationBank(eligibleBank,c,day);const days=Math.floor((Date.parse(day+'T12:00:00Z')-Date.parse('2020-01-06T12:00:00Z'))/86400000),number=gameNumber(day,c.schoolCalendar),ordinal=number===null?Math.floor(days/7)*5+Math.min(days%7,5):number-1,chosen=[],families=new Set(),usedByPool={};for(let index=0;index<c.roundDifficulties.length;index++){const difficulty=c.roundDifficulties[index],kind=c.pyramidFrom&&day>=c.pyramidFrom?'regular':index===6?'letter':index===5?'advanced':'regular',key=difficulty+'|'+kind,pool=shuffle(active.filter(p=>p.difficulty===difficulty&&(kind==='letter'?p.kind==='letter-category':kind==='advanced'?p.kind!=='letter-category':true)),c.revision+(number===null?'':'|numbered')+'|'+key),slots=kind==='regular'?c.roundDifficulties.filter(n=>n===difficulty).length:1,start=(ordinal*slots+(usedByPool[key]||0))%pool.length;usedByPool[key]=(usedByPool[key]||0)+1;const ordered=Array.from({length:pool.length},(_,i)=>pool[(start+i)%pool.length]),units=new Set(chosen.map(p=>p.unit)),eligible=p=>p&&!chosen.some(q=>q.id===p.id),differentUnit=p=>index<5||units.size!==1||!c.units.some(u=>!units.has(u))||!units.has(p.unit);let pick=ordered.find(p=>eligible(p)&&!families.has(p.family)&&differentUnit(p))||ordered.find(p=>eligible(p)&&!families.has(p.family))||ordered.find(eligible);if(pick){chosen.push(pick);families.add(pick.family);}}return chosen;}
function answerPoints(prompt,answerId,count,total){const answer=prompt?.answers.find(a=>a.id===answerId),base=answer?.basePoints,prior={20:.70,40:.45,60:.25,80:.13,100:.04},share=prior[base]===undefined?count/Math.max(1,total):(count+prior[base]*20)/(Math.max(1,total)+20);return share<=.1?100:share<=.2?80:share<=.35?60:share<=.5?40:20;}
const api={normalize,match,ranks,rankFor,shuffle,dateKey,deck,schoolSchedule,gameNumber,editionTitle,courseBank,courseDeck,guestDeck,effectiveCurriculum,selectBank,answerPoints};root.RotundaEngine=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
