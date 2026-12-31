import {getStudentSession,openStudentCheckIn,scoreEndpoint,bookTeacherPass} from './student-check-in.js?v=activity-rc5bd3b7dec85'

const gate = document.getElementById('book-gate')
const statusLine = document.getElementById('loading')
const login = document.getElementById('pool-sign-in')
const retry = document.getElementById('book-retry')
let active = null, stopped = false, expiryTimer, version = 0
const denied = new Error('Sign-in required')
function promptLogin(message=''){
 gate.hidden = false
 login.hidden = false
 retry.hidden = false
 statusLine.textContent = message
}
function closeBook(message){
 stopped = true
 retry.textContent='Try Again'
 version++
 clearTimeout(expiryTimer)
 active?.cancelScan()
 active = null
 const zoom = document.getElementById('enlarged')
 zoom.close()
 zoom.querySelector('img').removeAttribute('src')
 for(const id of ['reader','home','catalog'])document.getElementById(id)?.remove()
 promptLogin(message)
}
function refreshSession(){
 closeBook('Checking your account…')
 location.reload()
}
retry.onclick = async()=>{
 if(stopped)return refreshSession()
 retry.disabled=true
 statusLine.textContent='Checking your school account…'
 try{
   const proof=await bookTeacherPass(true)
   if(stopped)return
   if(proof){retry.hidden=true;await enter()}
   else statusLine.textContent='Couldn’t verify the teacher account. Allow the sign-in window and use your school account.'
 }catch{statusLine.textContent='Couldn’t check the school account. Try again.'}
 finally{retry.disabled=false}
}
login.onclick = ()=>openStudentCheckIn()
window.addEventListener('apg-student-session',refreshSession)
window.addEventListener('storage',e=>{if(!e.key||e.key==='apg-student-session-v1')refreshSession()})
window.addEventListener('pageshow',e=>{if(e.persisted)refreshSession()})
window.addEventListener('pagehide',()=>{
 // Let the existing checkpoint handler start its signed write, then clear the page before history restoration.
 active?.flushPending?.()
 closeBook('')
})
async function enter(){
 if(self!==top){
   statusLine.textContent='Open Concept Practice in its own tab to sign in.'
   const link=document.createElement('a')
   link.href=location.href;link.target='_blank';link.rel='noopener';link.textContent='Open Concept Practice'
   gate.append(link)
   return
 }
 // Resolve the school owner before considering a student session on a shared computer.
 const showManual=setTimeout(()=>{if(!stopped&&!active&&!getStudentSession())login.hidden=false},900)
 const bookPass=await bookTeacherPass()
 clearTimeout(showManual)
 if(stopped)return
 const student = bookPass ? null : getStudentSession()
 if(!student&&!bookPass)return promptLogin()
 login.hidden=true
 statusLine.textContent='Opening The Blue Book…'
 const credentials=bookPass?{bookPass}:{sessionToken:student.token}
 const role=bookPass?'teacher':'student'
 let expires=Infinity, controller, lastCheck=Date.now()
 const current=()=>!stopped && Date.now()<expires && (!student || getStudentSession()?.token===student.token)
 async function readPart(part,id,signal){
   if(!current())throw denied
   const response=await fetch(scoreEndpoint,{method:'POST',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
     body:JSON.stringify({type:'book-read',part,id,...credentials}),signal:signal||AbortSignal.timeout(18000)})
   if(!response.ok)throw Error()
   const result=await response.json()
   if(result.result==='denied'||!current())throw denied
   if(result.result!=='success'||result.role!==role||!Number.isFinite(result.expires))throw Error()
   expires=Math.min(expires,result.expires,student?.expires??Infinity)
   if(!current())throw denied
   lastCheck=Date.now()
   return result
 }
 const expired=()=>closeBook('Your session ended. Sign in again.')
 function cancelScan(){version++;controller?.abort();controller=null}
 async function scan(id,image,error){
   cancelScan()
   const ticket=version
   controller=new AbortController()
   const abort=controller
   const timer=setTimeout(()=>abort.abort(),18000)
   try{
     const result=await readPart('scan',id,abort.signal)
     if(ticket!==version||stopped)return
     if(!result.png)throw Error()
     image.src='data:image/png;base64,'+result.png
   }catch(err){
     if(ticket!==version||stopped)return
     if(err===denied)return expired()
     error()
   }finally{clearTimeout(timer)}
 }
 try{
   const {bank}=await readPart('index')
   if(!bank?.rows||!bank?.links||!bank?.decks||!bank?.titles)throw Error()
   const firstFinish=student?(await import('./activity-finishes.js?v=r1db4d55aad94')).firstFinish:null
   if(!current())throw denied
   active={student,scan,current,cancelScan}
   expiryTimer=setTimeout(expired,Math.max(0,expires-Date.now()))
   document.addEventListener('visibilitychange',async()=>{
     if(stopped||document.hidden)return
     if(!current())return expired()
     if(Date.now()-lastCheck<60000)return
     const main=document.querySelector('main'),zoom=document.getElementById('enlarged')
     main.hidden=true;zoom.close()
     try{await readPart('check')}
     catch{if(!stopped)expired()}
     finally{main.hidden=false}
   })
   const pages=document.getElementById('book-pages')
   pages.replaceWith(pages.content)
   openBook(bank,active,firstFinish)
 }catch(err){
   if(!stopped)closeBook(err===denied?'Sign in again to open Concept Practice.':'The Blue Book couldn’t open. Check your connection and try again.')
 }
}
enter().catch(()=>closeBook('Couldn’t check your account. Try again.'))
function openBook(bank,access,firstFinish){
const {titles,rows,links}=bank
// Student practice has its own release schedule. Teacher preview remains read-only.
const openUnits=access.student?[1,2]:[1,2,3,4,5]
const decks=Object.fromEntries(Object.entries(bank.decks).filter(([lesson])=>
 openUnits.includes(Number(lesson.split('.')[0]))))
const $=id=>document.getElementById(id),dialog=$('enlarged'),regular={},at={},units=['','Foundations of American Democracy','Interactions Among Branches of Government','Civil Liberties and Civil Rights','American Political Ideologies and Beliefs','Political Participation']
const records=Object.values(decks).flat().map(id=>rows[id])
$('book-scope').textContent='Units 1–'+openUnits.at(-1)+' · '+records.length+' questions'
$('search').placeholder='Search '+records.length+' questions'
let unit=1,lesson,items,i=0,marks=regular,review=null
// Review is independent from each assigned lesson. Select whole stimulus groups.
function reviewSet(key){
 const match=/^([1-5])-mix$/.exec(key)
 const combined=key==='1-pair'
 if(!combined&&(!match||!openUnits.includes(+match[1])))return null
 if(review?.key===key)return review
 const u=key[0]
 const all=Object.entries(decks).filter(([name])=>combined?['1.1','1.2'].includes(name):name[0]===u)
 let ids=all.flatMap(([,deck])=>deck)
 if(!combined){
  const groups=[]
  for(const id of ids){
   if(rows[id].step===1)groups.push([])
   groups.at(-1).push(id)
  }
  for(let n=groups.length-1;n>0;n--){
   const m=Math.floor(Math.random()*(n+1))
   ;[groups[m],groups[n]]=[groups[n],groups[m]]
  }
  const ways=[[]]
  for(const group of groups){
   for(let n=20;n>=group.length;n--){
    if(!ways[n]&&ways[n-group.length])ways[n]=ways[n-group.length].concat(group)
   }
   if(ways[20])break
  }
  ids=ways[20]
 }
 const synthesis=practice==='unit'+u+'-synthesis-concept-practice'
 const activity=combined||+u>2?null:(synthesis?'synthesis:':'review:')+u
 review={key,ids,answers:{},activity,title:combined?'Lessons 1.1–1.2 · Combined Review':'Unit '+u+' · Mixed Review'}
 return review
}
function node(tag,str){const el=document.createElement(tag);el.textContent=str;return el}
function directory(){
 $('lessons').replaceChildren()
 $('unitTitle').textContent=units[unit]
 for(const b of $('units').children)b.setAttribute('aria-pressed',String(+b.dataset.unit===unit))
 let total=0,sections=0
 for(const [key,ids] of Object.entries(decks)){
  if(+key[0]!==unit)continue
  total+=ids.length;sections++
  const link=node('a','');link.href='#'+key
  if(completed.has(key))link.className='done'
  const seen=ids.filter(x=>regular[x]).length
  link.append(node('b',key),node('span',titles[key]),node('small',completed.has(key)?'✓ Completed':seen?seen+' / '+ids.length:ids.length+' items'));$('lessons').append(link)
 }
 $('mix').href='#'+unit+'-mix'
 $('mix').textContent='Mixed Review · 20 questions'
 $('unitCount').textContent='Unit '+unit+' · '+sections+' lessons · '+total+' questions'
 $('tally').textContent=account?identityLabel()+' · '+completed.size+' of '+Object.keys(decks).length+' lessons completed':'Teacher preview. Answers won’t be saved.'
}
for(const u of openUnits){const b=node('button','Unit '+u);b.dataset.unit=u;b.onclick=()=>location.hash='unit'+u;$('units').append(b)}
let pageIndex=0, searchText, matches, breaks, lastSearch, lastFilter
function catalog(){
 const q=$('search').value.trim().toLowerCase(),f=$('filter').value
 if(q!==lastSearch||f!==lastFilter){
  if(q&&!searchText)searchText=records.map(x=>[x.id,x.focus,x.group,x.label,'AP '+x.topic,x.lesson,titles[x.lesson]].join(' ').toLowerCase())
  const checks={all:x=>true,groups:x=>x.group,}
  matches=records.filter((x,k)=>checks[f](x)&&(!q||searchText[k].includes(q)))
  breaks=[0]
  for(let j=20;j<matches.length;j++){
   if(!matches[j].group||matches[j].group!==matches[j-1].group){breaks.push(j);j+=19}
  }
  lastSearch=q;lastFilter=f
 }
 const a=matches,starts=breaks
 pageIndex=Math.min(pageIndex,starts.length-1)
 const start=starts[pageIndex],end=starts[pageIndex+1]??a.length
 $('pages').hidden=starts.length<2
 if($('page').length!==starts.length)$('page').replaceChildren(...starts.map((_,k)=>new Option('Page '+(k+1)+' of '+starts.length,k)))
 $('page').value=pageIndex
 $('earlier').disabled=!pageIndex
 $('later').disabled=end===a.length
 $('found').textContent=a.length?'Questions '+(start+1)+'–'+end+' of '+a.length:'No matches. Change the search or filter.'
 $('results').scrollTop=0
 $('results').replaceChildren(...a.slice(start,end).map(x=>{
 const link=node('a','');link.className='match';link.href='#'+x.lesson+'/'+x.id
 link.append(node('small',x.id),node('span',x.focus),node('small','AP '+x.topic+' · Lesson '+x.lesson));return link}))
}
$('search').oninput=$('filter').onchange=()=>{pageIndex=0;catalog()}
function turnIndex(n,control){
 pageIndex=n;catalog()
 if(control.disabled)$('page').focus()
}
$('earlier').onclick=e=>turnIndex(pageIndex-1,e.currentTarget)
$('later').onclick=e=>turnIndex(pageIndex+1,e.currentTarget)
$('pages').onkeydown=e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 const last=$('page').options.length-1
 const jump={Home:0,End:last,PageUp:Math.max(0,pageIndex-1),PageDown:Math.min(last,pageIndex+1)}
 if(Object.hasOwn(jump,e.key)){e.preventDefault();turnIndex(jump[e.key],e.target)}
}
$('page').onchange=e=>turnIndex(Number(e.target.value),e.target)
function route(){
 if(!owner())return
 access.cancelScan()
 if(items&&marks===regular)flush(lesson)
 const [key,id]=location.hash.slice(1).split('/')
 const requested=/^(?:unit)?([1-5])(?:$|[.-])/.exec(key)
 const closed=requested&&!openUnits.includes(+requested[1])
 $('unit-notice').hidden=!closed
 $('unit-notice').textContent=closed?'Unit '+requested[1]+' practice isn’t open yet.':''
 if(!closed&&/^unit[1-5]$/.test(key))unit=+key.slice(-1)
 lesson=key
 const round=reviewSet(key)
 items=round?.ids||(Object.hasOwn(decks,key)?decks[key]:null)
 marks=round?.answers||regular
 $('home').hidden=!!items||key==='catalog';$('reader').hidden=!items;$('catalog').hidden=key!=='catalog';scrollTo(0,0)
 if(key==='catalog'){
  // Keep the Lesson Index destination on refresh, Back and Forward.
  const from=history.state?.blueBookUnit
  if(openUnits.includes(from))unit=from
  else history.replaceState({...history.state,blueBookUnit:unit},'')
  $('catalogHome').href='#unit'+unit
  return catalog()
 }
 if(!items){
  directory()
  restoreUnit(unit)
  return
 }
 unit=+lesson[0];$('return').href='#unit'+unit
 i=items.includes(id)?items.indexOf(id):at[lesson]??Math.max(0,items.findIndex(q=>!marks[q]))
 $('title').textContent=round?.title||lesson+' · '+titles[lesson]
 $('pick').replaceChildren(...items.map((id,j)=>new Option('Question '+(j+1)+' of '+items.length,j)))
 show()
 if(!round)restoreLesson(lesson)
}

