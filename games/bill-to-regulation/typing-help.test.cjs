const {test}=require('node:test'),assert=require('node:assert/strict');
const Copy=require('./copy-check.js'),P=require('./office-puzzles.js');
test('copying accepts trailing spaces, line breaks and extra spaces after a period',()=>{
 const target='Congress funds FDA. FDA writes the rule.';
 for(const actual of [target+' ', '  '+target+'\n', 'Congress  funds FDA.  FDA writes the rule.', 'Congress funds FDA .\nFDA writes the rule.']) assert.equal(Copy.check(target,actual).ok,true);
 for(const actual of ['Congress funds FDA FDA writes the rule.','congress funds FDA. FDA writes the rule.','Congressfunds FDA. FDA writes the rule.']) assert.equal(Copy.check(target,actual).ok,false);
});
test('password rules count digits as characters and include FY26 in the digit sum',()=>{
 const rules=P.passwordRules({digitSum:12});
 assert.equal(rules[0].check('1234567890'),true);
 assert.equal(rules[0].check('123456789'),false);
 assert.equal(rules[3].check('FDA-FY26-docket4!'),true);
 assert.equal(rules[3].check('FDA-FY26-docket12!'),false);
 assert.match(rules[0].text,/digit/);assert.match(rules[3].text,/FY26 count too/);
});

test('the live board model accepts a correct copy followed by a space',()=>{
 const B=require('./process-board.js');let s;
 for(let seed=1;seed<100;seed++){s=B.initial(seed);s.story.node='agency';if(B.activity(s).kind==='type')break;}
 const a=B.progress(s),r=B.apply(s,'type',{text:a.lines[0]+'  '});assert.equal(r.ok,true);assert.equal(B.progress(r.s).count,a.count+1);
});
test('copy checks accept keyboard quote styles and spacing around periods while pointing at the real typed error',()=>{
 assert.equal(Copy.check('FDA’s “final rule.” Next step.','FDA\'s "final rule."Next step.  ').ok,true);
 const result=Copy.check('FDA writes the rule.','  FDA  writes the rXle.');
 assert.equal(result.ok,false);assert.equal('  FDA  writes the rXle.'[result.actualIndex],'X');
 assert.equal(Copy.check('FDA writes the rule.','FDA writes the rule').ok,false);
});
