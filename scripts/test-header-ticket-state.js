const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const code = fs.readFileSync(path.join(__dirname,'../course-header.js'),'utf8');

async function run(settings, ok = true) {
  const links = [];
  const nav = {
    querySelector() { return null; },
    querySelectorAll() { return []; },
    before() {},
    appendChild(link) { links.push(link); }
  };
  const header = {setAttribute(){}, addEventListener(){}, querySelector(selector) { return selector === '.preview-nav' ? nav : null; }};
  const document = {
    currentScript: {src:'https://example.test/APG/course-header.js'},
    readyState:'interactive',
    head:{appendChild(){}},
    querySelector(selector) { return selector === '.preview-header' ? header : null; },
    querySelectorAll() { return []; },
    createElement() {
      return {dataset:{},children:[],setAttribute(){},addEventListener(){},appendChild(node){this.children.push(node);}};
    }
  };
  await vm.runInNewContext(code,{document,URL,matchMedia:()=>({}),location:{pathname:'/APG/index.html'},fetch:async()=>({ok,json:async()=>settings}),window:{},sessionStorage:{getItem:()=>null}});
  return links.filter(link => link.className === 'preview-exit');
}

(async () => {
  for (const exitQuestion of [undefined, '', ' \n ']) {
    assert.deepEqual(await run({exitQuestion,exitQuestionDraft:'Unpublished draft'}), []);
  }
  assert.deepEqual(await run({},false), []);
  const [open] = await run({exitQuestion:'Explain your choice.'});
  assert.equal(open.href,'https://example.test/APG/exit-ticket.html');
  assert.equal(open.dataset.ticketState,'open');
  assert.equal(open.textContent,'EXIT TICKET');
  assert.equal(open.children.length,1);
  console.log('Exit Ticket links appear only for an open question. Closed, draft-only, and failed settings stay hidden.');
})().catch(error=>{console.error(error);process.exitCode=1;});
