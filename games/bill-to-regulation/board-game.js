(()=>{'use strict';const B=window.ProcessBoard,L=window.VapeStory,J=window.VapeCase,D=window.DocketData,C=window.SectionCards,$=id=>document.getElementById(id),GUEST=new URLSearchParams(location.search).get('guest')==='1',KEY=GUEST?'fourth-branch-vape-board-guest-v1':'fourth-branch-vape-board-v1';let s={...B.initial(undefined,2),officeEdition:1,oneSorter:true,variedRun:true},rolling=false,heldPaper=null,stampHeld=false,last=0,started=false,noticeTimer,lastScroll=0,lastScrollTop=0,dirty=false,metricsSignature='',lastPulseLit=false,lastClockSecond=-1,redTapeSignature='';let sessionActive=false,resumeSave=null;try{const url=new URL(location.href),newLaunch=url.searchParams.get('launch')==='1',saved=JSON.parse(localStorage.getItem(KEY)),choice=window.GameLaunch.choose(saved,sessionStorage.getItem(KEY+':active')==='1',newLaunch);if(choice.resumeNow){s=choice.saved;sessionActive=true;}else resumeSave=choice.saved;if(newLaunch){url.searchParams.delete('launch');history.replaceState(null,'',url);sessionStorage.removeItem(KEY+':active');}if(s.story.node==='problem'&&s.pendingRecap)s=s.pendingRecap.nextState;}catch{}if(s.edition!==2)s.nextEdition=2;else{s.readingVersion=1;s.cardsVersion=1;}if(s.mode==='travel'){s.pos=s.target;s.mode='gate';}if(s.queue?.after==='travel')s.queue.after='gate';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const labels=['START','Public problem','CONGRESS','Enacted law','Delegated authority','AGENCY','Evidence questions','Study design','Build evidence','Findings & limits','How FDA checks','Publish a draft','Published text','Comment window','PUBLIC COMMENTS','Problems to check','Retesting','AGENCY REVIEW','Reasons explained','Effective dates','FINAL RULE','Guidance','FDA staff schedule','IMPLEMENTATION','Companies adapt','Monitoring','INSPECTION','Corrective work','Follow-up','PUBLIC RECORD'];const emoji=['🏛️','📣','🏛️','📜','🔑','🏢','❓','🧪','🔬','📄','📋','📝','📬','🗓️','💬','🔎','🔬','⚖️','🖊️','📅','📜','📨','👥','🛠️','🏭','🔍','🕵️','🧰','✅','💰'];const major=new Set(Object.values(B.stops));

const terms=['CONGRESSIONAL OVERSIGHT','DISCRETIONARY AUTHORITY','DELEGATED AUTHORITY','COMPLIANCE MONITORING','POWER OF THE PURSE','APPROPRIATION','IMPLEMENTATION','RULEMAKING','REGULATIONS','REGULATION','ENFORCEMENT','FINE'];
function plainText(text){return String(text??'').replace(/\bstaff blocks\b/gi,'staff members').replace(/\breplication\b/gi,'second study').replace(/\bwithin-noticed-scope\b/gi,'already covered by the original proposal').replace(/\bsubstantive review\b/gi,'evaluation of the evidence').replace(/\bdispositions?\b/gi,'decisions and reasons').replace(/\bretained originals\b/gi,'earlier comments').replace(/\benclosures?\b/gi,'reports').replace(/\btransition records\b/gi,'company work schedules').replace(/\ballocations?\b/gi,'staff rounds').replace(/\bcoverage\b/gi,'what the rule covers');}
function teach(text){let out=esc(plainText(text));return out.replace(new RegExp('\\b('+terms.join('|')+')\\b','gi'),m=>'<strong>'+m.toUpperCase()+'</strong>');}
function draftStatus(){const k=s.story.choices;if(!k.coverage)return 'FDA has not written its proposed rule yet. It must decide which products the rule applies to, how inspections will work and when companies must make changes.';return 'The draft applies to '+(k.coverage==='wet'?'package labels and online store pages.':'package labels.')+' '+(k.measure==='stop'?'Every package code must match the company’s record.':k.measure==='impact'?'One package code may be missing a matching company record if the company provides a deadline to fix it.':'FDA has not yet set the inspection method.')+' '+(k.deadline?'Companies would have '+k.deadline+' months to make the changes.':'FDA has not yet set the company deadline.');}
const BOARD_WIDTH=560,BOARD_HEIGHT=1690;
function point(n){const row=Math.floor(n/3),col=row%2?2-n%3:n%3;return{x:110+col*170,y:255+row*145};}
function requireFinalOrder(state){
  // A run that already ended before this release keeps its completion.
  if(state.story.node!=='end')state.finalOrderRequired=true;
  if(state.pendingRecap?.nextState)state.pendingRecap.nextState.finalOrderRequired=true;
  return state;
}
requireFinalOrder(s);
requireFinalOrder(resumeSave || s);
function save(){if(!sessionActive)return;try{localStorage.setItem(KEY,JSON.stringify(s));dirty=false;}catch{}}
function audio(){if(started)return;started=true;try{OfficeAudio.start();OfficeAudio.setRoom('office',false);OfficeAudio.setAmbience(.65);officeBedTimer=setTimeout(keepOfficeAlive,4500);}catch{}}
let officeBedTimer=null;function keepOfficeAlive(){clearTimeout(officeBedTimer);if(started&&!document.hidden){const sounds=['key','paper','printer','latch'],sample=sounds[Math.floor(Math.random()*sounds.length)];sound(sample,.07);}officeBedTimer=setTimeout(keepOfficeAlive,6500+Math.random()*9000);}
function sound(name='key',level=.3){try{OfficeAudio.play(name,level);}catch{}}
document.addEventListener('click',event=>{
  const button=event.target.closest?.('button');
  if(started&&button&&!button.disabled)sound('click',.23);
},true);
let tickUp=true;
setInterval(()=>{
  if(!started||document.hidden||s.story.node==='end')return;
  sound(tickUp?'office-tick':'office-tock',.22);
  tickUp=!tickUp;
},1000);
function notice(message, wrong=false){
  const status=$('status');
  const hand='<svg aria-hidden="true" viewBox="0 0 48 48"><path d="M18 42v-5l-8-10a4 4 0 0 1 6-5l4 4V9a4 4 0 0 1 8 0v12l2-2a4 4 0 0 1 6 2 4 4 0 0 1 6 4v8l-5 6v3z"/><path d="M5 13l6 3M38 9l-5 5"/></svg>';
  status.innerHTML=wrong
    ? hand+'<div><strong class="retry-stamp">Don’t rush. You have to get this right.</strong><p class="retry-hint">'+teach(message)+'</p></div>'
    : teach(message);
  status.classList.toggle('wrong-attempt',wrong);
  status.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>status.classList.remove('visible'),wrong?5000:3500);
}

let wrongShake;
function wrongAttempt(message){
  sound('office-error',.53);
  notice(message,true);
  wrongShake?.cancel();
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    wrongShake=document.querySelector('main').animate(
      [{translate:'0'},{translate:'-5px'},{translate:'4px'},{translate:'-2px'},{translate:'0'}],
      {duration:300,easing:'ease-out'}
    );
  }
}
for(const action of ['copy','cut','paste']){
  document.addEventListener(action,event=>{
    event.preventDefault();
    if(action==='paste'&&event.target.matches?.('input,textarea,[contenteditable]'))notice('Type your answer in the field.');
  });
}
document.addEventListener('beforeinput',event=>{
  if(['insertFromPaste','insertFromPasteAsQuotation','insertFromDrop'].includes(event.inputType)){
    event.preventDefault();
    notice('Type your answer in the field.');
  }
});
function dispatch(type,p={},partial=false){if(s.milestoneHold>0)return false;const focusInTask=$('activity').contains(document.activeElement);const oldEarned=B.earned(s);const r=B.apply(s,type,p);if(!r.ok){wrongAttempt(r.message);if(s.edition===2&&['puzzle','copy','type','verify','key'].includes(type)){const extra=B.apply(s,'impatient');if(extra.s!==s){const was=B.progress(s)?.key;s=extra.s;if(B.progress(s)?.key!==was)render();save();}}return false;}s=r.s;dirty=true;if(r.message)notice(r.message);if(type==='enterStatistic'){$('status').classList.remove('visible');clearTimeout(noticeTimer);}if(type==='resolve'){sound('stamp',.4);metricsSignature='';}if(partial)metrics();else render();if(['resolve','openSection','finishRecap'].includes(type))$('stageCard').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});if(['resolve','openSection','finishRecap'].includes(type))$('stageTitle').focus({preventScroll:true});if(type==='puzzle'&&focusInTask&&!partial)focusTask();const gained=B.earned(s).find(id=>!oldEarned.includes(id));if(gained){const section=B.sections.find(x=>x.id===gained);notice(section.label+'.');$('status').style.borderLeft='6px solid '+section.ink;}save();return true;}
function baseBoard(){let svg='<defs><pattern id="redTapeTexture" width="70" height="70" patternUnits="userSpaceOnUse"><rect width="70" height="70" fill="#b62b20"/><image href="assets/dc-stone-wall.webp" width="70" height="70" opacity=".13"/><path d="M0 2H70M0 66H70" stroke="#f3a293" stroke-opacity=".3" stroke-width="2"/></pattern><filter id="tapeShadow" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="1" dy="2" stdDeviation="1" flood-color="#48170c" flood-opacity=".45"/></filter><filter id="paperDepth" x="-15%" y="-15%" width="140%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="1.5" flood-color="#292a21" flood-opacity=".33"/></filter><pattern id="stone" width="290" height="280" patternUnits="userSpaceOnUse"><rect width="290" height="280" fill="#f2f2f2"/><image href="assets/dc-stone-wall.webp" width="290" height="290" opacity=".17"/></pattern><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10Z" fill="#a6382e"/></marker></defs><rect x="12" y="12" width="536" height="1666" fill="url(#stone)" stroke="#858585" stroke-width="2"/><rect x="23" y="23" width="514" height="1644" fill="none" stroke="#a1a1a1"/><text x="280" y="45" text-anchor="middle" font-family="Office Mono" font-size="20" font-weight="600" fill="#424242">VAPE PACKAGING & RECORDS ACT</text><text x="280" y="65" text-anchor="middle" font-family="system-ui" font-size="10" letter-spacing="2" fill="#717171">LAW · REGULATION · IMPLEMENTATION · MONITORING</text>';
let path='';for(let n=0;n<30;n++){const p=point(n);if(!n){path='M'+p.x+' '+p.y+' ';continue;}const a=point(n-1);if(a.y===p.y){const x=(a.x+p.x)/2;path+='H'+x+' V'+(p.y+17)+' H'+(x+(p.x>a.x?12:-12))+' V'+p.y+' H'+p.x+' ';}else{const side=p.x>280?530:30;path+='V'+(a.y+66)+' H'+side+' V'+(p.y-66)+' H'+p.x+' V'+p.y+' ';}}svg+='<path class="connector" d="'+path+'"/>';for(let n=0;n<30;n++){const p=point(n),words=labels[n].split(' '),line=labels[n].length>12&&words.length>1?[words.slice(0,Math.ceil(words.length/2)).join(' '),words.slice(Math.ceil(words.length/2)).join(' ')]:[labels[n]];svg+='<g id="tile-'+n+'"><rect class="tile '+(major.has(n)?'tile-major':'')+'" x="'+(p.x-64)+'" y="'+(p.y-51)+'" width="128" height="102"/><text class="tile-number" x="'+(p.x-52)+'" y="'+(p.y-31)+'">'+(n+1)+'</text>'+line.map((l,i)=>'<text class="tile-label" style="font-size:'+(l.length>12?'14':'17')+'px" x="'+p.x+'" y="'+(p.y-3+i*20)+'">'+esc(l)+'</text>').join('')+'<text class="tile-emoji" aria-hidden="true" x="'+(p.x+42)+'" y="'+(p.y-28)+'">'+emoji[n]+'</text>'+(major.has(n)?'<text class="tile-sub" x="'+p.x+'" y="'+(p.y+34)+'"></text>':'')+'</g>';}
for(const [id,from,to]of [['research',14,8],['notice',17,11],['correction',26,23]]){const a=point(from),b=point(to),side=id==='notice'?20:540,edge=id==='notice'?-64:64;const d=id==='correction'?'M '+(a.x+64)+' '+a.y+' H540 V'+(b.y-73)+' H'+b.x+' V'+(b.y-51):'M '+(a.x+edge)+' '+a.y+' H'+side+' V'+b.y+' H'+(b.x+edge);svg+='<path id="return-'+id+'" class="return-line" d="'+d+'" marker-end="url(#arrow)"/>';}
const events=[['president','PRESIDENT','Lawful priorities',110],['committee','COMMITTEE','Oversight',280],['court','COURT','Record review',450]];for(const [id,title,sub,x]of events){svg+='<g id="event-'+id+'"><rect class="event-box" x="'+(x-70)+'" y="80" width="140" height="90"/><text class="event-label" x="'+x+'" y="116">'+title+'</text><text x="'+x+'" y="145" text-anchor="middle" font-size="11" font-family="Office Mono" fill="#626262">'+sub+'</text></g>';}
svg+='<path id="eventConnection" class="event-line" d=""/><text x="280" y="1650" text-anchor="middle" font-family="Georgia" font-size="11" fill="#686868">Congress sets the assignment. FDA writes the rule.</text>';$('board').innerHTML=svg;}
baseBoard();
$('boardStart').onclick=()=>$('boardViewport').scrollTop=0;
$('boardEnd').onclick=()=>$('boardViewport').scrollTop=$('boardViewport').scrollHeight;
$('beginOnBoard').onclick=()=>{audio();dispatch('resolve',{action:'enter'});$('controlPanel').scrollIntoView({block:'start',behavior:'smooth'});};
function eventSpot(){if(s.redTapeEvent)return null;const n=s.story.node;if(n==='priority')return{x:110,y:255,id:'president'};if(['summons','hearing'].includes(n))return{x:280,y:255,id:'committee'};if(['petition','judicialReturn'].includes(n))return{x:450,y:255,id:'court'};return null;}
let boardLightKey='',boardLightPos=null,boardLightEvent=null,boardLightTimers=[];
function lightBoard(pos,event,top,height){
 const key=(event?.id||String(pos))+':'+top;if(key===boardLightKey)return;
 boardLightTimers.forEach(clearTimeout);boardLightTimers=[];$('boardSection').classList.remove('board-transition');
 const previous=boardLightPos,previousEvent=boardLightEvent;boardLightKey=key;boardLightPos=pos;boardLightEvent=event?.id||null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,steps=[];
 if(previous!==null&&!event&&!previousEvent&&previous!==pos){const direction=pos>previous?1:-1;for(let n=previous+direction;n!==pos+direction;n+=direction)steps.push({id:'tile-'+n,p:point(n)});}
 else steps.push({id:event?'event-'+event.id:'tile-'+pos,p:event||point(pos)});
 if(reduced||previous===null)steps.splice(0,steps.length,{id:event?'event-'+event.id:'tile-'+pos,p:event||point(pos)});
 const interval=steps.length>8?190:340;
 const bounds=$('boardViewport').getBoundingClientRect(),floating=previous!==null&&(bounds.top<0||bounds.top>innerHeight*.65||bounds.bottom>innerHeight+20);
 if(floating)$('boardSection').classList.add('board-transition');
 const illuminate=(step,last)=>{
  document.querySelectorAll('#board .board-current').forEach(el=>{el.classList.remove('board-current');el.removeAttribute('aria-current');});
  const el=$(step.id);el.classList.add('board-current');el.setAttribute('aria-current','step');
  if(previous!==null&&!document.hidden){sound(last?'receipt':'click',last?.26:.12);}
  const viewport=$('boardViewport'),scale=$('board').getBoundingClientRect().height/height;
  viewport.scrollTo({top:Math.max(0,(step.p.y-150-top)*scale-viewport.clientHeight*.2),behavior:reduced?'instant':'smooth'});
 };
 steps.forEach((step,i)=>{const delay=(floating?300:0)+i*interval;if(delay===0)illuminate(step,steps.length===1);else boardLightTimers.push(setTimeout(()=>illuminate(step,i===steps.length-1),delay));});
 if(floating)boardLightTimers.push(setTimeout(()=>$('boardSection').classList.remove('board-transition'),300+(steps.length-1)*interval+1600));
}
function updateBoard(){for(let n=0;n<30;n++){const group=$('tile-'+n),rect=group.querySelector('rect'),section=B.sections.find(x=>n>=x.from&&n<=x.to),isEarned=section&&B.earned(s).includes(section.id);group.classList.toggle('earned',!!isEarned);if(isEarned){group.style.setProperty('--section-fill',section.fill);group.style.setProperty('--section-ink',section.ink);}else{group.style.removeProperty('--section-fill');group.style.removeProperty('--section-ink');}const sub=group.querySelector('.tile-sub');if(sub)sub.textContent=isEarned?'COMPLETED':n===0?'CASE BEGINS':'';rect.classList.toggle('done',s.moves.some(m=>m.to===n));rect.classList.toggle('target',n===s.target);}for(const [id,kind]of [['president','executive'],['committee','committee'],['court','court']])$('event-'+id).classList.toggle('event-earned',s.story.case.checks.some(c=>c.kind===kind));const visibleChecks=C.checksVisible(s),boardTop=visibleChecks.length?0:170,boardHeight=BOARD_HEIGHT-boardTop;$('board').setAttribute('viewBox','0 '+boardTop+' '+BOARD_WIDTH+' '+boardHeight);for(const id of ['president','committee','court'])$('event-'+id).style.display=visibleChecks.includes(id)?'':'none';document.querySelector('.board-key span:nth-child(3)').style.display=visibleChecks.length?'':'none';const p=eventSpot()||point(s.pos);const event=eventSpot();if(event){const a=point(s.pos);$('eventConnection').setAttribute('d','M '+a.x+' '+(a.y-51)+' V'+(a.y-73)+' H540 V185 H'+p.x+' V170');}else $('eventConnection').setAttribute('d','');lightBoard(s.pos,event,boardTop,boardHeight);const move=s.moves.at(-1);for(const id of ['research','notice','correction'])$('return-'+id).classList.toggle('active',move?.kind==='return'&&(id==='research'&&move.to===8||id==='notice'&&move.to===11||id==='correction'&&move.to===23));}
let autoTaskKey='',completionReported=false,processHeld=null,ringTimer=null;
function scheduleTaskAdvance(){if(s.milestoneHold>0||!window.TaskFlow.automatic(s,B))return;const key=s.story.node+':'+s.story.case.round+':'+B.progress(s).key;if(autoTaskKey===key)return;autoTaskKey=key;setTimeout(()=>{autoTaskKey='';if(!window.TaskFlow.automatic(s,B)||key!==s.story.node+':'+s.story.case.round+':'+B.progress(s).key)return;if($('docketDialog').open)$('docketDialog').close();stampHeld=false;const route=B.puzzleRoute(s);dispatch('resolve',{action:route.id});},650);}
function chaosApi(){return{act:p=>{audio();const key=B.progress(s)?.key,ok=dispatch('puzzle',p,true);if(ok&&B.progress(s)?.key!==key)render();return ok;},sound};}
function renderAccessTask(a){$('stageTitle').innerHTML=teach(a.title);$('stageWhy').innerHTML=teach(a.context);$('stageCard').dataset.task='process';if(a.kind==='ring'){renderRingingPhone(a);return;}if(a.kind==='password'){renderPasswordTask(a);return;}if(a.kind==='captcha'){const detail=B.puzzleDetails(s),code=detail.code;$('activity').innerHTML='<section class="access-check"><span class="access-tab">Agency records portal</span><p>Type the access code to open the document.</p><div class="captcha-image '+(detail.unreadable?'smudged':'')+'" role="img" aria-label="'+(detail.unreadable?'The code is badly smudged. Request another code.':'Access code: '+esc(code))+'">'+[...code].map((c,i)=>'<span style="transform:rotate('+B.draw(s,a.key+a.count+i,-18,18)+'deg) translateY('+B.draw(s,a.key+'y'+i,-5,5)+'px)">'+esc(c)+'</span>').join('')+'</div><form id="accessForm"><label for="accessCode">Access code</label><input id="accessCode" autocomplete="off" spellcheck="false" maxlength="7"><button>Open document</button></form><button id="refreshAccess" class="refresh-code">Get a different code ↻</button><small>Check '+(a.count+1)+' of '+a.total+'</small></section>';$('accessForm').onsubmit=e=>{e.preventDefault();audio();dispatch('puzzle',{text:$('accessCode').value});sound('key',.2);$('accessCode')?.focus();};$('refreshAccess').onclick=()=>{audio();dispatch('puzzle',{refresh:true});sound('printer',.2);$('accessCode')?.focus();};return;}$('activity').innerHTML='<section class="signal-task"><div class="signal-space"><div id="signalLaptop" class="signal-laptop" tabindex="0" role="group" aria-label="Laptop. Drag to lift and tilt, or use arrow keys."><img class="laptop-prop" src="assets/desk-laptop.webp" alt=""><div class="signal-screen"><span>Trying to upload…</span><div id="signalBars" class="signal-bars"><i></i><i></i><i></i><i></i></div><output id="signalStatus">No connection</output></div><div class="signal-keyboard"></div></div></div><label for="laptopHeight">Lift the laptop</label><input id="laptopHeight" type="range" min="0" max="100" value="'+(a.position||0)+'"><label for="laptopTilt">Tilt it</label><input id="laptopTilt" type="range" min="-20" max="20" value="'+(a.angleValue||0)+'"><p>Drag the laptop up and sideways, or use the arrow keys. Find strong bars and hold it there until the upload finishes.</p></section>';for(const id of ['laptopHeight','laptopTilt'])$(id).oninput=()=>{audio();dispatch('puzzle',{position:Number($('laptopHeight').value),angle:Number($('laptopTilt').value)},true);};let lift=null;const laptop=$('signalLaptop');laptop.onpointerdown=e=>{audio();lift={x:e.clientX,y:e.clientY,height:Number($('laptopHeight').value),angle:Number($('laptopTilt').value)};laptop.setPointerCapture(e.pointerId);};laptop.onpointermove=e=>{if(!lift)return;const position=Math.max(0,Math.min(100,Math.round(lift.height+(lift.y-e.clientY)/2))),angle=Math.max(-20,Math.min(20,Math.round(lift.angle+(e.clientX-lift.x)/7)));$('laptopHeight').value=position;$('laptopTilt').value=angle;dispatch('puzzle',{position,angle},true);};laptop.onpointerup=laptop.onpointercancel=()=>{lift=null;};laptop.onkeydown=e=>{if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();audio();const position=Math.max(0,Math.min(100,Number($('laptopHeight').value)+(e.key==='ArrowUp'?2:e.key==='ArrowDown'?-2:0))),angle=Math.max(-20,Math.min(20,Number($('laptopTilt').value)+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)));$('laptopHeight').value=position;$('laptopTilt').value=angle;dispatch('puzzle',{position,angle},true);};}
function renderRingingPhone(a){$('activity').innerHTML='<section class="ringing-phone"><div class="phone-body"><button id="callHandset" class="call-handset '+(a.count?'picked-up':'')+'" draggable="true" aria-label="Pick up the ringing handset"><img src="assets/desk-handset.webp" alt=""></button><div id="callAnswer" class="call-answer">'+(a.count?'Records desk connected':'Lift the receiver here')+'</div><div class="phone-note">File '+esc(a.code)+'</div>'+(a.count?'<p>“Read back the three digits on your file so I can release the document.”</p><form id="callForm"><label for="callDigits">File digits</label><input id="callDigits" inputmode="numeric" maxlength="3" autocomplete="off"><div class="phone-keys">'+['1','2','3','4','5','6','7','8','9','←','0','SEND'].map(d=>'<button type="button" data-call-key="'+d+'">'+d+'</button>').join('')+'</div></form>':'<p>Pick up the receiver. The records desk is waiting.</p>')+'</div></section>';if(!a.count){const answer=()=>{audio();dispatch('puzzle',{action:'answer'});sound('latch',.25);};$('callHandset').onclick=answer;$('callHandset').ondragstart=e=>e.dataTransfer.setData('text/plain','receiver');drop($('callAnswer'),value=>{if(value==='receiver')answer();});const ring=()=>{if(B.progress(s)?.kind!=='ring'||B.progress(s).count)return;sound('ring',.4);ringTimer=setTimeout(ring,4500);};ring();return;}$('callHandset').disabled=true;const send=()=>{audio();if(dispatch('puzzle',{code:'FDA-'+$('callDigits').value}))sound('latch',.3);};$('callForm').onsubmit=e=>{e.preventDefault();send();};document.querySelectorAll('[data-call-key]').forEach(key=>key.onclick=()=>{sound('key',.2);const d=key.dataset.callKey;if(d==='SEND')send();else if(d==='←')$('callDigits').value=$('callDigits').value.slice(0,-1);else if($('callDigits').value.length<3)$('callDigits').value+=d;});$('callDigits').focus();}
function renderPasswordTask(a){const rules=window.OfficePuzzles.passwordRules(a).slice(0,a.count+1);$('activity').innerHTML='<section class="password-task"><form id="portalPassword"><label for="temporaryPassword">Make up a temporary password for this file.</label><input id="temporaryPassword" type="text" autocomplete="off" spellcheck="false"><ul class="password-rules">'+rules.map((rule,i)=>'<li id="passwordRule'+i+'">'+esc(rule.text)+'</li>').join('')+'</ul><button>Try this password</button><p id="passwordMessage" role="status">'+(a.count?'Accepted. One more tiny requirement…':'The first rule seems harmless enough.')+'</p></form></section>';$('temporaryPassword').value=a.value||'';const show=()=>{const value=$('temporaryPassword').value;rules.forEach((rule,i)=>$('passwordRule'+i).classList.toggle('satisfied',rule.check(value)));};show();$('temporaryPassword').oninput=()=>{s.work[a.key]={...s.work[a.key],value:$('temporaryPassword').value};dirty=true;show();};$('portalPassword').onsubmit=e=>{e.preventDefault();audio();if(dispatch('puzzle',{text:$('temporaryPassword').value}))sound('receipt',.2);$('temporaryPassword')?.focus();};}
function renderProcessTask(a){$('stageCard').dataset.task='process';$('stageTitle').innerHTML=teach(a.title);$('stageWhy').innerHTML=teach(a.context);let html='<section class="process-work">';if(a.reference)html+='<aside class="work-law-reference"><b>Congress’s instructions</b><p>'+teach(a.reference)+'</p></aside>';if(a.image)html+='<img class="work-evidence-image" src="'+esc(a.image)+'" alt="Evidence showing a candy-styled nicotine-vape package">';if(B.workReady(s)){html+='<p class="task-sent">✓ Work complete. Sending it onward…</p>';}else if(a.number){const dial=a.number.unit==='months';html+='<form id="processNumber"><p class="work-reference">'+esc(a.number.reference)+'</p><label for="processValue">'+esc(a.number.label)+'</label>'+(dial?'<div class="deadline-stamps">'+[18,24].map(n=>'<button type="button" draggable="true" data-deadline="'+n+'">'+n+' MONTHS</button>').join('')+'</div><div id="deadlineDrop" class="deadline-form">Stamp the deadline here.</div><input id="processValue" type="hidden">':'<input id="processValue" type="text" inputmode="decimal" autocomplete="off" placeholder="$0"><button type="submit">Check and sign the amount</button>')+ '</form>';}else{const papers=a.items.filter(i=>!(a.filed||[]).includes(i.id)).sort((x,y)=>B.draw(s,a.key+x.id,0,1000)-B.draw(s,a.key+y.id,0,1000));html+='<div class="process-papers">'+papers.map(i=>'<button class="process-paper" draggable="true" data-process-paper="'+esc(i.id)+'" aria-pressed="false"><b>'+teach(i.label)+'</b><span>'+teach(i.detail)+'</span></button>').join('')+'</div><div class="process-trays">'+a.trays.map(t=>'<button class="process-tray" data-process-tray="'+esc(t.id)+'">'+teach(t.label)+'<small>Drop a document here</small></button>').join('')+'</div><p class="work-hint">Drag the documents, or select one and then select its tray.</p>';}$('activity').innerHTML=html+'</section>';
if($('processNumber')){$('processNumber').onsubmit=e=>{e.preventDefault();audio();dispatch('puzzle',{value:$('processValue').value});sound('stamp',.25);};if($('deadlineDrop')){const stamp=value=>{audio();dispatch('puzzle',{value});sound('stamp',.3);};document.querySelectorAll('[data-deadline]').forEach(el=>{el.onclick=()=>stamp(el.dataset.deadline);el.ondragstart=e=>e.dataTransfer.setData('text/plain',el.dataset.deadline);});drop($('deadlineDrop'),value=>{if(['18','24'].includes(value))stamp(value);});}}
for(const el of document.querySelectorAll('[data-process-paper]')){const pick=()=>{audio();processHeld=el.dataset.processPaper;document.querySelectorAll('[data-process-paper]').forEach(p=>p.setAttribute('aria-pressed',String(p===el)));sound('paper',.2);};el.onclick=pick;el.ondragstart=e=>{pick();e.dataTransfer.setData('text/plain',processHeld);};}
for(const el of document.querySelectorAll('[data-process-tray]')){const file=item=>{audio();if(dispatch('puzzle',{item,target:el.dataset.processTray})){processHeld=null;sound('stamp',.3);}};drop(el,file);el.onclick=()=>file(processHeld);}
}
function syncMilestoneHold(){
  const active=s.milestoneHold>0,timer=$('milestoneTimer');
  for(const id of ['activity','choices','policyExample','observations'])$(id).inert=active;
  $('stageCard').classList.toggle('milestone-hold',active);
  if(!timer)return;
  timer.hidden=!active;
  if(active){
    const seconds=Math.ceil(s.milestoneHold/1000)+'s';
    const display=timer.querySelector('output');
    if(display.textContent!==seconds)display.textContent=seconds;
  }
}
function render(){window.ChaosUI?.remember();clearTimeout(ringTimer);$('stageCard').dataset.task='';const settled=window.TaskFlow.settle(s);if(settled.state!==s){s=settled.state;dirty=true;if(settled.milestone){s.lastMilestone=settled.milestone;s.milestoneHold=s.story.node==='end'?0:5000;}}if(!GUEST&&s.story.node==='end'&&!FinalOrder.pending(s)&&B.earned(s).length===10&&!completionReported){completionReported=true;import('../../game-completion.js').then(({recordClassroomCompletion})=>recordClassroomCompletion()).catch(()=>{completionReported=false;});}document.body.classList.toggle('notebook-screen',!!FinalOrder.pending(s));document.body.classList.toggle('completion-screen',s.story.node==='end'&&!FinalOrder.pending(s));
document.body.classList.toggle('red-tape-active',!!s.redTapeEvent);
const lastMilestone=s.lastMilestone, milestone=$('caseMilestone');
milestone.hidden=!lastMilestone||['entrance','end'].includes(s.story.node);
if(!milestone.hidden)milestone.innerHTML='<span>✓ CASE PROGRESS</span><h3>'+esc(lastMilestone.title)+'</h3><p>'+teach(lastMilestone.text)+'</p><p id="milestoneTimer" class="milestone-timer" hidden><span>Next desk opens in</span> <output aria-live="off"></output></p>';
syncMilestoneHold();
$('boardReference').hidden=!FinalOrder.pending(s);
$('playMode').hidden=!GUEST;if(GUEST)$('egg').querySelector('a').href='bureaucratic-simulator.html?guest=1&v=20261208mission';document.body.classList.toggle('objective-screen',s.story.node==='entrance');$('stageCard').dataset.card=s.pendingRecap?'recap':C.needsIntro(s)?'intro':s.story.node==='entrance'?'objective':'work';const v=window.OfficePuzzles.view(s),visibleStory=C.displayStory(s),c=visibleStory.case,q=L.summary(visibleStory);$('rule').hidden=!c.law;$('stageCard').dataset.node=s.story.node;$('stageCard').dataset.mode=s.mode;$('lawText').textContent=c.law?'The law tells FDA to write rules for vape labels and packaging. FDA must stay within that assignment.':'Congress wants clearer vape labels. FDA must work out the details.';$('ruleLabel').innerHTML=teach(q.status);$('ruleText').innerHTML=teach(c.rule||c.proposal?q.requirement:draftStatus());$('processProgress').setAttribute('aria-valuenow',Math.min(100,B.earned(s).length*10));$('processProgress').firstElementChild.style.width=Math.min(100,B.earned(s).length*10)+'%';$('nextStop').textContent=s.story.node==='end'?'CASE COMPLETE':'NEXT: '+labels[s.target];$('rollResult').textContent='Step '+s.story.case.phase+' of 10';$('die').dataset.value=String(s.lastRoll||1);$('rollButton').disabled=s.mode!=='travel'||rolling;$('queue').hidden=s.mode!=='queue';if(s.queue)$('queueText').textContent=s.queue.label;
$('stageInstitution').innerHTML=teach(v.institution);const purpose=stageMeaning();$('stageShort').textContent=purpose[0];$('stagePurpose').innerHTML=teach(purpose[1]);$('stageNumber').textContent=B.earned(s).length+' / 10';$('beginOnBoard').hidden=true;$('stageTitle').innerHTML=teach(v.title);$('stageWhy').innerHTML=teach(s.mode==='travel'?'Roll to move the policy case. The piece stops at the next required stage.':s.story.node==='problem'?v.why+' '+v.changed:v.why);$('stageChange').innerHTML=teach(s.mode==='travel'?v.changed:v.changed);$('choices').replaceChildren();$('activity').replaceChildren();$('observations').innerHTML='';$('policyExample').innerHTML='';$('stageVisual').innerHTML='';
if(C.isCard(s)||s.story.node==='entrance'){$('queue').hidden=true;renderLearningCard();$('newBoard').hidden=true;$('secret').hidden=true;$('egg').hidden=true;updateBoard();metrics();return;}if(s.edition===2)renderPathReceipt(v);if(!s.redTapeEvent)renderStageVisual();if(s.mode==='gate'){renderActivity();if(!s.redTapeEvent){renderEnforcement();renderPolicyExample();}if(!s.redTapeEvent&&s.story.node==='congress')renderStaffingRoll();if(!s.redTapeEvent&&s.story.node==='record'){$('activity').innerHTML='<button id="reviewJourney" type="button">OPEN CASE FILE</button><label for="choiceExplanation">What requirement did FDA add or change for companies?</label><textarea id="choiceExplanation" rows="4"></textarea><label for="returnExplanation">What new information made FDA go back to an earlier step? Give one example.</label><textarea id="returnExplanation" rows="4"></textarea>';$('reviewJourney').onclick=record;const draft=s.story.draftReflection||{};$('choiceExplanation').value=draft.choice||'';$('returnExplanation').value=draft.returnReason||'';for(const id of ['choiceExplanation','returnExplanation'])$(id).oninput=()=>{s.story.draftReflection={choice:$('choiceExplanation').value,returnReason:$('returnExplanation').value};save();};}const fork=window.OfficePuzzles.playerFork(s);for(const route of (fork?v.routes:(['collection','congress','problem'].includes(s.story.node)||s.edition===2&&!!B.progress(s))?[]:s.edition===2?[B.puzzleRoute(s)].filter(Boolean):v.routes)){const b=document.createElement('button');b.id='choice-'+route.id;b.disabled=!B.ready(s);b.innerHTML=teach(s.story.node==='entrance'?'START':s.story.node==='record'?'File your report':s.edition===2&&!fork?v.nextLabel:route.label)+(route.effect&&(fork||s.edition!==2)?'<small>'+teach(route.effect)+'</small>':'');b.onclick=()=>{audio();stampHeld=false;dispatch('resolve',{action:route.id,explanation:s.story.node==='record'?{choice:$('choiceExplanation').value,returnReason:$('returnExplanation').value}:undefined});};$('choices').append(b);}if(['testReturn','records','violation','compliant','followUp'].includes(s.story.node)){const tests=s.story.node==='followUp'?c.cycles.at(-1)?.tests:c.tests;$('observations').innerHTML='<table class="observations">'+(s.story.node==='followUp'?'<caption>Earlier inspection. FDA is about to repeat these checks.</caption>':'')+'<tr><th>Requirement</th><th>What inspectors found</th><th>Result</th></tr>'+Object.values(tests||{}).map(t=>{const row=J.sampleFinding(t,c.rule);return '<tr><td>'+teach(row.requirement)+'</td><td>'+teach(row.found)+'<br>'+teach(row.allowed)+(row.plan?'<br>'+teach(row.plan):'')+'</td><td>'+esc(row.result)+'</td></tr>';}).join('')+'</table><p class="source-note">FDA checks the requirement in the final rule. A draft cannot be enforced.</p>';}}
window.PuzzleCues?.render(B.progress(s));if(s.mode==='queue')$('activity').innerHTML='<div class="waiting-card">'+esc(s.queue.label)+'. Wait for the publication or copying desk to finish processing these documents.</div>';
$('newBoard').hidden=s.story.node!=='end'||FinalOrder.pending(s);$('secret').hidden=$('newBoard').hidden;$('egg').hidden=true;if(FinalOrder.pending(s))renderFinalOrder();else if(s.story.node==='end')renderWin();updateBoard();metricsSignature='';metrics();if(s.resumeComments&&s.mode==='gate'&&B.progress(s)?.kind==='scroll'){s.resumeComments=false;openDocket();}}
const notebookIcons=[
  '<path d="M4 9h16L12 4 4 9Zm1 10h14M7 11v6m5-6v6m5-6v6"/>',
  '<path d="M5 4h10v4m-10-4v16h13v-6M8 8h4m-4 4h3m-3 4h2m3 1 1-4 6-6 2 2-6 6-3 2Z"/>',
  '<path d="M3 5h15v10h-8l-4 3v-3H3zM8 8h6m-6 3h4m9-2v9h-3v3l-4-3h-3"/>',
  '<path d="M6 3h12v18H6zM9 7h6M9 11h6m-5 5 1 1 3-3"/>',
  '<path d="M4 18h16v2H4zm3-2v-5h10v5M6 8h12l-2-4H8z"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/>',
  '<circle cx="10" cy="10" r="5"/><path d="m14 14 6 6m-12-10 1 1 2-2"/>',
  '<path d="M4 19h16M6 16v-5m6 5V7m6 9V3"/>',
  '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM15 8h-4a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H9m3-8v10"/>'
];
function notebookEntry(id,short=false){
  const [,term,note]=FinalOrder.steps[id];
  const icon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+notebookIcons[id]+'</svg>';
  return '<span class="notebook-entry"><span class="notebook-icon" aria-hidden="true">'+icon+'</span><span><b>'+esc(term)+'</b>'+
    '<small>'+esc(short?FinalOrder.clues[id]:note)+'</small></span></span>';
}
function renderFinalOrder(){
  const selected=s.finalOrder||[];
  const available=FinalOrder.shuffled(s,B.draw).filter(id=>!selected.includes(id));
  $('stageInstitution').textContent='FINAL CASE FILE';
  $('nextStop').textContent='FINAL CASE FILE';
  $('stageNumber').textContent='';
  $('stageTitle').textContent='Close the case notebook.';
  $('stageWhy').textContent='Rebuild your case record. Use the board if you need a clue.';
  $('stageChange').textContent='';
  $('policyExample').replaceChildren();
  $('observations').replaceChildren();
  $('stageVisual').replaceChildren();
  const file=$('activity');
  file.classList.remove('note-dragging');
  const label=id=>notebookEntry(id,true);
  const total=FinalOrder.sequence(s).length;
  const openSlots=Array.from({length:total-selected.length},(_,index)=>'<li class="empty-record-slot" aria-label="Empty slot '+(selected.length+index+1)+'"><span aria-hidden="true">+</span></li>').join('');
  file.innerHTML='<section class="final-order">'+
    '<p class="notebook-guide">Drag the cards into order, or select a card to file it.</p><div class="notebook-columns"><section id="notebookLoose"><h3 id="inTray">Evidence tray</h3><div class="order-inbox" aria-labelledby="inTray">'+
    available.map(id=>'<button type="button" draggable="true" data-note-id="'+id+'" data-file-step="'+id+'">'+label(id)+'</button>').join('')+
    (available.length?'':'<p>All notes filed.</p>')+'</div></section>'+
    '<section id="notebookDrop" aria-labelledby="outTray"><h3 id="outTray">Your case record <span>'+selected.length+'/'+total+'</span></h3><ol aria-labelledby="outTray">'+selected.map((id,index)=>
      '<li data-insert-step="'+id+'"><div class="order-row"><span class="filed-note" tabindex="0" draggable="true" data-note-id="'+id+'">'+label(id)+'</span><div class="order-actions">'+
      '<button type="button" data-move-step="'+id+'" aria-label="Move step '+(index+1)+' up" '+(index?'':'disabled')+'>↑</button>'+
      '<button type="button" data-down-step="'+id+'" aria-label="Move step '+(index+1)+' down" '+(index===selected.length-1?'disabled':'')+'>↓</button>'+
      '<button type="button" data-return-step="'+id+'" aria-label="Return step '+(index+1)+' to the inbox">Return</button></div></div></li>'
    ).join('')+openSlots+'</ol><p class="notebook-drop-end">'+(selected.length===total?'Drop here to move a card to the end':'Drop here to fill the next space')+'</p></section></div>'+
    '<button type="button" id="checkSequence" '+(available.length?'disabled':'')+'>Check the order</button>'+
    '<p id="orderFeedback" role="status"></p></section>';
  const noteMime='application/x-red-tape-note';
  let dragging=null;
  function chime(name){
    audio();
    window.OfficeAudio.playWhenReady(name,.58);
  }
  function update(order,focus,returning=false){
    if(order.length===selected.length&&order.every((id,index)=>id===selected[index]))return;
    chime(returning?'note-lift':'note-file');
    s.finalOrder=order;
    save();
    renderFinalOrder();
    ($('activity').querySelector(focus)||$('checkSequence')).focus({preventScroll:true});
  }
  function fileNote(id,before){
    if(id===before)return;
    const order=selected.filter(step=>step!==id);
    const position=before===null?-1:order.indexOf(before);
    order.splice(position<0?order.length:position,0,id);
    update(order,'[data-return-step="'+id+'"]');
  }
  file.querySelectorAll('[data-note-id]').forEach(card=>{
    card.ondragstart=event=>{
      dragging=Number(card.dataset.noteId);
      event.dataTransfer.setData(noteMime,String(dragging));
      event.dataTransfer.effectAllowed='move';
      file.classList.add('note-dragging');
      card.classList.add('note-in-hand');
      chime('note-lift');
    };
    card.ondragend=()=>{
      dragging=null;
      file.classList.remove('note-dragging');
      card.classList.remove('note-in-hand');
      file.querySelectorAll('.note-drop-target').forEach(node=>node.classList.remove('note-drop-target'));
    };
  });
  for(const target of [$('notebookDrop'),$('notebookLoose')]){
    target.ondragover=event=>{
      if(dragging===null)return;
      event.preventDefault();
      event.dataTransfer.dropEffect='move';
      const marker=event.target.closest('[data-insert-step]')||target;
      file.querySelectorAll('.note-drop-target').forEach(node=>node.classList.toggle('note-drop-target',node===marker));
      marker.classList.add('note-drop-target');
    };
    target.ondragleave=event=>{
      if(target.contains(event.relatedTarget))return;
      target.classList.remove('note-drop-target');
      target.querySelectorAll('.note-drop-target').forEach(node=>node.classList.remove('note-drop-target'));
    };
    target.ondrop=event=>{
      if(dragging===null)return;
      event.preventDefault();
      const id=dragging;
      if(target.id==='notebookLoose'){
        update(selected.filter(step=>step!==id),'[data-file-step="'+id+'"]',true);
      }else{
        const insertion=event.target.closest('[data-insert-step]');
        fileNote(id,insertion?Number(insertion.dataset.insertStep):null);
      }
    };
  }
  file.querySelectorAll('[data-file-step]').forEach(button=>button.onclick=()=>{
    fileNote(Number(button.dataset.fileStep),null);
  });
  function moveNote(id,direction){
    const index=selected.indexOf(id),destination=index+direction;
    if(index<0||destination<0||destination>=selected.length)return;
    const order=[...selected];
    [order[index],order[destination]]=[order[destination],order[index]];
    update(order,'[data-note-id="'+id+'"]');
  }
  file.querySelectorAll('[data-move-step]').forEach(button=>{
    button.onclick=()=>moveNote(Number(button.dataset.moveStep),-1);
  });
  file.querySelectorAll('[data-down-step]').forEach(button=>{
    button.onclick=()=>moveNote(Number(button.dataset.downStep),1);
  });
  file.querySelectorAll('.filed-note').forEach(card=>{
    card.onkeydown=event=>{
      if(!['ArrowUp','ArrowDown'].includes(event.key))return;
      event.preventDefault();
      moveNote(Number(card.dataset.noteId),event.key==='ArrowUp'?-1:1);
    };
  });
  file.querySelectorAll('[data-return-step]').forEach(button=>button.onclick=()=>{
    const id=Number(button.dataset.returnStep);
    update(selected.filter(step=>step!==id),'[data-file-step="'+id+'"]',true);
  });
  $('checkSequence').onclick=()=>{
    if(!FinalOrder.correct(selected,s)){
      const first=FinalOrder.sequence(s).findIndex((id,index)=>selected[index]!==id);
      const hint='Check step '+(first+1)+'. Return any steps you want to move, then try again.';
      $('orderFeedback').textContent=hint;
      wrongAttempt(hint);
      return;
    }
    s.finalOrderPassed=true;
    save();
    sound('stamp',.48);
    window.OfficeAudio.setAmbience(.17);
    window.OfficeAudio.playWhenReady('case-closed',.86);
    render();
    $('stageCard').scrollIntoView({block:'start'});
    $('stageTitle').focus({preventScroll:true});
  };
}
function renderWin(){
  if(!s.winShoeStyle){let turn=0;try{turn=Number(localStorage.getItem('red-tape-shoe-turn')||0);localStorage.setItem('red-tape-shoe-turn',String(turn+1));}catch{}s.winShoeStyle=turn%2?'loafers':'oxfords';dirty=true;}
  if(!s.certificateDate){s.certificateDate=new Date().toLocaleDateString('en-US',{month:'long',day:'numeric',year:'numeric'});dirty=true;}
  const c=s.story.case,corrected=!!c.penalty;
  const headline=corrected?'Vape maker corrects labels after FDA inspection':'Vape labels pass the first inspection under the new rule';
  const body=corrected?'After a failed inspection, the company corrected the problems. FDA verified the fix.'+(c.penalty.paid?' The company paid a '+money(c.penalty.amount)+' civil fine.':''):'The packages FDA checked meet the final rule. FDA recorded a passing sample and will keep monitoring.';
  $('stageTitle').textContent='Case complete.';$('stageWhy').textContent='Your final notebook is in order.';$('stageChange').textContent='';$('policyExample').replaceChildren();
  $('stageVisual').innerHTML='<section class="completion-certificate" aria-label="Red Tape completion certificate"><i class="certificate-tape tape-left" aria-hidden="true"></i><i class="certificate-tape tape-right" aria-hidden="true"></i><div class="certificate-brand">RED TAPE</div><p class="certificate-kicker">CERTIFICATE OF COMPLETION</p><h2>CASE COMPLETE</h2><p class="certificate-achievement">You put the steps in order.</p><div class="certificate-route"><span>Law</span><b>→</b><span>Research</span><b>→</b><span>Draft</span><b>→</b><span>Public comments</span><b>→</b><span>Final <strong>REGULATION</strong></span><b>→</b><span><strong>IMPLEMENTATION</strong></span><b>→</b><span>Inspection</span></div><p class="certificate-notebook">FINAL NOTEBOOK COMPLETED</p><div class="certificate-seal" aria-label="Completed"><b>✓</b><span>COMPLETED</span></div><p class="certificate-result">'+esc(body)+'</p><footer><span>AP Government · Lesson 2.4'+(GUEST?' · Guest play':'')+'</span><span>Case '+esc(c.company?.reference||'FDA')+' · '+esc(s.certificateDate)+'</span></footer></section>';
  $('recordButton').hidden=false;
  $('activity').innerHTML='<div class="certificate-extras">'+(s.finalOrderPassed?'<details class="final-order notebook-reference"><summary>Reopen your case notebook</summary><ol>'+FinalOrder.sequence(s).map(id=>'<li>'+notebookEntry(id)+'</li>').join('')+'</ol></details>':'')+'<details class="newspaper-reward"><summary>Put your feet up</summary><figure class="win-scene"><img src="assets/win-desk-clear.webp" width="1440" height="960" decoding="async" alt="A Washington office desk with the finished case and newspaper."><img class="win-feet" src="assets/win-shoes-'+s.winShoeStyle+'.webp" width="1440" height="960" decoding="async" alt="An office worker puts their feet up to relax."><figcaption class="newspaper-win"><span>The Daily Record</span><h3>'+esc(headline)+'</h3></figcaption></figure></details></div>';
}

