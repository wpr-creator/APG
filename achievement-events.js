// Private ungraded milestones. No raw answers, search terms, names or page-view logs.
import {getStudentSession,scoreEndpoint} from './student-check-in.js?v=activity-rc2e312ced905';
const active = () => getStudentSession()?.token.split('.')[0];
const prefix = 'apg-milestones:';
const queued = new Map(), seen = new Set();
let timer, busy = false, retries = 0;
function key(account,event) {return prefix + account + ':' + event;}
function schedule(delay = 2500) {
  if (!timer) timer = setTimeout(flush, delay);
}
export function milestone(account,event) {
  if (!account || account !== active() || !event) return;
  const k=key(account,event);
  if (seen.has(k)) return;
  try {
    if (localStorage.getItem(k)==='done') return;
    localStorage.setItem(k,'pending');
  } catch {}
  queued.set(k,event);
  schedule();
}
export function bindMilestone() {
  const account=active();
  return event=>milestone(account,event);
}
async function flush() {
  clearTimeout(timer); timer=undefined;
  const account=active(), sessionToken=getStudentSession()?.token;
  if (!account || busy || sessionToken?.split('.')[0]!==account) return;
  const batch=[...queued].filter(([k])=>k.startsWith(prefix+account+':')).slice(0,40);
  if (!batch.length) return;
  busy=true;
  let saved=false;
  try {
    const r=await fetch(scoreEndpoint,{method:'POST',keepalive:true,signal:AbortSignal.timeout(20000),
      body:JSON.stringify({type:'milestones',sessionToken,events:batch.map(([,event])=>event)})});
    if (!r.ok) return;
    const data=await r.json();
    if (data.result!=='success'||!Array.isArray(data.accepted)) return;
    for(const [k,event] of batch) {
      queued.delete(k);
      if (data.accepted.includes(event)) {
        seen.add(k);
        try {localStorage.setItem(k,'done');} catch {}
      } else {try {localStorage.removeItem(k);} catch {}}
    }
    saved=true;
  } catch { /* Retry on reconnect, a new event, or the next signed-in visit. */ }
  finally {
    busy=false;
    const next=active();
    if(saved || next!==account) retries=0;
    if(next && [...queued.keys()].some(k=>k.startsWith(prefix+next+':'))) {
      if(saved || next!==account) schedule();
      else if(retries<3) schedule(5000 * 2**retries++);
    }
  }
}
function recover() {
  retries=0;
  const account=active();
  if (!account) return;
  const start=prefix+account+':';
  try {
    for(const k of Object.keys(localStorage)) if(k.startsWith(start)&&localStorage.getItem(k)==='pending') queued.set(k,k.slice(start.length));
  } catch {}
  if(queued.size) schedule();
}
window.addEventListener('online',recover);
window.addEventListener('storage',e=>{if(!e.key||e.key==='apg-student-session-v1') recover();});
window.addEventListener('apg-student-session',recover);
window.addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>{if(document.hidden) void flush();else recover();});
recover();

// The daily board changes until midnight Pacific. Retry on later signed-in visits.
const climbPrefix='apg-unsettled:';
export function verifiedClimb(account,date,clientId) {
  if(!account || active()!==account) return;
  try {localStorage.setItem(climbPrefix+account+':'+date,clientId);} catch {}
}
async function settle() {
  const account=active(), start=climbPrefix+account+':';
  if(!account)return;
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Los_Angeles'}).format(new Date());
  try{
    const keys=Object.keys(localStorage).filter(k=>k.startsWith(start)&&k.slice(start.length)<today).sort().reverse();
    for(const k of keys.slice(0,4)){
      const sessionToken=getStudentSession()?.token;
      if(sessionToken?.split('.')[0]!==account)return;
      const response=await fetch(scoreEndpoint,{method:'POST',signal:AbortSignal.timeout(15000),body:JSON.stringify({
        type:'settle-climb', sessionToken, date:k.slice(start.length),clientId:localStorage.getItem(k)
      })});
      if(response.ok && (await response.json()).settled) localStorage.removeItem(k);
    }
  }catch{}
}
window.addEventListener('online',settle);
window.addEventListener('apg-student-session',settle);
void settle();
