// Public release invariants. Browser runs separately measure actual fonts, images and dynamic loads.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const read = name => fs.readFileSync(name, 'utf8');
const catalog = require('../data/units/3.json');
const settings = require('../site-content.json');
const index = require('../search-index.json');
const shortcuts = require('../lesson-shortcuts.json');
const paths = execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0');
const artFiles = new Set(paths.filter(f=>f.startsWith('assets/illustrations/ink-v1/')));
let designs = 0;
for (const file of paths.filter(f=>f.endsWith('.html') && !f.startsWith('slides/'))) {
  const text = read(file);
  const count = (text.match(/<template data-story=/g)||[]).length;
  if (count) {
    designs += count;
    for (const [,id] of text.matchAll(/<template data-story="(\d+)"/g)) {
      const path = 'assets/illustrations/ink-v1/'+id+'.webp';
      assert(artFiles.delete(path), file+' title image missing or reused: '+path);
      const image = fs.readFileSync(path);
      assert.equal(image.toString('ascii',8,16),'WEBPVP8L',path+' must remain lossless');
      assert((image.readUInt16LE(21) & 0x3fff) + 1 >= 3000,path+' too small for inspection');
    }
    assert(text.includes('assets/illustrations/compose.js?')&&text.includes('handbill.css?'),file);
    assert(!/print\/(?:local|menu-data)\.js|unit3-preview\/|Sample scores/.test(text),file);
  }
}
assert(designs>=113);
assert.deepEqual([...artFiles],[], 'Unreferenced title images');
const fonts = read('course-fonts.css');
const families = [...new Set([...fonts.matchAll(/@font-face\s*\{\s*font-family:\s*"([^"]+)"/g)].map(m=>m[1]))];
assert.deepEqual(families.sort(), ['Atkinson Hyperlegible Next','Big Shoulders','Courier Prime','Source Serif 4']);
for(const name of families) assert(paths.includes('assets/fonts/'+name.toLowerCase().replaceAll(' ','-')+'-OFL.txt'), name);
for(const [,url] of fonts.matchAll(/src:url\("([^"]+)"\)/g)) assert(paths.includes(url),url);
assert(read('course-type-scale.css').includes('--type-reading: "Atkinson Hyperlegible Next"'));
assert(!/@font-face/.test(read('handbill.css')), 'Use shared web fonts');
const stacked = read('handbill.css').match(/@media(\(max-width:\d+px\))\s*\{\s*body \.preview-header-inner>\.course-search-button,body \.course-mobile-menu/);
assert(stacked && read('course-header.js').includes("handbill ? '"+stacked[1]+"'"),'Align the Handbill menu and search breakpoint');
assert(read('assets/winter/globe.js').includes('new URL("./",import.meta.url)'), 'Resolve the embedded viewer relative to its module');
for(const {number,title,materials} of catalog.catalog){
  const file = 'lesson-'+number.replace('.','-')+'.html';
  const page = read(file);
  assert(index.some(i=>i.url===file && i.title.includes(title)),file);
  assert(page.includes('data-lesson="'+number+'"') && !/Coming soon|data-slot=|menu\.js/.test(page), file);
  for(const r of materials)assert(page.includes('href="'+r.url+'"'),file+' '+r.id);
  const practice = shortcuts[number].find(x=>x.label==='Concept Practice');
  assert.equal(practice.url,'reflecting-pool.html?lesson='+number);
  assert.equal(settings.assignmentUrls[practice.id],practice.url);
  assert(read('unit3-preview/'+file).includes('location.replace("../'+file+'"'));
}
assert.equal(catalog.catalog.length,7);
assert.equal(catalog.synthesis.route,'unit3-synthesis.html');
assert(read('unit3-preview/index.html').includes('location.replace("../unit3.html"'));
assert(read('unit3-preview/unit3-synthesis.html').includes('location.replace("../unit3-synthesis.html"'));
assert(!paths.includes('unit3-preview/menu.js'));
assert(!/This device only|number>2\)return/.test(read('reflecting-pool.js')));
assert(/loading="lazy"[^>]*exit-ticket-submitted\.png/.test(read('course-tools.html')));
for (const file of ['course-data.js','data/units/0.json','README.md','slides/unit-0/lesson-01/index.html']) {
  assert(!/join code:\s*\w+|using code <strong>|\b[1-9][AB]:\s*[A-Z0-9]{6,10}\b/i.test(read(file)), file+' contains enrollment instructions with codes');
}
for(const [file,limit,requests] of [['index.html',235000,20],['lesson-3-1.html',202000,15],['course-tools.html',635000,21],['unit3.html',175000,14],['review.html',135000,9]]){
  const html=read(file);
  const files=new Set([...html.matchAll(/<(?:link|script)\b[^>]*(?:href|src)="([\w./-]+\.(?:js|css))\b/g)].map(m=>m[1]));
  const bytes=[...files].reduce((sum,x)=>sum+fs.statSync(x).size,Buffer.byteLength(html));
  assert(bytes<=limit && files.size<=requests, file+' '+bytes+' bytes, '+files.size+' direct dependencies');
}
console.log(designs+' Handbill openings, released links, enrollment privacy and direct asset budgets passed.');
