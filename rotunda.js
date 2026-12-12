import {fetchCourseRoster} from './course-roster.js?v=roster-initials';
import {drawRankEmblem} from './rotunda-rank-art.js?v=20261120-sound';
import {createRotundaAudio} from './rotunda-audio.js?v=20261120-sound';
import {online,recordCompletion} from './rotunda-online.js?v=shared-progress';
import {getStudentSession} from './student-check-in.js?v=number-only';
import {gameProgress} from './game-progress.js?v=shared-progress';
const $=s=>document.querySelector(s),E=window.RotundaEngine,key='apg-rotunda-v1',settingsKey='apg-rotunda-settings-v1';
const audio=createRotundaAudio();let ascending=false;
let activeBank=[],previousBank=[],bank=[],curriculum=null,state=null,save=null,scene=null,suggestion=null,busy=false,timer=null,boardTimer=null,retry=null,storageOK=true,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function readStorage(k){try{return JSON.parse(localStorage.getItem(k)||'null');}catch{storageOK=false;return null;}}
function writeStorage(k,value){try{localStorage.setItem(k,JSON.stringify(value));}catch{storageOK=false;}}
let roster = [];
let climbStudent = null;
const periodSelect = $('#period'), studentSelect = $('#student');
const signedIn = getStudentSession();
const progress = gameProgress('rotunda', {label: $('#rotunda-identity')});
const userKey = progress.account ? key + ':' + progress.account : key;
if (signedIn) {
 periodSelect.closest('label').hidden = true;
 studentSelect.closest('label').hidden = true;
}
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
 if (signedIn) return session?.token.split('.')[0] === progress.account
   ? {period: session.period, name: session.display, account: progress.account} : null;
 return {period:periodSelect.value,name:studentSelect.value};
}
function enteredName() {
 if (signedIn) return currentClimbStudent()?.name.replace(/ [\p{L}]\.$/u, '') ?? null;
 const period = roster.find(entry => entry.id === periodSelect.value);
 const name = studentSelect.value;
 if (!period?.students.includes(name)) return null;
 return name.replace(/ [\p{L}]\.$/u, '');
}
function updateStartAvailability() {
 const day = schedule();
 $('#start').disabled = busy || !bank.length || !curriculum ||
  (!day.open && !(canResume() && save.done)) || !enteredName();
}
function populateStudents() {
 const period = roster.find(entry => entry.id === periodSelect.value);
 studentSelect.replaceChildren(new Option(period?'Choose your name':'Choose a period first',''));
 const names = [...(period?.students || [])].sort((a, b) =>
  a.localeCompare(b, 'en', {sensitivity: 'base'})
 );
 for (const name of names) studentSelect.add(new Option(name,name));
 studentSelect.disabled = !period;
 updateStartAvailability();
}
periodSelect.addEventListener('change',populateStudents);
studentSelect.addEventListener('change',updateStartAvailability);
fetchCourseRoster().then(periods=>{
 roster = periods;
 periodSelect.replaceChildren(new Option('Choose your period',''),...roster.map(period=>new Option(period.label||period.id,period.id)));
 periodSelect.disabled = false;
 populateStudents();
}).catch(()=>{
 periodSelect.replaceChildren(new Option('Unavailable',''));
 $('#roster-status').textContent = 'The class roster could not load. Refresh to try again or play as a guest.';
 $('#roster-status').hidden = false;
});
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function applyMotion() {
  reduced = motionPreference.matches;
  document.body.dataset.motion = reduced ? 'reduce' : 'full';
  scene?.setReduced(reduced);
}
applyMotion();
motionPreference.addEventListener('change', applyMotion);

// Unlock audio after a user gesture, honoring an existing mute preference.
if (readStorage(settingsKey)?.sound !== false) {
  const unlock = () => {
    audio.setEnabled(true);
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('keydown', unlock);
  };
  document.addEventListener('pointerdown', unlock);
  document.addEventListener('keydown', unlock);
}

