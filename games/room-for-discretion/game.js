(async function(){'use strict';
const M=window.DiscretionCase,$=id=>document.getElementById(id);
const label=document.createElement('p');
label.setAttribute('role','status');
$('fileButton').before(label);
const {gameProgress}=await import('../../game-progress.js?v=shared-progress');
const progress=gameProgress('room-for-discretion',{guest:new URLSearchParams(location.search).get('guest')==='1',label});
const restored=await progress.ready;
const guest=!progress.account;
let s=M.initial(),saved=null,correct=false,locked=false,triangleSelected=null;
const key=()=>progress.account?'rfd-account-v1:'+progress.account:'rfd-guest-v1';
function load(){if(M.validate(restored)){saved=M.restore(restored);return;}try{const v=JSON.parse(localStorage.getItem(key()));saved=M.restore(v);}catch{}}
function save(){
 if(!s.started&&!s.basics)return;
 const routes=B.completedRoutes(s,new Date().toISOString());
 const earned=Object.keys(routes).some(route=>!s.completedRoutes?.[route]);
 s.completedRoutes=routes;
 try{localStorage.setItem(key(),JSON.stringify(s));}catch{}progress.save(s,earned||s.complete===true);}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const terms=['JUDICIAL REVIEW','AGENDA','CONGRESSIONAL OVERSIGHT','DISCRETIONARY AUTHORITY','DELEGATED AUTHORITY','COMPLIANCE MONITORING','FEDERAL BUREAUCRACY','POLITICAL PATRONAGE','POWER OF THE PURSE','PROPOSED RULE','PUBLIC COMMENTS','ISSUE NETWORK','IRON TRIANGLE','CIVIL SERVICE','MERIT SYSTEM','IMPLEMENTATION','APPROPRIATION','AUTHORIZATION','RULEMAKING','REGULATION','ENFORCEMENT','FINE'];
const termPattern=new RegExp('\\b('+[...terms,'REGULATIONS','DEPARTMENTS','DEPARTMENT','AGENCIES','AGENCY','COMMISSIONS','COMMISSION','GOVERNMENT CORPORATIONS','GOVERNMENT CORPORATION'].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi');
function teach(text){const raw=String(text??'');let out='',last=0;for(const match of raw.matchAll(termPattern)){out+=esc(raw.slice(last,match.index))+'<strong>'+esc(match[0].toUpperCase())+'</strong>';last=match.index+match[0].length;}return out+esc(raw.slice(last));}

let audio;
function startAudio(){
 try{
  if(!audio)audio=window.createOfficeSound(new (window.AudioContext||window.webkitAudioContext)());
  if(audio.ctx.state==='suspended')audio.ctx.resume().catch(()=>{});
 }catch{} // Silent play remains possible if the browser blocks Web Audio.
}
function cue(kind){if(!audio)return;const {ctx,master,buf}=audio,t=ctx.currentTime;if(kind==='paper'||kind==='step'){const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=buf;f.type=kind==='paper'?'highpass':'lowpass';f.frequency.value=kind==='paper'?1800:230;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);n.connect(f).connect(g).connect(master);n.start(t);n.stop(t+.18);return;}const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind==='door'?'triangle':'sine';o.frequency.setValueAtTime(kind==='door'?170:kind==='wrong'?160:570,t);o.frequency.exponentialRampToValueAtTime(kind==='door'?85:kind==='wrong'?120:760,t+.15);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(master);o.start();o.stop(t+.32);}
const assets='games/room-for-discretion/assets/';
const alt={
 directory:'A clerk points through a maze of offices and stairways.',
 retest:'Researchers compare a package with an online listing.',
 press:'Clerks collect pages from an enormous printing press.',
 correction:'Inspectors check the corrected product listing.',
 water:'A committee hears testimony about the water program.',mailroom:'A surreal mailroom swallowed by enormous parcel and paper stacks.',budget:'A tiny budget clerk amid huge ledgers, bent cabinets and paper tape.',legal:'Tiny agency lawyers dwarfed by monstrous law books and paperwork.','hall-long':'A long ink-drawn government hallway, with office doors stretching into the distance.','hall-near':'Further down the comic hallway, an FDA office door comes into view on the right.',hall:'An impossible ink-drawn government hallway with doors and towering files.',personnel:'A cartoon personnel clerk and applicants dwarfed by paper files.',lab:'Comic agency researchers examining product packages and evidence.',publication:'A comic printing room with staff preparing the rule.',public:'A public-comment counter crowded with letters and people.',company:'Comic company staff updating products and their online information.',hearing:'A diverse congressional committee of exaggerated ink-drawn characters facing a witness microphone.',president:'An agency leader receiving directions in a comic executive office.',inspection:'Comic inspectors comparing packages, product records and a final requirement.',triangle:'Three regular policy partners meeting among mountains of records.',meeting:'A diverse group of comic characters debating around a conference table.',court:'A comic court clerk and judge examining the legal case file.'};
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function picture(art,animateRoom=false){
 const image=$('roomArt'),url=assets+art+'.webp';
 if(image.getAttribute('src')===url)return;
 image.parentElement.querySelector('.outgoing-room')?.remove();

 let outgoing;
 if(animateRoom&&!reducedMotion()&&image.complete&&image.naturalWidth){
  const frame=getComputedStyle(image);
  outgoing=image.cloneNode(false);
  outgoing.removeAttribute('id');
  outgoing.className='outgoing-room';
  outgoing.alt='';
  outgoing.setAttribute('aria-hidden','true');
  outgoing.style.transform=frame.transform;
  outgoing.style.transformOrigin=frame.transformOrigin;
  image.after(outgoing);
 }
 image.style.transform='';
 image.src=url;
 image.alt=alt[art]||alt.hall;
 if(outgoing){
  image.decode().then(()=>{
   if(!outgoing.isConnected)return;
   const animation=outgoing.animate([{opacity:1},{opacity:0}],{duration:280,easing:'ease-out',fill:'forwards'});
   animation.finished.then(()=>outgoing.remove(),()=>outgoing.remove());
  },()=>outgoing.remove());
 }
}

function preload(){const q=M.question(s);if(!q)return;const chosen=M.choose(s,q.options.findIndex(o=>o.ok)).state,next=M.scene(q.recall?chosen:M.advance(chosen));if(next){const img=new Image();img.src=assets+next.art+'.webp';}}

const R=window.DiscretionRooms;
function setView(r,close){const v=R.view(r);$('roomArt').style.transformOrigin=(v.x||50)+'% '+(v.y||50)+'%';$('roomArt').style.transform=close?'scale('+(v.zoom||1)+')':'scale(1)';}
// Each short action runs inside the scene, behind the question and buttons.
const actions={
 personnel:'resume',mailroom:'parcel',directory:'folder',legal:'folder',
 lab:'lens',retest:'lens',publication:'sheet',press:'sheet',public:'letter',
 hearing:'mic',water:'mic',budget:'ledger',president:'folder',company:'parcel',
 inspection:'scanner',correction:'scanner',triangle:'partners',meeting:'network',court:'verdict'
};
function illustrate(art){
 const layer=$('officeAction');
 if(layer.dataset.art===art)return;
 layer.dataset.art=art;
 layer.replaceChildren();
 if(!actions[art]||reducedMotion())return;
 const prop=document.createElement('span');
 prop.className=actions[art];
 layer.append(prop);
}
// One accessible action, illustrated as a prop. The surrounding scene also accepts a tap.
const props={
 folder:'<path fill="#deb04e" d="M8 58 6 15l29-2 7 7 39-1-3 41Z"/><path fill="#fff8df" d="M15 39 18 7l54 4-3 38Z"/><path d="m28 16 33 3m-34 4 24 2"/><path fill="#f8cb64" d="m8 59 7-28 70-3-7 32Z"/>',
 lens:'<path stroke-width="12" d="M53 40 75 60"/><path stroke="#edba4f" stroke-width="6" d="M53 40 75 60"/><circle cx="36" cy="28" r="23" fill="#ffd477"/><circle cx="36" cy="28" r="17" fill="#fff9e9"/><path d="M24 29q1-10 11-12"/>',
 letter:'<path fill="#fff6da" d="m6 13 76-3 2 46-76 2Z"/><path d="m9 56 28-26m46 25L54 29"/><path fill="#f6cb6d" d="M6 13 44 41 82 10Z"/><circle cx="44" cy="39" r="7" fill="#a63827"/>',
 notebook:'<path fill="#f7c55d" d="m17 6 58 2-3 54-58-2Z"/><path fill="#fff6dd" d="M22 4 78 6 75 56 20 54Z"/><path d="M14 14h12m-13 12h12M12 38h12M11 49h12m9-30 36 1m-36 7 32 1m-32 7 28 1"/><path stroke="#a63827" d="m47 44 5 5 14-11"/>'
};
function markAction(button,art,final=false){
 const icon=final?'notebook':({lens:'lens',scanner:'lens',letter:'letter',sheet:'letter',ledger:'notebook',parcel:'letter'})[actions[art]]||'folder';
 const caption=button.textContent;
 button.innerHTML='<svg aria-hidden="true" viewBox="0 0 96 72" fill="none" stroke="#28251e" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+props[icon]+'<circle fill="#ffe09a" cx="77" cy="52" r="14"/><path d="M70 52h14m-6-6 6 6-6 6"/></svg><span>'+esc(caption)+'</span>';
}
document.querySelector('.art-wrap').addEventListener('click',event=>{
 if(event.target.closest('button')||event.detail>1||$('responseArea').hidden)return;
 $('responses').querySelector('.travel-next')?.click();
});
function render(animateRoom=false){

 for(const id of ['trianglePuzzle','titleScreen','directory','certificate','finalDesk','exhibit'])$(id).hidden=true;
 locked=false;
 $('fileButton').hidden=false;
 $('feedback').textContent='';
 $('doorArea').replaceChildren();
 $('doorArea').className='';
 $('responses').replaceChildren();
 $('speech').className='speech';
 document.body.className='';
 updateProgress();
 if(s.complete||s.index===M.rooms.length){illustrate('');audio?.scene(null);}
 if(s.complete){renderCertificate();return;}
 if(s.index===M.rooms.length){renderFinal();return;}

 const room=M.scene(s),question=M.question(s);
 correct=s.solved.includes(room.id);
 document.body.classList.add('room-'+room.art);
 if(question.adaptive)document.body.classList.add('recheck-scene');
 if(room.kind==='doors')document.body.classList.add('door-scene');
 audio?.scene(room.art);
 picture(room.art,animateRoom);
 illustrate(room.art);
 setView(room,room.kind!=='doors');
 $('conceptNote').hidden=true;
 $('chapter').textContent=room.wing;
 $('speech').hidden=false;
 $('speaker').textContent=room.speaker;
 $('speechText').innerHTML=teach(question.line);
 $('responseArea').hidden=false;
 if(!question.recall)renderExhibit(room.exhibit);
 if(correct){
  const answer=room.options.find(option=>option.label===s.answers[room.id])||room.options.find(option=>option.ok);
  showResult(true,answer.reply);
 }else renderOptions();
 preload();
}
function renderOptions(){
 const current=M.rooms[s.index],q=M.question(s);if(!q.recall&&current.kind==='triangle'&&(!s.triangleChecked||!M.triangleCorrect(s))){renderTriangle();return;}if(!q.recall&&current.kind==='triangle')$('speechText').textContent='These partners keep exchanging information and support. What is their relationship called?';
 audio?.talk(current.speaker,$('speechText').textContent);
 const r=M.rooms[s.index],doors=r.kind==='doors'&&!q.recall,target=doors?$('doorArea'):$('responses');target.replaceChildren();
 for(const [position,o]of M.options(s).entries()){
  const b=document.createElement('button');b.type='button';b.dataset.option=o.id;b.onclick=()=>{if(doors)cue('door');pick(o.id);};
  if(doors){const label=document.createElement('span');label.className='door-lettering';label.innerHTML=teach(o.label.replace('A private water company’s board','Water company').replace('The campaign office','Campaign office'));label.style.setProperty('--door-position',position);$('doorArea').append(label);b.className='gold-hotspot office-knob';b.style.setProperty('--door-position',position);b.setAttribute('aria-label','Open '+o.label);b.innerHTML='<span class="sr-only">'+esc(o.label)+'</span>';}
  else b.innerHTML=teach(o.label);
  target.append(b);
 }
 if(doors)$('responses').replaceChildren();
}

function renderTriangle(){
 if(M.triangleCorrect(s)){
  s={...s,triangleChecked:true};
  save();
  cue('right');
  $('trianglePuzzle').hidden=true;
  $('responseArea').hidden=false;
  renderOptions();
  $('speechText').focus({preventScroll:true});
  return;
 }
 if($('trianglePuzzle').hidden)audio?.talk(M.rooms[s.index].speaker,$('speechText').textContent);
 const el=$('trianglePuzzle');el.hidden=false;$('responseArea').hidden=true;$('exhibit').hidden=true;
 el.innerHTML='<svg class="triangle-path" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M500 40 L180 170 L820 170 Z"/></svg><div class="triangle-bank" aria-label="Policy partners"></div><p id="triangleStatus" role="status">Choose a partner, then a place. You can also drag.</p>';
 const bank=el.querySelector('.triangle-bank');
 M.triangleMembers.forEach((member,id)=>{const b=document.createElement('button');b.type='button';b.className='partner-slip';b.innerHTML=teach(member.label);b.draggable=true;b.disabled=(s.triangleSlots||[]).includes(id);b.setAttribute('aria-pressed',String(triangleSelected===id));b.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));b.onclick=()=>{triangleSelected=id;renderTriangle();$('triangleStatus').textContent='Now choose where '+member.label+' belongs.';};bank.append(b);});
 M.triangleMembers.forEach((member,slot)=>{const b=document.createElement('button'),id=s.triangleSlots?.[slot];b.type='button';b.className='partner-seat seat-'+slot;b.setAttribute('aria-label',member.role);b.innerHTML='<span>'+teach(member.role)+'</span><strong>'+((id===null||id===undefined)?'Place a partner here':teach(M.triangleMembers[id].label))+'</strong>';b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();seat(Number(e.dataTransfer.getData('text/plain')),slot);};b.onclick=()=>{if(triangleSelected!==null)seat(triangleSelected,slot);else if(id!==null&&id!==undefined){s={...s,triangleSlots:[...s.triangleSlots],triangleChecked:false};s.triangleSlots[slot]=null;save();renderTriangle();}};el.append(b);});
 function seat(id,slot){startAudio();s=M.placeTriangle(s,id,slot);triangleSelected=null;save();cue('paper');renderTriangle();}
 if(s.triangleSlots?.length===3&&s.triangleSlots.every(id=>id!=null)){
  cue('wrong');
  $('triangleStatus').textContent='Check each partner’s role. Tap a seated partner to move it.';
 }

}

