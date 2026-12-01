// Exercise the actual form handlers without a network or timed daily attempt.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync('rotunda.js','utf8'),elements=new Map(),sent=[];
const $=selector=>{if(!elements.has(selector))elements.set(selector,{value:'',hidden:false,focus(){this.focused=true;},addEventListener(type,handler){this[type]=handler;}});return elements.get(selector);};
let result;const answer={label:'George Washington'};
const engine=require('../rotunda-engine');
let prompt={};
const context=vm.createContext({$,record:()=>null,busy:false,E:{...engine,match:(p,text)=>result??engine.match(p,text)},current:()=>prompt,submitAnswer:text=>sent.push(text),clearFeedback:()=>{},feedback:()=>{},suggestion:null});
vm.runInContext(source.slice(source.indexOf('const equalClausePrompts'),source.indexOf('function previewAnswer')),context);
vm.runInContext(source.match(/function accept\(answer\)\{[^\n]+/)[0],context);
vm.runInContext(source.match(/\$\('#answer-form'\)\.addEventListener[^\n]+/)[0],context);
const submit=()=>$('#answer-form').submit({preventDefault(){}});
$('#answer').value='George Washngton';result={type:'correct',answer,spellingAdjusted:true};submit();
assert.equal(sent.length,0,'A typo must not submit or earn points');assert.equal($('#answer').value,answer.label);assert.equal($('#answer').focused,true);
result={type:'correct',answer};submit();assert.deepEqual(sent,[answer.label],'A second explicit submission confirms the corrected answer');
vm.runInContext('accept({label:"John Adams"})',context);assert.equal($('#answer').value,'John Adams');assert.equal(sent.length,1,'Choosing a suggested/full answer must only fill the field');
result={type:'choice',answers:[answer,{label:'John Adams'}]};$('#answer').value='James';submit();
assert.equal($('#answer').value,'James');assert.equal(sent.length,1,'Ambiguity never fills or submits a candidate');
result=null;
const bank=require('../rotunda-data.json');
for(const id of ['baker-concepts','shaw-legal-concepts','summit-baker-logic','notes-fourteenth-protections']){
 prompt=bank.find(p=>p.id==='trivia-'+id);
 const count=sent.length;
 $('#answer').value='equal clause';submit();
 assert.equal($('#answer').value,'Equal Protection Clause');
 assert.equal(sent.length,count,'A partial phrase must only correct the field');
 submit();assert.equal(sent.at(-1),'Equal Protection Clause');
}
prompt=bank.find(p=>p.id==='trivia-constitutional-clauses');
assert.equal(vm.runInContext('matchTypedAnswer(current(),"equal clause").type',context),'miss');
console.log('Rotunda confirmation: spelling corrections require a second submission and ambiguous answers stay unfilled.');
