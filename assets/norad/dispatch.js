import {openStudentCheckIn} from '../../student-check-in.js?v=activity-re474f66f543d'

const end=Date.parse('2026-12-26T00:00:00-08:00')
const inSeason=()=>Date.now()>=Date.parse('2026-12-24T00:00:00-08:00') && Date.now()<end
const home=document.querySelector('.home-opening')?.parentElement
const sheet=document.createElement('link')
sheet.rel='stylesheet'
sheet.href=new URL('dispatch.css?v=r40e41b7ce8cf',import.meta.url)
document.head.append(sheet)

export function dispatch(token,send,current,retry){
  let modal, timer, seen=false
  const card=document.createElement('aside')
  card.className='polar-post'
  card.setAttribute('aria-label','NORAD Santa')
  function cancel(){
    clearTimeout(timer)
    card.remove()
    modal?.close()
  }
  function showCard(title,action,handler,owned=false){
    if(!home || !current())return
    card.innerHTML='<div><small>✦ &nbsp; NORTH POLE DISPATCH &nbsp; / &nbsp; 2026</small><strong></strong></div><button type="button"></button><a href="https://www.noradsanta.org/" target="_blank" rel="noopener noreferrer">Official NORAD tracker ↗</a>'
    card.querySelector('strong').textContent=title
    const button=card.querySelector('button')
    button.textContent=action
    button.onclick=handler
    if(!inSeason()){
      card.classList.add('keepsake')
      card.querySelector('a').remove()
      card.querySelector('small').textContent='✦  CIVIC COLLECTION   /   HOLIDAY 2026'
    }else{
      clearTimeout(timer)
      timer=setTimeout(()=>owned ? ownerCard() : card.remove(),end-Date.now()+50)
    }
    home.prepend(card)
  }
  function ownerCard(){
    showCard('NORAD Santa · Yours to keep','Open Santa',()=>open(),true)
  }
  function open(){
    if(!current()||modal?.open||document.querySelector('dialog[open]'))return
    const dialog=modal=document.createElement('dialog')
    dialog.className='polar-view'
    dialog.setAttribute('aria-label','NORAD Santa · Civic Collection')
    dialog.innerHTML='<div><small>✦ &nbsp; CIVIC COLLECTION &nbsp; ✦</small><h2>NORAD Santa</h2><p role="status">Saved to your collection. Tuning in to the North Pole…</p><button type="button" hidden>Try again</button> <button type="button" autofocus>Close</button></div>'
    const frame=document.createElement('iframe')
    frame.title='NORAD Santa and simulated sleigh radar'
    const loading=dialog.firstElementChild
    loading.lastElementChild.onclick=()=>dialog.close()
    const abort=new AbortController()
    let ready=false
    function confirm(){
      if(!ready||seen||!current()||!dialog.open||document.hidden)return
      seen=true
      send('norad-seen').then(result=>{if(!result?.owned)seen=false}).catch(()=>{seen=false})
    }
    document.addEventListener('visibilitychange',confirm)
    function message(e){
      if(e.source!==frame.contentWindow||e.origin!==location.origin||e.data?.item!=='norad-santa')return
      if(e.data.type==='apg-collectible-close'||!current())dialog.close()
      else if(e.data.type==='apg-collectible-ready'&&!seen&&dialog.open){
        ready=true
        confirm()
      }
    }
    window.addEventListener('message',message)
    const closed=new Promise(resolve=>dialog.onclose=()=>{
      document.removeEventListener('visibilitychange',confirm)
      abort.abort()
      window.removeEventListener('message',message)
      dialog.remove()
      resolve()
    })
    document.body.append(dialog)
    dialog.showModal()
    async function load(){
      const again=loading.querySelector('button')
      again.hidden=true
      loading.querySelector('p').textContent='Saved to your collection. Tuning in to the North Pole…'
      try{
        const res=await fetch(new URL('santa.html.gz',import.meta.url),{signal:AbortSignal.any([abort.signal,AbortSignal.timeout(45000)])})
        if(!res.ok)throw Error()
        const bytes=await res.arrayBuffer()
        const body=new Response(bytes).body
        const html=await new Response(new Uint8Array(bytes)[0]===31 ?
          body.pipeThrough(new DecompressionStream('gzip')) : body).text()
        if(!html.includes('id=model'))throw Error()
        if(!current()||!dialog.open)return dialog.close()
        // srcdoc inherits our origin. Only adapt the message destination and the masthead.
        frame.srcdoc=html.replace('location.protocol.startsWith("http")','true')
          .replace('},location.origin)','},window.origin)')
          .replace('★ Civic Collection','✦ Yours to keep')
          .replace('AP Gov &nbsp; / &nbsp; Holiday edition','❄ &nbsp; North Pole Dispatch &nbsp; • &nbsp; Holiday 2026')
          .replace('</style>', 'header{background:linear-gradient(110deg,#144a43,#082637 60%,#571d32);position:sticky;top:0;z-index:5;border-bottom:2px solid #edc373}header span:first-child{color:#ffe6a8}#exit{min-height:40px}body{border-top:6px solid transparent;border-image:repeating-linear-gradient(115deg,#af3242 0 12px,#ffeacc 12px 18px,#176055 18px 30px,#ffeacc 30px 36px) 6}</style>')
        frame.onload=()=>{
          const doc=frame.contentDocument
          const tracker=doc.querySelector('a[href="https://www.noradsanta.org/"]')
          if(tracker){
            if(tracker.nextElementSibling?.tagName==='BR')tracker.nextElementSibling.remove()
            tracker.style.cssText='display:inline-block;padding:10px 0 14px;color:#91f4da;font:bold 15px system-ui;text-underline-offset:4px'
            doc.querySelector('article').before(tracker)
          }
          loading.hidden=true
          doc.getElementById('exit')?.focus({preventScroll:true})
        }
        dialog.append(frame)
      }catch{
        loading.querySelector('p').textContent='Santa is saved. The scene couldn’t load.'
        again.hidden=false
        again.onclick=load
      }
    }
    load()
    return closed
  }
  async function visit(){
    if(!token){
      if(inSeason())showCard('Nine reindeer on radar. Check in by Dec 25, 11:59 PM PT to keep Santa.','Check in',()=>openStudentCheckIn())
      return
    }
    if(!inSeason()&&!home)return
    let result
    try{result=await send('norad-visit')}catch{}
    if(!current())return
    if(!result){
      if(home)showCard('Couldn’t reach the collection.','Try again',retry)
      return
    }
    if(!result.owned)return
    seen=!result.reveal
    ownerCard()
    if(!seen&&!document.hidden)await open()
  }
  return {ready:visit(),cancel}
}
