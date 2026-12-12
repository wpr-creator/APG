import {
  ACESFilmicToneMapping, AmbientLight, AnimationMixer, Color,
  DirectionalLight, Group, HemisphereLight, LoopOnce, Mesh, MeshStandardMaterial,
  PerspectiveCamera, PMREMGenerator, PCFSoftShadowMap, Raycaster, Scene,
  SpotLight, SRGBColorSpace, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import catalog from './catalog.json';
import { artById, buildInstalledArt, changeFinish, finishColor, playMotion,
  previewArt, resetMotion } from './installed-art.js';

const surface = document.querySelector('#walkable');
const start = document.querySelector('#start');
const status = document.querySelector('#status');
const prompt = document.querySelector('#prompt');
const inspectAction = document.querySelector('#select-object');
const label = document.querySelector('#object-label');
const close = document.querySelector('#close-label');
const bobble = document.querySelector('#bobble');
const reset = document.querySelector('#entrance');
const browseAction = document.querySelector('#browse-bay');
const browse = document.querySelector('#bay-browser');
const browseList = document.querySelector('#bay-items');
const toggleSets = document.querySelector('#demo-unlocks');
const taskLink = document.querySelector('#activity-link');
const detailsProgress = document.querySelector('#object-progress');
const detailsTitle = document.querySelector('#object-title');
const detailsRoom = document.querySelector('#object-room');
const detailsAchievement = document.querySelector('#achievement');
const detailsState = document.querySelector('#object-state');
const detailsVariants = document.querySelector('#variants');
const detailsControls = document.querySelector('#inspection-controls');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const unitNames = ['Foundations of American Democracy', 'Interactions Among Branches'];
const PI = Math.PI;
const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
const walkHeight = 1.68;
const entranceYaw = -.146;
const entrancePitch = .214;
const opening = new Vector3(0, walkHeight, 16.1);
const museumBackground = new Color('#282c35');
const inspectionBackground = new Color('#172b2c');
const floorScale = .05;

async function modelBytes(name) {
  const url = new URL('./assets/' + name + '.glb.gz', import.meta.url);
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error('Could not load ' + name);
  return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

function marbleShading(material) {
  if (!/Grand hall.*marble|Grand hall.*paving|Grand hall.*white/i.test(material.name)) return;
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vStonePosition;');
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvStonePosition = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>',
      '#include <common>\nvarying vec3 vStonePosition;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      float sway = sin(vStonePosition.z * 6.0 + vStonePosition.y * 2.1)
                 + 0.24 * sin(vStonePosition.z * 16.0 - vStonePosition.y * 10.0);
      float stripes = abs(sin(vStonePosition.x * 13.0 + vStonePosition.z * 6.5
                              + vStonePosition.y * 4.0 + sway * 1.8));
      float seam = (1.0 - smoothstep(0.016, 0.072, stripes)) * 0.13;
      diffuseColor.rgb *= 1.0 - seam;
    `);
  };
}

async function run() {
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  const gl = renderer.getContext();
  const rendererInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const isSoftware = rendererInfo && /SwiftShader|llvmpipe|software/i.test(
    gl.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL));
  renderer.setPixelRatio(isSoftware ? .70 : Math.min(devicePixelRatio, 1.30));
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = .91;
  renderer.shadowMap.enabled = !isSoftware;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = !isSoftware;
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.domElement.tabIndex = 0;
  renderer.domElement.setAttribute('aria-label', '3D gallery. Walk with WASD, look by dragging, or turn with the left and right arrows.');
  surface.prepend(renderer.domElement);
  const canvas = renderer.domElement;
  const main = new Scene();
  main.background = museumBackground;
  const projection = new PerspectiveCamera(66, 1, .04, 50);
  projection.position.copy(opening);
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  main.environment = pmrem.fromScene(room, .045).texture;
  main.environmentIntensity = .40;
  room.dispose();
  pmrem.dispose();

  const loader = new GLTFLoader();
  const [venue, john, roster] = await Promise.all([
    modelBytes('civic-gallery').then(buffer => loader.parseAsync(buffer, '')),
    modelBytes('john-marshall').then(buffer => loader.parseAsync(buffer, '')),
    modelBytes('civic-collectibles').then(buffer => loader.parseAsync(buffer, '')),
  ]);
  venue.scene.scale.setScalar(floorScale);
  venue.scene.traverse((obj) => {
    if (obj.isMesh) {
      marbleShading(obj.material);
      obj.receiveShadow = !isSoftware && !obj.material.transparent;
      obj.castShadow = !isSoftware && !obj.material.transparent
        && !/flag |swag|lantern glass|floor|paving|stone inlay/i.test(obj.material.name);
    }
  });
  main.add(venue.scene);

  const roomFill = new HemisphereLight(0xe8f0ff, 0x786052, .34);
  roomFill.layers.enable(1);
  main.add(roomFill);
  function spot(color, xyz, target, intensity, angle, distance, layer = 0) {
    const fixture = new SpotLight(color, intensity, distance, angle, .55, 2);
    fixture.position.set(...xyz);
    fixture.target.position.set(...target);
    fixture.layers.set(layer);
    main.add(fixture, fixture.target);
    return fixture;
  }
  const fill = new DirectionalLight(0xf2e4d1, .28);
  fill.position.set(-5, 9, 7.2);
  main.add(fill);

  const skylight = spot(0xddeeff, [0, 12.40, 5.9], [0, 0, 3.3], 155, .96, 24);
  if (!isSoftware) {
    skylight.castShadow=true;
    skylight.shadow.mapSize.set(1024,1024);
    skylight.shadow.camera.near=.38;
    skylight.shadow.camera.far=23;
    skylight.shadow.bias=-.0015;
    skylight.shadow.normalBias=.036;
  }
  spot(0xffd4a4, [-3.4, 9.5, 2.0], [0, 6.8, -1.65], 75, .80, 19);
  spot(0xffedd2, [0, 10.2, 7.5], [0, 2.5, .45], 82, .81, 20);

  function bayRigs(x, warm) {
    return [
      spot(warm, [x-.26, 3.64, .31], [x, 1.55, -1.40], 32, .87, 7),
      spot(0xe9edff, [x+.73, 3.26, 1.29], [x, 1.63, .32], 18, .74, 6.8),
      spot(warm, [x-1.03, 3.59, -.84], [x+.16, 2.2, -1.7], 12, .70, 6),
    ];
  }
  const unitOne = bayRigs(-5.2, 0xffc99a), unitTwo = bayRigs(-2.6, 0xffdeac);
  const marshallKey = spot(0xffdbac, [-2.21, 1.87, 1.68], [-2.04, 1.24, 1.15], .24, .77, 2.6);

  const examineFill = new AmbientLight(0xf7e8d9, .81);
  examineFill.layers.set(1);
  main.add(examineFill);
  const exhibitKey = new DirectionalLight(0xffddbc, 2.42);
  exhibitKey.position.set(-1.2, 3.7, 3.6);
  exhibitKey.layers.set(1);
  main.add(exhibitKey);
  const exhibitRim = new DirectionalLight(0xc5dfff, 1.36);
  exhibitRim.position.set(2.2, 2.6, -.3);
  exhibitRim.layers.set(1);
  main.add(exhibitRim);

  const labels=new Map();
  const webArt=artById(roster);
  for (const [slot,entry] of catalog.entries()) {
    const root=new Group();
    root.position.fromArray(entry.position);
    root.userData.catalogId=entry.id;
    main.add(root);
    labels.set(entry.id,{entry,root,slot,finish:'painted',motionStart:null});
  }
  if (labels.size!==webArt.size) throw new Error('The exhibit and browser catalog are out of sync');
  const installed=await buildInstalledArt(main,labels,webArt);
  surface.dataset.catalogSize=String(labels.size);
  surface.dataset.caseTriangles=String(installed.triangles);
  let allUnlocked=false;
  const canInspect=item=>item.entry.earned || allUnlocked;
  const variantEarned=variant=>variant.earned || allUnlocked;
  toggleSets.addEventListener('click',()=>{
    if (mode==='lift' || mode==='return') return;
    allUnlocked=!allUnlocked;
    toggleSets.setAttribute('aria-pressed',String(allUnlocked));
    toggleSets.textContent=allUnlocked ? 'Restore mixed demo progress' : 'Show all demo unlocks';
    installed.unlocks.value=Number(allUnlocked);
    if (picked && mode==='inspect' && !canInspect(picked)) {
      closeOrReturn();
    } else if (picked && mode==='inspect') {
      if (picked.finish!=='painted' && !picked.entry.variants.some(v=>v.palette===picked.finish && variantEarned(v))) {
        picked.finish='painted';
        changeFinish(picked,'painted');
      }
      mountLabel(picked,true);
    } else if (restingLabel) mountLabel(restingLabel,false);
    for (const item of labels.values()) {
      if (item.finish!=='painted' && !item.entry.variants.some(v=>v.palette===item.finish && variantEarned(v))) {
        item.finish='painted';
        installed.setFinish(item.slot,'painted');
      }
    }
    if (!browse.hidden) openBrowse();
  });

  const orbit = new OrbitControls(projection, canvas);
  orbit.enabled = false;
  orbit.enablePan = false;
  orbit.enableDamping = true;
  orbit.dampingFactor = .15;
  orbit.minDistance = .28;
  orbit.maxDistance = .98;
  orbit.minPolarAngle = .045;
  orbit.maxPolarAngle = PI - .045;
  const held = new Set();
  const interactions = [
    { minX:-6.68, maxX:6.68, minZ:-1.75, maxZ:1.80 },
    { minX:-4.52, maxX:-3.08, minZ:6.68, maxZ:7.23 },
    { minX:3.08, maxX:4.52, minZ:6.68, maxZ:7.23 },
    { minX:-7.56, maxX:-7.04, minZ:3.64, maxZ:4.07 },
    { minX:7.12, maxX:7.66, minZ:3.64, maxZ:4.07 },
  ];
  const radius = .235;
  function walkable(x,z) {
    if (x < -10.55 || x > 10.55 || z < -1.71 || z > 16.7) return false;
    return !interactions.some(r =>
      x > r.minX-radius && x < r.maxX+radius && z > r.minZ-radius && z < r.maxZ+radius);
  }

  let yaw=entranceYaw, pitch=entrancePitch;
  let mode='ready', picked=null, navReturn=null, motion=null;
  let restingLabel=null, nearby=null, lookPointer=null;
  const tester = new Raycaster();
  function pointCamera() {
    const cp = Math.cos(pitch);
    projection.lookAt(projection.position.x + Math.sin(yaw)*cp,
      projection.position.y+Math.sin(pitch), projection.position.z-Math.cos(yaw)*cp);
  }
  pointCamera();

  function setMode(value) {
    mode=value;
    surface.dataset.mode=value;
  }
  function mountLabel(item,examining) {
    const {entry}=item;
    detailsRoom.textContent = entry.unit ? 'Unit ' + entry.bay + ' · ' + unitNames[entry.bay-1]
      : 'Shared collection · Unit ' + entry.bay + ' display';
    detailsTitle.textContent=entry.name;
    detailsAchievement.textContent=entry.achievement;
    detailsProgress.textContent=entry.description || '';
    detailsProgress.hidden=!entry.description;
    detailsState.textContent=(canInspect(item) ? 'Earned in this fictional preview' : 'Locked in this fictional preview')
      +' · '+entry.edition;
    if (entry.url) taskLink.href=entry.url;
    taskLink.hidden=!entry.url;
    const editions=[{name:entry.edition,palette:'painted',requirement:'Standard finish for this award.',
      earned:canInspect(item)},...entry.variants];
    detailsVariants.hidden=entry.variants.length===0;
    detailsVariants.replaceChildren(...editions.map(v=>{
      const li=document.createElement('li');
      const caption=document.createElement('span');
      const usable=examining && variantEarned(v);
      caption.textContent=(variantEarned(v) ? 'Demo unlocked. ' : 'Locked. ')+v.requirement+
        (v.progress ? ' '+v.progress : '');
      const option=document.createElement('button');
      option.className='secondary finish';
      option.style.setProperty('--swatch',finishColor(v.palette));
      option.textContent=v.name;
      option.disabled=!usable;
      option.dataset.finish=v.palette;
      option.setAttribute('aria-pressed',String(usable && item.finish===v.palette));
      option.addEventListener('click',()=>{
        if (mode!=='inspect' || picked!==item) return;
        item.finish=v.palette;
        changeFinish(item,item.finish);
        installed.setFinish(item.slot,item.finish);
        detailsVariants.querySelectorAll('button').forEach(b=>
          b.setAttribute('aria-pressed',String(b===option)));
        surface.dataset.finish=item.finish;
      });
      li.append(option,caption);
      return li;
    }));
    const behavior=item.motions?.map(({kind})=>kind) || [];
    bobble.hidden=!examining || !(behavior.length || item.action);
    bobble.textContent=behavior.some(kind=>kind.startsWith('gear'))?'Turn the gears'
      : behavior.includes('tray')?'Lift the tools'
      : behavior.includes('lid')?'Open the case'
      : behavior.includes('swing')?'Ring the bell'
      : behavior.includes('clock')?'Tick the clock':'Play bobble';
    close.textContent=examining ? 'Put back':'Close label';
    detailsControls.hidden=!examining;
    label.hidden=false;
    surface.dataset.item=entry.id;
    surface.dataset.finish=item.finish;
  }
  function animate(targetEye, look, item, targetObject, after, exactOrientation=null) {
    const startQuat=projection.quaternion.clone();
    projection.lookAt(look.clone().add(projection.position).sub(targetEye));
    const endQuat=exactOrientation?.clone() || projection.quaternion.clone();
    projection.quaternion.copy(startQuat);
    motion={
      start:performance.now(), duration: reducedMotion.matches ? 1 : 700,
      eye:projection.position.clone(), targetEye, startQuat, endQuat,
      item, origin:item.root.position.clone(), targetObject, after,
    };
    held.clear();
    lookPointer=null;
  }
  function begin() {
    start.hidden=true;
    setMode('walk');
    status.textContent='Entrance';
    canvas.focus({ preventScroll:true });
  }
  start.addEventListener('click',begin);
  reset.addEventListener('click',() => {
    if (mode !== 'walk') return;
    browse.hidden=true;
    restingLabel=null;
    label.hidden=true;
    projection.position.copy(opening);
    yaw=entranceYaw; pitch=entrancePitch;
    held.clear();
    pointCamera();
    canvas.focus({ preventScroll:true });
  });

  function inspect(item) {
    if (mode!=='walk') return;
    browse.hidden=true;
    if (!canInspect(item)) {
      restingLabel=item;
      mountLabel(item,false);
      close.focus({preventScroll:true});
      return;
    }
    restingLabel=null;
    picked=item;
    if (item.entry.id==='john-marshall') {
      const hero=john.scene.clone(true);
      hero.scale.setScalar(item.entry.scale);
      item.root.add(hero);
      item.shape=hero;
      item.mixer=new AnimationMixer(hero);
      const clip=john.animations.find(a=>a.name==='Bobble');
      item.action=clip ? item.mixer.clipAction(clip).setLoop(LoopOnce,1):null;
      if (item.action) item.action.clampWhenFinished=true;
    } else {
      previewArt(webArt.get(item.entry.id),item.entry.scale,item);
      changeFinish(item,item.finish);
    }
    installed.gate.value=item.slot;
    navReturn={ eye:projection.position.clone(), pose:projection.quaternion.clone(),
      object:item.root.position.clone(), yaw, pitch };
    const visitorSide = new Vector3(navReturn.eye.x-item.root.position.x,0,
      Math.max(.52,navReturn.eye.z-item.root.position.z)).normalize();
    const targetObject = item.root.position.clone().addScaledVector(visitorSide,.96);
    targetObject.y = navReturn.eye.y-.12;
    const modelCenter=item.center.y-item.root.position.y;
    const center=targetObject.clone().add(new Vector3(0,modelCenter,0));
    const showpiece=item.entry.showpiece;
    orbit.minDistance=showpiece?.34:.24;
    orbit.maxDistance=showpiece?1.07:.86;
    const viewAngle=new Vector3(.47,0,1).normalize();
    const targetEye=center.clone().addScaledVector(viewAngle,showpiece?.54:.41).add(new Vector3(0,.081,0));
    setMode('lift');
    mountLabel(item,true);
    close.disabled=true;
    bobble.disabled=true;
    animate(targetEye,center,item,targetObject,() => {
      orbit.target.copy(center);
      item.root.traverse(obj=>obj.layers.enable(1));
      projection.layers.set(1);
      projection.fov=39;
      frameInspect();
      projection.updateProjectionMatrix();
      main.background=inspectionBackground;
      orbit.enabled=true;
      orbit.update();
      setMode('inspect');
      close.disabled=false;
      bobble.disabled=false;
      canvas.focus({ preventScroll:true });
    });
  }

  function closeOrReturn() {
    if (restingLabel) {
      restingLabel=null;
      label.hidden=true;
      delete surface.dataset.item;
      canvas.focus({ preventScroll:true });
      return;
    }
    if (!browse.hidden && mode==='walk') {
      browse.hidden=true;
      canvas.focus({preventScroll:true});
      return;
    }
    if (mode !== 'inspect' || !picked) return;
    orbit.enabled=false;
    projection.layers.set(0);
    projection.fov=66;
    projection.clearViewOffset();
    projection.updateProjectionMatrix();
    main.background=museumBackground;
    close.disabled=true;
    bobble.disabled=true;
    setMode('return');
    picked.action?.stop();
    resetMotion(picked);
    const old=navReturn;
    animate(old.eye,old.eye.clone().add(new Vector3(0,0,-1).applyQuaternion(old.pose)),
      picked,old.object,() => {
        yaw=old.yaw; pitch=old.pitch;
        picked.root.remove(picked.shape);
        if (picked.entry.id!=='john-marshall') picked.shape.traverse(obj=>{
          if (obj.isMesh) obj.material.dispose();
        });
        picked.shape=null;
        picked.motions=[];
        picked.action=null;
        picked.mixer=null;
        installed.gate.value=-1;
        picked=null; navReturn=null;
        delete surface.dataset.item;
        delete surface.dataset.finish;
        label.hidden=true;
        setMode('walk');
        canvas.focus({ preventScroll:true });
      },old.pose);
  }
  close.addEventListener('click',closeOrReturn);
  bobble.addEventListener('click',()=>{
    if (mode!=='inspect' || !picked) return;
    if (picked.action) picked.action.reset().play();
    else picked.motionStart=performance.now();
    surface.dataset.played=picked.entry.id;
  });
  inspectAction.addEventListener('click',()=>{
    if (nearby) inspect(nearby);
  });

  let browseBay=0;
  function bayWithinReach() {
    const {x,z}=projection.position;
    if (z>3.65) return 0;
    return Math.abs(x+5.2)<1.28 ? 1 : Math.abs(x+2.6)<1.28 ? 2 : 0;
  }
  function openBrowse() {
    browseBay=bayWithinReach();
    if (!browseBay || mode!=='walk') return;
    browse.querySelector('h2').textContent='Unit '+browseBay+' collection';
    browseList.replaceChildren(...[...labels.values()].filter(item=>item.entry.bay===browseBay).map(item=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='secondary bay-item';
      button.dataset.catalogId=item.entry.id;
      button.append(document.createTextNode(item.entry.name));
      const state=document.createElement('span');
      state.textContent=canInspect(item) ? item.entry.edition : 'Locked';
      button.append(state);
      button.addEventListener('click',()=>inspect(item));
      return button;
    }));
    restingLabel=null;
    label.hidden=true;
    browse.hidden=false;
    browseList.firstElementChild?.focus({preventScroll:true});
  }
  const bayShortcuts = [...document.querySelectorAll('[data-go-to-bay]')];
  for (const button of bayShortcuts) {
    button.addEventListener('click', () => {
      if (mode === 'ready') begin();
      if (mode !== 'walk') return;
      const x = button.dataset.goToBay === '1' ? -5.2 : -2.6;
      if (!walkable(x, 3.25)) return;
      projection.position.set(x, walkHeight, 3.25);
      yaw = 0;
      pitch = 0;
      held.clear();
      browse.hidden = true;
      restingLabel = null;
      label.hidden = true;
      pointCamera();
      canvas.focus({preventScroll:true});
    });
  }
  browseAction.addEventListener('click',openBrowse);
  document.querySelector('#close-browse').addEventListener('click',()=>{
    browse.hidden=true;
    browseAction.focus({preventScroll:true});
  });

  function orbitBy(key) {
    const v=projection.position.clone().sub(orbit.target);
    if (key==='ArrowLeft' || key==='ArrowRight' || key==='KeyA' || key==='KeyD') {
      v.applyAxisAngle(new Vector3(0,1,0),['ArrowLeft','KeyA'].includes(key) ? -.25 : .25);
    } else if (key==='ArrowUp' || key==='ArrowDown' || key==='KeyW' || key==='KeyS') {
      const right=new Vector3(0,1,0).cross(v).normalize();
      v.applyAxisAngle(right,['ArrowUp','KeyW'].includes(key) ? -.14 : .14);
    } else if (key==='Equal' || key==='Minus') {
      v.setLength(clamp(v.length()*(key==='Equal' ? .88 : 1.14),orbit.minDistance,orbit.maxDistance));
    }
    projection.position.copy(orbit.target).add(v);
    orbit.update();
  }

  const movementKeys=new Set(['KeyW','KeyS','KeyA','KeyD','KeyR','KeyF','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  addEventListener('keydown',e=>{
    if (e.code==='Escape') {
      closeOrReturn();
      return;
    }
    if (e.target instanceof HTMLButtonElement && e.code==='Enter') return;
    if (mode==='walk' && browse.hidden && movementKeys.has(e.code)) {
      e.preventDefault();
      held.add(e.code);
    }
    if (mode==='walk' && e.code==='KeyE' && !e.repeat) {
      e.preventDefault();
      if (browse.hidden && nearby) inspect(nearby);
    }
    if (mode==='inspect' && (movementKeys.has(e.code) || ['Equal','Minus'].includes(e.code))) {
      e.preventDefault();
      orbitBy(e.code);
    }
  });
  addEventListener('keyup',e=>held.delete(e.code));
  addEventListener('blur',()=>held.clear());
  document.addEventListener('visibilitychange',()=>held.clear());
  canvas.addEventListener('pointerdown',e=>{
    if (mode!=='walk' || e.button>0) return;
    lookPointer={x:e.clientX,y:e.clientY,total:0,id:e.pointerId};
    canvas.setPointerCapture(e.pointerId);
    canvas.focus({ preventScroll:true });
  });
  canvas.addEventListener('pointermove',e=>{
    if (mode!=='walk' || lookPointer?.id!==e.pointerId) return;
    const dx=e.clientX-lookPointer.x, dy=e.clientY-lookPointer.y;
    lookPointer.x=e.clientX; lookPointer.y=e.clientY;
    lookPointer.total+=Math.hypot(dx,dy);
    yaw+=dx*.0045;
    pitch=clamp(pitch-dy*.0042,-1.18,1.18);
  });
  canvas.addEventListener('pointerup',e=>{
    if (lookPointer?.id!==e.pointerId) return;
    const click=lookPointer.total<6;
    lookPointer=null;
    const bay=bayWithinReach();
    if (!click || mode!=='walk' || !bay) return;
    const view=canvas.getBoundingClientRect();
    tester.setFromCamera(new Vector2(
      ((e.clientX-view.left)/view.width)*2-1, -((e.clientY-view.top)/view.height)*2+1),projection);
    let hit=null, dist=Infinity;
    const point=new Vector3();
    for (const item of labels.values()) {
      if (item.entry.bay!==bay || !tester.ray.intersectSphere(item.pickSphere,point)) continue;
      const range=point.distanceToSquared(tester.ray.origin);
      if (range<dist) { hit=item; dist=range; }
    }
    if (hit) inspect(hit);
  });
  canvas.addEventListener('pointercancel',()=>{ lookPointer=null; });

  function frameInspect() {
    const {width,height}=surface.getBoundingClientRect();
    projection.setViewOffset(width,height,Math.min(width*.114,118),0,width,height);
  }
  new ResizeObserver(()=>{
    const rect=surface.getBoundingClientRect();
    renderer.setSize(rect.width,rect.height,false);
    projection.aspect=rect.width/Math.max(1,rect.height);
    if (mode==='inspect') frameInspect();
    projection.updateProjectionMatrix();
  }).observe(surface);

  function proximity() {
    let best=null, dist=1.71;
    const p=projection.position;
    for (const value of labels.values()) {
      const bayCenter = -2.6*(3-value.entry.bay);
      if (Math.abs(p.x-bayCenter)>1.21) continue;
      const x=value.root.position.x-p.x;
      const z=value.root.position.z-p.z;
      const d=Math.hypot(x,z);
      const aiming=x*Math.sin(yaw)-z*Math.cos(yaw);
      if (d<dist && aiming>.35*d) { dist=d; best=value; }
    }
    return best;
  }

  function move(dt) {
    yaw += (Number(held.has('ArrowRight'))-Number(held.has('ArrowLeft')))*2.09*dt;
    pitch = clamp(pitch+(Number(held.has('KeyR'))-Number(held.has('KeyF')))*1.40*dt,-1.18,1.18);
    const forward=Number(held.has('KeyW') || held.has('ArrowUp'))
                 -Number(held.has('KeyS') || held.has('ArrowDown'));
    const strafe=Number(held.has('KeyD'))-Number(held.has('KeyA'));
    if (forward || strafe) {
      const stride=2.70*dt/Math.max(1, Math.hypot(forward,strafe));
      const dx=(Math.sin(yaw)*forward+Math.cos(yaw)*strafe)*stride;
      const dz=(-Math.cos(yaw)*forward+Math.sin(yaw)*strafe)*stride;
      const segments=Math.max(1,Math.ceil(stride/.065));
      for (let i=0;i<segments;i++) {
        const p=projection.position;
        if (walkable(p.x+dx/segments,p.z)) p.x+=dx/segments;
        if (walkable(p.x,p.z+dz/segments)) p.z+=dz/segments;
      }
    }
    projection.position.y=walkHeight;
    pointCamera();
    nearby=proximity();
    if (!browse.hidden && browseBay!==bayWithinReach()) browse.hidden=true;
    if (restingLabel && restingLabel.entry.bay!==bayWithinReach()) {
      restingLabel=null;
      label.hidden=true;
    }
  }

  const originals=[20,15,7];
  function updateLight(dt) {
    const p=projection.position;
    const heat=x=>{
      const dx=p.x-x;
      const near=clamp((10-p.z)/7.8,0,1);
      return .79+near*(1.23*Math.exp(-dx*dx/3.4)-.41);
    };
    [unitOne,unitTwo].forEach((bank,i)=>{
      const gain=heat(i===0?-5.2:-2.6);
      bank.forEach((fixture,j)=>{
        fixture.intensity += (originals[j]*gain-fixture.intensity)*Math.min(1,dt*3.7);
      });
    });
    const fine=(nearby?.entry.id==='john-marshall' || picked) ? 2.87 : .34;
    marshallKey.intensity+=(fine-marshallKey.intensity)*Math.min(1,dt*3.7);
  }

  const bayTags = [...document.querySelectorAll(".bay-tag")];
  const tagAnchor = new Vector3();
  function placeTags() {
    const p=projection.position;
    bayTags.forEach((tag,i)=>{
      if ((mode!=='ready' && mode!=='walk') || p.z<5.35){
        tag.hidden=true;
        return;
      }
      tagAnchor.set(-5.2+i*2.6,.45,2.66).project(projection);
      const visible=tagAnchor.z<1 && Math.abs(tagAnchor.x)<.94 && Math.abs(tagAnchor.y)<.89;
      tag.hidden=!visible;
      if (visible) {
        tag.style.left=((tagAnchor.x+1)*50).toFixed(2)+'%';
        tag.style.top=((1-tagAnchor.y)*50).toFixed(2)+'%';
      }
    });
  }
  function updatePrompt() {
    placeTags();
    const bay=mode==='walk' ? bayWithinReach() : 0;
    const offer=mode==='walk' && nearby && !restingLabel && browse.hidden;
    browseAction.hidden=!bay || !browse.hidden;
    surface.dataset.bay=String(bay);
    toggleSets.disabled=mode==='lift' || mode==='return';
    for (const button of bayShortcuts) button.disabled = mode !== 'ready' && mode !== 'walk';
    inspectAction.hidden=!offer;
    if (offer) inspectAction.textContent=canInspect(nearby) ? 'Inspect · E' : 'Read label · E';
    const x=projection.position.x, z=projection.position.z;
    const nearUnit=z<6 && x<-1.31 && x>-6.55;
    status.textContent=mode==='inspect' ? '360° inspection'
      : nearUnit ? (x<-3.9?'Unit 1 · Foundations':'Unit 2 · Branches') : 'Rotunda';
    prompt.textContent=offer ? nearby.entry.name : bay ? 'Unit '+bay+' display'
      : z<6 && x>=-1.3 ? 'Units 1 and 2 are to your left' : 'Units 3–5 are closed';
    surface.dataset.near=nearby?.entry.id ?? '';
  }

  let prior=performance.now();
  renderer.setAnimationLoop(now=>{
    const dt=Math.min(.30,Math.max(0,(now-prior)/1000));
    prior=now;
    if (mode==='walk') move(dt);
    else if (motion) {
      const t=clamp((now-motion.start)/motion.duration,0,1);
      const u=t*t*(3-2*t);
      projection.position.lerpVectors(motion.eye,motion.targetEye,u);
      projection.quaternion.slerpQuaternions(motion.startQuat,motion.endQuat,u);
      motion.item.root.position.lerpVectors(motion.origin,motion.targetObject,u);
      if (t===1) {
        const after=motion.after;
        motion=null;
        after();
      }
    } else if (mode==='inspect') orbit.update();

    if (picked?.mixer) picked.mixer.update(dt);
    playMotion(picked,now);
    updateLight(dt);
    updatePrompt();
    const p=projection.position;
    surface.dataset.eye=[p.x,p.y,p.z].map(n=>n.toFixed(3)).join(',');
    surface.dataset.heading=yaw.toFixed(3);
    surface.dataset.focusLight=unitTwo[0].intensity.toFixed(2);
    if (picked) surface.dataset.object=picked.root.position.toArray().map(n=>n.toFixed(3)).join(',');
    else delete surface.dataset.object;
    renderer.render(main,projection);
    surface.dataset.calls=String(renderer.info.render.calls);
    surface.dataset.triangles=String(renderer.info.render.triangles);
    surface.dataset.motion=String(Boolean(picked && (picked.motionStart!=null || picked.action?.isRunning())));
  });
  surface.dataset.loaded='true';
  start.disabled=false;
  start.textContent='Enter the gallery';
  prompt.textContent='Units 3–5 are closed';
}

try {
  await run();
} catch (error) {
  status.textContent='Preview unavailable';
  start.textContent='WebGL 2 is needed to open this preview';
  start.disabled=true;
  document.querySelector('#help').textContent='Open this local file in a browser with WebGL 2 enabled.';
  console.error(error);
}
