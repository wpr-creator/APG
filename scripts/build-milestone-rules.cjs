// Regenerate before deploying the school collector when the activity inventory changes.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const source=file=>fs.readFileSync(file,'utf8');
const engine=require('../rotunda-engine.js');
const calendar=require('../rotunda-curriculum.json').schoolCalendar;
const weeks={};
for(let t=Date.parse(calendar.firstGame);t<=Date.parse(calendar.lastSchoolDay);t+=86400000){
  const d=new Date(t), iso=d.toISOString().slice(0,10);
  if(!engine.gameNumber(iso,calendar))continue;
  (weeks[Math.floor((t+3*86400000)/(7*86400000))]??=[]).push(iso);
}
const bank=require('../pool-quick-recall.json');
const promptKey=vm.runInNewContext('('+source('harrison-briefing.js').match(/function promptKey[^]*?\n}/)[0]+')');
const prompts={};
for(const unit of [1,2]){
 const texts=new Set(Object.entries(bank).filter(([id])=>id.startsWith(unit+'.')).flatMap(([,cards])=>cards.map(c=>c.prompt)));
 prompts[unit]=[...texts].map(promptKey);
 assert.equal(new Set(prompts[unit]).size,texts.size);
}
const extended=require('../pool-lessons.json').filter(l=>require('../pool-extended.json')[l.practice]?.length).map(l=>l.id);
const cases=[...source('data-required.js').matchAll(/file: "cases\/(.+?)\.html"/g)].map(m=>m[1]);
const docs='declaration-of-independence articles-of-confederation constitution federalist-10 federalist-51 brutus-1 federalist-70 federalist-78 letter-birmingham-jail'.split(' ');
const root=vm.runInNewContext(source('executive-branch-data.js')+';window.EXECUTIVE_BRANCH_DATA',{window:{}});
const depts=root.children[1].children.map(item=>item.title.slice(14).toLowerCase().replaceAll(' ','-'));
assert.equal(depts.length,15);
const checks=vm.runInNewContext(source('powers-in-motion.js').match(/const checkNumbers = (\[.+?\]);/)[1]);
const scenarios=vm.runInNewContext(source('iron-triangles.js').match(/const scenarios = (\[[^]*?\n\]);/)[1]);
const nets=scenarios.filter(s=>s.network||s.issueNetwork);
assert(nets.every(s=>(s.network||s.issueNetwork).length===5));
const network=nets.map(s=>s.awardKey);
const triangle=scenarios.filter(s=>s.exchanges).map(s=>s.awardKey);
const bench=source('games/beat-the-bench/beat-the-bench.js');
const terms=vm.runInNewContext(bench.slice(bench.indexOf('const terms ='),bench.indexOf('const termGroups'))+';[...new Set(clues.map(c=>c[2]))]');
const groups={term:terms,shift:['water','weather','passport','safety'],docs,cases,check:checks,department:depts,proposal:['states','congress']};
const facts=['retry:cleared','harrison:ten',...Object.entries(groups).flatMap(([prefix,items])=>items.map(item=>prefix+':'+item))];
const values={SCHOOL_WEEKS:Object.values(weeks),PROMPTS:prompts,EXTENDED:extended,MILESTONE_DOCS:docs,MILESTONE_CASES:cases,TRIANGLES:triangle,NETWORKS:network,BENCH_TERMS:terms};
const generated=Object.entries(values).map(([k,v])=>'const '+k+'_='+JSON.stringify(v)+';').join('\n')+
'\nconst MILESTONE_FACTS_='+JSON.stringify(facts)+'.concat(\n'+
`  TRIANGLES_.flatMap(id=>[0,1,2].map(n=>'triangle:'+id+':'+n)),
  NETWORKS_.flatMap(id=>[0,1,2,3,4].map(n=>'network:'+id+':'+n)),
  Object.keys(PROMPTS_).flatMap(u=>PROMPTS_[u].map(p=>'prompt:'+u+':'+p))
);\n`;
const file='exit-ticket-script.gs', marker='// Generated private achievement inventory\n';
const current=source(file), next=current.split(marker)[0]+marker+generated;
if(process.argv.includes('--check'))assert(current===next,'Regenerate achievement inventory');
else fs.writeFileSync(file,next);
console.log(extended,terms.length,triangle.length,network.length);
