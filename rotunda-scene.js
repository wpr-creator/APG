// Original raster scenery, composed on a fixed pixel grid with an automatic ascent.
export function createRotundaScene(canvas,{reduced=false}={}){
 const ctx=canvas.getContext('2d');if(!ctx)throw Error('Canvas unavailable');
 const C={cream:'#f5e9ca',gold:'#d1a75b',light:'#fff5db'};
 let width=1200,height=800,dpr=1,stage='welcome',progress=0,target=0,eagleX=.18,flight=null,frame,last=0,active=!document.hidden,disposed=false,rewardPoints=0,rewardAt=-1e4,finishPoints=0,summitReveal=0;
 const budget=createFrameBudget(),art={};

 const P={night:'#172b38',deep:'#243e49',shadow:'#796f61',shade:'#a89b84',stone:'#c7baa0',cream:'#e3d4b6',light:'#f3e5c5',gold:'#c2a66c',sky:'#829ca7',blue:'#566e85',red:'#a97970',green:'#35544c'};
 function box(x,a,b,w,h,c){x.fillStyle=c;x.fillRect(Math.round(a),Math.round(b),Math.round(w),Math.round(h));}
 function polygon(x,points,c){x.fillStyle=c;x.beginPath();points.forEach(([a,b],i)=>i?x.lineTo(Math.round(a),Math.round(b)):x.moveTo(Math.round(a),Math.round(b)));x.closePath();x.fill();}
 function ellipse(x,a,b,rx,ry,c){x.fillStyle=c;x.beginPath();x.ellipse(a,b,rx,ry,0,0,Math.PI*2);x.fill();}
 function surface(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
 function rect(x,a,b,w,h,c){box(x,a,b,w,h,c);}
 function figure(x,a,b,color,flip=1){rect(x,a,b,3,3,'#cfb99b');rect(x,a-1,b+3,5,7,color);rect(x,a-4*flip,b+4,4,2,color);rect(x,a+3*flip,b+5,4,2,color);rect(x,a-1,b+10,2,4,P.cream);rect(x,a+2,b+10,2,4,P.cream);}
 function pillar(x,a,b,w,h){rect(x,a+2,b+3,w,h,P.shadow);rect(x,a,b,w,h,P.stone);marble(x,a,b,w,h,Math.floor(a+b));rect(x,a,b,2,h,P.light);rect(x,a+w-2,b,2,h,P.shade);for(let i=3;i<w-2;i+=3)rect(x,a+i,b,1,h,P.shade);rect(x,a-3,b-4,w+6,3,P.cream);rect(x,a-2,b-1,w+4,2,P.shadow);rect(x,a-3,b+h,w+6,3,P.cream);}
 function marble(x,a,b,w,h,seed=1){
  x.save();x.beginPath();x.rect(a,b,w,h);x.clip();
  for(let i=0;i<Math.ceil(w*h/160);i++){const px=a+(i*67+seed*29)%Math.max(1,w),py=b+(i*41+seed*13)%Math.max(1,h);rect(x,px,py,1+(i%3),1,i%3?'#d7c7ac':'#b6a48a');}
  x.globalAlpha=.22;for(let i=0;i<4;i++){const y=b+(i*53+seed*17)%Math.max(1,h);polygon(x,[[a,y],[a+w*.37,y+7],[a+w*.68,y-4],[a+w,y+9],[a+w,y+10],[a+w*.68,y-3],[a+w*.37,y+8],[a,y+1]],'#887c6a');}x.restore();
 }
 function ledge(x,y,w=320){rect(x,0,y,w,2,P.light);rect(x,0,y+2,w,3,P.shade);rect(x,0,y+5,w,2,P.shadow);for(let a=0;a<w;a+=8)rect(x,a,y+7,3,2,P.cream);}
 function fresco(x,cx,cy,rx,ry){
  ellipse(x,cx,cy,rx+2,ry+2,P.gold);ellipse(x,cx,cy,rx,ry,'#667f95');
  const clouds=[[cx-rx*.7,cy+ry*.35,rx*.7],[cx-rx*.2,cy+ry*.65,rx*.9],[cx+rx*.15,cy+ry*.1,rx*.65],[cx-rx*.5,cy-ry*.4,rx*.65],[cx+rx*.1,cy-ry*.45,rx*.55]];
  for(const [a,b,w]of clouds){rect(x,a,b,w,4,'#a9b3b3');rect(x,a+3,b-3,w-5,4,'#c8c7b6');rect(x,a+7,b-5,w-13,3,P.cream);}
  // Tiny historical figures are sprite motifs, rather than painted faces.
  figure(x,cx-1,cy-10,'#3d5a79');figure(x,cx-18,cy-6,'#b18275',-1);figure(x,cx+16,cy-7,'#cdc4a5');
  for(const [a,b,c]of [[cx-32,cy+12,'#91747e'],[cx-11,cy+19,'#6b7b74'],[cx+15,cy+17,'#9b7b63']]){rect(x,a,b,2,2,P.cream);rect(x,a-2,b+2,6,6,c);}
 }
 function paintedCanopy(image){
  const c=surface(384,384),x=c.getContext('2d');x.drawImage(image,280,20,900,900,0,0,384,384);
  const pixels=x.getImageData(0,0,384,384),colors=['#f5ecd4','#e5dbc0','#cec9b7','#b7b5ad','#9ba4ac','#7b8e9c','#617286','#47576d','#384450','#bfc5ca','#d2d7d4','#b7a2a1','#927583','#73596b','#cab29b','#ae8e71','#8b6c52','#624b3e','#433c36','#b4af88','#929b7f','#6b806e','#465e55','#c5ac69','#ac8f52','#806d44','#ad7766','#8b554c','#d4bcb1','#ddd2b2','#dbd9c8','#f1e4bd'].map(hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)));
  for(let i=0;i<pixels.data.length;i+=4){let best=colors[0],d=Infinity;for(const color of colors){const n=(pixels.data[i]-color[0])**2+(pixels.data[i+1]-color[1])**2+(pixels.data[i+2]-color[2])**2;if(n<d){d=n;best=color;}}for(let k=0;k<3;k++)pixels.data[i+k]=best[k];}x.putImageData(pixels,0,0);return c;
 }
 function dome(){const c=surface(640,480),x=c.getContext('2d');rect(x,0,0,640,480,'#d8ccb3');
  const cx=320,cy=151,rx=413,ry=287;
  ellipse(x,cx,cy,rx,ry,'#a99d86');
  // Recessed coffers and rosettes surrounding the central oculus.
  for(let ring=0;ring<5;ring++){const inner=.43+ring*.112,outer=inner+.105,count=ring<2?28:36;
   for(let i=0;i<count;i++){const start=i*Math.PI*2/count+.007,end=(i+1)*Math.PI*2/count-.007,point=(r,t)=>[cx+Math.cos(t)*rx*r,cy+Math.sin(t)*ry*r];
    polygon(x,[point(inner,start),point(outer,start),point(outer,end),point(inner,end)],'#f4ead3');
    polygon(x,[point(inner+.008,start+.008),point(outer-.008,start+.008),point(outer-.008,end-.008),point(inner+.008,end-.008)],'#9b8f7a');
    polygon(x,[point(inner+.025,start+.018),point(outer-.023,start+.018),point(outer-.023,end-.018),point(inner+.025,end-.018)],'#c6bca4');
    polygon(x,[point(inner+.025,start+.018),point(inner+.032,start+.018),point(inner+.032,end-.018),point(inner+.025,end-.018)],'#8e826b');
    const mid=(start+end)/2,rr=(inner+outer)/2,px=cx+Math.cos(mid)*rx*rr,py=cy+Math.sin(mid)*ry*rr;rect(x,px-2,py-3,4,7,'#eee4cc');rect(x,px-3,py-1,7,3,'#eee4cc');rect(x,px,py,2,2,'#a99b7e');
   }
  }
  ellipse(x,cx,cy,188,135,'#a18b61');ellipse(x,cx-1,cy-2,185,132,'#eedbb3');ellipse(x,cx,cy,181,128,'#f8efd9');ellipse(x,cx,cy,175,122,'#a79471');
  if(art.canopy){x.save();x.beginPath();x.ellipse(cx,cy,170,117,0,0,Math.PI*2);x.clip();x.imageSmoothingEnabled=false;x.drawImage(art.canopy,cx-174,cy-122,348,244);x.restore();}else fresco(x,cx,cy,169,116);
  for(let i=0;i<48;i++){const t=i*Math.PI*2/48;rect(x,cx+Math.cos(t)*178-1,cy+Math.sin(t)*125-1,3,3,'#d5c5a4');}
  // A visible section of the circular window drum, rather than a second ceiling.
  for(let i=0;i<12;i++){const a=8+i*53,y=365-Math.round(Math.abs(5.5-i)*4);rect(x,a,y,34,82,'#9f927b');rect(x,a+3,y+3,28,75,'#f1e6c8');rect(x,a+6,y+6,22,69,'#cbc7b3');rect(x,a+16,y+6,2,69,'#9b967f');for(let j=0;j<5;j++)rect(x,a+6,y+16+j*12,22,2,'#a59c85');rect(x,a+4,y+4,2,72,'#fff0d0');rect(x,a-3,y+81,40,5,'#eee0c2');}
  for(let y=451;y<480;y+=7)rect(x,0,y,640,2,y%2?'#a69a82':'#f1e5c9');return c;
 }
 function capitolPhoto(photo,w=460){
  const h=Math.round(w*photo.naturalHeight/photo.naturalWidth);
  const plate=surface(w,h),x=plate.getContext('2d');
  x.imageSmoothingQuality='high';
  x.filter='saturate(.82) contrast(1.06)';
  x.drawImage(photo,0,0,w,h);
  const pixels=x.getImageData(0,0,w,h),warm=[9,5,-3];
  for(let i=0;i<pixels.data.length;i+=4){
   for(let channel=0;channel<3;channel++){
    const tone=pixels.data[i+channel]+warm[channel];
    pixels.data[i+channel]=Math.round(tone/8)*8;
   }
  }
  x.putImageData(pixels,0,0);
  return plate;
 }
 function room(){const c=surface(640,1320),x=c.getContext('2d');rect(x,0,0,640,1320,'#c9b99a');
  // Warm sandstone, not a generic green stone tower.
  for(let y=8;y<1190;y+=23){rect(x,0,y,640,1,'#b6a589');for(let a=(y%2)*36;a<640;a+=76)rect(x,a,y,1,22,'#b6a589');}
  marble(x,0,730,640,420,13);x.drawImage(art.dome,0,-50,640,480);
  for(let i=0;i<12;i++){const a=8+i*53;pillar(x,a,420,9,196);rect(x,a+15,446,29,133,'#8c826d');rect(x,a+18,449,23,127,'#e3d6b7');rect(x,a+21,452,17,121,'#b6beb5');for(let y=460;y<570;y+=18)rect(x,a+21,y,17,2,'#8b8e7d');rect(x,a+28,452,2,121,'#8b8e7d');rect(x,a+13,581,34,5,'#f0e2c4');}
  for(const y of [410,617,644,723]){for(let k=0;k<640;k+=10){rect(x,k,y+15,4,4,'#f0dfbe');rect(x,k+4,y+16,2,5,'#a18c6e');}rect(x,0,y,640,4,'#f2e3c6');rect(x,0,y+4,640,6,'#96876f');rect(x,0,y+10,640,4,'#d6c6a7');}
  // Grisaille history frieze below the windows: figures, horses and architectural scenes.
  rect(x,0,658,640,62,'#bfb396');for(let i=0;i<36;i++){const a=i*18,y=675+(i%3)*2;rect(x,a+4,y,4,4,'#756b59');polygon(x,[[a+3,y+4],[a+9,y+4],[a+12,y+24],[a,y+24]],i%2?'#8d816a':'#e1d2b3');rect(x,a+2,y+24,3,12,'#8d816a');rect(x,a+9,y+24,3,12,'#8d816a');rect(x,a-2,y+7,8,3,'#8d816a');if(i%7===0){rect(x,a-6,y+18,23,6,'#8d816a');rect(x,a+13,y+10,5,13,'#8d816a');}if(i%11===0)polygon(x,[[a+2,y-5],[a+2,y+19],[a+22,y+19]],'#e0d1b2');}
  // Doric pilasters divide broad historical paintings and entrance bays.
  for(let i=-1;i<6;i++){const a=i*128+7;pillar(x,a,759,15,378);rect(x,a-5,750,25,5,'#f0dfbe');rect(x,a-3,755,21,5,'#a99a7d');
   const cx=a+70;ellipse(x,cx,789,17,15,'#998c73');ellipse(x,cx,789,13,11,'#dacaac');ellipse(x,cx,786,5,6,'#afa083');rect(x,cx-8,792,16,5,'#afa083');
   if(i%2===0){rect(x,a+28,848,85,133,'#766348');rect(x,a+31,851,79,127,'#c5a66b');rect(x,a+35,855,71,119,'#52697b');polygon(x,[[a+35,900],[a+59,877],[a+79,893],[a+105,877],[a+105,973],[a+35,973]],'#788475');rect(x,a+38,941,64,28,'#7d6d58');for(let k=0;k<7;k++)figure(x,a+40+k*8,921+(k%3)*4,k%2?'#8b7260':'#b7b09b');rect(x,a+36,974,69,2,'#e5cc96');}
   else{rect(x,a+31,839,79,267,'#a6977b');rect(x,a+37,846,67,259,'#4c554e');rect(x,a+43,852,55,252,'#6b7161');rect(x,a+69,855,2,246,'#a89c7f');for(let y=864;y<1094;y+=42){rect(x,a+46,y,20,32,'#596151');rect(x,a+75,y,20,32,'#596151');}}
   // Carved olive wreath ornaments above the entablature.
   for(let k=0;k<10;k++){const t=k*Math.PI*2/10;rect(x,a+70+Math.cos(t)*23,790+Math.sin(t)*20,4,3,'#dcccaf');}
  }
  rect(x,0,1139,640,7,'#9d8c71');rect(x,0,1146,640,6,'#e6d6b7');rect(x,0,1152,640,168,'#af8d72');
  // The Rotunda floor has concentric stone rings, rather than a checkerboard.
  for(let i=8;i>=0;i--)ellipse(x,320,1342,470-i*46,164-i*14,i%2?'#c1a58b':'#8e7765');ellipse(x,320,1342,92,44,'#e4dccc');
  x.save();x.globalAlpha=.10;for(let i=0;i<5;i++){const a=45+i*126;polygon(x,[[a,452],[a+17,452],[a+110,1139],[a-24,1139]],'#fff0c0');}x.restore();
  for(let i=0;i<8;i++){const a=i*85;rect(x,a,737,62,2,'#ebdbbb');rect(x,a,739,62,2,'#aa9879');}
  const shade=x.createLinearGradient(0,0,640,0);shade.addColorStop(0,'#302d3150');shade.addColorStop(.35,'#302d3100');shade.addColorStop(.65,'#302d3100');shade.addColorStop(1,'#302d3150');x.fillStyle=shade;x.fillRect(0,0,640,1320);return c;
 }
 function foregroundColumn(){const c=surface(100,800),x=c.getContext('2d');pillar(x,28,50,43,710);for(let i=0;i<7;i++){rect(x,12-i*2,41-i*5,76+i*4,3,i%2?'#b5a185':'#efdfbd');}rect(x,12,761,77,5,'#f1dfbc');rect(x,7,767,86,5,'#9f8b70');const g=x.createLinearGradient(0,0,100,0);g.addColorStop(0,'#3b35334a');g.addColorStop(.65,'#3b353300');x.fillStyle=g;x.fillRect(0,0,100,800);return c;}
 art.foreground=foregroundColumn();art.dome=dome();art.room=room();canvas.dataset.artwork='handcrafted-pixels';
 const westFront=new Image();
 westFront.onload=()=>{
  if(disposed)return;
  try{
   art.front=westFront;
   requestDraw();
   canvas.dataset.exterior='capitol-west-front';
  }catch{}
 };
 westFront.src=new URL('./assets/rotunda/climb-front.webp',import.meta.url).href;
 // The exterior is the entire welcome scene. Resume and results can skip the first round.
 let interiorRequested=false;
 function loadInterior(){
  if(interiorRequested||disposed)return;
  interiorRequested=true;
  const interior=new Image();
  interior.onload=()=>{
   if(disposed)return;
   try{
    art.interior=interior;
    canvas.dataset.interior='capitol-rotunda';
   }catch{}
  };
  interior.src=new URL('./assets/rotunda/climb-gallery.webp',import.meta.url).href;
  const ceiling=new Image();
  ceiling.onload=()=>{
   if(disposed)return;
   try{
    art.ceiling=capitolPhoto(ceiling,520);
    canvas.dataset.ceiling='capitol-dome';
   }catch{}
  };
  ceiling.src=new URL('./assets/rotunda/capitol-rotunda-dome.jpg',import.meta.url).href;
  const painting=new Image();painting.onload=()=>{if(disposed)return;try{art.canopy=paintedCanopy(painting);art.dome=dome();art.room=room();canvas.dataset.fresco='apotheosis-palette';}catch{canvas.dataset.fresco='sprite-fallback';}};painting.onerror=()=>{canvas.dataset.fresco='sprite-fallback';};painting.src=new URL('./assets/rotunda/apotheosis.webp',import.meta.url).href;
 }
 function exteriorView(image,time){
  // Keep the statue in the same vertical band, even on a short projector.
  const w=Math.max(width,height*image.width/image.height);
  ctx.drawImage(image,(width-w)/2,0,w,height);
  if(reduced)return;
  // Small glints over the reflecting pool, leaving the building still.
  for(let i=0;i<36;i++){
   const depth=(i*17%37)/37;
   const x=width/2+((i*23%41)/41-.5)*w*(.38+.48*depth);
   ctx.globalAlpha=.14*(1+Math.sin(time*.002+i));
   box(ctx,x,height*(.755+depth*.24),4+i%13,2,'#fff2be');
  }
  ctx.globalAlpha=1;
 }
 function roomView(time,quiet){
  if(!art.room)return;
  const image=art.interior||art.room,look=progress*700,pose=cameraPose(look);
  const scale=Math.max(width/image.width,height/(image.height*(art.interior ? .66+.26*pose.gallery : pose.span)));
  const viewH=height/scale,w=image.width*scale;
  const sy=Math.max(0,Math.min(image.height-viewH,art.interior ? (image.height-viewH)*(1-pose.wall) : image.height*pose.center-viewH/2));
  ctx.drawImage(image,0,sy,image.width,viewH,Math.floor((width-w)/2),0,Math.ceil(w),height);

  // Nearby masonry moves faster than the photograph behind it.
  const columnOpacity=(1-pose.dome)*(.36+pose.gallery*.14);
  if(!art.interior&&art.foreground&&columnOpacity>0){
   const cw=Math.max(76,width*.14),ch=height*1.65;
   const cy=height*(.04+pose.wall*1.36);
   ctx.save();ctx.globalAlpha=columnOpacity;
   ctx.drawImage(art.foreground,-cw*.24,cy-ch*.18,cw,ch);
   ctx.translate(width,0);ctx.scale(-1,1);
   ctx.drawImage(art.foreground,-cw*.24,cy-ch*.18,cw,ch);
   ctx.restore();
  }
  if(!art.interior&&pose.gallery>0)galleryRail(pose);

  // The full upward-facing photograph is earned only at the summit.
  if(summitReveal>0){
   const roof=art.ceiling||art.dome;
   const scale=Math.max(width/roof.width,height/roof.height)*1.12;
   const w=width/scale,h=height/scale;
   const x=Math.max(0,Math.min(roof.width-w,roof.width*(art.ceiling?.39:.5)-w/2));
   const y=Math.max(0,Math.min(roof.height-h,roof.height*.50-h*.31));
   ctx.save();ctx.globalAlpha=summitReveal;
   ctx.drawImage(roof,x,y,w,h,0,0,width,height);
   ctx.restore();
  }
  canvas.dataset.domeReveal=summitReveal.toFixed(3);
  canvas.dataset.wallTravel=pose.wall.toFixed(3);
  canvas.dataset.interiorView=locationFor(stage==='finish'?finishPoints:look).id;
  // Restrained warm window light, with sharp pixel motes at different depths.
  ctx.save();ctx.globalAlpha=.045;polygon(ctx,[[width*.07,0],[width*.14,0],[width*.56,height],[width*.29,height]],'#ffdfac');ctx.restore();
  if(!quiet)for(let i=0;i<26;i++){const depth=.4+(i%5)*.18;ctx.globalAlpha=.10+(i%4)*.03;box(ctx,(i*137+73)%width,(i*83+time*.006*depth+progress*750*depth)%height,i%5===0?2:1,i%5===0?2:1,C.light);}ctx.globalAlpha=1;
  if(flight)markers();if(flight&&!quiet)ascentTrail(time);if(summitReveal<.97){if(flight || stage==='finish')eagle(time,quiet);else if(width>760)eagle(time,quiet,.84-Number(document.body.dataset.climbStep||0)*.11,.075);}
  const age=(time-rewardAt)/1000;if(stage!=='finish'&&!quiet&&age<2.1&&rewardPoints){ctx.font='18px "Pixelify Sans",monospace';ctx.textAlign='center';ctx.fillStyle=C.light;ctx.fillText('+'+rewardPoints,width*eagleX,height*.43-42-age*9);}
 }
 function galleryRail(pose){
  const y=Math.round(height*(.70+(pose.wall-.44)*1.5)),depth=Math.max(17,Math.round(height*.055));
  const edge=Math.round(width*.25),step=Math.max(12,Math.round(width*.022));
  ctx.save();ctx.globalAlpha=pose.gallery*.74;
  for(const x of [0,width-edge]){
   box(ctx,x,y,edge,4,'#e2caa0');
   box(ctx,x,y+4,edge,5,'#89775e');
   box(ctx,x,y+depth,edge,5,'#8b785f');
   box(ctx,x,y+depth+5,edge,3,'#4b4743');
   for(let col=x+4;col<x+edge-4;col+=step){
    box(ctx,col,y+9,4,depth-9,'#b9a17c');
    box(ctx,col+1,y+9,1,depth-9,'#e0c79a');
   }
  }
  ctx.restore();
 }
 function ascentTrail(time){const f=flight,t=Math.min(1,(time-f.started)/f.duration),lift=Math.sin(Math.PI*t)*height*.09*f.power;
  ctx.save();ctx.fillStyle=f.color;for(let i=0;i<f.particles;i++){const age=((time*.0015+i*.173)%1),x=width*eagleX+Math.sin(i*7.3)*14*f.power,y=height*.43-lift+22+age*(22+f.power*105);ctx.globalAlpha=(1-age)*(.24+f.power*.24);box(ctx,x,y,i%3?2:3,i%3?3:5,f.color);}ctx.restore();
  const x=width-18,y=height*.43,dy=(f.to-f.from)*height*2.3;ctx.save();ctx.strokeStyle=f.color;ctx.lineWidth=2;ctx.globalAlpha=.7;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,Math.min(height-90,y+dy));ctx.stroke();box(ctx,x-4,y-2,8,4,f.color);ctx.restore();
 }
 function markers(){ctx.font='13px "Pixelify Sans",monospace';ctx.textAlign='right';let previous=-100;for(const rank of [...window.RotundaEngine.ranks].reverse()){const y=height*.43+(progress-rank.points/700)*height*2.3;if(y<156||y>height-80||y-previous<38)continue;previous=y;const current=window.RotundaEngine.rankFor(progress*700).title===rank.title,text=rank.short.toUpperCase(),w=ctx.measureText(text).width;box(ctx,width-w-36,y-14,w+26,22,'#102635c9');ctx.fillStyle=current?'#ffe3a5':'#d3d8c9';ctx.fillText(text,width-24,y);box(ctx,width-17,y-4,10,2,current?C.gold:C.cream);}}
 function eagle(time,quiet,anchor=.43,horizontal=eagleX){const lift=flight&&!quiet?Math.sin(Math.PI*Math.min(1,(time-flight.started)/flight.duration))*height*.09*flight.power:0;const x=width*horizontal,y=height*anchor-lift+(quiet?0:Math.sin(time*.0025)*3),s=Math.max(1.35,Math.min(2.1,width/700)),flap=quiet?0:flight?Math.sin(time*.015)*7:(Math.sin(time*.00043)>.25?Math.sin(time*.006)*4:1.2),bankAngle=quiet?0:flight?Math.sin(Math.min(1,(time-flight.started)/flight.duration)*Math.PI)*-.13:Math.sin(time*.0007)*.035;canvas.dataset.eagleFlight=flight?'climbing':Math.sin(time*.00043)>.25?'flapping':'gliding';ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(bankAngle);ctx.scale(s,s);polygon(ctx,[[-25,-4-flap],[-16,-10-flap],[-4,-3],[5,0],[-3,5],[-16,1],[-26,4-flap]],'#594639');for(let i=0;i<6;i++)box(ctx,-27+i*3,-2-flap+i*.55,3,8-i*.6,i%2?'#7b6250':'#4d4037');polygon(ctx,[[1,0],[13,-9-flap*.7],[26,-14-flap],[25,-5-flap],[17,1],[4,7]],'#6d5441');for(let i=0;i<4;i++)box(ctx,15+i*3,-10-flap+i,2,8,'#9b7a56');ellipse(ctx,0,3,10,7,'#69503c');polygon(ctx,[[-8,5],[-18,11],[-11,14],[-3,9]],'#f1ecd9');box(ctx,4,-7,12,10,'#f7f0df');box(ctx,7,-9,6,3,'#fff9eb');box(ctx,14,-4,8,3,'#e9b94e');polygon(ctx,[[19,-1],[16,3],[16,-2]],'#d39a39');box(ctx,12,-6,2,2,'#172b3b');box(ctx,2,9,2,5,'#d5a43e');box(ctx,5,12,4,2,'#d5a43e');if(flight){box(ctx,0,15,16,6,C.cream);box(ctx,-2,14,4,8,C.light);box(ctx,14,14,4,8,C.light);box(ctx,7,15,2,6,'#ad7653');}ctx.restore();}

 function resize(){const rect=canvas.getBoundingClientRect();width=Math.max(320,Math.round(rect.width));height=Math.max(320,Math.round(rect.height));dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);canvas.dataset.resolution=width+'x'+height;requestDraw();}
 const observer=new ResizeObserver(resize);observer.observe(canvas);resize();
 function requestDraw(){
  if(active&&!disposed&&frame==null)frame=requestAnimationFrame(draw);
 }
 function draw(time){
  frame=null;
  if(!active||disposed)return;
  // The reduced-motion exterior is static until the image, viewport or stage changes.
  if(!reduced||stage!=='welcome'||flight){
   requestDraw();
   if(time-last<1000/budget.fps-1)return;
  }
  const begin=performance.now(),dt=Math.min((time-last)/1000,.25);last=time;
  if(flight){const f=flight,t=reduced?1:Math.min(1,(time-f.started)/f.duration),e=t*t*(3-2*t);progress=f.from+(f.to-f.from)*e;canvas.dataset.ascent=String(Math.round(t*100));const rank=window.RotundaEngine.rankFor(progress*700+.01),crossed=rank.points>f.lastRank;if(crossed)f.lastRank=rank.points;canvas.dispatchEvent(new CustomEvent('rotunda-ascent',{detail:{points:progress*700,rank,crossed,done:t===1}}));if(t===1){progress=f.to;flight=null;f.resolve();}}
  else progress=reduced?target:progress+(target-progress)*(1-Math.exp(-dt/.35));
  const summitTarget=stage==='finish'&&finishPoints===700?1:0;
  summitReveal=reduced?summitTarget:summitReveal+(summitTarget-summitReveal)*(1-Math.exp(-dt/.22));
  if(Math.abs(summitTarget-summitReveal)<.004)summitReveal=summitTarget;
  eagleX=reduced?.18:eagleX+((flight?.20+flight.power*.30:.18)-eagleX)*(1-Math.exp(-dt/.22));ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;box(ctx,0,0,width,height,'#102635');
  if(stage==='welcome'){if(art.front){exteriorView(art.front,time);}}else roomView(time,reduced);
  budget.sample(performance.now()-begin);canvas.dataset.renderFps=String(budget.fps);canvas.dataset.eagleX=eagleX.toFixed(3);canvas.dataset.cameraProgress=progress.toFixed(3);
 }
 const visibility=()=>{active=!document.hidden;if(active)requestDraw();};document.addEventListener('visibilitychange',visibility);
 return{locationFor,ascend(from,to,points){if(flight)flight.resolve();progress=Math.max(0,from/700);target=Math.min(1,to/700);rewardPoints=points;rewardAt=performance.now();return new Promise(resolve=>{requestDraw();flight={from:progress,to:target,started:performance.now(),...ascentProfile(points),lastRank:window.RotundaEngine.rankFor(from).points,resolve};});},skipAscent(){if(flight){progress=target=flight.to;flight.resolve();flight=null;}},reward(points){rewardPoints=points;rewardAt=performance.now();},setProgress(p){target=Math.max(0,Math.min(1,p));},setStage(s){if(s!=='welcome')loadInterior();requestDraw();stage=s;canvas.dataset.scene=s;},setFinish(points){finishPoints=Math.max(0,Math.min(700,points));canvas.dataset.finishTier=finishPoints>=700?'summit':finishPoints>=580?'gold':finishPoints>=400?'silver':'bronze';},setReduced(value){requestDraw();reduced=value;},dispose(){disposed=true;if(flight)flight.resolve();cancelAnimationFrame(frame);observer.disconnect();document.removeEventListener('visibilitychange',visibility);}};
}
export function createFrameBudget(){let fps=60,average=0,slow=0,fast=0;return{get fps(){return fps;},sample(ms){average=average*.9+Math.max(0,ms)*.1;if(fps===60){slow=average>10?slow+1:Math.max(0,slow-2);if(slow>=30){fps=30;fast=0;}}else{fast=average<6?fast+1:0;if(fast>=180){fps=60;slow=0;}}return fps;}};}