function pick(id){if(locked||correct)return;startAudio();const before=s,result=M.choose(s,id);s=result.state;save();cue(result.ok?'right':'wrong');showResult(result.ok,result.reply,result,M.scene(before));}
const taskLabels={
 staff:'Review the hiring decision',
 organization:'Identify the federal offices',
 research:'Examine the packaging study',
 comments:'Review the shop owner’s evidence',
 final:'Review the final requirement',
 dates:'Check who does what',
 testimony:'Review FDA’s backlog',
 hearingLimit:'Check the committee’s recommendation',
 funding:'Check what Congress funded',
 inspection:'Check the final rule',
 finding:'Respond to the inspector’s finding',
 correction:'Check the company’s fix',
 triangle:'Match the policy partners',
 court:'Review the company’s challenge'
};

function showResult(ok,reply,meta={},current=M.scene(s)){
 updateRoute();
 const room=M.rooms[s.index];

 correct=ok;
 $('speech').classList.toggle('correct',ok);
 $('speech').classList.toggle('wrong',!ok);
 $('feedback').innerHTML=teach(reply);
 audio?.talk(current.speaker,reply,true);
 if(!ok)return;
 if(!reducedMotion()&&['personnel','court','correction'].includes(current.art)){
  const stamp=document.createElement('span');
  stamp.className='verdict';
  $('officeAction').replaceChildren(stamp);
 }

 if(current.kind==='doors'){
  $('doorArea').classList.add('answered');
  $('doorArea').querySelector('[data-option="'+room.options.findIndex(o=>o.ok)+'"]')?.classList.add('chosen');
  $('doorArea').querySelectorAll('button').forEach(button=>button.disabled=true);
 }
 const nextState=meta.recall?s:M.advance(s),next=M.scene(nextState);
 const moving=next&&current.art!==next.art;
 const button=document.createElement('button');
 button.className='travel-next';
 const nextQuestion=M.question(nextState);
 if(!next)button.textContent='Open the case notebook';
 else if(moving)button.textContent=R.view(next).name+' →';
 else button.textContent=(!nextQuestion.recall&&taskLabels[next.id])||'Next task';
 button.onclick=()=>{
  if(locked)return;
  locked=true;
  startAudio();
  s=nextState;
  save();
  if(moving)cue('step');
  render(moving);
  const target=next?$('speechText'):$('finalDesk').querySelector('h2');
  target.focus({preventScroll:true});
 };
 markAction(button,current.art,!next);
 $('responses').replaceChildren(button);
 if(Object.hasOwn(meta,'recall'))button.focus({preventScroll:true});
}

