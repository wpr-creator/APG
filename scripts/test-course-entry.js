const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const router = fs.readFileSync(path.join(root, 'entry-router.js'), 'utf8');
function redirect(suffix) {
  let destination = null;
  vm.runInNewContext(router, { URL, location: {href: 'https://example.test/APG/' + suffix, replace: url => { destination = url; }}, addEventListener() {} });
  return destination;
}
assert.equal(redirect(''), null);
for(let n=1;n<=7;n++)assert.equal(redirect('index.html?lesson=lesson-3.'+n+'#gov-3'), 'https://example.test/APG/lesson-3-'+n+'.html');
for(const n of [1,2])assert.equal(redirect('index.html?lesson=lesson-'+n+'.6#gov-'+n),'https://example.test/APG/unit'+n+'-synthesis.html');
assert.equal(redirect('index.html#home'), null);
assert.equal(redirect('index.html#main'), null);
for (const route of ['exit-ticket','foundations','presidents']) {
  assert.equal(redirect('index.html#'+route), 'https://example.test/APG/course-tools.html#'+route);
}
assert.equal(redirect('index.html?unit=2#words'), 'https://example.test/APG/course-tools.html?unit=2#words');
assert.equal(redirect('index.html#units'), 'https://example.test/APG/units.html');
assert.equal(redirect('index.html#gov-1'), 'https://example.test/APG/unit1.html');
for(let n=1;n<=5;n++){
 assert.equal(redirect('index.html?lesson=lesson-1.'+n+'#gov-1'), 'https://example.test/APG/lesson-1-'+n+'.html');
 assert.equal(redirect('index.html?lesson=lesson-u1-10'+n+'-guided-notes#gov-1'), 'https://example.test/APG/lesson-1-'+n+'.html');
}
assert.equal(redirect('index.html#gov-2'), 'https://example.test/APG/unit2.html');
assert.equal(redirect('index.html?lesson=lesson-2.2#gov-2'), 'https://example.test/APG/lesson-2-2.html');
assert.equal(redirect('index.html?lesson=unit2-concept-practice#gov-2'), 'https://example.test/APG/lesson-2-1.html');
const lesson21 = fs.readFileSync(path.join(root, 'lesson-2-1.html'), 'utf8');
assert(lesson21.includes('How does the structure of Congress shape the way national policy is made?'));
for (const id of ['u2-201-guided-notes','u2-201-lesson-slides','u2-201-congress-key','u2-201-bill-to-law-notes','u2-201-follow-the-money-notes','u2-21-22-concept-practice']) assert(lesson21.includes('data-resource-id="'+id+'"'));
const lesson = fs.readFileSync(path.join(root, 'lesson-2-2.html'), 'utf8');
assert(lesson.includes('How do districts and political pressures shape representation in Congress?'));
for (const filename of ['index.html','units.html','unit1.html','unit2.html','lesson-1-1.html','lesson-1-2.html','lesson-1-3.html','lesson-1-4.html','lesson-1-5.html','lesson-2-1.html','lesson-2-2.html']) {
 const html=fs.readFileSync(path.join(root,filename),'utf8');
 assert(!/design-preview|DESIGN PREVIEW/.test(html), filename+' must use canonical navigation');
 assert(!html.includes('href="exit-ticket.html"'), filename+' must defer Exit Ticket links to the shared header');
}
console.log('Canonical course entry tests passed: bookmarks, lesson routing, exact EQ, and navigation.');

