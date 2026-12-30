import {getStudentSession,scoreEndpoint} from '../../student-check-in.js?v=activity-rc5bd3b7dec85'

let cancelHoliday, popup, expiry, version=0
function stop(){
  version++
  clearTimeout(expiry)
  cancelHoliday?.()
  popup?.close()
}
async function visit(){
  stop()
  const ticket=version
  if(window!==top)return
  const session=getStudentSession()
  const token=session?.token
  const current=()=>ticket===version && token===getStudentSession()?.token
  if(token)expiry=setTimeout(start,Math.min(2147483647,session.expires-Date.now()+50))

  async function send(type,key){
    if(!current())return
    const response=await fetch(scoreEndpoint,{method:'POST',body:JSON.stringify({type,sessionToken:token,key}),
      cache:'no-store',keepalive:true,signal:AbortSignal.timeout(20000)})
    const data=await response.json()
    if(!current())return
    if(response.ok&&data.result==='success')return data
    // A second device can supersede a still-unexpired local check-in.
    if(data.result==='error' && /sign in again/i.test(data.message||'')){
      localStorage.removeItem('apg-student-session-v1')
      window.dispatchEvent(new Event('apg-student-session'))
    }
  }
  if(document.hidden){
    await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
  }
  if(!current()||document.hidden)return
  const home = Boolean(document.querySelector('.home-opening'))
  const seasonal = Date.now() >= Date.parse('2026-12-24T00:00:00-08:00') && Date.now() < Date.parse('2026-12-26T00:00:00-08:00')
  if(!token && !(home && seasonal))return
  // Returning owners can still open Santa at home all year.
  if(home || seasonal) try {
    const {dispatch}=await import('../norad/dispatch.js?v=receipts-r50a961d12e65')
    if(!current())return
    const holiday=dispatch(token,send,current,start)
    cancelHoliday=holiday.cancel
    await holiday.ready
  } catch {}
  if(!current()||!token)return
  // Don't request a short-lived offer while another dialog owns focus.
  const available=()=>current()&&!document.hidden&&!document.querySelector('dialog[open]')
  for(const family of ['madison','hamilton']){
    if(!available())return
    try{
      // Only cache a confirmed empty response, per account and tab. Home always refreshes.
      const cooldown='apg-empty:'+family+':'+token.split('.')[0]
      if(!home)try{if(Date.now()-Number(sessionStorage.getItem(cooldown))<60000)continue}catch{}
      const offer=await send(family+'-new')
      if(!offer?.key||!offer.editions?.length){
        if(offer && !offer.key)try{sessionStorage.setItem(cooldown,String(Date.now()))}catch{}
        continue
      }
      if(!available())return
      const {celebrate}=await import('./reveal.js?v=receipts-rec965245d70a')
      if(!available())return
      let done=false
      const seen=()=>{
        if(done||!current()||document.hidden)return
        done=true
        send(family+'-seen',offer.key).catch(()=>{done=false})
      }
      popup=celebrate(offer.editions,seen,family==='madison')
      if(popup)await new Promise(resolve=>popup.addEventListener('close',resolve,{once:true}))
    }catch{ /* Leave this offer unacknowledged. The other family can still load. */ }
  }
}
function start(){visit().catch(()=>{})}
window.addEventListener('apg-student-session',start)
window.addEventListener('storage',e=>{if(e.key===null||e.key==='apg-student-session-v1')start()})
window.addEventListener('pagehide',stop)
window.addEventListener('pageshow',e=>{if(e.persisted)start()})
start()
