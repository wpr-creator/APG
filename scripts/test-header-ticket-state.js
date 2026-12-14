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
    appendChild(link) { links.push(link); },
    insertBefore(node, reference) { links.splice(reference ? links.indexOf(reference) : links.length, 0, node); }
  };
  const header = {setAttribute(){}, addEventListener(){}, querySelector(selector) { return selector === '.preview-nav' ? nav : null; }};
  const document = {
    currentScript: {src:'https://example.test/APG/course-header.js'},
    readyState:'interactive',
    head:{appendChild(){}},
    querySelector(selector) { return selector === '.preview-header' ? header : null; },
    querySelectorAll() { return []; },
    addEventListener() {},
    createElement() {
      return {dataset:{},children:[],classList:{add(){}},setAttribute(){},addEventListener(){},append(...nodes){this.children.push(...nodes);},appendChild(node){this.append(node);}};
    },
    createElementNS() { return this.createElement(); }
  };
  const context = {document,URL,matchMedia:()=>({}),location:{pathname:'/APG/index.html'},fetch:async()=>({ok,json:async()=>settings}),window:{},sessionStorage:{getItem:()=>null}};
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../course-data.js'),'utf8'),context);
  await vm.runInNewContext(code,context);
  return links;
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
  const nav = await run({currentUnit:'gov-2',unitUnlocks:{'gov-1':true,'gov-3':false},exitQuestion:'Explain your choice.'});
  assert.deepEqual(nav.slice(0,2).map(menu=>menu.children[0].children.at(-1)), ['Unit 1','Unit 2']);
  for (const [index, menu] of nav.slice(0,2).entries()) {
    const options = menu.children[1].children;
    assert.equal(options[0].textContent,'Unit '+(index+1)+' overview');
    assert.equal(options.at(-1).textContent,index === 1 ? 'Unit 2 Synthesis' : 'Synthesis');
  }
  assert.equal(nav.at(-1).className,'preview-exit');
  console.log('Exit Ticket links appear only for an open question. Closed, draft-only, and failed settings stay hidden.');
})().catch(error=>{console.error(error);process.exitCode=1;});
