import {getStudentSession} from './student-check-in.js?v=activity-rc2e312ced905';
// Public score service. Students choose a first-name display; no sign-in or surname is collected.
const base='https://apg-rotunda-scores.endearingbuffalo5.chatgpt.site';
let clientId;
try{clientId=localStorage.getItem('apg-rotunda-client');}catch{}
if(!/^[a-z0-9-]{30,50}$/i.test(clientId||'')){clientId=crypto.randomUUID();try{localStorage.setItem('apg-rotunda-client',clientId);}catch{}}
async function request(path,body){const response=await fetch(base+path,{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,clientId})}:{}),signal:AbortSignal.timeout(10000),cache:'no-store',credentials:'omit'});const data=await response.json();if(!response.ok)throw Error(data.error||'The score service is unavailable.');return data;}
export const online={client:()=>clientId,restoreClient:value=>{if(/^[a-z0-9-]{30,50}$/i.test(value||''))clientId=value;},curriculum:()=>request('/curriculum'),start:firstName=>request('/start',{firstName}),setName:(firstName,date)=>request('/name',{firstName,date}),submit:(state,answer)=>request('/answer',{sessionId:state.sessionId,index:state.index,answer}),next:state=>request('/next',{sessionId:state.sessionId,index:state.index}),board:(date,player='',period='daily')=>request('/leaderboard?'+new URLSearchParams({date,player,clientId,...(period==='alltime'?{period}: {})}))};

// The school collector verifies the finished session before lighting a desk.
export async function recordCompletion(sessionId, student) {
 const endpoint='https://script.google.com/macros/s/AKfycbyPbD_iSjdjtKO48jc2QDsMysiGl4j_K0ZzKlJeWlRVGgZJ8LSINO6iFWwPjd6a9gfe6w/exec';
 const identity=student.account ? getStudentSession() : null;
 if(student.account && identity?.token.split('.')[0]!==student.account)throw Error('Sign in again to record the climb.');
 const response=await fetch(endpoint,{
  method:'POST',body:JSON.stringify({type:'rotunda-completion',sessionId,clientId,...(identity?{sessionToken:identity.token}:{period:student.period,name:student.name})}),
  credentials:'omit',keepalive:true,signal:AbortSignal.timeout(12000)
 });
 const result=await response.json();
 if(!response.ok||result.result!=='success')throw Error('The classroom board could not confirm this climb.');
}
