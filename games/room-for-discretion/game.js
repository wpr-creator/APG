(function(){'use strict';
const M=window.DiscretionCase,$=id=>document.getElementById(id);
const guest=true;
let s=M.initial(),saved=null,correct=false,locked=false,journeyAction=null,triangleSelected=null;
const key=()=>'rfd-guest-v1';
function load(){try{const v=JSON.parse(localStorage.getItem(key()));if(M.validate(v))saved=v;}catch{}}
function save(){if(!s.started)return;try{localStorage.setItem(key(),JSON.stringify(s));}catch{}}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const terms=['COMPLIANCE DEADLINE','EFFECTIVE DATE','JUDICIAL REVIEW','AGENDA','CONGRESSIONAL OVERSIGHT','DISCRETIONARY AUTHORITY','DELEGATED AUTHORITY','COMPLIANCE MONITORING','FEDERAL BUREAUCRACY','POLITICAL PATRONAGE','POWER OF THE PURSE','PROPOSED RULE','PUBLIC COMMENTS','ISSUE NETWORK','IRON TRIANGLE','CIVIL SERVICE','MERIT SYSTEM','IMPLEMENTATION','APPROPRIATION','AUTHORIZATION','RULEMAKING','REGULATION','ENFORCEMENT','FINE'];
const termPattern=new RegExp('\\b('+[...terms,'REGULATIONS','DEPARTMENTS','DEPARTMENT','AGENCIES','AGENCY','COMMISSIONS','COMMISSION','GOVERNMENT CORPORATIONS','GOVERNMENT CORPORATION'].sort((a,b)=>b.length-a.length).join('|')+')\\b','gi');
function teach(text){const raw=String(text??'');let out='',last=0;for(const match of raw.matchAll(termPattern)){out+=esc(raw.slice(last,match.index))+'<strong>'+esc(match[0].toUpperCase())+'</strong>';last=match.index+match[0].length;}return out+esc(raw.slice(last));}

let audio;
function startAudio(){if(audio){if(audio.ctx.state==='suspended')audio.ctx.resume().catch(()=>{});return;}try{const ctx=new (window.AudioContext||window.webkitAudioContext)(),master=ctx.createGain();master.gain.value=.16;master.connect(ctx.destination);const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),b=buf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=(Math.random()*2-1)*.13;const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),hum=ctx.createOscillator(),hg=ctx.createGain();noise.buffer=buf;noise.loop=true;filter.type='lowpass';filter.frequency.value=650;noise.connect(filter).connect(master);noise.start();hum.frequency.value=60;hg.gain.value=.018;hum.connect(hg).connect(master);hum.start();const mumble=ctx.createOscillator(),voice=ctx.createBiquadFilter(),vg=ctx.createGain(),lfo=ctx.createOscillator(),lg=ctx.createGain();mumble.type='sawtooth';mumble.frequency.value=112;voice.type='bandpass';voice.frequency.value=530;voice.Q.value=1.7;vg.gain.value=.012;lfo.frequency.value=3.1;lg.gain.value=.009;lfo.connect(lg).connect(vg.gain);mumble.connect(voice).connect(vg).connect(master);mumble.start();lfo.start();audio={ctx,master,buf,vg};}catch{}}
function cue(kind){if(!audio)return;const {ctx,master,buf}=audio,t=ctx.currentTime;if(kind==='paper'||kind==='step'){const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=buf;f.type=kind==='paper'?'highpass':'lowpass';f.frequency.value=kind==='paper'?1800:230;g.gain.setValueAtTime(.3,t);g.gain.exponentialRampToValueAtTime(.001,t+.16);n.connect(f).connect(g).connect(master);n.start(t);n.stop(t+.18);return;}const o=ctx.createOscillator(),g=ctx.createGain();o.type=kind==='door'?'triangle':'sine';o.frequency.setValueAtTime(kind==='door'?170:kind==='wrong'?160:570,t);o.frequency.exponentialRampToValueAtTime(kind==='door'?85:kind==='wrong'?120:760,t+.15);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(master);o.start();o.stop(t+.32);}
const assets='games/room-for-discretion/assets/';
const alt={mailroom:'A surreal mailroom swallowed by enormous parcel and paper stacks.',budget:'A tiny budget clerk amid huge ledgers, bent cabinets and paper tape.',legal:'Tiny agency lawyers dwarfed by monstrous law books and paperwork.','hall-long':'A long ink-drawn government hallway, with office doors stretching into the distance.','hall-near':'Further down the comic hallway, an FDA office door comes into view on the right.',hall:'An impossible ink-drawn government hallway with doors and towering files.',personnel:'A cartoon personnel clerk and applicants dwarfed by paper files.',lab:'Comic agency researchers examining product packages and evidence.',publication:'A comic printing room with staff preparing the rule.',public:'A public-comment counter crowded with letters and people.',company:'Comic company staff updating products and their online information.',hearing:'A diverse congressional committee of exaggerated ink-drawn characters facing a witness microphone.',president:'An agency leader receiving directions in a comic executive office.',inspection:'Comic inspectors comparing packages, product records and a final requirement.',triangle:'Three regular policy partners meeting among mountains of records.',meeting:'A diverse group of comic characters debating around a conference table.',court:'A comic court clerk and judge examining the legal case file.'};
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

