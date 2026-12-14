// Short synthesized Foley and wordless speech. Created only after a play gesture.
window.createOfficeSound=function(ctx){
 'use strict';
 const master=ctx.createGain(),buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
 master.gain.value=.19;
 master.connect(ctx.destination);
 const samples=buf.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=(Math.random()*2-1)*.13;
 function filter(type,hz,q){
  const f=ctx.createBiquadFilter();
  f.type=type;f.frequency.value=hz;f.Q.value=q;
  return f;
 }
 function bus(){
  const gain=ctx.createGain();
  gain.connect(master);
  return gain;
 }
 function fade(out){
  if(!out)return;
  out.gain.setTargetAtTime(0,ctx.currentTime,.016);
  setTimeout(()=>out.disconnect(),130);
 }
 function envelope(out,t,duration,peak,attack=.009){
  const g=ctx.createGain();
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(peak,t+attack);
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  g.connect(out);
  return g;
 }
 let voice,room,art,timer,air;
 function talk(person,line,reply=false){
  fade(voice);
  voice=bus();
  let seed=0;
  for(const c of person)seed=(seed*31+c.charCodeAt(0))>>>0;
  const pitch=103+seed%81;
  const count=Math.min(reply?4:7,Math.max(2,Math.ceil(line.length/15)));
  let t=ctx.currentTime+(reply ? .095 : .02);
  for(let i=0;i<count;i++){
   const last=i===count-1;
   const length=.095+Math.random()*.061+(last ? .053 : 0);
   const f0=pitch*(.94+Math.random()*.19);
   const source=ctx.createOscillator();
   source.type='sawtooth';
   source.frequency.setValueAtTime(f0,t);
   source.frequency.exponentialRampToValueAtTime(f0*(last&&line.endsWith('?')?1.28:.85+Math.random()*.17),t+length);
   const g=ctx.createGain();
   g.gain.setValueAtTime(0,t);
   g.gain.linearRampToValueAtTime(.42,t+.026);
   g.gain.linearRampToValueAtTime(.29,t+length*.64);
   g.gain.linearRampToValueAtTime(0,t+length);
   g.connect(voice);
   // Nasal resonance and changing vowel formants share one pitch contour.
   const [a,b]=[[340,890],[480,1220],[410,1740],[610,1130]][Math.floor(Math.random()*4)];
   for(const hz of [240,a,b]){
    const resonance=filter('bandpass',hz,4);
    resonance.frequency.linearRampToValueAtTime(hz*.86,t+length);
    source.connect(resonance).connect(g);
   }
   source.start(t);source.stop(t+length);
   t+=length+.008+(i===2 ? .08 : 0);
  }
 }
 const profiles={
  training:'chairs',deadline:'paper',research:'scan',factory:'packing',
  directory:'keys',personnel:'keys',legal:'paper',budget:'adding',president:'paper',
  lab:'scan',retest:'scan',inspection:'scan',correction:'scan',
  press:'press',publication:'press',company:'packing',mailroom:'packing',
  court:'court',hall:'steps',hearing:'chairs',water:'chairs',meeting:'chairs',
  triangle:'chairs',public:'paper'
 };
 function scene(next){
  if(next===art)return;
  art=next;
  clearTimeout(timer);
  fade(voice);air?.stop(ctx.currentTime+.11);air=null;fade(room);
  voice=room=null;
  if(!art)return;
  const mode=profiles[art]||'paper';
  room=bus();
  air=ctx.createBufferSource();
  air.buffer=buf;air.loop=true;
  const fan=filter('lowpass',mode==='press'?930:440,.45);
  const bed=ctx.createGain();
  bed.gain.value=.34;
  air.connect(fan).connect(bed).connect(room);
  air.start();
  const old=room;
  function activity(){
   if(room!==old)return;
   if(!document.hidden){
    const now=ctx.currentTime+.04;
    function tap(delay,hz,level=.1,duration=.09,end=hz*.55){
     const o=ctx.createOscillator(),t=now+delay;
     o.type='triangle';
     o.frequency.setValueAtTime(hz,t);
     o.frequency.exponentialRampToValueAtTime(end,t+duration);
     o.connect(envelope(old,t,duration,level,.004));
     o.start(t);o.stop(t+duration);
    }
    function rustle(delay,hz,duration,level=.8){
     const n=ctx.createBufferSource(),t=now+delay;
     n.buffer=buf;
     n.connect(filter('bandpass',hz,1)).connect(envelope(old,t,duration,level,duration*.21));
     n.start(t,Math.random());n.stop(t+duration);
    }
    switch(mode){
     case 'press':
      for(const d of [0,.52]){tap(d,116,.18,.48,82);rustle(d+.1,940,.39);tap(d+.34,340,.1);}
      break;
     case 'packing':rustle(0,1440,.48);tap(.32,137,.16,.26);rustle(.43,490,.35);break;
     case 'scan':tap(0,175,.07,.52,300);rustle(.02,730,.39);tap(.41,1140,.032,.15,1140);break;
     case 'court':tap(0,290,.18,.21);tap(.15,255,.14,.22);rustle(.6,1700,.4);break;
     case 'steps':tap(0,119,.14,.27);tap(.42,101,.13,.26);break;
     case 'chairs':rustle(0,520,.55);tap(.16,265,.035,.37,370);rustle(.48,1750,.38);break;
     case 'keys':case 'adding':
      for(let i=0;i<5;i++){
       const d=i*(mode==='adding' ? .09 : .122)+Math.random()*.037;
       tap(d,350+Math.random()*320,.067,.063);rustle(d,2400,.061);
      }
      if(mode==='adding')rustle(.6,850,.44);
      break;
     default:rustle(0,1600,.53);rustle(.19,2300,.33);tap(.59,186,.075,.12);
    }
   }
   timer=setTimeout(activity,mode==='press'?1580:3400+Math.random()*3800);
  }
  timer=setTimeout(activity,540);
 }
 return {ctx,master,buf,scene,talk};
};
