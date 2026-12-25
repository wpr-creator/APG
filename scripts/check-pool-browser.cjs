const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright')
const assert=require('node:assert/strict'),fs=require('node:fs')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.BROWSER_EXECUTABLE||undefined})
try {
const path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),live=process.argv[2]==='live',base=live?'https://wpr-creator.github.io/APG/':'https://blue.test/APG/'
const data=JSON.parse(fs.readFileSync(root+'/blue-book-data.js','utf8').slice(15).trim().slice(0,-1))
const errors=[],posts=[],seen=[]
const ctx=await b.newContext({viewport:{width:1280,height:860},reducedMotion:'reduce'})
await ctx.route('**/*',async r=>{
 const req=r.request(),url=req.url()
 if(url.startsWith(base)){
  const file=path.join(root,new URL(url).pathname.slice(5))
  if(url.includes('assets/blue-book/'))seen.push(url)
  if(live&&req.method()==='GET')return r.continue()
  if(file.startsWith(root+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file})
  return r.abort()
 }
 if(req.method()==='POST'){
  const x=req.postDataJSON();posts.push(x)
  return r.fulfill({json:{result:'success',revision:'1',checkpoint:{session:{saved:true,position:20},attemptKey:'old'}}})
 }
 return r.fulfill({json:{studentCheckIn:true}})
})
const p=await ctx.newPage()
p.on('pageerror',e=>{errors.push(e.message);console.log('error',e.message)})
p.setDefaultTimeout(6500)
const click=s=>p.click(s),photo=name=>process.env.APG_CAPTURE_DIR&&p.screenshot({path:path.join(process.env.APG_CAPTURE_DIR,name+'.png'),fullPage:true})
const guest=async()=>{await p.getByText('Continue as guest',{exact:true}).click()}
const scan=async id=>{await p.waitForSelector('#scan[data-id="'+id+'"]');await p.evaluate(()=>document.querySelector('#scan').decode())}
await p.goto(base+'reflecting-pool.html?practice=unit1-founding-promise-concept-practice')
await guest();await scan(data.decks['1.1'][0]);await photo('guest')
await click('#answers button:nth-child(2)');await click('#next');await scan(data.decks['1.1'][1]);await click('#prev')
assert.equal(await p.textContent('#answers button[aria-pressed=true]'),'B')
await click('#zoom');await p.waitForSelector('#enlarged[open]');await p.keyboard.press('Escape')
await click('#return');await p.waitForSelector('#lessons a');await photo('index')
await click('#home a[href="#catalog"]');await p.waitForSelector('.match')
let ids=[]
do{
 ids.push(...await p.locator('.match small:first-child').allTextContents())
 if(await p.isDisabled('#later'))break
 await click('#later')
}while(ids.length<500)
assert.deepEqual(ids,Object.values(data.decks).flat())
await p.fill('#search','U1-MCQ08');await p.locator('.match').first().click()
await scan('U1-MCQ08');await click('#next');await scan('U1-MCQ09')
for(const width of [390,320,768,1440]){
 await p.setViewportSize({width,height:810})
 if(width===390)await photo('mobile')
 const sw=await p.evaluate(()=>document.documentElement.scrollWidth)
 console.log('layout',width,sw);assert(sw<=width)
}
assert.equal(posts.length,0)
console.log('guest checked',ids.length,'index entries',seen.length,'image requests')
for(let u=1;u<=5;u++){
 await p.evaluate(u=>{location.hash=u+'-mix'},u)
 await p.waitForFunction(u=>document.querySelector('#title').textContent.startsWith('Unit '+u+' · Mixed'),u)
 assert.equal(await p.locator('#pick option').count(),20)
}
await p.goto(base+'unit1-concept-practice.html')
await guest();await p.waitForSelector('#reader:not([hidden])')
assert.equal(await p.locator('#pick option').count(),26)
if(!live){
 for(const [key,deck] of Object.entries(data.decks)){
  await p.evaluate(key=>{location.hash=key},key+'/'+deck[0])
  await scan(deck[0])
  assert.equal(await p.locator('#pick option').count(),deck.length)
 }
 await p.setViewportSize({width:1280,height:860})
 await p.evaluate(()=>localStorage.setItem('apg-student-session-v1',JSON.stringify({token:'fictional.fake',display:'Example',period:'1A',expires:Date.now()+300000})))
 await p.goto(base+'reflecting-pool.html?practice=unit1-founding-promise-concept-practice')
 await scan(data.decks['1.1'][0]);await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('Completed'))
 assert.equal(await p.locator('#answers [aria-pressed=true]').count(),0)
 for(let j=0;j<data.decks['1.1'].length;j++){
  if(j)await click('#next')
  await click('#answers button:first-child')
 }
 await p.waitForFunction(()=>document.querySelector('#sync').textContent==='Progress saved')
 const end=posts.at(-1)
 assert.equal(end.checkpoint.attemptKey,'old');assert.equal(end.checkpoint.session.saved,true)
 assert.equal(end.checkpoint.blueBook.completed,true)
 assert.equal(Object.keys(end.checkpoint.blueBook.marks).length,7)
 console.log(posts.map(x=>x.type));assert(!posts.some(x=>x.type==='pool-score'||x.type==='activity-finish'))
 console.log('27 lessons, signed checkpoint and isolation OK')
}
assert.deepEqual(errors,[])
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
