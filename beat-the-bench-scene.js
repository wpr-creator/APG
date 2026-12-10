import * as THREE from './assets/reflecting-pool/three.module.js';
import {makeMarshall} from './beat-the-bench-marshall.js?v=modeled-court';

export function createCourtroom(container, selectCard, onContextLost) {
  const renderer = new THREE.WebGLRenderer({antialias: true, powerPreference: 'low-power'});
  renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x382a24);
  scene.fog = new THREE.Fog(0x382a24, 10, 26);
  const camera = new THREE.PerspectiveCamera(36, 1, .1, 40);
  camera.position.set(.1, 3.78, 8.45);
  camera.lookAt(0, 1.72, -.25);

  const materials = {
    wood: new THREE.MeshStandardMaterial({color: 0x543024, roughness: .85}),
    dark: new THREE.MeshStandardMaterial({color: 0x36231e, roughness: .95}),
    light: new THREE.MeshStandardMaterial({color: 0x9d724d, roughness: .9}),
    gold: new THREE.MeshStandardMaterial({color: 0xc8a26a, roughness: .7}),
    paper: new THREE.MeshStandardMaterial({color: 0xf7e8c6, roughness: 1}),
    red: new THREE.MeshStandardMaterial({color: 0x883d30, roughness: 1}),
    felt: new THREE.MeshStandardMaterial({color: 0x365747, roughness: 1}),
    sleeve: new THREE.MeshStandardMaterial({color: 0x3d564f, roughness: .95, flatShading: true}),
    hand: new THREE.MeshStandardMaterial({color: 0xce9671, roughness: .95, flatShading: true})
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
  const curtainFolds = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const fold = box(scene, 'red', [.28, 5, .26], [side * (2.3 + i * .19), 2.9, -3.25 + i % 2 * .12]);
      fold.rotation.z = side * (.055 + i * .019);
      curtainFolds.push({fold, angle: fold.rotation.z, offset: i * .35});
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
  box(scene, 'felt', [4.05, .019, 1.47], [0, 1.444, -.64]);
  box(scene, 'felt', [5.42, .016, 2.63], [0, .203, 2.22]);
  const suits = ['♠', '♥', '♣', '♦'];
  function faceTexture(index, term) {
    const sheet = document.createElement('canvas');
    sheet.width = 384;
    sheet.height = 384;
    const ctx = sheet.getContext('2d');
    ctx.fillStyle = '#fffaef';
    ctx.fillRect(0, 0, sheet.width, sheet.height);
    ctx.strokeStyle = '#cebb9b';
    ctx.lineWidth = 3;
    ctx.strokeRect(10, 10, 364, 364);
    ctx.fillStyle = index % 2 ? '#a23231' : '#252a28';
    ctx.textAlign = 'left';
    ctx.font = 'bold 38px Georgia';
    ctx.fillText(String(index + 1) + suits[index], 25, 57);
    ctx.save();
    ctx.translate(384, 384);
    ctx.rotate(Math.PI);
    ctx.fillText(String(index + 1) + suits[index], 25, 57);
    ctx.restore();
    ctx.textAlign = 'center';
    if (term) {
      ctx.fillStyle = '#211e1b';
      const words = term.split(' ');
      ctx.font = 'bold 57px Georgia';
      const firstLine = words.length === 1 ? 213 : 180;
      words.forEach((word, line) => ctx.fillText(word, 192, firstLine + line * 69, 322));
    } else {
      ctx.font = 'bold 134px Georgia';
      ctx.fillText(suits[index], 192, 242);
    }
    const map = new THREE.CanvasTexture(sheet);
    map.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({map});
  }
  const faces = suits.map((_, index) => faceTexture(index));
  let termFaces = [];
  let handScale = 1;
  const playerX = index => (index * 1.08 - 1.62) * handScale;
  function playingCard(index, position, size) {
    const card = new THREE.Group();
    card.position.set(...position);
    box(card, 'paper', [size, .024, size * 1.27], [0, 0, 0]);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(size, size * 1.27), faces[index]);
    face.position.y = .013;
    face.rotation.x = -Math.PI / 2;
    card.add(face);
    scene.add(card);
    return card;
  }
  const marshalCards = Array.from({length: 4}, (_, index) =>
    playingCard(index, [index * .76 - 1.14, 1.488, -.42], .49));
  const playerCards = Array.from({length: 4}, (_, index) => {
    const card = playingCard(index, [playerX(index), .55, 1.32], .95);
    card.rotation.x = .59;
    card.rotation.y = (index - 1.5) * -.065;
    card.visible = false;
    return card;
  });

  const docket = box(scene, 'paper', [1.46, .06, .87], [-1.04, .226, 2.65]);
  docket.rotation.y = -.2;
  box(scene, 'wood', [8.7, .19, 3.2], [0, .1, 2.24]);
  for (let i = 0; i < 5; i++) {
    box(scene, 'light', [8.68, .008, .019], [0, .197, 1.08 + i * .61]);
  }
  const stamp = box(scene, 'red', [.4, .17, .32], [-1.66, .33, 2.54]);
  stamp.rotation.y = -.2;

  function playerArm(side) {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(.23, .35, 1, 8), materials.sleeve);
    scene.add(arm);
    const hand = new THREE.Group();
    scene.add(hand);
    box(hand, 'paper', [.35, .17, .19], [0, 0, .045]);
    const palm = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), materials.hand);
    palm.scale.set(.185, .081, .168);
    palm.position.set(0, -.008, -.14);
    hand.add(palm);
    for (let finger = 0; finger < 4; finger++) {
      const length = .17 + (finger === 1 || finger === 2 ? .055 : 0);
      box(hand, 'hand', [.07, .059, length], [finger * .079 - .118, -.027, -.285]).rotation.y = (finger - 1.5) * .1;
    }
    box(hand, 'hand', [.09, .07, .19], [-side * .169, -.02, -.13]).rotation.y = side * .57;
    const base = new THREE.Vector3(side * 2.73, .52, 3.19);
    const rest = new THREE.Vector3(side * 2.47, .54, 1.56);
    const wrist = new THREE.Vector3();
    const direction = new THREE.Vector3();
    const up = new THREE.Vector3(0, 1, 0);
    return function positionHand(amount, card) {
      wrist.set(playerX(card), .55 + .32 * Math.sin(amount * Math.PI), 1.59).lerp(rest, 1 - amount);
      hand.position.copy(wrist);
      hand.rotation.y = side * (.16 - amount * .32);
      direction.subVectors(wrist, base);
      arm.position.copy(base).addScaledVector(direction, .5);
      arm.scale.y = direction.length();
      arm.quaternion.setFromUnitVectors(up, direction.normalize());
    };
  }
  const leftPlayer = playerArm(-1);
  const rightPlayer = playerArm(1);
  leftPlayer(0, 0);
  rightPlayer(0, 3);

  let lost = false;
  function draw() {
    if (!lost) renderer.render(scene, camera);
  }
  function resize() {
    const {clientWidth: width, clientHeight: height} = container;
    if (!width || !height || lost) return;
    camera.aspect = width / height;
    handScale = Math.min(1, camera.aspect / 1.14);
    for (const [index, card] of playerCards.entries()) {
      card.position.x = playerX(index);
      card.scale.setScalar(handScale);
    }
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
    onContextLost();
  });
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  function cardAt(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(2 * (event.clientX - rect.left) / rect.width - 1, 1 - 2 * (event.clientY - rect.top) / rect.height);
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(playerCards.filter(card => card.visible), true)[0]?.object;
    return hit ? playerCards.indexOf(hit.parent) : -1;
  }
  renderer.domElement.addEventListener('pointermove', event => {
    renderer.domElement.style.cursor = cardAt(event) < 0 ? '' : 'pointer';
  });
  renderer.domElement.addEventListener('pointerdown', event => {
    const card = cardAt(event);
    if (card >= 0) selectCard(event, card, renderer.domElement.clientWidth * .11);
  });
  container.append(renderer.domElement);
  observer.observe(container);
  resize();

  return {
    setHand(terms) {
      for (const face of termFaces) {
        face.map.dispose();
        face.dispose();
      }
      termFaces = terms.map((term, index) => faceTexture(index, term));
      for (const [index, model] of playerCards.entries()) {
        model.visible = Boolean(terms[index]);
        model.children[1].material = termFaces[index] || faces[index];
        marshalCards[index].children[1].material = termFaces[index] || faces[index];
      }
      draw();
    },
    pose(progress, outcome, card = 1, playerReach = 0, playerCard = -1, deal = 1, time = 0) {
      const lean = THREE.MathUtils.smoothstep(progress, .18, .85);
      const reach = THREE.MathUtils.smoothstep(progress, .48, .99);
      marshal(lean, reach, card * .76 - 1.14, outcome);
      leftPlayer(playerCard >= 0 && playerCard < 2 ? playerReach : 0, playerCard);
      rightPlayer(playerCard >= 2 ? playerReach : 0, playerCard);
      for (const {fold, angle, offset} of curtainFolds) {
        fold.rotation.z = angle + .012 * Math.sin(time * .0017 + offset);
      }
      lamp.intensity = 2.1 + .08 * Math.sin(time * .0013);
      for (const [index, model] of marshalCards.entries()) {
        const hit = index === card && outcome === 'marshal';
        model.position.z = hit ? -.32 : -.42;
        model.rotation.y = hit ? -.27 : 0;
      }
      for (const [index, model] of playerCards.entries()) {
        const hit = index === card && outcome === 'player';
        model.position.z = hit ? 1.32 - .15 * playerReach : 1.32;
        model.rotation.x = hit ? .59 - .2 * playerReach : .59;
        model.rotation.y = hit ? .13 : (index - 1.5) * -.065;
      }
      docket.rotation.y = outcome === 'player' ? .04 : -.2;
      docket.position.z = 2.65 - .58 * (1 - deal);
      docket.rotation.x = .45 * Math.sin(Math.PI * deal);
      stamp.position.y = outcome === 'player' ? .25 : .33;
      draw();
    }
  };
}
