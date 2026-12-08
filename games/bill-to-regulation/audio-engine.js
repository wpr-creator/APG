(()=>{'use strict';let ctx,output,bus,bed,accent,roomNode,roomGain,currentRoom='office',quieter=false;const buffers=new Map(),pending=new Map();const names=['room-office','room-weather','room-water','room-passport','key','stamp','paper','printer','ring','scanner','latch','disk','radio','receipt','mail-ding','pipe-fall','crt-glitch','fax-busy','clock-in-score','hall-score','clock-out-score','click','office-error','office-tick','office-tock','case-closed','note-lift','note-file','servo','ghost-wing','door','workday-eagle-call','workday-glass','workday-steps','workday-power','workday-switch-ring','workday-switch-clack','workday-printer-jam','workday-paper-rip','workday-fluorescent','workday-paper-tray'];
function load(name){if(buffers.has(name))return Promise.resolve(buffers.get(name));if(pending.has(name))return pending.get(name);const p=fetch('assets/audio/'+name+'.wav').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer();}).then(x=>ctx.decodeAudioData(x)).then(b=>{buffers.set(name,b);return b;}).catch(()=>null);pending.set(name,p);return p;}
function start(){if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();output=ctx.createGain();output.connect(ctx.destination);bus=ctx.createGain();bus.gain.value=.22;bus.connect(output);
accent=ctx.createGain();accent.gain.value=.62;
const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-11;limiter.ratio.value=12;limiter.attack.value=.003;limiter.release.value=.13;
accent.connect(limiter).connect(output);bed=ctx.createGain();bed.gain.value=.20;bed.connect(output);names.forEach(load);setRoom(currentRoom,quieter);}ctx.resume().catch(()=>{});return{context:ctx,bus};}
async function setRoom(id,quiet=false){quieter=quiet;const name=id==='safety'?'office':id;currentRoom=name;if(!ctx)return;const buffer=await load('room-'+name);if(!buffer||currentRoom!==name)return;if(roomNode?.__name===name){roomGain.gain.setTargetAtTime(quiet?.18:.34,ctx.currentTime,.5);return;}const old=roomNode,oldGain=roomGain;roomNode=ctx.createBufferSource();roomNode.buffer=buffer;roomNode.loop=true;roomNode.__name=name;roomGain=ctx.createGain();roomGain.gain.value=0;roomNode.connect(roomGain);roomGain.connect(bed);roomNode.start();roomGain.gain.linearRampToValueAtTime(quiet?.18:.34,ctx.currentTime+1);if(old){oldGain.gain.setTargetAtTime(0,ctx.currentTime,.25);setTimeout(()=>{try{old.stop();old.disconnect();oldGain.disconnect();}catch{}},1200);}}
function play(name,level=1,destination=bus,pan=0){if(!ctx||ctx.state==='suspended'||!buffers.has(name))return false;const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buffers.get(name);g.gain.value=level;s.connect(g);if(pan&&ctx.createStereoPanner){const stereo=ctx.createStereoPanner();stereo.pan.value=pan;g.connect(stereo).connect(destination);s.onended=()=>stereo.disconnect();}else g.connect(destination);s.start();const cleanup=s.onended;s.onended=()=>{cleanup?.();s.disconnect();g.disconnect();};return true;}
function playWhenReady(name,level=1){if(!ctx)return Promise.resolve(false);return load(name).then(()=>play(name,level));}
function playAccent(name,level=1,pan=0){return play(name,level,accent,pan);}
function setAmbience(level){if(bed&&ctx)bed.gain.setTargetAtTime(Math.max(0,Math.min(1,level)),ctx.currentTime,.5);}
// Nasal, muffled office small talk; captions carry the actual words.
function mumble(text){
  if(!ctx||ctx.state==='suspended')return ()=>{};
  const voice=ctx.createOscillator(),envelope=ctx.createGain(),low=ctx.createBiquadFilter();
  voice.type='sawtooth';voice.frequency.value=103;
  low.type='lowpass';low.frequency.value=1450;
  envelope.gain.value=0;voice.connect(low).connect(envelope).connect(bus);
  const start=ctx.currentTime,duration=Math.min(8,Math.max(4,text.length*.065));
  let t=0,index=0;
  while(t<duration){
    const code=text.charCodeAt(index++%text.length),beat=.13+(code%7)*.025;
    voice.frequency.setValueAtTime(94+code%43,start+t);
    low.frequency.setValueAtTime(450+(code%11)*95,start+t);
    envelope.gain.setValueAtTime(.001,start+t);
    envelope.gain.linearRampToValueAtTime(.12,start+t+.035);
    envelope.gain.exponentialRampToValueAtTime(.001,start+t+beat);
    t+=beat+.045+(index%7===0?.23:0);
  }
  voice.start();voice.stop(start+duration+.5);
  const cleanup=()=>{voice.disconnect();low.disconnect();envelope.disconnect();};voice.onended=cleanup;
  return ()=>{try{voice.stop();}catch{}cleanup();};
}
function setMuted(muted){if(output&&ctx)output.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.025);}
window.OfficeAudio={start,setRoom,play,playAccent,playWhenReady,setAmbience,setMuted,mumble};})();
