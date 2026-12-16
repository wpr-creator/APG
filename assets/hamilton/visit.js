import {getStudentSession,scoreEndpoint} from '../../student-check-in.js?v=activity'
import {celebrate} from './reveal.js'

let popup, version=0
async function visit(){
  const ticket=++version
  popup?.close()
  const token=getStudentSession()?.token
  if(!token||window!==top)return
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
  const offer=await send('hamilton-new')
  if(!current()||!offer?.key||!offer.editions?.length||document.hidden)return
  let done=false
  const seen=()=>{
    if(done||!current())return
    done=true
    send('hamilton-seen',offer.key).catch(()=>{done=false})
  }
  popup=celebrate(offer.editions,seen)
}
function start(){visit().catch(()=>{})}
window.addEventListener('apg-student-session',start)
window.addEventListener('storage',e=>{if(e.key===null||e.key==='apg-student-session-v1')start()})
window.addEventListener('pagehide',()=>{version++;popup?.close()})
window.addEventListener('pageshow',e=>{if(e.persisted)start()})
start()
