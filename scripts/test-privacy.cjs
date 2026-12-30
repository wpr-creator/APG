const {mkdtempSync, writeFileSync, rmSync} = require('node:fs');
const {spawnSync,execFileSync} = require('node:child_process');
const {join} = require('node:path');
const assert = require('node:assert/strict');
const cwd = mkdtempSync(join(require('node:os').tmpdir(),'apg-check-'));
const env = {...process.env,CI:'true'};
for (const key of Object.keys(env)) if (key.startsWith('GIT_')) delete env[key];
const git = (...args)=>execFileSync('git',args,{cwd,env});
function scan(status) {
  const r = spawnSync(process.execPath,[join(__dirname,'check-privacy.cjs')],{cwd,env,encoding:'utf8'});
  assert.equal(r.status,status,r.stderr);
  if (status) assert.match(r.stderr,/Privacy check failed/);
  return r.stderr;
}
try {
  git('init','-q');
  writeFileSync(join(cwd,'index.html'),'Public course');
  git('add','index.html');
  scan(0);
  // Local rehearsals are ignored by the page validator but cannot enter a release.
  git('update-index','--add','--cacheinfo','100644',git('rev-parse',':index.html').toString().trim(),'.work/rehearsal.js');
  scan(1);
  git('update-index','--force-remove','.work/rehearsal.js');
  scan(0);
  for (const [file,data] of [
    ['export.csv','fake'],['.env','fake'],['Code.gs','fake'],['questions.bin','fake'],
    ['school.json','{"studentId":' + 12345678 + '}'],['account.txt','fictional@'+'ofarrellschool.org'],
    ['token.txt','ghp_'+'x'.repeat(36)],['client.js','client_secret = "'+'x'.repeat(25)+'"']
  ]) {
    writeFileSync(join(cwd,file),data);
    git('add','-f',file);
    writeFileSync(join(cwd,file),'clean working copy');
    const errors = scan(1);
    assert.ok(!errors.includes(file) && !errors.includes(data));
    git('rm','-q','--cached','-f',file);
  }
  git('update-index','--add','--cacheinfo','120000',git('rev-parse',':index.html').toString().trim(),'linked');
  scan(1);
  console.log('Private exports, credentials, staging, symlinks and CI redaction checked.');
} finally {rmSync(cwd,{recursive:true,force:true});}
