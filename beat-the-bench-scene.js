import * as THREE from './assets/reflecting-pool/three.module.js';

export function createCourtroom(container) {
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x382a24);
  scene.fog = new THREE.Fog(0x382a24, 10, 26);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 40);
  camera.position.set(1.5, 3.8, 10.3);
  camera.lookAt(0, 2.05, -.5);

  const materials = {
    wood: new THREE.MeshStandardMaterial({color: 0x543024, roughness: .85}),
    dark: new THREE.MeshStandardMaterial({color: 0x36231e, roughness: .95}),
    light: new THREE.MeshStandardMaterial({color: 0x9d724d, roughness: .9}),
    gold: new THREE.MeshStandardMaterial({color: 0xc8a26a, roughness: .7}),
    paper: new THREE.MeshStandardMaterial({color: 0xf7e8c6, roughness: 1}),
    red: new THREE.MeshStandardMaterial({color: 0x883d30, roughness: 1}),
    robe: new THREE.MeshStandardMaterial({color: 0x29272a, roughness: 1}),
    skin: new THREE.MeshStandardMaterial({color: 0xc89770, roughness: 1})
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

  const portrait = new THREE.Group();
  portrait.position.set(-.32, 2.83, -2.15);
  scene.add(portrait);
  box(portrait, 'dark', [1.97, 2.7, .16], [0, 0, 0]);
  box(portrait, 'gold', [1.88, 2.61, .09], [0, 0, .12]);
  const portraitPaper = new THREE.Mesh(new THREE.PlaneGeometry(1.71, 2.47), new THREE.MeshBasicMaterial({color: 0xe5c9a2}));
  portraitPaper.position.z = .18;
  portrait.add(portraitPaper);
  const frameImage = new THREE.TextureLoader().load(new URL('assets/beat-the-bench/marshall.jpg', document.baseURI).href, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    portraitPaper.material.map = texture;
    portraitPaper.material.color.setHex(0xffffff);
    portraitPaper.material.needsUpdate = true;
    draw();
  });
  frameImage.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

  box(scene, 'wood', [8.5, 1.24, 2.1], [0, .62, -.95]);
  box(scene, 'gold', [8.65, .08, 2.16], [0, 1.22, -.95]);
  box(scene, 'dark', [8.8, .19, 2.24], [0, 1.34, -.95]);
  for (const x of [-3.15, -1.57, 0, 1.57, 3.15]) {
    box(scene, 'light', [1.36, .88, .08], [x, .61, .14]);
    box(scene, 'wood', [1.21, .74, .09], [x, .61, .19]);
  }
  for (let i = 0; i < 4; i++) {
    box(scene, 'paper', [.69, .03, .49], [i * .76 - 1.14, 1.45, -.22]).rotation.y = (i - 1.5) * .12;
  }

  const docket = box(scene, 'paper', [1.72, .06, 1.06], [-1.13, .226, 2.05]);
  docket.rotation.y = -.2;
  box(scene, 'wood', [8.7, .19, 3.2], [0, .1, 2.24]);
  for (let i = 0; i < 5; i++) {
    box(scene, 'light', [8.68, .008, .019], [0, .197, 1.08 + i * .61]);
  }
  const stamp = box(scene, 'red', [.4, .17, .32], [-1.76, .33, 1.64]);
  stamp.rotation.y = -.2;

  const reach = new THREE.Group();
  reach.position.set(1.07, 1.72, -1.9);
  scene.add(reach);
  box(reach, 'robe', [.42, .3, 1.15], [0, 0, -.48]);
  box(reach, 'paper', [.37, .25, .16], [0, 0, .1]);
  box(reach, 'skin', [.31, .13, .27], [0, -.025, .29]);
  for (let i = 0; i < 4; i++) {
    const finger = box(reach, 'skin', [.055, .075, .21 - i * .024], [i * .073 - .115, -.042, .48]);
    finger.rotation.y = (i - 1.5) * -.11;
  }
  box(reach, 'skin', [.076, .086, .19], [.17, -.033, .22]).rotation.y = -.42;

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
      const lean = Math.max(0, (progress - .53) / .47);
      portrait.rotation.x = lean * -.14;
      portrait.position.z = -2.15 + lean * .27;
      const strike = Math.max(0, (lean - .67) / .33);
      reach.position.x = 1.07 - lean * .9 + strike * (card * .76 - 1.31);
      reach.position.z = -1.9 + lean * 1.8;
      reach.position.y = 1.72 + Math.sin(lean * Math.PI) * .37 - lean * .19;
      reach.rotation.x = -.22 * Math.sin(lean * Math.PI);
      docket.rotation.y = outcome === 'player' ? .04 : -.2;
      stamp.position.y = outcome === 'player' ? .25 : .33;
      draw();
    }
  };
}