function renderExhibit(kind){if(!kind)return;const el=$('exhibit');el.hidden=false;let html='';if(kind==='packages')html='<strong>Before → clearer information</strong><img class="package-evidence" src="'+assets+'packages.webp" alt="Two drawn vape packages: candy-like Puff Tarts on the left; plain NICOTINE VAPE, STRAWBERRY, BATCH V17 on the right."><p>Compare what the labels tell people. FDA must support its requirements with evidence.</p>';
if(kind==='organization')html='<strong>Different offices, different jobs</strong><p><b>Department:</b> broad responsibilities, such as HHS.</p><p><b>Agency:</b> a specialized job, such as FDA.</p><p><b>Commission:</b> often several leaders.</p><p><b>Government corporation:</b> a public service using business-like practices, such as USPS delivery.</p>';
if(kind==='final')html='<strong>Final rule in this case</strong><p>Show NICOTINE VAPE and the flavor. Match the store listing. Remove candy pictures.</p>';
if(kind==='workload')html='<strong>FDA review report</strong><table class="paper-table"><tr><th>Files waiting</th><td>240</td></tr><tr><th>Review capacity this round</th><td>160</td></tr><tr><th>Files carried forward</th><td>80</td></tr></table>';
if(kind==='inspection')html='<strong>Final requirement</strong><p>Package and online listing must clearly identify the nicotine product and flavor.</p><p>The compliance deadline has passed.</p>';
if(kind==='corrected')html='<strong>Follow-up check</strong><div class="package good">NICOTINE VAPE<br>Strawberry · Batch V17</div><p>The corrected listing now matches the checked package.</p>';
if(kind==='triangle')html='<strong>Three regular partners</strong><div class="mini-triangle"><span>Committee</span><b>↔</b><span>FDA</span><b>↔</b><span>Interest group</span></div><p>Different powers. Continuing relationships.</p>';
el.innerHTML=html;}
function updateRoute(){
 const el=$('routeRibbon');el.hidden=!s.started;document.documentElement.style.setProperty('--route-height',s.started?'44px':'0px');if(!s.started)return;
 const markers=window.DiscretionRoute.markers(s);$('routeMarkers').replaceChildren();for(const [i,m]of markers.entries()){const li=document.createElement('li');li.className='route-'+m.state;li.innerHTML='<span class="route-knot" aria-hidden="true"></span><span class="route-label">'+esc(m.label)+'</span>';if(m.state==='current')li.setAttribute('aria-current','step');li.title=m.label+(m.state==='done'?' · visited':m.state==='current'?' · here':'');$('routeMarkers').append(li);}
 const room=M.rooms[s.index],count=room?(s.recallProgress?.[room.id]||0):0,total=room?(M.recallSchedule[room.id]?.length||0)+1:1,fraction=room&&s.solved.includes(room.id)?1:count/total;const pin=$('routeRibbon').querySelector('.thread-pin');if(pin)pin.style.left=(100/12+window.DiscretionRoute.position(s,fraction)*5/6)+'%';const active=$('routeMarkers').querySelector('[aria-current]');if(active&&el.scrollWidth>el.clientWidth)el.scrollLeft=Math.max(0,active.offsetLeft-el.clientWidth/2+active.offsetWidth/2);
}
function updateProgress(){updateRoute();const pct=s.complete?100:Math.round(s.solved.length/(M.rooms.length+1)*100);$('progress').setAttribute('aria-valuenow',pct);$('progress').firstElementChild.style.width=pct+'%';}
function renderFinal(){$('routeRibbon').hidden=true;document.documentElement.style.setProperty('--route-height','0px');picture('publication');$('speech').hidden=true;$('exhibit').hidden=true;$('responseArea').hidden=true;$('chapter').textContent='Last stop · Your case notebook';const el=$('finalDesk');el.hidden=false;el.innerHTML='<h2 tabindex="-1">Put the five stages in order.</h2><p>Click the steps in order or drag them into the trays.</p><div class="order-layout"><div class="order-bank" aria-label="Process slips"></div><ol class="order-trays" aria-label="Process order"></ol></div><p id="orderResult" class="order-feedback" role="status"></p><div class="finish-row"><button class="primary" id="openReport" hidden>Use these steps in my report</button></div>';
 el.classList.remove('report-page');
 renderOrder();
 $('openReport').onclick=()=>{if(s.orderPassed){s.reportOpen=true;save();cue('paper');showReport();}};
 if(s.reportOpen&&s.orderPassed)showReport();
}
function reportHeading(row){
 return Number.isInteger(row[0])?(row[0]+1)+'. '+M.stages[s.order[row[0]]]:row[0];
}
function showReport(){
 const desk=$('finalDesk');
 desk.classList.add('report-page');
 desk.innerHTML='<h2 tabindex="-1">'+esc(M.essentialQuestion)+'</h2><p>Drag each term to a line, or select a term and then a line. Select a filled line to return its term.</p><div class="word-ink"></div><div class="report-lines"></div><div class="finish-row"><button class="primary" id="finish">File report</button><span id="reportHint" role="status"></span></div>';
 const bank=desk.querySelector('.word-ink'),lines=desk.querySelector('.report-lines'),hint=$('reportHint');
 let selected='';
 const terms=M.report.map(r=>r[2]).sort();
 function put(word,i){
  s=M.placeWord(s,word,i);selected='';save();cue('paper');
  draw();hint.textContent=M.report.every((r,n)=>s.reportWords[n])?'All lines filled. File your report to check it.':'';
  lines.querySelectorAll('button')[i].focus({preventScroll:true});
 }
 function draggable(b,word){
  b.draggable=false;
  let ghost,over,x,y,skipClick=false;
  function clear(){
   ghost?.remove();ghost=null;over?.classList.remove('over');over=null;
  }
  b.addEventListener('click',e=>{if(skipClick&&e.detail){skipClick=false;e.stopImmediatePropagation();}},true);
  b.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0||b.disabled)return;
   skipClick=false;x=e.clientX;y=e.clientY;b.setPointerCapture(e.pointerId);
  };
  function target(e){
   const row=document.elementFromPoint(e.clientX,e.clientY)?.closest('.report-lines>div');
   return row?.querySelector('button');
  }
  b.onpointermove=e=>{
   if(!b.hasPointerCapture(e.pointerId))return;
   if(!ghost){
    if(Math.hypot(e.clientX-x,e.clientY-y)<5)return;
    ghost=document.createElement('strong');ghost.className='moving-term';ghost.textContent=word;document.body.append(ghost);
   }
   ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px';
   over?.classList.remove('over');over=target(e);over?.classList.add('over');
  };
  b.onpointerup=e=>{
   if(!ghost)return;
   skipClick=true;
   const destination=target(e);clear();
   if(destination&&destination!==b)put(word,Number(destination.dataset.line));
  };
  b.onlostpointercapture=b.onpointercancel=clear;
 }
 function draw(){
  bank.replaceChildren();lines.replaceChildren();
  for(const term of terms){
   const b=document.createElement('button');b.innerHTML='<strong>'+esc(term)+'</strong>';
   b.disabled=s.reportWords?.includes(term)||false;
   b.setAttribute('aria-pressed','false');draggable(b,term);
   b.onclick=()=>{
    selected=selected===term?'':term;
    for(const el of bank.children)el.setAttribute('aria-pressed',String(selected===el.textContent));
    hint.textContent=selected?'Choose a line for '+selected+'.':'';
   };
   bank.append(b);
  }
  M.report.forEach((row,i)=>{
   const line=document.createElement('div'),title=document.createElement('b'),sentence=document.createElement('span'),b=document.createElement('button'),word=s.reportWords?.[i];
   title.textContent=reportHeading(row);
   b.className='ink-blank';b.innerHTML='<strong>'+esc(word||'')+'</strong>';
   b.setAttribute('aria-label',row[1]+(word||'blank')+row[3]);
   if(word)draggable(b,word);
   b.onclick=()=>{if(selected||word)put(selected||word,i);else hint.textContent='Pick a term above first.';};
   b.dataset.line=i;
   const ink=document.createElement('span');ink.style.whiteSpace='nowrap';ink.append(b);
   const dot=row[3].startsWith('.');
   if(dot)ink.append('.');
   sentence.append(row[1],ink,row[3].slice(dot?1:0));line.append(title,sentence);lines.append(line);
  });
 }
 draw();desk.scrollTop=0;desk.querySelector('h2').focus();
 $('finish').onclick=()=>{
  startAudio();const result=M.finish(s);
  if(!result.ok){
   const i=M.report.findIndex((r,n)=>s.reportWords?.[n]!==r[2]);
   if(i<0){hint.textContent='Check the order of the five steps first.';return;}
   const b=lines.querySelectorAll('button')[i];b.setAttribute('aria-invalid','true');
   hint.textContent=M.report[i][4];b.focus();cue('wrong');return;
  }
  s=result.state;save();render();$('certificate').classList.add('just-filed');cue('paper');
 };
}
function renderOrder(){
 const filled=M.stages.every((_,i)=>s.order[i]!=null);
 const correctOrder=filled&&M.orderCorrect(s.order);
 if(s.orderPassed!==correctOrder){s.orderPassed=correctOrder;save();}
 $('orderResult').textContent=!filled?'':correctOrder?'The five steps are ready for your report.':'Check the order. Return a slip or drag it to another tray.';
 $('openReport').hidden=!correctOrder;
 if(filled)cue(correctOrder?'right':'wrong');
 const bank=$('finalDesk').querySelector('.order-bank'),trays=$('finalDesk').querySelector('.order-trays');bank.replaceChildren();trays.replaceChildren();const ordered=[...M.stages.keys()].sort((a,b)=>M.stages[a].localeCompare(M.stages[b]));for(const id of ordered){const b=document.createElement('button');b.textContent=M.stages[id];b.disabled=s.order.includes(id);b.draggable=!b.disabled;b.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));b.onclick=()=>placeOrder(id);bank.append(b);}for(let i=0;i<5;i++){const li=document.createElement('li'),id=s.order[i];li.ondragover=e=>e.preventDefault();li.ondrop=e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(id)&&id>=0&&id<5)placeOrder(id,i);};if(id===undefined||id===null)li.append(document.createTextNode('Drop a stage here'));else{const text=document.createElement('span');text.textContent=M.stages[id];text.draggable=true;text.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));li.append(text);const b=document.createElement('button');b.textContent='×';b.setAttribute('aria-label','Return '+M.stages[id]+' to the slips');b.onclick=()=>{s.order[i]=null;s.orderPassed=false;save();renderOrder();};li.append(b);}trays.append(li);}}
