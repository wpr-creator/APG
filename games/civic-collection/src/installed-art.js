import {
  BufferAttribute, BufferGeometry, Color, Group, Mesh, MeshStandardMaterial,
  Sphere, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';

const shade = new Color('#1d292c');
const sizing = new Vector3();
const palette = {
  retro: ['#397a75','#c18a5f','#e0b570'],
  copper: ['#a15d48','#d5956a','#e9ad85'],
  silver: ['#929eaf','#bdccd7','#dee6ec'],
  cobalt: ['#2d587e','#669caf','#d8ae74'],
  petrol: ['#315957','#6a9694','#d8bc82'],
  teal: ['#3d847b','#77a99a','#e3b375'],
  chrome: ['#74889b','#b2c1cb','#edf4f7'],
  gunmetal: ['#445462','#829bac','#cad3da'],
  platinum: ['#82929e','#c8d4dc','#eff0eb'],
  brass: ['#a56b36','#cd974d','#eed08e'],
  torch: ['#95a3ad','#d2dfe2','#f0f1ed'],
};
const defaultPaint = new WeakMap();

export function artById(gltf) {
  const map = new Map();
  gltf.scene.traverse(object => {
    if (object.userData.collectible_id && object.name.startsWith('Item')) {
      object.updateMatrixWorld(true);
      map.set(object.userData.collectible_id,object);
    }
  });
  return map;
}

export async function buildInstalledArt(main,items,viewModels) {
  await MeshoptSimplifier.ready;
  const reduced=new WeakMap();
  function galleryGeometry(source) {
    if (reduced.has(source)) return reduced.get(source).clone();
    const result=new BufferGeometry();
    const positions=source.attributes.position;
    const normals=source.attributes.normal;
    if (MeshoptSimplifier.supported && source.index.count>258) {
      const sourceIndex=new Uint32Array(source.index.array);
      const target=Math.max(72,3*Math.floor(sourceIndex.length*.22/3));
      const [index]=MeshoptSimplifier.simplify(sourceIndex,positions.array,3,target,.069,['Permissive']);
      const [remap,count]=MeshoptSimplifier.compactMesh(index);
      const xyz=new Float32Array(count*3);
      const normal=new Float32Array(count*3);
      for (let i=0;i<remap.length;i++) {
        const j=remap[i];
        if (j>=count) continue;
        xyz.set(positions.array.subarray(i*3,i*3+3),j*3);
        normal.set(normals.array.subarray(i*3,i*3+3),j*3);
      }
      result.setAttribute('position',new BufferAttribute(xyz,3));
      result.setAttribute('normal',new BufferAttribute(normal,3));
      result.setIndex(new BufferAttribute(count<65536 ? new Uint16Array(index) : index,1));
    } else {
      result.setAttribute('position',positions.clone());
      result.setAttribute('normal',normals.clone());
      result.setIndex(source.index.clone());
    }
    reduced.set(source,result);
    return result.clone();
  }
  const groups = new Map();
  const gate = { value:-1 };
  const unlocks = { value:0 };
  const accents={value:Array.from({length:items.size},()=>new Color())};
  const amount={value:new Float32Array(items.size)};
  function setFinish(slot,key) {
    amount.value[slot]=key==='torch' ? -.76 : palette[key] ? .56 : 0;
    if (palette[key]) accents.value[slot].set(palette[key][1]);
  }
  for (const item of items.values()) {
    const source = viewModels.get(item.entry.id);
    if (!source) throw new Error('Missing art for '+item.entry.name);
    const top = item.entry.art === 'documents' ? 1.1 : item.entry.showpiece ? 2.8 : 3.4;
    item.center = item.root.position.clone().add(new Vector3(0,top*item.entry.scale*.5,0));
    item.pickSphere = new Sphere(item.center, item.entry.scale*(item.entry.showpiece ? 1.78 : 1.30));
    const scale = item.entry.scale;
    source.traverse(obj => {
      if (!obj.isMesh || !obj.geometry.index) return;
      obj.geometry.computeBoundingBox();
      obj.geometry.boundingBox.getSize(sizing);
      if (Math.max(sizing.x,sizing.y,sizing.z)<.105) return;
      const mat = obj.material;
      const metal = mat.metalness>.39;
      const rough = mat.roughness>.60;
      const key = [item.entry.bay, Number(metal), Number(rough)].join('/');
      if (!groups.has(key)) groups.set(key,{ geoms:[], metal, rough });
      const geo=galleryGeometry(obj.geometry);
      geo.applyMatrix4(obj.matrixWorld);
      geo.scale(scale,scale,scale);
      geo.translate(...item.root.position.toArray());
      const n = geo.attributes.position.count;
      const attrs = new Uint8Array(n*3);
      const torch=/flame|torch/i.test(obj.name+' '+(obj.parent?.name || ''));
      const state=Uint8Array.from([item.slot, item.entry.earned ? 1 : 0, Number(torch)]);
      const props=new Uint8Array(n*3);
      const rgb = Uint8Array.from(mat.color.toArray().map(v=>Math.round(255*Math.max(0,Math.min(1,v)))));
      for (let i=0;i<n;i++) {
        attrs.set(rgb,i*3);
        props.set(state,i*3);
      }
      geo.setAttribute('color',new BufferAttribute(attrs,3,true));
      geo.setAttribute('itemState',new BufferAttribute(props,3));
      groups.get(key).geoms.push(geo);
    });
  }
  let triangles=0;
  for (const {geoms, metal, rough} of groups.values()) {
    const geo=mergeGeometries(geoms);
    if (!geo) throw new Error('Could not batch the exhibit geometry');
    triangles+=geo.index.count/3;
    for (const g of geoms) g.dispose();
    const mat=new MeshStandardMaterial({color:0xffffff,vertexColors:true,
      roughness:rough?.72:metal?.34:.39,metalness:metal?.66:0, envMapIntensity:.76,
    });
    mat.onBeforeCompile=shader=>{
      shader.uniforms.removedItem=gate;
      shader.uniforms.allDemoItems=unlocks;
      shader.uniforms.lockedInk={value:shade};
      shader.uniforms.finishAccent=accents;
      shader.uniforms.finishAmount=amount;
      shader.vertexShader=shader.vertexShader.replace('#include <common>',`
        #include <common>
        attribute vec3 itemState;
        varying vec3 exhibitState;
      `).replace('#include <begin_vertex>',`
        #include <begin_vertex>
        exhibitState = itemState;
      `);
      shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
        #include <common>
        uniform float removedItem;
        uniform float allDemoItems;
        uniform vec3 lockedInk;
        uniform vec3 finishAccent[${items.size}];
        uniform float finishAmount[${items.size}];
        varying vec3 exhibitState;
      `).replace('#include <color_fragment>',`
        #include <color_fragment>
        if (abs(exhibitState.x - removedItem) < 0.2) discard;
        int item=int(exhibitState.x+0.5);
        float chosen=finishAmount[item];
        float weight=chosen < 0.0 ? abs(chosen)*exhibitState.z : chosen;
        diffuseColor.rgb=mix(diffuseColor.rgb,finishAccent[item],weight);
        diffuseColor.rgb=mix(lockedInk,diffuseColor.rgb,max(exhibitState.y,allDemoItems));
      `).replace('#include <metalnessmap_fragment>',`
        #include <metalnessmap_fragment>
        metalnessFactor *= max(exhibitState.y, allDemoItems);
      `);
    };
    const batch=new Mesh(geo,mat);
    batch.name='Installed sculpture batch';
    batch.receiveShadow=true;
    main.add(batch);
  }
  return {gate,unlocks,triangles,setFinish};
}

function motions(root) {
  const result=[];
  root.traverse(node=>{
    const kind=node.userData.motion_type || (node.name.startsWith('Motionhead') ? 'head':null);
    if (kind) result.push({node,kind,rest:node.rotation.clone(),position:node.position.clone()});
  });
  return result;
}

export function previewArt(source,scale,instance) {
  const group = new Group();
  const sculpture = source.clone(true);
  group.add(sculpture);
  group.scale.setScalar(scale);
  sculpture.traverse(node=>{
    if (!node.isMesh) return;
    node.material=node.material.clone();
    defaultPaint.set(node.material,{color:node.material.color.clone(),
      metalness:node.material.metalness, roughness:node.material.roughness});
  });
  instance.root.add(group);
  instance.shape=group;
  instance.motions=motions(group);
  return group;
}

export function changeFinish(item,finish) {
  const colors=palette[finish];
  if (!item.shape) return;
  item.shape.traverse(obj=>{
    if (!obj.isMesh) return;
    const mat=obj.material;
    const original=defaultPaint.get(mat);
    if (!original) return;
    mat.color.copy(original.color);
    mat.roughness=original.roughness;
    mat.metalness=original.metalness;
    if (!colors) return;
    const torchPart=/flame|torch/i.test(obj.name + ' ' + (obj.parent?.name || ''));
    if (finish==='torch' && !torchPart) return;
    if (finish==='gunmetal' && /playingcard|cardheading/i.test(obj.name)) {
      mat.color.lerp(new Color('#9c3d41'),.66);
      mat.metalness=.40;
      return;
    }
    const darkOriginal=original.color.r + original.color.g + original.color.b<.16;
    const faceSurface=/skin|eye/i.test(mat.name);
    const darkName=/ink|dark|pupil|felt/i.test(mat.name);
    const darkFace=darkOriginal && (faceSurface || darkName);
    const tone = original.metalness>.40 ? 2 : faceSurface ? 1 : darkOriginal ? 0 : 1;
    mat.color.lerp(new Color(colors[tone]),darkFace ? .17 : finish==='platinum' ? .94 : .75);
    mat.metalness=darkFace?.24:finish==='platinum'?.82:.64;
    mat.roughness=darkFace?.43:.33;
  });
}

export function resetMotion(item) {
  if (!item) return;
  for (const { node,rest,position } of item.motions || []) {
    node.rotation.copy(rest);
    node.position.copy(position);
  }
  item.motionStart=null;
}

export function playMotion(item,now) {
  if (item?.motionStart==null) return;
  const t=(now-item.motionStart)/1000;
  if (t>2.25) { resetMotion(item); return; }
  for (const {node,kind,rest,position} of item.motions) {
    const wave=Math.sin(t*14.8)*Math.exp(-2.4*t);
    if (kind==='head') {
      node.rotation.x=rest.x+wave*.24;
      node.rotation.z=rest.z+wave*.14;
    } else if (kind==='swing') {
      node.rotation.z=rest.z+wave*.36;
    } else if (kind.startsWith('gear')) {
      const speed=kind.endsWith('+') ? 3.9:-4.5;
      node.rotation.z=rest.z+speed*Math.min(t,Math.max(0,2.24-t));
    } else if (kind==='clock') {
      node.rotation.z = rest.z - Math.floor(t*8)*Math.PI/12;
    } else if (kind==='lid' || kind==='tray') {
      const reveal=Math.sin(Math.PI*Math.min(1,t/2.25))**.95;
      if (kind==='lid') node.rotation.x=rest.x-1.03*reveal;
      if (kind==='tray') node.position.y=position.y+.61*reveal;
    }
  }
}

export function finishColor(key) {
  return palette[key]?.[1] || '#b48e63';
}
