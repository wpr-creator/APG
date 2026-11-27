const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const base=process.env.APG_BASE_URL||'http://127.0.0.1:8765/';
const curriculum=require('../rotunda-curriculum.json');
(async()=>{const browser=await chromium.launch({headless:true,executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'});try{
 for(const viewport of [{width:1440,height:1000},{width:1024,height:768},{width:768,height:1024},{width:390,height:844}]){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await context.route('https://apg-rotunda-scores.endearingbuffalo5.chatgpt.site/**',route=>{const url=new URL(route.request().url()),all=url.searchParams.get('period')==='alltime';const data=url.pathname==='/curriculum'?{...curriculum,schedule:{open:true,today:'2026-11-27',activeDate:'2026-11-27'}}:{period:all?'alltime':'daily',date:'2026-11-27',players:4,climbs:12,rows:Array.from({length:4},(_,i)=>({rank:i+1,nickname:'Player'+i,score:(all?560:240)-i*20,climbs:3})),own:null};return route.fulfill({contentType:'application/json',body:JSON.stringify(data)});});
  await page.goto(new URL('index.html',base).href);await page.locator('#home-board-list li').first().waitFor();assert.equal(await page.locator('#home-board-list li').count(),3);
  await page.locator('[data-home-board-period="alltime"]').click();await page.waitForFunction(()=>document.querySelector('.home-board-points').textContent==='560 pts');assert.match(await page.locator('#home-board-label').innerText(),/ALL-TIME/);assert(await page.locator('#home-board-date').isHidden());
  await page.locator('[data-home-board-period="daily"]').click();await page.waitForFunction(()=>document.querySelector('.home-board-points').textContent==='240 pts');assert(await page.locator('#home-board-date').isVisible());
  await page.goto(new URL('rotunda.html',base).href);await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.locator('#board-toggle').click();await page.locator('#board-table').waitFor({state:'visible'});await page.locator('[data-board-period="alltime"]').click();await page.waitForFunction(()=>document.querySelector('#board-rows tr td:last-child').textContent==='560');assert.equal(await page.locator('#board-rows tr').count(),3);assert.equal(await page.locator('#board-scope').innerText(),'BEST SINGLE CLIMB');await page.locator('[data-board-period="daily"]').click();await page.waitForFunction(()=>document.querySelector('#board-rows tr td:last-child').textContent==='240');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);assert.deepEqual(errors,[]);await context.close();console.log(viewport.width+'px: homepage and game daily/all-time switches, top three, and layout passed.');
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