function startNew(){s=M.initial(crypto.getRandomValues(new Uint32Array(1))[0]);s.started=true;save();intro();}
function intro(){s=window.DiscretionJourney.begin(s);save();showJourney();}
function showJourney(){
 updateRoute();const p=window.DiscretionJourney.current(s);if(!p){render();return;}
 startAudio();locked=false;$('titleScreen').hidden=true;$('directory').hidden=true;$('speech').hidden=true;$('exhibit').hidden=true;$('responseArea').hidden=true;$('doorArea').replaceChildren();$('finalDesk').hidden=true;$('certificate').hidden=true;$('trianglePuzzle').hidden=true;$('journey').hidden=false;document.body.className='journey-scene journey-'+s.arrival;picture(p.art);
 const entrance=s.arrival==='entry';$('entranceOtherKnob').hidden=!entrance;$('doorLeaf').src=assets+(entrance?'bureaucracy-entrance':'fda-leaf')+'.webp';$('doorLeaf').alt=entrance?'Giant double doors painted ENTER THE BUREAUCRACY.':'An office door painted FDA, Labels and Packaging.';$('doorInterior').src=assets+(s.arrival==='entry'?'hall-long':'personnel')+'.webp';$('journeyDoor').hidden=p.kind!=='door';$('journeyPath').hidden=p.kind==='door';$('journeyHint').hidden=!p.hint;$('journeyHint').textContent=p.hint;$('pathLabel').hidden=s.arrival==='near';$('journeyPath').firstElementChild.textContent=p.kind==='walk'?'↑':'➜';$('pathLabel').textContent=p.action;$('journeyPath').setAttribute('aria-label',p.action);$('journeyKnob').setAttribute('aria-label',p.action);$('journeyDoor').classList.remove('is-open');
 const go=()=>{if(locked)return;locked=true;$('journeyHint').hidden=true;startAudio();const reduced=reducedMotion();
  if(p.kind==='door'){$('journeyDoor').classList.add('is-open');cue('door');}
  if(p.kind==='walk'){document.body.classList.add('camera-forward');cue('step');if(!reduced){setTimeout(()=>cue('step'),260);setTimeout(()=>cue('step'),520);}}
  if(p.kind==='turn'){document.body.classList.add('camera-right');cue('step');}
  if(p.kind==='file')cue('paper');
  setTimeout(()=>{s=window.DiscretionJourney.advance(s);save();showJourney();},reduced?0:p.kind==='door'?780:p.kind==='walk'?860:p.kind==='turn'?620:180);
 };
 journeyAction=go;
 if(p.kind==='file'){$('speech').hidden=false;$('speaker').textContent='FDA reception';$('speechText').innerHTML='Congress wants clearer vape labels and packaging. FDA has the job of working out the requirements. Pick up your assignment to meet the team.';$('feedback').textContent='';}
 const next=p.next&&window.DiscretionJourney.phases[p.next];if(next){const img=new Image();img.src=assets+next.art+'.webp';}
}
const R=window.DiscretionRooms;
function setView(r,close){const v=R.view(r);$('roomArt').style.transformOrigin=(v.x||50)+'% '+(v.y||50)+'%';$('roomArt').style.transform=close?'scale('+(v.zoom||1)+')':'scale(1)';}
function render(animateRoom=false){
 if(window.DiscretionJourney.current(s)){showJourney();return;}
 for(const id of ['trianglePuzzle','journey','titleScreen','directory','certificate','finalDesk','exhibit'])$(id).hidden=true;
 locked=false;
 $('fileButton').hidden=false;
 $('feedback').textContent='';
 $('doorArea').replaceChildren();
 $('doorArea').className='';
 $('responses').replaceChildren();
 $('speech').className='speech';
 document.body.className='';
 updateProgress();
 if(s.complete){renderCertificate();return;}
 if(s.index===M.rooms.length){renderFinal();return;}

 const room=M.scene(s),question=M.question(s);
 correct=s.solved.includes(room.id);
 document.body.classList.add('room-'+room.art);
 if(room.kind==='doors')document.body.classList.add('door-scene');
 picture(room.art,animateRoom);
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
 const r=M.rooms[s.index],doors=r.kind==='doors'&&!q.recall,target=doors?$('doorArea'):$('responses');target.replaceChildren();
 for(const [position,o]of M.options(s).entries()){
  const b=document.createElement('button');b.type='button';b.dataset.option=o.id;b.onclick=()=>pick(o.id);
  if(doors){const label=document.createElement('span');label.className='door-lettering';label.innerHTML=teach(o.label.replace('A private water company’s board','Water company').replace('The campaign office','Campaign office'));label.style.setProperty('--door-position',position);$('doorArea').append(label);b.className='gold-hotspot office-knob';b.style.setProperty('--door-position',position);b.setAttribute('aria-label','Open '+o.label);b.innerHTML='<span class="sr-only">'+esc(o.label)+'</span>';}
  else b.innerHTML=teach(o.label);
  target.append(b);
 }
 if(doors)$('responses').replaceChildren();
}

