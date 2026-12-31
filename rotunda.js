import {verifiedClimb} from './achievement-events.js?v=rae25800325e3';
import {drawRankEmblem} from './rotunda-rank-art.js?v=20261120-sound-r0da39bfa0cf4';
import {createRotundaAudio} from './rotunda-audio.js?v=20261120-sound-rc2295ead7060';
import {online,recordCompletion} from './rotunda-online.js?v=shared-1218-r319a6046a832';
import {getStudentSession, openStudentCheckIn} from './student-check-in.js?v=activity-rc5bd3b7dec85';
const $=s=>document.querySelector(s),E=window.RotundaEngine,key='apg-rotunda-v1',settingsKey='apg-rotunda-settings-v1';
const audio=createRotundaAudio();let ascending=false;
let activeBank=[],previousBank=[],bank=[],curriculum=null,state=null,save=null,scene=null,suggestion=null,busy=false,timer=null,boardTimer=null,retry=null,storageOK=true,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function readStorage(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{storageOK=false;return null;}}
function writeStorage(k,value){try{localStorage.setItem(k,JSON.stringify(value));}catch{storageOK=false;}}
let climbStudent = null;
const signedIn = getStudentSession();
// Load the shared progress module, which includes the activity picker,
// only for a student whose existing AP Gov session has already been checked.
const progress = signedIn
 ? (await import('./game-progress.js?v=shared-progress-rdf0af160be8e')).gameProgress('rotunda', {label: $('#rotunda-identity')})
 : null;
const userKey = progress ? key + ':' + progress.account : null;
function refreshIdentity() {
 if (getStudentSession()?.token !== signedIn?.token) location.reload();
}
window.addEventListener('apg-student-session', refreshIdentity);
window.addEventListener('storage', e => { if (!e.key || e.key === 'apg-student-session-v1') refreshIdentity(); });
window.addEventListener('pageshow', refreshIdentity);
window.addEventListener('focus', refreshIdentity);
async function accountClientId(account) {
 const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('rotunda:' + account));
 const bytes = new Uint8Array(digest).slice(0, 16);
 bytes[6] = (bytes[6] & 15) | 64;
 bytes[8] = (bytes[8] & 63) | 128;
 const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
 return [hex.slice(0,8),hex.slice(8,12),hex.slice(12,16),hex.slice(16,20),hex.slice(20)].join('-');
}
function currentClimbStudent() {
 const session = getStudentSession();
 return session && session.token.split('.')[0] === progress?.account
   ? {period: session.period, name: session.display, account: progress.account} : null;
}
function enteredName() {
 return currentClimbStudent()?.name.replace(/ [\p{L}]\.$/u, '') ?? null;
}
function updateStartAvailability() {
 if (!signedIn) {
  $('#start').disabled = false;
  return;
 }
 const day = schedule();
 $('#start').disabled = busy || !bank.length || !curriculum ||
  (!day.open && !(canResume() && save.done)) || !enteredName();
}
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function applyMotion() {
  reduced = motionPreference.matches;
  document.body.dataset.motion = reduced ? 'reduce' : 'full';
  scene?.setReduced(reduced);
}
applyMotion();
motionPreference.addEventListener('change', applyMotion);

// Start on ordinary play. Honor existing browser preferences.
let soundReady=false;
document.addEventListener('click',event=>{
 const button=event.target.closest?.('button');
 if(!button)return;
 if(!soundReady&&readStorage(settingsKey)?.sound!==false)soundReady=audio.setEnabled(true);
 if(button.matches('#start,#flight-toggle,.flight-links button,.dialog-close,#menu-return,#again,#next,#copy-result,#finish-board,#see-dome,#back-results,#explore,#skip-ascent,#quick-rules,#quick-board,#finish-rounds button,#review-nav button'))audio.play('click');
},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.silence();});
window.addEventListener('pagehide',()=>audio.silence());

