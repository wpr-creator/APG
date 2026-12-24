const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('activity-finishes.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
const timers = [];
const callbacks = {}, calls = [], localStorage = Object.create({
  setItem(k,v){this[k]=v}, getItem(k){return this[k]}
});
let account, online = false;
const context = {
  setTimeout(fn,delay){timers.push({fn,delay})}, localStorage, AbortSignal, scoreEndpoint:'mock',
  window:{addEventListener:(event,fn)=>{callbacks[event]=fn}},
  getStudentSession:()=> account && {token:account+'.mock'},
  fetch:async (_,options)=>{
    calls.push(JSON.parse(options.body));
    if (!online) throw Error('offline');
    return {ok:true,json:async()=>({result:'success',recorded:true})};
  }
};
vm.runInNewContext(source,context);
const tick=()=>new Promise(resolve=>setImmediate(resolve));
(async()=>{
  const guest=context.bindFinish();
  account='one';
  guest('red-tape');
  context.firstFinish(account,'recall:2',2,3);
  assert.equal(calls.length,0);
  const finish=context.bindFinish();
  finish('red-tape');
  await tick();
  assert.equal(calls.length,1);
  assert(!JSON.stringify(localStorage).includes('.mock'));
  account='two';
  assert.equal(timers[0].delay,5000);
  timers.shift().fn();
  finish('beat-the-bench');
  online=true;
  callbacks.online();
  await tick();
  assert.equal(calls.length,1);
  account='one';
  callbacks['apg-student-session']();
  callbacks.online();
  await tick();
  finish('red-tape');
  assert.equal(calls.length,2);
  assert.equal(calls[1].activityId,'red-tape');
  assert.equal(Object.keys(localStorage).length,1);
  console.log('Guest, incomplete, switched account, offline retry and repeat checks passed.');
})().catch(error=>{console.error(error);process.exitCode=1});