function placeOrder(id,index){startAudio();let old=s.order.indexOf(id),target=index??Array.from({length:5},(_,i)=>i).find(i=>s.order[i]==null);if(target===undefined)return;const displaced=s.order[target]??null;s.order[target]=id;if(old>=0&&old!==target)s.order[old]=displaced;s.orderPassed=false;save();cue('paper');renderOrder();}
function renderCertificate(){$('certificate').classList.remove('just-filed');$('speech').hidden=true;$('responseArea').hidden=true;$('exhibit').hidden=true;$('doorArea').replaceChildren();$('chapter').textContent='Case complete';picture('company');$('certificate').hidden=false;$('certificate').innerHTML='<p class="eyebrow">Room for Discretion</p><h2 class="big-title">CASE COMPLETE</h2><p>You followed a law through the offices that put it into action.</p><p class="certificate-route">'+M.stages.map(esc).join(' → ')+'</p><p>Congress passes laws and checks the work. The president sets priorities within the law.<br>The <strong>FEDERAL BUREAUCRACY</strong> writes rules, puts them into practice and enforces them.</p><button id="showAnswers">'+(M.reportCorrect(s)?'READ MY REPORT':'YOUR RESPONSE')+'</button><div id="savedExplanations" hidden></div><h3>One more thing…</h3><p>You unlocked the other offices.</p><div class="bonus-games"><a id="hardcore" href="games/bill-to-regulation/index.html?'+(guest?'guest=1&':'')+'bonus=1"><h3>Red Tape</h3><p>HARDCORE · The annoying paperwork version.<br>Copiers, passwords, delays. You asked for this.</p></a><a id="workday" href="games/bill-to-regulation/bureaucratic-simulator.html?'+(guest?'guest=1&':'')+'bonus=1"><h3>260 Days at Work</h3><p>OFFICE HORROR · Choose a federal desk.<br>Try to make it to five.</p></a></div><p><a href="lesson-2-4.html">Back to Lesson 2.4</a> · <a href="unit2-synthesis.html">Unit 2 Synthesis</a></p>';$('showAnswers').onclick=()=>{const e=$('savedExplanations');e.hidden=!e.hidden;e.replaceChildren();if(M.reportCorrect(s)){
 const heading=document.createElement('h3');heading.textContent=M.essentialQuestion;e.append(heading);
 M.report.forEach((r,i)=>{const p=document.createElement('p');p.innerHTML=esc(r[1])+'<strong>'+esc(s.reportWords[i])+'</strong>'+esc(r[3]);e.append(p);});
 if(!e.hidden)e.scrollIntoView({block:'nearest'});
 }for(const value of [s.reflections?.choice,s.reflections?.check].filter(Boolean)){const p=document.createElement('p');p.textContent=value;e.append(p);}cue('paper');};updateProgress();}
