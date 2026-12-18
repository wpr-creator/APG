// Curated government trivia plus letter categories sourced from the course glossary.
const fs=require('fs'),path=require('path'),vm=require('vm'),root=path.join(__dirname,'..');
const read=f=>JSON.parse(fs.readFileSync(path.join(root,f),'utf8')),E=require('../rotunda-engine.js'),base=read('rotunda-trivia-categories.json'),archive=read('rotunda-archive.json'),context={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'glossary-data.js'),'utf8'),context);
const synonym={bicameralism:'bicameral legislature','elite theory':'elite democracy',pluralism:'pluralist democracy',republic:'representative democracy',republicanism:'representative democracy','expressed powers':'enumerated powers','delegated powers':'enumerated powers','elastic clause':'necessary and proper clause'};
const rootTerm=t=>synonym[E.normalize(t)]||E.normalize(t),rows=context.window.APG_GLOSSARY_UNITS.slice(0,2).flatMap(u=>Object.values(u.groups).flat()).filter(row=>row[2]?.some(lesson=>['1.1','1.2','1.3','1.4','1.5','2.1','2.2','2.3'].includes(lesson))),byTerm=new Map();
for(const [term,definition]of rows)if(!byTerm.has(E.normalize(term)))byTerm.set(E.normalize(term),{term,definition,key:rootTerm(term)});
const all=[...byTerm.values()],aliases=new Map();for(const p of [...archive,...base])for(const a of p.answers){const key=rootTerm(a.label);aliases.set(key,[...(aliases.get(key)||[]),...a.aliases]);}
const common=new Set(['federalism','popular sovereignty','natural rights','checks and balances','separation of powers','limited government','democracy','constitution','bill of rights','executive branch','supreme court','cabinet','voting','impeachment','treaty','executive order']);
const rare=new Set(['unanimous consent agreement','president pro tempore','committee of the whole','general revenue sharing','congressional authorization','responsibility for official conduct','privileges and immunities clause','full faith and credit clause']);
const letters='ABCDEFGHILMNPRSTUW'.split(''),letterPrompts=[];
for(const letter of letters){const matched=all.filter(t=>t.term[0].toUpperCase()===letter),groups=new Map();for(const t of matched){if(!groups.has(t.key))groups.set(t.key,[]);groups.get(t.key).push(t);}const answers=[...groups.values()].map(variants=>{const t=variants[0],other=[...variants.slice(1).map(t=>t.term),...(aliases.get(t.key)||[])].filter(a=>E.normalize(a)[0]===letter.toLowerCase());if(/^Federalist No\./.test(t.term)){const n=t.term.match(/\d+/)[0];other.push('Federalist '+n,'Fed '+n,'Federalist Paper '+n);}return{id:t.key.replace(/[^a-z0-9]+/g,'-'),label:t.term,aliases:[...new Set(other)].filter(a=>E.normalize(a)!==E.normalize(t.term)),basePoints:common.has(t.key)?20:rare.has(t.key)?100:60,explanation:t.definition};});
 if(answers.length<4)continue;
 letterPrompts.push({id:'trivia-letter-'+letter.toLowerCase(),unit:1,lesson:'1.1',apTopics:['1.1','2.1','2.4'],prompt:'Name a Unit 1–2 glossary term that starts with '+letter+'.',hint:'Use a government term, principle, document, or case.',href:'course-tools.html#glossary',answers,difficulty:3,family:'glossary-letter',kind:'letter-category',letter,source:{document:'glossary-data.js',section:'Lessons 1.1–1.5 and 2.1–2.3; '+letter+' terms'}});
}
const selection=read('rotunda-category-selection.json'),trivia=read('rotunda-government-trivia.json');
const bank=[...base.filter(p=>selection.courseCategoryIds.includes(p.id)),...trivia,...read('rotunda-pyramid-categories.json'),...letterPrompts.filter(p=>selection.glossaryLetters.includes(p.letter))];
require('./rotunda-language.js').applyAnswerLanguage(bank,read('rotunda-answer-language.json'));
// Only teacher-reviewed wording goes into the shared bank. Never import raw attempts.
for (const [id,review] of Object.entries(read('rotunda-reviewed.json'))) {
 const q=bank.find(p=>p.id===id);
 if (!q) throw Error('Unknown reviewed prompt '+id);
 q.prompt=review.prompt;
 if(id==='trivia-numbered-congress-control-executive') q.answers.push({id:'5',label:'Impeachment',aliases:[],explanation:'The House can impeach the president. The Senate can convict and remove the president with a two-thirds vote of senators present.',basePoints:40});
 for(const [key,variants] of Object.entries(review.aliases)){
  const answer=q.answers.find(a=>a.id===key);
  if(!answer) throw Error('Unknown answer '+id+' '+key);
  answer.aliases.push(...variants);
 }
}
// Keep broad issues distinct from more specific Shaw answers for rarity scoring.
for(const p of bank)if(p.id==='trivia-notes-strict-scrutiny-elements'){const authored=read('rotunda-pyramid-categories.json').find(q=>q.id===p.id);for(const a of p.answers)a.aliases=authored.answers.find(v=>v.id===a.id).aliases;}
for(const p of letterPrompts){const labels=new Map(p.answers.map(a=>[E.normalize(a.label),a.id])),claims=new Map();for(const a of p.answers)for(const value of a.aliases){const n=E.normalize(value);if(!claims.has(n))claims.set(n,new Set());claims.get(n).add(a.id);}for(const a of p.answers)a.aliases=a.aliases.filter(v=>{const n=E.normalize(v);return(!labels.has(n)||labels.get(n)===a.id)&&claims.get(n).size===1;});}
// Keep shared surnames only where explicitly marked for a full-name choice.
for(const p of bank){if(new Set(p.answers.map(a=>a.id)).size!==p.answers.length)throw Error(p.id+': duplicate answer IDs break scoring');const used=new Map();for(const a of p.answers){a.aliases=[...new Set(a.aliases)];for(const v of [a.label,...a.aliases]){const n=E.normalize(v);if(used.has(n)&&used.get(n)!==a.id&&!p.allowAmbiguous)throw Error(p.id+': ambiguous alias '+v);used.set(n,a.id);}}if(p.answers.length<2)throw Error('Too few concepts: '+p.id);}
// Some questions ask for a complete clause, process, or threshold.
const phraseRequired = new Set([
 'trivia-notes-districting-legal-terms',
 'trivia-notes-amendment-proposals',
 'trivia-notes-federalist-39-federal',
 'trivia-notes-fourteenth-protections'
]);
for (const prompt of bank) {
 const oneWordAnswers = prompt.answers.flatMap(answer => [answer.label, ...answer.aliases])
  .map(E.normalize).filter(value => /^[a-z0-9]+$/.test(value));
 if (!oneWordAnswers.some(value => E.match(prompt, value).type === 'correct') && !phraseRequired.has(prompt.id)) {
  throw Error(prompt.id + ': add a clear one-word answer or document why the prompt requires a phrase.');
 }
}

const output=JSON.stringify(bank,null,2)+'\n',target=path.join(root,'rotunda-data.json');if(process.argv.includes('--check')){if(fs.readFileSync(target,'utf8')!==output)throw Error('Rebuild Rotunda bank with node scripts/build-rotunda-bank.js');}else fs.writeFileSync(target,output);
console.log('Rotunda trivia:',bank.length,'categories;',bank.reduce((n,p)=>n+p.answers.length,0),'answer groups;',bank.filter(p=>p.kind==='letter-category').length,'letter categories.');
