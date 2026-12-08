const {test}=require('node:test'),assert=require('node:assert/strict'),B=require('./process-board.js'),Flow=require('./task-flow.js');
test('setbacks preserve their reason and allow an immediate click back without repeated work',()=>{
 let s=B.initial(4,2);s.mode='gate';s.story.node='scope';s.redTapeEvent={id:'scope',resume:11,title:'Staff plan returned',why:'Explain the staff schedule.',changed:'The law stays the same.',task:{kind:'type',key:'return-test',total:1,lines:['The law stays the same.']}};
 s.work['return-test']={count:0};assert.equal(B.workReady(s),true);
 assert.equal(Flow.automatic(s,B),false);
 const result=B.apply(s,'resolve',{action:'continue'});assert.equal(result.ok,true);assert.equal(result.s.redTapeEvent,undefined);assert.equal(result.s.pos,11);assert.equal(result.s.work['return-test'].count,0);assert.equal(result.s.redTapeHistory.at(-1).why,'Explain the staff schedule.');
});
