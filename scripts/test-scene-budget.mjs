import assert from 'node:assert/strict';
import {existsSync,readFileSync,statSync} from 'node:fs';

// Exercise the real scene loader without decoding artwork or running an animation.
const source = new URL('../rotunda-scene.js', import.meta.url);
const code = readFileSync(source,'utf8').replaceAll('import.meta.url',JSON.stringify(source.href));
const {createRotundaScene} = await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const noop = ()=>{};
const context = new Proxy({}, {get:()=>()=>({addColorStop:noop})});
const canvas = ()=>({dataset:{},getContext:()=>context,getBoundingClientRect:()=>({width:390,height:844})});
const requests = [];
Object.assign(globalThis,{
  document:{createElement:canvas, addEventListener:noop, removeEventListener:noop},
  window:{devicePixelRatio:1}, requestAnimationFrame:()=>1, cancelAnimationFrame:noop,
  ResizeObserver:class {observe(){} disconnect(){}},
  Image:class {set src(url){requests.push(new URL(url))}}
});
for (const first of ['round','finish']) {
  requests.length=0;
  const scene=createRotundaScene(canvas(),{reduced:first==='finish'});
  scene.setStage('welcome');
  assert.equal(requests.length,1);
  assert.match(requests[0].pathname,/climb-front\.webp$/);
  assert.ok(statSync(requests[0]).size<=360000,'Welcome artwork exceeds 360 KB');
  for(const stage of [first,'finish','welcome','round']) scene.setStage(stage);
  assert.equal(requests.length,4);
  assert.equal(new Set(requests.map(url=>url.href)).size,4);
  assert.ok(requests.reduce((sum,url)=>sum+statSync(url).size,0)<=1800000);
  scene.dispose();
}
for(const path of ['pool-scene.js','assets/reflecting-pool/three.module.js',
  'assets/reflecting-pool/park-ambience.m4a','assets/reflecting-pool/seated-lincoln.glb',
  ...['cartoon-room.jpg','harrison-lithograph.webp','harrison-woodcut.webp'].map(name=>'assets/harrison-briefing/'+name)]) {
  assert.ok(!existsSync(new URL('../'+path,import.meta.url)), 'Retired asset returned: '+path);
}
