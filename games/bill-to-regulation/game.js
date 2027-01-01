(async()=>{'use strict';
const C=window.BureauCase,$=id=>document.getElementById(id);
const label=document.createElement('p');label.setAttribute('role','status');$('start').before(label);
const {gameProgress}=await import('../../game-progress.js?v=shared-progress-re0a34305e149');
const progress=gameProgress('260-days-at-work',{guest:new URLSearchParams(location.search).get('guest')==='1',label});
const restored=await progress.ready;
const KEY=progress.account?'apg-260-days:'+progress.account:'fourth-branch-agency-workflow-4';let s=C.initial(),live=false,activePaper=null,audio=null,master=null,phonePage=0,eventNow=null,eventDue=0,receiptTimer,visibleStage=0,nextOffice=0,rigInMotion=false;
try{const v=restored??JSON.parse(localStorage.getItem(KEY));if(v&&v.schema===3&&v.stage>=0&&v.stage<=10)s={...s,...v};}catch{}
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}progress.save(s);}
function noise(duration=.07,volume=.08,frequency=1800){if(!audio||!master)return;const buffer=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate),a=buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.exp(-i/(a.length*.18));const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();source.buffer=buffer;filter.type='bandpass';filter.frequency.value=frequency;g.gain.value=volume;source.connect(filter);filter.connect(g);g.connect(master);source.start();}
function beep(kind='key'){if(!audio)return;audio.resume();if(kind==='paper'){noise(.24,.14,1200);return;}if(kind==='stamp'){noise(.13,.55,240);return;}if(kind==='key'){noise(.04,.18,1700+Math.random()*900);return;}if(kind==='printer'){for(let i=0;i<8;i++)setTimeout(()=>noise(.045,.16,900+i*80),i*75);return;}const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=kind==='ring'?620:190;g.gain.setValueAtTime(.001,audio.currentTime);g.gain.linearRampToValueAtTime(kind==='ring'?.13:.07,audio.currentTime+.02);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.35);o.connect(g);g.connect(master);o.start();o.stop(audio.currentTime+.36);}
function ambience(){try{if(audio){audio.resume();return;}audio=new(window.AudioContext||window.webkitAudioContext)();master=audio.createGain();master.gain.value=.22;master.connect(audio.destination);const n=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),data=n.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.13;const fan=audio.createBufferSource(),low=audio.createBiquadFilter(),g=audio.createGain();fan.buffer=n;fan.loop=true;low.type='lowpass';low.frequency.value=480;g.gain.value=.25;fan.connect(low);low.connect(g);g.connect(master);fan.start();const hum=audio.createOscillator(),hg=audio.createGain();hum.frequency.value=60;hg.gain.value=.025;hum.connect(hg);hg.connect(master);hum.start();}catch{}}
function receipt(t){$('receipt').textContent=t;$('receipt').classList.add('visible');clearTimeout(receiptTimer);receiptTimer=setTimeout(()=>$('receipt').classList.remove('visible'),6500);}
function act(type,p={},after){const old=s.stage,r=C.apply(s,type,p);if(!r.ok){receipt(r.message);beep('stamp');$('terminalFeedback').textContent=r.message;return false;}if(s.immersive)r.s.immersive=s.immersive;s=r.s;save();if(s.stage!==old){closePaper();hangup();$('computer').classList.remove('focused');$('doorNext').hidden=false;$('doorNext').textContent=s.stage===10?'REPORT TO THE DIRECTOR':'TAKE FILE TO '+C.stages[s.stage][1].toUpperCase();receipt('FILE ACCEPTED. '+C.stages[s.stage][1]+' is expecting you.');beep('stamp');}else if(after)after();return true;}
function btn(label,fn,cls=''){const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=()=>{beep('key');fn();};return b;}
function closePaper(){activePaper=null;$('paperArea').replaceChildren();}
function paper(title,body,actions=[],type='document'){$('computer').classList.remove('focused');beep('paper');activePaper=type;const node=document.createElement('article');node.className='sheet';node.setAttribute('aria-label',title);node.innerHTML='<div class="sheet-top"><span>FSA / CASE 004</span><button class="close-paper">PUT BACK</button></div><h2>'+title+'</h2>'+body;makeDraggable(node);node.querySelector('.close-paper').onclick=()=>{beep('paper');closePaper();};const a=document.createElement('div');a.className='paper-actions';actions.forEach(([label,fn,cls])=>a.append(btn(label,fn,cls)));node.append(a);$('paperArea').replaceChildren(node);return node;}
function makeDraggable(node){const handle=node.querySelector('.sheet-top');let drag=null;handle.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const rect=node.getBoundingClientRect(),parent=$('paperArea').getBoundingClientRect();drag={x:e.clientX,y:e.clientY,left:rect.left-parent.left,top:rect.top-parent.top};node.style.transform='none';node.style.animation='none';node.style.left=drag.left+'px';node.style.top=drag.top+'px';handle.setPointerCapture(e.pointerId);beep('paper');});handle.addEventListener('pointermove',e=>{if(!drag)return;node.style.left=Math.max(0,Math.min(innerWidth-node.offsetWidth-20,drag.left+e.clientX-drag.x))+'px';node.style.top=Math.max(55,Math.min(innerHeight-100,drag.top+e.clientY-drag.y))+'px';});handle.addEventListener('pointerup',()=>{drag=null;});}
function field(label,id,options){return '<label>'+label+'<select id="'+id+'">'+options.map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>';}
function viewValue(id){return $(id)?.value||'';}
const studies={night:'Independent night and wet-road trials find inconsistent target detection in some conditions. Dry daylight results did not establish performance there. Low-angle glare was not isolated in these tests.',repeat:'Independent dry daylight trials reproduce the original result. Confidence improves for that narrow condition. Night, wet-road and low-angle-glare performance remain unresolved.',cost:'A buyer survey identifies concern about purchase costs. It informs feasibility questions but does not establish braking performance. Visibility performance remains unresolved.'};
const law='<p><b>CONGRESSIONAL ASSIGNMENT</b></p><p>Establish minimum automatic emergency braking performance requirements for new passenger vehicles.</p><p><b>DELEGATED CHOICES</b><br>Specify test conditions, an objective performance requirement and a reasonable compliance deadline using relevant evidence.</p><p><b>BOUNDARIES</b><br>Use the public proposal, comment and final-rule process. No authority over school curriculum. A proposal is not enforceable.</p><p><b>ENFORCEMENT AUTHORITY</b><br>After the compliance date, investigate suspected violations. Verified violations may require a corrective plan and follow-up tests. New uncovered risks require research and possible separate rulemaking, not retroactive penalties.</p>';
function lawPaper(){paper('PASSENGER VEHICLE SAFETY ACT',law,[['FILE AUTHORITY MAP',()=>s.stage===0?sortPaper():closePaper(),'stamp']]);}
function sortPaper(){const slips=[['duty','Establish the assigned braking standard.'],['tests','Choose evidence-supported test conditions.'],['school','Regulate unrelated school curriculum.'],['procedure','Follow the required public procedure.']];const node=paper('ROUTING SLIPS','<p>Bell has left three stamps: REQUIRED, AGENCY CHOICE, OUTSIDE AUTHORITY.</p>'+slips.map(([id,text])=>'<section class="slip"><p>'+text+'</p><div class="bins" id="bin-'+id+'"></div></section>').join(''),[],'sorting');slips.forEach(([id])=>{const wrap=node.querySelector('#bin-'+id);[['required','REQUIRED'],['choice','CHOICE'],['outside','OUTSIDE']].forEach(([bin,label])=>{const b=btn(s.authority[id]===bin?'✓ '+label:label,()=>{if(act('sort',{slip:id,bin},sortPaper))beep('stamp');},s.authority[id]===bin?'chosen':'');wrap.append(b);});});}
function staffPaper(){paper('PERSONNEL / TECHNICAL LEAD','<p>Career assignments follow relevant skills and qualifications. Select today’s technical lead. Legal counsel, comment review and field specialists join later shifts.</p><div id="jobs"></div><p><small>FSA training ledger · work-block units</small></p>',[],'staff');const wrap=$('jobs');[['engineer','CHEN · Engineer','Sensor design and controlled testing.'],['analyst','ORTIZ · Crash-data analyst','Crash patterns and evidence limitations.'],['legal','PATEL · Legal specialist','Authority, procedure and written explanations.'],['comments','REED · Comment analyst','Sort substantive public issues and source support.'],['investigator','KIM · Compliance investigator','Records, inspections and adopted tests.'],['loyalist','Campaign volunteer','No relevant qualifications supplied.']].forEach(([id,name,desc])=>{const d=document.createElement('div');d.className='slip';d.innerHTML='<b>'+name+'</b><p>'+desc+'</p>';d.append(btn(s.lead===id?'ASSIGNED':'ASSIGN LEAD',()=>act('lead',{job:id},()=>{staffPaper();terminal();receipt('Technical lead assigned. Open the evidence sheets in the binder.');})));wrap.append(d);});}
function evidencePaper(id){act('read',{id});const e=C.evidence[id];paper(e[0].toUpperCase(),'<p><small>FSA training case / supplied findings</small></p><p>'+e[1]+'</p>',[['INITIAL & FILE',()=>{beep('stamp');closePaper();binder('evidence');}]],'evidence');terminal();}
function studyReport(){if(!s.study){receipt('Printer tray empty. Order a study at the computer.');return;}paper('RESEARCH RETURN / '+s.study.toUpperCase(),'<p><small>FSA training case / test finding</small></p><p>'+studies[s.study]+'</p><p>CHEN: “Keep those limits attached.”</p>',s.stage===1?[['ATTACH LIMITS & FILE',()=>act('fileStudy'), 'stamp']]:[['RETURN TO BINDER',()=>binder('evidence')]],'report');}
function proposalPacket(){const items=[['requirement','PROPOSED REQUIREMENT','Draft v1: '+draftText(s.versions[0])],['evidence','EXPLANATION & EVIDENCE','Attach the track evidence, '+s.study+' study, and the limits those findings leave unresolved.'],['comments','PUBLIC INVITATION','Invite comments on the proposed braking requirement, conditions, evidence and implementation schedule. Publish through the Federal Register and open the fictional Regulations.gov docket.']];paper('PROPOSAL / PUBLICATION JACKET','<p>Clip each required item into the package. Then use the publication terminal.</p><div id="packetItems"></div>',[],'packet');for(const [id,label,text]of items){const d=document.createElement('section');d.className='slip';d.innerHTML='<b>'+label+'</b><p>'+text+'</p>';d.append(btn(s.packet.includes(id)?'CLIPPED':'CLIP TO PACKAGE',()=>act('pack',{item:id},proposalPacket)));$('packetItems').append(d);}}
function commentPaper(id){const c=C.comments.find(x=>x[0]===id);paper('DOCKET MAIL / '+c[1].toUpperCase(),'<p>'+c[2]+'</p><p><b>REED’S ROUTING NOTE</b><br>What does this establish, and what needs follow-up?</p>',[[s.comments[id]?'RESPONSE FILED':c[3],()=>act('comment',{id,choice:'evidence'},()=>{beep('stamp');closePaper();binder('mail');terminal();receipt('Response attached to '+c[6]+'.');})],[c[4],()=>act('comment',{id,choice:'identity'})]],'comment');}
function glareReport(){if(!s.glare){receipt('Glare report pending. Run TEST GLARE on the lab computer.');return;}paper('CHEN / LOW-ANGLE GLARE TRIALS','<p><small>FSA training case / test finding</small></p><p>Independent trials reproduce the university’s low-sun-angle detection problem. A test suite without a specified glare condition can miss it.</p><p>Revise the affected visibility test. The original performance measure and compliance schedule remain in place unless separate evidence calls for a change.</p>',[['TAKE TO TEST TERMINAL',()=>{closePaper();focusComputer();}]],'glare');}
function finalPacket(){paper('FINAL REGULATION / SIGNATURE JACKET','<p>Patel has marked four required attachments. Your final rule also needs a monitoring plan and effective/compliance dates.</p><div id="finalParts"></div>',[],'final');[['text','REGULATION TEXT',draftText(s.draft)],['evidence','EVIDENCE EXPLANATION','Retain the original packet, study and glare finding. Choose the explanation to sign on the terminal.'],['responses','SIGNIFICANT-COMMENT RESPONSES','Attach all six recorded issue responses and the reason for the v2 revision.'],['dates','EFFECTIVE & COMPLIANCE DATES','Effective 30 days after publication. Compliance '+s.draft.deadline+' months after publication. Inspections for the new duties begin after that compliance date.']].forEach(([id,t,body])=>{const n=document.createElement('section');n.className='slip';n.innerHTML='<b>'+t+'</b><p>'+body+'</p>';n.append(btn(s.final.includes(id)?'ATTACHED':'ATTACH',()=>act('finalPart',{item:id},finalPacket)));$('finalParts').append(n);});}
function fundingPaper(){paper('ENACTED APPROPRIATION / STAFF NOTICE','<p>Congress as a whole enacted a funding change. The testing office has fewer simultaneous field slots. This is an enacted appropriation, not merely a President’s budget proposal or a committee request.</p><p>Six work blocks are available for the next shift. Your safety duty remains.</p>',[['REPHASE TESTS; RETAIN THE DUTY',()=>act('funding',{action:'schedule'},()=>{closePaper();terminal();receipt('Staff schedule amended. Committee room is ready.');})],['DELETE THE STATUTORY DUTY',()=>act('funding',{action:'erase'})]],'funding');}
function inspectReport(){if(!s.inspected){paper('FIELD REPORT / UNVERIFIED','<p>The compliance date has passed. A credible report says one new passenger vehicle fails the adopted test. A report is a reason to investigate, not a finding of violation.</p>',[['TAKE REPORT TO TEST COMPUTER',()=>{closePaper();focusComputer();}]],'inspection');return;}paper('INSPECTION RETURN / VERIFIED','<p>The inspected vehicle fails the adopted '+(s.draft.measure==='stop'?'stop-before-target':'maximum-impact-speed')+' requirement under a covered condition. The duty is now in force.</p><p>Authority card: require an authorized corrective plan and follow-up testing.</p>',[['ISSUE CORRECTIVE PLAN & RETEST',()=>act('enforce',{action:'correct'},()=>{closePaper();terminal();receipt('Corrective action opened under the existing standard.');})],['ADD A NEW REQUIREMENT RETROACTIVELY',()=>act('enforce',{action:'retroactive'})]],'inspection');}
function riskPaper(){paper('NEW RISK / OUTSIDE CURRENT TEST','<p>A report describes a bicycle interaction not covered by the adopted requirement. Current testing finds no violation of the existing standard.</p>',[['REFER FOR RESEARCH / POSSIBLE RULEMAKING',()=>act('risk',{action:'research'},()=>{closePaper();terminal();receipt('New-risk research referral filed.');})],['FINE FOR THE UNWRITTEN REQUIREMENT',()=>act('risk',{action:'fine'})]],'risk');}
function spendingPaper(){paper('CONTRACTOR INVOICE / SPENDING REVIEW','<p>The testing contract pays for approved track work. An invoice includes unrelated travel. Compare the invoice and work records with what the contract authorized.</p>',[['REVIEW RECORDS; REFER UNRELATED CHARGE',()=>act('spending',{action:'records'},()=>{closePaper();terminal();receipt('Contractor spending review filed.');})],['APPROVE EVERYTHING; AGENCY MONEY WAS AVAILABLE',()=>act('spending',{action:'approve'})]],'spending');}
function courtPaper(){const remand=s.court==='remand';paper('COURT ORDER / '+(remand?'REMAND':'RULE UPHELD'),'<p>'+ (remand?'The record cites the feasibility memo but does not explain why your '+s.draft.deadline+'-month compliance period is reasonable. The agency must supply that explanation. <b>The rule remains operative under this order.</b>':'The retained record explains authority, procedures, glare-test revision and compliance timing. The challenge does not identify a defect requiring the rule to be sent back.')+'</p><p>The court reviews legality and reasoning. It does not simply choose its preferred test conditions or automatically accept the agency’s reading of the law.</p>',[[remand?'TAKE ORDER TO LEGAL TERMINAL':'FILE ORDER / CONTINUE MONITORING',()=>remand?(closePaper(),focusComputer()):act('court',{action:'retain'})]],'court');}
function draftText(v){if(!v)return 'No draft filed.';return 'Conditions: '+({daynight:'dry daylight + night',daynightwet:'daylight + night + wet-road'}[v.conditions])+(v.glare?' + specified low-angle glare':'')+'. Requirement: '+(v.measure==='stop'?'stop before the stationary target from 30 km/h in the defined trial':'impact speed no greater than 10 km/h from a 30 km/h approach in the defined trial')+'. Compliance: '+v.deadline+' months.';}
function binder(tab='index'){const node=paper('CASE 004 / WORKING BINDER','<nav class="tabbed" id="binderTabs"></nav><div id="binderBody"></div>',[],'binder');[['index','ASSIGNMENT'],['authority','LAW'],['evidence','EVIDENCE'],['mail','DOCKET'],['versions','RULE HISTORY'],['resources','STAFF']].forEach(([id,t])=>$('binderTabs').append(btn(t,()=>binder(id))));const b=$('binderBody');if(tab==='index'){b.innerHTML='<h3>'+C.stages[s.stage][0]+'</h3><p>'+C.stages[s.stage][2]+'</p>';b.append(btn('PICK UP CURRENT FILE',assignment));if(s.stage===8){b.append(btn('NEW-RISK REPORT',riskPaper),btn('CONTRACTOR INVOICE',spendingPaper));}if(s.stage===10)b.append(btn('SUCCESSOR HANDOFF',debriefPaper));}
if(tab==='authority'){b.innerHTML=law;}
if(tab==='evidence'){for(const [id,e]of Object.entries(C.evidence))b.append(btn((s.read.includes(id)?'✓ ':'')+e[0],()=>evidencePaper(id)));if(s.study)b.append(btn('STUDY RETURN',studyReport));if(s.glare)b.append(btn('GLARE RETURN',glareReport));}
if(tab==='mail'){if(s.stage<4){b.innerHTML='<p>Docket has not opened.</p>';return;}for(const c of C.comments)b.append(btn((s.comments[c[0]]?'✓ ':'')+c[1],()=>s.stage===4?commentPaper(c[0]):paper(c[1],'<p>'+c[2]+'</p><p>Response: '+esc(s.comments[c[0]]?.source||'not filed')+'</p>')));if(s.stage===4)b.append(btn('CLOSE REVIEW / REFER GLARE FOR TEST',()=>act('closeComments'), 'stamp'));}
if(tab==='versions'){b.innerHTML=s.versions.map(v=>'<section class="slip"><h3>VERSION '+v.version+'</h3><p>'+draftText(v)+'</p><p>Reason: '+esc(v.reason)+'</p></section>').join('')||'<p>No draft saved yet.</p>';if(s.published)b.innerHTML+='<p><b>FINAL RULE PUBLISHED</b><br>Monitoring: records, inspections and adopted tests.</p>';}
if(tab==='resources'){b.innerHTML='<p>FSA training ledger · '+s.blocks+' work blocks remain this shift.</p><p>Technical lead: '+esc(s.lead||'unassigned')+'</p><p>Patel: law and procedure.<br>Reed: substantive comment review.<br>Kim: inspections and spending records.</p><p>Career assignments follow qualifications. A funding reduction changes scheduling; it does not erase a statutory duty.</p>';if(s.stage===1)b.append(btn('ASSIGN TECHNICAL LEAD',staffPaper));}}
function assignment(){switch(s.stage){case 0:lawPaper();break;case 1:staffPaper();break;case 2:paper('DRAFTING INSTRUCTIONS','<p>Chen: “Make the requirement testable. Choose conditions, a performance measure and a compliance period. The study leaves limits; put those in your reason.”</p>',[['USE THE COMPUTER',()=>{closePaper();focusComputer();}]]);break;case 3:proposalPacket();break;case 4:binder('mail');break;case 5:glareReport();break;case 6:finalPacket();break;case 7:fundingPaper();break;case 8:inspectReport();break;case 9:courtPaper();break;case 10:debriefPaper();break;}}
function terminal(){const head=C.stages[s.stage];$('program').textContent=head[0]+' / FSA-04';let html='<p>'+head[2]+'</p>',fields='';switch(s.stage){case 0:html='<p>AUTHORIZATION PENDING<br>Bell is calling extension 04.</p><p>Read the congressional assignment on your desk.</p>';break;
case 1:html='<p>CHEN / RESEARCH SCHEDULER</p><p>Lead: '+esc(s.lead||'not assigned')+'<br>Files reviewed: '+s.read.length+'/5<br>Work blocks: '+s.blocks+'</p><p>Order one follow-up:<br>STUDY NIGHT — night/wet trials<br>STUDY REPEAT — dry daylight replication<br>STUDY COST — buyer cost survey</p>'+(s.study?'<p>Report is in the printer.</p>':'');break;
case 2:fields=field('Test conditions','conditions',[['daynight','Dry daylight + night'],['daynightwet','Daylight + night + wet-road']])+field('Pass / fail requirement','measure',[['stop','Stop before target from 30 km/h'],['impact','Impact speed ≤10 km/h from 30 km/h approach'],['vague','System must be safe enough']])+field('Compliance after publication','deadline',[['18','18 months · faster rollout; tighter tooling schedule'],['24','24 months · more tooling time; longer transition']])+'<label>Evidence / limits note<textarea id="draftReason">'+esc(s.study==='night'?'Night/wet results expose inconsistent detection. The draft must measure those conditions; remaining uncertainties need continued testing.':'Available trials support narrow claims. These conditions need verification before broad readiness is claimed.')+'</textarea></label>';html='<p>DRAFT v1 / '+esc(s.study)+' study attached.</p><p>Coverage: '+(s.study==='night'?'known visibility gap':'visibility uncertainty remains')+'. More conditions add lab work. An earlier deadline tightens the production schedule.</p><p>Type SAVE DRAFT to file.</p><div id="effects" aria-live="polite"></div>';break;
case 3:html='<p>PUBLICATION QUEUE<br>Attachments: '+s.packet.length+'/3</p><p>Federal Register: proposed rule publication.<br>Regulations.gov: public docket and comments.</p><p>Type PUBLISH PROPOSAL.<br>Publication does not make a proposal enforceable.</p>';break;
case 4:html='<p>DOCKET FSA-004 / COMMENT PERIOD CLOSED</p><p>Responses filed: '+Object.keys(s.comments).length+'/6</p><p>Reed: “Six issues. Not six votes. Open the mail in your case binder.”</p><p>Type CLOSE DOCKET when all responses are filed.</p>';break;
case 5:if(!s.glare){html='<p>UNIVERSITY FINDING REFERRED<br>Low-angle glare was not isolated in the initial packet.</p><p>Type TEST GLARE. Chen will send the return to your printer.</p>';}else{html='<p>GLARE RETURN READY / REVISION v2</p><p>Only the affected visibility provision changes. Your performance measure and deadline remain.</p><p>Type SAVE REVISION after legal scope review.</p>';fields=field('Legal review','scope',[['within','Within proposed visibility conditions; explain finding'],['supplement','Material expansion; publish supplement and reopen comments']])+'<label>Revision reason<textarea id="revisionReason">Independent glare trials reproduce the university finding. Add the specified low-angle-glare condition to detect this test blind spot.</textarea></label>'; }break;
case 6:html='<p>FINAL PUBLICATION QUEUE<br>Attachments: '+s.final.length+'/4</p><p>Effective: publication +30 days.<br>Compliance: publication +'+s.draft.deadline+' months.</p><p>Type ISSUE FINAL.</p>';fields=field('Monitoring plan','monitor',[['records-tests','Records review + inspections + adopted tests'],['poll','Approval poll only']])+field('Retained feasibility explanation','explanation',[['full','Explain deadline using tooling schedule and test workload'],['brief','Cite feasibility memo; omit timing explanation']]);break;
case 7:html='<p>COMMITTEE RECORD TERMINAL</p><p>A hearing is ordinary oversight. Bring your file, not a promise to please the committee.</p><p>Attach your testimony, then use the desk microphone.</p>';fields=field('Decision record','hearingRecord',[['v2','v2 revision + independent glare finding'],['slogan','Campaign slogans only']])+field('Authority','hearingAuthority',[['delegated','Congress delegated test details within the safety duty'],['unlimited','Agency can create any duty it wants']])+field('Committee power / limit','hearingLimit',[['congress','Scrutiny/testimony; Congress as a whole enacts statutory/funding changes'],['rewrite','Committee alone rewrites the rule and spending law']]);break;
case 8:html='<p>FIELD STATION / COMPLIANCE DATE HAS PASSED</p><p>'+draftText(s.draft)+'</p><p>INSPECT VEHICLE — verify suspected failure<br>FILES — new-risk and spending reports<br>CLOSE FIELD — file all three reviews</p><p>Inspection '+(s.inspected?'verified':'pending')+' · corrective route '+(s.enforced?'filed':'pending')+'<br>New risk '+(s.newRisk?'referred':'pending')+' · spending '+(s.spending?'reviewed':'pending')+'</p>';break;
case 9:html='<p>AGENCY COUNSEL / COURT ORDER</p><p>'+ (s.court==='remand'?'Remand: missing timing explanation. Rule remains operative. Repair the specified reasoning; no automatic cancellation.':'Rule upheld on retained authority, procedure and reasoning. File the court order from your inbox.')+'</p>';if(s.court==='remand')fields='<label>Supplemental feasibility explanation<textarea id="repairReason">The '+s.draft.deadline+'-month compliance period allows the supplier tooling, certification and repeat testing identified in the production schedule while retaining the safety duty.</textarea></label><p>Type REPAIR RECORD.</p>';break;
case 10:html='<p>CASE 004 / DIRECTOR’S OFFICE</p><p>Rule: issued.<br>Revision history retained.<br>Oversight: answered.<br>Compliance: investigated and acted on.<br>Court: '+s.court+(s.repaired?' / repaired':'')+'.</p><p>Leave the handoff on your desk. Type FILES to review the whole record.</p>';break;}
$('terminal').innerHTML=html+'<div class="fields">'+fields+'</div>';$('terminalFeedback').textContent='';if(s.stage===2){const update=()=>{$('effects').textContent='CHEN / '+(viewValue('conditions')==='daynightwet'?'Wet-road coverage added; more lab work. ':'Daylight/night coverage; wet-road uncertainty remains. ')+(viewValue('measure')==='vague'?'No objective pass/fail test. ':'Repeatable pass/fail test. ')+(viewValue('deadline')==='18'?'Tighter tooling schedule.':'More tooling time; later compliance.');};['conditions','measure','deadline'].forEach(id=>$(id).onchange=update);update();}$('commandInput').placeholder=s.stage===1?'STUDY NIGHT':s.stage===2?'SAVE DRAFT':s.stage===5?s.glare?'SAVE REVISION':'TEST GLARE':'HELP';}
function focusComputer(){closePaper();$('computer').classList.add('focused');terminal();beep('key');$('commandInput').focus();}
function hangup(){ $('phone').classList.remove('picked');$('call').hidden=true;}
function call(){closePaper();$('computer').classList.remove('focused');$('phone').classList.remove('ringing');$('phone').classList.add('picked');$('call').hidden=false;beep('ring');phonePage=0;if(!s.called)act('call');renderCall();}
function renderCall(){let lines,caller='BELL / DIRECTOR';if(s.stage===4&&!s.priority){caller='EXECUTIVE OFFICE';lines=['The President wants faster action on vehicle safety. Give this work priority.','The statutory duty and public procedures still apply. What do you tell the office?'];}else if(s.stage===0){lines=['Welcome aboard. Congress passed the vehicle safety law. Our agency must make it work.','Pick up the assignment in your IN tray. Sort the duty, the choices and the limits.','Then report to Chen. And please stop watering the plastic plant.'];}else{lines=[C.stages[s.stage][2],'Your case binder keeps the law, evidence, rule history and staff ledger. Put the receiver down and use the objects on your desk.'];}
$('caller').textContent=caller;const node=$('speech');node.replaceChildren();const p=document.createElement('p');p.textContent='“'+lines[phonePage]+'”';node.append(p);if(phonePage<lines.length-1)node.append(btn('LISTEN',()=>{phonePage++;renderCall();}));else if(s.stage===4&&!s.priority){node.append(btn('PRIORITIZE LAWFULLY; KEEP PROCEDURES',()=>act('priority',{action:'lawful'},()=>{hangup();receipt('Presidential direction logged. Docket procedures continue.');})),btn('SKIP THE LAW AND COMMENTS',()=>act('priority',{action:'skip'})));}}
function takePrinter(){beep('paper');if(s.stage===1)studyReport();else if(s.stage===5)glareReport();else if(s.stage===8)inspectReport();else if(s.stage===9)courtPaper();else if(s.stage===10)caseReport();else assignment();}
function debriefPaper(){const d=s.debrief;paper('LEAVE A NOTE FOR YOUR SUCCESSOR','<p>Bell: “Tell the next team what you did, what changed and who checked you.”</p>'+field('Duty and discretion','duty',[['standard-tests','Congress required a standard; agency chose test details.'],['','Choose an entry…']])+'<label>One evidence-driven revision<textarea id="debriefRevision">'+esc(d.revision||'Independent glare testing exposed a blind spot. We added a glare condition in v2 and retained the earlier record.')+'</textarea></label>'+field('Check on agency authority','check',[['committee-court','Committee requested testimony; court reviewed legality/reasons. Neither simply chose its favorite test.'],['','Choose an entry…']]),[['FILE HANDOFF',()=>act('debrief',{duty:viewValue('duty'),revision:viewValue('debriefRevision').trim(),check:viewValue('check')},caseReport),'stamp']],'debrief');}
function caseReport(){paper('CASE 004 / COMPLETED RECORD','<div class="completed-stamp">FILED · ACCOUNTABLE IMPLEMENTATION</div><p>'+draftText(s.draft)+'</p><p><b>EVIDENCE</b><br>Five source sheets, '+esc(s.study)+' study, significant comments and independent glare return.</p><p><b>CLARITY / READINESS</b><br>Objective test; '+s.draft.deadline+'-month compliance period; records and inspection plan.</p><p><b>LIMITS</b><br>Bicycle interactions remain an open research file. Keep collecting evidence under conditions the current tests do not cover.</p><p><b>ACCOUNTABILITY</b><br>Committee testimony filed. Court '+s.court+(s.repaired?' repaired':'')+'. Existing-rule violation and contractor spending reviewed.</p><p><b>YOUR HANDOFF</b><br>'+esc(s.debrief.revision||'Successor note not yet filed.')+'</p>',[['READ FULL CASE LOG',()=>paper('CASE HISTORY',s.record.map(x=>'<p>• '+esc(x)+'</p>').join(''))],['LEAVE / REVISE HANDOFF',debriefPaper]],'report');}
function renderRoom(){visibleStage=s.stage;closePaper();hangup();$('computer').classList.remove('focused');$('doorNext').hidden=true;$('office').dataset.room=s.stage;$('room').textContent=C.stages[s.stage][1].toUpperCase();$('badge').textContent=['DESK 04 / POLICY ASSISTANT','LAB 02 / EVIDENCE TEAM','OFFICE 12 / RULE WRITER','PUBLICATIONS / DOCKET 004','DOCKET ROOM / ISSUE REVIEW','LAB 02 / RESEARCH RETURN','OFFICE 12 / FINAL RECORD','CAPITOL / AGENCY WITNESS','FIELD 06 / COMPLIANCE TEAM','COUNSEL / RECORD REVIEW','DIRECTOR / CASE LEAD'][s.stage];$('sticky').textContent=C.stages[s.stage][2];$('inboxTitle').textContent=['CONGRESSIONAL ASSIGNMENT','PERSONNEL / QUALIFICATIONS','DRAFTING INSTRUCTIONS','PUBLICATION JACKET','PUBLIC COMMENTS','GLARE RESEARCH RETURN','FINAL SIGNATURE JACKET','ENACTED FUNDING LETTER','SUSPECTED TEST FAILURE','COURT ORDER','SUCCESSOR HANDOFF'][s.stage];$('printLabel').textContent=s.stage===9?'COURT ORDER':s.stage===5?'GLARE RETURN':'TEST RETURN';$('clock').textContent=s.stage>=8?'18+ MONTHS LATER':s.stage>=5?'THU 09:14':s.stage>=3?'WED 10:22':'MON 08:03';$('microphone').hidden=s.stage!==7;$('printer').classList.toggle('empty',!(s.study||s.glare||s.inspected||s.court));$('phone').classList.toggle('ringing',!s.called||(s.stage===4&&!s.priority));terminal();if(s.stage===4&&!s.priority)beep('ring');if(s.stage===5){$('office').classList.add('rattle');setTimeout(()=>$('office').classList.remove('rattle'),600);beep('printer');}if(s.stage===7)receipt('Committee room. Bring the adopted revision and its evidence to the microphone.');}
function command(text){const c=text.trim().toUpperCase().replace(/\s+/g,' ');if(c==='HELP'){$('terminalFeedback').textContent=({0:'Read the assignment in your IN tray.',1:'STUDY NIGHT, STUDY REPEAT, STUDY COST. First assign staff and read five evidence sheets.',2:'Choose three draft fields, then SAVE DRAFT.',3:'Assemble the jacket, then PUBLISH PROPOSAL.',4:'Open six docket letters, answer the phone, then CLOSE DOCKET.',5:s.glare?'SAVE REVISION after entering reason and scope.':'TEST GLARE',6:'Attach four required records, choose monitoring and explanation, then ISSUE FINAL.',7:'Prepare the testimony fields here, then click the microphone on your desk.',8:'INSPECT VEHICLE; FILES for other reports; CLOSE FIELD when complete.',9:'REPAIR RECORD if remanded; otherwise file the court order.',10:'FILES opens the complete case.'})[s.stage];return;}
if(c==='FILES'){binder();return;}if(c==='LAW'){lawPaper();return;}if(c==='PHONE'){call();return;}if(c==='STAFF'){staffPaper();return;}if(c==='READ REPORT'){takePrinter();return;}
if(c.startsWith('STUDY ')){if(act('study',{id:c.slice(6).toLowerCase()},()=>{terminal();beep('printer');$('printer').classList.remove('empty');receipt('Research return delivered. Collect it from the printer.');}))return;}
else if(c==='SAVE DRAFT'){act('draft',{conditions:viewValue('conditions'),measure:viewValue('measure'),deadline:viewValue('deadline'),reason:viewValue('draftReason')});}
else if(c==='PUBLISH PROPOSAL'){act('proposal',{status:'proposal'});}
else if(c==='ENFORCE PROPOSAL'){act('proposal',{status:'enforce'});}
else if(c==='CLOSE DOCKET'){act('closeComments');}
else if(c==='TEST GLARE'){act('glare',{},()=>{terminal();beep('printer');$('printer').classList.remove('empty');receipt('Chen’s glare report is in the printer.');});}
else if(c==='SAVE REVISION'){act('revise',{scope:viewValue('scope'),reason:viewValue('revisionReason')});}
else if(c==='ISSUE FINAL'){act('issue',{monitor:viewValue('monitor'),explanation:viewValue('explanation')});}
else if(c==='INSPECT VEHICLE'){act('inspect',{},()=>{terminal();beep('printer');receipt('Inspection complete. Collect the verified return.');});}
else if(c==='CLOSE FIELD'){act('finishField');}
else if(c==='REPAIR RECORD'){act('court',{action:'repair',reason:viewValue('repairReason')});}
else{$('terminalFeedback').textContent='COMMAND NOT FOUND. Type HELP for this workstation.';}}
function hearing(){if(s.stage!==7)return;const answer={record:viewValue('hearingRecord'),authority:viewValue('hearingAuthority'),limit:viewValue('hearingLimit')};paper('COMMITTEE MICROPHONE / ON THE RECORD','<p>“What changed, why did you change it, what authorized you, and what resources did you use?”</p><p>Your attached testimony: '+esc(answer.record==='v2'?'v2 revision and independent glare finding':'campaign slogans')+'.</p><p>Glare findings required a test revision. The safety law delegated test details. Agency staff testing uses appropriated resources; the enacted funding letter changes scheduling.</p>',[['GIVE TESTIMONY',()=>act('hearing',answer),'stamp']],'testimony');}
const randomRequests=[['records-copy','Records clerk','Patel needs the version history for the legal file.','ATTACH v1 + v2','You attach both versions and their recorded reasons.'],['printer-jam','Office services','The printer has spat out a duplicate track return.','MATCH TO CASE 004 / FILE COPY','Duplicate matched to its source. The evidence has not changed.'],['lab-label','Chen / lab delivery','A test sheet arrived without its case label. Check the case number before filing.','MARK CASE 004 / LAB RETURN','Test sheet matched to the correct case.']];
function delivery(){const available=randomRequests.filter(x=>!s.events.includes(x[0])&&(x[0]!=='records-copy'||s.versions.length>=2));if(!available.length)return;eventNow=available[Math.floor(Math.random()*available.length)];$('deliveryLabel').textContent=eventNow[1].toUpperCase();$('courier').hidden=false;beep('stamp');setTimeout(()=>beep('ring'),180);}
function openDelivery(){if(!eventNow)return;const e=eventNow;$('courier').hidden=true;paper('URGENT / '+e[1].toUpperCase(),'<p>'+e[2]+'</p>',[[e[3],()=>act('event',{id:e[0]},()=>{receipt(e[4]);closePaper();eventNow=null;eventDue=Date.now()+45000+Math.random()*45000;}),'stamp']],'delivery');}
const D=window.DocketData, baseRoom=renderRoom,baseAct=act,baseBinder=binder,baseTerminal=terminal;
const work=document.createElement('section');work.id='workscene';work.hidden=true;work.setAttribute('aria-label','Agency workstation');$('play').append(work);
function ui(){if(!s.immersive)s.immersive={packets:{},routes:{},docketPage:0,docketFilter:'all',docketSearch:'',selectedEntry:701,duplicateGrouped:false,attachments:[],rig:'night',editor:{conditions:'daynight',measure:'stop',deadline:'18'}};return s.immersive;}
function leaveWork(){work.hidden=true;$('office').classList.remove('working');activePaper=null;}
function scene(mode,title,html){closePaper();hangup();$('computer').classList.remove('focused');activePaper='work';work.hidden=false;work.dataset.mode=mode;$('office').classList.add('working');work.innerHTML='<div class="work-top"><button id="backDesk">DESK 04</button><span>'+title+'</span><button id="caseShelf">CASE FILE</button></div><div id="workbody">'+html+'</div>'; work.scrollTop=0;$('backDesk').onclick=()=>{beep('paper');leaveWork();};$('caseShelf').onclick=()=>{leaveWork();binder();};}
act=function(type,p={},after){const old=s.stage,ok=baseAct(type,p,after);if(ok&&old!==s.stage){leaveWork();ui().arrival=true;save();}return ok;};
renderRoom=function(){leaveWork();baseRoom();$('inboxTitle').textContent=['ROUTING SLIPS','LAB ASSIGNMENT','RULE DRAFT','PUBLICATION PACKET','DOCKET TRANSFER','TEST RETURN','SIGNATURE FILE','TESTIMONY BINDER','FIELD CASES','COURT RETURN','HANDOFF'][s.stage];$('sticky').textContent=['Bell / ext. 04','Chen / ext. 01','Draft station / 12','Dispatch / Register','6,842 entries waiting. — Reed','Glare rig reserved. — Chen','Patel needs the signed jacket.','Document camera + microphone.','Vehicle bay 06 is ready.','Counsel / ext. 03','Leave your file in OUT.'][s.stage];};
function carry(el,id){el.draggable=true;el.dataset.carry=id;el.classList.add('carry');el.setAttribute('aria-pressed','false');el.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain',id);el.classList.add('lifting');beep('paper');});el.addEventListener('dragend',()=>el.classList.remove('lifting'));el.onclick=()=>{work.querySelectorAll('[data-carry]').forEach(x=>x.setAttribute('aria-pressed','false'));el.setAttribute('aria-pressed','true');work.dataset.held=id;beep('paper');};}
function pocket(el,fn){el.classList.add('drop-pocket');el.ondragover=e=>{e.preventDefault();el.classList.add('over');};el.ondragleave=()=>el.classList.remove('over');el.ondrop=e=>{e.preventDefault();el.classList.remove('over');const id=e.dataTransfer.getData('text/plain');if(id){fn(id);work.dataset.held='';}};el.onclick=()=>{const id=work.dataset.held;if(id){work.dataset.held='';fn(id);}else{el.classList.add('over');setTimeout(()=>el.classList.remove('over'),500);}};}
function pickup(id,title,sub=''){const b=btn(title,()=>{},'physical-card');b.id=id;b.innerHTML='<span class="card-pin"></span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small>';return b;}
function intake(){scene('routing','INTAKE / ROUTING TABLE','<div class="routing-table"><div class="law-strip">PASSENGER VEHICLE SAFETY ACT / Congress: establish an AEB standard. Agency: specify tests and compliance timing. Follow public procedure. No school-curriculum authority.</div><div class="loose-papers" id="loose"></div><div class="routing-trays" id="trays"></div></div>');[['duty','ESTABLISH STANDARD','Congressional assignment'],['tests','SPECIFY TEST CONDITIONS','Technical specification'],['procedure','PUBLIC PROPOSAL + COMMENTS','Required procedure'],['school','CHANGE SCHOOL CURRICULUM','Incoming request']].forEach(([id,t,sub])=>{if(s.authority[id])return;const b=pickup('slip-'+id,t,sub);carry(b,id);$('loose').append(b);});[['required','MANDATED'],['choice','AGENCY SPECIFICATIONS'],['outside','RETURN TO SENDER']].forEach(([bin,label])=>{const b=btn(label,()=>{},'physical-tray');b.innerHTML='<span>'+label+'</span><small>'+Object.values(s.authority).filter(x=>x===bin).length+' FILED</small>';$('trays').append(b);pocket(b,id=>{if(act('sort',{slip:id,bin},intake))beep('stamp');});});}
function lab(){const model=ui();if(s.stage===5)model.rig='glare';scene('lab','CHEN / VEHICLE TEST BAY','<div class="lab-grid"><div class="staff-rack"><span class="engraved">TECHNICAL STAFF</span><div id="badgeRack"></div><button id="leadSocket" class="badge-socket">'+(s.lead?esc(s.lead.toUpperCase()):'LEAD BADGE')+'</button><span class="engraved">SOURCE FILES</span><div id="sourceRack"></div></div><div class="rig"><div class="rig-header">TRACK RIG 02 <small>TRAINING VEHICLE / 30 km/h</small></div><div class="track" data-condition="'+model.rig+'"><div class="sun"></div><div class="rain"></div><div class="roadline"></div><div class="test-car" id="testCar"><i></i><i></i></div><div class="target-car"></div><span class="track-label" id="trackLabel">'+(s.glare?'GLARE RETURN':s.study?'RETURN READY':'SENSORS IDLE')+'</span></div><div class="rig-controls"><button id="cycleConditions" class="knob">'+model.rig.toUpperCase()+'</button><div><span class="engraved">CONDITIONS</span><p>DAY / NIGHT / COST / GLARE</p></div><button id="runRig" class="run-switch">RUN</button></div><div id="labTape" class="lab-tape"></div><button id="reportSlot" class="report-slot">COLLECT TRACK RETURN</button></div></div>');[['engineer','CHEN','ENGINEERING'],['analyst','ORTIZ','CRASH DATA'],['legal','PATEL','COUNSEL']].forEach(([id,name,role])=>{const b=pickup('badge-'+id,name,role);carry(b,'staff:'+id);$('badgeRack').append(b);});pocket($('leadSocket'),id=>{if(!id.startsWith('staff:'))return;act('lead',{job:id.slice(6)},lab);});Object.entries(C.evidence).forEach(([id,e])=>{const b=btn((s.read.includes(id)?'✓ ':'')+e[0],()=>{if(s.stage===1)act('read',{id});$('labTape').innerHTML='<b>'+esc(e[0])+'</b><br>'+esc(e[1]);b.textContent='✓ '+e[0];},'source-tab');$('sourceRack').append(b);});$('cycleConditions').onclick=()=>{const options=s.stage===5?['glare','night','day']:['night','day'];model.rig=options[(options.indexOf(model.rig)+1)%options.length];save();lab();};if(s.stage===5)model.rig='glare';$('runRig').onclick=()=>{if(s.stage===1){if(!act('study',{id:model.rig==='day'?'repeat':'night'}))return;}else if(s.stage===5){if(!s.glare&&!act('glare'))return;}else return;rigInMotion=true;beep('printer');$('testCar').classList.add('driving');$('trackLabel').textContent='RUNNING / SENSOR CAPTURE';$('runRig').disabled=true;setTimeout(()=>{rigInMotion=false;if(!$('trackLabel'))return;$('trackLabel').textContent=model.rig==='day'?'DAYLIGHT RETURN RECORDED':'DETECTION INCONSISTENCY';$('labTape').textContent=s.stage===5?'GLARE / Low-angle visibility finding reproduced. Add this condition to the test specification.':studies[s.study];$('reportSlot').classList.add('ready');},1400);};$('reportSlot').onclick=()=>{if(rigInMotion){receipt('Track rig: capture still running.');return;}if(s.stage===1&&s.study)researchDesk();else if(s.stage===5&&s.glare)revisionTable();else receipt('No track return in the slot.');};if(s.study&&s.stage===1)$('labTape').textContent=studies[s.study];if(s.glare&&s.stage===5)$('labTape').textContent='GLARE / Finding reproduced. Return ready.';}
function researchDesk(){scene('assembly','RESEARCH / RECORD RETURN','<div class="assembly-table"><div class="loose-papers" id="loose"></div><button class="file-pocket" id="returnPocket">CASE 004<br><small>EVIDENCE & LIMITS</small></button><button class="rubber-stamp" id="fileReturn">RECEIVED</button><div class="work-note">CHEN: “Keep the limits with the finding.”</div></div>');const b=pickup('study-paper','TRACK RETURN',studies[s.study]);carry(b,'study');$('loose').append(b);pocket($('returnPocket'),id=>{if(id==='study'){ui().returnClipped=true;save();b.classList.add('filed-card');$('returnPocket').classList.add('filled');beep('paper');}});$('fileReturn').onclick=()=>{if(!ui().returnClipped){receipt('The track return is still loose.');return;}act('fileStudy');};}
function editor(){const e=ui().editor;scene('editor','FSA WORD PROCESSOR / RULE.DOC','<div class="word-app"><div class="app-menu">FILE &nbsp; EDIT &nbsp; INSERT &nbsp; RECORD <span>WORKING DRAFT / UNSIGNED</span></div><div class="editor-layout"><div class="rule-page"><span class="paper-id">FSA-004 / PROPOSED REQUIREMENT</span><h2>AUTOMATIC EMERGENCY BRAKING</h2><p>New passenger vehicles shall meet the following requirement in the defined trial:</p><button id="measureLever" class="inline-field">'+(e.measure==='stop'?'STOP BEFORE TARGET':'IMPACT ≤10 km/h')+'</button><p>Approach speed: <b>30 km/h</b>.</p><button class="condition-strip" id="conditionStrip"></button><label>Compliance period <input type="range" min="18" max="24" step="6" value="'+e.deadline+'" id="calendarSlider"><span id="calendarLabel">'+e.deadline+' months</span></label><label>Record note<textarea id="recordNote">'+esc(ui().draftNote||'')+'</textarea></label></div><div class="editor-tools"><span class="engraved">TEST CONDITIONS</span><button id="wetTile" class="condition-tile">WET-ROAD TEST</button><div class="timeline"><i></i><b id="timelineDate">'+e.deadline+' MONTHS</b></div><p id="editorEffect">'+(e.conditions==='daynightwet'?'Wet-road coverage / added rig workload':'Daylight + night / wet performance unresolved')+'</p><button id="saveDocument" class="disk-button">SAVE TO CASE DISK</button></div></div></div>');$('conditionStrip').innerHTML='<span>DAYLIGHT</span><span>NIGHT</span>'+(e.conditions==='daynightwet'?'<span>WET</span>':'');carry($('wetTile'),'wet');pocket($('conditionStrip'),id=>{if(id==='wet'){e.conditions='daynightwet';save();editor();}});$('measureLever').onclick=()=>{e.measure=e.measure==='stop'?'impact':'stop';save();editor();};$('calendarSlider').oninput=ev=>{e.deadline=ev.target.value;$('calendarLabel').textContent=e.deadline+' months';$('timelineDate').textContent=e.deadline+' MONTHS';};$('calendarSlider').onchange=save;$('recordNote').oninput=ev=>{ui().draftNote=ev.target.value;save();};$('saveDocument').onclick=()=>act('draft',{...e,reason:viewValue('recordNote')||'Draft links the supplied track record and remaining visibility limits.'});}
function packetTable(final=false){const ids=final?['text','evidence','responses','dates']:['requirement','evidence','comments'];const names=final?['RULE v'+s.versions.at(-1).version,'TEST RECORD','DOCKET RESPONSES','EFFECTIVE / COMPLIANCE CALENDAR']:['DRAFT v'+s.versions.at(-1).version,'TEST RECORD','COMMENT INVITATION'];const filed=final?s.final:s.packet;scene('assembly',final?'PATEL / FINAL SIGNATURE TABLE':'PUBLICATION / ASSEMBLY TABLE','<div class="assembly-table"><div class="loose-papers" id="loose"></div><button class="file-pocket" id="packetPocket">'+(final?'FINAL REGULATION':'PROPOSED RULE')+'<br><small>'+filed.length+' / '+ids.length+' ATTACHED</small></button><button class="paperclip-tool" id="clipTool">CLIP</button><button class="rubber-stamp" id="releaseStamp">'+(final?'ISSUE':'PROPOSED')+'</button><button class="out-tray" id="dispatchSlot">FEDERAL REGISTER<br><small>DISPATCH</small></button><div class="work-note">'+(final?'COMPLIANCE: '+s.draft.deadline+' MONTHS<br>EFFECTIVE: +30 DAYS':'PUBLIC DOCKET OPENS AFTER DISPATCH')+'</div>'+(final?'<label class="signature-note">FEASIBILITY NOTE<textarea id="feasibilityNote" placeholder="Production schedule / testing workload"></textarea></label>':'')+'</div>');ids.forEach((id,i)=>{if(filed.includes(id))return;const b=pickup('packet-'+id,names[i],id==='dates'?'30 days / '+s.draft.deadline+' months':id==='comments'?'Proposed visibility conditions, evidence and timing':id==='responses'?'Six issue records and dispositions':'CASE 004');carry(b,'attach:'+id);$('loose').append(b);});pocket($('packetPocket'),id=>{if(!id.startsWith('attach:'))return;ui().pendingClip=id.slice(7);save();const n=$('packet-'+ui().pendingClip);if(n)n.classList.add('at-pocket');$('clipTool').classList.add('ready');});$('clipTool').onclick=()=>{const item=ui().pendingClip;if(!item){receipt('Place a sheet in the jacket first.');return;}ui().pendingClip=null;act(final?'finalPart':'pack',{item},()=>{beep('stamp');packetTable(final);});};$('releaseStamp').onclick=()=>{if(filed.length!==ids.length){receipt('Loose attachments remain on the table.');return;}ui().packetStamped=final?'final':'proposal';ui().finalNote=final?viewValue('feasibilityNote'):'';save();$('packetPocket').classList.add('stamped');$('packetPocket').innerHTML+='<b class="ink-stamp">'+(final?'ISSUED':'PROPOSED')+'</b>';carry($('packetPocket'),'sealed-packet');beep('stamp');};pocket($('dispatchSlot'),id=>{if(id!=='sealed-packet'||ui().packetStamped!==(final?'final':'proposal')){receipt('Dispatch clerk: the jacket needs its stamp.');return;}if(final)act('issue',{monitor:'records-tests',note:ui().finalNote||'',links:ui().finalLinks||[]});else act('proposal',{status:'proposal'});});}
let docketCurrent=null;
function docket(){const m=ui(),q=D.query(m.docketSearch,m.docketFilter,m.docketPage,22),reviewed=D.groups.filter(g=>s.comments[g.id]).reduce((a,g)=>a+g.count,0);scene('docket','REGULATIONS / DOCKET FSA-004','<div class="docket-app"><div class="docket-banner"><b>PUBLIC COMMENTS</b><span>'+D.total.toLocaleString()+' ENTRIES</span><span>'+(D.total-reviewed).toLocaleString()+' UNROUTED</span></div><div class="docket-toolbar"><label>FIND <input id="docketSearch" value="'+esc(m.docketSearch)+'" placeholder="Entry ID, phrase or sender"></label><button id="searchDocket">SEARCH</button><button id="groupDuplicates">GROUP EXACT DUPLICATES</button></div><div class="docket-grid"><aside class="docket-folders" id="docketFolders"><button id="allEntries">ALL ENTRIES</button><span class="engraved">WORK QUEUES</span><div id="queueList"></div><span class="engraved">ISSUE FOLDERS</span><div id="issueFolders"></div></aside><div class="docket-list"><div class="list-head">ENTRY / SENDER / SUBJECT</div><div id="entryRows"></div><div class="pagination"><button id="prevEntries">PREV</button><span>'+q.total.toLocaleString()+' results / page '+(m.docketPage+1)+'</span><button id="nextEntries">NEXT</button></div></div><div class="docket-preview" id="commentPreview"><span class="engraved">SELECT A SUBMISSION</span></div></div><div class="docket-bottom"><span id="routingStatus">'+Object.keys(s.comments).length+' ISSUE PACKETS FILED</span><button id="transferDocket">SEND RESEARCH FILE TO CHEN</button></div></div>');$('docketSearch').onkeydown=e=>{if(e.key==='Enter'){$('searchDocket').click();}};$('searchDocket').onclick=()=>{m.docketSearch=$('docketSearch').value;m.docketPage=0;save();docket();};$('allEntries').onclick=()=>{m.docketFilter='all';m.docketPage=0;m.docketSearch='';save();docket();};D.groups.forEach(g=>{const b=btn((s.comments[g.id]?'✓ ':'')+g.title+' ('+g.count.toLocaleString()+')',()=>{m.docketFilter=g.id;m.docketPage=0;m.docketSearch='';save();docket();},'queue-item');$('queueList').append(b);});for(const [id,t]of [['visibility','VISIBILITY TESTS'],['schedule','IMPLEMENTATION SCHEDULE'],['incidents','INCIDENT LEADS'],['positions','PUBLIC POSITIONS']]){const b=btn(t,()=>{},'issue-folder');$('issueFolders').append(b);pocket(b,carryId=>routeDocket(carryId,id));}q.rows.forEach(r=>{const b=btn('',()=>openEntry(r.number),'entry-row');b.innerHTML='<span>'+r.entry.slice(-6)+'</span><span>'+esc(r.sender)+'</span><span>'+esc(r.subject)+'</span>';$('entryRows').append(b);});$('prevEntries').disabled=m.docketPage===0;$('nextEntries').disabled=(m.docketPage+1)*22>=q.total;$('prevEntries').onclick=()=>{m.docketPage--;docket();};$('nextEntries').onclick=()=>{m.docketPage++;docket();};$('groupDuplicates').onclick=()=>{m.duplicateGrouped=true;m.docketFilter='campaign';m.docketPage=0;save();docket();openEntry(5043);receipt('1,800 exact copies linked. One shared position packet; originals retained.');};$('transferDocket').onclick=()=>{const incomplete=D.groups.filter(g=>!s.comments[g.id]);if(incomplete.length){receipt('Reed: '+incomplete[0].title+' still needs a destination.');return;}if(!s.priority){receipt('Executive office is on line 04. Transfer that call to counsel.');leaveWork();call();return;}act('closeComments');};if(docketCurrent)openEntry(docketCurrent);}
function openEntry(number){const r=D.record(number);if(!r)return;docketCurrent=number;ui().selectedEntry=number;save();const preview=$('commentPreview');preview.innerHTML='<span class="engraved">'+r.entry+'</span><h3>'+esc(r.subject)+'</h3><small>'+esc(r.sender)+'</small><p id="passage">'+esc(r.text)+'</p><div class="attachment-file">'+(r.id==='campaign'?(ui().duplicateGrouped?'1,800 EXACT COPIES LINKED':'NO TECHNICAL ATTACHMENT'):'SOURCE ATTACHMENT / '+esc(r.title))+'</div><button id="issuePacket" class="issue-packet">ISSUE PACKET<br><small>'+r.count.toLocaleString()+' RELATED ENTRIES</small></button><p class="margin-note" id="entryNote">'+(s.comments[r.id]?'ROUTED / originals retained':'Reed / keep the source with the issue.')+'</p>';carry($('issuePacket'),'docket:'+r.id);$('passage').onclick=()=>{$('passage').classList.toggle('highlighted');beep('paper');};}
function routeDocket(id,folder){if(!id.startsWith('docket:'))return;const g=D.groups.find(g=>g.id===id.slice(7));if(!g)return;if(g.id==='campaign'&&!ui().duplicateGrouped){receipt('Reed: match identical originals before batching the campaign packet.');return;}if(folder!==g.issue){receipt('Records clerk: '+g.subject+' belongs with '+({visibility:'test conditions',schedule:'production timing',incidents:'incident leads',positions:'shared public positions'}[g.issue])+'.');return;}ui().routes[g.id]=folder;act('comment',{id:g.id,choice:'evidence'},()=>{save();beep('stamp');docket();receipt(g.count.toLocaleString()+' entries linked to '+folder+'. Source record retained.');});}
function revisionTable(){scene('assembly','RESEARCH RETURN / REVISION TABLE','<div class="revision-desk"><div class="version-document"><span>EARLIER DRAFT / RETAINED</span><h3>TEST CONDITIONS</h3><div>DAYLIGHT · NIGHT'+(s.draft.conditions==='daynightwet'?' · WET':'')+'</div><p>Low-angle glare not isolated.</p></div><div class="version-document current"><span>REVISION / WORKING</span><h3>TEST CONDITIONS</h3><button id="revisionPocket" class="condition-strip">DAYLIGHT · NIGHT'+(s.draft.conditions==='daynightwet'?' · WET':'')+'</button><p>Performance measure: unchanged.<br>Compliance period: unchanged.</p><button id="fileRevision" class="rubber-stamp">FILE REVISION</button></div><button id="glareAttachment" class="physical-card"><b>LOW-ANGLE GLARE</b><small>University finding reproduced by Chen’s rig.</small></button><div class="work-note">PATEL / Existing proposal covered visibility conditions.<br>Keep earlier drafts and attach the reason for this change.</div></div>');carry($('glareAttachment'),'glare-result');pocket($('revisionPocket'),id=>{if(id==='glare-result'){ui().glareAttached=true;save();$('revisionPocket').innerHTML+=' <b class="added-condition">+ GLARE</b>';$('glareAttachment').classList.add('filed-card');beep('paper');}});$('fileRevision').onclick=()=>{if(!ui().glareAttached){receipt('The glare return is still loose.');return;}act('revise',{scope:'within',reason:'Independent glare testing reproduces the university finding. Add a low-angle-glare condition within the proposed visibility tests; retain other fields.'});};}
function fundingBoard(){scene('schedule','COMMITTEE PREP / STAFF SCHEDULE','<div class="schedule-board"><div class="funding-letter"><span>ENACTED APPROPRIATION</span><h2>TEST OFFICE / REVISED ALLOCATION</h2><p>Six staff-work blocks available. Two field assignments must move to the next shift.</p><b>SAFETY DUTY REMAINS IN FORCE</b></div><div id="scheduleCards" class="loose-papers"></div><button id="nextShift" class="file-pocket">NEXT SHIFT<br><small>0 / 2 MOVED</small></button><button id="approveSchedule" class="rubber-stamp">FILE SCHEDULE</button></div>');['Track certification','Supplier follow-up'].forEach((t,i)=>{const b=pickup('schedule-'+i,t,'FIELD ASSIGNMENT');carry(b,'schedule:'+i);$('scheduleCards').append(b);});ui().moved=ui().moved||[];pocket($('nextShift'),id=>{if(!id.startsWith('schedule:'))return;if(!ui().moved.includes(id))ui().moved.push(id);save();$('nextShift').innerHTML='NEXT SHIFT<br><small>'+ui().moved.length+' / 2 MOVED</small>';document.querySelector('[data-carry="'+id+'"]')?.classList.add('filed-card');});$('approveSchedule').onclick=()=>{if(ui().moved.length<2){receipt('Staff board: two assignments still exceed this shift’s allocation.');return;}act('funding',{action:'schedule'},hearingRoom);};}
function hearingRoom(){scene('hearing','COMMITTEE / WITNESS TABLE','<div class="hearing-chamber"><div class="committee-dais"><span>COMMITTEE ON VEHICLE SAFETY</span><i></i><i></i><i></i></div><div class="witness-table"><button id="cameraFeed" class="document-camera">DOCUMENT CAMERA<br><small>NO RECORD LOADED</small></button><div class="testimony-files" id="testimonyFiles"></div><button id="hearingMic" class="live-mic">MICROPHONE<br><small>HOLD TO TESTIFY</small></button></div><div class="transcript" id="liveTranscript">CLERK: “The committee requests your revision, evidence and authority.”</div></div>');[['v2','RULE v2 + GLARE RETURN'],['law','CONGRESSIONAL AUTHORITY']].forEach(([id,title])=>{const b=pickup('testimony-'+id,title,'CASE 004 / RECORD');carry(b,'testimony:'+id);$('testimonyFiles').append(b);});ui().camera=ui().camera||[];pocket($('cameraFeed'),id=>{if(!id.startsWith('testimony:'))return;if(!ui().camera.includes(id))ui().camera.push(id);save();$('cameraFeed').innerHTML=ui().camera.map(x=>x==='testimony:v2'?'v2 / GLARE FINDING':'DELEGATED AUTHORITY').join('<br>');});let holdTimer;$('hearingMic').onpointerdown=()=>{if(ui().camera.length<2){receipt('Clerk: load the revision and authority on the document camera.');return;}$('hearingMic').classList.add('on-air');$('liveTranscript').textContent='AGENCY: Glare evidence prompted a test revision. Congress delegated these details. Staff testing uses appropriated resources; the enacted funding change alters scheduling.';holdTimer=setTimeout(()=>act('hearing',{record:'v2',authority:'delegated',limit:'congress'}),1600);};$('hearingMic').onpointerup=()=>{clearTimeout(holdTimer);$('hearingMic').classList.remove('on-air');};$('hearingMic').onpointercancel=()=>clearTimeout(holdTimer);$('hearingMic').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){if(ui().camera.length<2){receipt('Load both records first.');return;}$('liveTranscript').textContent='Testimony recorded with revision, evidence, authority and resource use. Committee scrutiny does not itself rewrite the rule or enact spending.';act('hearing',{record:'v2',authority:'delegated',limit:'congress'});}};}
function fieldBay(){scene('field','FIELD 06 / INSPECTION BAY','<div class="field-bay"><div class="bay-wall">INSPECTION 06 <span>COMPLIANCE DATE PASSED</span></div><div class="inspection-vehicle"><span>VIN · FSA004-26</span><div class="wheel w1"></div><div class="wheel w2"></div></div><div class="diagnostic"><span>ADOPTED STANDARD / '+(s.draft.measure==='stop'?'STOP BEFORE TARGET':'IMPACT ≤10')+'</span><div class="diagnostic-track"><div id="scanCar"></div><b>TARGET</b></div><div id="scanResult">'+(s.inspected?'FAILURE VERIFIED':'REPORT UNVERIFIED')+'</div><button id="inspectionSwitch" class="run-switch">RUN ADOPTED TEST</button></div><div class="field-files" id="fieldFiles"></div><button id="closeField" class="rubber-stamp">DISPATCH FIELD FILE</button></div>');$('inspectionSwitch').onclick=()=>{if(!act('inspect'))return;rigInMotion=true;beep('printer');$('scanCar').classList.add('driving');$('scanResult').textContent='CAPTURE / COMPARE ADOPTED LIMIT';setTimeout(()=>{rigInMotion=false;if(!$('scanResult'))return;$('scanResult').textContent='FAIL / EXISTING REQUIREMENT';fieldBay();},1500);};[['violation','INSPECTION RETURN',()=>inspectionAction()],['risk','BICYCLE INCIDENT / NO CURRENT VIOLATION',()=>riskRouting()],['invoice','CONTRACTOR INVOICE',()=>invoiceDesk()]].forEach(([id,t,fn])=>$('fieldFiles').append(btn((({violation:s.enforced,risk:s.newRisk,invoice:s.spending})[id]?'✓ ':'')+t,fn,'file-card')));$('closeField').onclick=()=>act('finishField');}
function inspectionAction(){if(rigInMotion){receipt('Inspection rig: capture still running.');return;}if(!s.inspected){receipt('Kim: run the adopted test before signing a violation.');return;}dispatchDocument('CORRECTIVE PLAN','VERIFIED / fails an existing requirement. Authorized route: corrective work + follow-up test.','MANUFACTURER / COMPLIANCE',()=>act('enforce',{action:'correct'},fieldBay));}
function riskRouting(){dispatchDocument('UNCOVERED RISK / BICYCLE','No adopted requirement covers this reported interaction. Preserve the report for research and possible separate rulemaking.','RESEARCH / NEW RISK',()=>act('risk',{action:'research'},fieldBay));}
function dispatchDocument(title,text,destination,done){scene('assembly',title,'<div class="assembly-table"><button id="actionPaper" class="physical-card action-paper"><b>'+esc(title)+'</b><small>'+esc(text)+'</small></button><button id="actionStamp" class="rubber-stamp">AUTHORIZE</button><button id="actionOut" class="file-pocket">'+esc(destination)+'</button></div>');let stamped=false;$('actionStamp').onclick=()=>{stamped=true;$('actionPaper').classList.add('stamped');$('actionPaper').innerHTML+='<b class="ink-stamp">AUTHORIZED</b>';beep('stamp');};carry($('actionPaper'),'authorized-action');pocket($('actionOut'),id=>{if(id!=='authorized-action'||!stamped){receipt('The document needs its authorization stamp.');return;}done();});}
function invoiceDesk(){scene('invoice','ACCOUNTING / CONTRACT 004','<div class="invoice-desk"><div class="contract-copy"><h3>APPROVED WORK</h3><p>Track tests · sensor logs · certification report.</p><small>Unrelated travel is outside this work order.</small></div><div class="invoice-paper"><h2>INVOICE 004-19</h2><div id="invoiceRows"></div><div id="heldCharge">HOLD: —</div><button id="accountingStamp" class="rubber-stamp">REFER FOR CORRECTION</button></div></div>');['Track testing','Sensor logs','Unrelated travel','Certification report'].forEach((t,i)=>{const b=btn(t,()=>{ui().invoiceHold=i;$('heldCharge').textContent='HOLD: '+t;work.querySelectorAll('.invoice-line').forEach(x=>x.classList.remove('highlighted'));b.classList.add('highlighted');},'invoice-line');$('invoiceRows').append(b);});$('accountingStamp').onclick=()=>{if(ui().invoiceHold!==2){receipt('Accounting: compare the charge with the approved work order.');return;}act('spending',{action:'records'},fieldBay);};}
function legalDesk(){const remand=s.court==='remand';scene('legal','PATEL / LEGAL RECORD TABLE','<div class="legal-table"><div class="court-order"><h2>'+ (remand?'REMANDED FOR EXPLANATION':'RULE UPHELD')+'</h2><p>'+(remand?'Supply the missing feasibility/timing explanation. This order leaves the rule operative.':'Authority, procedure and reasoning supported by retained record.')+'</p></div><div class="record-timeline">v1 <i></i> GLARE RETURN <i></i> v2 <i></i> FINAL RULE</div><div class="legal-files" id="legalFiles"></div><button id="legalPocket" class="file-pocket">COURT RETURN<br><small>SUPPORTING RECORD</small></button>'+(remand?'<label class="legal-note">SUPPLEMENTAL EXPLANATION<textarea id="legalNote"></textarea></label>':'')+'<button id="fileCourt" class="rubber-stamp">FILE RETURN</button></div>');ui().legalAttachments=ui().legalAttachments||[];[['schedule','PRODUCTION SCHEDULE'],['v2','v2 REASON / GLARE'],['authority','DELEGATED AUTHORITY']].forEach(([id,t])=>{const b=pickup('legal-'+id,t,'RETAINED RECORD');carry(b,'legal:'+id);$('legalFiles').append(b);});pocket($('legalPocket'),id=>{if(!id.startsWith('legal:'))return;if(!ui().legalAttachments.includes(id))ui().legalAttachments.push(id);save();$('legalPocket').innerHTML='COURT RETURN<br><small>'+ui().legalAttachments.length+' RECORDS ATTACHED</small>';document.querySelector('[data-carry="'+id+'"]')?.classList.add('filed-card');});$('fileCourt').onclick=()=>{if(ui().legalAttachments.length<2||(remand&&!ui().legalAttachments.includes('legal:schedule'))){receipt('Patel: attach the retained record, including the production schedule for a timing remand.');return;}act('court',{action:remand?'repair':'retain',reason:remand?viewValue('legalNote'):''});};}
function handoffDesk(){scene('assembly','DIRECTOR / OUTGOING FILE','<div class="handoff-paper"><h2>CASE 004 / SUCCESSOR NOTE</h2><label>Congress assigned / agency specified<textarea id="handoffDuty"></textarea></label><label>What changed after evidence<textarea id="handoffRevision"></textarea></label><label>Who checked the agency / their limit<textarea id="handoffCheck"></textarea></label><button id="fileHandoff" class="rubber-stamp">FILE IN OUT</button></div>');$('fileHandoff').onclick=()=>act('debrief',{duty:viewValue('handoffDuty').trim(),revision:viewValue('handoffRevision').trim(),check:viewValue('handoffCheck').trim()},()=>{leaveWork();caseReport();});}
assignment=function(){[intake,lab,editor,()=>packetTable(false),docket,()=>s.glare?revisionTable():lab(),()=>packetTable(true),()=>s.funding?hearingRoom():fundingBoard(),fieldBay,legalDesk,handoffDesk][s.stage]();};
focusComputer=function(){assignment();};

