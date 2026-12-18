const assert=require('node:assert/strict'),E=require('../rotunda-engine'),bank=require('../rotunda-data.json');
for(const [id,{aliases}] of Object.entries(require('../rotunda-reviewed.json'))){
 const q=bank.find(q=>q.id===id);
 for(const [key,forms] of Object.entries(aliases))for(const text of forms)assert.equal(E.match(q,text).answer?.id,key,text);
}
const proposal=bank.find(q=>q.id==='trivia-notes-amendment-proposals');
for(const text of ['2/3 of both chambers','two thirds of the House and two thirds of the Senate','a two thirds vote in each chamber of Congress'])assert.equal(E.match(proposal,text).answer.id,'0');
for(const text of ['3/4 of both chambers','two thirds of the Senate','two thirds of only the House','not two thirds of both chambers','Congress'])assert.notEqual(E.match(proposal,text).type,'correct',text);
assert.equal(E.match(bank.find(q=>q.id==='trivia-numbered-congress-control-executive'),'impeach the president').answer.id,'5');