const settings=JSON.parse(fs.readFileSync(path.join(root,'site-content.json'),'utf8'));
assert.equal(typeof settings.exitQuestion, 'string', 'Exit ticket question may be empty when closed.');
const tools=fs.readFileSync(path.join(root,'course-tools.html'),'utf8');
for(const id of ['exit-ticket-form','exit-period','exit-student','exit-response','exit-question','exit-status','exit-ticket-success']) assert(tools.includes('id="'+id+'"'));
function checkHeaders(directory) {
 for(const entry of fs.readdirSync(directory,{withFileTypes:true})) {
  if (['.git', 'node_modules', '.work', 'planning', 'lib'].includes(entry.name)) continue;
  const filename=path.join(directory,entry.name);
  if(entry.isDirectory())checkHeaders(filename);
  else if(filename.endsWith('.html')) {
   const html=fs.readFileSync(filename,'utf8');
   assert(!html.includes('class="course-breadcrumb"'),filename+' still has a breadcrumb');
   const relativeGame=path.relative(root,filename).split(path.sep).join('/');
   if(relativeGame==='faculty/bank/index.html'){
    // Isolate the key picker from all student navigation and session scripts.
    assert(html.includes('content="noindex,nofollow,noarchive"') && html.includes('type="file"'));
    assert.deepStrictEqual(html.match(/<script[^>]*>/gi),['<script src="open.js">']);
    const unlock=fs.readFileSync(path.join(directory,'open.js'),'utf8');
    assert(unlock.includes('crypto.subtle.decrypt') && unlock.includes('AES-GCM'));
    assert(!html.includes('const bank=') && !unlock.includes('const bank='));
    for(const file of ['course-header.js','index.html','review.html','search-index.json']){
     assert(!fs.readFileSync(path.join(root,file),'utf8').includes('faculty/bank'),file+' must not list the teacher bank');
    }
    continue;
   }
   if(relativeGame==='bill-to-regulation.html'){assert(html.includes('href="lesson-2-4.html"'),'Game entrance must return to lesson');assert(html.includes('room-for-discretion.html'),'Legacy school game entrance must route to the current main game');continue;}
   if(relativeGame==='room-for-discretion.html'){assert(html.includes('href="lesson-2-4.html"'),'Office adventure must return to lesson');assert(html.includes('games/room-for-discretion/game.css'),'Office adventure must use immersive game styles');continue;}
   if(relativeGame==='games/bill-to-regulation/index.html'){assert(html.includes('href="../../lesson-2-4.html"'),'Board game must retain lesson return');assert(/href="board\.css(?:\?[^"]*)?"/.test(html),'Board game must retain immersive styles');continue;}
   if(relativeGame==='games/bill-to-regulation/bureaucratic-simulator.html'){assert(html.includes('href="../../room-for-discretion.html"'),'End office game must return to the main adventure');assert(/href="desk\.css(?:\?[^"]*)?"/.test(html),'Office game must retain desk styles');continue;}
   if(/http-equiv=["']refresh/i.test(html))continue;
   if (entry.name === 'harrison-briefing.html') {
    assert(/<aside class="briefing-rail"[\s\S]*?href="review.html"[\s\S]*?<\/aside>/.test(html), 'Harrison must retain its course return link.');
    assert(html.includes('editorial-base.css') && html.includes('harrison-briefing.css'), 'Harrison must load course fonts and its own styles.');
   }
   if (entry.name === 'rotunda.html') {
    assert(html.includes('class="game-header"') && html.includes('href="index.html"'), 'Rotunda must retain its course return link.');
    assert(html.includes('course-fonts.css') && html.includes('rotunda.css'), 'Rotunda must use the course fonts and its game styles.');
   }
   if (entry.name === 'beat-the-bench.html') {
    assert(html.includes('href="lesson-2-5.html"') && html.includes('id="play-pile"'));
    assert(html.includes('course-fonts.css') && html.includes('beat-the-bench.css'));
    continue;
   }
   if (entry.name === 'reflecting-pool.html') {
    assert(html.includes('class="pool-header"') && html.includes('href="review.html"'), 'Immersive pool must retain its course return link.');
    assert(html.includes('course-fonts.css'), 'Immersive pool must use course fonts.');
   }
   if (entry.name === 'iron-triangles.html') {
    assert(html.includes('content="noindex"') && html.includes('iron-triangles.js'), 'Iron Triangles remains a standalone preview.');
   }
   assert(/src=["'][^"']*course-header\.js/.test(html), filename+' must load the shared header');
   assert(/href=["'][^"']*course-header\.css/.test(html), filename+' must load shared header styles');
  }
 }
}
checkHeaders(root);
console.log('All course pages load the shared header; lesson 2.1 resources and exit-ticket contract are intact.');

for (const filename of ['lesson-1-1.html','lesson-1-2.html','lesson-1-3.html','lesson-1-4.html','lesson-1-5.html','lesson-2-1.html','lesson-2-2.html']) {
 const html=fs.readFileSync(path.join(root,filename),'utf8');
 const main=html.slice(html.indexOf('<main'),html.indexOf('</main>'));
 assert(!main.includes('exit-ticket'), 'Exit tickets must remain course-wide, outside '+filename+' lesson content');
}

const context={window:{}};vm.runInNewContext(fs.readFileSync(path.join(root,'course-data.js'),'utf8'),context);
const unit1=context.window.COURSE_DATA.units.find(unit=>unit.id==='gov-1');
for(const [number] of unit1.lessonTitles){
 const html=fs.readFileSync(path.join(root,'lesson-'+number.replace('.','-')+'.html'),'utf8');
 for(const resource of unit1.lessonResources[number]){
  assert(html.includes('data-resource-id="'+resource.id+'"'),resource.id+' must remain accessible in its lesson');
  assert(html.includes(resource.url.replaceAll('&','&amp;')),resource.id+' must retain its source URL');
 }
 assert(!html.includes('Your lesson materials, ready for class.'),'Remove lesson filler text.');
}
const unit1Page=fs.readFileSync(path.join(root,'unit1.html'),'utf8');
const synthesis1=fs.readFileSync(path.join(root,'unit1-synthesis.html'),'utf8');
assert.equal((synthesis1.match(/href="unit1-frq-self-score.html"/g)||[]).length,1);
for (const resource of unit1.resources.filter(item => item.lesson === 'CONCEPT PRACTICE')) {
 assert(!unit1Page.includes(resource.id), resource.id + ' belongs outside the unit overview');
 if (resource.url.includes('frq')) assert(!synthesis1.includes(resource.id));
}
for (const [index, resource] of unit1.resources.filter(item => item.lesson === 'CONCEPT PRACTICE' && !item.url.includes('frq')).entries()) {
 const lesson = fs.readFileSync(path.join(root, 'lesson-1-' + (index + 1) + '.html'), 'utf8');
 assert(lesson.includes('data-resource-id="' + resource.id + '"'));
 assert(lesson.includes('href="' + resource.url + '"'));
}
assert(!unit1Page.includes('class="unit-practice"'));
assert(unit1Page.includes('data-unit-synthesis="SYN" href="unit1-synthesis.html"'));
assert(unit1Page.includes('<h3>Foundations</h3><p>Unit 1 Synthesis</p>'));
assert(synthesis1.includes('data-resource-id="u1-synthesis-study-map" href="https://drive.google.com/file/d/1hvNm5tbLl3n02iNv78DmRnDSBnue7IMX/view"'));
assert.equal(settings.assignmentUnlocks['u1-synthesis-study-map'],true);
const synthesis2=fs.readFileSync(path.join(root,'planning','templates','unit2-synthesis.html.template'),'utf8');
for(const href of ['powers-in-motion.html','unit2-frq-self-score.html']) {
 assert(synthesis2.includes('href="'+href+'"'));
}
const unit2Page=fs.readFileSync(path.join(root,'unit2.html'),'utf8');
assert(!unit2Page.includes('class="unit-resources"'));
assert(!unit2Page.includes('href="powers-in-motion.html"'));
assert(!unit2Page.includes('href="iron-triangles.html"'));
assert(synthesis2.includes('href="iron-triangles.html"'));
for (const [i, page] of [synthesis1, synthesis2].entries()) {
  for (const library of ['foundational-documents', 'landmark-cases']) {
    assert(page.includes('href="' + library + '.html#unit-' + (i + 1) + '"'));
  }
}
assert(!synthesis2.includes('u2-syn-guided-notes'));
assert(fs.readFileSync(path.join(root,'lesson-2-4.html'),'utf8').includes('href="iron-triangles.html"'));
const SharedLayout = require('../planning/overhaul/pilot.11ty.js');
const synthesisPage = SharedLayout.unitTwoSynthesis;
assert.equal(fs.readFileSync(path.join(root, synthesisPage.route), 'utf8'),
  require('./stamp-course.cjs')(synthesisPage.route, new SharedLayout().render({pilot: synthesisPage}, synthesis2)));
assert(unit2Page.includes('href="unit2-synthesis.html"'));
assert(unit2Page.includes('<h3>Among the Branches</h3><p>Unit 2 Synthesis</p>'));
assert(!unit2Page.includes('<template id="lesson-2-6-card">'));
assert.match(synthesis2, /class="material notes"[^>]+href="https:\/\/drive\.google\.com\/file\/d\/1UgonuS2I5Q8k40b_HrJexbSaeoUI5_A4\/view\?usp=drivesdk"[^>]*>.*?Synthesis Study Map/);
const archive=fs.readFileSync(path.join(root,'unit1-reference.html'),'utf8');
for(const anchor of ['concepts','documents','amendments','examguide','frq'])assert(archive.includes('id="'+anchor+'"'));
console.log('Unit 1 migration tests passed: all lesson resources, practice sets, archived references, and legacy lesson routes preserved.');

const essentialQuestions=JSON.parse(fs.readFileSync(path.join(root,'lesson-essential-questions.json'),'utf8'));
for(const [number,source] of Object.entries(essentialQuestions)){
 const html=fs.readFileSync(path.join(root,'lesson-'+number.replace('.','-')+'.html'),'utf8');
 assert(html.includes('<p class="eq">'+source.question+'</p>'),number+' must show its exact guided-notes EQ.');
 assert(html.indexOf('<p class="eq">')>html.indexOf('<h1'),number+' EQ must follow the lesson title.');
 assert(html.indexOf('<p class="eq">')<html.search(/<nav class="primary-materials(?:\s|")/),number+' EQ must be in the opening.');
 assert(html.includes(source.source),number+' must retain its source notes link.');
}
console.log('All lesson pages show source-verified essential questions beneath their titles.');

assert(!fs.readFileSync(path.join(root,'app.js'),'utf8').includes('guide-ballot-cta'),'Move the ballot rather than duplicating it in the guide.');


const unit3Page=fs.readFileSync(path.join(root,'unit3.html'),'utf8');
assert.equal((unit3Page.match(/class="lesson-row"/g)||[]).length,8);
assert(unit3Page.includes('href="unit3-synthesis.html"'));
for(let i=1;i<=7;i++)assert(unit3Page.includes('href="lesson-3-'+i+'.html"'));
for (const number of [4,5]) {
 const route = 'unit'+number+'.html';
 const published = fs.readFileSync(path.join(root,route),'utf8');
 const draft = fs.readFileSync(path.join(root,'planning','templates',route+'.template'),'utf8');
 assert(published.includes('content="noindex"') && published.includes('url=units.html'));
 assert.equal((draft.match(/class="lesson-row"/g) || []).length,6);
 assert.equal((draft.match(/<div class="lesson-row"><span class="lesson-no">/g) || []).length,5);
 assert.match(draft,/data-unit-synthesis[^>]*>.*SYN.*<h3>[^<]+<\/h3><p>Unit Synthesis<\/p>/);
 assert(!draft.includes('href="lesson-'));
 assert.equal(settings.unitUnlocks['gov-'+number],false);
 assert(!fs.existsSync(path.join(root,'unit'+number+'-synthesis.html')));
 assert(draft.includes('data-synthesis-route="unit'+number+'-synthesis.html"'));
 assert(fs.existsSync(path.join(root,'planning','templates','unit'+number+'-synthesis.html.template')));
}

// Use the same section order for released synthesis pages and unpublished templates.
for (let n=1; n<=5; n++) {
 const page = n===1 ? synthesis1 : n===2 ? synthesis2 :
  fs.readFileSync(path.join(root,'planning','templates','unit'+n+'-synthesis.html.template'),'utf8');
 assert.deepEqual([...page.matchAll(/<h2 id="[^"]+">([^<]+)<\/h2>/g)].map(match=>match[1]),
  ['Across Unit '+n,'Required Readings','Practice',...(n===2 || (n>2 && page.includes('id="practice-games-title"')) ? ['Review Games'] : [])]);
 assert(page.includes('data-unit-synthesis="SYN"'));
 assert(page.indexOf('Synthesis Study Map') >= 0 && page.indexOf('Synthesis Study Map') < page.indexOf('Synthesis Slides'));
 assert(page.includes('foundational-documents.html#unit-'+n) && page.includes('landmark-cases.html#unit-'+n));
}

// The global Review dropdown is outside main. Preserve that link on static headers.
function checkResourceLayout(file, draft = false) {
 const html = fs.readFileSync(path.join(root,file),'utf8');
 const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
 assert(main && html.includes('href="lesson-links.css'), file+' needs the shared resource layout');
 assert(!/harrison-briefing|>\s*Recall\s*<|#recall\b/i.test(main), file+' must keep Recall under Review');
 if (!draft) assert(!main.includes('data-slot='),file+' has unfinished draft links');
 const groups = [...main.matchAll(/<(nav|div) class="(?:primary-materials|activity-links)[^"]*"[^>]*>([\s\S]*?)<\/\1>/g)];
 assert(groups.length>=2,file+' needs material and activity links');
 for (const [, ,body] of groups) {
  const links = [...body.matchAll(/<a\b[^>]*>([\s\S]*?)<\/a>/g)];
  assert(links.length,file+' should omit empty sections');
  for(const [,link] of links) {
   assert(/<svg\b[^>]*aria-hidden="true"/.test(link) && link.indexOf('<svg') < link.search(/<h3|class="material-title"/),file+' needs an SVG above each resource title');
   if(link.includes('lesson-icons.svg#')) {
    const id=link.match(/lesson-icons\.svg#([\w-]+)/)[1];
    assert(fs.readFileSync(path.join(root,'assets/lesson-icons.svg'),'utf8').includes('id="'+id+'"'),file+' missing icon '+id);
   }
  }
 }
}
for (const file of fs.readdirSync(root).filter(f=>/^(?:lesson-[1-9]\d*-\d+|unit\d+-synthesis)\.html$/.test(f))) {
 if (!/http-equiv="refresh"/i.test(fs.readFileSync(path.join(root,file),'utf8'))) checkResourceLayout(file);
}
for(const name of ['lesson','unit2-synthesis','unit3-synthesis','unit4-synthesis','unit5-synthesis']) {
 checkResourceLayout('planning/templates/'+name+'.html.template',true);
}
console.log('Lesson and synthesis layouts checked, including future templates.');

assert.equal(redirect('index.html#skills'),'https://example.test/APG/review.html');
assert.equal(redirect('index.html#election-2026'),'https://example.test/APG/election-results-2026.html');
