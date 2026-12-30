/* Rebuild the student catalogs after changing lessons, resources, readers, or glossary data. */
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = {window: {}};
vm.runInNewContext(fs.readFileSync(path.join(root,'glossary-data.js'),'utf8'), context);
vm.runInNewContext(fs.readFileSync(path.join(root,'course-data.js'),'utf8'), context);
const decode = text => text.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#(?:39|x27);/g,"'").replace(/&(?:nbsp|#160);/g,' ').replace(/\s+/g,' ').trim();
const course = context.window.COURSE_DATA;
const resourcesById = new Map(course.units.flatMap(unit =>
 [...(unit.resources || []), ...Object.values(unit.lessonResources || {}).flat()]
).map(resource => [resource.id, resource]));
const shortcuts = Object.fromEntries(Object.entries(course.lessonShortcutIds).map(([lesson, refs]) => [
 lesson, Object.entries(refs).map(([label, id]) => {
  const resource = resourcesById.get(id);
  if (!resource?.url) throw Error('Missing shortcut resource: ' + id);
  return {label, id, url: resource.url};
 })
]));
// The legacy scoring catalog only has graded practice IDs. Blue Book uses the lesson number directly.
const lessons = Object.entries(shortcuts).filter(([,refs])=>!refs.some(x=>x.url.includes("reflecting-pool.html?lesson="))).map(([id, refs]) => {
 const unit = Number(id.split('.')[0]);
 const title = course.units.find(item => item.id === 'gov-' + unit)?.lessonTitles?.find(([number]) => number === id)?.[1];
 const url = refs.find(ref => ref.label === 'Concept Practice')?.url;
 const practice = url && (new URL(url, 'https://apg.invalid/').searchParams.get('practice') ?? url.match(/^([\w-]+)\.html$/)?.[1]);
 if (!title || !/^[a-z0-9-]+-concept-practice$/.test(practice || '')) throw Error('Missing practice catalog entry for lesson ' + id);
 return {id, unit, title, practice};
});
const entries = [];
for (const file of fs.readdirSync(root).filter(name => /^unit[1-5]-synthesis\.html$/.test(name) || /^lesson-[1-5]-[1-9]\.html$/.test(name))) {
 const html = fs.readFileSync(path.join(root,file),'utf8');
 if (/http-equiv=["']refresh/i.test(html)) continue;
 const syn = file.match(/^unit([1-5])-synthesis/);
 const number = syn ? 'SYN' : file.match(/lesson-(\d)-(\d)/).slice(1).join('.');
 const unit = course.units.find(unit => unit.id === 'gov-' + (syn ? syn[1] : number[0]));
 const displayNumber = syn ? unit.number + ' Synthesis' : number;
 const title = syn ? (unit.synthesis?.title || unit.title) : unit.lessonTitles?.find(([id]) => id === number)?.[1];
 if (!title) throw Error('Missing catalog title for ' + file);
 entries.push({type:syn ? 'Page' : 'Lesson',title:displayNumber+' · '+title,url:file,detail:decode(html.match(/<p class="eq">([\s\S]*?)<\/p>/)?.[1] || '')});
 const resources = [...(unit.synthesis?.resources || []), ...(unit.resources || []), ...Object.values(unit.lessonResources || {}).flat()];
 // Index the actual cards on each lesson, not archived or unassigned resources.
 for (const [tag, id] of html.matchAll(/<a\b[^>]*data-resource-id="([^"]+)"[^>]*>/g)) {
  const resource = resources.find(item => item.id === id);
  if (!resource?.url) throw Error('Missing lesson resource: ' + id);
  const href = tag.match(/\shref="([^"]+)"/)?.[1];
  if (href && href.replaceAll('&amp;', '&') !== resource.url) throw Error('Lesson card must match catalog URL: ' + id);
  entries.push({type:'Resource', title:displayNumber+' · '+resource.title.replace(/^[1-5]\.\d\s+/, ''), url:resource.url,
   detail:[title,resource.note,resource.group].filter(Boolean).join(' · '),
   resourceId:id,unitId:unit.id,...(syn ? {} : {lesson:number}),
   releaseControlled:unit.id==='gov-1'||resource.category==='concept-practice'||id==='u2-21-22-concept-practice'});
 }

}
for (const [folder,type] of [['cases','Case'],['docs','Document']]) {
 for (const file of fs.readdirSync(path.join(root,folder)).filter(name=>name.endsWith('.html'))) {
  const html=fs.readFileSync(path.join(root,folder,file),'utf8');
  const title=decode((html.match(/<title>(.*?)<\/title>/i)?.[1] || file).split('—')[0]);
  entries.push({type,title,url:folder+'/'+file,detail:type==='Case'?'Supreme Court case guide':'Foundational document reader'});
 }
}
entries.push({type:'Page',title:'Powers in Motion',url:'powers-in-motion.html',
 detail:'Unit 2 · Checks and balances · Interactive branch diagram and scenarios'});
// Archived course pages remain discoverable after leaving the homepage.
entries.push({type:'Page',title:'2026 Midterm election results',url:'election-results-2026.html',
 detail:'School votes · San Diego · California · Governor · Congress · City · propositions'});
entries.push({type:'Page',title:'Rotunda · daily class competition',url:'rotunda.html',detail:'Monday–Friday · Government and civics trivia · Presidents · Rights · AP concepts · Class leaderboard'});
entries.push({type:'Page',title:'Room for Discretion · bureaucracy office adventure',url:'room-for-discretion.html',detail:'Lesson 2.4 · Unit 2 Synthesis · FDA · Rulemaking · Public comments · Oversight · Iron triangles · Issue networks · Red Tape bonus'});
const terms = new Map();
for (const unit of context.window.APG_GLOSSARY_UNITS) for (const group of Object.values(unit.groups)) for (const [title,detail] of group) {
 if (!terms.has(title.toLowerCase())) terms.set(title.toLowerCase(),{type:'Term',title,detail,url:'course-tools.html?glossary='+encodeURIComponent(title)+'#words'});
}
entries.push(...terms.values());
const outputs = {'search-index.json': entries, 'lesson-shortcuts.json': shortcuts, 'pool-lessons.json': lessons};
for (const [file, data] of Object.entries(outputs)) {
 const output = JSON.stringify(data,null,2)+'\n';
 const destination = path.join(root,file);
 if (process.argv.includes('--check')) {
  if (fs.readFileSync(destination,'utf8') !== output) throw Error(file+' is stale. Run node scripts/build-search-index.js');
 } else fs.writeFileSync(destination,output);
}
if (process.argv.includes('--check')) {
 for(const entry of entries) if(!/^https?:\/\//.test(entry.url) && !fs.existsSync(path.join(root,entry.url.split(/[?#]/)[0]))) throw Error('Missing search destination: '+entry.url);
 for(const title of ['Baker v. Carr','Federalist','2.2','Federalism']) if(!entries.some(entry=>entry.title.toLowerCase().includes(title.toLowerCase()))) throw Error('Missing search coverage: '+title);
}
console.log(`Catalog: ${entries.length} search entries, ${lessons.length} practice lessons`);