function schedule(){return curriculum?.schedule||E.schoolSchedule();}
function displayDate(date) {
 return new Intl.DateTimeFormat('en-US',{weekday:'long',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
}
function gameTitle(day, number) {return E.editionTitle(day, curriculum?.schoolCalendar, number);}

function canResume(){return !!save&&save.mode==='daily'&&save.curriculumId===curriculum?.id&&save.date===schedule().activeDate;}
const current=()=>bank.find(p=>p.id===state.ids[state.index]);const record=()=>state.responses[state.index];const correctCount=()=>state.responses.filter(r=>r?.correct).length;
function persist(){if(state.mode!=='daily')return;state.updated=Date.now();save=state;writeStorage(userKey,state);progress.save({state, clientId:online.client()},state.done);}
function stopTimer(){clearInterval(timer);timer=null;}
// Keep the input inside the visible area when the keyboard overlays the page.
function fitRound(){
 const viewport=window.visualViewport, game=$('#game');
 if(viewport&&viewport.scale===1&&document.body.dataset.stage==='round'&&viewport.height+80<innerHeight){
  game.style.setProperty('--visible-height',Math.round(viewport.height)+'px');
  game.style.setProperty('--visible-top',Math.round(viewport.offsetTop)+'px');
  game.classList.add('typing');
 }else{
  game.classList.remove('typing');
  game.style.removeProperty('--visible-height');game.style.removeProperty('--visible-top');
 }
}
window.visualViewport?.addEventListener('resize',fitRound);
window.visualViewport?.addEventListener('scroll',fitRound);
function view(which){

 stopTimer();document.body.dataset.stage=which;fitRound();scene?.setStage(which);for(const name of ['welcome','round','finish'])$('#'+name).hidden=name!==which;}
function welcome(){view('welcome');scene?.setProgress(0);$('#level-name').textContent='Intern';$('#climb-label').textContent='0 points';const resume=canResume(),done=resume&&save.done,day=schedule();updateStartAvailability();$('#unit-status').textContent=day.open?gameTitle(day.activeDate, day.number):day.nextDate
 ? 'Next: '+gameTitle(day.nextDate, day.nextNumber)+' · '+displayDate(day.nextDate)
 : 'The numbered season is complete.';$('#welcome-note').textContent=!storageOK?'Progress cannot save in this browser.':'';$('#welcome-note').hidden=storageOK;$('#start').textContent=!signedIn?'Sign In':done?'View Results':!day.open?'Climb Closed':resume?'Continue':'Start Climb';$('#connection-retry').hidden=true;}
const tiers={0:['No points','miss'],20:['Familiar','bronze'],40:['Less common','teal'],60:['Uncommon','blue'],80:['Rare','gold'],100:['Exceptional','star']};
function totalPoints(){return state.responses.reduce((n,r)=>n+(r?.points||0),0);}
function levelFor(points){return E.rankFor(points).title;}
function updateClimb(moveScene=true){const points=totalPoints(),total=state.ids.length,level=levelFor(points);if(moveScene)scene?.setProgress(Math.min(1,points/(total*100)));$('#climb-track').setAttribute('aria-valuemax',String(total*100));$('#climb-track').setAttribute('aria-valuenow',String(points));$('#climb-track').setAttribute('aria-label','Points in this climb');$('#level-name').textContent=level;$('#climb-label').textContent=points+' points · '+correctCount()+' correct answers';$('#hud-level').textContent=E.rankFor(points).short;if(moveScene)showLanding(points);$('#hud-score').textContent=points;updateMeter(points);$('#hud-prompt').textContent='PROMPT '+(state.index+1)+' / '+total;document.body.dataset.climbStep=state.index;const markers=$('#prompt-markers');markers.replaceChildren();for(let i=0;i<total;i++){const r=state.responses[i],chip=document.createElement('span');chip.className=r?(tiers[r.points||0]||tiers[0])[1]:i===state.index?'current':'';chip.setAttribute('aria-label','Prompt '+(i+1)+(r?': '+(r.points||0)+' points':i===state.index?': current':': upcoming'));markers.append(chip);}}
// Small illuminated emblems from the desks and galleries of the Capitol.
const flights={
 0:['Grounded',['......w......','.....wcw.....','....wcccw....','...wcccccw...','..wcccccccw..','.....wcw.....','.....wcw.....','.............','..ccccccccc..']],
 20:['Quill',['..........wwww','........wwccw.','.......wcccw..','......wcwccw..','.....wcwccw...','....wccwww....','....wcwccw....','...wcwwww.....','...wwccw......','..gwwww.......','..g...........','.g............','g.............']],
 40:['Scroll',['..wwwwwwwwww..','.wcccccccccww.','.wgggggggggwg.','..wcccccccw...','..wcgggggcw...','..wcccccccw...','..wcgggcccw...','..wcccccccw...','..wcccwrrrw...','.wwcccwryrw...','wccwwwgrrrgg..','wwwwwwgr.rgg..','.......r.r....']],
 60:['Gavel',['.....ww......','....wygg.....','...ggyygg....','..ggggyygg...','.wgggggyyg...','wywggggwg....','.wywggg......','..gyggyg.....','...gg.gyg....','.......gyg...','........gyg..','.wwwwwww.gyg.','ggggggggg.gg.']],
 80:['Torch',['......w......','.....wr...r..','....wry..rr..','..r.wryrrwr..','..rrrywrywr..','..wrywwwywr..','...wyyyyyw...','....wwwww....','..ccccccccc..','...wwwwwww...','....gcccg....','.....wcg.....','.....wcg.....','.....gcg.....','.....ggg.....']],
 100:['Golden eagle',['..........y..........','...y.....yyy.....y...','..yyy.....y.....yyy..','...y.............y...','ww.......www.......ww','wyww....wwwgy....wwyw','.gyyww..wwwy...wwyyg.','.wgyyywwwww..wwyyygw.','..wggyyrwwwrryygggw..','...wwgycccccccygww...','.....ggwrrrrrwgg.....','.......wryryw........','........wrrw.........','.......yywwyy........','.......g.ww.g........','........wwww.........']]
};
function drawEmblem(points){
 const canvas=$('#answer-emblem'),ctx=canvas.getContext('2d'),rows=flights[points][1];
 ctx.clearRect(0,0,64,48);
 const ink={w:'#fff4d6',c:({0:'#a6b5cb',20:'#f0b486',40:'#69decf',60:'#93d3ff',80:'#ff91c6',100:'#528acb'})[points],r:'#ff675c',y:'#ffdc69',g:'#ad7033'};
 const px=Math.min(3,Math.floor(48/rows.length)),left=Math.floor(32-rows[0].length*px/2),top=Math.floor(24-rows.length*px/2);
 rows.forEach((row,y)=>[...row].forEach((key,x)=>{if(ink[key]){ctx.fillStyle=ink[key];ctx.fillRect(left+x*px,top+y*px,px,px);}}));
}
function revealResult(r){
 const points=r.points||0,[name,tier]=tiers[points]||tiers[0],total=totalPoints();
 const prior=levelFor(total-points),rank=levelFor(total);
 $('#answer-result').hidden=false;
 $('#answer-result').dataset.tier=tier;
 $('#answer-tier').textContent=points?flights[points][0]:r.timeout?'Time’s up':'Unanswered';
 $('#earned-points').textContent=points?name+'  ·  +'+points+' pts':'No points this round';
 $('#level-advance').textContent=points?(prior!==rank?'Promoted to '+rank:rank):'';
 drawEmblem(points);
 document.body.dataset.stage='reveal';fitRound();scene?.setStage('reveal');
}

function feedback(title,message,kind=''){const box=$('#feedback');box.replaceChildren();const strong=document.createElement('strong');strong.textContent=title;box.append(strong,document.createTextNode(message));box.className='feedback '+kind;}
function clearFeedback(){$('#feedback').replaceChildren();$('#feedback').className='feedback';$('#suggestion').hidden=true;$('#connection-retry').hidden=true;suggestion=null;retry=null;}
// Review only rounds this player has already completed.
const review=$('#other-answers');
let reviewIndex=0;
function showAnswers(i=state.index){
 const result=state?.responses[i],prompt=bank.find(p=>p.id===state?.ids[i]);
 if(!result||!prompt||(!state.done&&i!==state.index))return;
 reviewIndex=i;
 const value=result.points||0;
 $('#review-index').textContent='Round '+(i+1)+' of '+state.ids.length+' · '+value+' pts';
 $('#other-title').textContent=value?flights[value][0]:result.timeout?'Time’s up':'Unanswered';
 $('#review-prompt').textContent=prompt.prompt;
 const list=$('#answer-list');list.replaceChildren();
 for(const a of prompt.answers){
  const li=document.createElement('li'),strong=document.createElement('strong');
  strong.textContent=a.label;
  if(a.id===result.answer&&result.correct){
   const flag=document.createElement('small');flag.textContent='Your answer';strong.append(flag);li.className='chosen';
  }
  li.append(strong,document.createTextNode(a.explanation||''));list.append(li);
 }
 $('#review-nav').hidden=!state.done;
 if(!review.open)review.showModal();
 $('#review-live').textContent=$('#review-index').textContent+'. '+prompt.prompt;
 review.scrollTop=0;
}
function stepReview(step){showAnswers((reviewIndex+step+state.ids.length)%state.ids.length)}
$('#review-prev').onclick=()=>stepReview(-1);
$('#review-next').onclick=()=>stepReview(1);
review.addEventListener('keydown',e=>{
 if(!state.done||e.altKey||e.metaKey||e.ctrlKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();stepReview(e.key==='ArrowRight'?1:-1);}
});
async function completed(animate=false){
 stopTimer();const result=record();
 if(animate&&result.points>0){if(!reduced)await climbAnimation(result.points);else audio.play('rise',result.points);}
 else if(animate)audio.play('miss');
 clearFeedback();revealResult(result);
 const p=current(),choice=p.answers.find(a=>a.id===result.answer);
 $('#answer-form').hidden=true;$('#help-actions').hidden=true;$('#round-complete').hidden=false;
 $('#next').textContent=state.index===state.ids.length-1?'See Results ↑':'Next Prompt ↑';
 $('#reading-link').hidden=!p.href;
 if(p.href)$('#reading-link').href=p.href==='course-tools.html#glossary'?'course-tools.html#words':p.href;
 $('#round-timer').hidden=true;
 $('#what-flew').textContent=result.correct?choice?.label||'Correct':'One answer: '+p.answers[0].label;
 $('#explore').textContent=result.correct?'Other Answers':'Review Answers';
 $('#explore').hidden=p.answers.length===1&&!p.answers[0].explanation;
 $('.scene-center').scrollTop=0;
}

function tick(){if(!state||record()||busy||retry)return;const remaining=Math.max(0,Math.ceil((state.deadline-(Date.now()+(state.serverOffset||0)))/1000));const display=String(remaining);
 if($('#round-timer').textContent===display&&remaining)return;
 if(remaining>0&&remaining<=3)audio.play('tick');
 $('#answer-form').style.setProperty('--time',Math.min(1,remaining/25));$('#round-timer').textContent=display;$('#round-timer').setAttribute('aria-label',remaining+' seconds remaining');$('#round-timer').classList.toggle('low-time',remaining<=5);if(!remaining){stopTimer();submitDaily('',true);}}
function startTimer(){stopTimer();if(record()||retry)return;$('#round-timer').hidden=false;timer=setInterval(tick,200);tick();}
function render(){view('round');$('#hud-score-label').textContent='Climb score';const p=current();const pyramid=state.ids.every((id,i)=>bank.find(q=>q.id===id)?.difficulty===i+1);$('.rule-hint').hidden=state.index!==0;$('#round-meta').textContent=pyramid?curriculum.levelLabels[state.index].toUpperCase():'DAILY CLIMB';$('#prompt-counter').textContent='PROMPT '+(state.index+1)+' / '+state.ids.length;$('#prompt').textContent=p.prompt;$('#answer').value='';$('#answer-form').hidden=false;$('#help-actions').hidden=false;$('#reveal').textContent='Pass';$('#round-complete').hidden=true;$('.scene-center').scrollTop=0;$('#explore').hidden=false;$('#round-timer').hidden=true;$('#answer-result').hidden=true;clearFeedback();updateClimb();if(record())completed();else startTimer();persist();if(!record())$('#answer').focus({preventScroll:true});else nextFocus();}
function sync(server){bank=E.selectBank(activeBank,previousBank,curriculum,server.date);state={leaderboardResetId:server.leaderboardResetId||null,gameNumber:server.gameNumber,version:1,mode:'daily',curriculumId:server.curriculumId,units:server.units,date:server.date,ids:server.ids,index:server.index,deadline:server.deadline,serverOffset:server.serverTime-Date.now(),sessionId:server.sessionId,student:save?.sessionId===server.sessionId ? save.student || climbStudent : climbStudent,completionRecorded:save?.sessionId===server.sessionId && save.completionRecorded,nickname:server.nickname,done:server.done,responses:[]};for(const r of server.responses)state.responses[r.position]={correct:r.correct,answer:r.answer,points:r.points||0};persist();}
function networkError(action,error){const message=error?.message||'';if(/competition has been updated/.test(message)){feedback('The competition has been updated.','Reload Rotunda to get the current course questions.','miss');retry=()=>location.reload();$('#connection-retry').textContent='Reload Rotunda';}else if(/available on school days|Monday–Friday/.test(message)){feedback('The daily competition is closed.',message,'miss');retry=()=>location.reload();$('#connection-retry').textContent='Back to Rotunda';}else{feedback('Connection interrupted.','Your daily climb is saved. Reconnect to continue.','miss');retry=action;$('#connection-retry').textContent='Reconnect';}$('#connection-retry').hidden=false;}
function nextFocus(){$('#next').focus({preventScroll:true});$('#next').scrollIntoView({block:'nearest',behavior:'instant'});}
async function submitDaily(answer,timeout=false){if(busy||record())return;busy=true;stopTimer();$('#submit-answer').disabled=true;$('#reveal').disabled=true;try{const server=await online.submit(state,answer);sync(server);if(timeout&&record())record().timeout=true;clearFeedback();if(server.retry&&!record()){feedback('Try a different answer.','','miss');$('#answer').focus({preventScroll:true});$('#answer').select();return;}await completed(true);updateClimb();persist();nextFocus();}catch(error){networkError(()=>submitDaily(answer,timeout),error);}finally{busy=false;$('#submit-answer').disabled=false;$('#reveal').disabled=false;if(state&&!state.done&&!record())startTimer();}}
const submitAnswer = submitDaily;
function accept(answer){if(record()||busy)return;$('#answer').value=answer.label;clearFeedback();feedback('Did you mean '+answer.label+'?',' Press Fly to confirm.');$('#answer').focus({preventScroll:true});}
const equalClausePrompts = new Set([
 'trivia-baker-concepts', 'trivia-shaw-legal-concepts',
 'trivia-summit-baker-logic', 'trivia-notes-fourteenth-protections'
]);
function matchTypedAnswer(prompt,text){
 const result=E.match(prompt,text);
 if(result.type!=='miss'||!equalClausePrompts.has(prompt.id)||E.normalize(text)!=='equal clause')return result;
 const label='Equal Protection Clause',correction=E.match(prompt,label);
 return correction.type==='correct'
  ? {...correction,answer:{...correction.answer,label},spellingAdjusted:true}
  : result;
}
function previewAnswer(){if(record()||busy)return;const text=$('#answer').value,result=matchTypedAnswer(current(),text);suggestion=null;$('#suggestion').hidden=true;if(result.type==='correct'&&E.normalize(text)!==E.normalize(result.answer.label)){suggestion=result.answer;$('#suggestion').textContent='Did you mean '+result.answer.label+'?';$('#suggestion').hidden=false;}}
$('#answer').addEventListener('input',()=>{if(!retry&&$('#feedback').classList.contains('miss'))clearFeedback();previewAnswer();});
$('#answer-form').addEventListener('submit',event=>{event.preventDefault();if(record()||busy)return;const input=$('#answer'),result=matchTypedAnswer(current(),input.value);$('#suggestion').hidden=true;suggestion=null;if(result.type==='choice'){feedback('Be more specific.',' Enter one complete answer.','miss');return;}if(result.type==='correct'){if(result.spellingAdjusted){accept(result.answer);return;}submitAnswer(input.value);return;}if(result.type==='empty'){feedback('Enter an answer.','','miss');return;}submitAnswer(input.value);});
$('#suggestion').addEventListener('click',()=>{if(suggestion)accept(suggestion);});$('#connection-retry').addEventListener('click',()=>{if(retry){const action=retry;clearFeedback();action();}});
$('#reveal').addEventListener('click',()=>{if(!record()&&!busy)submitAnswer('');});$('#explore').addEventListener('click',()=>showAnswers());

async function climbAnimation(points){
 $('#round-timer').hidden=true;ascending=true;const to=totalPoints(),from=Math.max(0,to-points);document.body.dataset.stage='ascent';$('#game').setAttribute('aria-busy','true');$('#game').inert=true;$('#ascent-overlay').hidden=false;$('#skip-ascent').focus({preventScroll:true});document.body.dataset.ascentTier=tiers[points][1];$('#ascent-gain').textContent='+'+points+' pts';$('#ascent-rank').textContent=levelFor(from);$('#ascent-crossing').textContent='';$('#ascent-status').textContent='Ascending the Rotunda.';updateClimb(false);audio.play('rise',points);
 try{if(scene?.ascend)await scene.ascend(from,to,points);}finally{ascending=false;$('#ascent-overlay').hidden=true;$('#game').removeAttribute('aria-busy');$('#game').inert=false;$('#ascent-status').textContent=levelFor(to)+' · '+to+' points.';}
}
$('#skip-ascent').addEventListener('click',()=>scene?.skipAscent());
document.addEventListener('keydown',e=>{if(ascending&&e.key==='Escape'){e.preventDefault();scene?.skipAscent();}});

function viewDome(show) {
 const panel=$('#game');
 const back=$('#back-results');
 panel.inert=show;
 back.hidden=!show;
 document.body.toggleAttribute('data-view-dome',show);
 (show?back:$('#see-dome')).focus({preventScroll:true});
}
$('#see-dome').addEventListener('click',()=>viewDome(true));
$('#back-results').addEventListener('click',()=>viewDome(false));
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&!$('#back-results').hidden)viewDome(false);
});
function finishSummary(){
 $('#see-dome').hidden=totalPoints()!==700;
const points=totalPoints(),best=Math.max(0,...state.responses.map(r=>r?.points||0));$('#finish-correct').textContent=correctCount()+'/'+state.ids.length;$('#finish-best').textContent=best+' pts';$('#finish-ranks').textContent=(E.ranks.indexOf(E.rankFor(points))+1)+'/'+E.ranks.length;$('#finish-player').textContent=state.nickname+gameTitle(state.date, state.gameNumber).replace(/^Rotunda( #.*)?$/,(_,day)=>day?' · Climb'+day:'');drawRankEmblem($('#finish-emblem'),points,{leader:document.body.dataset.dailyLeader==='true'});const honor=$('#finish-honor');honor.hidden=points<700&&document.body.dataset.dailyLeader!=='true';honor.textContent=points>=700?'SUMMIT REACHED':'DAILY LEADER';document.body.dataset.finishTier=points>=700?'summit':points>=580?'gold':points>=400?'silver':'bronze';scene?.setFinish?.(points);$('#finish-landing').textContent=scene?scene.locationFor(points).name:'';}

function renderScoreComparison(board) {
 const svg = $('#finish-chart');
 const status = $('#finish-chart-status');
 svg.replaceChildren();
 svg.setAttribute('hidden','');
 if (!board) {
  status.textContent = 'Loading today’s scores…';
  return;
 }

 const maximum = state.ids.length * 100;
 const scores = board.rows?.map(row => row.score);
 const own = board.own?.score;
 if (!Array.isArray(scores) || scores.length !== board.players || !scores.includes(own)
     || scores.some(score => !Number.isInteger(score) || score < 0 || score > maximum)) {
  status.textContent = 'The full daily score comparison is unavailable.';
  return;
 }

 const below = scores.filter(score => score < own).length;
 const others = scores.length - 1;
 const comparison = others
  ? 'Higher than ' + Math.floor(100 * below / others) + '% of other players.'
  : 'You’re the first player to finish.';
 status.textContent = comparison;
 svg.setAttribute('aria-label', 'Smoothed distribution of ' + scores.length + ' completed climbs. Your score: ' + own + ' points. ' + comparison);
 svg.removeAttribute('hidden');

 // Each completed climb contributes a bump centered on its actual score.
 const density = points => scores.reduce((sum, score) => sum + Math.exp(-0.5 * ((points - score) / 45) ** 2), 0);
 const samples = Array.from({length:maximum / 5 + 1}, (_, i) => density(i * 5));
 const peak = Math.max(...samples);
 const x = points => 18 + points * 324 / maximum;
 const y = value => 78 - value * 55 / peak;
 const draw = (tag, attributes, value = '', parent = svg) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, data] of Object.entries(attributes)) node.setAttribute(key, data);
  node.textContent = value;
  parent.append(node);
  return node;
 };

 draw('line', {x1:x(0), x2:x(maximum), y1:78, y2:78, class:'climb-grid'});
 const curve = samples.map((value, i) => x(i * 5).toFixed(2) + ',' + y(value).toFixed(2)).join(' ');
 draw('polygon', {points:x(0)+',78 '+curve+' '+x(maximum)+',78', class:'distribution-area'});
 draw('polyline', {points:curve, class:'distribution-curve'});
 for (const points of [0, 200, 400, 600, maximum].filter((points, i, ticks) => points <= maximum && ticks.indexOf(points) === i)) {
  draw('text', {x:x(points), y:95, 'text-anchor':'middle'}, points);
 }
 const marker = x(own);
 const markerY = y(density(own));
 draw('line', {x1:marker, x2:marker, y1:markerY, y2:78, class:'distribution-marker'});
 draw('circle', {cx:marker, cy:markerY, r:4, class:'distribution-dot'});
 draw('text', {x:marker, y:markerY-10, 'text-anchor':'middle', class:'distribution-you'}, 'YOU');
}