renderCall=function(){const pending=s.stage===4&&!s.priority;$('caller').textContent=pending?'EXECUTIVE OFFICE':'BELL / DIRECTOR';$('speech').innerHTML='<p>“'+(pending?'The President wants this work prioritized. Connect us to your counsel so the lawful schedule can move.':'Welcome to extension 04. Your assignment is in the IN tray. Route the slips, then take the file to Chen in the lab.')+'”</p><div class="extension-directory">01 CHEN / LAB<br>02 REED / DOCKET<br>03 PATEL / COUNSEL</div><div id="phoneKeys" class="phone-keys"></div><div id="dialedNumber">—</div>';let dial='';['0','1','2','3','TRANSFER'].forEach(k=>$('phoneKeys').append(btn(k,()=>{if(k==='TRANSFER'){if(dial==='03'&&pending){act('priority',{action:'lawful'},()=>{hangup();receipt('Counsel connected. Lawful priority entered; procedure retained.');});}else if(dial==='01'){hangup();if(s.stage===1||s.stage===5)lab();else receipt('Chen: finish the intake routing, then bring the file.');}else if(dial==='02'){hangup();if(s.stage===4)docket();else receipt('Reed: the docket opens after proposal publication.');}else if(dial==='03'){hangup();receipt('Patel: retain the authority card, evidence and version history.');}else receipt('Switchboard: no extension '+dial+'.');}else{dial=(dial+k).slice(-2);$('dialedNumber').textContent=dial;beep('ring');}},k==='TRANSFER'?'transfer-key':'')));};
binder=function(tab='index'){if(s.stage===4&&tab==='mail'){docket();return;}leaveWork();baseBinder(tab);};
const startBaseRoom=renderRoom;