export function ascentProfile(points){const p=Math.max(20,Math.min(100,points));return{duration:340+p*18,power:p/100,particles:Math.round(p/5),color:({20:'#b4c6c2',40:'#8ccec0',60:'#95cbdc',80:'#efc870',100:'#fff0b4'})[p]||'#efc870'};}

const landings=[
 {points:0,id:'floor',name:'Rotunda floor'},
 {points:220,id:'gallery',name:'Upper gallery'},
 {points:460,id:'dome',name:'Dome windows'},
 {points:700,id:'summit',name:'Beneath the fresco'}
];
export function locationFor(points){return landings.findLast(landing=>points>=landing.points)||landings[0];}

function smooth(value){
 const t=Math.max(0,Math.min(1,value));
 return t*t*(3-2*t);
}

export function cameraPose(points){
 const p=Math.max(0,Math.min(700,points))/700;
 const wall=Math.pow(p,.85);
 const gallery=smooth((points-140)/125)*(1-smooth((points-340)/145));
 const center=.84
  -.12*Math.min(1,p*700/120)
  -.08*Math.max(0,Math.min(1,(p*700-120)/180))
  -.41*Math.max(0,(p*700-300)/400);
 return {wall,gallery,center,span:.43+gallery*.1,dome:smooth((points-400)/300)};
}

// Fit both wings on screen, with extra sky and grounds for the welcome controls.
export function exteriorFrame(width,height,imageWidth=460,imageHeight=235){
 const scale=Math.min(width/(imageWidth*.84),height*.88/imageHeight);
 const w=Math.round(imageWidth*scale),h=Math.round(imageHeight*scale);
 const x=Math.floor((width-w)/2);
 const y=Math.round((height-h)*(width<height?.15:.27));
 return {x,y,w,h};
}
