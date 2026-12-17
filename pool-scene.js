import * as THREE from './assets/reflecting-pool/three.module.js';
import { Reflector } from './assets/reflecting-pool/Reflector.js';
import { GLTFLoader } from './assets/reflecting-pool/GLTFLoader.js';
export function createPoolScene(canvas){
 const scene=new THREE.Scene();scene.background=new THREE.Color('#9c9dba');scene.fog=new THREE.FogExp2('#ada6b8',.0036);
 const sky=new THREE.Mesh(new THREE.SphereGeometry(200,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 v;void main(){float h=normalize(v).y;vec3 low=vec3(.98,.69,.50);vec3 mid=vec3(.63,.54,.72);vec3 high=vec3(.19,.29,.49);vec3 c=mix(low,mid,smoothstep(-.03,.22,h));c=mix(c,high,smoothstep(.18,.88,h));float glow=pow(max(0.,dot(normalize(v),normalize(vec3(-.34,.08,-1.)))),18.);c+=vec3(.15,.055,.012)*glow;vec3 ray=normalize(v);float az=atan(ray.x,-ray.z); float strands=sin(h*104.+sin(az*5.3)*2.8+sin(az*11.7+h*13.)*.8); float wisps=smoothstep(.31,.92,strands)*smoothstep(.0,.095,h)*(1.-smoothstep(.16,.42,h)); float gap=smoothstep(-.68,.75,sin(az*8.9+h*25.)); c=mix(c,vec3(.87,.68,.73),wisps*gap*.23); gl_FragColor=vec4(c,1.);}'}));scene.add(sky);
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:Boolean(navigator.gpu)});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;canvas.dataset.scenery='memorial-and-pool';
 const camera=new THREE.PerspectiveCamera(36,1,.1,300);camera.position.set(0,3,31);camera.lookAt(0,5.6,-75);
 const sun=new THREE.DirectionalLight('#ffd1a0',1.65);sun.position.set(-37,23,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-80,far:180});sun.shadow.bias=-.0004;sun.shadow.normalBias=.055;sun.shadow.radius=3;sun.target.position.set(0,0,-35);
 const skyFill=new THREE.HemisphereLight('#afc5f5','#4b6373',.76);
 scene.add(sun,sun.target,skyFill);
 const gradient=new THREE.DataTexture(new Uint8Array([35,81,155,245]),4,1,THREE.RedFormat);gradient.needsUpdate=true;gradient.minFilter=gradient.magFilter=THREE.NearestFilter;
 const mat=c=>new THREE.MeshToonMaterial({color:c,gradientMap:gradient});const stone=new THREE.MeshToonMaterial({color:'#f2d7a1',emissive:'#c78e3c',emissiveIntensity:.32,gradientMap:gradient}),grass=mat('#758868'),path=mat('#d0c8b7'),trunk=mat('#6d6256');
 function mesh(g,m,x,y,z){const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.receiveShadow=true;scene.add(a);return a;}
 function box(w,h,d,m,x,y,z){return mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z);}
 // Shared scale: pool 2,029 × 167 ft; monument 555 ft high, 55 ft across its base.
 const poolLength=110,poolWidth=poolLength*167/2029,monumentHeight=poolLength*555/2029;
 const baseWidth=monumentHeight*55/555,topWidth=baseWidth*.627,pyramidHeight=monumentHeight*55/555,shaftHeight=monumentHeight-pyramidHeight;
 box(230,.8,210,grass,0,-.7,-55);box(poolWidth+8.4,.15,130,path,0,-.18,-35);box(poolWidth+1,.22,112,stone,0,-.12,-36);
 const shader={uniforms:THREE.UniformsUtils.clone(Reflector.ReflectorShader.uniforms),vertexShader:Reflector.ReflectorShader.vertexShader.replace('varying vec4 vUv;','varying vec4 vUv; varying vec2 surfaceUv;').replace('vUv = textureMatrix','surfaceUv = uv; vUv = textureMatrix'),fragmentShader:Reflector.ReflectorShader.fragmentShader.replace('uniform vec3 color;',`uniform vec3 color; uniform float time; varying vec2 surfaceUv;
  float speck(vec2 p) {
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float moldNoise(vec2 p) {
    vec2 cell=floor(p), f=fract(p);
    f=f*f*(3.0-2.0*f);
    return mix(mix(speck(cell),speck(cell+vec2(1,0)),f.x),
               mix(speck(cell+vec2(0,1)),speck(cell+vec2(1,1)),f.x),f.y);
  }`).replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
  vec4 ripple=vUv;float nearWater=pow(1.0-surfaceUv.y,.75);
  float broad=sin(surfaceUv.x*15.0+surfaceUv.y*61.0-time*.42);
  float swell=sin(surfaceUv.x*7.0-surfaceUv.y*33.0+time*.24);
  float cross=sin(surfaceUv.x*37.0-surfaceUv.y*103.0+time*.29);
  float fine=sin(surfaceUv.x*84.0+surfaceUv.y*281.0-time*.61);
  float strength=mix(.00020,.00155,nearWater);
  ripple.x+=(broad*.46+cross*.21+fine*.09+swell*.24)*strength*vUv.w;
  ripple.y+=(sin(surfaceUv.x*24.0+surfaceUv.y*89.0+time*.22)*.55+fine*.12)*strength*.55*vUv.w;
  vec2 reflectedUV=ripple.xy/ripple.w;
  vec2 blur=vec2(.00065,.00023)*nearWater;
  vec4 base=texture2D(tDiffuse,reflectedUV)*.62
    +(texture2D(tDiffuse,reflectedUV+blur)+texture2D(tDiffuse,reflectedUV-blur))*.19;`).replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',`
  vec3 reflected=blendOverlay(base.rgb,color);
  float nearWater2=1.0-surfaceUv.y;
  float glint=pow(max(0.0,sin(surfaceUv.x*57.0+surfaceUv.y*341.0-time*.43)*sin(surfaceUv.y*199.0-surfaceUv.x*29.0+time*.31)),18.0);
  float edge=1.0-smoothstep(.0,.012,min(surfaceUv.x,1.0-surfaceUv.x));
  // Mossy film follows the ripples and collects along the sides.
  float film=smoothstep(.36,.95,broad*.32+swell*.23+cross*.16+fine*.08
    +.72*pow(abs(surfaceUv.x*2.0-1.0),4.0));
  vec3 murk=mix(vec3(.074,.133,.019),vec3(.27,.35,.046),film);
  reflected=mix(reflected*vec3(.61,.85,.24),murk,.39+.15*nearWater2+.24*film);
  float warmLight=exp(-pow((surfaceUv.x-.46)/.27,2.0));
  float lightStreak=sin(surfaceUv.y*188.0+sin(surfaceUv.x*17.0)*1.4-time*.54);
  float rim=smoothstep(.68,.93,lightStreak)*smoothstep(.10,.86,warmLight);
  reflected+=rim*.028*vec3(1.0,.67,.39);
  reflected+=glint*warmLight*.031*vec3(1.0,.64,.38);
  reflected+=glint*nearWater2*.035*vec3(1.0,.87,.72);
  float lightness=dot(reflected,vec3(.2126,.7152,.0722));
  float bands=(floor(lightness*7.0)+smoothstep(.28,.76,fract(lightness*7.0)))/7.0;
  reflected+=vec3(bands-lightness)*.17;
  // Scale the colony pattern to world space so the long pool doesn't stretch it.
  vec2 patchUV=surfaceUv*vec2(6.0,73.0)+vec2(.042*swell,.026*cross);
  float textureDetail=moldNoise(patchUV*18.0);
  float growth=.56*moldNoise(patchUV)+.25*moldNoise(patchUV*3.3)
    +.13*moldNoise(patchUV*8.0)+.06*textureDetail+.11*film;
  float softness=max(.012,fwidth(growth)*.66);
  float cover=smoothstep(.60-softness,.60+softness,growth);
  vec3 mold=mix(vec3(.38,.46,.09),vec3(.036,.082,.012),smoothstep(.60,.698,growth));
  reflected=mix(reflected,mold*(.61+.8*textureDetail),cover*.91);
  reflected*=1.0-edge*.12;
  gl_FragColor=vec4(reflected,1.0);`)};shader.uniforms.time={value:0};
 const reflectionSize=innerWidth>1100?1280:768;
 const water=new Reflector(new THREE.PlaneGeometry(poolWidth,poolLength),{color:0xaab5c0,textureWidth:reflectionSize,textureHeight:reflectionSize,clipBias:.003,shader});water.position.set(0,.03,-36);water.rotation.x=-Math.PI/2;scene.add(water);
 // The monument is a tapered shaft with a four-sided pyramidion.
 const stoneCanvas=document.createElement('canvas');stoneCanvas.width=256;stoneCanvas.height=1024;const sc=stoneCanvas.getContext('2d');sc.fillStyle='#e6d5ad';sc.fillRect(0,0,256,1024);for(let row=0;row<100;row++){sc.fillStyle=row%3===0?'#decca6':'#e9d8b3';sc.fillRect(0,row*10,256,10);sc.strokeStyle='#c9ba9b';sc.globalAlpha=.28;sc.beginPath();sc.moveTo(0,row*10);sc.lineTo(256,row*10);sc.stroke();sc.beginPath();sc.moveTo(row%2?64:128,row*10);sc.lineTo(row%2?64:128,row*10+10);sc.stroke();sc.globalAlpha=1;}const stoneMap=new THREE.CanvasTexture(stoneCanvas);stoneMap.colorSpace=THREE.SRGBColorSpace;const monumentStone=stone.clone();monumentStone.map=stoneMap;
 const shaft=mesh(new THREE.CylinderGeometry(topWidth/Math.SQRT2,baseWidth/Math.SQRT2,shaftHeight,4,1),monumentStone,0,shaftHeight/2,-140);shaft.rotation.y=Math.PI/4;
 const peak=mesh(new THREE.ConeGeometry(topWidth/Math.SQRT2,pyramidHeight,4),stone,0,shaftHeight+pyramidHeight/2,-140);peak.rotation.y=Math.PI/4;box(baseWidth*1.5,.6,baseWidth*1.5,stone,0,.1,-140);
 // WWII Memorial: a low elliptical plaza and Rainbow Pool between the two landmarks.
 const memorialZ=-105,memorialStone=mat('#c6c2b3'),memorialBronze=mat('#667461');
 const plaza=mesh(new THREE.CircleGeometry(1,64),memorialStone,0,-.04,memorialZ);plaza.rotation.x=-Math.PI/2;plaza.scale.set(9.2,6.5,1);
 const rainbowPool=mesh(new THREE.CircleGeometry(1,64),new THREE.MeshStandardMaterial({color:'#9aabba',roughness:.28,metalness:.4}),0,-.015,memorialZ);rainbowPool.rotation.x=-Math.PI/2;rainbowPool.scale.set(6.7,4,1);
 // Four curved groups preserve the central approaches and the pavilion openings.
 for(let quadrant=0;quadrant<4;quadrant++)for(let i=0;i<14;i++){
  const angle=quadrant*Math.PI/2+.16+i*(Math.PI/2-.32)/13;
  const x=Math.cos(angle)*8.7,z=memorialZ+Math.sin(angle)*6;
  const pillar=box(.34,.87,.25,memorialStone,x,.4,z);pillar.rotation.y=-angle;
  const wreath=mesh(new THREE.TorusGeometry(.085,.023,4,10),memorialBronze,x,.57,z+.14);wreath.rotation.y=-angle;
 }
 for(const side of [-1,1]){
  const x=side*9;
  for(const dx of [-.85,.85])for(const dz of [-.58,.58])box(.28,2.1,.28,memorialStone,x+dx,1.0,memorialZ+dz);
  box(2.2,.38,1.6,memorialStone,x,2.17,memorialZ);
  mesh(new THREE.TorusGeometry(.66,.13,4,16,Math.PI),memorialStone,x,1.35,memorialZ+.65);
 }
 // Thin parabolic streams and moving droplets read as distant spray, not tall columns.
 const fountainCurves=[],jetMaterial=new THREE.MeshBasicMaterial({color:'#e5edf1',transparent:true,opacity:.55,depthWrite:false});
 for(const side of [-1,1])for(let i=0;i<12;i++){
  const angle=i*Math.PI*2/12,x=side*4.5,z=memorialZ;
  const from=new THREE.Vector3(x+Math.cos(angle)*.85,.04,z+Math.sin(angle)*.85);
  const to=new THREE.Vector3(x+Math.cos(angle)*.18,.04,z+Math.sin(angle)*.18);
  const top=new THREE.Vector3(x+Math.cos(angle)*.65,2.0+(i%3)*.13,z+Math.sin(angle)*.65);
  const curve=new THREE.QuadraticBezierCurve3(from,top,to);fountainCurves.push(curve);
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.025,3,false),jetMaterial));
 }
 const sprayGeometry=new THREE.BufferGeometry(),sprayPositions=new Float32Array(288*3);
 sprayGeometry.setAttribute('position',new THREE.BufferAttribute(sprayPositions,3));
 const spray=new THREE.Points(sprayGeometry,new THREE.PointsMaterial({color:'#fff3da',size:.1,transparent:true,opacity:.7,depthWrite:false}));spray.frustumCulled=false;scene.add(spray);
 const drop=new THREE.Vector3();function animateFountains(t){for(let i=0;i<288;i++){fountainCurves[i%24].getPoint((t*.27+i*.618)%1,drop);sprayPositions[i*3]=drop.x;sprayPositions[i*3+1]=drop.y;sprayPositions[i*3+2]=drop.z;}sprayGeometry.attributes.position.needsUpdate=true;}animateFountains(0);
 // A little terrace stone establishes the view from the Lincoln Memorial end.
 box(27,.15,10,path,0,-.18,29);
 const trees=[];let seed=42;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
 // Detailed, seeded foliage keeps the avenue consistent across visits.
 const leafShape=new THREE.Shape();leafShape.moveTo(0,-.5);leafShape.quadraticCurveTo(.43,-.2,.31,.21);leafShape.quadraticCurveTo(.22,.43,0,.58);leafShape.quadraticCurveTo(-.42,.18,0,-.5);
 const leafGeometry=new THREE.ShapeGeometry(leafShape,2);const leafMat=new THREE.MeshToonMaterial({color:'#829e4c',gradientMap:gradient,side:THREE.DoubleSide});
 const dummy=new THREE.Object3D(),tint=new THREE.Color();
 const breezeTime={value:0};
 // Each plant responds to a shared passing breeze, with local flutter and rooted bases.
 function animatePlant(material,kind){
  const code=kind==='leaf'?`vec3 origin=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;
   float phase=origin.x*.17+origin.z*.095;
   float gust=sin(breezeTime*.62+phase)*.65+sin(breezeTime*.23+phase*.43)*.35;
   float flutter=sin(breezeTime*3.1+phase*4.0+position.y*2.0);
   transformed.x += gust*.16+flutter*.025;
   transformed.z += cos(breezeTime*.8+phase)*.075;
   transformed.y += flutter*.018;`:
   `vec3 origin=(modelMatrix*instanceMatrix*vec4(0.0,0.0,0.0,1.0)).xyz;
   float tip=max(position.y,0.0);float phase=origin.x*.24+origin.z*.14;
   float gust=sin(breezeTime*.7+phase)+.35*sin(breezeTime*1.3+phase*.7);
   transformed.x += tip*tip*gust*.28;
   transformed.z += tip*tip*sin(breezeTime*.55+phase)*.12;`;
  const install=shader=>{shader.uniforms.breezeTime=breezeTime;shader.vertexShader='uniform float breezeTime;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+code);};
  material.onBeforeCompile=install;material.customProgramCacheKey=()=>kind+'-breeze-v1';
  const depth=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});depth.onBeforeCompile=install;depth.customProgramCacheKey=()=>kind+'-breeze-depth-v1';return depth;
 }
 const leafDepth=animatePlant(leafMat,'leaf');

 const barkCanvas=document.createElement('canvas');barkCanvas.width=32;barkCanvas.height=128;const bark=barkCanvas.getContext('2d');bark.fillStyle='#9b8d7a';bark.fillRect(0,0,32,128);for(let i=0;i<80;i++){bark.fillStyle=i%3?'#857b6e':'#b1a18b';bark.fillRect(i*7%32,i*19%128,1,i%9+5);}const barkMap=new THREE.CanvasTexture(barkCanvas);barkMap.colorSpace=THREE.SRGBColorSpace;trunk.map=barkMap;
 const trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.4,1,1,7),trunk,612),branchDummy=new THREE.Object3D();let branchCount=0;trunks.castShadow=true;trunks.receiveShadow=true;scene.add(trunks);
 function branch(group,from,to,r){const d=new THREE.Vector3().subVectors(to,from),length=d.length();branchDummy.position.copy(from).add(to).multiplyScalar(.5).add(group.position);branchDummy.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());branchDummy.scale.set(r,length,r);branchDummy.updateMatrix();trunks.setMatrixAt(branchCount++,branchDummy.matrix);}

 for(const side of [-1,1])for(let i=0;i<18;i++){
  const z=15-i*6.8,x=side*(13+rand()*3),profile=i%3,height=6.5+rand()*3.5,spread=profile===0?1.16:profile===1?.83:1.0;
  const group=new THREE.Group();group.position.set(x,0,z);scene.add(group);trees.push(group);
  branch(group,new THREE.Vector3(0,0,0),new THREE.Vector3(.2,height,0),.36);
  const leaves=new THREE.InstancedMesh(leafGeometry,leafMat,1600);leaves.customDepthMaterial=leafDepth;leaves.castShadow=i<9;leaves.receiveShadow=true;group.add(leaves);let index=0;
  for(let j=0;j<8;j++){
   const angle=j*Math.PI*.77;const end=new THREE.Vector3(Math.cos(angle)*3.1*spread,height-1+rand()*3,Math.sin(angle)*2.8*spread);
   branch(group,new THREE.Vector3(0,height*.55,0),end,.13);
   branch(group,end.clone().multiplyScalar(.8),end.clone().add(new THREE.Vector3(.8,1,.4)),.045);
   for(let k=0;k<200;k++){
    const az=rand()*Math.PI*2,rad=Math.sqrt(rand())*2.1*spread;
    dummy.position.set(end.x+Math.cos(az)*rad,end.y+(rand()-.5)*(profile===1?3.0:2.2),end.z+Math.sin(az)*rad);
    dummy.rotation.set(rand()*Math.PI,rand()*Math.PI,rand()*Math.PI);const size=.35+rand()*.45;dummy.scale.set(size*.95,size,size);dummy.updateMatrix();leaves.setMatrixAt(index,dummy.matrix);
    tint.setHSL(.22+rand()*.12,.17+rand()*.20,.19+rand()*.20+(side<0?.035:0));leaves.setColorAt(index++,tint);
   }
  }
 }
 trunks.count=branchCount;trunks.instanceMatrix.needsUpdate=true;canvas.dataset.branchDraws='1';
 // Soft cloud banks, rather than solid floating shapes.
 const cloudCanvas=document.createElement('canvas');cloudCanvas.width=256;cloudCanvas.height=128;const cctx=cloudCanvas.getContext('2d');
 for(let i=0;i<12;i++){const x=35+rand()*185,y=45+rand()*35,r=20+rand()*30,g=cctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(244,202,210,.48)');g.addColorStop(1,'rgba(244,202,210,0)');cctx.fillStyle=g;cctx.fillRect(0,0,256,128);}
 const cloudTexture=new THREE.CanvasTexture(cloudCanvas);const cloudMaterial=new THREE.SpriteMaterial({map:cloudTexture,transparent:true,opacity:.7,depthWrite:false});
 const clouds=[];for(let i=0;i<14;i++){const layer=i%3,material=cloudMaterial.clone();material.color.set(['#f4be9d','#b6a4c9','#8899b3'][layer]);material.opacity=[.65,.48,.35][layer];const c=new THREE.Sprite(material);c.position.set(-110+rand()*200,15+layer*10+rand()*11,-112-rand()*40);c.scale.set(40+rand()*38,5+rand()*5+layer*2,1);c.userData.startX=c.position.x;c.userData.speed=.045+rand()*.04;clouds.push(c);scene.add(c);}
 // Grass is made of individual tapered blades in the foreground.
 const bladeGeometry=new THREE.BufferGeometry();bladeGeometry.setAttribute('position',new THREE.Float32BufferAttribute([-.065,0,0,.065,0,0,-.04,.36,.015,.04,.36,.015,.015,.75,.04],3));bladeGeometry.setIndex([0,1,2,1,3,2,2,3,4]);bladeGeometry.computeVertexNormals();
 const blades=new THREE.InstancedMesh(bladeGeometry,new THREE.MeshToonMaterial({color:'#9daa64',gradientMap:gradient,side:THREE.DoubleSide}),4500);blades.customDepthMaterial=animatePlant(blades.material,'grass');blades.receiveShadow=true;
 for(let i=0;i<4500;i++){const side=rand()<.5?-1:1;dummy.position.set(side*(poolWidth/2+4.5+rand()*20),-.2,24-rand()*68);dummy.rotation.set(0,rand()*6.28,rand()*.25);const size=.35+rand()*.65;dummy.scale.set(size,size,size);dummy.updateMatrix();blades.setMatrixAt(i,dummy.matrix);tint.setHSL(.19+rand()*.05,.25,.35+rand()*.18);blades.setColorAt(i,tint);}scene.add(blades);
 for(let i=0;i<75;i++){const side=rand()<.5?-1:1;mesh(new THREE.IcosahedronGeometry(.08+rand()*.08,0),mat(i%3?'#e7dc9b':'#faf0d7'),side*(poolWidth/2+4.5+rand()*12),.25,18-rand()*25);}
 const dustGeometry=new THREE.BufferGeometry(),points=[];for(let i=0;i<90;i++)points.push((rand()-.5)*65,rand()*12,15-rand()*80);dustGeometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));const dust=new THREE.Points(dustGeometry,new THREE.PointsMaterial({color:'#fff4bf',size:.08,transparent:true,opacity:.5,depthWrite:false}));scene.add(dust);
 // Layered tree silhouettes give the distance foliage detail without heavy geometry.
 const forestCanvas=document.createElement('canvas');forestCanvas.width=256;forestCanvas.height=320;const fc=forestCanvas.getContext('2d');
 fc.strokeStyle='#454d40';fc.lineWidth=10;fc.beginPath();fc.moveTo(128,320);fc.lineTo(125,115);fc.stroke();
 for(let i=0;i<8;i++){const x=55+rand()*145,y=70+rand()*140;fc.lineWidth=4;fc.beginPath();fc.moveTo(126,255);fc.lineTo(x,y);fc.stroke();}
 for(let i=0;i<2000;i++){const angle=rand()*Math.PI*2,r=Math.sqrt(rand());const x=128+Math.cos(angle)*r*115,y=119+Math.sin(angle)*r*106;const light=.17+rand()*.13+(1-x/256)*.05;fc.fillStyle=`hsl(${105+rand()*28},18%,${light*100}%)`;fc.beginPath();fc.ellipse(x,y,2+rand()*6,2+rand()*4,rand()*Math.PI,0,Math.PI*2);fc.fill();}
 const forestTexture=new THREE.CanvasTexture(forestCanvas);forestTexture.colorSpace=THREE.SRGBColorSpace;
 const forestMaterial=new THREE.MeshBasicMaterial({map:forestTexture,alphaTest:.45,side:THREE.DoubleSide,color:'#c6c8b4'});
 const distantTrees=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),forestMaterial,240);
 for(let i=0;i<240;i++){
  const side=i%2?-1:1,back=i>=140;
  let x=back?(rand()-.5)*195:side*(29+rand()*62);if(back&&Math.abs(x)<12)x=(x<0?-1:1)*(12+rand()*8);
  const z=back?-133-rand()*23:5-rand()*145;
  const height=back?5+rand()*4:7+rand()*5;
  dummy.position.set(x,height*.5-.3,z);dummy.rotation.set(0,(rand()-.5)*.25,0);dummy.scale.set(height*(.5+rand()*.55),height,1);dummy.updateMatrix();distantTrees.setMatrixAt(i,dummy.matrix);
  tint.setHSL(.28+rand()*.10,.06,.70+rand()*.23);distantTrees.setColorAt(i,tint);
 }scene.add(distantTrees);
 const shrubs=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),forestMaterial,70);
 for(let i=0;i<70;i++){const side=i%2?-1:1,h=1+rand()*1.3;dummy.position.set(side*(16+rand()*38),h*.5-.2,-90-rand()*38);dummy.rotation.set(0,rand()*.2,0);dummy.scale.set(2+rand()*2,h,1);dummy.updateMatrix();shrubs.setMatrixAt(i,dummy.matrix);}scene.add(shrubs);
 // Limestone joints and a darker waterline anchor the pool to the ground.
 const pavingCanvas=document.createElement('canvas');pavingCanvas.width=128;pavingCanvas.height=256;const pc=pavingCanvas.getContext('2d');pc.fillStyle='#c8c3b7';pc.fillRect(0,0,128,256);for(let row=0;row<4;row++){pc.fillStyle=row%2?'#d2cbbb':'#c6c2b7';pc.fillRect(1,row*64+1,126,62);pc.fillStyle='#aaa99e';pc.fillRect(0,row*64,128,1);pc.fillRect(row%2?32:96,row*64,1,64);}const pavingTexture=new THREE.CanvasTexture(pavingCanvas);pavingTexture.colorSpace=THREE.SRGBColorSpace;pavingTexture.wrapS=pavingTexture.wrapT=THREE.RepeatWrapping;pavingTexture.repeat.set(1,12);
 const paving=new THREE.MeshToonMaterial({map:pavingTexture,color:'#e0d8c8',gradientMap:gradient}),metal=mat('#465752'),wood=mat('#8c8068'),waterline=mat('#696e65');
 for(const side of [-1,1]){
  const walk=mesh(new THREE.PlaneGeometry(3.8,110),paving,side*(poolWidth/2+2.2),-.075,-36);walk.rotation.x=-Math.PI/2;
  box(.11,.12,110,waterline,side*(poolWidth/2+.06),-.015,-36);
  for(let i=0;i<3;i++){
   const bx=side*(poolWidth/2+5.8),z=11-i*25;
   for(const dz of [-.62,.62])box(.55,.50,.09,metal,bx,.18,z+dz);
   for(let slat=0;slat<3;slat++)box(.13,.10,1.65,wood,bx-.2+slat*.18,.49,z);
   box(.10,.48,1.7,wood,bx+side*.29,.75,z);
  }
  for(let i=0;i<4;i++){
   const lx=side*(poolWidth/2+4.7),z=7-i*27;
   box(.10,2.8,.10,metal,lx,1.2,z);box(.24,.12,.24,metal,lx,2.62,z);
   const glass=new THREE.MeshBasicMaterial({color:'#ffe3ae'});box(.19,.30,.19,glass,lx,2.80,z);box(.28,.10,.28,metal,lx,3,z);
  }
 }
 // Low stone edge and a seat establish the near, seated viewpoint.
 const edgeTexture=pavingTexture.clone();edgeTexture.repeat.set(6,1);edgeTexture.needsUpdate=true;const edgeStone=paving.clone();edgeStone.map=edgeTexture;box(poolWidth+3,.5,1.1,edgeStone,0,.1,19.7);box(3,.5,2,stone,-14,.25,23);
 // Facing west, students see the memorial first. Practice faces east across the pool.
 const memorialLight = new THREE.DirectionalLight('#c4cfef',.32);
 memorialLight.position.set(-25,28,20);
 memorialLight.target.position.set(0,6,52);
 scene.add(memorialLight,memorialLight.target);
 const limestone = new THREE.MeshStandardMaterial({color:'#e1d9ca',roughness:.89});
 const shadowStone = new THREE.MeshStandardMaterial({color:'#6c5d55',roughness:.94});
 const inscription = new THREE.MeshStandardMaterial({color:'#b1a18c',roughness:.92});
 const brass = new THREE.MeshBasicMaterial({color:'#ffe4a9'});
 const memorial = new THREE.Group();
 scene.add(memorial);
 const facade = new THREE.Group();
 memorial.add(facade);
 // National Park Service interior proportions, in scene units at 0.20 per foot.
 const chamber = { floor:2.18, width:12, depth:14.8, height:12, entrance:54.20, columnHeight:10 };
 const back = chamber.entrance+chamber.depth;
 const ceiling = chamber.floor+chamber.height;
 const statueZ = back-2.65;
 const pedestalHeight = 2;
 function piece(width, height, depth, material, x, y, z) {
  const block=new THREE.Mesh(new THREE.BoxGeometry(width,height,depth),material);
  block.position.set(x,y,z);facade.add(block);return block;
 }
 for(let step=0;step<14;step++) {
  const height=.14*(step+1);
  piece(34-step*.23,height,18-step*.7,step%2?limestone:inscription,0,height/2,52+step*.32);
 }
 // Fit the artist's scanned study to the chamber, with a shared stone light ramp.
 const statueMaterial = new THREE.MeshToonMaterial({
  color:'#b8a891',gradientMap:gradient,emissive:'#75635b',emissiveIntensity:.04,side:THREE.DoubleSide
 });
 const statueMount = new THREE.Group();
 statueMount.position.set(0,chamber.floor+pedestalHeight+.32,statueZ);
 statueMount.rotation.y=Math.PI;
 memorial.add(statueMount);

 const statueWash = new THREE.SpotLight('#ffe0a9',155,24,.47,.63,2);
 statueWash.position.set(-4.25,8.4,statueZ-7.2);
 statueWash.target.position.set(.4,chamber.floor+4.25,statueZ);
 statueWash.castShadow=true;
 statueWash.shadow.mapSize.set(1024,1024);
 statueWash.shadow.camera.near=.7;
 statueWash.shadow.camera.far=22;
 statueWash.shadow.bias=-.00045;
 statueWash.shadow.normalBias=.025;
 memorial.add(statueWash,statueWash.target);
 new GLTFLoader().load(new URL('./assets/reflecting-pool/seated-lincoln.glb',import.meta.url).href,({scene: sculpture})=>{
  const bounds=new THREE.Box3().setFromObject(sculpture);
  const center=bounds.getCenter(new THREE.Vector3());
  const size=bounds.getSize(new THREE.Vector3());
  sculpture.position.sub(new THREE.Vector3(center.x,bounds.min.y,center.z));
  sculpture.traverse(object=>{
   if(!object.isMesh)return;
   object.material=statueMaterial;
   object.castShadow=true;
   object.receiveShadow=false;
  });
  statueMount.scale.setScalar(3.8/size.y);
  statueMount.add(sculpture);
  canvas.dataset.statue='mesh';
  render();
 });

 const columnGeometry = new THREE.CylinderGeometry(.43,.54,5.8,96,4);
 const vertices = columnGeometry.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),z=vertices.getZ(i),y=vertices.getY(i);
  if(Math.abs(y)>=2.89)continue;
  const groove=1-.062*(.5+.5*Math.cos(Math.atan2(x,z)*20));
  vertices.setXYZ(i,x*groove,y,z*groove);
 }
 columnGeometry.computeVertexNormals();
 for(let index=0;index<12;index++) {
  const x=(index-5.5)*2.29;
  piece(1.20,.14,1.24,inscription,x,2.09,52);
  piece(1.09,.16,1.13,limestone,x,2.20,52);
  const column=new THREE.Mesh(columnGeometry,limestone);
  column.position.set(x,5.12,52);facade.add(column);
  piece(.99,.12,1.02,inscription,x,7.97,52);
  piece(1.15,.20,1.13,limestone,x,8.13,52);
 }
 piece(28.7,.46,14.5,limestone,0,8.42,57.3);
 piece(28.2,.94,14.1,inscription,0,9.05,57.3);
 piece(29,.29,14.8,limestone,0,9.68,57.3);
 piece(26.8,1.35,12.6,limestone,0,10.39,57.3);
 piece(27.1,.23,12.9,inscription,0,11.17,57.3);
 // Interior materials and coffered ceiling frame the statue from inside the chamber.
 const marbleCanvas=document.createElement('canvas');
 marbleCanvas.width=512;marbleCanvas.height=512;
 const mc=marbleCanvas.getContext('2d');
 mc.fillStyle='#ddd5c6';mc.fillRect(0,0,512,512);
 for(let i=0;i<3600;i++){
  const x=rand()*512,y=rand()*512;
  mc.fillStyle=i%2?'#f8f1de18':'#72666a12';
  mc.fillRect(x,y,2+rand()*17,1+rand()*2);
 }
 for(let i=0;i<16;i++){
  const y=i*34-34;
  mc.strokeStyle=i%4?'#90829223':'#a17f6750';
  mc.lineWidth=.5+rand()*2.3;
  mc.beginPath();mc.moveTo(-30,y);
  mc.bezierCurveTo(100,y-49,156,y+92,296,y+28);
  mc.bezierCurveTo(366,y-8,430,y+59,550,y+44);
  mc.stroke();
 }
 const interiorMap=new THREE.CanvasTexture(marbleCanvas);
 interiorMap.colorSpace=THREE.SRGBColorSpace;
 interiorMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const polishedStone=new THREE.MeshToonMaterial({map:interiorMap,color:'#dfcdb5',gradientMap:gradient,emissive:'#4e4356',emissiveIntensity:.11});
 const ceilingStone=mat('#ab9a92');
 const recessedStone=mat('#625369');
 const floorJoint=new THREE.MeshStandardMaterial({color:'#8b7c70',roughness:.9});
 const interior = new THREE.Group();
 memorial.add(interior);
 const chamfers=new Map();
 function inside(w,h,d,material,x,y,z,edge=0){
  let geometry;
  if(edge){
   const key=[w,h,d,edge].join(':');
   geometry=chamfers.get(key);
   if(!geometry){
    const profile=new THREE.Shape();
    const a=w/2-edge,b=h/2-edge;
    profile.moveTo(-a,-b);profile.lineTo(a,-b);profile.lineTo(a,b);profile.lineTo(-a,b);profile.closePath();
    geometry=new THREE.ExtrudeGeometry(profile,{depth:d-2*edge,bevelEnabled:true,bevelSize:edge,bevelThickness:edge,bevelSegments:2,steps:1});
    geometry.translate(0,0,-(d-2*edge)/2);
    chamfers.set(key,geometry);
   }
  }else geometry=new THREE.BoxGeometry(w,h,d);
  const object=new THREE.Mesh(geometry,material);
  object.position.set(x,y,z);
  object.receiveShadow=true;
  interior.add(object);
  return object;
 }
 const sideBayWidth=7.6;
 const hallWidth=chamber.width+2*sideBayWidth;
 const hallMiddle=chamber.entrance+chamber.depth/2;
 inside(hallWidth,.22,chamber.depth,floorJoint,0,chamber.floor-.125,hallMiddle);
 const tileSize=1.36;
 const tile=new THREE.BoxGeometry(tileSize-.016,.08,tileSize-.016);
 const tileColumns=Math.floor(hallWidth/tileSize),tileRows=Math.floor(chamber.depth/tileSize);
 const tiles=new THREE.InstancedMesh(tile,polishedStone,tileColumns*tileRows);
 for(let z=0;z<tileRows;z++)for(let x=0;x<tileColumns;x++){
  dummy.position.set((x-(tileColumns-1)/2)*tileSize,chamber.floor-.04,hallMiddle+(z-(tileRows-1)/2)*tileSize);
  dummy.rotation.set(0,((x+z)%4)*Math.PI/2,0);
  dummy.scale.set(1,1,1);dummy.updateMatrix();tiles.setMatrixAt(z*tileColumns+x,dummy.matrix);
  tint.setScalar(.83+rand()*.16);tiles.setColorAt(z*tileColumns+x,tint);
 }
 tiles.receiveShadow=true;
 interior.add(tiles);

 const ceilingPanel=mat('#d1bca5');
 const ceilingBeam=mat('#5e514f');
 inside(hallWidth,.24,chamber.depth,ceilingPanel,0,ceiling+.12,hallMiddle);
 for(let row=0;row<7;row++){
  const z=chamber.entrance+(row+.5)*chamber.depth/7;
  inside(hallWidth,.22,.17,ceilingBeam,0,ceiling-.16,z,.04);
  for(let col=0;col<5;col++){
   const x=(col-2)*2.4;
   inside(2.22,.11,1.90,ceilingStone,x,ceiling-.04,z,.02);
   inside(1.89,.08,1.61,ceilingPanel,x,ceiling-.104,z,.018);
  }
 }
 for(let axis=-3;axis<=3;axis++)inside(.18,.22,chamber.depth,ceilingBeam,axis*2.04,ceiling-.16,hallMiddle,.035);

 // Broad limestone wall with stone courses. The figure stands out from an open wall.
 inside(hallWidth,chamber.height+.06,.28,polishedStone,0,chamber.floor+chamber.height/2,back+.14);
 for(let course=1;course<8;course++){
  const y=chamber.floor+course*1.48;
  inside(hallWidth,.019,.016,ceilingStone,0,y,back-.012);
  for(let joint=-3;joint<=3;joint++){
   const x=joint*3.8+(course%2)*1.9;
   if(Math.abs(x)<hallWidth/2-.01)inside(.018,1.47,.018,ceilingStone,x,y-.74,back-.013);
  }
 }
 inside(3.48,.19,3.68,ceilingStone,0,chamber.floor+.095,statueZ,.04);
 inside(3.20,pedestalHeight-.32,3.4,polishedStone,0,chamber.floor+pedestalHeight/2,statueZ,.07);
 inside(3.48,.25,3.68,inscription,0,chamber.floor+pedestalHeight-.115,statueZ,.045);
 inside(3.23,.32,3.4,limestone,0,chamber.floor+pedestalHeight+.16,statueZ,.035);

 const dedication=document.createElement('canvas');
 dedication.width=1024;dedication.height=384;
 const lettering=dedication.getContext('2d');
 lettering.font='600 43px Georgia, serif';
 lettering.textAlign='center';
 const dedicationLines=['IN THIS TEMPLE','AS IN THE HEARTS OF THE PEOPLE','FOR WHOM HE SAVED THE UNION','THE MEMORY OF ABRAHAM LINCOLN','IS ENSHRINED FOREVER'];
 for(let i=0;i<dedicationLines.length;i++){
  lettering.fillStyle='#fff3d488';lettering.fillText(dedicationLines[i],513,65+i*60);
  lettering.fillStyle='#60534a';lettering.fillText(dedicationLines[i],512,64+i*60);
 }
 const dedicationMap=new THREE.CanvasTexture(dedication);
 dedicationMap.colorSpace=THREE.SRGBColorSpace;
 const engraved=new THREE.Mesh(new THREE.PlaneGeometry(5.8,2.18),new THREE.MeshBasicMaterial({map:dedicationMap,transparent:true,depthWrite:false}));
 engraved.rotation.y=Math.PI;engraved.position.set(0,10.35,back-.045);interior.add(engraved);

 const ionicShaftHeight=chamber.columnHeight-1.05;
 const ionicShaft=new THREE.CylinderGeometry(.40,.55,ionicShaftHeight,120,9);
 const ionicVertices=ionicShaft.attributes.position;
 for(let i=0;i<ionicVertices.count;i++){
  const x=ionicVertices.getX(i),z=ionicVertices.getZ(i),y=ionicVertices.getY(i);
  if(Math.abs(y)>ionicShaftHeight/2-.01)continue;
  const flute=1-.053*(.5+.5*Math.cos(Math.atan2(x,z)*24));
  ionicVertices.setXYZ(i,x*flute,y,z*flute);
 }
 ionicShaft.computeVertexNormals();
 const baseMolding=new THREE.LatheGeometry([
  new THREE.Vector2(.69,0),new THREE.Vector2(.69,.10),new THREE.Vector2(.62,.16),
  new THREE.Vector2(.57,.23),new THREE.Vector2(.60,.29),new THREE.Vector2(.55,.36)
 ],48);
 const scrollGeometry=new THREE.TorusGeometry(.165,.046,10,22);
 for(const side of [-1,1]){
  inside(.3,chamber.height,chamber.depth,polishedStone,side*hallWidth/2,chamber.floor+chamber.height/2,hallMiddle);
  inside(1.57,.5,chamber.depth,ceilingStone,side*chamber.width/2,chamber.floor+chamber.columnHeight+.33,hallMiddle,.08);
  for(let j=0;j<4;j++){
   const x=side*chamber.width/2,z=chamber.entrance+2.1+j*3.25;
   inside(1.36,.17,1.36,ceilingStone,x,chamber.floor+.085,z,.035);
   const molding=new THREE.Mesh(baseMolding,polishedStone);
   molding.position.set(x,chamber.floor+.17,z);interior.add(molding);
   const support=new THREE.Mesh(ionicShaft,polishedStone);
   support.position.set(x,chamber.floor+.53+ionicShaftHeight/2,z);
   support.castShadow=true;support.receiveShadow=true;interior.add(support);
   const capY=chamber.floor+chamber.columnHeight-.25;
   inside(1.34,.25,.98,polishedStone,x,capY,z,.045);
   inside(1.44,.14,1.10,ceilingStone,x,capY+.19,z,.025);
   for(const end of [-1,1])for(const flank of [-1,1]){
    const curve=new THREE.Mesh(scrollGeometry,polishedStone);
    curve.position.set(x+end*.47,capY-.06,z+flank*.46);interior.add(curve);
   }
  }
 }
 const chamberFill=new THREE.PointLight('#a6b9eb',12,21,2);
 chamberFill.position.set(0,10,chamber.entrance+4);
 interior.add(chamberFill);

 // Fine joints and warm pin lights keep the lower terrace legible at dusk.
 const terraceMap = pavingTexture.clone();
 terraceMap.repeat.set(7,8);terraceMap.needsUpdate=true;
 const terrace = new THREE.MeshStandardMaterial({color:'#bcb1a4',map:terraceMap,roughness:.93});
 const plazaPath = box(32,.12,33,terrace,0,-.15,36.5);
 box(142,.4,60,grass,0,-.5,62);
 const memorialTrees = new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),forestMaterial,32);
 for(let i=0;i<32;i++){
  const side=i%2?-1:1;
  const height=5+rand()*5;
  dummy.position.set(side*(17+rand()*28),height*.5-.15,50+rand()*20);
  dummy.rotation.set(0,(rand()-.5)*.4,0);
  dummy.scale.set(height*.83,height,1);
  dummy.updateMatrix();memorialTrees.setMatrixAt(i,dummy.matrix);
  tint.setHSL(.25+rand()*.06,.12,.55+rand()*.26);
  memorialTrees.setColorAt(i,tint);
 }
 scene.add(memorialTrees);
 for(const side of [-1,1]){
  piece(1.4,.49,14,inscription,side*17.4,.19,46);
  for(let i=0;i<5;i++){
   const z=32+i*3.2;
   piece(.32,.51,.32,shadowStone,side*14.9,.14,z);
   piece(.24,.08,.24,brass,side*14.9,.43,z);
  }
 }
 plazaPath.castShadow=false;
 let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,frame=0,last=0,elapsed=0;
 let view='memorial';
 let lookX=0,lookY=0,targetX=0,targetY=0;
 const pointerDevice=matchMedia('(hover: hover) and (pointer: fine)');
 function moveLook(event){
  if(!running||!pointerDevice.matches||event.pointerType!=='mouse')return;
  targetX=(event.clientX/innerWidth-.5)*.38;
  targetY=(event.clientY/innerHeight-.5)*.12;
 }
 function resetLook(){targetX=0;targetY=0;}
 addEventListener('pointermove',moveLook,{passive:true});
 document.documentElement.addEventListener('pointerleave',resetLook);
 function render(){
  renderer.render(scene,camera);
  canvas.dispatchEvent(new Event('poolframe'));
 }
 function positionCamera(){
  const narrow=innerWidth<=850;
  const insideMemorial=view==='memorial';
  sun.visible=!insideMemorial;
  skyFill.intensity=insideMemorial?.82:.91;
  memorialLight.visible=insideMemorial;
  interior.visible=insideMemorial;
  facade.visible=!insideMemorial;
  statueWash.visible=view==='memorial';
  canvas.dataset.viewpoint=view==='memorial'?'inside-memorial':'reflecting-pool';
  if(view==='memorial'){
   camera.fov=narrow?82:61;
   camera.position.set(lookX,chamber.floor+1.23+lookY,chamber.entrance+.85);
   camera.lookAt(0,narrow?5.4:6.65,statueZ);
  }else{
   camera.fov=narrow?43:36;
   camera.position.set(lookX*2,3.35+lookY,29);
   camera.lookAt(0,4.4,-75);
  }
  const offset=insideMemorial?(narrow?.16:.09):(narrow?.19:.135);
  camera.setViewOffset(innerWidth,innerHeight,0,innerHeight*offset,innerWidth,innerHeight);
  camera.updateProjectionMatrix();
 }
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;positionCamera();render();}
 addEventListener('resize',resize);resize();
 function draw(ms){frame=requestAnimationFrame(draw);if(document.hidden||!running||ms-last<33)return;const dt=Math.min((ms-last)/1000,.08);last=ms;elapsed+=dt;const t=elapsed;const ease=1-Math.exp(-dt*4);if(Math.abs(targetX-lookX)+Math.abs(targetY-lookY)>.0001){lookX+=(targetX-lookX)*ease;lookY+=(targetY-lookY)*ease;positionCamera();}water.material.uniforms.time.value=t;breezeTime.value=t;animateFountains(t);clouds.forEach(c=>{c.position.x=c.userData.startX+Math.sin(t*.006)*12*c.userData.speed/.06;});dust.position.y=Math.sin(t*.12)*.5;dust.position.x=Math.sin(t*.08)*.45;render();}
 frame=requestAnimationFrame(draw);
 return {
  setView(value){if(value!==view){view=value;positionCamera();render();}},
  setMotion(value){running=value;if(!value){lookX=lookY=0;resetLook();positionCamera();render();}},
  dispose(){cancelAnimationFrame(frame);removeEventListener('resize',resize);removeEventListener('pointermove',moveLook);document.documentElement.removeEventListener('pointerleave',resetLook);renderer.dispose();}
 };
}
