// Shared local and CI checks. Standalone scripts intentionally run in separate processes.
const {readdirSync} = require('node:fs');
const {execFileSync} = require('node:child_process');
const {join} = require('node:path');
process.chdir(join(__dirname,'..'));
function run(...args) {
  console.log('Checking',args[0]);
  execFileSync(process.execPath,args,{stdio:'inherit'});
}
run('scripts/check-privacy.cjs');
run('scripts/assemble-course.cjs');
run('scripts/sync-course-header.cjs');
run('scripts/stamp-course.cjs');
run('scripts/validate-site.js');
run('scripts/build-search-index.js','--check');
run('scripts/build-rotunda-bank.js','--check');
const tests = readdirSync('scripts').filter(f=>/^test-.*\.(cjs|js|mjs)$/.test(f)).sort();
for (const test of tests) run('scripts/'+test);
const games = readdirSync('games',{recursive:true}).filter(f=>/\.test\.(cjs|js|mjs)$/.test(f)).sort();
if (!games.length || !tests.length) throw Error('Missing test suites');
run('--test',...games.map(f=>join('games',f)));
console.log('Verified '+tests.length+' site test scripts and '+games.length+' game test files.');