$('fileButton').onclick=()=>{startAudio();cue('paper');$('caseHistory').innerHTML=s.solved.map(id=>{const r=M.rooms.find(x=>x.id===id);return '<section class="case-entry"><h3>'+esc(r.wing)+' · '+teach(r.term)+'</h3><p>'+teach(s.answers[id]||'Completed')+'</p></section>';}).join('');$('caseFile').showModal();};$('closeFile').onclick=()=>$('caseFile').close();
const B=window.DiscretionBasics;
function openCase(fresh){
 startAudio();
 if(fresh)s={...M.initial(crypto.getRandomValues(new Uint32Array(1))[0]),basics:s.basics,completedRoutes:s.completedRoutes};
 delete s.arrival;
 s.started=true;
 $('modes').hidden=false;
 save();
 render(true);
 $('speechText').focus({preventScroll:true});
}
function openBasics(fresh){
 startAudio();
 if(fresh)s.basics=B.start();
 $('modes').hidden=false;
 $('titleScreen').hidden=true;
 document.body.className='recheck-scene basics';
 save();
 renderBasics();
}
function renderBasics(){
 const {index,answered,missed,review}=s.basics,total=B.cards.length;
 const pct=Math.round((index+Number(answered&&review===undefined))/total*100);
 $('progress').setAttribute('aria-valuenow',pct);
 $('progress').firstElementChild.style.width=pct+'%';
 const responses=$('responses'),feedback=$('feedback');
 responses.replaceChildren();
 feedback.textContent='';
 if(index===total&&review===undefined){
  audio?.scene(null);
  $('speech').hidden=$('responseArea').hidden=true;
  const end=$('certificate');
  end.hidden=false;
  end.innerHTML='<p class="eyebrow">The Fourth Branch</p><h2 class="big-title">Basics complete</h2><p>18 of 18 terms practiced · '+(total-missed.length)+' on the first try</p><p>Congress passes a bill → The president signs it into law → An agency drafts a rule, considers comments and issues a regulation → The agency checks for violations and responds.</p><button id="chooseAgain">Choose a mode</button>';
  $('chooseAgain').onclick=()=>$('modes').click();
  $('chooseAgain').focus({preventScroll:true});
  if(missed.length){
   const details=document.createElement('details');
   details.innerHTML='<summary>Review the terms you missed</summary>'+missed.map(id=>'<p>'+teach(B.cards[id][3])+'</p>').join('');
   end.append(details);
  }
  return;
 }
 const [term,baseArt,basePrompt,baseReply]=B.cards[review??index];
 const keyTerm=term.toUpperCase();
 const art=review===undefined?baseArt:B.reviewArt[review];
 const prompt=review===undefined?basePrompt:M.recheckPrompts[keyTerm];
 const explanation=review===undefined?baseReply:M.concepts[keyTerm];
 audio?.scene(art);
 audio?.talk(art,answered?explanation:prompt,answered);
 picture(art,true);
 illustrate(art);
 setView({art},true);
 $('speech').hidden=$('responseArea').hidden=false;
 $('conceptNote').hidden=true;
 $('speech').className='speech';
 $('speaker').textContent=review!==undefined?'Quick review · '+R.places[art].name:'The Basics · '+(index+1)+' of '+total;
 $('speechText').textContent=prompt;
 if(answered){
  $('speech').classList.add('correct');
  feedback.innerHTML='<strong>'+esc(keyTerm)+'</strong> · '+teach(explanation);
  const button=document.createElement('button');
  button.className='travel-next';
  const next=B.advance(s.basics);
  button.textContent=next.index===total&&next.review===undefined?'See results':'Next question →';
  button.onclick=()=>{
   cue('paper');
   s.basics=next;
   save();
   renderBasics();
  };
  markAction(button,art,next.index===total&&next.review===undefined);
  responses.append(button);
  button.focus({preventScroll:true});
  return;
 }
 for(const id of B.choices(s.basics)){
  const button=document.createElement('button');
  button.dataset.option=id;
  button.innerHTML='<strong>'+esc(B.cards[id][0].toUpperCase())+'</strong>';
  button.onclick=()=>{
   s.basics=B.answer(s.basics,id);
   save();
   cue(s.basics.answered?'right':'wrong');
   if(s.basics.answered){renderBasics();return;}
   $('speech').classList.add('wrong');
   feedback.textContent=button.textContent+' — '+M.concepts[button.textContent.toUpperCase()]+' Try again.';
   audio?.talk(art,feedback.textContent,true);
   button.disabled=true;
   responses.querySelector('button:enabled').focus({preventScroll:true});
  };
  responses.append(button);
 }
 $('speechText').focus({preventScroll:true});
}
$('start').onclick=()=>openCase(true);
$('resume').onclick=()=>openCase(false);
$('basics').onclick=()=>openBasics(true);
$('resumeBasics').onclick=()=>openBasics(false);
function returnToTitle(){
 audio?.scene(null);
 save();
 saved=s;
 triangleSelected=null;
 for(const id of ['fileButton','modes','routeRibbon','speech','responseArea','trianglePuzzle','certificate','finalDesk','exhibit'])$(id).hidden=true;
 $('doorArea').replaceChildren();
 $('doorArea').className='';
 document.documentElement.style.setProperty('--route-height','0px');
 document.body.className='';
 picture('hall',true);
 setView({art:'hall'},false);
 illustrate('');
 $('progress').setAttribute('aria-valuenow',0);
 $('progress').firstElementChild.style.width='0%';
 $('titleScreen').hidden=false;
 showTitle();
 $('basics').focus({preventScroll:true});
}
$('modes').onclick=returnToTitle;
document.querySelector('.brand').onclick=event=>{event.preventDefault();returnToTitle();};
document.querySelector('.brand').href=location.href;
function showTitle(){
 if(saved){
  s=saved;
  s.completedRoutes=B.completedRoutes(s);
 }
 if(!B.valid(s.basics))delete s.basics;
 for(const [id,route,title] of [['start','full-case','The Full Case'],['basics','basics','The Basics']]){
  const description=$(id).nextElementSibling;
  if(s.completedRoutes?.[route]&&!description.querySelector('strong')){
   const mark=document.createElement('strong');
   mark.textContent='✓ Completed · ';
   mark.setAttribute('aria-label',title+' completed. ');
   description.prepend(mark);
  }
 }
 $('start').disabled=$('basics').disabled=false;
 $('resume').hidden=!s.started;
 $('resumeBasics').hidden=!s.basics;
 if(s.started){
  $('start').textContent='Restart Full Case';
  $('resume').textContent=s.complete?'View completed case':'Resume Full Case';
 }
 if(s.basics){
  $('basics').textContent='Restart Basics';
  $('resumeBasics').textContent=s.basics.review!==undefined?'Resume Basics · Review':s.basics.index===B.cards.length?'View Basics results':'Resume Basics · '+(s.basics.index+1)+'/18';
 }
}
document.addEventListener('visibilitychange',()=>{if(audio){if(document.hidden)audio.ctx.suspend().catch(()=>{});else audio.ctx.resume().catch(()=>{});}save();});window.addEventListener('pagehide',()=>{if(s.started)save();});load();showTitle();
})();