function renderTriangle(){
 const el=$('trianglePuzzle');el.hidden=false;$('responseArea').hidden=true;$('exhibit').hidden=true;
 el.innerHTML='<svg class="triangle-path" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true"><path d="M500 40 L180 170 L820 170 Z"/></svg><div class="triangle-bank" aria-label="Policy partners"></div><button id="checkTriangle">CHECK THE PARTNERS</button><p id="triangleStatus" role="status">Choose a partner, then a place. You can also drag.</p>';
 const bank=el.querySelector('.triangle-bank');
 M.triangleMembers.forEach((member,id)=>{const b=document.createElement('button');b.type='button';b.className='partner-slip';b.innerHTML=teach(member.label);b.draggable=true;b.disabled=(s.triangleSlots||[]).includes(id);b.setAttribute('aria-pressed',String(triangleSelected===id));b.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));b.onclick=()=>{triangleSelected=id;renderTriangle();$('triangleStatus').textContent='Now choose where '+member.label+' belongs.';};bank.append(b);});
 M.triangleMembers.forEach((member,slot)=>{const b=document.createElement('button'),id=s.triangleSlots?.[slot];b.type='button';b.className='partner-seat seat-'+slot;b.setAttribute('aria-label',member.role);b.innerHTML='<span>'+teach(member.role)+'</span><strong>'+((id===null||id===undefined)?'Place a partner here':teach(M.triangleMembers[id].label))+'</strong>';b.ondragover=e=>e.preventDefault();b.ondrop=e=>{e.preventDefault();seat(Number(e.dataTransfer.getData('text/plain')),slot);};b.onclick=()=>{if(triangleSelected!==null)seat(triangleSelected,slot);else if(id!==null&&id!==undefined){s={...s,triangleSlots:[...s.triangleSlots],triangleChecked:false};s.triangleSlots[slot]=null;save();renderTriangle();}};el.append(b);});
 function seat(id,slot){startAudio();s=M.placeTriangle(s,id,slot);triangleSelected=null;save();cue('paper');renderTriangle();}
 $('checkTriangle').onclick=()=>{startAudio();if(!M.triangleCorrect(s)){cue('wrong');$('triangleStatus').textContent='Not quite. Match each partner to the work it contributes. Select a seated partner to move it.';return;}cue('right');s={...s,triangleChecked:true};save();el.hidden=true;$('responseArea').hidden=false;renderOptions();};
}

