// Offline browser exercise. No external calls, real student identities, private manifest or scans.
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const base='https://blue.test/APG/',root=path.resolve(__dirname,'..')
const bank={titles:{},links:{'unit1-founding-promise-concept-practice':'1.1'},decks:{},rows:{}}
for(let u=1;u<=5;u++){
 for(let l=1;l<=(u===3?7:5);l++){
  const lesson=u+'.'+l,list=bank.decks[lesson]=[]
  bank.titles[lesson]='Practice '+lesson
  for(let j=1;j<=(lesson==='1.2'?19:7);j++){
   const id='demo-'+u+'-'+l+'-'+j
   list.push(id)
   bank.rows[id]={id,lesson,step:1,length:1,group:'',topic:lesson,focus:'Example '+id,options:'ABCD'}
  }
 }
}
const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='
;(async()=>{
 const b=await chromium.launch(process.env.BROWSER_EXECUTABLE?{executablePath:process.env.BROWSER_EXECUTABLE}:{channel:process.env.CHROME_CHANNEL||undefined})
 try{
  const c=await b.newContext({serviceWorkers:'block',reducedMotion:'reduce'})
  const calls=[],errors=[]
  await c.route('**/*',async r=>{
    const req=r.request(),url=req.url()
    if(url.startsWith(base)){
     const file=path.resolve(root,new URL(url).pathname.slice(5))
     assert(!url.includes('blue-book-data')&&!url.includes('assets/blue-book'))
     if(file.startsWith(root+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile())return r.fulfill({path:file})
     return r.abort()
    }
    if(req.method()!=='POST')return r.fulfill({json:{studentCheckIn:true}})
    const body=req.postDataJSON()
    calls.push(body)
    if(body.sessionToken!=='fixture.fake')return r.fulfill({json:{result:'denied'}})
    if(body.type==='book-read')return r.fulfill({json:{result:'success',role:'student',expires:Date.now()+120000,...(body.part==='index'?{bank}:{png})}})
    return r.fulfill({json:{result:'success',revision:'1',checkpoint:{session:{saved:true},attemptKey:'old'}}})
  })
  const p=await c.newPage()
  p.setDefaultTimeout(6000);p.on('pageerror',e=>errors.push(e.message))
  const scan=async id=>p.waitForFunction(id=>document.querySelector('#scan')?.dataset.id===id&&document.querySelector('#scan').naturalWidth>0&&!document.querySelector('#paper').disabled,id)
  await p.goto(base+'reflecting-pool.html#catalog');await p.waitForSelector('#pool-sign-in')
  assert.equal(await p.locator('#scan,#catalog,#home').count(),0);assert.equal(calls.length,0)
  await p.click('#pool-sign-in');await p.keyboard.press('Escape')
  assert(!await p.getByText('Continue as guest').count())
  await p.evaluate(()=>localStorage.setItem('apg-student-session-v1',JSON.stringify({token:'fixture.fake',display:'Example',period:'Example',expires:Date.now()+120000})))
  await p.goto(base+'unit1-concept-practice.html');await scan(bank.decks['1.1'][0])
  assert.equal(await p.locator('#pick option').count(),26)
  await p.click('#zoom');await p.keyboard.press('Escape')
  await p.click('#reader a[href="#catalog"]')
  await p.waitForSelector('.match')
  let ids=[]
  do{
    ids.push(...await p.locator('.match small:first-child').allTextContents())
    if(await p.isDisabled('#later'))break
    await p.click('#later')
  }while(ids.length<500)
  assert.deepEqual(ids,Object.keys(bank.rows))
  await p.fill('#search','demo-1-1-1');await p.locator('.match').first().click();await scan(bank.decks['1.1'][0])
  for(const w of [320,390,768,1440]){
    await p.setViewportSize({width:w,height:820})
    assert(await p.evaluate(()=>document.documentElement.scrollWidth)<=w)
  }
  for(let u=1;u<=5;u++){
    await p.evaluate(u=>{location.hash=u+'-mix'},u)
    await p.waitForFunction(n=>document.querySelector('#title').textContent.startsWith('Unit '+n+' · Mixed'),u)
    assert.equal(await p.locator('#pick option').count(),20)
  }
  for(const [key,deck] of Object.entries(bank.decks)){
    await p.evaluate(x=>{location.hash=x},key);await scan(deck[0])
    assert.equal(await p.locator('#pick option').count(),deck.length)
  }
  await p.goto(base+'reflecting-pool.html?practice=unit1-founding-promise-concept-practice')
  await scan(bank.decks['1.1'][0])
  for(const [i,id] of bank.decks['1.1'].entries()){
    if(i)await p.click('#next')
    await scan(id);await p.click('#answers button:first-child')
  }
  await p.waitForFunction(()=>document.querySelector('#sync').textContent==='Progress saved')
  const last=calls.filter(x=>x.action==='save').at(-1).checkpoint
  assert(last.blueBook.completed&&last.session.saved&&last.attemptKey==='old')
  assert.equal(Object.keys(last.blueBook.marks).length,7)
  for(const key of ['3.1','3.6','3.7','4.5','5.5']){
    const start=calls.length
    await p.goto(base+'reflecting-pool.html?lesson='+key)
    await scan(bank.decks[key][0])
    await p.click('#answers button:first-child')
    await p.waitForFunction(()=>document.querySelector('#sync').textContent==='Progress saved')
    const actions=calls.slice(start).filter(x=>x.game==='pool-'+key)
    assert(actions.some(x=>x.action==='read'))
    assert(actions.some(x=>x.action==='save'&&x.checkpoint.blueBook.marks[bank.decks[key][0]]))
  }
  assert(!calls.some(x=>x.type==='pool-score'||x.type==='activity-finish'))
  assert.deepEqual(errors,[])
  console.log('Protected entry, 27 sample lessons, 5 mixes, search, zoom, completed checkpoint and score isolation passed.')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
