// Private Handbill proofs. Each drawing belongs to one existing piece of the page.
window.makeMargin=(function(){
const ink='#191918',red='#b22321',soft='#827f77',cream='#fffefa'
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const stroke=(d,c=ink,w=1.5)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
const path=(d,c=ink)=>'<path d="'+d+'" fill="'+c+'"/>'
const rect=(x,y,w,h,c)=>path('M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z',c)
const circle=(x,y,r,c=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const group=(s,x=0,y=0,z=1,r=0,flip=false)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+(flip?-z:z)+' '+z+')">'+s+'</g>'
const state=(s,open)=>'<g class="hb-'+(open?'shown':'rest')+'">'+s+'</g>'
const draw=(W,H,s,cls='')=>'<svg class="hb-engraving '+cls+'" viewBox="0 0 '+W+' '+H+'" fill="none" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">'+s+'</svg>'
const miniature=(s,cls='')=>{const e=document.createElement('span');e.className='hb-print '+cls;e.setAttribute('aria-hidden','true');e.innerHTML=s;return e}
const add=(el,cls,art)=>{el.classList.add('hb-'+cls);let m=miniature(art);el.append(m);return m}
const star=(x,y,r,c)=>group(path('M0-10 2.3-3.3 9.7-3 4 1 6 8.5 0 4-6 8.5-4 1-9.7-3-2.3-3.3Z',c),x,y,r/10)
const paper=(x,y,z=1,r=0)=>group(rect(-8,-10,16,20,ink)+rect(-7,-9,14,18,cream)+rect(-5,-7,10,2,red)+rect(-5,-3,4,5,ink)+stroke('M1-2H5M1 0H5M1 2H5M-5 4H5M-5 6H3',ink,1),x,y,z,r)
function worker(mode='lift',coat=ink){
 const arms={lift:'M-3-15L-7-20V-26M3-15L7-20V-26',pull:'M-2-15L1-12L9-15M2-16L5-15L9-17',hammer:'M-3-15L-8-11L-3-8M2-16L7-20L5-24',reach:'M-3-16L-7-11L-11-13M3-16L7-12L13-14',wave:'M-3-15L-6-11L-2-9M3-15L8-19L10-25',give:'M-3-14L3-11L8-14M3-14L7-16L9-18',quiet:'M-3-15L-6-8M3-15L6-8'}
 return stroke('M-2-8L-3-1H-5M1-8L3-1H5',ink,2.2)+path('M-4-8L-3-16Q0-19 3-16L4-8Z',coat)+stroke(arms[mode],coat,2.2)+circle(0,-21,3.65)+stroke('M-2-15L0-13L2-15',cream,.85)
}
function busStop(){
 const body=path('M2 20V6Q2 3 6 3H37Q40 3 40 7L43 13L49 14V23H2Z',ink)+
 rect(3,6,36,15,red)+rect(3,15,45,6,red)+stroke('M4 16H46M4 19H31',ink,1.2)+
 repeat(5,i=>rect(5+5.6*i,7,4.4,6.3,cream)+circle(7+5.6*i,11,1.6)+rect(5.6+5.6*i,12,3,1.4,ink))+
 path('M35 7H39L41 13H35Z',cream)+rect(33,14,6,7,ink)+rect(34,14,1.5,6,cream)+rect(36.5,14,1.5,6,cream)+
 [11,42].map(x=>circle(x,23,4.4)+circle(x,23,1.8,cream)).join('')+rect(47,16,2,3,cream)+rect(0,20,4,3,ink)+stroke('M29 9V1L33 0',ink,1.35)
 return draw(55,30,group(body,2,1))
}
function pinworks(){
 const stages=['pull','pull','reach','hammer','give','pull','hammer','reach','give','pull']
 let s=stroke('M0 37H510M0 24H380',ink,1)+stroke('M17 33H340M355 33H491',soft,.65)
 s+=circle(20,23,14)+circle(20,23,12,cream)+repeat(4,j=>circle(20,23,4+2.25*j,ink)+circle(20,23,3+2.25*j,cream))+circle(20,23,2,red)+stroke('M20 9Q36 9 40 24H61',ink,1.6)
 stages.forEach((m,j)=>{
 const x=59+j*39,hat=j===3||j===6
 s+=group(worker(m,j===3?red:ink),x,36,1.03,0,[1,5,9].includes(j))
 if(hat)s+=group(rect(-2,-10,2.5,12,ink)+rect(-7,-12,12,5,ink),x+5,12,1,-28)
 if(j===2)s+=stroke('M123 24H149M132 25L143 16M134 16L145 26',ink,1.5)
 if([3,6,7].includes(j))s+=rect(x+7,22,16,3,ink)+rect(x+14,24,2,13,ink)
 if(j===4)s+=circle(x+8,16,2.4,red)
 })
 s+=repeat(5,j=>group(path('M-.8 0H.8L0 26Z')+circle(0,0,2.4,j===4?red:ink),437+12*j,11+j%2*3,1,j===4?18:0))
 return draw(510,39,s)
}
function street(){
 const house=(x,y,j)=>group(path('M-9 6V-6L0-13L9-6V6Z',cream)+stroke('M-9 6V-6L0-13L9-6V6ZM-11-5L0-15L11-5',ink,1.55)+rect(-6,-4,4,4,ink)+rect(2,-3,4,9,ink)+(j%3?rect(4,-13,3,5,ink):circle(0,-9,1.2)),x,y)
 return draw(306,66,repeat(10,i=>house(18+30*i,20,i)+house(18+30*i,53,i+1))+
 stroke('M0 33H62V4H94V33H151V63H182V33H212V5H243V33H306',red,2.4)+circle(0,33,2.4,red)+circle(306,33,2.4,red))
}
function popular(){
 const stool=stroke('M-8-2H8M-6-1V6M6-1V6M-6 3H6',ink,1.8)
 let s=stroke('M0 2H488',ink,1.5)
 for(let i=0;i<23;i++){
 const x=13+21*i,little=i===13
 if(i===14){s+=group(worker('give'),x,29,1,-7,true);continue}
 if(little)s+=group(stool,x,22.5)
 s+=group(worker('lift',little?red:ink),x,little?22:29,little?.77:1.01)
 if([1,6,10,20].includes(i))s+=stroke('M'+(x-4)+' 7h8',ink,1.2)
 }
 return draw(488,32,s)
}
function amendment(){
 // The length of each strip stays the same. There are 27 even divisions.
 return draw(810,46,repeat(27,j=>{
 const x=30*j
 return rect(x+1,1,28,10,j===17||j===20?red:ink)+(j===17?stroke('M515 22L519 18V32M515 32H523M531 24a4 3.5 0 1 0-.1 0a4.5 4 0 1 1-.1 0',ink,2.6):j===20?stroke('M604 22Q604 17 609 17Q616 18 611 24L604 32H614M617 21L621 18V32M617 32H625',ink,2.6):'')
 })+stroke('M630 14C667 45 589 49 537 29',red,3.3)+path('M538 28L553 26L548 37Z',red))
}
function seat(){
 const chair=stroke('M0 32V12Q0 9 3 9H14Q17 9 17 12V32M1 21H16',ink,1.9)
 const seated=(suit)=>circle(8.5,6,4.5)+path('M1 25V16Q9 6 16 16V25Z',suit?red:ink)+(suit?path('M5 12L8 20L12 12Z',cream)+stroke('M9 13V17',ink,1):'')
 return draw(94,39,group(chair+seated(false),18,2)+group(chair,55,2)+state(group(seated(true),55,2)+group(paper(0,0,.56),50,20,1,-15),true)+rect(7,24,78,3,ink)+rect(10,26,3,11,ink)+rect(79,26,3,11,ink)+stroke('M2 37H91',ink,1.2))
}
function press(){
 const machine=path('M38 36V12H70V36H65V22H43V36Z')+rect(31,8,46,5,ink)+rect(49,4,10,14,ink)+stroke('M45 3H64M65 3L70 0',ink,2)+rect(34,30,43,3,ink)
 return draw(94,39,stroke('M3 37H91',ink,1.3)+machine+state(rect(41,21,27,8,red)+rect(45,27,19,3,cream),false)+state(rect(41,17,27,4,red)+paper(28,22,.92,-16)+paper(11,13,.8,14)+stroke('M37 25H52',red,1.8),true))
}
function angels(){
 const wings=path('M44 21Q28 6 18 9Q19 13 23 15L20 17L27 21H24Q28 27 42 27ZM50 21Q66 6 76 9L71 15H74L67 21H70Q66 27 52 27Z',cream)+stroke('M44 21Q28 6 18 9Q19 13 23 15L20 17L27 21H24Q28 27 42 27M50 21Q66 6 76 9L71 15H74L67 21H70Q66 27 52 27',ink,1.4)
 const ring='<ellipse cx="0" cy="0" rx="8" ry="2.2" stroke="'+red+'" stroke-width="2"/>'
 return draw(94,39,state(wings+group(ring,47,5),false)+state(group(ring,62,30,1,-28),true)+group(worker('reach'),47,35)+stroke('M10 36H84M25 17V35M69 17V35M21 16H29M65 16H73',ink,2))
}
function speech(){
 const podium=rect(23,85,30,15,ink)+stroke('M24 86L51 99M24 99L51 86',cream,1.3)
 return draw(82,101,group(worker('wave'),31,85,1.72,3,true)+podium+stroke('M3 100H79M70 100V53H57V44',red,3.1)+
 path('M51 32Q51 24 57 24T63 32V39Q63 45 57 45T51 39Z')+
 stroke('M48 36V39Q48 49 57 49T66 39V36',ink,2)+stroke('M53 30H61M53 34H61M53 38H61',cream,1.5)+stroke('M50 20L45 13M57 18V7M64 20L69 13',red,2))
}
function voices(j){
 const speechbubble=(x,y,w)=>group(path('M0 0h'+w+'v8h-'+(w/2-2)+'l-3 4V8H0Z',red)+stroke('M3 3h'+(w-6)+'M3 5h'+(w*.55),cream,.85),x,y)
 return draw(114,35,repeat(6,i=>group(worker('quiet'),11+i*18,34,.73))+
 (j===1?repeat(6,i=>speechbubble(4+18*i,2,14)):j===2?repeat(3,i=>speechbubble(7+i*36,2,25)):speechbubble(4,2,14)+speechbubble(22,2,14)))
}
function feather(){
 return draw(116,45,stroke('M0 37Q32 31 53 36T97 38',red,1.7)+path('M68 29Q71 5 109 2L101 11L88 15L96 15Q88 26 72 27L64 36Z')+stroke('M70 26Q82 15 101 6',cream,1.2)+circle(59,37,1.7,red))
}
function margin(id){
 const $=(q)=>document.querySelector(q)
 if(id===84){
  const nav=$('nav[aria-label="Chapter"]')
  nav.classList.add('hb-route')
  for(const link of nav.querySelectorAll('a'))link.prepend(miniature(busStop()))
  return nav
 }
 if(id===80){
  const nav=$('nav[aria-label="Chapter"]')
  for(let i=1;i<=3;i++)add(nav.children[i],'voices',voices(i))
  return nav
 }
 if(id===41){
  const a=$('.resource-index-entries a[href*="federalist-10"]'),b=$('.resource-index-entries a[href*="brutus-1"]')
  for(const e of [a,b]){let arrow=e.querySelector('.lesson-arrow');e.classList.add('hb-quill');arrow.before(miniature(feather()))}
  b.classList.add('hb-quill-reply')
  return a
 }
 const [target,slot,doodle]={
 37:['.doc-hero','factory',pinworks],13:['.case-hero','street',street],25:['.document-hero','people',popular],17:['#comic .hero h1','amendments',amendment],
 122:['.hero-brief','mic',speech],7:['.reader-study-feedback summary','hinge',seat],11:['.reader-study-feedback summary','hinge',press],32:['.reader-study-feedback summary','hinge',angels]
 }[id]||[]
 if(!target)return null
 const root=$(target);add(root,slot,doodle())
 return root
}
return margin
})()