function pick(id){if(locked||correct)return;startAudio();const before=s,result=M.choose(s,id);s=result.state;save();cue(result.ok?'right':'wrong');showResult(result.ok,result.reply,result,M.scene(before));}
const taskLabels={
 staff:'Review the hiring decision',
 organization:'Identify the federal offices',
 research:'Examine the packaging study',
 comments:'Review the shop owner’s evidence',
 final:'Review the final requirement',
 dates:'Check the company’s deadline',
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
 const room=M.rooms[s.index],term=meta.term||room.term;
 $('conceptNote').hidden=!ok||meta.recall;
 if(ok&&!meta.recall)$('conceptNote').innerHTML=teach(term)+': '+teach(M.concepts[term]||'');
 correct=ok;
 $('speech').classList.toggle('correct',ok);
 $('speech').classList.toggle('wrong',!ok);
 $('feedback').innerHTML=teach(reply);
 if(!ok)return;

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
 $('responses').replaceChildren(button);
 if(Object.hasOwn(meta,'recall'))button.focus({preventScroll:true});
}

function renderExhibit(kind){if(!kind)return;const el=$('exhibit');el.hidden=false;let html='';if(kind==='packages')html='<strong>Before → clearer information</strong><img class="package-evidence" src="'+assets+'packages.webp" alt="Two drawn vape packages: candy-like Puff Tarts on the left; plain NICOTINE VAPE, STRAWBERRY, BATCH V17 on the right."><p>Compare what the labels tell people. FDA must support its requirements with evidence.</p>';
if(kind==='organization')html='<strong>Different offices, different jobs</strong><p><b>Department:</b> broad responsibilities, such as HHS.</p><p><b>Agency:</b> a specialized job, such as FDA.</p><p><b>Commission:</b> often several leaders.</p><p><b>Government corporation:</b> a public service using business-like practices, such as USPS delivery.</p>';
if(kind==='final')html='<strong>Final rule in this case</strong><p>Show NICOTINE VAPE, flavor and batch code. Match the store listing. Remove candy pictures.</p><p>Effective in 30 days. Company changes due in 18 months.</p>';
if(kind==='workload')html='<strong>FDA review report</strong><table class="paper-table"><tr><th>Files waiting</th><td>240</td></tr><tr><th>Review capacity this round</th><td>160</td></tr><tr><th>Files carried forward</th><td>80</td></tr></table>';
if(kind==='inspection')html='<strong>Final requirement</strong><p>Package and online listing must clearly identify the nicotine product, flavor and batch code.</p><p>The compliance deadline has passed.</p>';
if(kind==='corrected')html='<strong>Follow-up check</strong><div class="package good">NICOTINE VAPE<br>Strawberry · Batch V17</div><p>The corrected listing now matches the checked package.</p>';
if(kind==='triangle')html='<strong>Three regular partners</strong><div class="mini-triangle"><span>Committee</span><b>↔</b><span>FDA</span><b>↔</b><span>Interest group</span></div><p>Different powers. Continuing relationships.</p>';
el.innerHTML=html;}
function updateRoute(){
 const el=$('routeRibbon');el.hidden=!s.started;document.documentElement.style.setProperty('--route-height',s.started?'44px':'0px');if(!s.started)return;
 const markers=window.DiscretionRoute.markers(s);$('routeMarkers').replaceChildren();for(const [i,m]of markers.entries()){const li=document.createElement('li');li.className='route-'+m.state;li.innerHTML='<span class="route-knot" aria-hidden="true"></span><span class="route-label">'+esc(m.label)+'</span>';if(m.state==='current')li.setAttribute('aria-current','step');li.title=m.label+(m.state==='done'?' · visited':m.state==='current'?' · here':'');$('routeMarkers').append(li);}
 const room=M.rooms[s.index],count=room?(s.recallProgress?.[room.id]||0):0,total=room?(M.recallSchedule[room.id]?.length||0)+1:1,fraction=room&&s.solved.includes(room.id)?1:count/total;const pin=$('routeRibbon').querySelector('.thread-pin');if(pin)pin.style.left=(4.545+window.DiscretionRoute.position(s,fraction)*.9091)+'%';const active=$('routeMarkers').querySelector('[aria-current]');if(active&&el.scrollWidth>el.clientWidth)el.scrollLeft=Math.max(0,active.offsetLeft-el.clientWidth/2+active.offsetWidth/2);
}
function updateProgress(){updateRoute();const pct=s.complete?100:Math.round(s.solved.length/(M.rooms.length+1)*100);$('progress').setAttribute('aria-valuenow',pct);$('progress').firstElementChild.style.width=pct+'%';}
function renderRecallReview(focusQuestion=false){
 const question=M.reviewQuestions(s)[0];
 const prompt=$('reviewPrompt'),options=$('reviewOptions'),feedback=$('reviewFeedback');
 options.replaceChildren();
 feedback.textContent='';
 if(!question){
  prompt.textContent='You finished your review.';
  $('reviewTerms').hidden=true;
 }else{
  prompt.innerHTML=teach(question.line);
  for(const term of question.options){
   const button=document.createElement('button');
   button.textContent=term;
   button.onclick=()=>{
    const next=M.reviewAnswer(s,term);
    if(!next){
     cue('wrong');
     feedback.textContent=term+': '+M.concepts[term]+' Try a different term.';
     return;
    }
    s=next;
    save();
    cue('right');
    feedback.textContent=term+' is correct.';
    const continueButton=document.createElement('button');
    const hasMore=M.reviewQuestions(s).length>0;
    $('reviewTerms').hidden=!hasMore;
    continueButton.textContent=hasMore?'Next term':'Back to the notebook';
    continueButton.onclick=()=>{
     if(hasMore)renderRecallReview(true);
     else $('recallReview').close();
    };
    options.replaceChildren(continueButton);
    continueButton.focus({preventScroll:true});
   };
   options.append(button);
  }
 }
 if(focusQuestion)prompt.focus({preventScroll:true});
}

