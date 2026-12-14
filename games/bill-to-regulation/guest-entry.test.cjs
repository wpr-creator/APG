const{test}=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),html=fs.readFileSync(path.join(root,'bill-to-regulation.html'),'utf8');
function redirect(embedded){let destination;const window={};window.parent=embedded?{}:window;const location={search:'?v=release',hash:'#saved',replace:x=>destination=x};vm.runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{window,location,URLSearchParams});return destination;}
test('the review adventure starts directly without a school login screen',()=>{const main=fs.readFileSync(path.join(root,'room-for-discretion.html'),'utf8');A.match(main,/<div id="playChoices">/);A.match(main,/THE BASICS/);A.match(main,/FROM BILL TO RULE/);A.doesNotMatch(main,/journeyKnob/);A.ok(!main.includes('classLink'));A.ok(!main.includes('guestBegin'));A.ok(!main.includes('game-completion.js'));});
test('legacy school URL preserves query and hash while opening the new adventure',()=>{A.equal(redirect(true),'./room-for-discretion.html?v=release#saved');A.equal(redirect(false),'./room-for-discretion.html?v=release#saved');});
test('guest, class wrapper, and signed-in saves use separate keys',()=>{
 const source=fs.readFileSync(path.join(__dirname,'board-game.js'),'utf8');
 const selection=source.match(/const KEY=[^;]+;/)[0];
 for(const [GUEST,account,key] of [
  [true,null,'fourth-branch-vape-board-guest-v1'],
  [false,null,'fourth-branch-vape-board-v1'],
  [false,'student-session','red-tape-account-v1:student-session']
 ]){
  A.equal(vm.runInNewContext(selection+'KEY',{GUEST,progress:{account}}),key);
 }
 A.match(source,/gameProgress\('red-tape',\{guest:!APG\|\|GUEST\|\|BONUS/);
 A.match(source,/if\(!GUEST&&!BONUS&&s\.story\.node==='end'&&!FinalOrder\.pending\(s\)&&B\.earned\(s\)\.length===10&&!completionReported\)/);
});
