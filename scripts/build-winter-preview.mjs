import Eleventy from '@11ty/eleventy';
import {execFileSync} from 'node:child_process';
import {copyFile, mkdir, mkdtemp, readFile, stat, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import assert from 'node:assert/strict';
import {dirname, extname, join, resolve, sep} from 'node:path';

import layout from '../planning/overhaul/pilot.11ty.js';

const output = await mkdtemp(join(tmpdir(), 'apg-winter-preview-'));
const files = execFileSync('git', ['ls-files', '-z'], {encoding: 'utf8'}).split('\0').filter(Boolean);
const internal = /^(?:\.|scripts\/|planning\/|integrations\/|package(?:-lock)?\.json$)/;
const privateSource = /\.(?:md|gs|template|test\.cjs)$/i;
for (const file of files) {
  if (internal.test(file) || privateSource.test(file)) continue;
  const target = join(output, file);
  await mkdir(dirname(target), {recursive: true});
  await copyFile(file, target);
}
const eleventy = new Eleventy('planning/overhaul', output, {
  config: config => config.setTemplateFormats(['11ty.js'])
});
await eleventy.write();
console.log('APG preview: ' + output);

const lessonRoutes = [...layout.unitTwoLessons, layout.unitTwoSynthesis].map(page => page.route);
const readerRoutes = layout.readers.map(page => page.route);
for (const route of [...lessonRoutes, ...readerRoutes, 'review.html', 'reflecting-pool.html']) {
  const html = await readFile(join(output, route), 'utf8');
  assert.equal((html.match(/data-static-course-header/g) || []).length, 1, route);
  assert.equal((html.match(/class="course-breadcrumb"/g) || []).length, route === 'reflecting-pool.html' ? 0 : 1, route);
  assert.ok(!html.includes('id="app-nav"'), route);
}

if (process.argv.includes('--write-unit-2')) {
  for (const route of lessonRoutes) {
    await writeFile(route, await readFile(join(output, route)));
  }
}

for (const route of readerRoutes) {
  const rendered = await readFile(join(output, route), 'utf8');
  if (process.argv.includes('--write-readers')) await writeFile(route, rendered);
  else assert.equal(await readFile(route, 'utf8'), rendered, route + ' needs --write-readers');
}

if (process.argv.includes('--serve')) {
  const contentTypes = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
    '.gif': 'image/gif', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4',
    '.wav': 'audio/wav', '.pdf': 'application/pdf'
  };
  const server = createServer(async (request, response) => {
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.writeHead(405).end();
      return;
    }
    try {
      const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (!pathname.startsWith('/APG/')) { response.writeHead(404).end(); return; }
      let file = resolve(output, pathname.slice('/APG/'.length));
      if (file !== output && !file.startsWith(output + sep)) { response.writeHead(404).end(); return; }
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
      const info = await stat(file);
      response.writeHead(200, {
        'Content-Type': contentTypes[extname(file)] || 'application/octet-stream',
        'Content-Length': info.size,
        'Content-Security-Policy': "connect-src 'self'; form-action 'self'; frame-src 'self'"
      });
      if (request.method === 'HEAD') response.end();
      else createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
      if (!response.headersSent) response.writeHead(404);
      response.end();
    }
  });
  const port = process.env.APG_PREVIEW_PORT || 8849;
  server.listen(Number(port), '127.0.0.1', () => console.log('Lesson pilot: http://127.0.0.1:' + port + '/APG/lesson-2-5.html'));
}