// The previous edition's signed receipts use the original, normalized identity.
const student=access.student
const account=student?.token.split('.')[0]
const completed=new Set(), touched=new Set(), stores=new Map()
const prefix='blue-book:scans-v1:' + account + ':'
let canSave=true
function read(key){if(!account)return null;try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function save(key,value){if(!account)return;try{localStorage.setItem(key,JSON.stringify(value))}catch{canSave=false}}
function owner(){return access.current()}
function identityLabel(){return !account?'Teacher preview':canSave?'Signed in':'This tab only'}
function repaint(){
 if(!owner())return
 if(items)return update()
 if($('home').hidden)return
 for(const link of $('lessons').children){
  const key=link.hash.slice(1),ids=decks[key]
  const count=ids.filter(id=>regular[id]).length
  link.classList.toggle('done',completed.has(key))
  link.lastChild.textContent=completed.has(key)?'✓ Completed':count?count+' / '+ids.length:ids.length+' items'
 }
 $('tally').textContent=identityLabel()+' · '+completed.size+' of '+Object.keys(decks).length+' lessons completed'
}
function apply(key,state){
 const ids=decks[key]
 for(const id of ids){
  const a=state?.marks?.[id]
  if(!touched.has(id)&&typeof a==='string'&&a.length===1&&rows[id].options.includes(a))regular[id]=a
 }
 if(state?.completed===true||ids.every(id=>regular[id]))completed.add(key)
}
function snapshot(key){
 const saved={}
 for(const id of decks[key])if(regular[id])saved[id]=regular[id]
 return {marks:saved,completed:completed.has(key)}
}
async function oldReceipt(key){
 const fingerprint=JSON.stringify([student.period,student.display.trim().replace(/\s+/g,' ').toLowerCase(),'completed',key,[]])
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(fingerprint))
 const id='apg-pool-practice:2026-11-28:'+Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
 const cached=read('apg-game-progress:pool-'+key+':'+account)?.checkpoint
 if(read(id)===1||cached?.session?.saved===true){
  completed.add(key)
  save(prefix+key,snapshot(key));repaint()
 }
}
for(const key of Object.keys(decks)){
 apply(key,read(prefix+key))
 if(account&&Number(key[0])<=2)oldReceipt(key).catch(()=>{})
}
async function request(key,action,fields={}){
 const identity=getStudentSession()
 if(!account||!identity||!owner())throw Error('Check in to sync')
 const r=await fetch(scoreEndpoint,{method:'POST',keepalive:action==='save',signal:AbortSignal.timeout(18000),
  body:JSON.stringify({type:'game-progress',game:'pool-'+key,action,sessionToken: identity.token,...fields})})
 const response=await r.json()
 if(!r.ok||response.result!=='success')throw Error('Progress not synchronized')
 return response
}
// Read only the open unit, one request at a time. A return visit never
// requires reopening each finished lesson to recover its receipt.
async function restoreUnit(number){
 if(!account)return
 for(const key of Object.keys(decks)){
  if(unit!==number||$('home').hidden||!owner())return
  if(+key[0]===number&&!completed.has(key))await restoreLesson(key)
 }
}
// Add the new marks alongside the existing checkpoint. Never replace an
// unseen revision, submit scan letters to the old grader or invent a score.
async function restoreLesson(key){
 if(!account||stores.has(key)||!owner())return
 const store={pending:false,loading:true}
 stores.set(key,store)
 try{
  const {revision,checkpoint}=await request(key,'read')
  if(!owner()||typeof revision!=='string')throw Error()
  store.revision=revision;store.previous=checkpoint||{}
  if(checkpoint?.session?.saved===true)completed.add(key)
  apply(key,checkpoint?.blueBook)
  if(lesson===key&&items&&marks===regular&&!location.hash.includes('/')&&!i&&!decks[key].some(id=>touched.has(id))){
   const next=items.findIndex(id=>!regular[id])
   if(next>0)go(next)
  }
  if(decks[key].some(id=>regular[id]&&!checkpoint?.blueBook?.marks?.[id]))store.pending=true
  save(prefix+key,snapshot(key))
  store.loading=false
  if(store.pending)flush(key)
  repaint()
 }catch{
  stores.delete(key)
  if(!owner())return
  if(key===lesson)$('sync').textContent='Saved on this device. Reopen this lesson to retry sync.'
 }
}
async function flush(key){
 const store=stores.get(key)
 if(!store||!owner()||store.loading||store.writing||!store.pending)return
 clearTimeout(store.timer)
 store.pending=false;store.writing=true
 const checkpoint={...store.previous,blueBook:snapshot(key)}
 try{
  const result=await request(key,'save',{revision:store.revision,checkpoint})
  store.revision=result.revision
  if(owner()&&lesson===key)$('sync').textContent='Progress saved'
 }catch{
  stores.delete(key)
  if(owner()&&lesson===key)$('sync').textContent='Saved on this device. Reopen this lesson to retry sync.'
 }finally{
  store.writing=false
  if(owner()&&store.pending&&stores.has(key))flush(key)
 }
}
function record(key){
 if(decks[key].every(id=>marks[id]))completed.add(key)
 save(prefix+key,snapshot(key))
 if(!account)return
 if(!stores.has(key))restoreLesson(key)
 const store=stores.get(key)
 if(!store)return
 store.pending=true
 clearTimeout(store.timer)
 $('sync').textContent='Saving progress…'
 if(decks[key].every(id=>marks[id]))flush(key)
 else store.timer=setTimeout(()=>flush(key),900)
}
access.flushPending=()=>stores.forEach((_,k)=>flush(k))
function update(){
 const id=items[i],count=items.filter(q=>marks[q]).length
 for(const b of $('answers').children)b.setAttribute('aria-pressed',String(marks[id]===b.textContent))
 const label=!account?'Teacher preview':marks!==regular?'Review · Ungraded':identityLabel()+' · Ungraded'
 $('status').textContent=label+' · '+count+' of '+items.length+' marked'+(completed.has(lesson)||count===items.length?' · ✓ Completed':'')
 $('next').textContent=i+1<items.length?'Turn Page →':count<items.length?'First Unanswered →':'Lesson Index'
}
function show(){
 if(!owner())return
 const id=items[i],x=rows[id];at[lesson]=i
 $('sync').textContent=''
 $('pick').value=i
 $('source').textContent=(x.group?'Set question '+x.step+' of '+x.length+' · ':'')+'Select one answer'
 const scan=$('scan')
 $('paper').hidden=false;$('loadError').hidden=true
 scan.alt='Question '+(i+1)+' · '+x.focus
 function available(ok){
  $('zoom').disabled=!ok;$('paper').disabled=!ok
  for(const b of $('answers').children)b.disabled=!ok
 }
 $('answers').replaceChildren(...Array.from(x.options,a=>{
  const b=node('button',a)
  b.onclick=()=>{
   if(!owner()){refreshSession();return}
   marks[id]=a
   if(marks===regular){touched.add(id);record(lesson)}
   else if(account&&review.activity&&items.every(q=>marks[q]))firstFinish(account,review.activity,items.length,items.length)
   update()
  }
  return b
 }))
 available(false)
 scan.onload=()=>{if(owner()&&scan.dataset.id===id){$('scan-loading').hidden=true;$('paper').hidden=false;$('paper').style.setProperty('--width',Math.min(1050,scan.naturalWidth)+'px');available(true)}}
 scan.onerror=()=>{if(!owner())return;$('scan-loading').hidden=true;$('loadError').hidden=false;$('paper').hidden=true;available(false)}
 scan.dataset.id=id
 scan.removeAttribute('src')
 $('scan-loading').hidden=false
 $('paper').hidden=true
 access.scan(id,scan,()=>{if(owner()&&scan.dataset.id===id)scan.onerror()})
 $('prev').disabled=i===0
 update();scrollTo(0,0)
}
function go(j){
 i=j;show()
 if(owner()&&!matchMedia('(prefers-reduced-motion:reduce)').matches)$('paper').animate([{transform:'perspective(1200px) rotateY(45deg)',opacity:.45},{transform:'none',opacity:1}],{duration:340})
}
$('reload').onclick=show
$('pick').onchange=e=>go(Number(e.target.value))
$('next').onclick=()=>{
 if(i+1<items.length)return go(i+1)
 const missing=items.findIndex(id=>!marks[id])
 if(missing>=0)return go(missing)
 location.hash='unit'+unit
}
$('prev').onclick=()=>go(i-1)
$('zoom').onclick=$('paper').onclick=()=>{
 const img=dialog.querySelector('img');img.src=$('scan').src;img.alt=$('scan').alt
 img.style.minWidth=Math.max(1000,$('scan').naturalWidth)+'px'
 dialog.showModal();dialog.scrollTo(0,0)
}
$('close').onclick=()=>dialog.close()
const query=new URLSearchParams(location.search)
const practice=query.get('practice')
const target=links[practice]||query.get('lesson')||query.get('recall')||practice
if(!location.hash){
 const initial=practice==='unit1-concept-practice'?'1-pair':Object.hasOwn(bank.decks,target)?target:/^unit[12]-synthesis-concept-practice$/.test(practice)?practice[4]+'-mix':''
 if(initial)history.replaceState(null,'','#'+initial)
}
$('book-gate').hidden=true
window.addEventListener('hashchange',()=>{if(owner())route()});route()

}
