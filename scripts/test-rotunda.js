const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../rotunda-engine.js'),root=path.join(__dirname,'..');
const bank=JSON.parse(fs.readFileSync(path.join(root,'rotunda-data.json'),'utf8'));
const archive=JSON.parse(fs.readFileSync(path.join(root,'rotunda-archive.json'),'utf8'));assert.equal(bank.length,require('../rotunda-curriculum.json').bankSize);assert.equal(new Set(bank.map(p=>p.id)).size,bank.length);
for(const unit of [1,2])assert.ok(bank.some(p=>p.unit===unit));assert.ok(bank.every(p=>p.unit<=2));
for(const p of bank){assert.ok(p.prompt&&p.hint&&p.answers.length>=2);assert.ok(/^https:\/\//.test(p.href)||fs.existsSync(path.join(root,p.href.split('#')[0])));const names=new Map();for(const a of p.answers){assert.ok(a.id&&a.label&&a.explanation&&Array.isArray(a.aliases));for(const name of [a.label,...a.aliases]){const n=E.normalize(name);assert.ok(p.allowAmbiguous||!names.has(n)||names.get(n)===a.id,p.id+': conflicting alias '+name);names.set(n,a.id);const match=E.match(p,name);assert.ok(match.answer?.id===a.id||match.answers?.some(v=>v.id===a.id),p.id+' '+name);}}assert.equal(E.match(p,'totally unrelated nonsense').type,'miss');assert.equal(E.match(p,'').type,'empty');}
const energy=archive.find(p=>p.id==='energy');assert.equal(E.match(energy,'unty').type,'correct');assert.equal(E.match(energy,'duratoin').type,'correct');assert.equal(E.match(energy,'adequate suport').type,'correct');assert.equal(E.match(energy,'adequate support').type,'correct');
assert.equal(E.match(archive.find(p=>p.id==='district-cases'),'Baker versus Carr').answer.label,'Baker v. Carr');
assert.deepEqual(E.deck(bank,'daily','all','2026-11-19'),E.deck(bank,'daily','all','2026-11-19'));assert.equal(E.deck(bank,'daily','all','2026-11-19').length,7);assert.notDeepEqual(E.deck(bank,'daily','all','2026-11-19').map(p=>p.id),E.deck(bank,'daily','all','2026-11-20').map(p=>p.id));
const curriculum=JSON.parse(fs.readFileSync(path.join(root,'rotunda-curriculum.json'),'utf8'));
assert.equal(E.courseBank(bank,curriculum).length,bank.length);
assert.equal(E.courseBank([...bank,{id:'unreleased-lesson',lesson:'2.5',apTopics:['2.8']},{id:'uncovered-topic',lesson:'2.4',apTopics:['2.15']}],curriculum).length,bank.length);
assert.deepEqual(E.courseDeck(archive,curriculum.previous,'2026-11-19').map(p=>p.id),['strict-scrutiny-elements','annual-congress-message','administration-spokesperson','house-size','declaration-rights','presidential-communication-planning','articles-repairs']);
for(let day=20;day<=30;day++){const deck=E.courseDeck(bank,curriculum,'2026-11-'+day);assert.equal(deck.length,7);assert.deepEqual(deck.map(p=>p.difficulty),[1,2,3,4,5,6,7]);assert.ok(deck[6].answers.length>=2);assert.equal(new Set(deck.map(p=>p.id)).size,7);assert.deepEqual(deck,E.courseDeck(bank,curriculum,'2026-11-'+day));}
for(const p of bank){assert.ok(curriculum.lessons.includes(p.lesson));assert.ok(p.apTopics.length);}
for(const [iso,open,active,next]of[['2026-11-20T20:00:00Z',true,'2026-11-20','2026-11-23'],['2026-11-21T20:00:00Z',false,'2026-11-20','2026-11-23'],['2026-11-22T20:00:00Z',false,'2026-11-20','2026-11-23'],['2026-11-23T20:00:00Z',true,'2026-11-23','2026-11-24']]){const schedule=E.schoolSchedule(new Date(iso));assert.equal(schedule.open,open);assert.equal(schedule.activeDate,active);assert.equal(schedule.nextDate,next);}
assert.equal(E.dateKey(new Date('2026-11-20T07:59:00Z')),'2026-11-19');assert.equal(E.dateKey(new Date('2026-11-20T08:00:00Z')),'2026-11-20');
console.log('Rotunda: government categories, all answer aliases, wording and typo matching, daily ordering, Pacific rollover, lesson/AP topic limits and weekday schedule, and reading links passed.');

for(const [id,input,label] of [['energy','I think it is adequate suport','Adequate support'],['energy','enough authority to do the job','Competent powers'],['founding-principles','government must obey the law','Limited government'],['district-cases','shaw v renp','Shaw v. Reno']])assert.equal(E.match(archive.find(p=>p.id===id),input).answer?.label,label);
for(const input of ['not unity','unity or duration','not enough legal authority','no secrecy'])assert.equal(E.match(energy,input).type,'miss');
assert.equal(E.match(archive.find(p=>p.id==='house-size'),'436').type,'miss');
assert.equal(E.match({answers:[{label:'cat',aliases:[]},{label:'bat',aliases:[]}]},'hat').type,'miss');
assert.equal(E.rankFor(0).title,'Intern');assert.equal(E.rankFor(700).title,'Speaker of the House');
for(let n=0;n<=700;n++)assert.ok(E.rankFor(n).points<=n);

assert.equal(E.ranks.length,20);
assert.equal(E.match(energy,'I would say one president because one person makes the final decision').answer.label,'Unity');
assert.equal(E.match(energy,'maybe enough legal authority').answer.label,'Competent powers');

assert.equal(E.match(archive.find(p=>p.id==='budget-categories'),'not interest').type,'miss');

const presidents=bank.find(p=>p.id==='trivia-presidents');assert.equal(presidents.answers.length,45);assert.equal(E.match(presidents,'Bush').type,'choice');assert.equal(E.match(presidents,'Bush').answers.length,2);assert.equal(E.match(presidents,'John Adams').answer.label,'John Adams');assert.equal(E.match(presidents,'Garfeild').answer.label,'James A. Garfield');
const rare=E.match(presidents,'Fillmore').answer,common=E.match(presidents,'Lincoln').answer;assert.equal(E.answerPoints(presidents,rare.id,1,1),100);assert.equal(E.answerPoints(presidents,common.id,1,1),20);
const districts=bank.find(p=>p.id==='trivia-course-cases');assert.equal(E.match(districts,'Shwa').answer.label,'Shaw v. Reno');assert.equal(E.match(districts,'Bkaer').answer.label,'Baker v. Carr');
assert.equal(bank.filter(p=>p.kind==='letter-category').length,17);assert.equal(bank.reduce((n,p)=>n+p.answers.length,0),1077);
console.log('New bank: canonical names, ambiguous presidents, typo tolerance, baseline rarity, difficulty ramp, and preservation of the retired deck passed.');

for(const p of bank)assert.ok(!/\bnotes\b/i.test(p.prompt+' '+p.hint),'No notes references in student prompts: '+p.id);
const today=E.courseDeck(bank,curriculum,'2026-11-20');assert.equal(today[4].prompt,'Name an area of discretionary spending.');assert.equal(today[5].prompt,'Name a tool presidents use to carry out their policy agenda.');assert.equal(today[6].prompt,'What did Shaw v. Reno deal with?');
for(const [round,inputs]of [[4,['military','schools','roads','NASA','national parks','healthcare','FEMA']],[5,['veto','pocket veto','treaty','executive agreement','executive order','signing statement','bargaining','bully pulpit']],[6,['district','districts','redistricting','race','gerrymandering','racial gerrymandering','equal protection','strict scrutiny']]])for(const text of inputs)assert.equal(E.match(today[round],text).type,'correct',text);
assert.equal(E.match(today[4],'Medicare').type,'miss');assert.equal(E.match(today[6],'malapportionment').type,'miss');assert.ok(E.match(today[6],'race').answer.basePoints<E.match(today[6],'strict scrutiny').answer.basePoints);

const school = require('../rotunda-curriculum.json');
const calendar = school.schoolCalendar;
const getSchoolDay = day => E.schoolSchedule(new Date(day+'T12:00:00Z'),calendar);
for (const [day,open,number,next] of [
 ['2026-11-28',false,null,'2026-11-30'],
 ['2026-11-30',true,1,'2026-12-01'],
 ['2026-12-01',true,1,'2026-12-03'],
 ['2026-12-02',false,1,'2026-12-03'],
 ['2026-12-03',true,2,'2026-12-04'],
 ['2026-12-05',false,3,'2026-12-07'],
 ['2026-12-18',true,11,'2027-01-05'],
 ['2027-01-04',false,11,'2027-01-05'],
 ['2027-01-05',true,12,'2027-01-07'],
 ['2027-01-18',false,18,'2027-01-19'],
 ['2027-02-12',false,32,'2027-02-16'],
 ['2027-02-15',false,32,'2027-02-16'],
 ['2027-03-29',false,55,'2027-04-05'],
 ['2027-05-28',false,86,null]
]) {
 const actual = getSchoolDay(day);
 assert.deepEqual([actual.open,actual.number,actual.nextDate],[open,number,next],day);
}
for (const [day, edition] of [
 ['2026-11-30', '1 · Variation A'],
 ['2026-12-01', '1 · Variation B'],
 ['2026-12-03', '2 · Variation A'],
 ['2026-12-04', '2 · Variation B'],
 ['2026-12-07', '3 · Variation A']
]) assert.equal(E.editionTitle(day, calendar), 'Rotunda #' + edition);
const rounds = E.courseDeck(bank,school,calendar.firstGame);
assert.deepEqual(rounds.map(p=>p.difficulty),school.roundDifficulties);
const variation = E.courseDeck(bank,school,'2026-12-01');
assert.deepEqual(variation.map(p=>p.difficulty),school.roundDifficulties);
assert.ok(variation.every(p=>!rounds.some(original=>original.id===p.id)));
assert.equal(getSchoolDay('2026-11-30').nextNumber,1);
assert.equal(getSchoolDay('2026-12-01').nextNumber,2);
console.log('Numbered school-day calendar and deck rotation passed.');

for(const [id,input] of [
 ['presidential-team','chief of staff'],
 ['presidential-duties','faithfully execute the laws'],
 ['house-senate','elect the vice president'],
 ['numbered-congress-qualification-age','7 years a citizen'],
 ['numbered-federalist-70-unity-advantages','quick decisions'],
 ['shaw-legal-concepts','race cannot predominate without a compelling reason']
]) assert.equal(E.match(bank.find(p=>p.id==='trivia-'+id),input).type,'correct',input);
for(const input of ['race','districts','party gerrymandering']){
 assert.equal(E.match(bank.find(p=>p.id==='trivia-shaw-legal-concepts'),input).type,'miss',input);
}
assert.equal(E.match(bank.find(p=>p.id==='trivia-presidential-team'),'chief of staff').answer.id,
 E.match(bank.find(p=>p.id==='trivia-presidential-team'),'white house staff').answer.id);
