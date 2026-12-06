const assert=require('node:assert/strict'),E=require('../rotunda-engine.js'),bank=require('../rotunda-data.json'),c=require('../rotunda-curriculum.json');
assert.deepEqual(c.roundDifficulties,[1,2,3,4,5,6,7]);
for(let level=1;level<=7;level++){const pool=bank.filter(p=>p.difficulty===level);assert.ok(pool.length>=8,'Each level needs daily variety: '+level);assert.ok(pool.every(p=>p.answers.length>=2));}
assert.ok(bank.filter(p=>p.difficulty===7).every(p=>p.answers.length>=2),'Summit questions retain AP concepts while allowing broader valid answers.');
const review = c.rotationReview;
const retired = new Set(review.retired);
const seen=new Set();for(let day=0;day<730;day++){const d=new Date('2026-11-20T12:00:00Z');d.setUTCDate(d.getUTCDate()+day);if([0,6].includes(d.getUTCDay()))continue;const key=d.toISOString().slice(0,10),deck=E.courseDeck(bank,c,key);assert.equal(deck.length,7);assert.deepEqual(deck.map(p=>p.difficulty),[1,2,3,4,5,6,7],key);assert.equal(new Set(deck.map(p=>p.id)).size,7);assert.deepEqual(deck,E.courseDeck(bank,c,key));for(const p of deck)seen.add(p.id);}
const active = E.courseBank(bank, c).filter(prompt => !retired.has(prompt.id));
assert.deepEqual(active.filter(prompt => !seen.has(prompt.id)).map(prompt => prompt.id), [],
  'The draw must not starve active categories.');
const flags=bank.find(p=>p.id==='trivia-flag-star-counts'),counts=[13,15,20,21,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,43,44,45,46,48,49,50];assert.deepEqual(flags.answers.map(a=>Number(a.id.slice(6))),counts);for(let i=0;i<=100;i++)assert.equal(E.match(flags,String(i)).type,counts.includes(i)?'correct':'miss','Official flag star count '+i);assert.equal(E.match(flags,'thirty nine').type,'miss');assert.equal(E.match(flags,'fifty stars').answer.id,'stars-50');
for(const [id,input]of [['notes-amendment-proposals','Congress'],['notes-madison-resistance','powers'],['notes-federalist-39-national','House'],['notes-federalist-39-federal','Senate']])assert.equal(E.match(bank.find(p=>p.id==='trivia-'+id),input).type,'miss','Summit requires the actual concept: '+input);
console.log('Pyramid: two years of deterministic weekday climbs, all seven rising levels, every active category drawn, notes-based two/three-answer summits and all official flag counts passed.');

const signature=p=>p.answers.map(a=>E.normalize(a.label)).sort().join('|');
const summits=new Set();
for(const date=new Date('2026-11-30T20:00:00Z');date<=new Date('2027-05-27T20:00:00Z');date.setUTCDate(date.getUTCDate()+1)){
 const day=E.dateKey(date),scored=E.courseDeck(bank,c,day),guest=E.guestDeck(bank,c,day);
 assert.deepEqual(guest.map(p=>p.difficulty),c.roundDifficulties,day);
 assert.ok(guest.every(p=>!scored.some(q=>p.id===q.id||signature(p)===signature(q))),day);
 if (day >= review.effectiveFrom) {
  assert.ok(scored.every(prompt => !retired.has(prompt.id)), 'Retired scored category on ' + day);
  assert.ok(guest.every(prompt => !retired.has(prompt.id)), 'Retired guest category on ' + day);
  if (E.gameNumber(day, c.schoolCalendar)) summits.add(scored[6].id);
 }
}
assert.ok(summits.size>=18,'New summit questions spread out the school-year rotation');
console.log('Guest decks are distinct, retired duplicates stay out of scored play, and summit rotation expands.');