function renderFinal(){picture('publication');$('speech').hidden=true;$('exhibit').hidden=true;$('responseArea').hidden=true;$('chapter').textContent='Last stop · Your case notebook';const el=$('finalDesk');el.hidden=false;el.innerHTML='<h2 tabindex="-1">Put the five stages in order.</h2><p>Choose a slip or drag it into a numbered tray. Then leave two short explanations in your own words.</p><div class="order-layout"><div class="order-bank" aria-label="Process slips"></div><ol class="order-trays" aria-label="Process order"></ol></div><div class="notebook-actions"><button id="checkOrder">CHECK THE ORDER</button><button id="reviewTerms" hidden>REVIEW TRICKY TERMS</button></div><p id="orderResult" class="order-feedback" role="status"></p><div class="reflections"><label>What detail did FDA choose under Congress’s law?<textarea id="choiceReflection" spellcheck="true"></textarea></label><label>How did someone shape or check FDA’s work? Explain one example.<textarea id="checkReflection" spellcheck="true"></textarea></label></div><div class="finish-row"><button class="primary" id="finish">FILE THE COMPLETED CASE</button><p>Your explanations stay saved in this browser.<br>Both bonus games unlock when you finish.</p></div>';
const reviewButton=$('reviewTerms');
reviewButton.hidden=M.reviewQuestions(s).length===0;
reviewButton.onclick=()=>{startAudio();cue('paper');renderRecallReview();$('recallReview').showModal();$('reviewPrompt').focus({preventScroll:true});};
$('choiceReflection').value=s.reflections.choice;$('checkReflection').value=s.reflections.check;for(const [id,k]of [['choiceReflection','choice'],['checkReflection','check']])$(id).oninput=e=>{s.reflections[k]=e.target.value;save();};renderOrder();$('checkOrder').onclick=()=>{startAudio();s.orderPassed=M.orderCorrect(s.order);save();$('orderResult').textContent=s.orderPassed?'The process is in order. Add your explanations, then file the case.':'Check what comes before and after each stage. You can return a slip and try again.';cue(s.orderPassed?'right':'wrong');};$('finish').onclick=()=>{startAudio();const done=M.finish(s);if(!done.ok){$('orderResult').textContent=!s.orderPassed?'Check the order first.':'Add both explanations in your own words before filing.';cue('wrong');return;}s=done.state;save();render();$('certificate').classList.add('just-filed');cue('paper');};}
function renderOrder(){const bank=$('finalDesk').querySelector('.order-bank'),trays=$('finalDesk').querySelector('.order-trays');bank.replaceChildren();trays.replaceChildren();const ordered=[...M.stages.keys()].sort((a,b)=>M.stages[a].localeCompare(M.stages[b]));for(const id of ordered){const b=document.createElement('button');b.textContent=M.stages[id];b.disabled=s.order.includes(id);b.draggable=!b.disabled;b.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));b.onclick=()=>placeOrder(id);bank.append(b);}for(let i=0;i<5;i++){const li=document.createElement('li'),id=s.order[i];li.ondragover=e=>e.preventDefault();li.ondrop=e=>{e.preventDefault();const id=Number(e.dataTransfer.getData('text/plain'));if(Number.isInteger(id)&&id>=0&&id<5)placeOrder(id,i);};if(id===undefined||id===null)li.append(document.createTextNode('Drop a stage here'));else{const text=document.createElement('span');text.textContent=M.stages[id];text.draggable=true;text.ondragstart=e=>e.dataTransfer.setData('text/plain',String(id));li.append(text);const b=document.createElement('button');b.textContent='×';b.setAttribute('aria-label','Return '+M.stages[id]+' to the slips');b.onclick=()=>{s.order[i]=null;s.orderPassed=false;save();renderOrder();};li.append(b);}trays.append(li);}}
function placeOrder(id,index){startAudio();let old=s.order.indexOf(id),target=index??Array.from({length:5},(_,i)=>i).find(i=>s.order[i]==null);if(target===undefined)return;const displaced=s.order[target]??null;s.order[target]=id;if(old>=0&&old!==target)s.order[old]=displaced;s.orderPassed=false;save();cue('paper');renderOrder();}
function renderCertificate(){$('certificate').classList.remove('just-filed');$('speech').hidden=true;$('responseArea').hidden=true;$('exhibit').hidden=true;$('doorArea').replaceChildren();$('chapter').textContent='Case complete';picture('company');$('certificate').hidden=false;$('certificate').innerHTML='<p class="eyebrow">Room for Discretion</p><h2 class="big-title">CASE COMPLETE</h2><p>You followed a law through the offices that put it into action.</p><div class="stamp">SHOW MR. ROGERS YOUR SCREEN</div><p class="certificate-route">Pass the law → Draft the rule → Hear feedback and revise → Finalize and put into practice → Check and correct</p><p>The company corrected its listing. FDA checked the fix.<br>The agency’s work was shaped by evidence, public input and accountability.</p><button id="showAnswers">YOUR EXPLANATIONS</button><div id="savedExplanations" hidden></div><h3>One more thing…</h3><p>You unlocked the other offices.</p><div class="bonus-games"><a id="hardcore" href="games/bill-to-regulation/index.html?'+(guest?'guest=1&':'')+'bonus=1"><h3>Red Tape</h3><p>HARDCORE · The annoying paperwork version.<br>Copiers, passwords, delays. You asked for this.</p></a><a id="workday" href="games/bill-to-regulation/bureaucratic-simulator.html?'+(guest?'guest=1&':'')+'bonus=1"><h3>260 Days at Work</h3><p>OFFICE HORROR · Choose a federal desk.<br>Try to make it to five.</p></a></div><p><a href="lesson-2-4.html">Back to Lesson 2.4</a> · <a href="lesson-2-6.html">Unit 2 Synthesis</a></p>';$('showAnswers').onclick=()=>{const e=$('savedExplanations');e.hidden=!e.hidden;e.replaceChildren();for(const value of [s.reflections.choice,s.reflections.check]){const p=document.createElement('p');p.textContent=value;e.append(p);}cue('paper');};updateProgress();}
document.addEventListener('click',event=>{if(event.target.closest('#journeyKnob,#entranceOtherKnob,#journeyPath')&&!$('journey').hidden)journeyAction?.();});
document.addEventListener('keydown',event=>{if(['Enter',' '].includes(event.key)&&event.target.closest('#journeyKnob,#entranceOtherKnob,#journeyPath')&&!$('journey').hidden){event.preventDefault();journeyAction?.();}});
$('fileButton').onclick=()=>{startAudio();cue('paper');$('caseHistory').innerHTML=s.solved.map(id=>{const r=M.rooms.find(x=>x.id===id);return '<section class="case-entry"><h3>'+esc(r.wing)+' · '+teach(r.term)+'</h3><p>'+teach(s.answers[id]||'Completed')+'</p></section>';}).join('');$('caseFile').showModal();};$('closeFile').onclick=()=>$('caseFile').close();
$('closeReview').onclick=()=>$('recallReview').close();
$('recallReview').addEventListener('close',()=>{const reviewButton=$('reviewTerms');if(reviewButton?.hidden)$('checkOrder').focus({preventScroll:true});});
$('start').onclick=()=>{startAudio();startNew();};$('resume').onclick=()=>{startAudio();s=saved;s.started=true;save();render();};
function showTitle(){$('resume').hidden=!saved;}
document.addEventListener('visibilitychange',()=>{if(audio){if(document.hidden)audio.ctx.suspend().catch(()=>{});else audio.ctx.resume().catch(()=>{});}save();});window.addEventListener('pagehide',()=>{if(s.started)save();});load();showTitle();
})();
