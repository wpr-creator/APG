// Render disposable examples from the existing unpublished unit outlines.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const output = root + '-lesson-previews';
const template = name => fs.readFileSync(path.join(root,'planning','templates',name+'.html.template'),'utf8');
fs.mkdirSync(output,{recursive:true});
const links = [];
// Browsers block external SVG references when opened from a local file.
const symbols = new Map([...fs.readFileSync(path.join(root,'assets/lesson-icons.svg'),'utf8')
  .matchAll(/<symbol id="([^"]+)"[^>]*>(.*?)<\/symbol>/g)].map(([,id,art])=>[id,art]));
function preview(file, title, html) {
  // Drafts use the shared styles without the live unit routing or resource unlock code.
  const page = html.replace(/<script\b[^>]*><\/script>/g,'')
    .replace(/<use href="assets\/lesson-icons\.svg#([\w-]+)"><\/use>/g,(_,id)=>symbols.get(id))
    .replace('<head>', `<head><base href="../${encodeURIComponent(path.basename(root))}/"><meta name="robots" content="noindex">`)
    .replace(/<a href="(?:foundational-documents|landmark-cases).html#unit-\d+">/g,'<a aria-disabled="true">')
    .replace(/<!-- (?:Confirmed unit essential question|Exact EQ from confirmed notes) -->/,'Pending course notes')
    .replace('<main id="main">','<main id="main"><p class="label">Layout preview · Resources pending</p>');
  fs.writeFileSync(path.join(output,file),page);
  links.push('<li><a href="'+file+'">'+title+'</a></li>');
}
for (const unit of [3,4,5]) {
  const outline = template('unit'+unit);
  const rows = outline.matchAll(/<span class="lesson-no">(\d+\.\d+)<\/span><div><h3>([^<]+)<\/h3>/g);
  for (const [,lesson,title] of rows) {
    preview('lesson-'+lesson.replace('.','-')+'.html',lesson+' · '+title,
      template('lesson').replaceAll('{{unit}}',unit).replaceAll('{{lesson}}',lesson).replaceAll('{{title}}',title));
  }
  preview('unit'+unit+'-synthesis.html','Unit '+unit+' Synthesis',template('unit'+unit+'-synthesis'));
}
fs.writeFileSync(path.join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>Layout previews</title><link rel="stylesheet" href="../'+encodeURIComponent(path.basename(root))+'/editorial-base.css"><main style="margin:4%;line-height:2"><h2>Layout previews</h2><ul>'+links.join('')+'</ul></main>');
console.log(links.length+' previews in '+output);
