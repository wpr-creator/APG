export function celebrate(earned, acknowledge, madison=false){

 const order=[1,2,0].filter(n=>earned.includes(n))
 if(!order.length)return
 const d=document.createElement('dialog')
 d.setAttribute('aria-label',madison?'New Madison collectible':'New Hamilton collectible')
 d.style.cssText='padding:0;border:1px solid #e2c286;border-radius:18px;width:min(92vw,960px);height:min(87dvh,750px);background:#123932;color:#fff7db;box-shadow:0 25px 90px #0007;overflow:hidden;margin:auto;max-width:none;max-height:none'
 d.className='apg-reveal'
 const root=document.createElement("div")
 d.append(root)
 root.style.height='100%'
 const ui=root.attachShadow({mode:'open'})
 ui.innerHTML=`<style>
 *{box-sizing:border-box}section{display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;height:100%;text-align:center;padding:24px 12px 16px;background:radial-gradient(ellipse,#58866e,#123c33 65%,#092620);font:16px Georgia;color:#fff6db}
 small{font:bold 12px monospace;letter-spacing:.17em;color:#ffdf95}h2{font:normal clamp(28px,5vw,56px)/1.1 Georgia;margin:8px 0 0;letter-spacing:-.04em}
 iframe{width:100%;height:100%;min-height:0;border:0}button{font:bold 14px system-ui;background:transparent;border:1px solid #fff6;color:inherit;padding:10px 16px;border-radius:40px;cursor:pointer}button[aria-pressed=true],button:hover{background:#ffdfa2;color:#123932}button:focus-visible{outline:3px solid white}#x{position:absolute;right:12px;top:12px;font:24px/1 system-ui;padding:5px;width:38px;height:38px}
 nav{display:flex;justify-content:center;gap:6px;flex-wrap:wrap}p{font:13px system-ui;margin:0 0 12px}i{position:absolute;pointer-events:none;top:0;width:7px;height:13px;background:#ffd894;animation:fall 2s ease-in both}i:nth-child(odd){background:#ade0c7}
 @keyframes fall{from{transform:translateY(-30px)}to{transform:translateY(95vh) rotate(550deg);opacity:0}}
 @media(max-width:550px){button{font-size:12px;padding:7px}small{font-size:10px}}
 </style><section><small>✦ NEW COLLECTIBLE ✦</small><h2 aria-live="polite"></h2><iframe title="Rotate collectible"></iframe><div><p>Drag to rotate · Scroll to zoom · Arrow keys to turn</p></div><button id=x aria-label="Close" autofocus>×</button></section>`
 const style=document.createElement('style')
 style.textContent='.apg-reveal::backdrop{background:#071917b8;backdrop-filter:blur(4px)}'
 d.append(style)
 const frame=ui.querySelector('iframe')
 function select(n){
 ui.querySelector('h2').textContent=(madison?['Historical Madison','Treasury Green Madison','Convention Madison']:['Historical Hamilton','Treasury Green','Lin-Manuel Miranda as Hamilton'])[n]
 frame.srcdoc=`<!doctype html><base href="${new URL("./",import.meta.url)}"><style>html,body{background:transparent!important;margin:0;overflow:hidden}main,img{padding:0;max-width:none;position:absolute;inset:0;height:100%;width:100%;object-fit:contain}canvas{cursor:grab}canvas:active{cursor:grabbing}</style><img alt="Collectible"><main id=stage></main><div hidden><nav><button></button><button></button><button></button></nav><button id=front></button><button id=back></button><button id=side></button><button id=plus></button><button id=minus></button><span id=status></span></div><script>const n=${n};window.modelFolder=${madison?"'../madison/'":"''"};const poster=document.querySelector('img');const ready=()=>parent.postMessage('award-ready',new URL(document.baseURI).origin);poster.onload=ready;poster.src=${madison?"'../madison/'":"''"}+n+'.png';addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage('close-award','*')});</script><script src="three-viewer.js?v=two"></script>`
 }
 document.body.append(d)
 d.showModal()
 select(order[0])
 const dismiss=()=>d.close('seen')
 ui.querySelector('#x').onclick=dismiss
 d.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
 d.oncancel=e=>{e.preventDefault();dismiss()}
 const msg=e=>{if(e.source!==frame.contentWindow)return; if(e.data==='close-award')dismiss(); if(e.data==='award-ready'&&d.open)acknowledge()}
 window.addEventListener('message',msg)
 d.onclose=()=>{window.removeEventListener('message',msg);d.remove();if(d.returnValue==='seen')acknowledge()}
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 d.animate([{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'none'}],{duration:350,easing:'ease-out'})
 for(let j=0;j<42;j++){const dot=document.createElement('i');dot.style.left=Math.random()*99+'%';dot.style.animationDelay=Math.random()*.6+'s';ui.append(dot)}
 }
 try{
 const ctx=new AudioContext()
 const ring=()=>{if(ctx.state!=='running')return;for(const [i,hz] of [392,494,587,784].entries()){const osc=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.105;osc.frequency.value=hz;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+1);osc.connect(g).connect(ctx.destination);osc.start(t);osc.stop(t+1)}setTimeout(()=>ctx.close(),1600)}
 if(ctx.state==='running')ring();else{const unlock=()=>{if(d.open&&ctx.state==='suspended')ctx.resume().then(ring).catch(()=>{})}
 ui.addEventListener('pointerdown',unlock,{once:true})
 window.addEventListener('blur',unlock,{once:true})
 d.addEventListener('close',()=>window.removeEventListener('blur',unlock));d.addEventListener('close',()=>{if(ctx.state==='suspended')ctx.close()})}
 }catch{}
 return d
}
