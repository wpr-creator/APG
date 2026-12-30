(()=>{
const $=s=>document.querySelector(s),desk=$('.student-desk'),rot=$('.home-rotunda'),bar=$('.election-bar')
$('#desk-title').textContent='Student desk'
const top=$('.home-board-heading')
top.append($('.home-board-footer a'))
if(!bar || bar.hidden) return
const graphic=document.createElement('div')
graphic.className='chambers';graphic.setAttribute('aria-hidden','true')
bar.append(graphic)
const progress=$('#election-progress'),title=$('#election-countdown')
const day=document.createElement('div')
day.className='day';day.setAttribute('aria-hidden','true')
bar.prepend(day)
const seatMap=(name,rows,start)=>{
 const total=rows.reduce((a,b)=>a+b,0),base=rows.at(-1)*10/Math.PI
 let i=0,paths=''
 for(let row=0;row<rows.length;row++){
  let count=rows[row],r=base-10*(rows.length-1-row)
  for(let j=0;j<count;j++){
   let angle=Math.PI*((j+.5)/count-.5)
   const x=(base+5+r*Math.sin(angle)).toFixed(2),y=(base+5-r*Math.cos(angle)).toFixed(2)
   paths+='<path transform="translate('+x+' '+y+') rotate('+(angle*180/Math.PI)+')" d="M-4 3V-1Q-4-4 0-4T4-1V3Z"/>'
  }
 }
 return '<figure><svg viewBox="0 0 '+(base*2+10)+' '+(base+11)+'">'+paths+'</svg><figcaption>'+name+' <b>'+total+'</b></figcaption></figure>'
}
graphic.innerHTML=seatMap('House',[21,26,30,35,40,44,50,57,63,69])+seatMap('Senate',[12,16,20,24,28])

function draw(){
 const n=title.textContent.match(/^(\d+) days?/)
 day.innerHTML=n?'<b>'+n[1]+'</b> '+(n[1]==='1'?'day':'days'):''
 for(const chart of graphic.querySelectorAll('svg')){
  const dots=chart.querySelectorAll('path')
  const count=Math.round(progress.position*dots.length)
  dots.forEach((s,i)=>s.setAttribute('fill',i<count?'#151515':'#c2c2c2'))
 }
 bar.classList.toggle('running',!!n)
}
new MutationObserver(draw).observe(progress,{attributes:true,attributeFilter:['value']})
draw()
})()

;(()=>{
const desk=document.querySelector('.student-desk'),links=desk.querySelector('.desk-links'),rows=[...links.querySelectorAll('a')]
const icons=["<path fill=\"#fff\" stroke=\"none\" d=\"M12 6H45V52H12Z\"/><path stroke=\"#171717\" d=\"M18 14H37M18 21H32M18 28H24M18 45H38\"/><path fill=\"#ba1a16\" stroke=\"#fff\" stroke-width=\"1.6\" d=\"M18 32L27 37Q40 18 55 12Q38 28 28 45Z\"/>","<path d=\"M6 11H54V42H6Z M3 8H57M30 42V52M23 52H37\"/><path fill=\"#b31d18\" stroke=\"#b31d18\" d=\"M24 17L40 26 24 35Z\"/>","<path d=\"M4 13H56V48H4ZM9 18H25M10 42Q10 34 18 34T26 42ZM34 44H46\"/><circle cx=\"18\" cy=\"27\" r=\"4\"/><g transform=\"rotate(7 40 21)\"><path d=\"M30 10H51V38H30Z\" fill=\"#fff\" stroke=\"#111\"/><path d=\"M35 22H46M35 27H43M35 32H41\" stroke=\"#191919\"/><circle cx=\"40\" cy=\"12\" r=\"5.3\" fill=\"#ed4438\" stroke=\"none\"/></g>","<path fill=\"#181818\" d=\"M4 20L29 9L55 20L29 31ZM14 29V38Q29 48 44 38V29L29 36Z\"/><path d=\"M29 19L51 24V37\" stroke=\"#b11917\" stroke-width=\"3.5\"/><path d=\"M48 38Q51 32 54 38L56 48H46Z\" fill=\"#b11917\" stroke=\"none\"/>"]
const art=(s,v='0 0 60 60')=>'<svg viewBox="'+v+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+s+'</svg>'
desk.dataset.desk='books'
 rows.forEach((a,i)=>{
 a.querySelectorAll('.desk-arrow,.orn').forEach(x=>x.remove())
 if(!icons[i]) return
 let ornament=art(icons[i])
 a.insertAdjacentHTML('beforeend','<span class="orn" aria-hidden="true">'+ornament+'</span>')
 a.insertAdjacentHTML('afterbegin','<span class="orn vol" aria-hidden="true">'+['I','II','III','IV'][i]+'</span><span class="orn tab" aria-hidden="true">↗</span>')
 })
})()