function schedule(){return curriculum?.schedule||E.schoolSchedule();}
function displayDate(date) {
 return new Intl.DateTimeFormat('en-US',{weekday:'long',month:'short',day:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
}
function gameTitle(day, number) {return E.editionTitle(day, curriculum?.schoolCalendar, number);}

function canResume(){return !!save&&save.mode==='daily'&&save.curriculumId===curriculum?.id&&save.date===schedule().activeDate;}
const current=()=>bank.find(p=>p.id===state.ids[state.index]);const record=()=>state.responses[state.index];const correctCount=()=>state.responses.filter(r=>r?.correct).length;
function persist(){if(state.mode!=='daily')return;state.updated=Date.now();save=state;writeStorage(userKey,state);progress.save({state, clientId:online.client()},state.done);}
function stopTimer(){clearInterval(timer);timer=null;}
function view(which){stopTimer();document.body.dataset.stage=which;scene?.setStage(which);for(const name of ['welcome','round','finish'])$('#'+name).hidden=name!==which;}
function welcome(){view('welcome');$('#guest-climb').disabled=!bank.length||!curriculum;scene?.setProgress(0);$('#level-name').textContent='Intern';$('#climb-label').textContent='0 points';const resume=canResume(),done=resume&&save.done,day=schedule();updateStartAvailability();$('#unit-status').textContent=day.open?gameTitle(day.activeDate, day.number):day.nextDate
 ? 'Next: '+gameTitle(day.nextDate, day.nextNumber)+' · '+displayDate(day.nextDate)
 : 'The numbered season is complete.';$('#mode-description').textContent='7 levels · 25 seconds each · rarer answers climb higher';$('#welcome-note').textContent=!storageOK?'Progress cannot save in this browser.':'';$('#welcome-note').hidden=storageOK;$('#start').textContent=done?'VIEW RESULTS':!day.open?'CLIMB CLOSED':resume?'CONTINUE':'START';$('#connection-retry').hidden=true;}
const tiers={0:['No points','miss'],20:['Familiar','bronze'],40:['Less common','teal'],60:['Uncommon','blue'],80:['Rare','gold'],100:['Exceptional','star']};
function totalPoints(){return state.responses.reduce((n,r)=>n+(r?.points||0),0);}
function levelFor(points){return E.rankFor(points).title;}
function updateClimb(moveScene=true){const points=totalPoints(),total=state.ids.length,level=levelFor(points);if(moveScene)scene?.setProgress(Math.min(1,points/(total*100)));$('#climb-track').setAttribute('aria-valuemax',String(total*100));$('#climb-track').setAttribute('aria-valuenow',String(points));$('#climb-track').setAttribute('aria-label','Points in this climb');$('#climb-track span').style.width=Math.min(100,points/(total*100)*100)+'%';$('#level-name').textContent=level;$('#climb-label').textContent=points+' points · '+correctCount()+' correct answers';$('#hud-level').textContent=E.rankFor(points).short;$('#hud-score').textContent=points;$('#hud-prompt').textContent='PROMPT '+(state.index+1)+' / '+total;const markers=$('#prompt-markers');markers.replaceChildren();for(let i=0;i<total;i++){const r=state.responses[i],chip=document.createElement('span');chip.className=r?(tiers[r.points||0]||tiers[0])[1]:i===state.index?'current':'';chip.setAttribute('aria-label','Prompt '+(i+1)+(r?': '+(r.points||0)+' points':i===state.index?': current':': upcoming'));markers.append(chip);}}
function drawEmblem(points,selector='#answer-emblem'){const c=$(selector),x=c.getContext('2d');x.clearRect(0,0,64,48);const colors={20:'#e6b36c',40:'#8ccec0',60:'#95cbdc',80:'#f3d89c',100:'#fff0b4',0:'#a7b5b5'},color=colors[points]||colors[0];x.fillStyle=color;const star=(cx,cy,s)=>{x.fillRect(cx-s,cy-s,2*s+1,2*s+1);x.fillRect(cx-1,cy-2*s,3,4*s+1);x.fillRect(cx-2*s,cy-1,4*s+1,3);};star(32,23,points>=80?7:4);if(points>=40){star(12,17,2);star(52,17,2);}if(points>=80){for(let i=0;i<5;i++){x.fillRect(9-i,27-i*3,5,3);x.fillRect(50+i,27-i*3,5,3);}x.fillRect(18,35,28,3);}if(!points){x.clearRect(0,0,64,48);x.strokeStyle=color;x.lineWidth=3;x.strokeRect(21,12,23,23);}}
function revealResult(r){const points=r.points||0,[name,tier]=tiers[points]||tiers[0];$('#answer-result').hidden=false;$('#answer-result').dataset.tier=tier;$('#answer-tier').textContent=name;$('#earned-points').textContent='+'+points+' POINTS';const total=totalPoints(),before=levelFor(Math.max(0,total-points)),rank=levelFor(total);$('#level-advance').textContent=points?(rank!==before?'PROMOTED · ':'')+rank+' · '+total+' total points':'Your position stays the same';$('#answer-result').dataset.promoted=String(points>0&&rank!==before);drawEmblem(points);document.body.dataset.stage='reveal';scene?.reward?.(points,E.rankFor(total).short);}
function feedback(title,message,kind=''){const box=$('#feedback');box.replaceChildren();const strong=document.createElement('strong');strong.textContent=title;box.append(strong,document.createTextNode(message));box.className='feedback '+kind;}
function clearFeedback(){$('#feedback').replaceChildren();$('#feedback').className='feedback';$('#suggestion').hidden=true;$('#connection-retry').hidden=true;suggestion=null;retry=null;}
function showAnswers(){const list=$('#answer-list');list.replaceChildren();for(const a of current().answers){const li=document.createElement('li'),strong=document.createElement('strong');strong.textContent=a.label;li.append(strong,document.createTextNode(a.explanation));list.append(li);}$('#other-answers').hidden=false;$('#explore').hidden=true;}
async function completed(animate=false){stopTimer();const result=record();if(animate&&result.points>0){if(!reduced)await climbAnimation(result.points);else audio.play('rise',result.points);}else if(animate)audio.play('miss');revealResult(record());const p=current(),r=record();$('#answer-form').hidden=true;$('#help-actions').hidden=true;$('#suggestion').hidden=true;$('#round-complete').hidden=false;$('#next').textContent=state.index===state.ids.length-1?'Finish the climb ↑':'Next prompt ↑';$('#reading-link').href=p.href;$('#round-timer').hidden=true;if(r.correct){const a=p.answers.find(a=>a.id===r.answer);feedback(a.label,'','success');}else{feedback(r.timeout?'Time’s up.':'No points.','');showAnswers();}}
function tick(){if(!state||record()||busy||retry)return;const remaining=Math.max(0,Math.ceil((state.deadline-(Date.now()+(state.serverOffset||0)))/1000));$('#round-timer').textContent=remaining+'s';$('#round-timer').setAttribute('aria-label',remaining+' seconds remaining');$('#round-timer').classList.toggle('low-time',remaining<=5);if(!remaining){stopTimer();if(state.mode==='guest')submitAnswer('',true);else submitDaily('',true);}}
function startTimer(){stopTimer();if(record()||retry)return;$('#round-timer').hidden=false;timer=setInterval(tick,200);tick();}
function render(){view('round');$('#hud-score-label').textContent=state.mode==='guest'?'SCORE':'PROVISIONAL';if(state.mode==='guest'&&!record())state.deadline=Date.now()+curriculum.secondsPerPrompt*1000;const p=current();const pyramid=state.ids.every((id,i)=>bank.find(q=>q.id===id)?.difficulty===i+1);$('#round-meta').textContent=pyramid?'LEVEL '+(state.index+1)+' · '+curriculum.levelLabels[state.index].toUpperCase():state.mode==='guest'?'GUEST CLIMB':'DAILY CLIMB';$('#prompt-counter').textContent='PROMPT '+(state.index+1)+' / '+state.ids.length;$('#prompt').textContent=p.prompt;$('#answer').value='';$('#answer-form').hidden=false;$('#help-actions').hidden=false;$('#reveal').textContent='Pass';$('#round-complete').hidden=true;$('#other-answers').hidden=true;$('#explore').hidden=false;$('#round-timer').hidden=true;$('#answer-result').hidden=true;clearFeedback();updateClimb();if(record())completed();else startTimer();persist();requestAnimationFrame(()=>{$('#prompt').focus({preventScroll:true});if(innerWidth<=700)$('#game').scrollIntoView({behavior:'instant',block:'start'});});}
function sync(server){bank=E.selectBank(activeBank,previousBank,curriculum,server.date);state={leaderboardResetId:server.leaderboardResetId||null,gameNumber:server.gameNumber,version:1,mode:'daily',curriculumId:server.curriculumId,units:server.units,date:server.date,ids:server.ids,index:server.index,deadline:server.deadline,serverOffset:server.serverTime-Date.now(),sessionId:server.sessionId,student:save?.sessionId===server.sessionId ? save.student || climbStudent : climbStudent,completionRecorded:save?.sessionId===server.sessionId && save.completionRecorded,nickname:server.nickname,done:server.done,responses:[]};for(const r of server.responses)state.responses[r.position]={correct:r.correct,answer:r.answer,points:r.points||0};persist();}
function networkError(action,error){const message=error?.message||'';if(/competition has been updated/.test(message)){feedback('The competition has been updated.','Reload Rotunda to get the current course questions.','miss');retry=()=>location.reload();$('#connection-retry').textContent='Reload Rotunda';}else if(/available on school days|Monday–Friday/.test(message)){feedback('The daily competition is closed.',message,'miss');retry=()=>location.reload();$('#connection-retry').textContent='Back to Rotunda';}else{feedback('Connection interrupted.','Your daily climb is saved. Reconnect to continue.','miss');retry=action;$('#connection-retry').textContent='Reconnect';}$('#connection-retry').hidden=false;}
function nextFocus(){$('#next').focus({preventScroll:true});$('#next').scrollIntoView({block:'nearest',behavior:'instant'});}
async function submitDaily(answer,timeout=false){if(busy||record())return;busy=true;stopTimer();$('#submit-answer').disabled=true;$('#reveal').disabled=true;try{const server=await online.submit(state,answer);sync(server);if(timeout&&record())record().timeout=true;clearFeedback();if(server.retry&&!record()){feedback('Not recognized.','Try another answer.','miss');$('#answer').select();return;}await completed(true);updateClimb();persist();nextFocus();}catch(error){networkError(()=>submitDaily(answer,timeout),error);}finally{busy=false;$('#submit-answer').disabled=false;$('#reveal').disabled=false;if(state&&!state.done&&!record())startTimer();}}
async function submitAnswer(answer, timeout=false) {
 if (state.mode === 'daily') return submitDaily(answer);
 if (busy || record()) return;
 const result = E.match(current(),answer);
 if (answer && result.type !== 'correct') {
  feedback('Not recognized.','Try another answer or pass.','miss');
  return;
 }
 busy = true;
 try {
  clearFeedback();
  const correct = result.type === 'correct';
  state.responses[state.index] = {correct,timeout,answer:correct ? result.answer.id : null,
   points:correct ? E.answerPoints(current(),result.answer.id,1,1) : 0};
  await completed(true);
  updateClimb();
  nextFocus();
 } finally {
  busy = false;
 }
}
function accept(answer){if(record()||busy)return;$('#answer').value=answer.label;clearFeedback();feedback('Answer corrected.',' Submit '+answer.label+' to confirm.');$('#answer').focus({preventScroll:true});}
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
$('#answer').addEventListener('input',previewAnswer);
$('#answer-form').addEventListener('submit',event=>{event.preventDefault();if(record()||busy)return;const input=$('#answer'),result=matchTypedAnswer(current(),input.value);$('#suggestion').hidden=true;suggestion=null;if(result.type==='choice'){feedback('Be more specific.',' Enter one complete answer.','miss');return;}if(result.type==='correct'){if(result.spellingAdjusted){accept(result.answer);return;}submitAnswer(input.value);return;}if(result.type==='empty'){feedback('Enter an answer.','','miss');return;}submitAnswer(input.value);});
$('#suggestion').addEventListener('click',()=>{if(suggestion)accept(suggestion);});$('#connection-retry').addEventListener('click',()=>{if(retry){const action=retry;clearFeedback();action();}});
$('#reveal').addEventListener('click',()=>{if(!record()&&!busy)submitAnswer('');});$('#explore').addEventListener('click',showAnswers);

async function climbAnimation(points){
 ascending=true;const to=totalPoints(),from=Math.max(0,to-points);document.body.dataset.stage='ascent';$('#game').setAttribute('aria-busy','true');$('#game').inert=true;$('#ascent-overlay').hidden=false;$('#skip-ascent').focus({preventScroll:true});document.body.dataset.ascentTier=tiers[points][1];$('#ascent-award').textContent=tiers[points][0].toUpperCase();$('#ascent-gain').textContent='+'+points;$('#ascent-answer').textContent=current().answers.find(a=>a.id===record().answer)?.label||'';$('#ascent-rank').textContent=levelFor(from);$('#ascent-crossing').textContent='';$('#ascent-landing').textContent=scene?.locationFor(from).name||'';$('#ascent-status').textContent='Ascending the Rotunda.';updateClimb(false);audio.play('rise',points);
 try{if(scene?.ascend)await scene.ascend(from,to,points);}finally{ascending=false;$('#ascent-overlay').hidden=true;$('#game').removeAttribute('aria-busy');$('#game').inert=false;$('#ascent-status').textContent=levelFor(to)+' · '+to+' points.';}
}
$('#skip-ascent').addEventListener('click',()=>scene?.skipAscent());
document.addEventListener('keydown',e=>{if(ascending&&e.key==='Escape'){e.preventDefault();scene?.skipAscent();}});
function finishSummary(){const points=totalPoints(),best=Math.max(0,...state.responses.map(r=>r?.points||0));$('#finish-correct').textContent=correctCount()+'/'+state.ids.length;$('#finish-best').textContent=best+' pts';$('#finish-ranks').textContent=(E.ranks.indexOf(E.rankFor(points))+1)+'/'+E.ranks.length;$('#finish-player').textContent=state.mode==='guest'?'Guest · score is not posted':state.nickname+' · '+gameTitle(state.date, state.gameNumber);drawRankEmblem($('#finish-emblem'),points,{leader:document.body.dataset.dailyLeader==='true'});const honor=$('#finish-honor');honor.hidden=points<700&&document.body.dataset.dailyLeader!=='true';honor.textContent=points>=700?'SUMMIT REACHED':'DAILY LEADER';document.body.dataset.finishTier=points>=700?'summit':points>=580?'gold':points>=400?'silver':'bronze';scene?.setFinish?.(points);$('#finish-landing').textContent=scene?' · '+scene.locationFor(points).name:'';}

function renderScoreComparison(board) {
 const svg = $('#finish-chart');
 const status = $('#finish-chart-status');
 svg.replaceChildren();
 svg.hidden = true;
 if (!board) {
  status.textContent = state.mode === 'guest' ? 'Guest climbs are outside the daily standings.' : 'Loading today’s scores…';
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
  ? 'You scored higher than ' + Math.floor(100 * below / others) + '% of other players.'
  : 'You’re the first player to finish.';
 status.textContent = comparison;
 svg.setAttribute('aria-label', 'Smoothed distribution of ' + scores.length + ' completed climbs. Your score: ' + own + ' points. ' + comparison);
 svg.hidden = false;

 // Each completed climb contributes a bump centered on its actual score.
 const density = points => scores.reduce((sum, score) => sum + Math.exp(-0.5 * ((points - score) / 45) ** 2), 0);
 const samples = Array.from({length:maximum / 5 + 1}, (_, i) => density(i * 5));
 const peak = Math.max(...samples);
 const x = points => 28 + points * 306 / maximum;
 const y = value => 104 - value * 73 / peak;
 const draw = (tag, attributes, value = '', parent = svg) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, data] of Object.entries(attributes)) node.setAttribute(key, data);
  node.textContent = value;
  parent.append(node);
  return node;
 };

 draw('line', {x1:x(0), x2:x(maximum), y1:104, y2:104, class:'climb-grid'});
 const curve = samples.map((value, i) => x(i * 5).toFixed(2) + ',' + y(value).toFixed(2)).join(' ');
 draw('polygon', {points:x(0)+',104 '+curve+' '+x(maximum)+',104', class:'distribution-area'});
 draw('polyline', {points:curve, class:'distribution-curve'});
 for (const points of [0, 200, 400, 600, maximum].filter((points, i, ticks) => points <= maximum && ticks.indexOf(points) === i)) {
  draw('text', {x:x(points), y:123, 'text-anchor':'middle'}, points);
 }
 const marker = x(own);
 const markerY = y(density(own));
 draw('line', {x1:marker, x2:marker, y1:markerY, y2:104, class:'distribution-marker'});
 draw('circle', {cx:marker, cy:markerY, r:4, class:'distribution-dot'});
 draw('text', {x:Math.max(49, Math.min(313, marker)), y:14, 'text-anchor':'middle', class:'distribution-you'}, 'You · ' + own);
}

