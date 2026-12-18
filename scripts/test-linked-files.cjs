// Resolve literal student-facing HTML/CSS asset URLs with Pages' case sensitivity.
const {execFileSync} = require('node:child_process');
const {readFileSync} = require('node:fs');
const files = new Set(execFileSync('git',['ls-files','-z'], {encoding:'utf8'}).split('\0').filter(Boolean));
const root = new URL('https://wpr-creator.github.io/APG/');
const missing = new Set();
let checked = 0;
function check(file, value) {
  if (!value || /^(?:#|data:|javascript:|blob:|tel:|mailto:)/i.test(value) || value.includes('{')) return;
  const target = new URL(value.replaceAll('&amp;', '&'), new URL(file,root));
  if (target.origin !== root.origin || !target.pathname.startsWith(root.pathname)) return;
  const link = decodeURIComponent(target.pathname.slice(root.pathname.length));
  checked++;
  if (!files.has(link === '' || link.endsWith('/') ? link+'index.html' : link)) missing.add(file+' → '+link);
}
for (const file of files) {
  if (/^(?:planning|scripts|integrations|faculty)\//.test(file)) continue;
  if (file.endsWith('.html')) {
    const html = readFileSync(file,'utf8').replace(/<!--[\s\S]*?-->|<script\b[^>]*>[\s\S]*?<\/script>/gi,
      tag=>tag.startsWith('<!--')?'':tag.slice(0,tag.indexOf('>')+1));
    for (const [, ,url] of html.matchAll(/\s(?:href|src|poster)\s*=\s*(["'])(.*?)\1/gi)) check(file,url);
  }
  if (file.endsWith('.css')) {
    const css = readFileSync(file,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
    for (const [, ,url] of css.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi)) check(file,url);
  }
}
if (missing.size) throw Error([...missing].join('\n'));
console.log('Local HTML and CSS references checked:',checked);
