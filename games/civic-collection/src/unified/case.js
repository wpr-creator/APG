import {refineFigure,installMounts} from './sculpt.js';
import {
  CanvasTexture, AgXToneMapping, AmbientLight, Box3, Color, DirectionalLight, Group, HemisphereLight,
  Mesh, MeshBasicMaterial, MeshPhysicalMaterial, OrthographicCamera, Plane, PlaneGeometry,
  PMREMGenerator, Quaternion, Raycaster, Scene, ShaderMaterial, SpotLight,
  SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildInstalledArt, changeFinish, finishColor, playMotion, previewArt, resetMotion } from './installed-art.js';
import frame from './camera.json';
import catalog from './catalog.json';

const display=document.querySelector('#case');
const label=document.querySelector('#label');
const back=document.querySelector('#return');
const play=document.querySelector('#play');
const status=document.querySelector('#status');
const chooser=document.querySelector('#chooser');
const all=document.querySelector('#all');
const overview=document.querySelector('#overview');
const bayButtons=[...document.querySelectorAll('#bays button')];
const options=document.querySelector('#finishes');
const rule=document.querySelector('#finish-rule');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const yUp=([x,y,z])=>new Vector3(x,z,-y);
const originalEye=yUp(frame.camera);
const target=yUp(frame.cameraTarget);
originalEye.y-=.24;
target.y-=.24;
const clamp=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
const levels=[1,.115,1,.24,.24,.24].map(value=>({value}));
const dark=.115;
let activeBay=2;
const titleFor=(bay)=>'Unit '+bay;
async function modelBytes(){
  const response=await fetch(new URL('assets/exhibit.glb.gz',import.meta.url));
  if(!response.ok) throw new Error('Model unavailable');
  const bytes=await response.arrayBuffer();
  if(new Uint8Array(bytes)[0]!==31)return bytes;
  return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
const glassShader=(bay)=>new ShaderMaterial({
  uniforms:{centerX:{value:frame.centers[bay-1]},halfWidth:{value:frame.widths[bay-1]*.5},lamp:{value:levels[bay]}},
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 glassPoint;
    void main(){glassPoint=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 glassPoint;
    uniform float centerX;
    uniform float halfWidth;
    uniform float lamp;
    void main(){
      float u=(glassPoint.x-centerX)/halfWidth;
      float v=(glassPoint.y-.58)/3.55;
      float w=u+.22*(v-.55);
      float streak=exp(-pow((w+.87)/.07,2.));
      float soft=exp(-pow((w+.76)/.19,2.))*smoothstep(.67,.98,v);
      gl_FragColor=vec4(.78,.89,.91,.009+lamp*(streak*.063+soft*.100));
    }`,
});
const shadowMaterial=new ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec2 shadowUV;void main(){shadowUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 shadowUV;void main(){
    float r=length((shadowUV-.5)*2.);
    gl_FragColor=vec4(.021,.015,.014,(1.-smoothstep(.25,1.,r))*.57);
  }`,
});

async function run(){
  const renderer=new WebGLRenderer({powerPreference:'high-performance',antialias:true});
  const context=renderer.getContext();
  const info=context.getExtension('WEBGL_debug_renderer_info');
  const software=Boolean(info&&/swiftshader|llvmpipe|software/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL)));
  renderer.setPixelRatio(software?.85:Math.min(devicePixelRatio,1.28));
  renderer.outputColorSpace=SRGBColorSpace;
  renderer.toneMapping=AgXToneMapping;
  renderer.toneMappingExposure=1.08;
  const canvas=renderer.domElement;
  canvas.tabIndex=0;
  canvas.setAttribute('aria-label','3D collection. Drag to look. Click a collectible or choose one from the menu.');
  display.prepend(canvas);
  const scene=new Scene();
  scene.background=new Color('#142122');
  const camera=new OrthographicCamera(-1,1,1,-1,.045,55);
  camera.position.copy(originalEye);camera.lookAt(target);
  const pmrem=new PMREMGenerator(renderer);
  const studio=new RoomEnvironment();
  scene.environment=pmrem.fromScene(studio,.065).texture;
  scene.environmentIntensity=.69;
  studio.dispose();pmrem.dispose();
  scene.add(new HemisphereLight('#f2e9d9','#41585e',1.07));
  scene.add(new AmbientLight('#e8ecee',.16));
  const key=new DirectionalLight('#fff3e1',1.08);key.position.set(-.56,2.8,2.1);scene.add(key);
  const edge=new DirectionalLight('#d2e9ed',.61);edge.position.set(.71,2.39,-.72);scene.add(edge);
  const inspectionLight=new DirectionalLight('#fff3df',0);
  inspectionLight.position.set(-.47,3.1,3.6);scene.add(inspectionLight);
  const spots=[null];
  for (const bay of [1,2,3,4,5]) {
    const spot=new SpotLight('#ffd2a9',0,8,.78,.71,2);
    const x=frame.centers[bay-1];
    spot.position.set(x,4.00,.46);spot.target.position.set(x,1.46,-.40);
    scene.add(spot,spot.target);
    spots[bay]=spot;
  }
  const loaded=await new GLTFLoader().parseAsync(await modelBytes(),'');
  const sources=new Map();
  loaded.scene.traverse(object=>{
    if(object.userData.specimen)sources.set(object.userData.specimen,object);
  });
  for(const obj of sources.values())obj.removeFromParent();
  function shadeByBay(mat,zone) {
    mat.onBeforeCompile=shader=>{
      shader.uniforms.bayBrightness=levels[zone];
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',
        '#include <common>\nuniform float bayBrightness;');
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
        'outgoingLight *= bayBrightness;\n#include <opaque_fragment>');
    };
    return mat;
  }
  const stageFinishes=new Map();
  loaded.scene.traverse(object=>{
    if(!object.isMesh)return;
    const name=object.name.toLowerCase().replace(/[^a-z]/g,'');
    const baked=/^Baked display zone (\d)/.exec(object.material.name);
    const zone=Number(object.userData.zone||0);
    if(baked){
      const tex=object.material.map||object.material.emissiveMap;
      if(!tex)throw new Error('The continuous cabinet atlas is missing.');
      object.material=shadeByBay(new MeshBasicMaterial({map:tex}),Number(baked[1]));
      return;
    }
    if(object.userData.case_glass){object.material=glassShader(zone);object.renderOrder=15;return;}
    if(zone){
      const id=object.material.id+':'+zone;
      if(!stageFinishes.has(id))stageFinishes.set(id,shadeByBay(object.material.clone(),zone));
      object.material=stageFinishes.get(id);
    }
  });
  scene.add(loaded.scene);
  // The future bays share the cabinet lighting and keep their shelves empty.
  for (const bay of [3,4,5]) {
    const panel=document.createElement('canvas');
    panel.width=768;
    panel.height=1152;
    const ctx=panel.getContext('2d');
    const glow=ctx.createRadialGradient(384,320,20,384,320,700);
    glow.addColorStop(0,'#48716d');
    glow.addColorStop(1,'#09171c');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,768,1152);
    ctx.strokeStyle='#a68756';
    ctx.lineWidth=3;
    ctx.strokeRect(36,36,696,1080);
    ctx.strokeRect(45,45,678,1062);
    ctx.fillStyle='#f6d69d';
    ctx.textAlign='center';
    ctx.font='180px Georgia';
    ctx.fillText(['III','IV','V'][bay-3],384,433);
    ctx.font='40px Georgia';
    const lines=[['Civil Liberties','& Civil Rights'],['American Political','Ideologies & Beliefs'],['Political','Participation']][bay-3];
    lines.forEach((line,i)=>ctx.fillText(line,384,548+i*55));
    const map=new CanvasTexture(panel);
    map.colorSpace=SRGBColorSpace;
    const plaque=new Mesh(new PlaneGeometry(frame.widths[bay-1]-.21,3.46),
      shadeByBay(new MeshBasicMaterial({map}),bay));
    plaque.position.set(frame.centers[bay-1],2.33,-.82);
    scene.add(plaque);
  }
  installMounts(scene,catalog,shadeByBay);
  for(const source of sources.values())refineFigure(source);
  const items=new Map();
  const choices=[...catalog];
  for(const [slot,entry] of choices.entries()){
    const source=sources.get(entry.id);
    if(!source)throw new Error('Missing specimen '+entry.id);
    const root=new Group();
    root.position.fromArray(entry.position);
    const yaw=entry.pose[3]*Math.PI/180;
    const size=new Box3().setFromObject(source).getSize(new Vector3());
    const shadow=new Mesh(new PlaneGeometry(Math.max(.085,size.x*entry.scale*1.13),Math.max(.064,size.z*entry.scale*1.22)),shadowMaterial);
    shadow.rotation.x=-Math.PI/2;
    shadow.position.copy(root.position).add(new Vector3(0,.0013,0));
    shadow.renderOrder=1;
    scene.add(shadow,root);
    items.set(entry.id,{entry,slot,root,source,shadow,finish:'painted',size,yaw});
  }
  const gallery=await buildInstalledArt(scene,items,sources,levels,software);
  let mode='case',picked=null,animation=null,allUnlocked=false,angle=0,pitch=0,zoom=1,view=0,approach=1,pointer=null;
  const inspection=new Group();scene.add(inspection);
  const ray=new Raycaster();
  const center=new Vector3();
  const poseToken=crypto.randomUUID ? crypto.randomUUID() : String(performance.timeOrigin);
  display.dataset.scene=poseToken;
  const anchors=frame.centers.map(x=>new Vector3(x,.045,1.158));
  const front=new Plane(new Vector3(0,0,1),-frame.glassDepth);
  const worldPoint=new Vector3();
  const screenPoint=new Vector3();
  function fillChoices(){
    chooser.disabled=activeBay>2;
    if(chooser.disabled){
      chooser.replaceChildren(new Option('Unit '+activeBay+' · Coming soon',''));
      return;
    }
    chooser.replaceChildren(new Option('Find a Unit '+activeBay+' collectible',''));
    for(const tier of ['Showpiece','Standard','Miniature']){
      const g=document.createElement('optgroup');
      g.label=tier+'s';
      chooser.append(g);
      for(const {entry} of items.values()){
        if(entry.bay!==activeBay||entry.museumTier!==tier)continue;
        const option=new Option(entry.name+(canLift(items.get(entry.id))?'':' · locked'),entry.id);
        g.append(option);
      }
    }
  }
  function selectBay(bay){
    if(mode!=='case'||(bay<1||bay>5))return;
    activeBay=bay;
    if(approach>1){
      view=frame.centers[bay-1];
      aim();
    }
    display.dataset.bay=String(bay);
    for(const b of bayButtons)b.setAttribute('aria-pressed',String(Number(b.dataset.bay)===bay));
    fillChoices();
  }
  const canLift=item=>item.entry.earned||allUnlocked;
  const available=(item,v)=>canLift(item)&&(v.earned||allUnlocked);
  function setMode(value){mode=value;display.dataset.mode=value;}
  function touchLabel(item){
    const entry=item.entry;
    document.querySelector('#tier').textContent=titleFor(entry.bay)+' · '+entry.museumTier;
    document.querySelector('#title').textContent=entry.name;
    document.querySelector('#state').textContent=(canLift(item)?'Demo earned':'Demo locked')+' · '+entry.edition;
    document.querySelector('#requirement').textContent=entry.achievement;
    const detail=document.querySelector('#detail');
    detail.textContent=entry.description||'';detail.hidden=!entry.description;
    const link=document.querySelector('#activity');
    if(entry.url)link.href=entry.url;
    link.hidden=!entry.url;
    document.querySelector('#legend').hidden=!canLift(item);
    play.hidden=!canLift(item)||!item.motions?.length;
    play.textContent=item.motions?.some(v=>v.kind==='head')?'Play bobble':'Play motion';
    back.textContent=canLift(item)?'Put back':'Close label';
    rule.hidden=true;
    options.replaceChildren();
    options.hidden=entry.variants.length===0;
    for(const v of [{name:entry.edition,palette:'painted',requirement:'Standard finish',earned:true},...entry.variants]){
      const b=document.createElement('button');
      b.type='button';b.textContent=v.name;b.style.setProperty('--sample',finishColor(v.palette));
      b.dataset.finish=v.palette;
      b.setAttribute('aria-pressed',String(item.finish===v.palette));
      b.setAttribute('aria-label',v.name+(available(item,v)?'':' · locked'));
      b.addEventListener('click',()=>{
        rule.hidden=false;
        rule.textContent=(available(item,v)?'':'Locked. ')+v.requirement;
        if(!available(item,v)||mode!=='inspect')return;
        item.finish=v.palette;
        changeFinish(item,item.finish);gallery.setFinish(item.slot,item.finish);
        if((v.artId || item.entry.id)!==item.shownArt){
          const old=item.shape;
          const placement={parent:old.parent,position:old.position.clone(),quaternion:old.quaternion.clone(),scale:old.scale.clone()};
          resetMotion(item);
          old.removeFromParent();
          old.traverse(o=>{if(o.isMesh)o.material.dispose();});
          const artId=v.artId||item.entry.id;
          const newShape=previewArt(sources.get(artId),item.entry.scale,item);
          placement.parent.add(newShape);
          newShape.position.copy(placement.position);newShape.quaternion.copy(placement.quaternion);
          newShape.scale.copy(placement.scale);
          item.shownArt=artId;
          if(!v.artId)changeFinish(item,item.finish);
        }
        if(v.progress)rule.textContent+=' '+v.progress;
        display.dataset.finish=item.finish;
        for(const bb of options.children)bb.setAttribute('aria-pressed',String(bb===b));
      });
      options.append(b);
    }
    label.hidden=false;
  }
  function animate(object,to,toQ,size,done){
    animation={object,to,toQ,size,done,start:performance.now(),ms:reduced.matches?1:510,
      at:object.position.clone(),oldQ:object.quaternion.clone(),scale:object.scale.clone()};
  }
  function select(id){
    if(mode!=='case'||!items.has(id))return;
    const item=items.get(id);
    if(item.entry.bay!==activeBay){selectBay(item.entry.bay);return;}
    picked=item;
    display.dataset.item=id;display.dataset.finish=item.finish;
    if(!canLift(item)){
      touchLabel(item);setMode('locked');back.focus({preventScroll:true});return;
    }
    angle=0;pitch=0;zoom=1;
    gallery.gate.value=item.slot;
    item.shadow.visible=false;
    const selectedEdition=item.entry.variants.find(v=>v.palette===item.finish);
    item.shownArt=selectedEdition?.artId||item.entry.id;
    const shape=previewArt(sources.get(item.shownArt),item.entry.scale,item);
    if(!selectedEdition?.artId)changeFinish(item,item.finish);
    const yaw=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),item.yaw);
    shape.quaternion.copy(yaw);
    const worldHeight=Math.min(4.38,(camera.top-camera.bottom)*.49)/Math.max(item.size.y,item.size.x*.79,.01);
    const offset=new Vector3(0,-item.size.y*worldHeight*.50,0);
    const direction=camera.getWorldDirection(new Vector3());
    const side=direction.clone().cross(new Vector3(0,1,0)).normalize();
    center.copy(camera.position).addScaledVector(direction,8.60).addScaledVector(side,-(camera.right-camera.left)*.185);
    inspection.position.copy(center);inspection.rotation.set(0,0,0);inspection.scale.setScalar(1);
    inspection.updateMatrixWorld(true);inspection.attach(shape);
    animate(shape,offset,new Quaternion(),new Vector3().setScalar(worldHeight),()=>{
      setMode('inspect');back.disabled=false;play.disabled=false;canvas.focus({preventScroll:true});
    });
    touchLabel(item);
    setMode('lift');back.disabled=true;play.disabled=true;
  }
  function close(){
    if(mode==='locked'){
      picked=null;delete display.dataset.item;label.hidden=true;setMode('case');canvas.focus();return;
    }
    if(mode!=='inspect'||!picked)return;
    const item=picked;
    resetMotion(item);
    item.root.attach(item.shape);
    setMode('return');label.hidden=true;
    const yaw=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),item.yaw);
    animate(item.shape,new Vector3(),yaw,new Vector3().setScalar(item.entry.scale),()=>{
      item.shape.removeFromParent();item.shape.traverse(o=>{if(o.isMesh)o.material.dispose();});
      item.shape=null;item.motions=null;item.shadow.visible=true;gallery.gate.value=-1;
      picked=null;delete display.dataset.item;delete display.dataset.finish;setMode('case');canvas.focus({preventScroll:true});
    });
  }
  function turn(dx,dy){
    angle+=dx;pitch=clamp(pitch+dy,-1.75,1.75);
    inspection.rotation.set(pitch,angle,0,'YXZ');
  }
  let viewport={width:1,height:1};
  function placeAnchors(){
    const rect=canvas.getBoundingClientRect();
    for(const button of bayButtons){
      const bay=Number(button.dataset.bay);
      screenPoint.copy(anchors[bay-1]).project(camera);
      button.style.left=((screenPoint.x+1)*.5*rect.width)+'px';
      button.style.top=((1-screenPoint.y)*.5*rect.height)+'px';
    }
    display.dataset.baysInView=String(frame.bounds.slice(0,-1).filter((left,i)=>{
      const right=frame.bounds[i+1];
      const a=new Vector3(left+.11,2.4,frame.glassDepth).project(camera);
      const b=new Vector3(right-.11,2.4,frame.glassDepth).project(camera);
      return b.x>-.99 && a.x<.99;
    }).length);
  }
  function aim(){
    view=clamp(view,-7*(1-1/approach),7*(1-1/approach));
    const shift=new Vector3(view,0,0);
    camera.position.copy(originalEye).add(shift);
    camera.lookAt(target.clone().add(shift));
    const w=Math.max(14.2,5.15*viewport.width/viewport.height)/approach;
    const h=w*viewport.height/Math.max(1,viewport.width);
    camera.left=-w*.5;camera.right=w*.5;camera.top=h*.5;camera.bottom=-h*.5;
    camera.updateProjectionMatrix();camera.updateMatrixWorld();
    placeAnchors();
  }
  for(const button of bayButtons)button.addEventListener('click',()=>selectBay(Number(button.dataset.bay)));
  overview.addEventListener('click',event=>{
    event.preventDefault();
    if(mode!=='case')return;
    view=0;approach=1;aim();canvas.focus({preventScroll:true});
  });
  back.addEventListener('click',close);
  play.addEventListener('click',()=>{if(mode==='inspect'&&picked)picked.motionStart=performance.now();});
  chooser.addEventListener('change',()=>{select(chooser.value);chooser.value='';});
  all.addEventListener('click',()=>{
    allUnlocked=!allUnlocked;gallery.unlocks.value=Number(allUnlocked);
    all.textContent=allUnlocked?'Restore mixed demo progress':'Show all demo unlocks';
    all.setAttribute('aria-pressed',String(allUnlocked));
    fillChoices();
    for(const item of items.values()){
      if(item.entry.variants.some(v=>v.palette===item.finish&&!available(item,v))){
        item.finish='painted';gallery.setFinish(item.slot,item.finish);
      }
    }
  });
  addEventListener('keydown',e=>{
    if (e.code==='Escape'){close();return;}
    if (e.target instanceof HTMLSelectElement)return;
    if (mode==='case'){
      if(/^Digit[1-5]$/.test(e.code))selectBay(Number(e.code.slice(-1)));
      if(['ArrowLeft','ArrowRight'].includes(e.code)){view=clamp(view+(e.code==='ArrowLeft'?-.085:.085),-7*(1-1/approach),7*(1-1/approach));aim();}
      if(['KeyW','KeyS'].includes(e.code)){approach=clamp(approach+(e.code==='KeyW'?.04:-.04),1,2.6);aim();}
    }
    if(mode==='inspect'){
      if(['ArrowLeft','ArrowRight'].includes(e.code)){e.preventDefault();turn(e.code==='ArrowLeft'?-.27:.27,0);}
      if(['ArrowUp','ArrowDown'].includes(e.code)){e.preventDefault();turn(0,e.code==='ArrowUp'?-.19:.19);}
    }
  });
  canvas.addEventListener('pointerdown',e=>{
    if((mode!=='case'&&mode!=='inspect')||e.button>0)return;
    pointer={x:e.clientX,y:e.clientY,n:0,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);canvas.focus({preventScroll:true});
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointer||e.pointerId!==pointer.id)return;
    const dx=e.clientX-pointer.x;
    const dy=e.clientY-pointer.y;
    pointer.n+=Math.hypot(dx,dy);pointer.x=e.clientX;pointer.y=e.clientY;
    if(mode==='inspect')turn(dx*.010,dy*.010);
    if(mode==='case'){view=clamp(view-dx*.008,-7*(1-1/approach),7*(1-1/approach));aim();}
  });
  canvas.addEventListener('pointerup',e=>{
    if(mode==='case'&&pointer?.id===e.pointerId&&pointer.n<6){
      const rect=canvas.getBoundingClientRect();
      ray.setFromCamera(new Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2),camera);
      const hit=ray.intersectObjects(gallery.targets,false)[0];
      if(hit?.face){
        const id=hit.object.geometry.attributes.itemState.getX(hit.face.a);
        if(choices[id])select(choices[id].id);
      }else if(ray.ray.intersectPlane(front,worldPoint)&&worldPoint.y>.50&&worldPoint.y<4.10){
        const bay=frame.bounds.findIndex((left,i)=>worldPoint.x>=left&&worldPoint.x<frame.bounds[i+1])+1;
        if(bay>=1&&bay<=5)selectBay(bay);
      }
    }
    pointer=null;
  });
  canvas.addEventListener('pointercancel',()=>{pointer=null;});
  canvas.addEventListener('wheel',e=>{
    if(mode==='inspect'){
      e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.00115),.70,1.48);inspection.scale.setScalar(zoom);
    }
    if(mode==='case'){
      e.preventDefault();approach=clamp(approach*Math.exp(-e.deltaY*.00080),1,2.6);aim();
    }
  },{passive:false});
  function resize(w,h){
    viewport={width:w,height:h};
    renderer.setSize(w,h,false);
    aim();
  }
  new ResizeObserver(([o])=>resize(o.contentRect.width,o.contentRect.height)).observe(display);
  resize(display.clientWidth,display.clientHeight);
  status.hidden=true;setMode('case');selectBay(2);
  display.dataset.count=String(items.size);
  display.dataset.renderer=software?'software':'hardware';
  let dirty=true;
  const invalidate=()=>{dirty=true;};
  for(const event of ['click','change','keydown','wheel','pointermove','pointerup']){
    window.addEventListener(event,invalidate,true);
  }
  new ResizeObserver(invalidate).observe(display);
  let last=performance.now();
  renderer.setAnimationLoop(now=>{
    const fading=levels.slice(1).some((level,i)=>Math.abs(level.value-(activeBay===i+1?1:dark))>.001);
    if(!dirty&&!animation&&!fading&&picked?.motionStart==null){
      last=now;
      return;
    }
    dirty=false;
    const mix=1-Math.exp(-Math.max(0,now-last)/141);
    last=now;
    for(const bay of [1,2,3,4,5]) {
      const destination=bay===activeBay?1:dark;
      levels[bay].value+=(destination-levels[bay].value)*mix;
      spots[bay].intensity=levels[bay].value*1.50;
    }
    display.dataset.lights=[1,2,3,4,5].map(bay=>levels[bay].value.toFixed(3)).join(',');
    if(animation){
      const t=clamp((now-animation.start)/animation.ms,0,1);
      const u=t*t*(3-2*t);
      animation.object.position.lerpVectors(animation.at,animation.to,u);
      animation.object.quaternion.slerpQuaternions(animation.oldQ,animation.toQ,u);
      animation.object.scale.lerpVectors(animation.scale,animation.size,u);
      if(t===1){const done=animation.done;animation=null;done();}
    }
    playMotion(picked,now);
    inspectionLight.intensity=(mode==='inspect'||mode==='lift')?.85:0;
    renderer.render(scene,camera);
    display.dataset.rotation=angle.toFixed(3);
    display.dataset.zoom=zoom.toFixed(2);
    display.dataset.motion=String(picked?.motionStart!=null);
    display.dataset.triangles=String(renderer.info.render.triangles);
    display.dataset.draws=String(renderer.info.render.calls);
  });
}
run().catch(error=>{
  display.dataset.mode='error';
  status.textContent='The local exhibit could not open. It needs WebGL 2.';
  console.error(error);
});