function renderLearningCard(){const card=s.pendingRecap||C.intro(s),recap=!!s.pendingRecap,objective=s.story.node==='entrance';$('stageInstitution').textContent=card.label;$('stageNumber').textContent='';$('stageTitle').innerHTML=teach(objective?'Get companies to change their vape packaging.':card.title);$('stageWhy').innerHTML=teach(objective?'You work at FDA. Your job is to get clearer vape packaging into stores. First, Congress has to pass a law. Then you need money, research, public comments and inspections.':recap?card.text:card.what);$('stageChange').innerHTML=teach(objective?'Keep the job moving through the red tape. At the end, check the company’s changes and explain how you got there.':recap?'Next: '+card.next:card.purpose);$('activity').replaceChildren();renderRecapVisual();$('stepHold')?.remove();const button=document.createElement('button');button.id=objective?'startJourney':recap?'continueRecap':'beginSection';button.textContent=objective?'CLOCK IN':recap?'CONTINUE':'BEGIN THIS SECTION';button.onclick=()=>{audio();if(objective){sessionActive=true;resumeSave=null;try{sessionStorage.setItem(KEY+':active','1');}catch{}}dispatch(objective?'resolve':recap?'finishRecap':'openSection',objective?{action:'enter'}:{});};$('choices').replaceChildren(button);if(objective&&resumeSave&&resumeSave.story.node!=='entrance'&&(resumeSave.story.node!=='end'||FinalOrder.pending(resumeSave))){const resume=document.createElement('button');resume.id='resumeSavedGame';resume.className='resume-saved-game';resume.textContent='RESUME SAVED GAME';resume.onclick=()=>{audio();s=resumeSave;resumeSave=null;sessionActive=true;if(s.edition!==2)s.nextEdition=2;else{s.readingVersion=1;s.cardsVersion=1;}if(s.mode==='travel'){s.pos=s.target;s.mode='gate';}try{sessionStorage.setItem(KEY+':active','1');}catch{}render();};$('choices').append(resume);}
if(objective&&resumeSave?.finalOrderPassed){
  const review=document.createElement('button');
  review.type='button';
  review.textContent='OPEN LAST CASE NOTEBOOK';
  review.onclick=()=>{
    $('recordContent').innerHTML='<section class="final-order"><h2>Last case notebook</h2><ol>'+FinalOrder.sequence(resumeSave).map(id=>'<li>'+notebookEntry(id)+'</li>').join('')+'</ol></section>';
    $('record').showModal();
  };
  $('choices').append(review);
}}
function renderRecapVisual(){if(!s.pendingRecap)return;const after=s.pendingRecap.nextState,group=C.key(s),c=after.story.case,p=c.rule||c.plan;let html='';if(group==='law')html='<figure><img src="assets/law-to-agency.webp" alt="A signed law goes from Congress to the agency"><figcaption>Congress passed the law. FDA now writes the detailed rules.</figcaption></figure>';else if(group==='final'||group==='research'&&s.story.node==='glare'){const draft=group==='research',pictures=draft?after.story.choices.glare!=='add':!p.glare;html='<div class="recap-packages">'+packageCard({caption:draft?'The first draft label':'Before the label rule',clear:draft,candy:true})+packageCard({caption:draft?'FDA’s next draft':'The final rule’s label',clear:true,candy:pictures})+'</div><p>'+(pictures?'The label clearly identifies the nicotine vape, flavor and batch code.':'The clear label stays. Candy pictures must come off.')+'</p>';}else if(group==='review'&&p.conditions==='wet')html='<div class="recap-match"><b>REVISED PROPOSAL · PACKAGE</b><span>NICOTINE VAPE · Strawberry · V17</span><b>ONLINE STORE PAGE</b><span>NICOTINE VAPE · Strawberry · V17</span><p>The added draft requirement makes the store information match the package.</p></div>';else if(group==='comments')html='<figure><img src="assets/public-comment-record.webp" alt="Product photographs, research and company schedules in the public comments"><figcaption>FDA considers useful evidence. Comments are not votes.</figcaption></figure>';else if(group==='inspection')html='<figure><img src="assets/inspection-record-check.webp" alt="FDA compares a package code with the matching company product record"><figcaption>FDA checked a sample against the final rule and saved the result.</figcaption></figure>';if(html)$('stageVisual').innerHTML='<div class="recap-media">'+html+'</div>';}
function stageMeaning(){const n=s.story.node;let purpose='Keep the law, choices and results in the same case file.';if(['entrance','problem','congress','statute'].includes(n))purpose='Congress passes the law. FDA works out the rule.';else if(['agency','priority'].includes(n))purpose='FDA works out details within the law Congress passed.';else if(['research','returns','glare','reopenedResearch'].includes(n))purpose='Use research to find out what the rule should cover.';else if(['scope','measure','timing','proposal','returned'].includes(n))purpose='Write a draft people can comment on.';else if(['docket','renewedNotice','finding','timingReview','coverage','renewedReview'].includes(n))purpose='Find useful evidence. Change the draft or explain why it stays.';else if(['summons','hearing'].includes(n))purpose='Congress checks how FDA is doing the job.';else if(['funding','funds'].includes(n))purpose='Congress controls funding. Check that the money goes to the right work.';else if(['petition','judicialReturn'].includes(n))purpose='The court checks FDA’s legal authority, process and reasons.';else if(n==='adoption')purpose='Publish the final requirement and its deadline.';else if(['implementation','adaptation'].includes(n))purpose='Get staff and companies ready to carry out the rule.';else if(['inspection','testReturn','records','violation','followUp','compliant','newRisk'].includes(n))purpose='Check the actual rule before requiring a correction.';if(['penaltyNotice','companyResponse','penaltyReview','correction','collection'].includes(n))purpose='Verify the violation. Give notice and a response. Correct the problem and record any payment.';return[window.OfficePuzzles.view(s).institution,purpose];}
function packageCard({caption,clear=true,candy=false}){const file=!clear?'original-vape-package.webp':candy?'labelled-vape-package.webp':'no-candy-vape-package.webp';const alt=!clear?'Original vape package: Candy Cloud, candy pictures and Berry Blast. It does not clearly identify a nicotine vape.':candy?'Revised package: NICOTINE VAPE, STRAWBERRY and BATCH V17. Candy pictures remain.':'Revised package: NICOTINE VAPE, STRAWBERRY and BATCH V17, with no candy pictures.';return '<figure class="package-example"><figcaption>'+esc(caption)+'</figcaption><img loading="lazy" decoding="async" class="package-photo" src="assets/'+file+'" alt="'+esc(alt)+'" width="1254" height="1254"></figure>';}
function renderPolicyExample(){const n=s.story.node,c=s.story.case,p=c.rule||(s.story.node==='adoption'?c.plan:c.proposal||c.plan);const show=['problem','scope','proposal','finding','adoption','implementation','inspection','followUp','end'];if(!show.includes(n))return;const settled=['compliant','record','collection','end'].includes(n),question=['finding','glare'].includes(n),draft=!c.rule&&n!=='adoption';let html='<section class="policy-example"><h3>'+(settled?'What changed for people?':question?'Checking the flavor name missed this candy picture':draft?'The package in FDA’s draft':'The package FDA’s final rule requires')+'</h3>';
if(n==='problem'){html='<section class="policy-example problem-evidence"><div class="problem-evidence-grid"><figure><figcaption>THE SURVEY · 2025</figcaption><img decoding="async" class="problem-image" src="assets/youth-vaping-2025-percent.webp" width="1254" height="1254" alt="FDA’s 2025 survey: 5.2% of U.S. middle and high school students reported vaping on at least one day in the past 30 days."></figure><figure><figcaption>CORNER-STORE DISPLAY</figcaption><img decoding="async" class="problem-image" src="assets/corner-store-vape-display.webp" width="1254" height="1254" alt="A counter display of candy-styled nicotine vapes, including Puff Tarts, Vapor-Melon and Strawberry Shortpuff."></figure></div><a class="problem-source" href="https://www.fda.gov/tobacco-products/youth-and-tobacco/results-annual-national-youth-tobacco-survey-nyts" target="_blank" rel="noopener">Statistic source: FDA · 2025 National Youth Tobacco Survey</a><form id="statisticCalculator" class="statistic-calculator"><label for="surveyPercent">What percentage of students reported vaping?</label><div class="calculator-display"><input id="surveyPercent" type="text" inputmode="decimal" autocomplete="off" placeholder="0.0" aria-describedby="calculatorHelp"><button type="submit">ENTER ↵</button></div><p id="calculatorHelp">Type the number from the survey. Press Enter to continue.</p></form></section>';$('policyExample').innerHTML=html;$('statisticCalculator').onsubmit=e=>{e.preventDefault();audio();sound('key',.2);if(dispatch('enterStatistic',{value:$('surveyPercent').value},true))dispatch('resolve',{action:B.puzzleRoute(s).id});else $('surveyPercent').focus();};return;}if(settled){const e=J.publicEffect(c);html+=packageCard({caption:'Example of a checked package',clear:true,candy:!p.glare})+'<p>'+teach(e.public)+'</p><ul>'+e.changes.map(x=>'<li>'+teach(x)+'</li>').join('')+'</ul><p><b>FDA’s follow-up:</b> '+teach(e.checked)+'</p>';}
else{html+='<div class="package-pair">'+packageCard({caption:question?'Flavor name and code pass':n==='correction'?'Before the company’s correction':'Before: unclear label',clear:question,candy:true})+packageCard({caption:question?'Possible picture rule':draft?'Proposed label':'Company must prepare this',clear:true,candy:question?false:!p.glare})+'</div>';
html+='<p>'+teach(question?'Both revised labels say “NICOTINE VAPE,” name the Strawberry flavor and show code V17. The package on the left still has candy pictures. FDA considers requiring companies to remove those pictures too.':J.requirements(p).slice(0,p.glare||p.conditions==='wet'?3:1).join(' '))+'</p>';}
if(p.conditions==='wet')html+='<div class="store-example"><span>STORE PAGE</span><b>Strawberry · Nicotine vape · Batch V17</b><small>Same flavor and code as the package.</small></div>';else if(['scope','coverage','proposal','adoption'].includes(n))html+='<p class="source-note">This version covers packages. Online store pages are still outside it.</p>';
html+='</section>';$('policyExample').innerHTML=html;}
function renderStageVisual(){const n=s.story.node;const art={statute:['law-to-agency.png','A signed law on a desk in Washington.','Congress passes the bill. The President signs it. FDA gets authority to write the detailed rules.'],docket:['public-comment-record.png','Folders containing product photos, research and company schedules, collected as public comments.','People can send photos, research and practical concerns. FDA must consider the evidence, not count comments as votes.'],renewedNotice:['public-comment-record.png','Public comments containing photos, research and work schedules.','The added requirement needs its own comment round. FDA keeps the earlier comments too.'],inspection:['inspection-record-check.png','An inspector compares code V17 on a package with V17 on a company record.','Inspectors compare the package with the company’s records and the final rule.'],followUp:['inspection-record-check.png','An inspector compares a package code with the company record.','After a correction, FDA checks the changed products again.']};const item=art[n];if(!item)return;$('stageVisual').innerHTML='<figure class="stage-visual"><img src="assets/'+item[0]+'" alt="'+esc(item[1])+'" width="1536" height="1024"><figcaption>'+teach(item[2])+'</figcaption></figure>';}
function renderStaffingRoll(){if(s.fundingBranch!=='legislative'){$('activity').innerHTML='<section class="funding-branches"><div class="budget-letter" draggable="true" id="budgetRequest"><b>FDA funding request</b><strong>$900,000</strong><span>Research · public comments · inspections</span></div><p>Who can approve this money? Pick a branch, or drag the request into its tray.</p><div class="branch-mailboxes">'+[['executive','Executive','President'],['legislative','Legislative','Congress'],['judicial','Judicial','Federal courts']].map(([id,name,actor])=>'<button class="branch-mailbox" data-funding-branch="'+id+'"><i aria-hidden="true"></i><b>'+name+'</b><span>'+actor+'</span></button>').join('')+'</div></section>';$('budgetRequest').ondragstart=e=>{audio();e.dataTransfer.setData('text/plain','FDA-funding-request');sound('paper',.2);};document.querySelectorAll('[data-funding-branch]').forEach(el=>{const choose=()=>{audio();if(dispatch('fundingBranch',{branch:el.dataset.fundingBranch})){sound('stamp',.3);($('staffRoll')||$('fundingContinue'))?.focus();}};el.onclick=choose;drop(el,value=>{if(value==='FDA-funding-request')choose();});});return;}const roll=s.fundingRoll,budget=roll?(roll<=3?600000:900000):0;$('activity').innerHTML='<div class="staffing-roll funding-spinner"><div class="funding-total"><output id="fundingNumber" class="funding-number" aria-live="polite">'+(budget?money(budget):'?')+'</output><span>Congress’s appropriation</span></div><div class="funding-outcome">'+(budget?'<p class="funding-result"><strong>'+(budget===600000?'Ouch. Budget cut.':'Fully funded!')+'</strong>'+(budget===600000?'You asked for $900,000. Congress cut $300,000. Some research and inspections will have to wait.':'Congress approved the whole request. FDA can get research and inspections moving together.')+'</p><button id="fundingContinue">Put the money to work</button>':'<p>Your request: $900,000. Reveal how much Congress appropriated in this case.</p><button id="staffRoll">See what you got</button>')+'</div></div>';if(roll){$('fundingContinue').onclick=()=>{audio();dispatch('resolve',{action:'staffing',explanation:{staffRoll:roll}});};return;}$('staffRoll').onclick=()=>{audio();$('staffRoll').disabled=true;const a=new Uint32Array(1);crypto.getRandomValues(a);const value=a[0]%6+1;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let count=0;const spin=()=>{if(s.story.node!=='congress'||!$('fundingNumber'))return;$('fundingNumber').textContent=money([300000,900000,1200000,600000,750000,450000,900000,600000][count%8]);sound('click',.13);if(++count<(reduced?1:10))setTimeout(spin,100+count*12);else{dispatch('drawFunding',{value});$('fundingContinue')?.focus();sound('receipt',.3);}};spin();};}

