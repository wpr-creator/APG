const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const src=fs.readFileSync('exit-ticket-script.gs','utf8')
let state={earned:['hamilton-historical'],unit2Final:{mcq:1}},serial=0
const sheet={getLastRow:()=>2,getRange:()=>({getValues:()=>[['a']],getValue:()=>JSON.stringify(state),setValue:s=>state=JSON.parse(s)})}
const ctx={LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},verifyStudentSession_:t=>{if(!t)throw Error('expired');return {property:t}},studentJson_:x=>x,PropertiesService:{getScriptProperties:()=>({getProperty(){}})},SpreadsheetApp:{flush(){},openById:()=>({getSheetByName:()=>sheet})},Utilities:{getUuid:()=>String(++serial)}}
vm.runInNewContext(src.slice(src.indexOf('function madisonReveal_(')),ctx)
const fetchAward=(sessionToken='a')=>ctx.hamiltonReveal_({type:'hamilton-new',sessionToken})
const seen=key=>ctx.hamiltonReveal_({type:'hamilton-seen',key,sessionToken:'a'})
assert.throws(()=>fetchAward(null))
assert.equal(fetchAward('b').editions.length,0)
let a=fetchAward()
assert.equal(a.editions.join(),'0')
assert.equal(fetchAward().editions.length,0)
seen('wrong')
assert(!state.hamiltonShown)
state.earned.push('hamilton-lmm','hamilton-treasury-green')
seen(a.key)
a=fetchAward()
assert.equal(a.editions.join(),'1,2')
assert(!JSON.stringify(a).includes('mcq'))
state.hamiltonOffer.until=0
let b=fetchAward()
seen(a.key)
assert.equal(state.hamiltonShown.length,1)
seen(b.key)
assert.equal(state.hamiltonShown.length,3)
assert.equal(fetchAward().editions.length,0)
assert.equal(state.unit2Final.mcq,1)
console.log('Hamilton identity, offers, upgrades, retries and once-only receipt passed')

ctx.verifyStudentSession_=()=>({property:'a',period:'2B'})
const release=Date.parse('2026-12-17T20:45:00Z')
ctx.Date={parse:Date.parse,now:()=>release-1}
state={earned:['hamilton-historical'],unit2Final:{mcq:12}}
assert.equal(fetchAward().editions.length,0)
ctx.Date.now=()=>release
assert.equal(fetchAward().editions.join(),'0')
delete state.hamiltonOffer
state.unit2Final.mcq=0
assert.equal(fetchAward().editions.length,0)
for(const [score,want] of [[0,''],[null,''],[1,'0'],[16,'0'],[17,'2,0'],[18,'2,0'],[19,'1,2,0'],[21,'1,2,0']]){
 state={earned:['mcq-u1-base','mcq-u1-85','mcq-u1-95'],mcqBest:{u1:[score,21]}}
 const offer=ctx.madisonReveal_({type:'madison-new'})
 assert.equal(offer.editions.join(),want)
 if(want)ctx.madisonReveal_({type:'madison-seen',key:offer.key})
 assert.equal(ctx.madisonReveal_({type:'madison-new'}).editions.length,0)
}
console.log('Madison thresholds, zero exclusion, receipts and 2B release boundary passed')