terminal=function(){baseTerminal();if(s.stage===4){$('terminal').innerHTML='<div class="mini-docket"><b>PUBLIC DOCKET</b><strong>6,842</strong><span>SUBMISSIONS RECEIVED</span><hr><p>Reed / issue desk</p><p>Exact duplicates · research · incident reports · production schedules</p></div>';}};
takePrinter=function(){beep('paper');if(s.stage===1&&s.study)researchDesk();else if(s.stage===5&&s.glare)revisionTable();else if(s.stage===8)fieldBay();else if(s.stage===9)legalDesk();else assignment();};
hearing=function(){if(s.stage===7){if(s.funding)hearingRoom();else fundingBoard();}};
riskPaper=riskRouting;spendingPaper=invoiceDesk;inspectReport=function(){if(s.inspected)inspectionAction();else fieldBay();};fundingPaper=fundingBoard;finalPacket=function(){packetTable(true);};proposalPacket=function(){packetTable(false);};sortPaper=intake;staffPaper=lab;courtPaper=legalDesk;debriefPaper=handoffDesk;
const Shifts=window.AgencyShifts;
function rotation(){const u=ui();if(!u.rotation)u.rotation={agency:'safety',cases:{},waits:{},elapsed:0,atDesk:false};if(!u.rotation.waits)u.rotation.waits={};u.rotation.atDesk??=u.rotation.elapsed>0;return u.rotation;}
function agency(){return rotation().agency||'safety';}
function mini(){const r=rotation(),id=agency();if(!r.cases[id])r.cases[id]=Shifts.initial(id);return r.cases[id];}
function quiet(){return rotation().waits[agency()]||null;}
function miniAct(type,p={},next){if(quiet()){receipt(quiet().label);return false;}const r=Shifts.apply(mini(),type,p);if(!r.ok){receipt(r.message);beep('stamp');return false;}rotation().cases[agency()]=r.s;save();if(next)next();else renderMini();return true;}
function beginQuiet(kind,label,seconds=15){rotation().waits[agency()]={kind,label,left:seconds*1000,originStage:visibleStage};save();leaveWork();closePaper();hangup();$('office').classList.add('waiting');$('courier').hidden=true;eventNow=null;$('doorNext').hidden=true;$('phone').classList.remove('ringing');$('sticky').textContent=label;$('program').textContent='QUEUE / PENDING';$('terminal').innerHTML='<div class="pending-terminal">'+esc(label)+'<span class="idle-cursor">_</span></div>';$('printLabel').textContent='PENDING';$('printer').classList.add('empty');}
function restoreQuiet(){const q=quiet();if(!q)return;$('office').classList.add('waiting');$('doorNext').hidden=true;$('phone').classList.remove('ringing');$('sticky').textContent=q.label;$('terminal').innerHTML='<div class="pending-terminal">'+esc(q.label)+'<span class="idle-cursor">_</span></div>';$('printLabel').textContent='PENDING';$('printer').classList.add('empty');}
const mainTempoAct=act;
act=function(type,p={},after){if(agency()==='safety'&&quiet()&&!['read','event','call'].includes(type)){receipt(quiet().label);return false;}const old=s.stage,ok=mainTempoAct(type,p,after);if(ok&&agency()==='safety'&&s.stage!==old){const pauses={fileStudy:['SUPERVISOR REVIEW / FILE IN QUEUE',14],proposal:['PUBLICATION DESK / RECEIPT PENDING',18],issue:['FINAL REGISTER / PUBLICATION RECEIPT PENDING',19],hearing:['FIELD ASSIGNMENT / DISPATCH PENDING',13]};if(pauses[type])beginQuiet('main-handoff',...pauses[type]);}return ok;};
function rotationBoard(){scene('rotation','PERSONNEL / ROTATION ORDERS','<div class="rotation-board"><div class="rotation-heading"><span>EMPLOYEE 004</span><h2>REPORT FOR DUTY</h2></div><div class="agency-orders" id="agencyOrders"></div></div>');for(const [id,a]of Object.entries(Shifts.agencies)){const order=btn('',()=>chooseAgency(id),'agency-order agency-'+id);const item=rotation().cases[id];order.innerHTML='<span class="agency-code">'+a.symbol+'</span><small>'+a.office+'</small><h3>'+a.name+'</h3><b>'+a.job+'</b><span>'+a.tools+'</span><i>'+(id==='safety'?(s.stage===0?'ASSIGNMENT WAITING':s.stage===10&&s.debrief?.duty?'CASE FILED':'CASE IN PROGRESS'):item?.done?'SHIFT FILED':item?'DESK HELD':'ASSIGNMENT WAITING')+'</i>';$('agencyOrders').append(order);}}
function chooseAgency(id){rotation().agency=id;rotation().miniCourier=false;if(typeof slip!=='undefined')slip.hidden=true;if(id!=='safety')mini();save();eventNow=null;$('courier').hidden=true;$('office').dataset.agency=id;renderRotationDesk();if(id==='weather'&&!mini().weather.arrived&&!quiet())beginQuiet('wx-initial','RADAR FEED / NEXT RETURN PENDING',16);}
const coreDesk=renderRoom;
function renderRotationDesk(){if(agency()==='safety'){const q=quiet(),currentStage=s.stage;if(q&&q.kind==='main-handoff'&&Number.isInteger(q.originStage))s.stage=q.originStage;coreDesk();s.stage=currentStage;$('monitorFocus').textContent='FSA SYSTEMS / MONITOR 04';document.querySelector('.sign').innerHTML='FEDERAL SAFETY AGENCY<br><small>POLICY OPERATIONS</small>';if(quiet())restoreQuiet();return;}const a=Shifts.agencies[agency()],m=mini();leaveWork();closePaper();hangup();$('office').dataset.agency=agency();$('office').dataset.room=agency()==='water'?1:agency()==='weather'?9:3;$('office').classList.remove('waiting');$('doorNext').hidden=true;$('microphone').hidden=true;$('computer').classList.remove('focused');document.querySelector('.sign').innerHTML=esc(a.name.toUpperCase())+'<br><small>'+esc(a.office)+'</small>';$('room').textContent=a.office;$('badge').textContent=a.symbol+' / DESK 004';$('inboxTitle').textContent=agency()==='water'?'PERMIT + CUSTODY FILE':agency()==='weather'?'SECTOR CHART':'APPLICATION '+m.passport.token;$('printLabel').textContent=m.done?'SHIFT RECEIPT':agency()==='water'?'LAB RETURN':agency()==='weather'?'RADIO ACK':'RECORDS RETURN';$('printer').classList.toggle('empty',!(m.done||(agency()==='water'&&m.water.result)||(agency()==='passport'&&m.passport.returned)||mini().radioAckReady));$('monitorFocus').textContent=a.symbol+' / OPERATIONS MONITOR';$('program').textContent=a.symbol+' / OPERATIONS';$('terminal').innerHTML='<div class="mini-office"><b>'+esc(a.office)+'</b><span>'+esc(m.done?'SHIFT FILED':a.job.toUpperCase())+'</span></div>';$('sticky').textContent=m.done?'Receipt in OUT. Personnel has the next assignment.':agency()==='water'?'Sample '+m.water.sampleId+' / chain of custody enclosed.':agency()==='weather'?'Monitor radar. Radio line 01.':'Identity + citizenship / keep originals separate.';$('phone').classList.toggle('ringing',agency()==='weather'&&m.weather.sweeps>=1&&!m.weather.spotter);if(quiet())restoreQuiet();}
function renderMini(){if(agency()==='safety'){mainAssignment();return;}if(quiet()){leaveWork();restoreQuiet();return;}if(mini().done){shiftReceipt();return;}if(agency()==='weather')weatherDesk();else if(agency()==='water')waterLab();else passportDesk();}
function readyQuiet(id,q){const r=rotation();delete r.waits[id];$('office').classList.remove('waiting');save();if(q.kind==='main-handoff'){$('office').classList.remove('waiting');$('sticky').textContent='Dispatch receipt / file released.';$('program').textContent='REVIEW / RELEASED';$('terminal').innerHTML='<p>FILE RELEASED / DISPATCH RECEIPT</p>';$('printLabel').textContent='RECEIPT';$('printer').classList.remove('empty');$('doorNext').hidden=false;$('doorNext').textContent='TAKE FILE TO '+C.stages[s.stage][1].toUpperCase();receipt('DISPATCH RECEIPT / FILE RELEASED');beep('printer');return;}if(q.kind==='wx-initial'){const v=Shifts.apply(mini(),'arrive');r.cases[id]=v.s;}else if(q.kind==='wx-next')mini().wxNextReady=true;else if(q.kind==='wx-ack')mini().radioAckReady=true;else if(q.kind==='water-result'){const v=Shifts.apply(mini(),'result');r.cases[id]=v.s;}else if(q.kind==='passport-records'){const v=Shifts.apply(mini(),'return');r.cases[id]=v.s;}else if(q.kind==='passport-mail')mini().mailReady=true;save();renderRotationDesk();$('phone').classList.add('ringing');$('sticky').textContent=q.kind==='wx-initial'?'New radar return. Monitor is live.':q.kind==='wx-next'?'Fresh radar sweep ready.':q.kind==='wx-ack'?'Radio acknowledgment in the printer.':q.kind==='water-result'?'Lab return delivered.':q.kind==='passport-mail'?'Mailroom receipt is in OUT.':'Records envelope returned. Re-scan before signing.';beep(q.kind.includes('wx')?'ring':'printer');if(q.kind==='water-result'||q.kind==='passport-records'){rotation().miniCourier=true;$('deliveryLabel').textContent=q.kind==='water-result'?'LAB RETURN':'RECORDS ENVELOPE';$('courier').hidden=false;}}
function weatherDesk(){const w=mini().weather;scene('weather','NWS / FORECAST OPERATIONS','<div class="weather-office"><div class="weather-rack"><span class="engraved">RADAR FEED / SECTOR GRID</span><div class="radar-map" id="radarMap"><div class="radar-sweep"></div><div class="radar-grid" id="radarCells"></div></div><div class="radar-controls"><button id="captureSweep" class="run-switch">CAPTURE RETURN '+(w.sweeps+1)+'</button><button id="nextRadar">REQUEST NEXT SWEEP</button></div><div class="radar-status">RETURNS '+w.sweeps+' / 2 · SPOTTER '+(w.spotter?'ON FILE':'LINE 01')+'</div></div><div class="radio-cabinet"><div class="radio-display">WX RADIO / EXERCISE CIRCUIT<br><span>'+(w.transmitted?'BULLETIN SENT':'STANDBY')+'</span></div><div class="sector-tape" id="sectorTape">'+(w.sweeps?'Observed track: '+w.sectors.map(sectorName).join(' → '):'No captured return.')+'</div><div class="radio-log">'+(w.spotter?'FIELD REPORT / severe storm observed along the same sector track.':'SPOTTER LINE / pick up the desk receiver.')+'</div><button id="weatherPhone" class="phone-key">PICK UP RADIO LINE</button><div class="bulletin-strip"><b>WARNING BOUNDARY</b><span>'+ (w.zones.map(sectorName).join(' · ')||'UNMARKED')+'</span></div><button id="transmitWeather" class="radio-key">TRANSMIT WARNING</button>'+(mini().radioAckReady?'<button id="fileRadioAck" class="receipt-button">FILE RADIO ACKNOWLEDGMENT</button>':'')+'</div></div>');for(let c=0;c<16;c++){const b=btn(sectorName(c),()=>miniAct('zone',{cell:c}),'radar-cell'+(w.sweeps&&w.sectors.includes(c)?' storm':'')+(w.zones.includes(c)?' bounded':''));b.setAttribute('aria-label','Sector '+sectorName(c));$('radarCells').append(b);}$('captureSweep').disabled=!w.arrived||w.sweeps>=2||(w.requested&&!mini().wxNextReady);$('captureSweep').onclick=()=>miniAct('sweep',{},()=>{mini().wxNextReady=false;save();weatherDesk();beep('printer');});$('nextRadar').disabled=w.sweeps!==1||w.requested;$('nextRadar').onclick=()=>miniAct('requestSweep',{},()=>beginQuiet('wx-next','RADAR FEED / WAITING FOR NEXT RETURN',12));$('weatherPhone').onclick=miniPhone;$('transmitWeather').disabled=w.transmitted;$('transmitWeather').onclick=()=>miniAct('transmit',{},()=>beginQuiet('wx-ack','RADIO NETWORK / ACKNOWLEDGMENT PENDING',11));if($('fileRadioAck'))$('fileRadioAck').onclick=()=>miniAct('ack',{},shiftReceipt);}
function sectorName(c){return String.fromCharCode(65+Math.floor(c/4))+(c%4+1);}
function waterLab(){const w=mini().water;scene('water','EPA / REGIONAL COMPLIANCE LAB','<div class="water-workbench"><div class="permit-board"><div class="permit-slip"><b>CASE PERMIT / E-04</b><span>LIMIT 10 CASE UNITS</span><small>PERMIT E-04 / RETAINED COPY</small></div><div class="sample-rack" id="sampleRack"></div><button class="custody-pocket" id="custodyPocket">CHAIN OF CUSTODY<br><small>'+(w.custody?'MATCHED / SEALED':'RECORD REQUIRED')+'</small></button></div><div class="analyzer"><span class="engraved">REFERENCE ANALYZER / LAB 02</span><div class="analyzer-display">'+(w.result?'RETURN '+w.readings.join(' / '):w.requested?'LAB QUEUE':'REFERENCE '+(w.calibrated?'CHECKED':'UNCHECKED'))+'</div><div class="analyzer-slots"><button id="controlSlot">CONTROL '+(w.control?'LOADED':'SLOT')+'</button><button id="sampleSlot">FIELD SAMPLE '+(w.sample?'LOADED':'SLOT')+'</button></div><button id="zeroAnalyzer" class="knob">ZERO</button><button id="runAnalyzer" class="run-switch">SEND TO ANALYSIS</button><div class="meter-bars"><i></i><i></i><i></i><i></i><i></i></div></div><div class="lab-records"><button id="dischargeFile" class="record-folder">PERMIT / DISCHARGE RECORDS</button><div id="waterResults" class="lab-tape">'+(w.result?'Retained readings: '+w.readings.join(', ')+'. Existing case permit: 10. Review inspection and discharge records before preparing the response.':'No analysis return.')+'</div><button id="waterSupervisor" class="rubber-stamp">SEND RESPONSE FILE</button></div></div>');[['custody','CUSTODY RECORD',w.sampleId],['control','REFERENCE CONTROL','LAB STANDARD'],['sample','SEALED FIELD SAMPLE',w.sampleId]].forEach(([id,t,sub])=>{const b=pickup('water-'+id,t,sub);carry(b,'water:'+id);$('sampleRack').append(b);});pocket($('custodyPocket'),id=>{if(id==='water:custody')miniAct('custody',{id:w.sampleId});});for(const item of ['control','sample'])pocket($(item+'Slot'),id=>{if(id==='water:'+item)miniAct('load',{item});});$('zeroAnalyzer').onclick=()=>miniAct('calibrate');$('runAnalyzer').disabled=w.requested;$('runAnalyzer').onclick=()=>miniAct('analyze',{},()=>beginQuiet('water-result','LAB 02 / ANALYSIS QUEUED',22));$('dischargeFile').onclick=()=>{if(!w.result){receipt('Analysis return is still pending.');return;}scene('water-records','EPA / PERMIT AND DISCHARGE FILE','<div class="water-review"><div class="permit-slip"><b>CASE PERMIT E-04</b><span>LIMIT: 10 CASE UNITS</span><p>Sample '+w.sampleId+' · existing discharge requirement.</p></div><div class="permit-slip"><b>INSPECTION + DISCHARGE LOG</b><p>Facility and outfall identifiers match the retained sample. Two readings: '+w.readings.join(' / ')+'.</p><p>Keep the source record with the proposed corrective response. Supervisor review and follow-up remain necessary.</p></div><button id="attachWaterRecord" class="paperclip-tool">ATTACH RECORD</button></div>');$('attachWaterRecord').onclick=()=>miniAct('records');};$('waterSupervisor').onclick=()=>{if(!w.records){receipt('Supervisor: the permit and discharge record is still loose.');return;}dispatchDocument(w.outcome==='within-limit'?'MONITORING RECORD':'CORRECTIVE-RESPONSE FILE','Sample '+w.sampleId+(w.outcome==='within-limit'?' is within the existing case permit. Retain monitoring records; no violation is established.':' exceeds the existing case permit in retained readings. Inspection and discharge records attached.'),'COMPLIANCE SUPERVISOR',()=>miniAct('dispatch',{},shiftReceipt));};}
function passportDesk(){const d=mini().passport;scene('passport','STATE / PASSPORT SERVICES','<div class="passport-workbench"><div class="application-jacket"><span class="engraved">APPLICATION '+d.token+'</span><div class="application-photo"><div class="portrait-head"></div></div><p>Applicant record: '+d.token+'</p><div id="passportDocs" class="passport-documents"></div></div><div class="document-scanner"><button class="scanner-window" id="documentScanner"><span>DOCUMENT SCANNER</span><small>IDENTITY / CITIZENSHIP</small></button><div class="scanner-ledger">IDENTITY '+(d.verified.identity?'VERIFIED':'PENDING')+'<br>CITIZENSHIP '+(d.verified.citizenship?'VERIFIED':'PENDING')+'</div><button id="recordsCall" class="phone-key">RECORDS LINE</button><div class="photo-jig"><div class="photo-frame"></div><div class="portrait-slide" id="portraitSlide" style="left:'+d.photoOffset+'%"><div class="portrait-head"></div></div></div><label class="engraved">PHOTO POSITION<input type="range" id="portraitPosition" min="0" max="100" value="'+d.photoOffset+'"></label><button id="fixPhoto">FIX IN FRAME</button></div><div class="passport-output"><div class="passport-book">UNITED STATES<br><b>PASSPORT</b><small>CASE '+d.token+'</small></div><button id="signPassport" class="rubber-stamp">SIGN ISSUE FILE</button><button id="originalsEnvelope" class="return-envelope">ORIGINAL DOCUMENTS<br><small>'+(d.originals?'SEALED SEPARATELY':'SEPARATE RETURN')+'</small></button><button id="passportMail" class="out-tray">MAILROOM</button>'+(mini().mailReady?'<button id="mailReceipt">COLLECT MAILROOM RECEIPT</button>':'')+'</div></div>');[['identity','PHOTO ID'],['citizenship','CITIZENSHIP EVIDENCE'],['originals','ORIGINAL DOCUMENTS']].forEach(([id,t])=>{const b=pickup('pass-'+id,t,id==='originals'?d.token:(d.docs[id]||'MISSING FROM FILE'));carry(b,'passport:'+id);$('passportDocs').append(b);});pocket($('documentScanner'),id=>{if(id.startsWith('passport:')&&id!=='passport:originals')miniAct('scan',{doc:id.slice(9)});});pocket($('originalsEnvelope'),id=>{if(id==='passport:originals')miniAct('originals');});$('recordsCall').onclick=miniPhone;$('portraitPosition').oninput=e=>{$('portraitSlide').style.left=e.target.value+'%';};$('fixPhoto').onclick=()=>miniAct('photo',{offset:viewValue('portraitPosition')});$('signPassport').onclick=()=>miniAct('stamp');if(d.stamped){$('signPassport').textContent='SIGNED';$('passport-output')?.classList.add('signed');}$('passportMail').onclick=()=>miniAct('pack',{},()=>beginQuiet('passport-mail','MAILROOM / COURIER RECEIPT PENDING',13));if($('mailReceipt'))$('mailReceipt').onclick=()=>miniAct('mail',{},shiftReceipt);}
function miniPhone(){leaveWork();closePaper();$('phone').classList.add('picked');$('phone').classList.remove('ringing');$('call').hidden=false;beep('ring');$('caller').textContent=agency()==='weather'?'SPOTTER / LINE 01':agency()==='water'?'REGIONAL LAB':'RECORDS DESK';const n=$('speech');if(quiet()){n.innerHTML='<p>“'+esc(quiet().label)+'.”</p>';return;}if(agency()==='weather'){const w=mini().weather;n.innerHTML='<p>“Severe storm observed along '+w.sectors.map(sectorName).join(' through ')+'. Check this report against both radar images.”</p>';n.append(btn('LOG RADIO REPORT',()=>miniAct('spotter',{},()=>{hangup();weatherDesk();})));}else if(agency()==='passport'){const d=mini().passport;n.innerHTML='<p>“Application '+d.token+'. We can find the missing or incorrect document. Send us a request.”</p>';n.append(btn(d.returned?'RETURN TO SCANNER':'SEND RECORDS REQUEST',()=>{hangup();if(d.returned){passportDesk();return;}miniAct('request',{},()=>beginQuiet('passport-records','RECORDS DESK / SUPPORTING FILE PENDING',20));}));}else{n.innerHTML='<p>“Keep the sample’s label and both test results together. Send them to the supervisor.”</p>';n.append(btn('RETURN TO BENCH',()=>{hangup();waterLab();}));}}
function shiftReceipt(){const m=mini(),a=Shifts.agencies[agency()];scene('receipt',a.symbol+' / SHIFT FILE','<div class="shift-receipt"><span>EMPLOYEE 004</span><h2>'+esc(a.job)+'</h2><div class="completed-stamp">SHIFT FILED</div>'+m.log.map(t=>'<p>'+esc(t)+'</p>').join('')+'<button id="nextRotation">REPORT TO PERSONNEL</button><button id="anotherCase">TAKE NEXT FILE</button></div>');$('nextRotation').onclick=rotationBoard;$('anotherCase').onclick=()=>{rotation().cases[agency()]=Shifts.initial(agency(),mini().variant+1);mini().wxNextReady=false;mini().radioAckReady=false;mini().mailReady=false;save();chooseAgency(agency());};}
const mainAssignment=assignment,mainPhone=call,mainPrinter=takePrinter,mainDelivery=delivery,mainOpenDelivery=openDelivery;
assignment=function(){if(quiet()){receipt(quiet().label);return;}if(agency()==='safety'&&s.stage!==visibleStage){receipt('Carry the released file to '+C.stages[s.stage][1]+'.');return;}if(agency()==='safety')mainAssignment();else renderMini();};focusComputer=assignment;
call=function(){if(agency()==='safety'&&!quiet())mainPhone();else miniPhone();};
takePrinter=function(){if(quiet()){receipt(quiet().label);return;}if(agency()==='safety'){mainPrinter();return;}if(agency()==='weather'&&mini().radioAckReady){miniAct('ack',{},shiftReceipt);return;}if(agency()==='passport'&&mini().mailReady){miniAct('mail',{},shiftReceipt);return;}renderMini();};
delivery=function(){if(agency()!=='safety'||quiet())return;mainDelivery();};
openDelivery=function(){if(rotation().miniCourier){rotation().miniCourier=false;$('courier').hidden=true;renderMini();return;}mainOpenDelivery();};
const rotationButton=btn('ASSIGNMENTS',()=>rotationBoard());rotationButton.id='rotationButton';document.querySelector('header>div').prepend(rotationButton);
let lastPulse=Date.now(),clockFlip=false;
function showShiftClock(){
  // One minute in the room advances one hour on the agency clock.
  const minutes=Math.min(NightShift.length/1000,Math.floor(rotation().elapsed/1000));
  const remaining=480-minutes;
  const two=value=>String(value).padStart(2,'0');
  $('clock').textContent=two(9+Math.floor(minutes/60))+':'+two(minutes%60);
  $('office').dataset.daylight=minutes<170?'morning':minutes<260?'midday':'afternoon';
  $('shiftRemaining').textContent=remaining?Math.floor(remaining/60)+'h '+two(remaining%60)+'m LEFT':'SHIFT OVER';
  $('shiftLogButton').textContent=remaining?'SHIFT LOG':'CLOCK OUT';
}
setInterval(()=>{
  const now=Date.now(),delta=Math.min(1500,now-lastPulse);
  lastPulse=now;
  if(!live||!rotation().atDesk||document.hidden||shiftDay().closed)return;
  rotation().elapsed=NightShift.advanceClock(rotation().elapsed,delta,!work.hidden&&work.dataset.mode==='lunch'&&!rotation().lunch?.done);
  showShiftClock();
  clockFlip=!clockFlip;
  noise(.035,quiet()?.28:.14,clockFlip?540:850);
  const q=quiet();
  if(q){
    q.left-=delta;
    if(q.left<=0){const id=agency();readyQuiet(id,q);}
  }
  if(Math.floor(rotation().elapsed/1000)%4===0)save();
},1000);

