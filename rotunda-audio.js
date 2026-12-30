// Original arcade cues plus a short public-domain raptor cry; see assets/rotunda/audio-credit.json.
export function createRotundaAudio(){
 let ctx=null,enabled=false,gain=null,screech=null,screechLoading=null,screechSource=null,playToken=0,disposed=false;
 const screechURL=new URL('./assets/rotunda/eagle-screech.wav',import.meta.url);
 function loadScreech(){if(screech)return Promise.resolve(screech);if(!screechLoading)screechLoading=fetch(screechURL,{signal:AbortSignal.timeout(6000)}).then(r=>{if(!r.ok)throw Error('Audio unavailable');return r.arrayBuffer();}).then(data=>ctx.decodeAudioData(data)).then(buffer=>(screech=buffer)).catch(()=>{screechLoading=null;return null;});return screechLoading;}
 function cry(at,token){const play=buffer=>{if(!buffer||ctx.currentTime>at+0.48||!enabled||disposed||token!==playToken||document.hidden||ctx.state!=='running')return;try{screechSource?.stop();}catch{}const source=ctx.createBufferSource();source.buffer=buffer;source.connect(gain);screechSource=source;source.onended=()=>{if(screechSource===source)screechSource=null;source.disconnect();};source.start(Math.max(at,ctx.currentTime));};if(screech)play(screech);else loadScreech().then(play);}
 function unlock(){try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return false;if(!ctx){ctx=new Audio();gain=ctx.createGain();gain.gain.value=.11;gain.connect(ctx.destination);}if(ctx.state==='suspended')ctx.resume().catch(()=>{});return true;}catch{return false;}}
 const voices=new Set();
 function silence(){
  playToken++;
  try{screechSource?.stop();}catch{}
  screechSource=null;
  for(const voice of voices){try{voice.stop();}catch{}}
  voices.clear();
 }
 function tone(hz,at,length,type,volume,end=hz){
  if(!enabled||ctx.state!=='running')return;
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=type;osc.frequency.value=hz;
  if(end!==hz){
   osc.frequency.setValueAtTime?.(hz,at);
   osc.frequency.exponentialRampToValueAtTime?.(end,at+length);
  }
  env.gain.setValueAtTime(0,at);
  env.gain.linearRampToValueAtTime(volume,at+Math.min(.012,length/5));
  env.gain.exponentialRampToValueAtTime(.001,at+length);
  osc.connect(env);env.connect(gain);
  voices.add(osc);
  osc.onended=()=>{voices.delete(osc);osc.disconnect();env.disconnect();};
  osc.start(at);osc.stop(at+length+.005);
 }
 function play(kind,points=20,rounds=[]){
  if(!enabled||disposed||!unlock()||document.hidden)return;
  const now=ctx.currentTime+.018;
  switch(kind){
   case 'click': tone(680,now,.055,'square',.18,370);break;
   case 'tick': tone(880,now,.083,'sine',.32,650);break;
   case 'rise':
    tone(280,now,.34,'triangle',.6,650+points*8);
    tone(430,now+.08,.36,'sine',.38,990+points*7);
    cry(now+.12,++playToken);break;
   case 'miss': tone(260,now,.27,'triangle',.55,104);break;
   case 'rank':
    tone(910,now,.18,'triangle',.4,1360);
    tone(1710,now+.075,.23,'sine',.38);break;
   case 'finish':
    silence();
    tone(190,now,.32,'triangle',.48,80);
    // One short blip for each marker as it lifts off the baseline.
    rounds.forEach((score,i)=>{
     const at=now+i*.105,frequency=350+score*6;
     if(score)tone(frequency,at,.115,'square',.15,frequency*1.29);
     else tone(230,at,.105,'triangle',.46,110);
    });
    if(points>0){
     const at=now+rounds.length*.105;
     for(const hz of [925,1854,2786])tone(hz,at,.65,'sine',hz===925?.53:.15);
     if(points===700)tone(1386,at+.15,.77,'triangle',.41,1810);
    }
    break;
  }
 }
 return{
  setEnabled(value){
   enabled=!!value&&!disposed;
   if(enabled&&!unlock())enabled=false;
   if(enabled)loadScreech();else silence();
   if(gain)gain.gain.value=enabled?.11:0;
   return enabled;
  },
  play,silence,
  dispose(){disposed=true;enabled=false;silence();ctx?.close().catch(()=>{});}
 };
}
