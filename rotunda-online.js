// Public score service. Students choose a first-name display; no sign-in or surname is collected.
const base='https://apg-rotunda-scores.endearingbuffalo5.chatgpt.site';
let clientId;
try{clientId=localStorage.getItem('apg-rotunda-client');}catch{}
if(!/^[a-z0-9-]{30,50}$/i.test(clientId||'')){clientId=crypto.randomUUID();try{localStorage.setItem('apg-rotunda-client',clientId);}catch{}}
async function request(path,body){const response=await fetch(base+path,{...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...body,clientId})}:{}),signal:AbortSignal.timeout(10000),cache:'no-store',credentials:'omit'});const data=await response.json();if(!response.ok)throw Error(data.error||'The score service is unavailable.');return data;}
export const online={curriculum:()=>request('/curriculum'),start:firstName=>request('/start',{firstName}),setName:(firstName,date)=>request('/name',{firstName,date}),submit:(state,answer)=>request('/answer',{sessionId:state.sessionId,index:state.index,answer}),next:state=>request('/next',{sessionId:state.sessionId,index:state.index}),board:(date,player='',period='daily')=>request('/leaderboard?'+new URLSearchParams({date,player,clientId,...(period==='alltime'?{period}: {})}))};

export function completionLink(destination, sessionId, student) {
  const url = new URL(destination);
  const params = {session:sessionId, device:clientId};
  if (student) Object.assign(params, {period:student.period, name:student.name});
  url.hash = new URLSearchParams(params).toString();
  return url.href;
}
