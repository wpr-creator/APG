// Keep the first paint and no-script navigation identical to the winter preview.
const fs = require('node:fs');
const path = require('node:path');
const courseHeader = require('./course-header.cjs');
const write = process.argv.includes('--write');
const root = path.resolve(__dirname, '..');
let count = 0;
for (const folder of ['', 'cases', 'docs', 'prove-your-case']) {
  for (const file of fs.readdirSync(path.join(root,folder))) {
    if (!file.endsWith('.html')) continue;
    const route = path.join(folder,file);
    const target = path.join(root,route);
    const html = fs.readFileSync(target,'utf8');
    if (!html.includes('course-header.js')) continue;
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc=["'][^"']*course-(data|header)\.js\b/gi)];
    if (scripts.map(match => match[1]).join(',') !== 'data,header') {
      throw Error('Load course-data.js once before course-header.js in '+route);
    }
    const block = /<header class="preview-header"[^>]*>[\s\S]*?<\/header>/g;
    if ((html.match(block)||[]).length > 1) throw Error('Duplicate header in '+route);
    const header = courseHeader(folder ? '../' : '');
    const next = block.test(html) ? html.replace(block,header)
      : html.replace(/<body\b[^>]*>(?:\s*<a class="skip(?:-link)?"[^>]*>[^<]*<\/a>)?/i, '$&\n'+header+'\n');
    if (!next.includes(header)) throw Error('Missing body in '+route);
    if (next !== html) {
      if (!write) throw Error('Run node scripts/sync-course-header.cjs --write for '+route);
      fs.writeFileSync(target,next);
    }
    count++;
  }
}
console.log('Shared course headers checked:',count);