const money=n=>'$'+Number(n||0).toLocaleString('en-US');
function renderEnforcement(){const n=s.story.node,p=s.story.case.penalty;if(!p)return;const labels={day:'Matching company product record',night:'Clear nicotine, flavor and batch-code labels',wet:'Matching store-page flavor and code',glare:'No candy pictures'};
if(['penaltyNotice','companyResponse','penaltyReview','correction','collection','end'].includes(n)){$('observations').innerHTML='<section class="fine-sheet"><span>FDA’S RESPONSE / '+esc(p.company)+'</span><h3>'+ teach(p.paid?'Payment recorded':n==='penaltyNotice'?'Proposed FINE':'FINE notice')+'</h3><dl><dt>Requirements that were not met</dt><dd>'+p.checks.map(x=>esc(labels[x]||x)).join(', ')+'</dd><dt>FDA checked the company’s full records</dt><dd>'+p.records+' confirmed violations · '+p.days+' day(s)</dd><dt>Law’s rate</dt><dd>'+money(p.rate)+' per record per day</dd><dt>Case limit</dt><dd>'+money(p.cap)+'</dd><dt>'+(p.paid?'Payment recorded':'Amount due')+'</dt><dd class="fine-total">'+money(p.amount)+'</dd></dl><p>FDA confirmed these violations and dates in the company’s full records. It did not multiply the 20-product sample to guess a total.</p>'+(p.paid?'<p class="paid-mark">PAID TO U.S. TREASURY</p>':'')+'</section>';if(n==='end')$('observations').innerHTML='<p class="payment-summary">'+teach('FINE payment recorded: ')+money(p.amount)+'. The sample result and any company correction are saved above.</p>';}
if(n==='collection'){$('activity').innerHTML='<div class="payment-desk"><button id="paymentPaper" class="payment-paper" draggable="true" aria-pressed="false"><small>'+esc(p.company)+' / PAYMENT</small><b>'+money(p.amount)+'</b><span>'+esc(p.reference)+'</span></button><button id="paymentTray" class="payment-tray">TREASURY PAYMENT TRAY<small>Pick up the payment, then place it here.</small></button></div><p class="source-note">Drag the payment into the tray, or select it and press the tray button.</p>';const paper=$('paymentPaper');const hold=()=>{heldPaper=p.reference;paper.setAttribute('aria-pressed','true');sound('paper',.3);};paper.onclick=hold;paper.ondragstart=e=>{hold();e.dataTransfer.setData('text/plain',p.reference);};const collect=ref=>{if(ref!==p.reference)return notice('Pick up this company’s payment first.');audio();if(dispatch('resolve',{action:'collect',explanation:{reference:ref,amount:p.amount}})){heldPaper=null;sound('receipt',.5);}};drop($('paymentTray'),collect);$('paymentTray').onclick=()=>collect(heldPaper);}
}
function paperText(count){const values=Object.values(s.story.case.research);const e=values[count%values.length]||{title:'Research record',text:'Keep the finding and its limits together.'};return'<b>'+esc(e.title)+'</b><small>'+esc(e.text)+'</small>';}
const staffTitles=['FDA: inspect the first company','FDA: check a reported package change','FDA: check a second company'];
function renderPathReceipt(v){if(!v.receipt)return;const note=document.createElement('div');note.className='route-receipt';note.innerHTML='<span>'+esc(v.receipt.title)+'</span><p>'+teach(v.receipt.text)+'</p>';$('stageChange').append(note);}
function focusTask(){if(B.progress(s)?.kind==='chaos')return;const target=$('feederPaper')||$('activity').querySelector('input:not([type=hidden]):not(:disabled),textarea:not(:disabled),[role=slider],button:not(:disabled)')||$('choices').querySelector('button:not(:disabled)');target?.focus({preventScroll:true});}
function renderOfficePuzzle(a){if(a.kind==='chaos'){$('stageCard').dataset.task='chaos';$('stageTitle').textContent=a.title;$('stageWhy').textContent=a.context;window.ChaosUI.render(s,chaosApi());return;}if(['captcha','signal','ring','password'].includes(a.kind)){renderAccessTask(a);return;}if(a.kind==='process'){renderProcessTask(a);return;}if(a.kind==='clock'){$('activity').innerHTML='<section class="effective-date-panel"><div class="midnight-clock"><span>EFFECTIVE DATE BEGINS AT MIDNIGHT</span><output id="effectiveClock" aria-label="Clock approaching midnight"></output><i aria-hidden="true"></i><b id="effectiveClockStatus">NOT IN EFFECT YET</b></div></section>';return;}const d=B.puzzleDetails(s),ready=B.workReady(s),n=s.story.node;let html='<section class="office-machine '+esc(a.kind)+(a.audit?' audit-machine':'')+'"><div class="machine-serial">FORM '+String(B.draw(s,a.key,10,99))+' / '+'DESK '+String(Math.min(10,s.story.case.phase+1)).padStart(2,'0')+'</div><h3>'+esc(a.title)+'</h3><p class="machine-purpose">'+teach(a.context)+'</p><div class="machine-work">';
if(ready&&a.kind!=='clock')html+='<div class="task-done"><b>✓</b><span>COMPLETE</span><p>Done. Sending the file onward…</p></div>';
else if(a.kind==='clock')html+='<p>The final rule takes effect when this clock reaches midnight. The company’s deadline comes later.</p><div class="midnight-clock"><span>EFFECTIVE DATE BEGINS AT 00:00</span><output id="effectiveClock" aria-label="Clock approaching midnight"></output><i id="midnightPendulum" aria-hidden="true"></i><b id="effectiveClockStatus">NOT IN EFFECT YET</b></div><p>The office cannot move this date forward. Keep the file here until midnight.</p>';
else if(a.kind==='align')html+='<p>Match the sheet to the dotted guides. Left and right slide the sheet. Up and down tilt it. Press Enter to feed it.</p>'+
  '<div class="alignment-bed" id="alignmentBed"><div class="paper-guide" style="left:'+d.target+'%;transform:translateX(-50%) rotate('+d.angle+'deg)"></div>'+
  '<div class="feeder-paper" id="feederPaper" style="left:50%" tabindex="0" role="group" aria-label="Working copy" aria-describedby="feederGuideText">'+
  'FDA<br>WORKING COPY<br><i></i><i></i><i></i><button type="button" id="paperTwist" aria-label="Rotate the paper" title="Drag to rotate">↻</button></div></div>'+
  '<p class="feeder-guide-text" id="feederGuideText">Guide position <b>'+d.target+'%</b> · Guide tilt <b>'+d.angle+'°</b></p>'+
  '<div class="feeder-controls"><label for="paperPosition">Slide paper <output id="positionValue">50%</output><input id="paperPosition" type="range" min="0" max="100" value="50"></label>'+
  '<label for="paperAngle">Tilt paper <output id="angleValue">0°</output><input id="paperAngle" type="range" min="-15" max="15" value="0"></label></div>'+
  '<button type="button" id="feedAligned">Feed paper</button><p id="feederStatus" role="status"></p>';
else if(a.kind==='dial')html+='<img class="red-tape-scene scanner-scene" src="assets/scanner-desk.webp" alt="" width="1200" height="400"><p>Set the scanner to '+d.target+'. Grab the knob and turn it, then accept the scan. Arrow keys also turn it.</p><div class="dial-face"><div class="dial-knob" id="dialKnob" tabindex="0" role="slider" aria-label="Scanner knob" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"></div><output id="dialValue">0</output><span class="dial-target">REFERENCE '+d.target+'</span></div><button id="acceptScan">ACCEPT SCAN</button>';
else if(a.kind==='seal')html+='<p>The file needs stamp <strong>'+esc(d.code)+'</strong>. Find it in the tray. Someone rearranges the tray every time.</p><div class="stamp-drawer">'+Array.from({length:8},(_,i)=>'<button class="rubber-stamp" data-stamp="'+i+'" aria-label="Stamp '+(i===d.slot?d.code:'V'+(Number(d.code.slice(1))+i+1))+'"><i></i><span>'+(i===d.slot?d.code:'V'+(Number(d.code.slice(1))+i+1))+'</span></button>').join('')+'</div>';
else if(a.kind==='collate'){const pageNames=s.redTapeEvent?.id==='scope'?['FDA’s current staff','Research assignments','Future inspection work','The President’s request']:({agency:['Law Congress passed','FDA packaging assignment','Required public comment round','Label details FDA can choose','Company deadline to research','Requests outside this law','Questions for the research team','FDA assignment summary'],scope:['Proposed package label','Research and its limits','Proposed record check','Company deadline'],coverage:['The original proposal','Evidence in the comments','FDA’s reasons for changes','New notice for store pages'],renewedReview:['Earlier public comments','New comments on the change','FDA’s decisions and reasons','Final text ready to publish'],hearing:['Law that gave FDA power','FDA’s chosen deadline','Research and company schedules','FDA’s staff and spending']})[n]||['Law Congress passed','FDA’s assigned work','Research and its limits','Draft and supporting reasons'];html+='<p>Put the numbered copies in order. Pick up a page, then place it in the tray. You can also use the arrow keys to move between pages, Enter to pick one up, then Enter again at the tray.</p><div class="loose-pages">'+d.order.map(i=>i<=a.count?'<div class="filed-page">✓ Page '+i+' filed</div>':'<button class="loose-page" draggable="true" data-page="'+i+'" aria-pressed="false"><b>'+i+'</b><span>'+esc(pageNames[(i-1)%pageNames.length]+(i>pageNames.length?' · copy '+Math.ceil(i/pageNames.length):''))+'</span><i></i><i></i></button>').join('')+'</div><button id="collateTray" class="collate-tray">IN TRAY <small id="collateHint">NEXT PAGE: '+(a.count+1)+'</small></button>';}
else if(a.kind==='compare'){const fields=n==='funds'?['Inspection staff','Inspection supplies','Inspection travel','Signed spending report','Approved work']:n==='finding'?['Flavor: Strawberry','Batch: V17','Picture: candy wrapper','Source: public photo','Product: nicotine vape']:['Flavor: Strawberry','Batch: V17','Product: nicotine vape','Company file: V17','Store page: Strawberry'];html+='<p>One line was copied incorrectly. Compare the original with the copy and mark the mismatched line. Fixing this typing mistake does not decide whether a company broke the rule.</p><div class="compare-head"><span>ORIGINAL</span><span>OFFICE COPY</span></div><div class="copy-comparison">'+Array.from({length:d.rows},(_,i)=>'<button class="compare-row" data-compare="'+i+'"><span>'+esc(fields[i])+'</span><span>'+esc(i===d.bad?fields[i].replace(/V17|Strawberry|nicotine vape|candy wrapper|public photo|Inspection|Signed|Approved/g,x=>({V17:'V71',Strawberry:'Strawbery','nicotine vape':'unmarked product','candy wrapper':'no picture','public photo':'missing photo',Inspection:'Personal',Signed:'Unsigned',Approved:'Unapproved'})[x]):fields[i])+'</span></button>').join('')+'</div>';}
else if(a.kind==='blot')html+='<p>Peel the jammed scraps out of the printer. Every last one. Select a corner to pull it free.</p><div class="paper-jam">'+d.blots.map((b,i)=>(a.cleared||[]).includes(i)?'':'<button class="jam-scrap" data-scrap="'+i+'" style="left:'+b.x+'%;top:'+b.y+'%;transform:rotate('+b.turn+'deg)" aria-label="Pull paper scrap '+(i+1)+'"><span>CARBON<br>COPY '+(i+1)+'</span><i></i></button>').join('')+'</div>';
else if(a.kind==='pulse')html+='<p>Wait for the green light, then tap SPACE or the confirmation key. Holding the key will not do it. If you miss the light, it will come round again.</p><div class="waiting-display"><span id="pulseLamp" class="pulse-lamp"></span><strong id="pulseMessage" role="status" aria-live="polite">PLEASE WAIT</strong><div class="paper-clock" aria-hidden="true"><i id="clockHand"></i></div></div><button id="confirmPresence" class="confirmation-key">SPACE · STILL HERE</button><p class="machine-aside">The office will not send the file on until you confirm. It has a form for everything.</p>';
html+='</div><div class="machine-counter" id="machineCount">'+(ready?'TASK COMPLETE':window.OfficePuzzles.countLabel(a))+'</div></section>';$('activity').innerHTML=html;lastPulseLit=false;if(ready)return;
if(a.kind==='align'){
  const sheet=$('feederPaper'),handle=$('paperTwist'),bed=$('alignmentBed');
  const position=$('paperPosition'),angle=$('paperAngle');
  let drag=null,twist=null;
  function update(){
    sheet.style.left=position.value+'%';
    sheet.style.transform='translateX(-50%) rotate('+angle.value+'deg)';
    $('positionValue').textContent=position.value+'%';
    $('angleValue').textContent=angle.value+'°';
    $('feederStatus').textContent='';
  }
  function azimuth(e,x,y){return Math.atan2(e.clientY-y,e.clientX-x)*180/Math.PI;}
  position.oninput=angle.oninput=update;
  $('feedAligned').onclick=()=>{
    audio();
    const where=Number(position.value),tilt=Number(angle.value);
    if(Math.abs(where-d.target)>4||Math.abs(tilt-d.angle)>3){
      const hint='The feeder refused the page. Match the guide’s position and tilt, then try again.';
      $('feederStatus').textContent=hint;
      wrongAttempt(hint);
      return;
    }
    if(dispatch('puzzle',{position:where,angle:tilt}))sound('scanner',.3);
  };
  sheet.onpointerdown=e=>{
    if(e.target===handle||!e.isPrimary||e.button!==0)return;
    audio();
    sheet.focus({preventScroll:true});
    drag={id:e.pointerId,origin:e.clientX,value:Number(position.value),width:bed.getBoundingClientRect().width};
    sheet.setPointerCapture(e.pointerId);
  };
  sheet.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    position.value=Math.round(drag.value+(e.clientX-drag.origin)*100/drag.width);
    update();
  };
  sheet.onpointerup=sheet.onpointercancel=sheet.onlostpointercapture=()=>{drag=null;};
  handle.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.stopPropagation();
    audio();
    const r=sheet.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    twist={id:e.pointerId,x,y,start:azimuth(e,x,y),value:Number(angle.value)};
    handle.setPointerCapture(e.pointerId);
  };
  handle.onpointermove=e=>{
    if(twist?.id!==e.pointerId)return;
    const delta=(azimuth(e,twist.x,twist.y)-twist.start+540)%360-180;
    angle.value=Math.round(twist.value+delta);
    update();
  };
  handle.onpointerup=handle.onpointercancel=handle.onlostpointercapture=()=>{twist=null;};
  sheet.onkeydown=e=>{
    if(e.key==='Enter'){e.preventDefault();$('feedAligned').click();return;}
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    e.preventDefault();
    const control=e.target===handle||e.shiftKey||['ArrowUp','ArrowDown'].includes(e.key)?angle:position;
    control.value=Number(control.value)+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1);
    update();
  };
  update();
}
if(a.kind==='dial'){
  const knob=$('dialKnob'), readout=$('dialValue');
  let setting=0, pointer=null;
  const turn=value=>{
    setting=Math.max(0,Math.min(100,Math.round(value)));
    readout.textContent=setting;
    knob.style.transform='rotate('+(setting*2.7-135)+'deg)';
    knob.setAttribute('aria-valuenow',setting);
  };
  const point=e=>{
    const box=knob.getBoundingClientRect();
    const x=e.clientX-box.left-box.width/2, y=e.clientY-box.top-box.height/2;
    if(Math.hypot(x,y)<5)return;
    const angle=Math.atan2(y,x)*180/Math.PI+90;
    turn((Math.max(-135,Math.min(135,angle>180?angle-360:angle))+135)/2.7);
  };
  knob.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    audio();
    pointer=e.pointerId;
    knob.setPointerCapture(pointer);
    point(e);
  };
  knob.onpointermove=e=>{if(e.pointerId===pointer)point(e);};
  knob.onpointerup=knob.onpointercancel=knob.onlostpointercapture=e=>{
    if(e.pointerId===pointer)pointer=null;
  };
  knob.onkeydown=e=>{
    const values={ArrowLeft:setting-1,ArrowDown:setting-1,ArrowRight:setting+1,ArrowUp:setting+1,Home:0,End:100};
    if(!Object.hasOwn(values,e.key))return;
    e.preventDefault();
    turn(values[e.key]);
    sound('click',.08);
  };
  $('acceptScan').onclick=()=>{audio();if(dispatch('puzzle',{value:setting}))sound('scanner',.3);};
  turn(0);
}
if(a.kind==='seal')for(const b of document.querySelectorAll('[data-stamp]'))b.onclick=()=>{audio();if(dispatch('puzzle',{slot:Number(b.dataset.stamp)}))sound('stamp',.3);};
if(a.kind==='collate'){for(const b of document.querySelectorAll('[data-page]')){const pick=()=>{heldPaper=b.dataset.page;document.querySelectorAll('[data-page]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('collateHint').textContent='HOLDING PAGE '+heldPaper;sound('note-lift',.4);};b.onclick=()=>{pick();$('collateTray').focus({preventScroll:true});};
b.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const pages=[...document.querySelectorAll('[data-page]')];
  const direction=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
  pages[(pages.indexOf(b)+direction+pages.length)%pages.length]?.focus({preventScroll:true});
};
b.ondragstart=e=>{pick();e.dataTransfer.setData('text/plain',heldPaper);};}const put=value=>{audio();if(dispatch('puzzle',{page:Number(value)})){heldPaper=null;sound('note-file',.42);}};drop($('collateTray'),put);$('collateTray').onclick=()=>put(heldPaper);}
if(a.kind==='compare')for(const b of document.querySelectorAll('[data-compare]'))b.onclick=()=>{audio();if(dispatch('puzzle',{row:Number(b.dataset.compare)}))sound('stamp',.2);};
if(a.kind==='blot')for(const b of document.querySelectorAll('[data-scrap]'))b.onclick=()=>{audio();if(dispatch('puzzle',{spot:Number(b.dataset.scrap)}))sound('paper',.35);};
if(a.kind==='pulse'){$('confirmPresence').onclick=()=>{audio();if(dispatch('puzzle',{}))sound('receipt',.25);};$('confirmPresence').onkeydown=e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat){audio();if(dispatch('puzzle',{}))sound('receipt',.25);}}};$('confirmPresence').onkeyup=e=>{if(e.code==='Space'||e.code==='Enter')e.preventDefault();};}
if(a.kind==='pulse')$('confirmPresence').focus({preventScroll:true});metrics();}

