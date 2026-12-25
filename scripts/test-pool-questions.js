const assert=require('node:assert/strict'),fs=require('node:fs');
const bank=JSON.parse(fs.readFileSync('pool-questions.json','utf8'));
assert(bank.length>500);
for(let u=1;u<=5;u++)assert(bank.some(q=>q.unit===u));
for(const q of bank){assert(q.prompt&&q.correct&&q.why);assert(q.unit>=1&&q.unit<=5);if(q.choices){assert(q.choices.includes(q.correct));assert(q.unit<=2);}if(q.href)assert(fs.existsSync(q.href));}
for(const category of ['Terms','Clauses','Principles','Cases','Documents','Scenarios'])assert(bank.some(q=>q.category===category));
console.log('Pool bank passed: units, categories, source links, scenario answers, and Units 3–5 scope.');

const practices=JSON.parse(fs.readFileSync('pool-practices.json','utf8'));
const extended=require('../pool-extended.json');
const fullSet=id=>[...practices[id],...(extended[id]??[])];
const expected={'unit1-concept-practice':42,'unit1-history-concept-practice':33,'unit1-topic-16-concept-practice':28,'unit1-topic-17-19-concept-practice':37,'unit2-concept-practice':43,'unit2-topic-23-concept-practice':25,'unit2-executive-concept-practice':50};
for(const [id,count] of Object.entries(expected)){assert.equal(fullSet(id).length,count,id+' retains its complete question set');assert(fs.readFileSync(id+'.html','utf8').includes('reflecting-pool.html?practice='+id));for(const q of fullSet(id)){assert(q.choices.includes(q.correct));if(q.table)assert(q.table.headers.length&&q.table.rows.length);if(q.source)assert(typeof q.source==='string'||q.source.text);}}
const game=fs.readFileSync('reflecting-pool.js','utf8');assert(!game.includes('createOscillator'));const poolHtml=fs.readFileSync('reflecting-pool.html','utf8');
assert(poolHtml.includes('The Blue Book'));
assert(!game.includes('pool-scene.js') && !game.includes('park-ambience'));
assert(game.includes('prefers-reduced-motion'));
assert(!/<input[^>]*\bchecked\b/.test(poolHtml), 'Review chooser starts with no selections');
assert(!poolHtml.includes('name="category"'));
assert(!/<select[^>]*id="(?:student|period)"/.test(poolHtml));
assert(poolHtml.includes('id="pool-sign-in"'));
assert(fs.readFileSync('reflecting-pool.js','utf8').includes('sessionToken: identity.token'));
// Legacy JSON is retained for historical submissions and shared consumers only.
const lessons = JSON.parse(fs.readFileSync('pool-lessons.json', 'utf8'));
const scans=JSON.parse(fs.readFileSync('blue-book-data.js','utf8').slice('export default '.length).trim().slice(0,-1))
const ids=Object.values(scans.decks).flat()
assert.equal(ids.length,452)
assert.equal(new Set(ids).size,452)
assert.equal(Object.keys(scans.decks).length,27)
assert.deepEqual([...ids].sort(),Object.keys(scans.rows).sort())
assert(!/pool-.*json|pool-score/.test(game))
for(const l of lessons) assert.equal(scans.links[l.practice],l.id)
for(const [key,deck] of Object.entries(scans.decks)){
 assert(deck.length)
 deck.forEach((id,index)=>{
  const x=scans.rows[id]
  assert.equal(x.lesson,key)
  assert.match(x.options,/^ABCD[E]?$/)
  assert(!Object.keys(x).some(k=>/answer|correct|key|solution/i.test(k)))
  assert.match(x.image,/^[a-f0-9]{20}\.png$/)
  const image=fs.readFileSync('assets/blue-book/'+x.image)
  assert.equal(require('node:crypto').createHash('sha256').update(image).digest('hex').slice(0,20)+'.png',x.image)
  if(x.step>1){
    const prior=scans.rows[deck[index-1]]
    assert.equal(x.group,prior.group)
    assert.equal(prior.step,x.step-1)
  }
  if(x.step<x.length)assert.equal(scans.rows[deck[index+1]].group,x.group)
 })
}
console.log('Blue Book scans, lesson routes, answer-free manifest and linked order passed.')
assert.equal(bank.filter(q=>q.category==='Cases'&&q.href?.startsWith('cases/')).length,14,'All required case descriptions are included');for(const [unit,title] of [[1,'McCulloch v. Maryland'],[1,'United States v. Lopez'],[2,'Baker v. Carr'],[2,'Shaw v. Reno']])assert(bank.some(q=>q.category==='Cases'&&q.unit===unit&&q.correct===title));

for (const lesson of lessons) {
  assert.equal(practices[lesson.practice].length, 20);
  const prompts = fullSet(lesson.practice).map(question => question.prompt);
  assert.equal(new Set(prompts).size, prompts.length, lesson.id + ' has distinct Core and Extended questions');
}
assert.equal(new Set(lessons.map(lesson => lesson.practice)).size, lessons.length);
const split = lessons.slice(0, 2).flatMap(lesson => fullSet(lesson.practice));
assert.equal(split.length, practices['unit1-concept-practice'].length);
assert.equal(new Set(split.map(question => question.prompt)).size, split.length);
const shortcuts = JSON.parse(fs.readFileSync('lesson-shortcuts.json', 'utf8'));
for (const lesson of lessons) {
  const page = 'lesson-' + lesson.id.replace('.', '-') + '.html';
  const source = fs.readFileSync(page, 'utf8');
  const href = shortcuts[lesson.id].find(item => item.label === 'Concept Practice').url;
  assert(source.includes('href="' + href + '"'), lesson.id + ' card and shortcut must agree');
  if (href.startsWith('reflecting-pool.html?')) assert.equal(href, 'reflecting-pool.html?practice=' + lesson.practice);
  else assert(fs.readFileSync(href, 'utf8').includes('reflecting-pool.html?practice=' + lesson.practice));
}
console.log('Published practice shortcuts link to distinct banks; the two split sets preserve all 42 original questions.');

const synthesis = JSON.parse(fs.readFileSync('pool-synthesis.json', 'utf8'));
assert.equal(synthesis.length, 20);
assert.equal(new Set(synthesis.map(q => q.prompt)).size, 20);
assert(synthesis.every(q => !q.table && !q.source && !q.image && q.prompt.length <= 240));
assert(synthesis.every(q => q.unit === 2 && q.choices.length === 4 && q.choices.includes(q.correct)));
assert(fs.readFileSync('unit2-synthesis.html','utf8').includes('href="reflecting-pool.html?practice=unit2-synthesis-concept-practice"'));

const unitOneReview = JSON.parse(fs.readFileSync('pool-unit1-synthesis.json', 'utf8'));
assert.equal(unitOneReview.length, 20);
assert.equal(new Set(unitOneReview.map(q => q.prompt)).size, 20);
assert(unitOneReview.every(q => q.unit === 1 && q.choices.length === 4 && q.choices.includes(q.correct) && q.why));
for (let i = 1; i <= 5; i++) {
  assert.equal(unitOneReview.filter(q => q.lesson.startsWith('1.' + i + ' · ')).length, 4);
}
