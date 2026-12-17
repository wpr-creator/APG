// Inspect the Git index, including forced additions. Never print matched data.
const {execFileSync, spawnSync} = require('node:child_process');
const publicScripts = new Set([
  'exit-ticket-script.gs', 'integrations/concept-bells/ConceptBells.gs',
  'integrations/game-completion/Code.gs', 'integrations/rotunda-do-now/Code.gs'
]);
const privatePath = /(^|\/)(\.work|\.env[^/]*|\.clasp(rc)?\.json|\.dev\.vars[^/]*|\.wrangler|unit2-drafts|question[ _-]?bank|recovery|private|credentials[^/]*|service[ _-]?account[^/]*|teacher[ _-]?keys|rosters?|student[ _-]?responses|grade[ _-]?export|my progress|\.DS_Store)(\/|$)|\.(csv|tsv|xls[xm]?|ods|sql|sqlite\d*|db|bak|log|zip|7z|rar|tar|tgz|bundle|pem|key|p12|pfx|kdbx)$/i;
function blocked(path, mode, hash) {
  if (!['100644','100755'].includes(mode)) return 'link or unresolved entry';
  if (privatePath.test(path) || /(^|\/)(TB_|SG_|(?:PC|P)\d+-Q\d+|AP .*All Assignments Report|Grades\.pdf|APG .*MCQ keys)/i.test(path)) return 'private file type or location';
  if (/\.gs$/i.test(path) && !publicScripts.has(path)) return 'unreviewed Apps Script';
  if (/\.bin$/i.test(path) && !(path === 'faculty/bank/questions.bin' && hash === 'ef15d5a6436a393097317276551484b96b33d414')) return 'unreviewed bank or binary';
}
const patterns = [
  '-----BEGIN ([A-Z0-9]+ )*PRIVATE KEY-----',
  '(gh[pousr]_[a-zA-Z0-9]{34,}|github_pat_[a-zA-Z0-9_]{60,}|AIza[a-zA-Z0-9_-]{35}|(^|[^a-z0-9])AKIA[A-Z0-9]{16}([^a-z0-9]|$))',
  '[a-z0-9._%+-]+@([a-z0-9-]+[.])*ofarrellschool[.]org',
  '(student[ _-]?(id|number)|studentnumber)[" ]*[:=,][ "]*[0-9]{5,}',
  '(client_secret|private_key|refresh_token)[" ]*[:=][ "]+[a-z0-9_-]{16,}'
];
const report = (reason, file) => {
  console.error('Privacy check failed: ' + reason + (process.env.CI ? '' : ' ' + JSON.stringify(file)));
  process.exitCode = 1;
};
const entries = execFileSync('git',['ls-files','--stage','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
if (!entries.length) throw Error('Empty Git index');
for (const entry of entries) {
  const [mode,hash,stage] = entry.split('\t')[0].split(' ');
  const file = entry.slice(entry.indexOf('\t')+1);
  const reason = stage !== '0' ? 'unmerged file' : blocked(file,mode,hash);
  if (reason) report(reason,file);
}
const scan = spawnSync('git',['grep','--cached','-I','-l','-z','-i','-E',...patterns.flatMap(p=>['-e',p]),'--'],{encoding:'utf8'});
if (![0,1].includes(scan.status)) throw Error('Git content scan could not complete');
for (const file of scan.stdout.split('\0').filter(Boolean)) report('possible credentials or school record',file);
if (!process.exitCode) console.log('Privacy checks passed on ' + entries.length + ' indexed files.');
