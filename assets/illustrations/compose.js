(()=>{
 const style=":host{all:initial;display:block;letter-spacing:normal;text-transform:none}.hb-story{container-type:inline-size;width:100%;position:relative;display:block;color:#191917;text-align:left;letter-spacing:normal;text-transform:none;line-height:normal;font-style:normal;white-space:normal;isolation:isolate}\n.hb-story *{box-sizing:border-box}\n.hb-story .folio{display:block;position:relative;margin:0;padding:0}\n.hb-story .heading{margin:0;position:relative;padding:0;font:400 8cqi/1.08 \"Big Shoulders\",sans-serif}\n.hb-story .woodcut{display:block;width:100%;height:auto;overflow:visible}\n.hb-story .woodcut text{font-synthesis:none;font-kerning:none;letter-spacing:normal;word-spacing:normal;text-transform:none;text-shadow:none;-webkit-text-stroke:0}\n.hb-story .detail,.hb-story .plain-name{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}\n@media(forced-colors:active){.hb-story .woodcut{display:none}.hb-story .heading{aspect-ratio:auto!important}.hb-story .plain-name{position:static;white-space:normal;clip-path:none;width:auto;height:auto}}\n@media print{.hb-story .heading{break-inside:avoid}.hb-story .woodcut{print-color-adjust:exact;-webkit-print-color-adjust:exact}}.folio .dateline{display:flex;align-items:center;gap:18px;color:#972320;margin:0 0 8px;font:italic 630 clamp(16px,2cqi,21px)/1.16 \"Source Serif 4\",Georgia,serif}.dateline span{color:#444;font:550 14px/1.2 \"Atkinson Hyperlegible Next\",Arial,sans-serif}.folio .detail,.folio .plain-name{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden;white-space:nowrap}@media(forced-colors:active){.folio .plain-name{position:static;white-space:normal;clip-path:none;width:auto;height:auto}}"
 // The resting SVG remains in document flow. Clone just the ink on activation.
function titleView(block,item){
 const title=block.querySelector('.heading'),art=title.querySelector('.woodcut')
 title.setAttribute('aria-label',item.title)
 title.querySelector('.plain-name').setAttribute('aria-hidden','true')
 const button=document.createElement('button')
 button.className='inspect-title';button.type='button'
 button.setAttribute('aria-label',item.title)
 button.setAttribute('aria-haspopup','dialog')
 button.append(art);title.append(button)
 button.addEventListener('click',()=>{
    if(document.querySelector('dialog[open]'))return
    const start=art.getBoundingClientRect()
    const dlg=document.createElement('dialog')
    dlg.className='inspect-print'
    dlg.setAttribute('aria-label',item.title)
    const close=document.createElement('button')
    close.type='button';close.className='put-away';close.autofocus=true
    close.setAttribute('aria-label','Close')
    close.innerHTML='<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="m5 5 18 18M23 5 5 23" fill="none" stroke="currentColor" stroke-width="2.2"/></svg>'
    const panel=document.createElement('div');panel.className='ink-area'
    panel.style.setProperty('--ratio',String(art.viewBox.baseVal.width/art.viewBox.baseVal.height))
    const shadow=panel.attachShadow({mode:'open'})
    const sheet=document.createElement('style')
    sheet.textContent=':host{display:block}svg{display:block;width:100%;height:auto;overflow:visible}text{font-synthesis:none;font-kerning:none;letter-spacing:normal;word-spacing:normal;text-transform:none;text-shadow:none;-webkit-text-stroke:0}'
    const image=art.cloneNode(true)
    image.removeAttribute('aria-hidden');image.setAttribute('role','img')
    image.setAttribute('aria-label',block.querySelector('.detail').textContent)
    shadow.append(sheet,image);dlg.append(panel,close)
    const pos=[scrollX,scrollY]
    const dismiss=()=>{if(dlg.open)dlg.close()}
    close.addEventListener('click',dismiss)
    dlg.addEventListener('click',e=>{if(e.target===dlg)dismiss()})
    dlg.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();dismiss()}})
    dlg.addEventListener('close',()=>{
       dlg.remove();document.documentElement.classList.remove('inspecting-title')
       button.focus({preventScroll:true})
       if(Math.abs(scrollY-pos[1])>1||scrollX!==pos[0])window.scrollTo({left:pos[0],top:pos[1],behavior:'instant'})
    },{once:true})
    document.body.append(dlg)
    document.documentElement.classList.add('inspecting-title')
    dlg.showModal()
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&panel.animate){
       const finish=panel.getBoundingClientRect()
       if(start.width<finish.width*.98&&finish.width>0)
        panel.animate([{transform:'translate('+(start.left-finish.left)+'px,'+(start.top-finish.top)+'px) scale('+(start.width/finish.width)+')'},{transform:'none'}],{duration:220,easing:'cubic-bezier(.2,.75,.2,1)'})
    }
 })
}

 const templates=[...document.querySelectorAll('template[data-story]')]
 const here=new URL('../../',document.currentScript.src)
 const rel=location.pathname.slice(here.pathname.length)||'index.html'
 const courseTools=rel==='course-tools.html'
 function paint(t){
   const item={i:+t.dataset.story,title:t.dataset.title}
   const view=t.dataset.route?document.querySelector('[data-view="'+t.dataset.route+'"]'):document
   if(!view||view.querySelector('.story-cover'))return
   const hero=view.querySelector('#hero')
   if(hero && !hero.querySelector('h1') && hero.nextElementSibling?.id==='card-grid')hero.prepend(document.createElement('h1'))
   const h=view.querySelector('h1')
   if(!h)return
    let parent=h.parentElement,source=h.innerText.replace(/\s+/g,' ').trim()
 if([56,68].includes(item.i))parent.style.cssText+=';height:auto!important;min-height:60px!important;flex-wrap:wrap!important;display:flex!important;align-items:center!important;flex-direction:row!important;justify-content:space-between;position:static!important'
 if([69,40,96,105,52,17,18,20,21,70,71,98,122,132,133,134,129,127,39].includes(item.i))parent.classList.add('story-paper')
 if(item.i===127&&h.nextElementSibling?.matches('p'))h.nextElementSibling.remove()
 if(item.i===125)item.title='Presidents index'
 if(item.i===17){item.sub='Article V';parent.querySelector('.kicker')?.remove()}
 if(item.i>=3&&item.i<=37&&[17,18,19,20,21].indexOf(item.i)<0){
 for(let [key,val] of [['background-image','none'],['padding-right','0'],['padding-bottom','14px'],['margin-bottom','17px'],['border-bottom','0']])parent.style.setProperty(key,val,'important')
 }
 if([40,69].includes(item.i)){parent.style.setProperty('background','#fcfaf4','important');parent.querySelector('p')?.style.setProperty('color','#191917','important')}
 if(item.i===55){
 const titles=parent.querySelector('.label');titles?.style.setProperty('margin-bottom','4px','important')
 parent.style.setProperty('padding-top','12px','important')
 }
 if(item.i===39)parent.parentElement.style.setProperty('display','block','important')
 const host=document.createElement('div');host.className='story-cover'
 if(h.id){host.id=h.id;host.setAttribute('aria-label',item.title)}
 parent.querySelector('.unit-opening-art')?.remove()
 h.replaceWith(host)

   const sh=host.attachShadow({mode:'open'})
   const st=document.createElement('style');st.textContent=style
   // Keep source SVG templates intact. Display one lossless illustration so
   // changes to the reading or menu fonts cannot reshape the lettering.
   const fragment=t.content.cloneNode(true)
   const plate=fragment.querySelector('svg.woodcut')
   const ink=document.createElementNS(plate.namespaceURI,'image')
   ink.setAttribute('width',plate.getAttribute('width'))
   ink.setAttribute('height',plate.getAttribute('height'))
   ink.addEventListener('error',()=>{
      const heading=sh.querySelector('.heading')
      const label=sh.querySelector('.plain-name')
      heading.style.setProperty('aspect-ratio','auto','important')
      label.removeAttribute('aria-hidden')
      label.style.cssText='position:static;clip-path:none;width:auto;height:auto;overflow:visible;white-space:normal;overflow-wrap:anywhere'
      heading.replaceChildren(label)
   },{once:true})
   ink.setAttribute('href',new URL('assets/illustrations/ink-v1/'+item.i+'.webp',here).href)
   plate.replaceChildren(ink)
   sh.append(st,fragment)
   const block=sh.querySelector('.hb-story')
   if(/^(?:unit[1-5]|units\.html|lesson-|read-|cases\/|docs\/|history-|landmark-cases|foundational-documents)/.test(rel)){
      st.textContent+='.inspect-title{all:unset;display:block;width:100%;height:auto;line-height:0;cursor:zoom-in;color:inherit}.inspect-title:focus-visible{outline:3px solid #a6211f;outline-offset:4px}@media(forced-colors:active){.inspect-title{display:none}}'
      titleView(block,item)
   }
   const label=parent.querySelector('.label')
   const mark=block.querySelector('.dateline')
   if(label&&mark){
     const topics=label.textContent.match(/AP Topics? .*/i)
     if(topics){const ref=document.createElement('span');ref.textContent=topics[0].replace(/AP topics?/i,'AP Topics');mark.append(ref)}
     label.remove()
   }
   parent.querySelectorAll('.eyebrow,.case-hero-eyebrow,.doc-hero-eyebrow,.document-hero-eyebrow').forEach(n=>{
     const unit=n.textContent.trim()
     if(/^unit \d$/i.test(unit)){
       if(!mark)return
       if(!mark.textContent.toLowerCase().includes(unit.toLowerCase())){
          const u=document.createElement('span');u.textContent=unit.replace(/^UNIT /,'Unit ');mark.append(u)
       }
     }
     n.remove()
   })
   if(window.makeMargin)window.makeMargin(item.i)
 }
 function update(){
   const t=templates.find(x=>!x.dataset.route||location.hash.slice(1).split('?')[0]===x.dataset.route)
   if(t)paint(t)
 }
 update()
 if(courseTools)window.addEventListener('hashchange',update)
 const q=document.querySelector('.papers input[type=search]')
 if(q){
   const filter=()=>{
     const term=q.value.trim().toLowerCase()
     document.querySelectorAll('.shelves a').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(term))
     document.querySelectorAll('.shelves section').forEach(s=>s.hidden=!s.querySelector('a:not([hidden])'))
     document.querySelector('.papers [role=status]').hidden=!!document.querySelector('.shelves a:not([hidden])')
   }
   q.addEventListener('input',filter);window.addEventListener('pageshow',filter)
 }
 if(/lesson-\d-\d\.html|unit\d-synthesis\.html/.test(rel)){
   const u=rel.match(/(?:lesson-|unit)(\d)/)[1]
   const path='unit'+u+'.html'
   const main=document.querySelector('main')
   const back=main.querySelector(':scope > p.label a')
   if(back)back.textContent='← Unit '+u
   else if(!main.querySelector('a[href*="unit'+u+'.html"]')){
     let a=document.createElement('a');a.href=new URL(path,here);a.className='chapter-back';a.textContent='← Unit '+u;main.prepend(a)
   }
   if(u==='3'){
    const links=[...main.querySelectorAll('.activity-links a[href]')]
    if(links.length)links[0].classList.add('first-text')
   }
 }
})()
;(()=>{
 const url=new URL(location.href),root=new URL('../../',document.currentScript.src)
 if(url.pathname.endsWith('course-tools.html')&&document.querySelector('.view:target')){requestAnimationFrame(()=>{if(scrollY<350)scrollTo(0,0)})}
 const lesson=url.pathname.match(/lesson-([123])-(\d)\.html$/)
 if(lesson){
   for(const a of document.querySelectorAll('main a[href]')){
      let next=new URL(a.href)
      if(next.origin!==url.origin||!next.pathname.startsWith(root.pathname)||!/^((docs|cases)\/|read-)/.test(next.pathname.slice(root.pathname.length)))continue
      next.searchParams.set('lesson',lesson[1]+'.'+lesson[2]);a.href=next
   }
 }
 const from=url.searchParams.get('lesson')
 if(!document.querySelector('.resource-lesson-return') && /^(?:[12]\.[1-5]|3\.[1-7])$/.test(from)&&/\/(cases|docs)\//.test(url.pathname)){
   let el=document.createElement('a');el.textContent='← Lesson '+from;el.href=new URL('lesson-'+from.replace('.','-')+'.html',root);el.className='chapter-retrace'
   document.querySelector('.preview-header')?.after(el)
 }
})()
