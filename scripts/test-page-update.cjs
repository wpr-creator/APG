const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('page-update.js','utf8');
async function simulate(type, transferSize, persisted, revision) {
  let requests=0, reloads=0, prompts=[];
  function element(){return {style:{},children:[],append(...items){this.children.push(...items)},setAttribute(){},remove(){prompts=[]}}}
  const events = {};
  const window={addEventListener(name,fn){events[name]=fn}};
  const document={currentScript:{dataset:{apgRevision:'123456789abc'}},hidden:false,
    addEventListener:window.addEventListener,createElement:element,body:{append(node){prompts.push(node)}}};
  vm.runInNewContext(source,{window,top:window,document,navigator:{onLine:true},AbortSignal,
    location:{protocol:'https:',pathname:'/APG/index.html',reload(){reloads++}},
    performance:{getEntriesByType:()=>[{type,transferSize}]},
    fetch:async(path,opts)=>{
      requests++;
      assert.equal(path,'/APG/index.html');
      assert.equal(opts.cache,'no-cache');
      return {ok:true,text:async()=>'<script data-apg-revision="'+revision+'"></script>'};
    }});
  events.pageshow({persisted});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(reloads,0);
  return {requests,prompts,events,reloads:()=>reloads};
}
(async()=>{
  assert.equal((await simulate('navigate',100,false,'abc123456789')).requests,0);
  assert.equal((await simulate('navigate',0,false,'123456789abc')).prompts.length,0);
  assert.equal((await simulate('back_forward',100,false,'invalid')).prompts.length,0);
  for (const args of [['navigate',0,false],['navigate',100,true],['back_forward',100,false]]) {
    const page=await simulate(...args,'abc123456789');
    assert.equal(page.prompts.length,1);
    page.events.pageshow({persisted:true});
    assert.equal(page.prompts.length,1);
    page.prompts[0].children[1].onclick();
    assert.equal(page.reloads(),1);
  }
  console.log('Cached navigation, history, unchanged content and explicit refresh passed.');
})().catch(error=>{console.error(error);process.exitCode=1});