function renderFinishScores(){
 finishSummary();$('#finish-title').textContent=levelFor(totalPoints());const unit=document.createElement('small');unit.textContent=' points';$('#finish-score').replaceChildren(String(totalPoints()),unit);$('#finish-possible').textContent=Number.isInteger(state.maximumScore)?'OF '+state.maximumScore+' POSSIBLE':state.mode==='guest'?'PRACTICE SCORE':'Checking leaderboard…';
 const awards = Array.from({length:state.ids.length}, (_, i) => state.responses[i]?.points || 0);
 const rounds=$('#finish-rounds');
 rounds.replaceChildren();
 for(let i=0;i<state.ids.length;i++){
  const points=awards[i];
  const item=document.createElement('li'),value=document.createElement('strong'),label=document.createElement('span');
  item.dataset.tier=tiers[points][1];
  item.style.setProperty('--round-score',points+'%');
  value.textContent='+'+points;label.textContent='Round '+(i+1);
  item.append(label,value);rounds.append(item);
 }
}
function applyOwnScore(own){
 // Total, individual rounds, and answer tiers come from one server snapshot.
 const rows=own.responses;if(!Array.isArray(rows)||rows.length!==state.ids.length)return false;
 const ordered=[...rows].sort((a,b)=>a.position-b.position);if(ordered.some((r,i)=>r.position!==i||r.promptId!==state.ids[i]||typeof r.correct!=='boolean'||!Number.isFinite(r.points)||![0,20,40,60,80,100].includes(r.points)||r.correct&&!bank.find(p=>p.id===state.ids[i]).answers.some(a=>a.id===r.answer)))return false;
 if(ordered.reduce((n,r)=>n+r.points,0)!==own.score)return false;
 if(Number.isInteger(own.maximumScore)&&own.maximumScore>=own.score&&own.maximumScore<=state.ids.length*100)state.maximumScore=own.maximumScore;else delete state.maximumScore;document.body.dataset.dailyLeader=String(own.rank===1);state.responses=ordered.map((r,i)=>({...state.responses[i],correct:r.correct,answer:r.answer,points:r.points}));delete state.liveScore;updateClimb();renderFinishScores();$('#finish-placement').textContent='Daily place: #'+own.rank;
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
        if (returning) $('#rules-toggle').focus();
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
 audio.play('finish');delete document.body.dataset.dailyLeader;view('finish');state.done=true;updateClimb();renderFinishScores();renderScoreComparison();$('#finish-score-note').textContent=state.mode==='daily'?'Climb points are provisional until checked against the leaderboard.':'';$('#copy-result').textContent='Copy result';persist();$('#finish-placement').textContent='';$('#finish-board').hidden=state.mode!=='daily';$('#finish-title').focus({preventScroll:true});if(innerWidth<=700)$('#game').scrollIntoView({behavior:'instant'});
 void updateSenateFloor(state);
 if(state.mode==='daily'){const id=state.sessionId;try{const board=await online.board(state.date,state.nickname);if(state?.sessionId===id&&document.body.dataset.stage==='finish'){if(board.own&&applyOwnScore(board.own))renderScoreComparison(board);else throw Error();}}catch{if(state?.sessionId===id&&document.body.dataset.stage==='finish')$('#finish-chart-status').textContent='Today’s score comparison is unavailable.';}}
}
async function advance(){if(!record()||busy)return;
 if(state.mode==='guest'){
  if(state.index===state.ids.length-1)finish();
  else{state.index++;render();}
  return;
 }
 busy=true;$('#next').disabled=true;const climbScore=totalPoints();try{sync(await online.next(state));if(state.done){state.climbScore=climbScore;finish();}else render();}catch(error){networkError(advance,error);}finally{busy=false;$('#next').disabled=false;if(state&&!state.done&&!record())startTimer();}}
