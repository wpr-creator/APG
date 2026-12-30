// Run node scripts/stamp-course.cjs --write on a clean release checkout, after catalog builds.
// Keep old filenames usable. Change cache keys only when referenced bytes change.
const fs = require('node:fs');
const path = require('node:path').posix;
const {createHash} = require('node:crypto');
const {execFileSync} = require('node:child_process');
process.chdir(require('node:path').resolve(__dirname, '..'));
const write = process.argv.includes('--write');
const tracked = new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0'));
const hash = text => createHash('sha256').update(text).digest('hex').slice(0,12);
const done = new Map(), active = new Set(), changes = new Map();
const standalone = new Set(['beat-the-bench.html','room-for-discretion.html','games/bill-to-regulation/index.html','games/bill-to-regulation/bureaucratic-simulator.html']);
const shared = new Set(['course-header.js','course-data.js','course-header.css','course-arrows.js','course-arrows.css','assets/hamilton/visit.js','lesson-shortcuts.js']);
function stamp(file, source) {
  if (done.has(file)) return done.get(file);
  if (active.has(file)) throw Error('Circular dependency: '+file);
  active.add(file);
  const before = source ?? fs.readFileSync(file,'utf8');
  const folder = path.dirname(file);
  function version(url) {
    const parts = url.match(/^([\w./-]+\.(?:js|css|json))(?:\?v=([\w.-]+))?$/);
    if (!parts || parts[1].startsWith('/')) return url;
    const target = path.join(folder, parts[1]);
    if (!tracked.has(target) || target===file) return url;
    if (target.endsWith('.json')) {
      // Only immutable public catalogs. Leave settings and live data on their existing freshness policy.
      if (!/^(?:rotunda-(?:data|archive)|harrison-recall|pool-(?:lessons|quick-recall)|lesson-essential-questions|search-index|lesson-shortcuts|assets\/presidents\/president-facts)\.json$/.test(target)) return url;
      return parts[1]+'?v=r'+hash(fs.readFileSync(target));
    }
    // Keep direct links and nested imports on one cache key.
    if (target==='course-fonts.css') return parts[1]+'?v=20261113-complete-r'+stamp(target);
    const tag = shared.has(target) ? '' : (parts[2]||'').replace(/(?:^|-)r[a-f0-9]{12}$/, '');
    return parts[1]+'?v='+(tag ? tag+'-' : '')+'r'+stamp(target);
  }
  let after=before;
  if (file.endsWith('.html')) {
    after=after.replace(/<script defer data-apg-revision="[a-f0-9]{12}" src="[^"]*page-update\.js[^"]*"><\/script>/g,'');
    after=after.replace(/(<(?:script|link)\b[^>]*?\b(?:src|href)=["'])([^"']+)(["'])/gi,
      (_,prefix,url,end)=>prefix+version(url)+end);
    const src = version(path.relative(folder,'page-update.js'));
    const revision = hash(after+'\n'+src);
    const endHead=after.includes('</head>') ? '</head>' : '<body';
    if (!after.includes(endHead)) throw Error('Missing head in '+file);
    after=after.replace(endHead, '<script defer data-apg-revision="'+revision+'" src="'+src+'"></script>'+endHead);
  } else if (file.endsWith('.css')) {
    after=after.replace(/(@import\s+(?:url\()?["'])([^"']+)(["'])/g,(_,prefix,url,end)=>prefix+version(url)+end);
  } else {
    // Static and dynamic imports, URL constructors, and named module lists.
    after=after.replace(/(?<!require\()(["'])([\w./-]+\.(?:js|css|json)(?:\?v=[\w.-]+)?)\1/g,(_,q,url)=>q+version(url)+q);
  }
  active.delete(file);
  done.set(file,hash(after));
  if (after!==before) changes.set(file,after);
  return done.get(file);
}
module.exports = function stampPreview(file, source) {
  stamp(file, source);
  return changes.get(file) ?? source;
};
if (require.main !== module) return;
let count=0;
for (const file of tracked) {
  if (!file.endsWith('.html') || /^(slides|faculty|planning|unit3-preview)\//.test(file)) continue;
  const html=fs.readFileSync(file,'utf8');
  if (!standalone.has(file) && !html.includes('course-header.js')) continue;
  if (html.includes('tabler-icons.min.css') && !html.includes('data-core.js')) throw Error('Unused icon dependency: '+file);
  stamp(file);
  count++;
}
if (!write && changes.size) throw Error('Stale asset references. Run node scripts/stamp-course.cjs --write. First change: '+changes.keys().next().value);
if (write) for (const [file,text] of changes) fs.writeFileSync(file,text);
console.log(count+' course pages checked, '+changes.size+' updated.');
