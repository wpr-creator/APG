import * as THREE from './assets/reflecting-pool/three.module.js';
import {makeMarshall} from './beat-the-bench-marshall.js?v=modeled-court';

export function createCourtroom(container) {
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x382a24);
  scene.fog = new THREE.Fog(0x382a24, 10, 26);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 40);
  camera.position.set(.95, 3.62, 8.2);
  camera.lookAt(0, 2.12, -.65);

  const materials = {
    wood: new THREE.MeshStandardMaterial({color: 0x543024, roughness: .85}),
    dark: new THREE.MeshStandardMaterial({color: 0x36231e, roughness: .95}),
    light: new THREE.MeshStandardMaterial({color: 0x9d724d, roughness: .9}),
    gold: new THREE.MeshStandardMaterial({color: 0xc8a26a, roughness: .7}),
    paper: new THREE.MeshStandardMaterial({color: 0xf7e8c6, roughness: 1}),
    red: new THREE.MeshStandardMaterial({color: 0x883d30, roughness: 1}),
    teal: new THREE.MeshStandardMaterial({color: 0x477566, roughness: 1})
  };
  function box(parent, material, size, position) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), materials[material]);
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  scene.add(new THREE.HemisphereLight(0xffebcb, 0x674c44, 2.15));
  const lamp = new THREE.DirectionalLight(0xffe0a7, 2.1);
  lamp.position.set(-4, 7, 5);
  scene.add(lamp);

  box(scene, 'dark', [22, .16, 20], [0, -.09, 0]);
  box(scene, 'light', [17, 8, .32], [0, 3, -4.1]);
  box(scene, 'dark', [17, 2.8, .42], [0, 1.2, -3.88]);
  box(scene, 'gold', [17, .08, .15], [0, 2.65, -3.62]);
  box(scene, 'dark', [16, .16, .2], [0, 5.25, -3.57]);
  for (const x of [-5.2, -3.45, 3.45, 5.2]) {
    box(scene, 'paper', [.36, 4.9, .45], [x, 2.7, -3.45]);
    box(scene, 'gold', [.52, .2, .58], [x, 5.1, -3.45]);
    box(scene, 'light', [.54, .27, .58], [x, .34, -3.45]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const fold = box(scene, 'red', [.28, 5, .26], [side * (2.3 + i * .19), 2.9, -3.25 + i % 2 * .12]);
      fold.rotation.z = side * (.055 + i * .019);
    }
    box(scene, 'gold', [1.6, .095, .42], [side * 2.86, 2.12, -3.05]).rotation.z = side * -.14;
  }

  // Recessed courtroom and chair, built to be seen from the player's seat.
  box(scene, 'dark', [3.05, 3.45, .18], [0, 2.84, -3.58]);
  box(scene, 'light', [2.65, 3.12, .12], [0, 2.84, -3.44]);
  box(scene, 'red', [2.48, 2.94, .16], [0, 2.84, -3.32]);
  box(scene, 'dark', [1.9, 2.43, .27], [0, 1.92, -2.5]);
  box(scene, 'gold', [1.96, .13, .27], [0, 3.15, -2.46]);
  box(scene, 'red', [1.66, 2.19, .12], [0, 1.93, -2.31]);
  for (const side of [-1, 1]) {
    box(scene, 'light', [.22, 5.6, 7.1], [side * 6.1, 2.8, -.5]);
    box(scene, 'dark', [.26, 1.22, 7.1], [side * 5.95, .62, -.5]);
    for (const z of [-1.8, .2, 2.2]) {
      box(scene, 'gold', [.24, 2.9, 1.42], [side * 5.93, 3.14, z]);
      box(scene, 'paper', [.26, 2.61, 1.17], [side * 5.79, 3.14, z]);
      box(scene, 'dark', [.28, .064, 1.19], [side * 5.77, 3.14, z]);
      box(scene, 'dark', [.28, 2.61, .057], [side * 5.77, 3.14, z]);
    }
    box(scene, 'wood', [.15, .48, 2.8], [side * 4.45, .95, 2.06]);
    box(scene, 'gold', [.22, .08, 2.87], [side * 4.45, 1.22, 2.06]);
  }
  const marshal = makeMarshall(scene);
  marshal(0, 0, 0);

  box(scene, 'wood', [8.5, 1.24, 2.1], [0, .62, -.95]);
  box(scene, 'gold', [8.65, .08, 2.16], [0, 1.22, -.95]);
  box(scene, 'dark', [8.8, .19, 2.24], [0, 1.34, -.95]);
  for (const x of [-3.15, -1.57, 0, 1.57, 3.15]) {
    box(scene, 'light', [1.36, .88, .08], [x, .61, .14]);
    box(scene, 'wood', [1.21, .74, .09], [x, .61, .19]);
  }
  const marshalCards = Array.from({length: 4}, (_, i) =>
    box(scene, 'paper', [.69, .03, .49], [i * .76 - 1.14, 1.45, -.22]));
  const playerCards = Array.from({length: 4}, (_, i) => {
    const card = box(scene, 'paper', [.7, .026, .52], [i * .81 - .82, .22, 1.32]);
    card.rotation.y = (i - 1.5) * -.12;
    return card;
  });

  const docket = box(scene, 'paper', [1.72, .06, 1.06], [-1.13, .226, 2.05]);
  docket.rotation.y = -.2;
  box(scene, 'wood', [8.7, .19, 3.2], [0, .1, 2.24]);
  for (let i = 0; i < 5; i++) {
    box(scene, 'light', [8.68, .008, .019], [0, .197, 1.08 + i * .61]);
  }
  const stamp = box(scene, 'red', [.4, .17, .32], [-1.76, .33, 1.64]);
  stamp.rotation.y = -.2;

  let lost = false;
  function draw() {
    if (!lost) renderer.render(scene, camera);
  }
  function resize() {
    const {clientWidth: width, clientHeight: height} = container;
    if (!width || !height || lost) return;
    camera.aspect = width / height;
    camera.fov = camera.aspect < 1.25 ? 41 : 34;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  const observer = new ResizeObserver(resize);
  renderer.domElement.addEventListener('webglcontextlost', () => {
    lost = true;
    observer.disconnect();
    renderer.domElement.remove();
  });
  container.append(renderer.domElement);
  observer.observe(container);
  resize();

  return {
    pose(progress, outcome, card = 1) {
      const lean = THREE.MathUtils.smoothstep(progress, .18, .85);
      const reach = THREE.MathUtils.smoothstep(progress, .48, .99);
      marshal(lean, reach, card * .76 - 1.14, outcome);
      for (const [index, model] of marshalCards.entries()) {
        model.material = index === card && outcome === 'marshal' ? materials.red : materials.paper;
      }
      for (const [index, model] of playerCards.entries()) {
        const hit = index === card && outcome === 'player';
        model.material = hit ? materials.teal : materials.paper;
        model.position.z = hit ? 1.13 : 1.32;
        model.rotation.y = hit ? .22 : (index - 1.5) * -.12;
      }
      docket.rotation.y = outcome === 'player' ? .04 : -.2;
      stamp.position.y = outcome === 'player' ? .25 : .33;
      draw();
    }
  };
}
