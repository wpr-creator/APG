const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('achievement-events.js','utf8').replace(/^import .*$/gm,'').replace(/^export /gm,'');
const storage=Object.create({getItem(k){return this[k]},setItem(k,v){this[k]=v},removeItem(k){delete this[k]}});
const calls=[],listeners={},delays=[];
let user,online=false;
const ctx={
 window:{addEventListener:(event,fn)=>listeners[event]=fn},document:{addEventListener(){}},
 localStorage:storage,getStudentSession:()=>user&&{token:user+'.stub'},scoreEndpoint:'mock',
 Intl,AbortSignal,setTimeout:(_,ms)=>delays.push(ms),clearTimeout(){},
 fetch:async (_,req)=>{
   const body=JSON.parse(req.body);
   calls.push(body);
   if(!online)throw Error('offline');
   return {ok:true,json:async()=>({result:'success',accepted:body.events,settled:true})};
 }
};
vm.runInNewContext(src,ctx);
(async()=>{
 const guest=ctx.bindMilestone();
 user='one';
 guest('check:veto');
 const send=ctx.bindMilestone();
 send('proposal:states');send('proposal:states');
 await ctx.flush();
 assert.equal(delays.at(-1),5000);
 assert.deepEqual(calls[0].events,['proposal:states']);
 user='two';online=true;
 send('check:funding');
 await ctx.flush();
 assert.equal(calls.length,1);
 user='one';listeners.online();
 await ctx.flush();
 send('proposal:states');
 await ctx.flush();
 assert.equal(calls.length,2);
 ctx.verifiedClimb('one','2020-01-02','mock-client');
 ctx.verifiedClimb('one','2999-01-02','future');
 user='two';await ctx.settle();
 assert.equal(calls.length,2);
 user='one';await ctx.settle();await ctx.settle();
 assert.equal(calls.length,3);
 assert.equal(calls[2].clientId,'mock-client');
 assert(!JSON.stringify(storage).includes('.stub'));
 console.log('Milestone queue passed guest isolation, retries, deduplication and closed dates.');
})().catch(err=>{console.error(err);process.exitCode=1});