function renderActivity(){const a=B.progress(s);if(!a)return;if(a.office){renderOfficePuzzle(a);return;}let html='<div class="activity-box"><h3>'+(a.title?esc(a.title):a.kind==='copier'?'Make copies of the research':a.kind==='scroll'?'Public-comments door':a.kind==='stamp'?'Publication receipt':a.kind==='phone'?'Committee hearing queue':a.kind==='type'?'Exact-copy desk':a.kind==='key'?'Copy receipt register':a.kind==='verify'?'Record verification':'FDA inspection schedule')+'</h3>';
if(a.kind==='copier'){html+='<p>Copy the research reports for the next desk. Keep each finding with what the study could not answer.</p><div class="activity-count" id="copyCount">'+a.count+' / '+a.total+' copies ready</div><div class="meter"><i id="activityFill"></i></div>'+(a.count<a.total?'<div id="researchPaper" class="copy-paper" draggable="true" role="button" tabindex="0" aria-label="Pick up research record">'+paperText(a.count)+'</div><div id="scanner" class="scanner" role="button" tabindex="0" aria-label="Place research record on scanner"><span id="scannerState">SLOW SCANNER / FEED ONE RECORD</span></div><button class="action-button" id="feedCopy">FEED ONE RECORD</button><p class="source-note">'+(a.count>=4?'Copy '+(a.count+1)+' of '+a.total+'. The study’s limits go on this copy too.':'Drag the paper across the scanner, or pick it up and place it using the keyboard.')+'</p>':'<p>Packet copies ready. The findings and limitations can now support the proposed requirement.</p>');}
if(a.kind==='scroll')html+='<p>6,842 comments are waiting. Move through the packets, then examine the problems people raised.</p><div class="activity-count" id="docketCount"></div><div class="meter"><i id="activityFill"></i></div><button class="action-button" id="openDocket">'+(B.ready(s)?'READ THE PUBLIC COMMENTS AGAIN':'OPEN THE PUBLIC COMMENTS')+'</button>';
if(a.kind==='stamp')html+='<p>'+(s.story.node==='proposal'?'Stamp the draft and its research reports. Next: let people comment.':'Stamp the final rule and its reasons. It takes effect in 30 days. Companies must meet it in '+s.story.case.plan.deadline+' months.')+'</p><button id="publishStamp" class="press-stamp">PRESS AND HOLD<br>PUBLICATION RECEIPT</button><div class="meter"><i id="activityFill"></i></div><div id="stampCount" class="activity-count"></div>';
if(a.kind==='phone')html+='<p>Congress wants to know whether FDA can carry out the plan. Pick up the phone. The committee can ask questions; it cannot change the rule by holding a hearing.</p><button id="pickupPhone" class="phone">'+(a.started?'COMMITTEE CLERK / HOLDING':'PICK UP THE COMMITTEE LINE')+'</button><div class="meter"><i id="activityFill"></i></div><div class="activity-count" id="phoneState"></div>';
if(a.kind==='schedule')html+='<p>Select an inspection card. Then select THIS ROUND or NEXT ROUND to put it on the schedule.</p><p>FDA must put every inspection on its schedule. This round has room for '+a.capacity+' assignment(s). Put the rest in the next round.</p><div id="staffCards">'+staffTitles.slice(0,a.total).map((t,i)=>'<button class="staff-card" id="staff-'+i+'" draggable="true" aria-pressed="false" data-staff="'+i+'">'+esc(t)+'<small>'+((a.assigned||{})[i]==='current'?'THIS ROUND':(a.assigned||{})[i]==='next'?'NEXT ROUND':'UNASSIGNED')+'</small></button>').join('')+'</div><div class="staff-trays"><button class="staff-tray" id="staffCurrent">THIS ROUND<small id="currentCount"></small></button><button class="staff-tray" id="staffNext">NEXT ROUND<small id="nextCount"></small></button></div>';
if(a.kind==='type')html+='<p>Copy this note for the '+esc((s.redTapeEvent?({scope:'staffing explanation',implementation:'court response',inspection:'final inspection instructions'})[s.redTapeEvent.id]:({scope:'draft rule',coverage:'changed draft',renewedReview:'new public comments',hearing:'committee hearing',funds:'spending check',records:'company report'})[s.story.node])||'current file')+'. Match its spelling, capitals and punctuation.</p><blockquote class="copy-target">'+esc(a.lines[a.count%a.lines.length])+'</blockquote><label for="exactCopy">Type the notice exactly</label><textarea id="exactCopy" aria-describedby="copyFeedback" rows="5" spellcheck="false" autocomplete="off"></textarea><div id="copyFeedback" class="copy-feedback" role="status"></div><button id="submitCopy" class="action-button">FILE THIS COPY</button><p id="fussyProgress" aria-live="polite"></p>';
if(a.kind==='key')html+='<p>Every copy needs a receipt. Press C once for each one. Yes, every copy.</p><button id="copyKey" class="press-stamp">PRESS C<br>COPY RECEIPT</button><button id="tapReceipt" class="action-button">RECORD ONE RECEIPT</button><p id="fussyProgress" aria-live="polite"></p>';
if(a.kind==='verify'){const target=a.code+'-'+(a.count+1);html+='<p>Match each copy to the number shown below. Every copy needs its own stamp.</p><p>Match record <strong>'+esc(target)+'</strong></p><div class="verification-grid">'+Array.from({length:6},(_,i)=>'<button class="record-stamp" data-slot="'+i+'">'+esc(i===(a.offset+a.count)%6?target:a.code+'-'+(a.count+2+i))+'</button>').join('')+'</div><p id="fussyProgress" aria-live="polite"></p>';}
html+='</div>';$('activity').innerHTML=html;if(a.context){const p=document.createElement('p');p.className='machine-purpose';p.innerHTML=teach(a.context);$('activity').firstElementChild.querySelector('h3').after(p);}for(const el of $('activity').querySelectorAll('h3,p')){if(!el.querySelector('*'))el.innerHTML=teach(el.textContent);}
if(a.kind==='type'){const key=a.key+':'+a.count;$('exactCopy').value=s.copyDrafts?.[key]||'';$('exactCopy').oninput=e=>{s.copyDrafts={...s.copyDrafts,[key]:e.target.value};dirty=true;e.target.removeAttribute('aria-invalid');$('copyFeedback').replaceChildren();};$('submitCopy').onclick=()=>{audio();const typed=$('exactCopy').value,expected=a.lines[a.count%a.lines.length],result=window.CopyCheck.check(expected,typed);if(dispatch('type',{text:typed})){sound('paper');$('exactCopy')?.focus({preventScroll:true});}else if(!result.ok&&$('copyFeedback')){const mark=text=>esc(text.slice(0,result.index))+'<mark>'+esc(text[result.index]??'∅')+'</mark>'+esc(text.slice(result.index+1));$('exactCopy').setAttribute('aria-invalid','true');$('copyFeedback').innerHTML='<p>'+esc(result.message)+'</p><div><b>Original</b><span>'+mark(expected)+'</span><b>Your copy</b><span>'+mark(typed)+'</span></div>';$('exactCopy').focus({preventScroll:true});}};}

if(a.kind==='key'){$('copyKey').onkeydown=e=>{if(e.key.toLowerCase()==='c'){e.preventDefault();if(!e.repeat){audio();dispatch('key',{letter:e.key,repeat:e.repeat},true);sound('click',.15);}}};$('tapReceipt').onclick=()=>{audio();dispatch('key',{letter:'c'},true);sound('click',.15);};}
if(a.kind==='verify')document.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{audio();if(dispatch('verify',{slot:Number(b.dataset.slot)}))sound('stamp',.2);});
if(a.kind==='copier'&&a.count<a.total){const paper=$('researchPaper'),scanner=$('scanner');paper.ondragstart=e=>{e.dataTransfer.setData('text/plain','research-paper');paper.classList.add('dragging');heldPaper='research-paper';sound('paper');};paper.ondragend=()=>paper.classList.remove('dragging');paper.onclick=()=>{heldPaper='research-paper';paper.classList.add('dragging');sound('paper');};paper.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();paper.click();}};drop(scanner,()=>feedCopy());scanner.onclick=()=>{if(heldPaper)feedCopy();else notice('Pick up the research record first.');};scanner.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();scanner.click();}};$('feedCopy').onclick=feedCopy;
let touch=null;paper.onpointerdown=e=>{if(e.pointerType!=='touch')return;touch={x:e.clientX,y:e.clientY};paper.setPointerCapture(e.pointerId);};paper.onpointermove=e=>{if(!touch)return;paper.style.transform='translate('+(e.clientX-touch.x)+'px,'+(e.clientY-touch.y)+'px) rotate(-2deg)';};paper.onpointerup=e=>{if(!touch)return;const r=scanner.getBoundingClientRect();if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)feedCopy();else paper.style.transform='';touch=null;};}
if(a.kind==='scroll')$('openDocket').onclick=openDocket;
if(a.kind==='stamp'){const b=$('publishStamp');b.onpointerdown=e=>{audio();stampHeld=true;b.setPointerCapture(e.pointerId);b.classList.add('pressing');};b.onpointerup=b.onpointercancel=()=>{stampHeld=false;b.classList.remove('pressing');};b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();audio();stampHeld=true;b.classList.add('pressing');}};b.onkeyup=e=>{if(e.key===' '||e.key==='Enter'){stampHeld=false;b.classList.remove('pressing');}};b.onblur=()=>{stampHeld=false;b.classList.remove('pressing');};}
if(a.kind==='phone')$('pickupPhone').onclick=()=>{audio();if(!a.started){sound('ring',.2);dispatch('pickup');}};
if(a.kind==='schedule'){for(const el of document.querySelectorAll('[data-staff]')){const hold=()=>{heldPaper=el.dataset.staff;document.querySelectorAll('[data-staff]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));sound('paper');};el.onclick=hold;el.ondragstart=e=>{hold();e.dataTransfer.setData('text/plain',heldPaper);};}for(const [id,tray]of [['staffCurrent','current'],['staffNext','next']]){drop($(id),value=>schedule(value,tray));$(id).onclick=()=>{if(heldPaper===null)return notice('Pick an assignment, then place it in this round or the next.');schedule(heldPaper,tray);};}}
}
function feedCopy(){audio();heldPaper=null;const result=dispatch('copy');if(result)sound('scanner',.4);}
function schedule(id,tray){audio();heldPaper=null;if(dispatch('schedule',{id:Number(id),tray}))sound('paper',.3);}
function drop(el,fn){el.ondragover=e=>{e.preventDefault();el.classList.add('over');};el.ondragleave=()=>el.classList.remove('over');el.ondrop=e=>{e.preventDefault();el.classList.remove('over');fn(e.dataTransfer.getData('text/plain'));};}
function syncRedTape(){const a=B.progress(s),finished=B.workReady(s),reading=B.reading(s);let moment='';if(!s.pendingRecap&&!['entrance','end'].includes(s.story.node)){if(s.redTapeEvent)moment='return:'+s.redTapeEvent.id;else if(s.mode==='queue')moment='queue:'+s.story.node;else if(!finished&&a&&(a.audit||['blot','pulse','clock','copier','scroll','stamp','phone'].includes(a.kind)))moment='machine:'+a.key;else if(finished&&reading.elapsedMs<reading.requiredMs)moment='hold:'+reading.key;}if(moment===redTapeSignature)return;redTapeSignature=moment;const draw=window.OfficePuzzles.draw;if(!moment||!s.redTapeEvent&&draw(s,'red-tape-show:'+moment,0,99)>=72){delete document.body.dataset.redTape;return;}const inks=['148,40,34','174,55,43','132,36,40','163,61,45'],ink=inks[draw(s,'red-tape-ink:'+moment,0,inks.length-1)],wash=(draw(s,'red-tape-wash:'+moment,4,8)/100).toFixed(2),edge=(draw(s,'red-tape-edge:'+moment,65,90)/100).toFixed(2);document.body.dataset.redTape=moment;document.body.style.setProperty('--red-tape-wash','rgba('+ink+','+wash+')');document.body.style.setProperty('--red-tape-edge','rgba('+ink+','+edge+')');document.body.style.setProperty('--red-tape-angle',draw(s,'red-tape-angle:'+moment,-4,4)+'deg');}
function metrics(){if(B.progress(s)?.kind==='chaos')window.ChaosUI.sync(s,chaosApi());scheduleTaskAdvance();syncRedTape();if(C.isCard(s)||s.story.node==='entrance')return;const allReady=B.ready(s),read=B.reading(s);for(const el of document.querySelectorAll('#choices button,#fundingContinue,#paymentTray'))el.disabled=!allReady;if(s.queue){const total=s.queue.totalMs||Math.max(s.queue.remainingMs,1800);$('queueFill').style.width=(100-s.queue.remainingMs/total*100)+'%';}const a=B.progress(s);if(!a)return;const ready=B.workReady(s);if(a.kind==='signal'&&$('signalLaptop')){const distance=Math.abs((a.position||0)-a.target)+Math.abs((a.angleValue||0)-a.angle)*2,bars=distance<12?4:distance<24?3:distance<45?2:distance<75?1:0;$('signalLaptop').style.transform='translateY('+(-(a.position||0)*.4)+'px) rotate('+(a.angleValue||0)+'deg)';[...$('signalBars').children].forEach((el,i)=>el.classList.toggle('lit',i<bars));$('signalStatus').textContent=Math.abs((a.position||0)-a.target)<=5&&Math.abs((a.angleValue||0)-a.angle)<=4?'Uploading… '+Math.floor((a.held||0)/a.requiredMs*100)+'%':bars?'Weak signal. Keep adjusting.':'No connection';}if(a.office){if($('effectiveClock')){const seconds=Math.ceil(Math.max(0,a.durationMs-(a.elapsed||0))/1000),time=(86400-seconds)%86400;$('effectiveClock').textContent=[Math.floor(time/3600),Math.floor(time/60)%60,time%60].map(x=>String(x).padStart(2,'0')).join(':');$('effectiveClockStatus').textContent=ready?'THE RULE IS NOW IN EFFECT':'NOT IN EFFECT YET';$('effectiveClock').closest('.midnight-clock').classList.toggle('effective',ready);if(started&&seconds!==lastClockSecond){lastClockSecond=seconds;sound('click',.12);}}if($('pulseLamp')){if(a.lit&&!lastPulseLit)sound('click',.14);lastPulseLit=!!a.lit;$('pulseLamp').classList.toggle('lit',!!a.lit);$('pulseMessage').textContent=a.lit?'CONFIRM NOW':'PLEASE WAIT';$('clockHand').style.transform='rotate('+(matchMedia('(prefers-reduced-motion: reduce)').matches?0:((a.elapsed||0)/(a.interval+a.windowMs)*360))+'deg)';}if($('machineCount'))$('machineCount').textContent=ready?'TASK COMPLETE':window.OfficePuzzles.countLabel(a);}if($('fussyProgress'))$('fussyProgress').textContent=ready?'All entries filed. Ready for the next step.':a.count+' / '+a.total+' entries filed';if(['type','key','verify'].includes(a.kind)){for(const el of document.querySelectorAll('#submitCopy,#tapReceipt,#copyKey,[data-slot]'))el.disabled=ready;}document.querySelectorAll('#choices button').forEach(b=>b.disabled=!allReady);
if(a.kind==='copier'){const fraction=a.count+(a.busyMs>0?1-a.busyMs/a.cycleMs:0);if($('activityFill'))$('activityFill').style.width=fraction/a.total*100+'%';if($('copyCount'))$('copyCount').textContent=a.count+' / '+a.total+' copies ready';if($('scanner'))$('scanner').classList.toggle('busy',a.busyMs>0);if($('scannerState'))$('scannerState').textContent=a.busyMs>0?'COPYING / PLEASE WAIT':'SLOW SCANNER / FEED ONE RECORD';if($('feedCopy'))$('feedCopy').disabled=a.busyMs>0;}
if(a.kind==='scroll'){if($('activityFill'))$('activityFill').style.width=Math.min(100,a.activeMs/a.requiredMs*100,read.requiredMs?read.elapsedMs/read.requiredMs*100:100)+'%';if($('docketCount'))$('docketCount').textContent=allReady?'Comments ready for FDA to evaluate':a.activeMs>0?'Comments moving to FDA’s review desk':'Comments waiting for FDA';$('scrollTime').textContent=allReady?'Ready to evaluate the evidence':a.activeMs>0?'Processing the comment packets…':'Comments waiting for FDA';$('scrollEnd').textContent=a.bottom?(allReady?'Packet end reached':'You reached the end. Scroll back through earlier comments while the clerk finishes.'):'More packets remain';$('scrollFill').style.width=Math.min(100,a.activeMs/a.requiredMs*100,read.requiredMs?read.elapsedMs/read.requiredMs*100:100)+'%';$('openReview').disabled=!allReady;$('docketDoor').classList.toggle('open',allReady);}
if(a.kind==='stamp'||a.kind==='phone'){if($('activityFill'))$('activityFill').style.width=(a.activeMs||0)/a.requiredMs*100+'%';if($('stampCount'))$('stampCount').textContent=ready?'Receipt recorded.':stampHeld?'Stamp pressure held…':'Hold the stamp until the receipt is recorded.';if($('phoneState'))$('phoneState').textContent=ready?'Clerk connected. FDA can now answer the committee.':a.started?'Holding for the clerk…':'Pick up to join the hearing queue.';if(ready&&stampHeld){stampHeld=false;$('publishStamp')?.classList.remove('pressing');sound('stamp',.4);}}
if(a.kind==='schedule'){const vals=Object.values(a.assigned||{});if($('currentCount'))$('currentCount').textContent=vals.filter(x=>x==='current').length+' / '+a.capacity+' SLOTS';if($('nextCount'))$('nextCount').textContent=vals.filter(x=>x==='next').length+' CARRIED FORWARD';}
}
function packets(){let out=[],base=1;for(const g of D.groups){for(let from=0;from<g.count;from+=(s.seed?B.draw(s,"packet-size",110,210):160)){const n=base+from,last=base+Math.min(g.count,from+(s.seed?B.draw(s,"packet-size",110,210):160))-1,r=D.record(n+Math.min(last-n,Math.floor(from/(s.seed?B.draw(s,"packet-size",110,210):160))%3));out.push({from:n,to:last,title:g.title,text:r.text,count:last-n+1,id:g.id});}base+=g.count;}return out;}
function openDocket(){audio();const a=B.progress(s);if(a?.kind!=='scroll')return;$('docketTitle').textContent=s.story.case.round>1?'Changed draft / earlier comments kept':'6,842 public comments';$('docketHelp').textContent='Scroll through the public comments. Then FDA evaluates the evidence and explains what it changes or keeps.';$('docketScroll').innerHTML=packets().map((p,i)=>'<article><small>PACKET '+(i+1)+' / COMMENTS '+String(p.from).padStart(6,'0')+'–'+String(p.to).padStart(6,'0')+'</small><h3>'+esc(p.title)+'</h3><p>'+esc(p.text)+'</p><div class="packet-count">'+p.count+' comment(s) kept. '+(p.id==='campaign'?'Identical campaign wording. This packet contains more copies.':'Photos, research or company work schedules kept with these comments.')+'</div></article>').join('')+'<article><small>END OF DOCKET PACKETS</small><h3>Next: evaluate the evidence.</h3><p>FDA must compare the research, people’s reports and company schedules. Sending more copies does not make a comment win.</p></article>';$('docketDialog').showModal();$('docketScroll').scrollTop=s.commentScrollPositions?.[a.key]||0;lastScroll=performance.now();lastScrollTop=$('docketScroll').scrollTop;metrics();$('docketScroll').focus();}
$('docketScroll').addEventListener('scroll',()=>{if(!$('docketDialog').open)return;const now=performance.now(),el=$('docketScroll'),delta=Math.abs(el.scrollTop-lastScrollTop);if(delta<1)return;const r=B.apply(s,'scroll',{ms:now-lastScroll,moved:true,visible:!document.hidden,active:document.hasFocus(),bottom:el.scrollTop+el.clientHeight>=el.scrollHeight-6});lastScroll=now;lastScrollTop=el.scrollTop;if(r.ok){const before=B.progress(s)?.key;s=r.s;s.commentScrollPositions={...s.commentScrollPositions,[before]:el.scrollTop};dirty=true;if(B.progress(s)?.kind==='signal'){$('docketDialog').close();s.resumeComments=true;render();$('signalLaptop')?.focus();}else metrics();}});$('closeDocket').onclick=()=>$('docketDialog').close();$('openReview').onclick=()=>{if(!B.ready(s))return;$('docketDialog').close();dispatch('resolve',{action:'continue'});};
$('rollButton').onclick=()=>{if(rolling||s.mode!=='travel')return;audio();rolling=true;$('rollButton').classList.add('rolling');$('rollButton').disabled=true;const v=new Uint32Array(1);crypto.getRandomValues(v);const value=v[0]%6+1;sound('latch',.25);setTimeout(()=>{rolling=false;$('rollButton').classList.remove('rolling');dispatch('roll',{value});},520);};
function record(){const q=L.summary(s.story),c=s.story.case;$('recordContent').innerHTML='<h2>CASE FILE</h2><div class="record-summary"><h3>Law Congress passed</h3><p>'+teach(q.law)+'</p><h3>'+esc(q.status)+'</h3><p>'+teach(q.requirement)+'</p><p>Public-comment rounds: '+q.rounds+'. Company-check results: '+(q.results.join(' → ')||'not established')+'.</p></div><h3>What FDA decided and why</h3>'+c.versions.map(v=>'<div class="record-entry"><b>'+teach(({'proposal':'Proposed regulation','research-return':'Research return','reviewed':'Reviewed proposal','final':'Final regulation','judicial-record-supplement':'FDA’s answer to the court','agency-amendment-after-record-return':'FDA’s change to the final rule'}[v.kind])||v.kind.replaceAll('-',' '))+'</b><br>'+teach(v.note||v.policy&&L.policy(v.policy)||'FDA kept its decision and reason.')+'</div>').join('')+'<h3>Steps and reasons for going back</h3>'+s.story.trail.map(t=>'<div class="record-entry"><b>'+teach(t.from==='funds'?'FDA: SPENDING CHECK':t.institution)+'</b><br>'+teach(t.changed)+'</div>').join('')+(s.redTapeHistory||[]).map(e=>'<div class="record-entry"><b>'+teach(e.title)+'</b><br>'+teach(e.why)+'<br>'+teach(e.changed)+'</div>').join('')+'<h3>Who checked the work</h3>'+c.checks.map(e=>'<p>'+teach(({executive:'President’s staff direction',committee:'CONGRESSIONAL OVERSIGHT',court:'Court review',appropriation:'APPROPRIATION',funds:'Spending check'})[e.kind]||e.kind)+': '+teach(e.note)+'</p>').join('')+(c.penalty?'<h3>ENFORCEMENT result</h3><p>'+esc(c.penalty.company)+': '+money(c.penalty.amount)+' / '+(c.penalty.paid?'paid to U.S. Treasury':'not yet paid')+'. '+c.penalty.records+' documented records, '+c.penalty.days+' day(s), '+money(c.penalty.rate)+' per record per day; cap '+money(c.penalty.cap)+'.</p>':'')+'<h3>Your explanations</h3><p>'+esc(c.notes?.law||'Not yet filed')+'</p><p>'+esc(c.notes?.change||'Not yet filed')+'</p><h3>Office tasks</h3>'+Object.entries(s.work).map(([key,w])=>'<p>'+esc(key==='effective-date-clock'?'Wait for the rule’s effective date':key.startsWith('return-work:')?'Repeated work after a return':key.startsWith('office-audit:')?'Additional processing':key.startsWith('office:')?'Office machine / '+({agency:'FDA assignment',research:'Research',scope:'Draft rule',measure:'Record checks',timing:'Deadline',finding:'Public evidence',glare:'Second study',coverage:'Changes to the draft',returned:'Revised proposal',renewedReview:'New comment review',hearing:'Hearing file',funds:'Spending check',implementation:'Preparation',inspection:'Inspection',records:'Missing report',correction:'Company correction',followUp:'Follow-up'})[key.split(':')[1]]:key.startsWith('desktop:')?'Overlapping desktop problems':key.startsWith('window:')?'Portal window':key.includes(':tabs')?'Closing obsolete tabs':key.startsWith('research:')?'Research copies':key.startsWith('comments:')?'Public comments':key.startsWith('phone:')?'Committee hearing queue':key.startsWith('schedule:')?'FDA inspection schedule':key.startsWith('desk:')?'Copy desk':key.startsWith('stamp:proposal')?'Proposed-rule publication':'Final-rule publication')+': '+(w.count!=null?w.count+(key.startsWith('research:')?' research copies':' register entries'):w.assigned?Object.keys(w.assigned).length+' assignments scheduled':(w.done?'completed':w.activeMs?'work saved':'pending'))+'</p>').join('');$('record').showModal();sound('paper',.2);}
$('stageCard').addEventListener('pointerdown',e=>{if(s.edition===2&&e.target.closest('button:disabled')){const r=B.apply(s,'impatient');const before=B.progress(s)?.key;s=r.s;if(B.progress(s)?.key!==before){render();notice('The machine received repeated commands. It needs another confirmation.');}save();}},true);
$('recordButton').onclick=record;$('closeRecord').onclick=()=>$('record').close();let armed=false;$('newBoard').onclick=()=>{if(!armed){armed=true;$('newBoard').textContent='PLAY AGAIN?';setTimeout(()=>{armed=false;$('newBoard').textContent='PLAY AGAIN';},4000);return;}armed=false;completionReported=false;sessionActive=true;resumeSave=null;try{sessionStorage.setItem(KEY+':active','1');}catch{}s=requireFinalOrder({...B.initial(undefined,2),officeEdition:1,oneSorter:true,variedRun:true});s.cardsVersion=1;stampHeld=false;heldPaper=null;$('newBoard').textContent='PLAY AGAIN';save();render();};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};$('secret').onclick=()=>{$('egg').hidden=!$('egg').hidden;sound('latch',.2);};
function frame(now){if(last&&now-last<80){requestAnimationFrame(frame);return;}const ms=Math.min(250,now-last||0);last=now;
if(s.milestoneHold>0){
  if(!document.hidden&&document.hasFocus()){
    s.milestoneHold=Math.max(0,s.milestoneHold-ms);
    dirty=true;
  }
  syncMilestoneHold();
  requestAnimationFrame(frame);
  return;
}
const previous=s,oldCount=B.progress(s)?.count,oldMode=s.mode,why=$('stageWhy').getBoundingClientRect(),learningVisible=Math.min(why.bottom,innerHeight)-Math.max(why.top,0)>=Math.min(why.height,innerHeight)*.75,r=B.apply(s,'tick',{ms,visible:!document.hidden,active:document.hasFocus()&&!$('record').open&&!$('docketDialog').open,held:stampHeld,learningVisible});if(r.s!==s){s=r.s;dirty=true;if(oldMode!==s.mode){render();sound('receipt',.25);}else if(B.progress(previous)?.key!==B.progress(s)?.key||oldCount!==B.progress(s)?.count&&B.progress(s)?.kind!=='chaos'){render();sound('printer',.25);}else metrics();}requestAnimationFrame(frame);}requestAnimationFrame(frame);document.addEventListener('visibilitychange',()=>{stampHeld=false;if(started){try{const a=OfficeAudio.start();if(document.hidden)a.context.suspend();else a.context.resume();}catch{}}save();});window.addEventListener('blur',()=>stampHeld=false);window.addEventListener('pagehide',save);setInterval(()=>{if(dirty)save();},800);render();
})();