const mainCaseBinder=binder;binder=function(tab='index'){if(agency()==='safety'){mainCaseBinder(tab);return;}const a=Shifts.agencies[agency()],m=mini();scene('receipt',a.symbol+' / RECORD SHELF','<div class="shift-receipt"><h2>'+esc(a.job)+'</h2>'+m.log.map(x=>'<p>'+esc(x)+'</p>').join('')+'<button id="returnMiniDesk">RETURN TO DESK</button></div>');$('returnMiniDesk').onclick=()=>{leaveWork();renderRotationDesk();};};
const M=window.OfficeMundane;
function routineState(){const r=rotation();if(!r.routines)r.routines=M.initial(r.elapsed);return r.routines;}
const prop=btn('',()=>openRoutine(),'routine-prop');prop.id='routineProp';prop.hidden=true;$('play').append(prop);
const slip=document.createElement('section');slip.id='routineSlip';slip.hidden=true;$('play').append(slip);
const hauntLayer=document.createElement('div');hauntLayer.id='hauntLayer';hauntLayer.setAttribute('aria-hidden','true');$('office').append(hauntLayer);
function routineProp(){const r=routineState();prop.hidden=!r.task;if(!r.task)return;const job=M.jobs[r.task];prop.innerHTML=(r.task==='stamp'?'<img src="assets/ink-stamp.svg" alt="">':r.task==='ribbon'?'<span class="ribbon-spools"><i></i><i></i></span>':r.task==='stack'?'<span class="paper-squares"><i></i><i></i><i></i></span>':'<span class="line-lights"><i></i><i></i><i></i></span>')+'<small>'+job.label+'</small>';}
function openRoutine(){
  const r=routineState();
  if(!r.task)return;
  const job=M.jobs[r.task],checklist=M.checklists[r.task],index=Math.min(r.taps,checklist.steps.length-1);
  const choices=checklist.steps[index];
  const offset=(r.completed.length+index+1)%choices.length;
  slip.hidden=false;
  slip.innerHTML='<div class="routine-head"><span>'+job.label+'</span><button id="routinePutBack">PUT BACK</button></div>'+
    '<p class="routine-job-note">'+esc(checklist.note)+'</p><span id="routineArt" class="routine-art '+r.task+'-art" aria-hidden="true"></span>'+
    '<div class="routine-options" aria-label="Choose the next office action"></div><div class="routine-marks" id="routineMarks"></div>';
  $('routinePutBack').onclick=()=>{slip.hidden=true;prop.focus();};
  renderRoutineMarks();
  $('routineMarks').textContent='STEP '+(index+1)+' OF '+checklist.steps.length;
  for(let i=0;i<choices.length;i++){
    const choice=(i+offset)%choices.length;
    slip.querySelector('.routine-options').append(btn(choices[choice],()=>{
      const next=M.tap(routineState(),rotation().elapsed,choice);
      if(next.wrong){$('routineMarks').textContent='That will not clear this work order. Check the remaining step.';return;}
      rotation().routines=next.s;
      save();
      if(next.done){
        const msg={stamp:'Incoming mail logged and filed.',ribbon:'Printer ribbon replaced and tested.',stack:'Requisition assembled and sent to purchasing.',switchboard:'Callback logged and routed.'}[next.job];
        if(agency()==='safety')s.record.push(msg);else mini().log.push(msg);
        const progress=shiftDay();progress.routines++;
        save();slip.hidden=true;routineProp();receipt(msg);beep('stamp');
      }else{
        beep(next.job==='stamp'?'stamp':'key');
        openRoutine();
        slip.querySelector('.routine-options button')?.focus();
      }
    }));
  }
}
function renderRoutineMarks(){const r=routineState(),art=$('routineArt');if(!art)return;const count=r.taps;if(r.task==='stamp')art.innerHTML='<img src="assets/ink-stamp.svg" alt=""><span class="mail-stack">'+Array.from({length:3},(_,i)=>'<i style="transform:rotate('+(i*5-4)+'deg)">'+(i<count?'RECEIVED':'IN')+'</i>').join('')+'</span>';if(r.task==='ribbon')art.innerHTML='<span class="big-spools" style="transform:rotate('+(count*65)+'deg)"><i></i><i></i></span>';if(r.task==='stack')art.innerHTML='<span class="big-papers">'+Array.from({length:4},(_,i)=>'<i style="translate:'+((3-count)*(i-1)*5)+'px '+((3-count)*(i-1)*3)+'px;rotate:'+((3-count)*(i-1)*4)+'deg"></i>').join('')+'</span>';if(r.task==='switchboard')art.innerHTML='<span class="big-lines">'+Array.from({length:3},(_,i)=>'<i class="'+(i>=count?'lit':'')+'"></i>').join('')+'</span>';$('routineMarks').textContent='DESK 004 / OFFICE SERVICES';}
const encounterArt={
  sam:'night-door-close.webp',
  eagle:'workday-eagle.webp',
  liberty:'workday-liberty.webp',
  stamp:'ink-stamp.svg'
};
let encounterTimer;
function showHaunt(type){
  if(!live||document.hidden||!encounterArt[type])return;
  const office=$('office');
  clearTimeout(encounterTimer);
  hauntLayer.replaceChildren();
  const shot=document.createElement('div');
  shot.className='haunt '+type+'-haunt';
  shot.setAttribute('aria-hidden','true');
  const image=document.createElement('img');
  image.src='assets/'+encounterArt[type];
  image.alt='';
  shot.append(image);
  if(type==='stamp')shot.insertAdjacentHTML('afterbegin','<span>RETURN TO SENDER</span>');
  if(type==='eagle'){
    for(let i=0;i<5;i++){
      const slip=document.createElement('i');
      slip.style.setProperty('--sheet',i);
      shot.append(slip);
    }
  }
  hauntLayer.append(shot);
  office.dataset.encounter=type;
  scareSound(type);
  encounterTimer=setTimeout(()=>{shot.remove();delete office.dataset.encounter;},type==='sam'?1050:760);
}
setInterval(()=>{if(!live||!rotation().atDesk||document.hidden||shiftDay().closed||(!work.hidden&&work.dataset.mode==='rotation'))return;const r=M.tick(routineState(),rotation().elapsed,Math.random(),true);rotation().routines=r.s;for(const e of r.events){if(e.kind==='task')routineProp();}if(r.events.length)save();},1000);

