import {getStudentSession,scoreEndpoint} from '../../student-check-in.js?v=activity'
import {celebrate} from './reveal.js?v=two'

let cancelHoliday, popup, version=0
async function visit(){
  const ticket=++version
  cancelHoliday?.()
  popup?.close()
  const token=getStudentSession()?.token
  if(window!==top)return
  const current=()=>ticket===version && token===getStudentSession()?.token
  async function send(type,key){
    const response=await fetch(scoreEndpoint,{method:'POST',body:JSON.stringify({type,sessionToken:token,key}),
      cache:'no-store',keepalive:true,signal:AbortSignal.timeout(20000)})
    const data=await response.json()
    if(data.result==='success')return data
  }
  if(document.hidden){
    await new Promise(resolve=>document.addEventListener('visibilitychange',resolve,{once:true}))
  }
  if(!current()||document.hidden)return
  try {
    const {dispatch}=await import('../norad/dispatch.js')
    if(!current())return
    const holiday=dispatch(token,send,current,start)
    cancelHoliday=holiday.cancel
    await holiday.ready
  } catch {}
  if(!current()||!token)return
  for(const family of ['madison','hamilton']){
  if(!current()||document.hidden)return
  const offer=await send(family+'-new')
  if(!offer?.key)continue
  if(!current()||!offer?.key||!offer.editions?.length||document.hidden)return
  let done=false
  const seen=()=>{
    if(done||!current())return
    done=true
    send(family+'-seen',offer.key).catch(()=>{done=false})
  }
  popup=celebrate(offer.editions,seen,family==='madison')
  if(!popup)return
  await new Promise(resolve=>popup.addEventListener('close',resolve,{once:true}))
  }
}
function start(){visit().catch(()=>{})}
window.addEventListener('apg-student-session',start)
window.addEventListener('storage',e=>{if(e.key===null||e.key==='apg-student-session-v1')start()})
window.addEventListener('pagehide',()=>{version++;cancelHoliday?.();popup?.close()})
window.addEventListener('pageshow',e=>{if(e.persisted)start()})
start()
