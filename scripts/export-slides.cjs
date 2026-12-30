// Restore each export's own original library without duplicating downloads on the website.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const [unit,lesson,out]=process.argv.slice(2);
assert(/^unit-[01]$/.test(unit)&&/^lesson-0[1-6]$/.test(lesson)&&out,'Usage: node scripts/export-slides.cjs unit-0 lesson-01 OUTPUT');
assert(!fs.existsSync(out),'Choose a new destination');
const root=path.join(__dirname,'..','slides'), shared=path.join(root,'shared');
fs.cpSync(path.join(root,unit,lesson),out,{recursive:true});
const lib=path.join(out,'lib');
if (fs.existsSync(lib)) process.exit(0); // Already a standalone export.
fs.mkdirSync(lib);
for(const name of fs.readdirSync(shared)){
  if(name.startsWith('unit-')&&!name.startsWith(unit+'-'))continue;
  fs.cpSync(path.join(shared,name),path.join(lib,name.replace(unit+'-','')),{recursive:true});
}
const file=path.join(out,'index.html');
let html=fs.readFileSync(file,'utf8').replaceAll('../../shared/'+unit+'-','lib/').replaceAll('../../shared/','lib/');
fs.writeFileSync(file,html);