function renderFinishScores(){
 finishSummary();$('#finish-title').textContent=levelFor(totalPoints());$('#finish-title').setAttribute('aria-label',levelFor(totalPoints())+', '+totalPoints()+' points');const unit=document.createElement('small');unit.textContent=' pts';$('#finish-score').replaceChildren(String(totalPoints()),unit);$('#finish-possible').textContent=Number.isInteger(state.maximumScore)?'of '+state.maximumScore+' possible':(document.body.dataset.dailyLeader?'':'Checking leaderboard…');
 const awards = Array.from({length:state.ids.length}, (_, i) => state.responses[i]?.points || 0);
 const rounds=$('#finish-rounds');
 const key=awards.join(',');
 if(rounds.dataset.awards===key)return;
 rounds.dataset.awards=key;
 rounds.replaceChildren();
 for(let i=0;i<state.ids.length;i++){
  const points=awards[i];
  const item=document.createElement('li'),value=document.createElement('strong'),label=document.createElement('span');
  item.dataset.tier=tiers[points][1];
  item.style.setProperty('--round-score',points+'%');
  const stem=document.createElement('i');
  stem.setAttribute('aria-hidden','true');
  item.style.setProperty('--step',i);
  value.textContent='+'+points;
  label.textContent=i+1;
  const action=document.createElement('button');
  action.type='button';action.setAttribute('aria-haspopup','dialog');
  action.setAttribute('aria-label','Review round '+(i+1)+', '+points+' points, '+tiers[points][0]);
  action.addEventListener('click',()=>showAnswers(i));
  action.append(stem,value,label);item.append(action);rounds.append(item);
 }
}
function applyOwnScore(own){
 // Total, individual rounds, and answer tiers come from one server snapshot.
 const rows=own.responses;if(!Array.isArray(rows)||rows.length!==state.ids.length)return false;
 const ordered=[...rows].sort((a,b)=>a.position-b.position);if(ordered.some((r,i)=>r.position!==i||r.promptId!==state.ids[i]||typeof r.correct!=='boolean'||!Number.isFinite(r.points)||![0,20,40,60,80,100].includes(r.points)||r.correct&&!bank.find(p=>p.id===state.ids[i]).answers.some(a=>a.id===r.answer)))return false;
 if(ordered.reduce((n,r)=>n+r.points,0)!==own.score)return false;
 if(Number.isInteger(own.maximumScore)&&own.maximumScore>=own.score&&own.maximumScore<=state.ids.length*100)state.maximumScore=own.maximumScore;else delete state.maximumScore;document.body.dataset.dailyLeader=String(own.rank===1);state.responses=ordered.map((r,i)=>({...state.responses[i],correct:r.correct,answer:r.answer,points:r.points}));delete state.liveScore;updateClimb();renderFinishScores();$('#finish-placement').textContent='Daily #'+own.rank;
 const change=Number.isInteger(state.climbScore)?own.score-state.climbScore:0;
 $('#finish-score-note').textContent=change
  ? 'Leaderboard score adjusted '+(change>0?'+':'')+change+' from your climb based on how often classmates picked the same answers.'
  : 'Leaderboard points may change as more classmates finish.';
 persist();return true;
}
// Apps Script verifies the Google account. A signed, tab-bound response reveals the shortcut.
async function enableSchoolSignIn() {
  const signIn = document.getElementById('rotunda-school-sign-in');
  const teacher = document.getElementById('rotunda-teacher-mode');
  const nonceKey = 'rotunda-school-nonce';
  const proofKey = 'rotunda-school-proof';
  const prefix = '#school=';
  const returning = location.hash.startsWith(prefix);
  const proof = returning ? location.hash.slice(prefix.length) : sessionStorage.getItem(proofKey);
  if (returning || location.hash.startsWith('#teacher=')) {
    history.replaceState(history.state, '', location.pathname + location.search);
  }
  sessionStorage.removeItem('rotunda-teacher-entry');

  if (proof && /^[a-f0-9]{32}\.[0-9]{13}\.[A-Za-z0-9_-]{342}$/.test(proof)) {
    const [nonce, expires, signature] = proof.split('.');
    const remaining = Number(expires) - Date.now();
    const decode = value => Uint8Array.from(atob(value.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
    if (nonce === sessionStorage.getItem(nonceKey) && remaining > 0 && remaining <= 4 * 60 * 60 * 1000) {
      const key = await crypto.subtle.importKey('spki', decode('MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAmj0yCAnltCvme3kcr9SfWuUVAMm9bCPnruEwQOSy79kJdhcHFhGjmtPJNsTVFS9/mQFgYtA6VcrhWRQoLeNETgWVf2Hb5ILirwb7F+isO59FzkNDsqbMdczZtqtPRsbMS3JH9SboQ8jRz3QRTJ/kRalU59y/to+eP6mCrzyrTcwu0f+rFFKAWMfUsi4k0uvCAFCbp/AK9L4ogV+qXLz3ZB1DP2xFRidauxaBH/J68uQXlY5b+oAS2LkUUYUR9xxlGSZIC3PMwdoogZ2xFpBRlCSpGPx55dkCFA2QZ2L8Gn4Yl6gxW70H3dYGnpHofq94VPbEqM1fSoKrb/IbY9gbXwIDAQAB'), {name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'}, false, ['verify']);
      if (await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, decode(signature), new TextEncoder().encode(nonce + '.' + expires))) {
        sessionStorage.setItem(proofKey, proof);
        signIn.hidden = true;
        teacher.hidden = false;
        if (returning) $('#flight-toggle').focus();
        setTimeout(() => { teacher.hidden = true; signIn.hidden = false; }, remaining);
      }
    }
  }

  signIn.addEventListener('click', event => {
    event.preventDefault();
    const nonce = crypto.randomUUID().replaceAll('-', '');
    sessionStorage.setItem(nonceKey, nonce);
    sessionStorage.removeItem(proofKey);
    const url = new URL(teacher.href);
    url.searchParams.set('mode', 'rotunda-sign-in');
    url.searchParams.set('nonce', nonce);
    location.assign(url);
  });
}
enableSchoolSignIn().catch(() => { /* Fail closed. */ });

const completionInFlight = new Set();
async function updateSenateFloor(climb) {
 if(!climb?.done||climb.mode!=='daily'||climb.date!==E.dateKey()||!climb.student||
    climb.completionRecorded||completionInFlight.has(climb.sessionId))return;
 completionInFlight.add(climb.sessionId);
 const setStatus=message=>{
  if(state?.sessionId===climb.sessionId)$('#finish-classroom-status').textContent=message;
 };
 try{
  for(const delay of [0,1500,4000]){
   if(delay)await new Promise(resolve=>setTimeout(resolve,delay));
   try{
    await recordCompletion(climb.sessionId,climb.student);
    verifiedClimb(climb.student.account,climb.date,online.client());
    if(save?.sessionId===climb.sessionId){
     save.completionRecorded=true;
     writeStorage(userKey,save);progress.save({state:save,clientId:online.client()},true);
    }
    setStatus('');
    return;
   }catch{/* Retry transient connection failures. */}
  }
  setStatus('Score saved. The classroom board hasn’t updated yet.');
 }finally{
  completionInFlight.delete(climb.sessionId);
 }
}
window.addEventListener('online',()=>updateSenateFloor(save));

async function finish(){
 $('#finish-classroom-status').textContent='';
 audio.play('finish',totalPoints(),state.responses.map(r=>r?.points||0));delete document.body.dataset.dailyLeader;view('finish');delete $('#finish-rounds').dataset.awards;$('#game').scrollTop=0;state.done=true;updateClimb();renderFinishScores();renderScoreComparison();$('#finish-score-note').textContent=state.mode==='daily'?'Climb points are provisional until checked against the leaderboard.':'';$('#copy-result').textContent='Copy Result';persist();$('#finish-placement').textContent='';$('#finish-board').hidden=state.mode!=='daily';$('#finish-title').focus({preventScroll:true});if(innerWidth<=700)$('#game').scrollIntoView({behavior:'instant'});
 void updateSenateFloor(state);
 if(state.mode==='daily'){const id=state.sessionId;try{const board=await online.board(state.date,state.nickname);if(state?.sessionId===id&&document.body.dataset.stage==='finish'){if(board.own&&applyOwnScore(board.own))renderScoreComparison(board);else throw Error();}}catch{if(state?.sessionId===id&&document.body.dataset.stage==='finish'){
  $('#finish-chart-status').textContent='Today’s score comparison is unavailable.';
  $('#finish-possible').textContent='Provisional';
  $('#finish-score-note').textContent='Open the daily leaderboard to try again.';
 }}}
}
async function advance(){if(!record()||busy)return;
 busy=true;$('#next').disabled=true;const climbScore=totalPoints();try{sync(await online.next(state));if(state.done){state.climbScore=climbScore;finish();}else render();}catch(error){networkError(advance,error);}finally{busy=false;$('#next').disabled=false;if(state&&!state.done&&!record())startTimer();}}
$('#next').addEventListener('click',advance);
async function begin(){if(!bank.length||busy||!curriculum)return;const name=enteredName();if(!name)return;climbStudent=currentClimbStudent();const completedSave=canResume()&&save.done;if(!schedule().open&&!completedSave)return;busy=true;$('#start').disabled=true;$('#start').textContent='Loading…';try{if(completedSave){const result=await online.setName(name,save.date);if(result.hasClimb===false){save=null;sync(await online.start(name));render();}else{state={...save,student:save.student||climbStudent,nickname:result.firstName};persist();await finish();}}else{sync(await online.start(name));if(state.done)await finish();else render();}}catch(error){$('#unit-status').textContent=error.message||'The score service is unavailable. Try again.';}finally{busy=false;updateStartAvailability();$('#start').textContent='Start Climb';if(state&&!state.done&&document.body.dataset.stage==='round')startTimer();}}
$('#start').addEventListener('click', () => {
 if (!getStudentSession()) { openStudentCheckIn(); return; }
 if (!currentClimbStudent()) { location.reload(); return; }
 begin();
});
$('#leave').addEventListener('click',()=>{if(busy)return;persist();welcome();$('#start').focus({preventScroll:true});});$('#again').addEventListener('click',()=>{welcome();$('#start').focus({preventScroll:true});});
// Public daily class board; first-name display, device-based score ownership.
function boardScope(){return document.body.dataset.stage==='finish'&&state?.mode==='daily'?{date:state.date,player:state.nickname}:{date:schedule().activeDate||schedule().today,player:state?.nickname||''};}
let boardPeriod='daily',boardRequest=0;
async function loadBoard(){
 const scope=boardScope(),period=boardPeriod,request=++boardRequest,all=period==='alltime';
 $('#board-date').textContent=all?'ROTUNDA':scope.date+' · PACIFIC';$('#board-title').textContent=all?'All-Time Top Three':'Daily Top Three';
 $('#board-scope').textContent=all?'BEST SINGLE CLIMB':'DAILY CLIMB';
 $('#board-status').textContent='Loading scores…';$('#board-table').hidden=true;$('#board-own').textContent='';
 $('.board-note').textContent=all?'Your highest-scoring completed climb counts. Scores stay with this browser.':'Scores use today’s answer frequencies and may change as more climbs finish. Players use first names.';
 try{
  const data=await online.board(scope.date,scope.player,period);if(request!==boardRequest)return;
  if(!all && data.number) $('#board-date').textContent=gameTitle(data.date, data.number)+' · '+displayDate(data.date);
  $('#board-status').textContent=all?(data.players?data.players+' players · '+data.climbs+' completed climbs':'No completed climbs yet.'):(data.players?data.players+' completed '+(data.players===1?'climb':'climbs'):'No completed climbs yet. Finish a daily climb to join.');
  const rows=$('#board-rows');rows.replaceChildren();for(const row of data.rows.slice(0,3)){const tr=document.createElement('tr');if(row.isYou===true)tr.className='your-score';for(const value of [row.rank,row.nickname,row.score]){const td=document.createElement('td');td.textContent=String(value);tr.append(td);}rows.append(tr);}
  $('#board-table').hidden=!data.rows.length;
  if(data.own){$('#board-own').textContent='You: '+data.own.nickname+' · '+data.own.score+' points · rank '+data.own.rank+(all?' · '+data.own.climbs+' climbs':'');if(!all&&state?.done&&state.date===scope.date&&state.nickname===data.own.nickname&&applyOwnScore(data.own))renderScoreComparison(data);}
 }catch{if(request===boardRequest)$('#board-status').textContent='Scores could not load. Try refreshing.';}
}
for(const button of document.querySelectorAll('[data-board-period]'))button.addEventListener('click',()=>{boardPeriod=button.dataset.boardPeriod;for(const b of document.querySelectorAll('[data-board-period]'))b.setAttribute('aria-pressed',String(b===button));loadBoard();});
function openBoard(){$('#board-dialog').showModal();loadBoard();clearInterval(boardTimer);boardTimer=setInterval(()=>{if(!document.hidden)loadBoard();},20000);}
$('#copy-result').addEventListener('click',async()=>{const text=(gameTitle(state.date, state.gameNumber))+' · '+state.date+'\n'+levelFor(totalPoints())+' · '+totalPoints()+' points\n'+state.responses.map(r=>r?.correct?'🟨':'⬛').join('');try{await navigator.clipboard.writeText(text);$('#copy-result').textContent='Copied';}catch{$('#copy-result').textContent='Copy unavailable';}});

// The marks on the right are points, independent of physical building height.
for(let pts=0;pts<=700;pts+=100){
 const tick=document.createElement('span');tick.style.bottom=pts/7+'%';tick.textContent=pts;
 $('#alt-scale').append(tick);
}
function updateMeter(points){$('#alt-eagle').style.bottom=Math.min(100,points/7)+'%';}
function showLanding(points){
 const place=scene?.locationFor(points).name;
 if(place && $('#flight-place').textContent!==place)$('#flight-place').textContent=place;
}
$('#quick-rules').addEventListener('click',()=>$('#rules-dialog').showModal());
$('#quick-board').addEventListener('click',openBoard);
const menu=$('#flight-menu');
$('#flight-toggle').addEventListener('click',()=>menu.showModal());
$('#menu-return').addEventListener('click',()=>menu.close());
function fillSteps(list,items){
 list.replaceChildren(...items.map(item=>{
   const row=document.createElement('li'),value=document.createElement('strong');
   value.textContent=item.points+' pts';
   row.append(item.name||item.title,value);
   return row;
 }));
}
$('#route-toggle').addEventListener('click',()=>{
 fillSteps($('.route-list'),[0,220,460,700].map((points,i)=>scene?.locationFor(points)||{points,name:['Rotunda floor','Upper gallery','Dome windows','Beneath the fresco'][i]}));
 $('#route-dialog').showModal();
});
$('#ranks-toggle').addEventListener('click',()=>{
 fillSteps($('.rank-list'),E.ranks);
 $('#ranks-dialog').showModal();
});
$('#board-toggle').addEventListener('click',openBoard);$('#finish-board').addEventListener('click',openBoard);$('#board-refresh').addEventListener('click',loadBoard);$('#board-dialog').addEventListener('close',()=>clearInterval(boardTimer));$('#rules-toggle').addEventListener('click',()=>$('#rules-dialog').showModal());document.querySelectorAll('.dialog-close').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
const canvas=$('#rotunda-world');function fallback(){canvas.hidden=true;$('#scene-status').textContent='The animated view is unavailable. The full game still works.';}canvas.addEventListener('scene-unavailable',fallback);canvas.addEventListener('rotunda-ascent',event=>{const d=event.detail;if(!ascending)return;updateMeter(d.points);const text=(id,value)=>{const node=$(id),next=String(value);if(node.textContent!==next)node.textContent=next;};text('#hud-score',Math.round(d.points));text('#hud-level',d.rank.short);showLanding(d.points);text('#ascent-rank',d.rank.title);if(d.crossed){$('#ascent-crossing').textContent='RANK '+(E.ranks.indexOf(d.rank)+1)+' / '+E.ranks.length;audio.play('rank');}});
(async()=>{try{const {createRotundaScene}=await import('./rotunda-scene.js?v=arcade-2-rd1c7b20bd387');scene=createRotundaScene(canvas,{reduced});if(state)showLanding(totalPoints());scene.setStage(document.body.dataset.stage);if(state&&document.body.dataset.stage!=='welcome'){updateClimb();if(state.done){scene.setFinish?.(totalPoints());$('#finish-landing').textContent=scene.locationFor(totalPoints()).name;}}}catch{fallback();}})();
$('#start').disabled=true;
try{const responses=await Promise.all([fetch('rotunda-data.json?v=r2be25d4a5f90'),fetch('rotunda-archive.json?v=r9f8dbcab199f')]);if(responses.some(r=>!r.ok))throw Error();[activeBank,previousBank]=await Promise.all(responses.map(r=>r.json()));curriculum=await online.curriculum();bank=E.selectBank(activeBank,previousBank,curriculum,schedule().activeDate);const checkpoint=await progress?.ready;if(checkpoint?.clientId)online.restoreClient(checkpoint.clientId);else if(progress?.account){const prior=readStorage(key);if(prior?.student?.period===signedIn.period&&prior.student.name===signedIn.display){writeStorage(userKey,{...prior,student:currentClimbStudent()});}else{online.restoreClient(await accountClientId(progress.account));}}let saved=userKey ? checkpoint?.state??readStorage(userKey) : null;if(saved&&curriculum.leaderboardReset&&saved.leaderboardResetId!==curriculum.leaderboardReset.id&&(curriculum.leaderboardReset.all||(saved.done&&saved.date===curriculum.leaderboardReset.day))){saved=null;try{localStorage.removeItem(userKey);}catch{}}if(saved?.version===1&&Array.isArray(saved.ids)&&saved.ids.length>0&&saved.ids.length<=7&&new Set(saved.ids).size===saved.ids.length&&saved.ids.every(id=>bank.some(p=>p.id===id))&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<saved.ids.length&&Array.isArray(saved.responses)&&saved.responses.every((r,i)=>!r||(typeof r.correct==='boolean'&&(!r.correct||bank.find(p=>p.id===saved.ids[i])?.answers.some(a=>a.id===r.answer))))){save=saved;void updateSenateFloor(save);}$('#load-status').hidden=true;welcome();}catch{$('#load-status').textContent='The competition could not load. Refresh to try again.';}