const legacyTone=beep;
ambience=function(){try{const a=window.OfficeAudio.start();audio=a.context;master=a.bus;window.OfficeAudio.setRoom(agency(),!!quiet());}catch{}};
beep=function(kind='key'){if(!window.OfficeAudio.play(kind))legacyTone(kind);};
const agencyWithAudio=chooseAgency;chooseAgency=function(id){agencyWithAudio(id);if(audio)window.OfficeAudio.setRoom(id,!!quiet());};
const queueWithAudio=beginQuiet;beginQuiet=function(...args){queueWithAudio(...args);if(audio)window.OfficeAudio.setRoom(agency(),true);};
const releaseWithAudio=readyQuiet;readyQuiet=function(...args){releaseWithAudio(...args);if(audio)window.OfficeAudio.setRoom(agency(),false);};
function scareSound(type){
  if(nightMuted||!audio||!master)return;
  const names={sam:'servo',eagle:'ghost-wing',liberty:'door',stamp:'stamp',washington:'crt-glitch'};
  window.OfficeAudio.playAccent(names[type],1.55,type==='eagle'?-.18:.19);
  if(type==='eagle')window.OfficeAudio.playAccent('workday-eagle-call',1.25,-.25);
  const effects={sam:[168,70,1100],eagle:[890,230,1900],liberty:[119,54,460],stamp:[205,100,260],washington:[930,170,2050]};
  const [attack,tail,texture]=effects[type];
  noise(.23,.34,texture);
  if(type==='liberty'||type==='eagle')setTimeout(()=>{
    if(!nightMuted&&!document.hidden)window.OfficeAudio.play(type==='liberty'?'latch':'paper',.9);
  },type==='liberty'?370:115);
  const tone=audio.createOscillator(),gain=audio.createGain(),time=audio.currentTime;
  tone.type=type==='sam'?'sawtooth':'triangle';
  tone.frequency.setValueAtTime(attack,time);
  tone.frequency.exponentialRampToValueAtTime(tail,time+.27);
  gain.gain.setValueAtTime(.001,time);
  gain.gain.linearRampToValueAtTime(.15,time+.025);
  gain.gain.exponentialRampToValueAtTime(.001,time+.35);
  tone.connect(gain).connect(master);
  tone.start(time);
  tone.stop(time+.36);
  tone.onended=()=>{tone.disconnect();gain.disconnect();};
}
const actionWithSound=act;act=function(type,p={},after){const ok=actionWithSound(type,p,after);if(ok&&['draft','revise','proposal','issue'].includes(type))beep('disk');if(ok&&type==='debrief')recordDayFile('safety');return ok;};
const miniWithSound=miniAct;miniAct=function(type,p={},after){const ok=miniWithSound(type,p,after);if(ok){const effect={scan:'scanner',photo:'latch',calibrate:'scanner',load:'latch',analyze:'printer',stamp:'stamp',dispatch:'paper',transmit:'radio',ack:'receipt',mail:'receipt',request:'radio'}[type];if(effect)beep(effect);if(type==='scan'&&$('documentScanner')){$('documentScanner').classList.add('scan-pass');}if(type==='calibrate'&&$('zeroAnalyzer'))$('zeroAnalyzer').classList.add('calibrated-knob');}return ok;};
const pickupWithArt=pickup;pickup=function(id,title,sub=''){const b=pickupWithArt(id,title,sub);const icon=/badge|staff/.test(id)?'badge':/control/.test(id)?'control':/sample/.test(id)?'sample':/citizenship/.test(id)?'citizenship':/identity/.test(id)?'identity':/mail|originals/.test(id)?'mail':'file';b.insertAdjacentHTML('afterbegin','<svg class="prop-illustration" viewBox="0 0 120 80" aria-hidden="true"><use href="assets/office-props.svg#'+icon+'"></use></svg>');return b;};
function career(){const r=rotation();if(!r.career)r.career={serial:0,files:[],mailRead:[]};return r.career;}
const miniWithFile=mini;mini=function(){const m=miniWithFile();if(!m.run){m.run=++career().serial;save();}return m;};
function retainShift(){const m=mini(),key=agency()+':'+m.run;if(!m.done||career().files.some(x=>x.key===key))return;career().files.push({key,agency:agency(),variant:m.variant,log:m.log.slice(),outcome:agency()==='water'?m.water.outcome:'filed'});recordDayFile(key);save();}
const receiptWithFile=shiftReceipt;shiftReceipt=function(){retainShift();receiptWithFile();const d=work.querySelector('.shift-receipt');if(d){const n=document.createElement('p');n.className='retained-note';n.textContent='RECORDS / File retained. '+career().files.length+' shift files on the shelf.';d.insertBefore(n,d.querySelector('button'));}};
const boardWithRecords=rotationBoard;rotationBoard=function(){boardWithRecords();const node=work.querySelector('.rotation-heading');if(node){const badge=document.createElement('span');badge.className='personnel-record';badge.textContent=career().files.length+' FILES RETAINED';node.append(badge);}const shelf=btn('OPEN COMPLETED FILE SHELF',fileShelf,'file-shelf-button');work.querySelector('.rotation-board').append(shelf);};
function fileShelf(){scene('records','PERSONNEL / RETAINED FILES','<div class="file-shelf" id="retainedFiles"><h2>COMPLETED SHIFT FILES</h2></div>');if(!career().files.length){$('retainedFiles').insertAdjacentHTML('beforeend','<p>No completed files on this shelf yet.</p>');return;}for(const f of career().files){const a=Shifts.agencies[f.agency];$('retainedFiles').append(btn(a.symbol+' / FILE '+f.key.split(':')[1]+' / FILED',()=>{scene('receipt',a.symbol+' / RETAINED RECORD','<div class="shift-receipt"><h2>'+esc(a.job)+'</h2>'+f.log.map(t=>'<p>'+esc(t)+'</p>').join('')+'</div>');},'retained-folder'));}}
function officeMessages(){const id=agency(),a=Shifts.agencies[id],phase=id==='safety'?s.stage:mini().done?'closed':quiet()?'pending':'active';return[{id:id+':order:'+phase,from:id==='weather'?'FORECAST LEAD':id==='water'?'REGIONAL SUPERVISOR':id==='passport'?'RECORDS DESK':'DIRECTOR BELL',subject:'WORK ORDER / '+a.job.toUpperCase(),body:quiet()?quiet().label+'. We will call when the record is ready.':id==='weather'?'Capture the two radar returns. Keep the spotter report with the warning boundary before transmitting.':id==='water'?'Match the custody seal. Check the control before running the field sample. Compare the returned readings with the existing permit.':id==='passport'?'Verify identity and citizenship separately. Request only evidence that is missing or belongs to another file. Return originals in their own envelope.':C.stages[s.stage][2],attached:true},{id:id+':records',from:'PERSONNEL / RECORDS',subject:'YOUR FILE SHELF',body:'Completed shifts remain on the records shelf. A fresh file changes the case; it does not erase the work you have already filed.',attached:false},{id:id+':services',from:'OFFICE SERVICES',subject:'PRINTER, SWITCHBOARD, PAPER',body:'The ribbon slips. Mail arrives out of order. Clear the lights and leave the paper square for the next person. Please leave the hallway door alone.',attached:false}];}
function officeMail(){const messages=officeMessages();scene('mail','INTERNAL MAIL / DESK 004','<div class="mail-app"><aside id="mailFolders"><b>INTERNAL MAIL</b><span>INBOX '+messages.length+'</span></aside><div id="mailRows"></div><article id="mailReading"><h2>DESK 004</h2><p>Select a message.</p></article></div>');messages.forEach(m=>{$('mailRows').append(btn((career().mailRead.includes(m.id)?'':'● ')+m.from+' / '+m.subject,()=>{if(!career().mailRead.includes(m.id))career().mailRead.push(m.id);save();$('mailReading').innerHTML='<small>FROM / '+esc(m.from)+'</small><h2>'+esc(m.subject)+'</h2><p>'+esc(m.body)+'</p><div id="mailAttachment"></div>';if(m.attached)$('mailAttachment').append(btn('OPEN ATTACHED WORK ORDER',()=>{leaveWork();assignment();},'mail-attachment'));beep('paper');},'email-row'));});}
const sceneWithMail=scene;scene=function(mode,title,html){sceneWithMail(mode,title,html);if(!['mail','rotation'].includes(mode)){const b=btn('MAIL',officeMail,'mail-app-button');work.querySelector('.work-top').insertBefore(b,$('caseShelf'));}};
const mailDeskButton=btn('INTERNAL MAIL',()=>{ambience();officeMail();},'desk-mail');mailDeskButton.id='deskMail';mailDeskButton.innerHTML='<svg viewBox="0 0 120 80" aria-hidden="true"><use href="assets/office-props.svg#mail"></use></svg><small>INTERNAL MAIL</small>';$('play').append(mailDeskButton);
const radarWithGraphics=weatherDesk;weatherDesk=function(){radarWithGraphics();const w=mini().weather;if(!w.sweeps)return;const points=w.sectors.map(c=>[(c%4)*100+50,Math.floor(c/4)*100+50]);const path=points.map(p=>p.join(',')).join(' ');const svg='<svg class="radar-echo-art" viewBox="0 0 400 400" aria-hidden="true"><defs><radialGradient id="echo"><stop stop-color="#e9f5b8"/><stop offset=".3" stop-color="#a4cd6b"/><stop offset="1" stop-color="#77aa4400"/></radialGradient></defs>'+points.map(([x,y])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="62" ry="40" fill="url(#echo)"/>').join('')+'<polyline points="'+path+'" fill="none" stroke="#e1ecc6" stroke-width="3" stroke-dasharray="7 6"/></svg>';$('radarMap').insertAdjacentHTML('afterbegin',svg);};
const waterWithGraphics=waterLab;waterLab=function(){waterWithGraphics();const w=mini().water;if(w.result){const graph='<svg class="reading-chart" viewBox="0 0 260 150" role="img" aria-label="Retained readings '+w.readings.join(' and ')+'; permit limit '+w.limit+'"><path d="M30 12v105h215" fill="none" stroke="currentColor" stroke-width="2"/><line x1="30" x2="245" y1="67" y2="67" stroke="currentColor" stroke-dasharray="5 4"/><text x="35" y="60">LIMIT 10</text>'+w.readings.map((n,i)=>'<rect x="'+(72+i*88)+'" y="'+(117-n*5)+'" width="45" height="'+(n*5)+'" fill="'+(n>w.limit?'#345a2e':'#7b9d61')+'"/><text x="'+(80+i*88)+'" y="'+(110-n*5)+'">'+n+'</text>').join('')+'</svg>';$('waterResults').innerHTML=graph+'<p>'+(w.outcome==='within-limit'?'Both retained readings are within the existing case limit. File the monitoring record; do not invent a violation.':'Retained readings exceed the case limit. Keep the inspection record with the supervisor response.')+'</p>';$('waterSupervisor').textContent=w.outcome==='within-limit'?'FILE MONITORING RECORD':'SEND RESPONSE FILE';}};

// Evaluated records stay with the case; routing alone never closes an issue.
routeDocket=function(id,folder){if(!id.startsWith('docket:'))return;const g=D.groups.find(x=>x.id===id.slice(7));if(!g)return;if(g.issue!==folder){receipt('Records clerk: keep this packet with its subject file.');return;}if(g.id==='campaign'&&!ui().duplicateGrouped){receipt('Link the identical originals before batching this packet.');return;}ui().routes[g.id]=folder;save();beep('paper');issueSheet(g.id);};
const openRoutedEntry=openEntry;openEntry=function(number){openRoutedEntry(number);const r=D.record(number);if(r&&$('commentPreview'))$('commentPreview').append(btn(s.comments[r.id]?.disposition?'OPEN RETAINED ISSUE SHEET':'OPEN ISSUE SHEET',()=>issueSheet(r.id),'source-tab'));};
function issueSheet(id){const g=D.groups.find(x=>x.id===id),old=s.comments[id]||{},u=ui();u.issueDrafts=u.issueDrafts||{};const d=u.issueDrafts[id]||(u.issueDrafts[id]={sources:old.sources||[],note:old.note||'',disposition:old.disposition||''});scene('issue','REED / '+g.subject.toUpperCase(),'<div class="record-bench"><article class="annotated-paper"><small>ISSUE / '+esc(g.title)+'</small><h2>'+esc(g.subject)+'</h2><p>'+esc(g.text)+'</p><p>Current file: '+esc(s.draft.conditions)+' / '+esc(s.draft.deadline)+' months. '+(id==='business'?'Compare the tooling schedule with this deadline.':id==='parent'?'An incident is a lead; the prototype study does not establish this vehicle’s result.':id==='campaign'?'Originals remain available. Repetition supplies no additional test evidence.':'Keep the method and its limits with the claim.')+'</p><div id="issueSourceRack" class="loose-papers"></div><button id="issueSourcePocket" class="file-pocket">SOURCE ENCLOSURES<br><small>'+d.sources.length+' ATTACHED</small></button><label>Margin note<textarea id="issueMargin">'+esc(d.note)+'</textarea></label><div id="dispositionStamps" class="stamp-row"></div><button id="fileIssue" class="rubber-stamp">FILE ISSUE SHEET</button><button id="backDocket">RETURN TO DOCKET</button></article></div>');for(const src of C.issueSources[id]){const b=pickup('issue-'+src,C.sourceTitles[src],(d.sources.includes(src)?'ATTACHED / ':'')+C.sourceText[src]);carry(b,'source:'+src);$('issueSourceRack').append(b);}pocket($('issueSourcePocket'),held=>{const src=held.replace('source:','');if(!C.issueSources[id].includes(src))return;if(!d.sources.includes(src))d.sources.push(src);save();$('issueSourcePocket').innerHTML='SOURCE ENCLOSURES<br><small>'+d.sources.length+' ATTACHED</small>';beep('paper');});$('issueMargin').oninput=e=>{d.note=e.target.value;save();};if(id==='business'){const timing=btn('TIMING AMENDMENT / '+(d.deadline|| (s.draft.deadline==='18'?'24':'18'))+' MONTHS',()=>{d.deadline=(d.deadline|| (s.draft.deadline==='18'?'24':'18'))==='18'?'24':'18';save();issueSheet(id);},'inline-field');d.deadline=d.deadline||(s.draft.deadline==='18'?'24':'18');$('dispositionStamps').before(timing);}for(const [key,title]of [['investigate','REFER FOR TEST'],['retain','RETAIN PROVISION'],['revise','REVISE PROVISION']]){const b=btn(title,()=>{d.disposition=key;save();issueSheet(id);},'disposition-stamp '+(d.disposition===key?'selected':''));$('dispositionStamps').append(b);}$('fileIssue').onclick=()=>{if(!u.routes[id]){receipt('Route the packet into its subject folder first.');return;}act('comment',{id,...d},docket);};$('backDocket').onclick=docket;}
const draftLab=lab;lab=function(){draftLab();if(s.stage===1){$('cycleConditions').title='Cycle NIGHT or DAY trial; cost review at the source rack';const b=btn('COST / FEASIBILITY REVIEW',()=>{if(act('study',{id:'cost'}))researchDesk();},'file-card');$('sourceRack').append(b);$('workbody').insertAdjacentHTML('afterbegin','<div class="allocation-strip">RESEARCH / '+s.blocks+' STAFF BLOCKS · keep one for the glare retest</div>');}};
const draftEditor=editor;editor=function(){draftEditor();$('editorEffect').insertAdjacentHTML('beforeend','<br>'+s.blocks+' blocks available. Wet-road setup: 2. Accelerated 18-month schedule: 2. Glare retest: 1 reserved.');};
const sourcePacketTable=packetTable;packetTable=function(final=false){sourcePacketTable(final);if(!final)return;const table=work.querySelector('.assembly-table');table.insertAdjacentHTML('beforeend','<div class="final-sources"><span>EXPLANATION ENCLOSURES</span><div id="finalSources" class="loose-papers"></div><button id="finalLinkPocket" class="file-pocket">CLIP TO EXPLANATION<br><small id="linkCount"></small></button></div>');ui().finalLinks=ui().finalLinks||[];const update=()=>$('linkCount').textContent=ui().finalLinks.length+' / 4 RECORD LINKS';update();for(const id of ['authority','testing','responses','timing']){const b=pickup('final-source-'+id,C.sourceTitles[id],id==='timing'?s.draft.deadline+' months / '+C.workload(s)+' overflow assignments':'RETAINED SOURCE');carry(b,'final-source:'+id);$('finalSources').append(b);}pocket($('finalLinkPocket'),held=>{const id=held.replace('final-source:','');if(!['authority','testing','responses','timing'].includes(id))return;if(!ui().finalLinks.includes(id))ui().finalLinks.push(id);save();update();beep('paper');});$('feasibilityNote').value=ui().finalNote||'';$('feasibilityNote').oninput=e=>{ui().finalNote=e.target.value;save();};};
const retainedRevision=revisionTable;revisionTable=function(){retainedRevision();const n=document.createElement('label');n.className='revision-margin';n.innerHTML='Reason for the change<textarea id="revisionReason">'+esc(ui().revisionReason||'')+'</textarea>';work.querySelector('.revision-desk').append(n);$('revisionReason').oninput=e=>{ui().revisionReason=e.target.value;save();};$('fileRevision').onclick=()=>{if(!ui().glareAttached){receipt('Attach the glare return first.');return;}act('revise',{scope:'within',reason:ui().revisionReason||''});};if(!s.reconsidered)work.querySelector('.revision-desk').append(btn('RETURN DRAFT TO RULE WRITER',()=>{if(act('returnDraft')){ui().packetStamped=null;ui().glareAttached=false;ui().routes={};ui().issueDrafts={};ui().editor={...s.draft};save();}},'file-card'));};
function overflowAssignments(){return C.overflowTasks(s);}
fundingBoard=function(){const jobs=overflowAssignments();ui().deferred=ui().deferred||[];scene('schedule','COMMITTEE PREP / STAFF SCHEDULE','<div class="schedule-board"><article class="funding-letter"><small>ENACTED APPROPRIATION</small><h2>STAFF ALLOCATION</h2><p>Core legal and public-record duties stay assigned. '+jobs.length+' technical assignments overflow this shift after the funding change.</p><p>Your file: '+s.draft.deadline+' months / '+esc(s.draft.measure)+' / '+esc(s.draft.conditions)+'.</p></article><div id="overflowCards" class="loose-papers"></div><button id="deferredPocket" class="file-pocket">NEXT SHIFT</button><button id="fileAllocation" class="rubber-stamp">FILE SCHEDULE</button></div>');for(const job of jobs){const b=pickup('overflow-'+jobs.indexOf(job),job,ui().deferred.includes(job)?'NEXT SHIFT':'UNASSIGNED');carry(b,'overflow:'+job);$('overflowCards').append(b);}pocket($('deferredPocket'),held=>{const job=held.replace('overflow:','');if(!jobs.includes(job))return;if(!ui().deferred.includes(job))ui().deferred.push(job);save();$('deferredPocket').textContent='NEXT SHIFT / '+ui().deferred.filter(j=>jobs.includes(j)).length+' OF '+jobs.length;beep('paper');});$('fileAllocation').onclick=()=>act('funding',{action:'schedule',deferred:ui().deferred.filter(j=>jobs.includes(j))},hearingRoom);};fundingPaper=fundingBoard;
hearingRoom=function(){ui().hearingDraft=ui().hearingDraft||{};const answers=ui().hearingDraft,ids=['testing','timing','authority'];const current=ids.find(id=>!answers[id]?.filed)||'authority';const questions={testing:'Why '+(s.draft.measure==='stop'?'stop before the target':'an impact-speed limit')+'? Put the adopted trial and glare finding on camera.',timing:'Why '+s.draft.deadline+' months? Show the production schedule and explain what moves after the funding change.',authority:'What did Congress require? Which details did you specify, and what can this committee scrutinize?'};const d=answers[current]||(answers[current]={attachments:[],note:''});scene('hearing','COMMITTEE / WITNESS TABLE','<div class="hearing-chamber"><div class="committee-dais">COMMITTEE ON VEHICLE SAFETY</div><p class="committee-question">'+questions[current]+'</p><div class="witness-table"><button id="recordCamera" class="record-camera"><img src="assets/document-camera.png" alt=""><span id="cameraCaption">DOCUMENT CAMERA / '+d.attachments.length+' RECORDS</span></button><div id="hearingSources" class="loose-papers"></div></div><label class="testimony-note">Statement for the transcript<textarea id="testimonyNote">'+esc(d.note)+'</textarea></label><button id="recordMic" class="live-mic">MICROPHONE / ENTER STATEMENT</button><div class="transcript">'+ids.filter(id=>answers[id]?.filed).map(id=>'<p>'+esc(answers[id].note)+'</p>').join('')+'</div></div>');for(const id of ids){const b=pickup('hearing-'+id,C.sourceTitles[id],id==='timing'?s.draft.deadline+' months · next shift: '+(s.deferred||[]).join(', '):id==='testing'?'v'+s.versions.at(-1).version+' · '+s.draft.measure+' · glare':'Statute delegates details; committee scrutinizes; full Congress legislates/appropriates');carry(b,'hearing:'+id);$('hearingSources').append(b);}pocket($('recordCamera'),held=>{const id=held.replace('hearing:','');if(!ids.includes(id))return;if(!d.attachments.includes(id))d.attachments.push(id);save();$('cameraCaption').textContent=d.attachments.map(id=>C.sourceTitles[id]).join(' / ');beep('scanner');});$('testimonyNote').oninput=e=>{d.note=e.target.value;save();};$('recordMic').onclick=()=>{if(!d.attachments.includes(current)||!d.note.trim()){receipt('Clerk: put the requested record on camera and leave your statement.');return;}d.filed=true;save();beep('radio');if(ids.every(id=>answers[id]?.filed))act('hearing',{record:'v2',authority:'delegated',limit:'congress',answers});else hearingRoom();};};
legalDesk=function(){const remand=s.court==='remand',required=remand?(s.courtGaps||C.recordGaps(s)):['authority','testing','responses','timing'];ui().courtLinks=ui().courtLinks||[];scene('legal','PATEL / COURT RETURN','<div class="legal-table"><article class="court-order"><h2>'+ (remand?'RETURN FOR MISSING RECORD':'RECORD SUPPORTED')+'</h2><p>'+esc(remand?'Order identifies: '+required.join(', ')+'. Rule remains operative.':'Authority, procedure, evidence and timing links are present. Keep the actual reasoning available for review.')+'</p><small>EXERCISE ORDER / CASE 004</small></article><div id="courtSourceRack" class="loose-papers"></div><button id="courtLinkPocket" class="file-pocket">COURT RECORD</button>'+(remand?'<label>Supplemental explanation<textarea id="courtRepair">'+esc(ui().courtRepair||'')+'</textarea></label>':'')+'<button id="closeCourt" class="rubber-stamp">FILE RETURN</button></div>');for(const id of ['authority','testing','responses','timing']){const b=pickup('court-'+id,C.sourceTitles[id],ui().courtLinks.includes(id)?'ATTACHED':'RETAINED SOURCE');carry(b,'court:'+id);$('courtSourceRack').append(b);}pocket($('courtLinkPocket'),held=>{const id=held.replace('court:','');if(!C.sourceTitles[id])return;if(!ui().courtLinks.includes(id))ui().courtLinks.push(id);save();$('courtLinkPocket').textContent=ui().courtLinks.map(id=>C.sourceTitles[id]).join(' / ');beep('paper');});if(remand)$('courtRepair').oninput=e=>{ui().courtRepair=e.target.value;save();};$('closeCourt').onclick=()=>act('court',{action:remand?'repair':'retain',attachments:ui().courtLinks,reason:ui().courtRepair||''});};courtPaper=legalDesk;
const recordHandoff=handoffDesk;handoffDesk=function(){recordHandoff();work.querySelector('.handoff-paper').insertAdjacentHTML('afterbegin','<div class="causal-record"><small>RETAINED CASE CHAIN</small><p>Congress: establish the vehicle safety standard.</p><p>Agency: '+esc(s.draft.conditions)+' / '+esc(s.draft.measure)+' / '+s.draft.deadline+' months.</p><p>Evidence return: glare trial changed v'+s.versions.at(-1).version+'.</p><p>Final explanation: '+esc(s.finalRecord?.note||'Earlier save: no retained explanation')+'</p><p>Checks: committee hearing and '+esc(s.court)+' order; records remain with the file.</p></div>');for(const [id,key]of [['handoffDuty','duty'],['handoffRevision','revision'],['handoffCheck','check']])$(id).value=s.debrief[key]||'';};debriefPaper=handoffDesk;
const originalCaseReport=caseReport;caseReport=function(){originalCaseReport();const target=$('paperArea').querySelector('.sheet');if(target)target.insertAdjacentHTML('beforeend','<article class="retained-explanations"><h3>SUCCESSOR RECORD</h3><p>'+esc(s.finalRecord?.note||'')+'</p>'+(s.repairRecord?'<p><b>Court supplement</b>: '+esc(s.repairRecord.note)+'</p>':'')+Object.entries(s.comments).map(([id,c])=>'<p><b>'+esc(id)+'</b>: '+esc(c.note||'Earlier routing record')+'</p>').join('')+Object.values(s.debrief).map(t=>'<p>'+esc(t)+'</p>').join('')+'</article>');};
const serviceMail=officeMessages;officeMessages=function(){const messages=serviceMail();if(agency()!=='safety'){const refs={weather:'Standing forecast and warning program / monitor observations and deliver a supported bulletin.',water:'Existing permit E-04 / review monitoring evidence against its retained limit.',passport:'Passport services / verify the required identity and citizenship record before issue.'};messages[0].body=refs[agency()]+' '+messages[0].body;}return messages;};

// The process meter follows filed work, including work completed in earlier rooms.
const processMeter=document.createElement('div');processMeter.id='processMeter';processMeter.hidden=true;processMeter.innerHTML='<span id="processLabel"></span><div id="processTrack" role="progressbar" aria-label="Assignment progress" aria-valuemin="0" aria-valuemax="100"><i id="processFill"></i></div>';
document.querySelector('header').append(processMeter);
let progressSignature='';
function updateProcessMeter(){
 const id=agency(),board=work&&!work.hidden&&work.dataset.mode==='rotation';
 const hidden=!live||board;let done=0,total=10,label='';
 if(id==='safety'){total=11;done=Math.min(10,s.stage)+(s.debrief?.duty?1:0);label=done===11?'CASE FILED':s.stage===10?'SUCCESSOR HANDOFF':(s.reconsidered&&s.stage<=5?'REOPENED / ':'')+C.stages[s.stage][0];}
 else {const m=mini();let steps=[];
 if(id==='weather'){const w=m.weather;steps=[w.arrived,w.sweeps>=1,w.spotter,w.sweeps>=2,w.transmitted,w.ack];label='WEATHER BULLETIN';}
 if(id==='water'){const w=m.water;steps=[w.custody,w.control,w.calibrated,w.sample,w.result,w.records,w.dispatched];label='SAMPLE FILE';}
 if(id==='passport'){const d=m.passport;steps=[d.verified.identity,d.verified.citizenship,d.photo,d.stamped,d.originals,d.packed,d.mailed];label='PASSPORT FILE';}
 total=steps.length;done=steps.filter(Boolean).length;if(m.done){done=total;label='SHIFT FILED';}}
 const pct=Math.round(done/total*100),sig=[hidden,id,done,total,label].join('|');if(sig===progressSignature)return;progressSignature=sig;
 processMeter.hidden=hidden;$('processLabel').textContent=label+' · '+done+' / '+total;$('processFill').style.width=pct+'%';$('processTrack').setAttribute('aria-valuenow',pct);$('processTrack').setAttribute('aria-valuetext',done+' of '+total+' steps complete');
}
new MutationObserver(updateProcessMeter).observe($('office'),{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-agency','data-mode']});
$('start').onclick=()=>{ambience();live=true;$('intro').hidden=true;$('play').hidden=false;rotationBoard();eventDue=Date.now()+25000+Math.random()*18000;beep('ring');};$('phone').onclick=()=>{ambience();call();};$('hangup').onclick=()=>{beep('key');hangup();};$('inbox').onclick=()=>{ambience();assignment();};$('binder').onclick=()=>{ambience();binder();};$('printer').onclick=()=>{ambience();takePrinter();};$('monitorFocus').onclick=()=>{ambience();focusComputer();};$('leaveComputer').onclick=()=>{$('computer').classList.remove('focused');beep('key');};$('microphone').onclick=hearing;$('delivery').onclick=openDelivery;$('doorNext').onclick=()=>{$('office').classList.add('travel');renderRoom();beep('paper');setTimeout(()=>$('office').classList.remove('travel'),650);};$('command').onsubmit=e=>{e.preventDefault();const c=$('commandInput').value;$('commandInput').value='';command(c);};document.addEventListener('keydown',e=>{if(!live||shiftDay().closed)return;if(e.key==='Escape'){leaveWork();closePaper();hangup();$('computer').classList.remove('focused');}if(e.target.matches('input,textarea')&&e.key.length===1)beep('key');});document.addEventListener('click',()=>{if(live)beep('key');});$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('office').requestFullscreen();}catch{}};let resetArmed=false;$('restart').onclick=()=>{if(!resetArmed){resetArmed=true;$('restart').textContent='START OVER?';setTimeout(()=>{resetArmed=false;$('restart').textContent='NEW SHIFT';},5000);return;}resetArmed=false;$('restart').textContent='NEW SHIFT';s=C.initial();save();eventNow=null;$('courier').hidden=true;closePaper();hangup();$('computer').classList.remove('focused');$('intro').hidden=false;$('play').hidden=true;live=false;leaveWork();prop.hidden=true;slip.hidden=true;hauntLayer.replaceChildren();$('office').classList.remove('waiting');$('office').dataset.agency='safety';};
document.addEventListener('visibilitychange',()=>{if(audio){if(document.hidden)audio.suspend().catch(()=>{});else if(live)audio.resume().catch(()=>{});}});setInterval(()=>{if(!live||shiftDay().closed)return;if(document.hidden){if(audio&&master)master.gain.setTargetAtTime(0,audio.currentTime,.2);return;}if(audio&&master)master.gain.setTargetAtTime(.22,audio.currentTime,.2);if(!quiet()&&Date.now()>nextOffice){nextOffice=Date.now()+9000+Math.random()*10000;for(let k=0;k<4;k++)setTimeout(()=>noise(.035,.035,1800),k*110);}if(s.stage!==visibleStage)return;if(Date.now()>eventDue&&$('call').hidden&&!eventNow&&s.stage<10&&!document.activeElement.matches('input,textarea,select'))delivery();},1000);

// The workday has its own saves. An encounter leaves the current task in place.
const night=document.createElement('aside');
night.id='nightConsole';
night.hidden=true;
night.innerHTML='<div class="night-display"><span class="night-led" aria-hidden="true"></span><span id="nightAlert" role="status">HALL CLEAR</span><progress id="threatTime" max="4300" value="0" aria-label="Time to react" hidden></progress></div>'+
  '<button id="hallCheck" type="button">CHECK HALL</button><button id="terminalReset" type="button">RESET MONITOR</button><button id="printerStop" type="button">STOP PRINTER</button><button id="nightAudio" type="button" aria-pressed="false">MUTE</button>'+
  '<button id="nightMail" type="button" hidden>OPEN WORK ORDER</button><button id="incidentLog" type="button" hidden>INCIDENT REPORT</button><button id="lunchBreak" type="button" hidden>BREAK ROOM</button><div id="liveHallView" aria-hidden="true" hidden><img src="assets/night-courier.webp" alt=""></div>';
$('office').append(night);
const hint=document.createElement('p');
hint.id='nextDeskAction';
hint.hidden=true;
$('office').append(hint);

const agencyMissions={
  safety:{goal:'Put the braking-safety rule into effect so cars can stop sooner.',result:'The braking rule is in place. The inspection record shows whether this vehicle met it.'},
  weather:{goal:'Get a storm warning to the communities in its path.',result:'The warning went out and the radio desk confirmed it. Communities in the warning area have time to take shelter.'},
  water:{goal:'Check whether a discharge meets its permit so the agency can protect the river.',result:'The supervisor received a documented finding and can act on the evidence.'},
  passport:{goal:'Verify and issue a passport so the applicant can travel.',result:'The verified passport went to the mailroom and the applicant’s original documents were returned.'}
};
function missionResult(id,outcome){
  if(id==='water'){
    if(outcome==='exceedance')return 'The supervisor received evidence of a permit exceedance for follow-up.';
    if(outcome==='within-limit')return 'The sample was within the permit limit. The monitoring record was filed.';
  }
  return agencyMissions[id].result;
}
const mission=document.createElement('p');
mission.id='agencyMission';
mission.hidden=true;
$('office').append(mission);
const deskGuide=document.createElement('aside');
deskGuide.id='deskGuide';
deskGuide.setAttribute('aria-label','Your assignment and next action');
deskGuide.append(mission,hint);
$('office').append(deskGuide);
// Side work has an explicit route back; the agency model and drafts stay saved.
const sceneWithAssignmentReturn=scene;
scene=function(mode,title,html){
  sceneWithAssignmentReturn(mode,title,html);
  if(['mail','dispatch','fax','incident','shift-log'].includes(mode)){
    const back=$('backDesk');
    back.textContent='BACK TO MY ASSIGNMENT';
    back.onclick=()=>{beep('paper');renderMini();guideShift();};
  }
};
function syncAgencyMission(){
  const mode=work.hidden?'desk':work.dataset.mode;
  mission.hidden=!live||['rotation','lunch','shift-win','clock-out'].includes(mode);
  if(mission.hidden)return;
  const id=agency(),filed=id==='safety'?!!s.debrief?.duty:!!mini().done;
  const copy=(filed?'FILED · ':'TODAY’S ASSIGNMENT · ')+(filed?missionResult(id,id==='water'?mini().water.outcome:null):agencyMissions[id].goal);
  if(mission.textContent!==copy)mission.textContent=copy;
}

const briefing=document.createElement('p');
briefing.className='night-briefing';
briefing.textContent='It’s nine on a weekday. Get one agency assignment out the door, keep up with the desk, and clock out at five.';
$('start').before(briefing);
let nightState=NightWatch.initial(rotation().elapsed),nightMuted=false,glimpseTimer,activeTool=null;
try{nightMuted=localStorage.getItem('apg-after-hours-muted')==='1';}catch{}
function setNightAudio(){
  $('nightAudio').textContent=nightMuted?'UNMUTE':'MUTE';
  $('nightAudio').setAttribute('aria-pressed',nightMuted);
  window.OfficeAudio.setMuted(nightMuted);
}
$('nightAudio').onclick=()=>{
  nightMuted=!nightMuted;
  try{localStorage.setItem('apg-after-hours-muted',nightMuted?'1':'0');}catch{}
  setNightAudio();
};
let dispatchDimAt=null,dispatchDipTimer;
function currentDispatch(){
  const r=rotation(),id=agency(),key=id==='safety'?id:id+':'+mini().run;
  const tickets=r.nightDispatches||(r.nightDispatches={});
  const dayChecks=NightShift.progress(shiftDay(),r.elapsed).checks;
  const allowOvertime=!dayChecks.orders||!dayChecks.fax;
  if(!tickets[key]){
    tickets[key]={arrives:r.elapsed+26000<NightShift.length||allowOvertime?r.elapsed+26000:Number.MAX_SAFE_INTEGER,draft:'',sent:false};
    save();
  }
  const previous=tickets[key],ticket=NightDispatch.advance(previous,r.elapsed,allowOvertime);
  if(ticket!==previous){tickets[key]=ticket;save();}
  return {key,ticket,tickets,id};
}
function deskDip(){
  const office=$('office');
  office.classList.add('dispatch-dip');
  clearTimeout(dispatchDipTimer);
  dispatchDipTimer=setTimeout(()=>office.classList.remove('dispatch-dip'),850);
}
function openDispatch(handoff=false,continueHandoff){
  const {key,ticket,tickets,id}=currentDispatch();
  if(!NightDispatch.ready(ticket,rotation().elapsed,handoff))return false;
  if(handoff&&!ticket.round)ticket.arrives=Math.min(ticket.arrives,rotation().elapsed);
  const {channel,sender,line,extension,incoming}=NightDispatch.workOrder(id,ticket);
  if(channel==='fax')return openNightFax(tickets,key,sender,extension,continueHandoff,incoming);
  tickets[key]=NightDispatch.openReply(ticket,rotation().elapsed);
  scene('dispatch','INTERNAL MAIL / OUTBOX',
    '<section class="night-dispatch"><p class="dispatch-header">TO: '+esc(sender)+'</p>'+
    '<h2>Confirm the handoff</h2><p>The records system rejects changed wording. Type this line exactly and send it.</p>'+
    '<p class="transmit-clock"><span>OUTBOX WINDOW</span> <output id="replyClock" aria-live="off"></output><button type="button" id="reconnectReply" hidden>RECONNECT TERMINAL</button></p><blockquote id="dispatchOriginal">'+esc(line)+'</blockquote>'+
    '<form id="dispatchForm"><label for="dispatchReply">Reply</label><input id="dispatchReply" type="text" spellcheck="false" autocomplete="off" autocapitalize="off" maxlength="180">'+
    '<button type="submit">Send reply</button><p id="dispatchFeedback" role="status"></p></form></section>');
  const input=$('dispatchReply');
  input.value=ticket.draft||'';
  $('reconnectReply').onclick=()=>{
    tickets[key]=NightDispatch.reopenReply(tickets[key],rotation().elapsed);
    $('dispatchFeedback').textContent='';
    beep('latch');
    save();
    syncReplyClock(tickets[key],rotation().elapsed);
    input.focus();
  };
  syncReplyClock(tickets[key],rotation().elapsed);
  input.oninput=()=>{tickets[key].draft=input.value;save();};
  input.addEventListener('paste',event=>{
    event.preventDefault();
    $('dispatchFeedback').textContent='The terminal’s clipboard is offline. Type the line from the work order.';
  });
  $('dispatchForm').onsubmit=event=>{
    event.preventDefault();
    const result=NightDispatch.submit(tickets[key],line,input.value,CopyCheck.check,rotation().elapsed);
    tickets[key]=result.ticket;
    save();
    if(!result.ok){
      $('dispatchFeedback').textContent=result.message;
      input.focus();
      if(!result.expired)input.setSelectionRange(result.actualIndex??result.index,(result.actualIndex??result.index)+1);
      return;
    }
    recordDayOrder(key,result.ticket,'email');
    dispatchDimAt=null;
    $('office').classList.remove('dispatch-dip');
    beep('receipt');
    if(continueHandoff){leaveWork();continueHandoff();}
    else if(id==='safety')leaveWork();else renderMini();
    receipt('REPLY DELIVERED / HANDOFF CLEARED');
  };
  dispatchDimAt=rotation().elapsed+6200;
  save();
  input.focus();
  return true;
}
let faxView=null;
function openNightFax(tickets,key,sender,extension,continueHandoff,incoming){
  faxView={key,tickets,sender,extension,continueHandoff,incoming};
  const ticket=tickets[key];
  if(incoming&&!ticket.faxPhase){
    ticket.faxPhase='receiving';
    ticket.faxUntil=rotation().elapsed+4500;
    save();
    beep('printer');
  }
  const phase=ticket.faxPhase||'new';
  const busy=phase==='busy'||phase==='sending';
  scene('fax',incoming?'INCOMING FAX / DESK 004':'OUTGOING FAX / DESK 004','<section class="night-dispatch fax-work">'+
    '<p class="dispatch-header">ROUTING SLIP / '+esc(sender)+'</p><h2>'+(incoming?'Collect the incoming records copy':'Send the records copy')+'</h2>'+
    '<p>'+(incoming?'The routing copy belongs in this case file.':'Enter all four digits shown on the routing slip. Use your keyboard or the keypad, then send the fax. File the receipt when it prints.')+'</p>'+
    '<blockquote>FAX EXT. <b>'+esc(extension)+'</b></blockquote>'+
    (phase==='receipt'?'<button id="fileNightFax" type="button">'+(incoming?'File incoming cover sheet':'File transmission receipt')+'</button>':
      incoming?'<p role="status">Receiving. Wait for the cover sheet to print.</p>':
      '<form id="nightFaxForm"><label for="nightFaxDigits">Fax extension</label><input id="nightFaxDigits" type="tel" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" autocomplete="off" required><div id="faxKeypad" aria-label="Fax keypad"></div><p id="faxHoldNote" role="status" hidden>You can dial now. Clear the desk alert before sending.</p>'+
      '<button type="submit" '+(busy?'disabled':'')+'>'+(phase==='retry'?'Redial':'Send fax')+'</button>'+
      '<p id="nightFaxStatus" role="status">'+(phase==='busy'?'Busy signal. Leave the form here while the line clears.':phase==='sending'?'Sending. You can work at the desk while the fax runs.':'')+'</p></form>')+
    '</section>');
  work.dataset.faxPhase=phase;
  function send(action,value=''){
    const result=NightDispatch.fax(tickets[key],extension,action,value,rotation().elapsed);
    tickets[key]=result.ticket;
    save();
    if(!result.ok){if(result.message)$('nightFaxStatus').textContent=result.message;return;}
    if(action==='file'){
      recordDayOrder(key,result.ticket,'fax');
      faxView=null;
      leaveWork();
      if(continueHandoff)continueHandoff();
      receipt('FAX RECEIPT FILED');
      return;
    }
    if(tickets[key].faxPhase==='busy')window.OfficeAudio.play('fax-busy',1.15);
    else beep('printer');
    openNightFax(tickets,key,sender,extension,continueHandoff,incoming);
  }
  if($('nightFaxForm')){
    const digits=$('nightFaxDigits');
    digits.value=ticket.draft||'';
    digits.oninput=()=>{
      digits.value=digits.value.replace(/[^0-9]/g,'').slice(0,4);
      tickets[key].draft=digits.value;
      save();
    };
    for(const digit of '1234567890'){
      const key=btn(digit,()=>{digits.value+=digit;digits.oninput();});
      key.type='button';
      $('faxKeypad').append(key);
    }
    const erase=btn('⌫',()=>{digits.value=digits.value.slice(0,-1);digits.oninput();});
    erase.type='button';
    erase.setAttribute('aria-label','Erase last digit');
    $('faxKeypad').append(erase);
    $('faxHoldNote').hidden=!rotation().deskFault;
    if(!busy)digits.focus({preventScroll:true});
    $('nightFaxForm').onsubmit=event=>{event.preventDefault();send('send',$('nightFaxDigits').value);};
  }else if($('fileNightFax'))$('fileNightFax').onclick=()=>send('file');
  return true;
}
let lunchMumbleStop=null,lunchTalkKey='';
const lunchChatter=[
  'Salmon and broccoli. Cooked it in the microwave. Two minutes, no lid.',
  'Did you see those Super Bowl commercials? I remember the dog. No idea what they were selling.',
  'We’re going to Costco this weekend. We only need paper towels. Somehow that takes three hours.',
  'Have you seen the construction on the way to work? Same cones. Different lane closed. Every morning.',
  'I brought my own fork today. Yesterday I had to eat this with two coffee stirrers.',
  'The printer on three has been saying Warming Up since Tuesday. Must be nice.'
];
function openLunch(){
  const r=rotation(),lunch=r.lunch||(r.lunch={}),now=r.elapsed;
  if(now<180000||lunch.done)return;
  if(lunch.version!==2){lunch.openedAt=now;lunch.until=now+30000;lunch.version=2;delete lunch.ventUntil;}
  nightState={...nightState,phase:'clear',response:null,due:lunch.until+6000};
  rotation().watchState=nightState;
  night.dataset.phase='clear';$('office').dataset.watch='clear';
  $('office').classList.remove('hall-approach','printer-fault','crt-fault','peak-risk');
  $('threatTime').hidden=true;$('liveHallView').hidden=true;
  night.querySelectorAll('.response-needed').forEach(el=>el.classList.remove('response-needed'));
  $('nightAlert').textContent='ON LUNCH';
  save();
  scene('lunch','BREAK ROOM / 12:00','<section class="lunchroom">'+
    '<img src="assets/workday-lunch.webp" width="800" height="450" alt="A coworker with a bowl of salmon and broccoli, sitting beside the break-room microwave.">'+
    '<div class="lunch-copy"><h2>Lunch break</h2><div class="lunch-countdown"><span>BACK TO WORK IN</span><output id="lunchTimer" aria-live="off">30:00</output></div><p id="lunchSmallTalk" aria-live="polite"></p>'+
    '</div></section>');

  syncLunch();
}
function syncLunch(){
  const r=rotation(),lunch=r.lunch||(r.lunch={});
  const available=r.elapsed>=180000&&!lunch?.done;
  $('lunchBreak').hidden=!available;
  if(!available)return;
  if(!lunch?.announced){
    lunch.announced=true;
    window.OfficeAudio.play('latch',.7);
    save();
  }
  if(work.dataset.mode!=='lunch'||work.hidden){
    if(!r.deskFault)openLunch();
    return;
  }
  if(r.elapsed>=lunch.until){
    lunch.done=true;shiftDay().lunchDone=true;
    lunchMumbleStop?.();lunchMumbleStop=null;
    save();leaveWork();renderMini();guideShift();return;
  }
  $('backDesk').disabled=true;$('caseShelf').disabled=true;
  const smallTalk=$('lunchSmallTalk');
  const talk=Math.min(lunchChatter.length-1,Math.floor((r.elapsed-lunch.openedAt)/5000));
  const talkKey=lunch.openedAt+':'+talk;
  if(smallTalk&&lunchTalkKey!==talkKey){
    lunchTalkKey=talkKey;smallTalk.textContent='“'+lunchChatter[talk]+'”';
    lunchMumbleStop?.();lunchMumbleStop=window.OfficeAudio.mumble(lunchChatter[talk]);
  }
  const clock=$('lunchTimer'),seconds=NightShift.lunchSeconds(lunch.until-r.elapsed);
  if(clock)clock.textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');

}
$('lunchBreak').onclick=openLunch;
$('nightMail').onclick=()=>openDispatch();
const moveHandoff=$('doorNext').onclick;
$('doorNext').onclick=()=>{if(!openDispatch(true,moveHandoff))moveHandoff();};
const closeShift=miniAct;
miniAct=function(type,p={},after){
  const final={weather:'ack',water:'dispatch',passport:'mail'}[agency()];
  if(type===final&&openDispatch(true,()=>closeShift(type,p,after)))return false;
  return closeShift(type,p,after);
};
const selectShift=chooseAgency;
chooseAgency=function(id){rotation().atDesk=true;selectShift(id);renderDeskFault();routineProp();night.hidden=false;shiftLogButton.hidden=false;currentDispatch();syncDayChecklist();guideShift();save();};
let lastMailKey='',nextPhoneRing=0;
function syncReplyClock(ticket,now){
  const clock=$('replyClock');
  if(!clock||ticket.replyBy===undefined)return;
  const remaining=Math.max(0,Math.ceil((ticket.replyBy-now)/1000));
  const expired=remaining===0;
  if(clock.value!==(expired?'OFFLINE':remaining+'s'))clock.value=expired?'OFFLINE':remaining+'s';
  clock.parentElement.dataset.urgent=String(remaining<=8);
  $('reconnectReply').hidden=!expired;
  $('dispatchForm').querySelector('button[type=submit]').disabled=expired;
  if(expired&&!clock.dataset.expired){deskDip();beep('latch');clock.dataset.expired='true';}
  if(!expired)delete clock.dataset.expired;
}
function deskNotifications(){
  if(!work.hidden&&work.dataset.mode==='lunch'){syncLunch();return;}
  const now=rotation().elapsed;
  const ringing=$('phone').classList.contains('ringing')&&$('call').hidden;
  if(ringing&&now>=nextPhoneRing){
    window.OfficeAudio.play('ring',2.05);
    nextPhoneRing=now+3900;
  }else if(!ringing)nextPhoneRing=now;
  if(dispatchDimAt!==null&&now>=dispatchDimAt){
    if(!work.hidden&&work.dataset.mode==='dispatch')deskDip();
    dispatchDimAt=null;
  }
  const {ticket,id}=currentDispatch();
  if(!work.hidden&&work.dataset.mode==='dispatch')syncReplyClock(ticket,now);
  const {channel}=NightDispatch.workOrder(id,ticket);
  const pending=NightDispatch.ready(ticket,now);
  $('nightMail').textContent=channel==='fax'?'OPEN FAX WORK ORDER':'OPEN WORK ORDER';
  if(faxView&&!work.hidden&&work.dataset.mode==='fax'){
    const visiblePhase=work.dataset.faxPhase;
    const phase=faxView.tickets[faxView.key].faxPhase||'new';
    if(visiblePhase!==phase){
      const {tickets,key,sender,extension,continueHandoff,incoming}=faxView;
      openNightFax(tickets,key,sender,extension,continueHandoff,incoming);
    }
  }
  syncLunch();
  $('nightMail').hidden=!pending;
  const rangForDispatch=pending&&!ticket.announced;
  if(rangForDispatch){
    ticket.announced=true;
    save();
    window.OfficeAudio.play('mail-ding',1.85);
  }
  const newest=officeMessages()[0];
  if(!newest||newest.id===lastMailKey)return;
  const first=!lastMailKey;
  lastMailKey=newest.id;
  if(first||rangForDispatch||career().mailRead.includes(newest.id))return;
  window.OfficeAudio.play('mail-ding',1.85);
  $('deskMail').classList.add('mail-arrived');
  setTimeout(()=>$('deskMail').classList.remove('mail-arrived'),1600);
}
const ambienceNote=document.createElement('p');
ambienceNote.id='officeAmbience';
ambienceNote.setAttribute('role','status');
$('office').append(ambienceNote);
let ambienceNoteTimer;
function playOfficeEncounter(type){
  const office=$('office');
  const cues={
    eagleCall:['workday-eagle-call','An eagle screams somewhere down the hall.',.63],
    footsteps:['workday-steps','Rapid footsteps stop just outside.',.48],
    glass:['workday-glass','Something hits the records-room glass.',-.38],
    power:['workday-power','The ceiling lights cut out for a beat.',0],
    fax:['fax-busy','The fax answers. No one sent a fax.',.55],
    drawer:['door','A filing drawer slams shut down the hall.',.6],
    deadLine:['ring','The phone rings once. The line is dead.',-.67],
    paperBurst:['printer','The printer spits out a stack of blank pages.',.65],
    intercom:['radio','The ceiling speaker keys up. Nobody says a word.',.05]
  };
  if(cues[type]){
    const [sound,caption,pan]=cues[type];
    if(!nightMuted)window.OfficeAudio.playAccent(sound,1.45,pan);
    ambienceNote.textContent=caption;
    clearTimeout(ambienceNoteTimer);
    ambienceNoteTimer=setTimeout(()=>{ambienceNote.textContent='';},2100);
    if(['drawer','deadLine','paperBurst','intercom','fax','footsteps'].includes(type)){
      office.dataset.disturbance=type;
      setTimeout(()=>{if(office.dataset.disturbance===type)delete office.dataset.disturbance;},940);
    }
    if(type==='power'){
      window.OfficeAudio.play('workday-fluorescent',.48);
      office.classList.remove('weekday-drop');
      void office.offsetWidth;
      office.classList.add('weekday-drop');
      setTimeout(()=>office.classList.remove('weekday-drop'),660);
    }
    if(type==='glass'){
      const figure=document.createElement('div');
      figure.className='records-glass';
      figure.setAttribute('aria-hidden','true');
      figure.innerHTML='<img src="assets/workday-records-glass.webp" alt="">';
      hauntLayer.append(figure);
      setTimeout(()=>figure.remove(),660);
    }
    return;
  }
  if(type==='pipe'){
    if(!nightMuted)window.OfficeAudio.playAccent('pipe-fall',1.4,.45);
    ambienceNote.textContent='Metal clatters in the records room.';
    clearTimeout(ambienceNoteTimer);
    ambienceNoteTimer=setTimeout(()=>{ambienceNote.textContent='';},2400);
    return;
  }
  const display=work.hidden?office.querySelector('.computer .monitor'):$('workbody');
  if(!display||!display.getClientRects().length)return;
  const area=display.getBoundingClientRect(),room=office.getBoundingClientRect();
  // The task view can scroll, so use only the visible part of its display.
  const viewport=(work.hidden?$('computer'):work).getBoundingClientRect();
  const header=work.hidden?null:work.querySelector('.work-top');
  const top=Math.max(area.top,viewport.top,header?.getBoundingClientRect().bottom||0),bottom=Math.min(area.bottom,viewport.bottom);
  const height=bottom-top;
  if(height<25)return;
  office.querySelector('.washington-glitch')?.remove();
  const ghost=document.createElement('div');
  ghost.className='washington-glitch';
  ghost.style.cssText='left:'+(area.left-room.left)+'px;top:'+(top-room.top)+'px;width:'+area.width+'px;height:'+height+'px';
  ghost.innerHTML='<img src="assets/workday-washington.webp" alt=""><i></i><b></b>';
  ghost.setAttribute('aria-hidden','true');
  office.append(ghost);
  scareSound('washington');
  setTimeout(()=>ghost.remove(),810);
}
const hallwayFigure=document.createElement('span');
hallwayFigure.className='approaching-figure';
hallwayFigure.setAttribute('aria-hidden','true');
$('office').append(hallwayFigure);
const faultPanel=document.createElement('aside');
faultPanel.id='deskInterruption';
faultPanel.hidden=true;
faultPanel.setAttribute('aria-label','Office interruption');
$('office').append(faultPanel);
let restoredFocus=null,nextFaultSound=0;
function startDeskFault(kind){
  const r=rotation();
  if(r.deskFault||r.elapsed<(r.deskFaultReadyAt||0)||r.elapsed>=NightShift.length||!workInHand())return;
  restoredFocus=document.activeElement;
  r.deskFaultSerial=(r.deskFaultSerial||0)+1;
  r.deskFault=DeskInterruptions.start(kind,r.elapsed,r.deskFaultSerial);
  nextFaultSound=0;
  save();
  renderDeskFault();
  soundDeskFault();
}
function renderDeskFault(){
  const fault=rotation().deskFault;
  faultPanel.hidden=!fault;
  if($('faxHoldNote'))$('faxHoldNote').hidden=!fault;
  $('office').dataset.deskFault=fault?.kind||'';
  if(!fault){
    faultPanel.replaceChildren();
    if(restoredFocus?.isConnected)restoredFocus.focus({preventScroll:true});
    restoredFocus=null;
    return;
  }
  faultPanel.dataset.kind=fault.kind;
  const phone=fault.kind==='phone';
  const initial=fault.phase==='initial';
  const views={
    phone:['INCOMING CALL · LINE 2','desk-handset.webp',
      initial?'The switchboard has your desk on hold. Pick up the receiver.':'“Please log a callback at extension '+fault.extension+'.”',
      initial?[['answer','Pick up']]:DeskInterruptions.extensions.map(value=>['route','Log '+value,value])],
    printer:['PAPER JAM · OUTGOING TRAY','office-machine-panel.webp',
      {initial:'Stop the feed before pulling the paper.',clear:'Draw the crumpled sheet out of the rollers.',restart:'Put the printer back online to release your work.'}[fault.phase],
      [[{initial:'stop',clear:'pull',restart:'resume'}[fault.phase],{initial:'Stop the feed',clear:'Pull the jammed sheet',restart:'Restart printer'}[fault.phase]]]],
    power:['POWER DIP · TERMINAL OFFLINE','document-camera.png',
      initial?'The terminal went dark. Your draft is on the local disk.':'The terminal is checking the local disk.',
      initial?[['switch','Cycle the power']]:[['restore','Restore workstation']]],
    fax:['UNCLAIMED FAX · ROUTING HOLD','office-machine-panel.webp',
      initial?'An incoming fax has put a hold on the outgoing tray.':'Cover sheet destination: '+fault.tray+'.',
      initial?[['read','Read the cover sheet']]:DeskInterruptions.faxTrays.map(value=>['file','File in '+value,value])],
    intercom:['INTERCOM · READ-BACK REQUIRED','desk-handset.webp',
      initial?'“'+fault.code?.join(' … ')+'.”':(fault.readBack||0)+' of 3 words acknowledged.',
      initial?[['listen','Ready to read back']]:[...DeskInterruptions.intercomWords.map(word=>['readback',word,word]),['repeat','Replay announcement']]]
  };
  const [heading,art,copy,choices]=views[fault.kind];
  faultPanel.innerHTML='<img src="assets/'+art+'" alt=""><div class="fault-desk-copy"><h2>'+heading+
    '</h2><p>'+esc(copy)+'</p><div class="fault-controls"></div><p class="fault-feedback" role="status"></p></div>';
  const controls=faultPanel.querySelector('.fault-controls');
  for(const [action,label,value] of choices){
    controls.append(btn(label,()=>{
      const r=rotation(),result=DeskInterruptions.act(r.deskFault,action,value,r.elapsed);
      if(!result.ok){
        faultPanel.querySelector('.fault-feedback').textContent=result.message;
        window.OfficeAudio.playAccent('workday-switch-clack',1.15);
        return;
      }
      r.deskFault=result.fault;
      if(!r.deskFault){
        r.deskFaultReadyAt=r.elapsed+12000;
        shiftDay().interruptionsCleared=(shiftDay().interruptionsCleared||0)+1;
      }
      save();
      if(action==='resume')window.OfficeAudio.play('workday-paper-tray',.64);
      const sounds={answer:'workday-switch-clack',route:'receipt',stop:'workday-switch-clack',pull:'workday-paper-rip',resume:'printer',switch:'workday-power',restore:'disk',read:'paper',file:'stamp',listen:'radio',repeat:'radio',readback:'workday-switch-clack'};
      window.OfficeAudio.playAccent(sounds[action],action==='pull'?1.7:1.13,.36);
      renderDeskFault();
    }));
  }
  syncDeskBoot();
  if(phone||fault.kind==='power'||eventFocusInside())controls.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
function eventFocusInside(){return document.activeElement===document.body&&!!restoredFocus;}
function syncDeskBoot(){
  const r=rotation(),fault=r.deskFault;
  if(fault?.kind!=='power'||fault.phase!=='boot')return;
  const button=faultPanel.querySelector('button');
  const remaining=Math.ceil((fault.readyAt-r.elapsed)/1000);
  button.disabled=remaining>0;
  button.textContent=remaining>0?'Booting · '+remaining+'s':'Restore workstation';
}
function soundDeskFault(){
  const r=rotation(),fault=r.deskFault;
  if(!fault||r.elapsed<nextFaultSound||nightMuted||fault.phase!=='initial')return;
  const sounds={
    phone:['workday-switch-ring',2850,-.55],printer:['workday-printer-jam',4700,.55],
    power:['workday-power',12000,.1],fax:['fax-busy',5100,.55],intercom:['radio',5400,-.32]
  };
  const [sound,repeat,pan]=sounds[fault.kind];
  window.OfficeAudio.playAccent(sound,1.75,pan);
  nextFaultSound=r.elapsed+repeat;
}
function holdForDeskFault(event){
  if(!rotation().atDesk||rotation().elapsed>=NightShift.length)return;
  const fault=rotation().deskFault;
  if(!fault||!(event.target instanceof Element)||faultPanel.contains(event.target)||!event.target.closest('#workbody,#play'))return;
  // The ringing call takes the line away. The jam holds outgoing actions,
  // but a draft can still be written while the printer is being cleared.
  const typing=event.target.matches('input,textarea,[contenteditable=true]');
  const faxDigits=event.target.closest('#nightFaxDigits,#faxKeypad');
  if(faxDigits&&event.type!=='submit'&&event.key!=='Enter')return;
  const drafting=['printer','fax','intercom'].includes(fault.kind);
  if(drafting&&typing&&event.type!=='submit'&&event.key!=='Enter')return;
  const control=event.target.closest('button,a,[role=button]');
  const outsideForm=!event.target.closest('#dispatchForm,.fax-work');
  const label=control?.textContent||'';
  if(fault.kind==='fax'&&outsideForm&&event.type!=='submit'&&!/send|file|transmit|dispatch|finish|approve/i.test(label))return;
  if(fault.kind==='intercom'&&outsideForm&&event.type!=='submit'&&!control)return;
  if(event.type==='keydown'&&['Tab','Escape'].includes(event.key))return;
  if(event.type==='click'&&!event.target.closest('button,a,input,select,textarea,[tabindex]'))return;
  event.preventDefault();
  event.stopImmediatePropagation();
  const faultFeedback=faultPanel.querySelector('.fault-feedback');
  if(!faultFeedback){renderDeskFault();return;}
  faultFeedback.textContent={phone:'Clear the call to get back to your work.',printer:'Outgoing work is held until the printer is online.',power:'Restore the workstation before editing.',fax:'File the incoming fax before sending more work.',intercom:'Finish the intercom read-back before submitting.'}[fault.kind];
  faultPanel.querySelector('button:not(:disabled)')?.focus({preventScroll:true});
}
for(const type of ['submit','click','keydown','drop','pointerdown','beforeinput']){
  document.addEventListener(type,holdForDeskFault,true);
}

function workInHand(){
  if(work.hidden)return !slip.hidden||!$('call').hidden||!!activePaper;
  const mode=work.dataset.mode;
  if(mode==='fax'&&['busy','sending','receiving'].includes(work.dataset.faxPhase))return false;
  return !['rotation','lunch','shift-win','clock-out'].includes(mode);
}
function recordOfficeScare(type){
  if(['washington','glass'].includes(type))playOfficeEncounter(type);
  else showHaunt(type);
  const before=shiftDay(),after=NightShift.encounter(before,type);
  rotation().shiftDay=after;
  save();
  if(after.incidents.length>before.incidents.length)receipt('INCIDENT REPORT REQUIRED / DESK 004');
}
function nightStep(action){
  const elapsed=rotation().elapsed;
  if(elapsed>=NightShift.length){
    if(rotation().deskFault){faultPanel.hidden=true;}
    if(night.dataset.phase!=='clear'){
      night.dataset.phase='clear';
      const office=$('office');
      office.dataset.watch='clear';
      office.classList.remove('hall-approach','printer-fault','crt-fault','peak-risk');
      $('threatTime').hidden=true;
      $('liveHallView').hidden=true;
      night.querySelector('.response-needed')?.classList.remove('response-needed');
    }
    $('nightAlert').textContent='SHIFT OVER';
    return;
  }
  const surprise=NightWatch.surprise(nightState,elapsed);
  nightState=surprise.state;
  rotation().watchState=nightState;
  if(surprise.cue==='encounter')recordOfficeScare(surprise.encounter);
  const fault=rotation().deskFault;
  let watchAction=action;
  if(fault&&['tick','working'].includes(action)){
    syncDeskBoot();
    soundDeskFault();
    if(nightState.phase==='clear'&&(fault.overlapUsed||elapsed-fault.opened<4200))return;
    watchAction='holding';
    if(nightState.phase==='clear'){fault.overlapUsed=true;save();}
  }
  const result=NightWatch.advance(nightState,elapsed,watchAction);
  nightState=result.state;
  if(result.cue)rotation().watchState=nightState;
  const meter=$('threatTime');
  meter.hidden=nightState.phase==='clear';
  if(!meter.hidden){meter.max=nightState.phase==='near'?4300:5700;meter.value=Math.max(0,nightState.due-elapsed);}
  night.dataset.phase=nightState.phase;
  $('office').dataset.watch=nightState.phase;
  const hall=nightState.response==='check'&&nightState.phase!=='clear';
  $('liveHallView').hidden=!hall;
  const responseButton={check:'hallCheck',reset:'terminalReset',stop:'printerStop'}[nightState.response];
  for(const id of ['hallCheck','terminalReset','printerStop'])$(id).classList.toggle('response-needed',id===responseButton&&nightState.phase!=='clear');
  const crt=nightState.response==='reset',printer=nightState.response==='stop';
  const message={signal:crt?'SCREEN FLICKERING':printer?'PRINTER RUNNING WILD':'SOMEONE IS IN THE HALL',
    near:crt?'THE SCREEN IS BREAKING UP':printer?'STOP THAT PRINTER':'SOMETHING AT THE DOOR',
    wrong:crt?'RESET THE MONITOR':printer?'STOP THE PRINTER':'CHECK THE HALL',
    encounter:'WHAT WAS THAT?',fault:'SOMETHING BROKE',cleared:'BACK TO WORK'}[result.cue];
  const office=$('office');
  office.classList.toggle('printer-fault',printer&&nightState.phase!=='clear');
  office.classList.toggle('hall-approach',nightState.response==='check'&&nightState.phase!=='clear');
  office.classList.toggle('peak-risk',nightState.phase==='near'&&NightWatch.peakRisk(nightState,elapsed));
  $('office').classList.toggle('crt-fault',crt&&nightState.phase!=='clear');
  if(message){
    $('nightAlert').textContent=message;
    if(result.cue==='signal'||result.cue==='near')window.OfficeAudio.play(result.cue==='signal'?'radio':'latch',.38);
    if(result.cue==='signal')window.OfficeAudio.play(crt?'crt-glitch':printer?'printer':'hall-score',1.25);
    if(result.cue==='near'&&!nightMuted){
      window.OfficeAudio.playAccent(crt?'crt-glitch':printer?'workday-power':'workday-steps',1.08,.4);
      if(NightWatch.peakRisk(nightState,elapsed))window.OfficeAudio.playAccent(nightState.round%3===0?'workday-eagle-call':'hall-score',1.15,.45);
    }
    if(result.cue==='wrong')window.OfficeAudio.play('latch',.95);
    if(result.cue==='cleared'){shiftDay().interruptionsCleared=(shiftDay().interruptionsCleared||0)+1;save();}
    if(result.cue==='fault')playOfficeEncounter(result.encounter);
    if(result.cue==='encounter'){
      recordOfficeScare(result.encounter);
    }
  }
  if(result.cue==='ambient'){
    const faultKinds={deskPhone:'phone',deskPrinter:'printer',deskPower:'power',deskFax:'fax',deskIntercom:'intercom'};
    const kind=faultKinds[result.encounter];
    if(kind)startDeskFault(kind);
    else if(!rotation().deskFault)playOfficeEncounter(result.encounter);
  }
  soundDeskFault();
  if(['cleared','encounter','fault'].includes(result.cue)){
    clearTimeout(glimpseTimer);
    glimpseTimer=setTimeout(()=>{if(nightState.phase==='clear')$('nightAlert').textContent='HALL CLEAR';},3700);
  }
  return result.cue;
}
$('printerStop').onclick=()=>{
  if(nightStep('stop')==='cleared')window.OfficeAudio.play('paper',.75);
};
$('terminalReset').onclick=()=>{
  if(nightStep('reset')==='cleared')window.OfficeAudio.play('disk',.75);
};
$('hallCheck').onclick=()=>{
  const cleared=nightStep('check')==='cleared';
  const camera=document.createElement('figure');
  camera.className='hall-camera';
  camera.innerHTML='<div class="hall-feed" aria-hidden="true">'+(cleared?'<img class="hall-courier" src="assets/night-courier.webp" alt="">':'')+'</div><figcaption>HALL CAMERA / '+(cleared?'COURIER CLEARED':'NO MOVEMENT')+'</figcaption>';
  if(cleared)camera.classList.add('hall-figure');
  $('office').querySelector('.hall-camera')?.remove();
  $('office').append(camera);
  setTimeout(()=>camera.remove(),1600);
  window.OfficeAudio.play('scanner',.6);
  if(!rotation().deskFault)($('nightFaxDigits')||$('dispatchReply'))?.focus({preventScroll:true});
};
function visibleTool(id){const el=$(id);return el&&!el.hidden&&!el.disabled&&el.getClientRects().length&&getComputedStyle(el).visibility==='visible';}
function positionDeskBubble(){
  const office=$('office');
  deskGuide.dataset.tail='down';
  office.style.setProperty('--guide-bottom',(deskGuide.hidden?112:deskGuide.offsetTop+deskGuide.offsetHeight+12)+'px');
}

function guideShift(){
  syncAgencyMission();
  if(!live)return;
  const inScene=!work.hidden,mode=work.dataset.mode;
  let target='',message='';
  const urgent=rotation().atDesk&&['signal','near'].includes(nightState.phase);
  const fault=rotation().atDesk&&rotation().elapsed<NightShift.length&&rotation().deskFault;
  $('office').dataset.taskPriority=urgent?'warning':fault?'interruption':'work';
  if(rotation().atDesk&&NightShift.progress(shiftDay(),rotation().elapsed).ready){
    target=$('shiftLogButton');message='It’s 5:00. Clock out. Whatever is unfinished will still be here tomorrow.';
  }else if(urgent){
    target=$({check:'hallCheck',reset:'terminalReset',stop:'printerStop'}[nightState.response]);
    message={check:'Check Hall now. Your desk work is saved.',reset:'Reset monitor now. Your draft is saved.',stop:'Stop Printer now. Your file is saved.'}[nightState.response];
  }else if(fault){
    target=faultPanel;
    const instruction=faultPanel.querySelector('.fault-desk-copy > p')?.textContent||'Wait for the workstation to restart.';
    message=instruction+' Your agency task is saved; return to it after this.';
  }else if(!slip.hidden&&rotation().atDesk){
    target=slip;message='Finish this desk-service job, or choose Put Back to return to your agency task.';
  }else if(inScene&&mode==='rotation'){
    target=document.querySelector('.agency-order');
    message='Choose a shift at Personnel.';
  }else if(!inScene){
    if(!$('call').hidden){target=$('speech').querySelector('button')||$('hangup');message='Use the action on this call, then return to your assignment.';}
    else if(activePaper){target=$('paperArea');message='Use the action on the open document. Your agency assignment stays saved.';}
    else if(visibleTool('nightMail')){target=$('nightMail');message='Reply to the work order to clear the handoff.';}
    else if(quiet()){message='The file is processing. You can check the hall while you wait.';}
    else if(visibleTool('doorNext')){target=$('doorNext');message='Carry the released file to the next desk.';}
    else if(visibleTool('delivery')){target=$('delivery');message='Open the delivery that just arrived.';}
    else if($('phone').classList.contains('ringing')){target=$('phone');message='Pick up the ringing phone.';}
    else if(!activePaper&&$('call').hidden){target=$('inbox');message='Open your agency assignment in the inbox.';}
  }else if(['weather','water','passport'].includes(mode)){
    const next={
      weather:['fileRadioAck','captureSweep','nextRadar','transmitWeather'],
      water:['dischargeFile','waterSupervisor'],
      passport:['mailReceipt','fixPhoto','signPassport','passportMail']
    };
    const m=mini();
    let candidate=next[mode].find(visibleTool);
    if(mode==='weather'){
      const w=m.weather;
      if(w.sweeps&&!w.spotter)candidate='weatherPhone';
      else if(w.sweeps===2&&!w.zones.length){
        target=work.querySelector('.radar-grid');message='Mark the warning area on the radar.';candidate=null;
      }
    }else if(mode==='water'){
      const w=m.water;
      if(!w.control||!w.sample||!w.custody)candidate=null;
      else if(!w.calibrated)candidate='zeroAnalyzer';
      else if(!w.requested)candidate='runAnalyzer';
      else if(w.records)candidate='waterSupervisor';
    }else{
      const passport=m.passport;
      if(!passport.verified.identity||!passport.verified.citizenship)candidate=passport.docs.identity&&passport.docs.citizenship?'documentScanner':'recordsCall';
      else if(!passport.photo)candidate='fixPhoto';
      else if(!passport.stamped)candidate='signPassport';
      else if(!passport.originals)candidate='originalsEnvelope';
      else if(!passport.packed)candidate='passportMail';
    }
    if(candidate&&visibleTool(candidate)){
      target=$(candidate);
      const directions={captureSweep:'Capture the radar image.',nextRadar:'Request the next radar sweep.',weatherPhone:'Pick up the radio line for the spotter’s report.',transmitWeather:'Send the warning, then wait for the radio desk’s reply.',fileRadioAck:'File the radio desk’s confirmation.',recordsCall:'Call Records for the missing passport evidence.',documentScanner:'Scan the ID and citizenship document separately.',fixPhoto:'Center the passport photo and fix it in the frame.',signPassport:'Sign the verified passport file.',originalsEnvelope:'Put the original documents in their separate return envelope.',passportMail:'Send the passport and return envelope to the mailroom.',mailReceipt:'Collect the mailroom receipt.',zeroAnalyzer:'Check the analyzer with the control sample.',runAnalyzer:'Run the river sample.',waterSupervisor:'Send the findings to the compliance supervisor.',dischargeFile:'Open the returned sample results.'};
      message=directions[candidate]||'Next: '+target.innerText.trim().replace(/\s+/g,' ')+'.';
    }
    else if(mode==='water'&&!m.water.requested){target=work.querySelector('.sample-rack');message='Match the custody slip and load the control and sample.';}
  }
  if(inScene&&!target&&!message){
    const workHints={
      routing:['trays','Read the assignment, then put each slip in the matching tray.'],
      lab:['badgeRack','Assign a qualified lead and collect evidence from the test bay.'],
      editor:['measureLever','Set the requirement using the evidence in the case file.'],
      docket:['commentPreview','Open a comment and check what it adds to the record.'],
      issue:['workbody','Review the evidence and write how the office will respond.'],
      invoice:['invoiceRows','Flag the charge the contract does not cover.'],
      schedule:['deferredPocket','Move assignments that cannot fit into the next shift tray.'],
      hearing:['cameraFeed','Put the requested records on the document camera.'],
      field:['inspectionSwitch','Run the test from the adopted rule.'],
      legal:['courtLinkPocket','Attach the records that support the agency’s explanation.'],
      mail:['mailRows','Open the latest work order.'],
      dispatch:['dispatchReply','Type the reply exactly. The hall check stays available.'],
      fax:['nightFaxDigits','Dial the extension, then keep the receipt.'],
      lunch:['lunchTimer','You’re on lunch. Work resumes when the break ends.'],
      incident:['fileIncident','File the signed incident report when it returns.']
    };
    const assemblyHints={
      returnPocket:'Clip the test result into the case file.',
      packetPocket:'Attach the pieces needed for publication.',
      revisionPocket:'Attach the evidence supporting the revision.',
      actionStamp:'Authorize the document before sending it out.',
      handoffDuty:'Leave the next employee a note about who did what.'
    };
    const assemblyTarget=Object.keys(assemblyHints).find(visibleTool);
    const cue=mode==='assembly'&&assemblyTarget?[assemblyTarget,assemblyHints[assemblyTarget]]:workHints[mode];
    if(cue&&visibleTool(cue[0])){target=$(cue[0]);message=cue[1];}
  }
  if(activeTool!==target){if(activeTool)activeTool.classList.remove('night-next');if(target){
    target.classList.add('night-next');
    if(target.closest('#workbody')){
      const box=target.getBoundingClientRect(),view=work.getBoundingClientRect();
      if(box.bottom>view.bottom||box.top<view.top)target.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    }
  }activeTool=target;}
  if(hint.textContent!==message)hint.textContent=message;
  hint.hidden=!message;
  positionDeskBubble(target);
}
function shiftDay(){
  const r=rotation();
  if(r.shiftDay&&!r.shiftDay.closed){r.shiftDay.lunchRequired=true;r.shiftDay.lunchDone=!!r.lunch?.done;}
  if(!r.shiftDay){
    const day=NightShift.initial();
    if(s.debrief?.duty)day.files.push('safety');
    day.files.push(...(r.career?.files||[]).map(file=>file.key));
    day.routines=r.routines?.completed?.length||0;
    for(const [key,ticket] of Object.entries(r.nightDispatches||{})){
      const count=(ticket.round||0)+(ticket.sent?1:0);
      for(let round=0;round<count;round++)day.orders.push({id:key+':'+round,channel:round%2?'fax':'email'});
    }
    r.shiftDay=day;
    save();
  }
  return r.shiftDay;
}
function recordDayFile(key){
  const day=shiftDay();
  if(!day.files.includes(key)){day.files.push(key);save();}
}
function recordDayOrder(key,ticket,channel){
  const day=shiftDay(),id=key+':'+(ticket.round||0);
  if(!day.orders.some(order=>order.id===id)){day.orders.push({id,channel});save();}
}
function openIncident(){
  const day=shiftDay(),item=day.incidents.find(entry=>!entry.filed);
  if(!item)return;
  scene('incident','OFFICE SERVICES / INCIDENT FORM','<section class="night-dispatch"><p class="dispatch-header">WORKPLACE INCIDENT / DESK 004</p>'+
    '<h2>Record what happened</h2><p>'+esc(item.note)+'</p><p>Return the incident form to Office Services before you clock out.</p>'+
    '<button id="fileIncident" type="button"></button><p id="incidentStatus" role="status"></p></section>');
  $('fileIncident').onclick=()=>{
    rotation().shiftDay=NightShift.report(shiftDay(),item.id,rotation().elapsed);
    save();
    if(shiftDay().incidents.find(entry=>entry.id===item.id).filed){
      beep('receipt');
      leaveWork();
      receipt('INCIDENT REPORT FILED');
    }else syncIncident();
  };
  syncIncident();
}
function syncIncident(){
  const item=shiftDay().incidents.find(entry=>!entry.filed);
  $('incidentLog').hidden=!item;
  if(!item||!$('fileIncident'))return;
  const remaining=Math.ceil(((item.since??-5000)+5000-rotation().elapsed)/1000);
  const busy=item.since!==undefined&&remaining>0;
  $('fileIncident').disabled=busy;
  $('fileIncident').textContent=item.since===undefined?'Send for review':busy?'Under review':'File signed report';
  const message=busy?'Waiting for Office Services… '+remaining+'s':'';
  if($('incidentStatus').textContent!==message)$('incidentStatus').textContent=message;
}
$('incidentLog').onclick=openIncident;
const shiftLogButton=btn('SHIFT LOG',()=>openShiftLog());
shiftLogButton.id='shiftLogButton';
shiftLogButton.hidden=true;
document.querySelector('header>div').insertBefore(shiftLogButton,$('rotationButton'));
const restartShift=$('restart').onclick;
$('restart').onclick=()=>{
  restartShift();
  if(!live){night.hidden=true;mission.hidden=true;hint.hidden=true;shiftLogButton.hidden=true;dayChecklist.hidden=true;}
};
const dayChecklist=document.createElement('aside');
dayChecklist.id='dayChecklist';dayChecklist.hidden=true;dayChecklist.setAttribute('aria-label','Before you clock out');
$('office').append(dayChecklist);
function syncDayChecklist(){
  dayChecklist.hidden=!live||!rotation().atDesk||shiftDay().closed;
  if(dayChecklist.hidden)return;
  const day=shiftDay(),checks=NightShift.progress(day,rotation().elapsed).checks;
  const labels={time:'Stay until 5',file:'Agency assignment',orders:'Work orders '+Math.min(day.orders.length,3)+'/3',fax:'Fax receipt',routine:'Desk service',reports:'Incident reports',lunch:'Lunch break'};
  const html='<b>BEFORE YOU CLOCK OUT</b><ul>'+Object.entries(labels).map(([key,label])=>'<li data-done="'+checks[key]+'"><span>'+(checks[key]?'✓':'□')+'</span> '+label+'</li>').join('')+'</ul>';
  if(dayChecklist.innerHTML!==html)dayChecklist.innerHTML=html;
  $('office').style.setProperty('--checklist-height',dayChecklist.offsetHeight+'px');
}
document.addEventListener('keydown',event=>{if(live&&!work.hidden&&work.dataset.mode==='lunch'&&event.key==='Escape'){event.preventDefault();event.stopImmediatePropagation();}},true);
document.addEventListener('click',event=>{
  if(!live||work.hidden||work.dataset.mode!=='lunch'||rotation().lunch?.done)return;
  if(event.target.closest('#nightAudio,#full,.main-case-link'))return;
  event.preventDefault();event.stopImmediatePropagation();
},true);
function openShiftLog(){
  const day=shiftDay();
  if(day.closed){showShiftWin();return;}
  const {checks,ready}=NightShift.progress(day,rotation().elapsed);
  const items=[
    [checks.time,'Stay on duty through 5:00 p.m.'],
    [checks.file,'File one complete agency assignment.'],
    [checks.orders,'Clear three work orders ('+Math.min(day.orders.length,3)+'/3).'],
    [checks.fax,'File at least one fax receipt.'],
    [checks.routine,'Finish one desk-services job.'],
    [checks.reports,'File any open incident reports.'],
    [checks.lunch,'Take your lunch break.']
  ];
  scene('shift-log','TIMEKEEPING / DESK 004','<section class="night-dispatch clock-out"><p class="dispatch-header">EMPLOYEE 004 / DAILY RECORD</p><h2>Clock-out checklist</h2><ol>'+
    items.map(([done,label])=>'<li data-done="'+done+'"><span aria-hidden="true">'+(done?'✓':'□')+'</span> '+esc(label)+'</li>').join('')+
    '</ol><button type="button" id="finishShift" '+(ready?'':'disabled')+'>Clock out</button></section>');
  $('finishShift').onclick=()=>{
    if(!NightShift.progress(shiftDay(),rotation().elapsed).ready)return;
    shiftDay().closed=true;
    save();
    window.OfficeAudio.playWhenReady('clock-out-score',.83);
    showShiftWin();
  };
}
function pendingWork(){
  const r=rotation(),items=[];
  if((agency()==='safety'||s.stage>0)&&!s.debrief?.duty)items.push('The unfinished vehicle-safety file');
  for(const [id,file] of Object.entries(r.cases||{}))if(!file.done)items.push(Shifts.agencies[id].name+' file');
  const orders=Object.values(r.nightDispatches||{}).filter(ticket=>!ticket.sent);
  if(orders.length)items.push(orders.length+' open work order'+(orders.length===1?'':'s')+' — drafts saved');
  if(r.routines?.task)items.push({stamp:'Mail to sort',ribbon:'A printer ribbon to replace',stack:'Loose papers to put back in order',switchboard:'Messages to pass on'}[r.routines.task]);
  if(r.deskFault)items.push({phone:'A callback to log',printer:'A printer jam to clear',power:'A computer to restart',fax:'A fax that still needs filing',intercom:'An announcement to answer'}[r.deskFault.kind]);
  const reports=shiftDay().incidents.filter(item=>!item.filed).length;
  if(reports)items.push(reports+' incident report'+(reports===1?'':'s')+' to file');
  return items.length?items:['No unfinished work. Tomorrow brings a fresh stack.'];
}
function showShiftWin(){
  const day=shiftDay();
  const delivered=[...new Set(day.files.map(key=>key.split(':')[0]))].filter(id=>agencyMissions[id]);
  const publicResult=delivered.map(id=>{
    const outcome=id==='water'?career().files.find(file=>day.files.includes(file.key)&&file.agency===id)?.outcome:null;
    return '<li><b>'+esc(Shifts.agencies[id].name)+'</b> '+esc(missionResult(id,outcome))+'</li>';
  }).join('');
  const score=[['Assignments finished',day.files.length],['Work orders sent',day.orders.length],['Desk chores',day.routines],['Reports sent',day.incidents.filter(item=>item.filed).length],['Office problems fixed',day.interruptionsCleared||0]];
  scene('shift-win','PERSONNEL / SHIFT COMPLETE','<section class="night-dispatch clock-out"><p class="dispatch-header">5:00 P.M. / CLOCKED OUT</p>'+
    '<h2>You finished your day.</h2><p class="day-reward">Your reward: come back five days next week.</p><p>And the week after that. Same desk. Same phone. Whatever you didn’t finish will still be there.</p>'+
    '<section class="carryover-note"><h3>WAITING ON YOUR DESK</h3><ul>'+pendingWork().map(item=>'<li>'+esc(item)+'</li>').join('')+'</ul></section>'+
    (publicResult?'<h3>WHAT WENT OUT TODAY</h3><ul class="public-results">'+publicResult+'</ul>':'')+
    '<dl class="personnel-score" aria-label="Personnel shift scorecard">'+score.map(([label,value])=>'<div><dt>'+esc(label)+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'+
    '<p class="day-ending">Tomorrow. Same time.</p><a class="end-course-return" href="index.html'+(new URLSearchParams(location.search).get('guest')==='1'?'?guest=1':'')+'">Back to Red Tape</a></section>');
  night.hidden=true;
  mission.hidden=true;
  hint.hidden=true;
  $('rotationButton').hidden=true;
  $('restart').hidden=true;
  $('backDesk').hidden=true;
  $('caseShelf').hidden=true;
  work.querySelector('.end-course-return').focus();
}
const nightStart=$('start').onclick;
function beginNightShift(){
  rotation().atDesk=false;
  nightStart();
  const r=rotation();
  r.watchSeed??=crypto.getRandomValues(new Uint32Array(1))[0];
  nightState=r.watchState||NightWatch.initial(r.elapsed,r.watchSeed);
  faultPanel.hidden=true;
  night.hidden=!r.atDesk;
  shiftLogButton.hidden=!r.atDesk;
  showShiftClock();
  if(shiftDay().closed){showShiftWin();return;}
  setNightAudio();
  guideShift();
}
let starting=false;
$('start').onclick=()=>{
  if(starting)return;
  if($('intro').hidden){beginNightShift();return;}
  ambience();
  setNightAudio();
  if(!shiftDay().closed)window.OfficeAudio.playWhenReady('clock-in-score',.92);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){beginNightShift();return;}
  starting=true;
  $('start').disabled=true;
  $('intro').classList.add('title-exit');
  setTimeout(()=>{
    beginNightShift();
    $('intro').classList.remove('title-exit');
    $('start').disabled=false;
    starting=false;
  },700);
};
document.addEventListener('click',event=>{
  if(!live)return;
  const target=event.target.closest('button');
  if(!target)return;
  const activity={inbox:'paper',phone:'phone',monitorFocus:'monitor',doorNext:'door',printer:'paper'}[target.id];
  if(activity)nightStep(activity);
  requestAnimationFrame(guideShift);
},true);
setInterval(()=>{
  if(!live||!rotation().atDesk||document.hidden||shiftDay().closed)return;
  if(work.hidden||work.dataset.mode!=='lunch')nightStep(workInHand()?'working':'tick');
  deskNotifications();
  syncIncident();
  syncDayChecklist();
  if($('finishShift')){
    const {checks,ready}=NightShift.progress(shiftDay(),rotation().elapsed);
    $('finishShift').disabled=!ready;
    work.querySelectorAll('.clock-out li').forEach((row,index)=>{
      const done=Object.values(checks)[index];
      if(row.dataset.done===String(done))return;
      row.dataset.done=String(done);
      row.firstElementChild.textContent=done?'✓':'□';
    });
  }
  guideShift();
},400);
})();