$('#next').addEventListener('click',advance);
async function begin(){if(!bank.length||busy||!curriculum)return;const name=enteredName();if(!name)return;climbStudent=currentClimbStudent();const completedSave=canResume()&&save.done;if(!schedule().open&&!completedSave)return;busy=true;$('#start').disabled=true;$('#start').textContent='Loading…';try{if(completedSave){const result=await online.setName(name,save.date);if(result.hasClimb===false){save=null;sync(await online.start(name));render();}else{state={...save,student:save.student||climbStudent,nickname:result.firstName};persist();await finish();}}else{sync(await online.start(name));if(state.done)await finish();else render();}}catch(error){$('#unit-status').textContent=error.message||'The score service is unavailable. Try again.';}finally{busy=false;updateStartAvailability();$('#start').textContent='START';if(state&&!state.done&&document.body.dataset.stage==='round')startTimer();}}
$('#guest-climb').addEventListener('click',()=>{
 if(busy||!curriculum)return;
 const date=schedule().activeDate||schedule().today;
 bank=E.selectBank(activeBank,previousBank,curriculum,date);
 const deck=E.guestDeck(bank,curriculum,date);
 if(deck.length!==curriculum.promptsPerDay)return;
 state={mode:'guest',nickname:'Guest',date,ids:deck.map(prompt=>prompt.id),index:0,responses:[]};
 render();
});
$('#start').addEventListener('click',begin);
$('#leave').addEventListener('click',()=>{if(busy)return;persist();welcome();$('#start').focus({preventScroll:true});});$('#again').addEventListener('click',()=>{welcome();$('#start').focus({preventScroll:true});});
// Public daily class board; first-name display, device-based score ownership.
function boardScope(){return document.body.dataset.stage==='finish'&&state?.mode==='daily'?{date:state.date,player:state.nickname}:{date:schedule().activeDate||schedule().today,player:state?.nickname||''};}
let boardPeriod='daily',boardRequest=0;
async function loadBoard(){
 const scope=boardScope(),period=boardPeriod,request=++boardRequest,all=period==='alltime';
 $('#board-date').textContent=all?'ROTUNDA':scope.date+' · PACIFIC';$('#board-title').textContent=all?'All-time top three':'Daily top three';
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
$('#copy-result').addEventListener('click',async()=>{const text=(state.mode==='guest'?'Rotunda · Guest':gameTitle(state.date, state.gameNumber))+' · '+state.date+'\n'+levelFor(totalPoints())+' · '+totalPoints()+' points\n'+state.responses.map(r=>r?.correct?'🟨':'⬛').join('');try{await navigator.clipboard.writeText(text);$('#copy-result').textContent='Copied';}catch{$('#copy-result').textContent='Copy unavailable';}});
$('#board-toggle').addEventListener('click',openBoard);$('#finish-board').addEventListener('click',openBoard);$('#board-refresh').addEventListener('click',loadBoard);$('#board-dialog').addEventListener('close',()=>clearInterval(boardTimer));$('#rules-toggle').addEventListener('click',()=>$('#rules-dialog').showModal());document.querySelectorAll('.dialog-close').forEach(button=>button.addEventListener('click',()=>button.closest('dialog').close()));
const canvas=$('#rotunda-world');function fallback(){canvas.hidden=true;$('#scene-status').textContent='The animated view is unavailable. The full game still works.';}canvas.addEventListener('scene-unavailable',fallback);canvas.addEventListener('rotunda-ascent',event=>{const d=event.detail;if(!ascending)return;const landing=scene?.locationFor(d.points).name||'';if($('#ascent-landing').textContent!==landing)$('#ascent-landing').textContent=landing;const text=(id,value)=>{const node=$(id),next=String(value);if(node.textContent!==next)node.textContent=next;};text('#hud-score',Math.round(d.points));text('#hud-level',d.rank.short);text('#ascent-rank',d.rank.title);if(d.crossed){$('#ascent-crossing').textContent='RANK '+(E.ranks.indexOf(d.rank)+1)+' / '+E.ranks.length;audio.play('rank');}});
(async()=>{try{const {createRotundaScene}=await import('./rotunda-scene.js?v=rotunda-landings');scene=createRotundaScene(canvas,{reduced});scene.setStage(document.body.dataset.stage);if(state&&document.body.dataset.stage!=='welcome'){updateClimb();if(state.done){scene.setFinish?.(totalPoints());$('#finish-landing').textContent=' · '+scene.locationFor(totalPoints()).name;}}}catch{fallback();}})();
$('#start').disabled=true;
try{const responses=await Promise.all([fetch('rotunda-data.json?v=lesson-24'),fetch('rotunda-archive.json?v=20261120-sound')]);if(responses.some(r=>!r.ok))throw Error();[activeBank,previousBank]=await Promise.all(responses.map(r=>r.json()));curriculum=await online.curriculum();bank=E.selectBank(activeBank,previousBank,curriculum,schedule().activeDate);const checkpoint=await progress.ready;if(checkpoint?.clientId)online.restoreClient(checkpoint.clientId);else if(progress.account){const prior=readStorage(key);if(prior?.student?.period===signedIn.period&&prior.student.name===signedIn.display){writeStorage(userKey,{...prior,student:currentClimbStudent()});}else{online.restoreClient(await accountClientId(progress.account));}}let saved=checkpoint?.state??readStorage(userKey);if(saved&&curriculum.leaderboardReset&&saved.leaderboardResetId!==curriculum.leaderboardReset.id&&(curriculum.leaderboardReset.all||(saved.done&&saved.date===curriculum.leaderboardReset.day))){saved=null;try{localStorage.removeItem(userKey);}catch{}}if(saved?.version===1&&Array.isArray(saved.ids)&&saved.ids.length>0&&saved.ids.length<=7&&new Set(saved.ids).size===saved.ids.length&&saved.ids.every(id=>bank.some(p=>p.id===id))&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<saved.ids.length&&Array.isArray(saved.responses)&&saved.responses.every((r,i)=>!r||(typeof r.correct==='boolean'&&(!r.correct||bank.find(p=>p.id===saved.ids[i])?.answers.some(a=>a.id===r.answer))))){save=saved;void updateSenateFloor(save);}$('#load-status').hidden=true;welcome();}catch{$('#load-status').textContent='The competition could not load. Refresh to try again.';}
