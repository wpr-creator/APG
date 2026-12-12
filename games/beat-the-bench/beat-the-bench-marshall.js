import * as THREE from '../../assets/reflecting-pool/three.module.js';

export function makeMarshall(scene) {
  const material = color => new THREE.MeshStandardMaterial({color, roughness: .92, flatShading: true});
  const robe = material(0x24252a);
  const folds = material(0x39363a);
  const linen = material(0xe9d3ae);
  const skin = material(0xdba780);
  const cheek = material(0xbd8568);
  const silver = material(0xa8a39a);
  const shade = material(0x625e5b);
  const ink = material(0x32251f);
  const ball = new THREE.SphereGeometry(1, 12, 8);
  const sleeve = new THREE.CylinderGeometry(.72, 1, 1, 10);
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const up = new THREE.Vector3(0, 1, 0);

  function part(parent, geometry, paint, position, size) {
    const mesh = new THREE.Mesh(geometry, paint);
    mesh.position.set(...position);
    mesh.scale.set(...size);
    parent.add(mesh);
    return mesh;
  }

  const body = new THREE.Group();
  body.position.set(0, 1.21, -1.86);
  scene.add(body);
  part(body, ball, robe, [0, .56, 0], [.78, .76, .39]);
  part(body, ball, folds, [0, .84, .24], [.37, .53, .22]);
  for (const side of [-1, 1]) {
    const lapel = part(body, cube, robe, [side * .235, .84, .443], [.13, .58, .065]);
    lapel.rotation.z = side * -.24;
    const fold = part(body, cube, folds, [side * .43, .61, .325], [.054, .72, .045]);
    fold.rotation.z = side * .17;
  }
  part(body, ball, skin, [0, 1.16, .16], [.185, .29, .155]);
  part(body, cube, linen, [0, 1.14, .352], [.32, .19, .093]);
  const cravat = part(body, cube, linen, [0, .94, .44], [.17, .37, .062]);
  cravat.rotation.z = -.09;

  const head = new THREE.Group();
  head.position.set(0, 1.48, .14);
  body.add(head);
  part(head, ball, skin, [0, .1, 0], [.33, .44, .28]);
  part(head, ball, skin, [0, -.123, .104], [.235, .205, .207]);
  part(head, ball, silver, [-.016, .28, -.091], [.336, .3, .28]).rotation.z = -.31;
  for (const side of [-1, 1]) {
    part(head, ball, cheek, [side * .31, .022, .017], [.071, .103, .069]);
    part(head, ball, shade, [side * .28, .17, -.075], [.092, .24, .19]).rotation.z = side * .15;
    part(head, ball, silver, [side * .285, .045, -.096], [.105, .16, .135]);
    part(head, ball, cheek, [side * .165, -.03, .208], [.117, .128, .085]);
    part(head, ball, linen, [side * .123, .093, .253], [.064, .032, .029]);
    part(head, ball, ink, [side * .119, .091, .279], [.023, .024, .015]);
    const brow = part(head, cube, shade, [side * .119, .148, .259], [.145, .023, .035]);
    brow.rotation.z = side * .19;
  }
  const forelock = part(head, ball, silver, [-.084, .313, .124], [.225, .094, .144]);
  forelock.rotation.z = .29;
  part(head, ball, skin, [0, .018, .277], [.067, .13, .096]).rotation.x = -.23;
  part(head, ball, cheek, [0, -.059, .3], [.059, .036, .075]);
  const mouth = part(head, ball, ink, [0, -.142, .276], [.091, .015, .024]);
  part(head, ball, skin, [0, -.194, .234], [.125, .062, .056]);

  function limb() {
    return new THREE.Mesh(sleeve, robe);
  }
  function connect(mesh, a, b, width) {
    const direction = new THREE.Vector3().subVectors(b, a);
    mesh.position.copy(a).addScaledVector(direction, .5);
    mesh.quaternion.setFromUnitVectors(up, direction.normalize());
    mesh.scale.set(width, a.distanceTo(b) + .09, width);
  }

  function arm(side) {
    const upper = limb();
    const lower = limb();
    scene.add(upper, lower);
    const elbowJoint = part(scene, ball, robe, [0, 0, 0], [.2, .19, .2]);
    const shoulderJoint = part(body, ball, robe, [side * .51, .91, 0], [.31, .28, .29]);
    const palm = new THREE.Group();
    scene.add(palm);
    part(palm, cube, linen, [0, 0, -.076], [.34, .205, .17]);
    part(palm, ball, skin, [0, -.014, .071], [.161, .072, .151]);
    for (let i = 0; i < 4; i++) {
      part(palm, ball, skin, [i * .071 - .106, -.03, .205], [.036, .035, .107 - .012 * i]).rotation.x = .13;
    }
    part(palm, ball, skin, [side * .148, -.023, .059], [.051, .047, .117]).rotation.y = side * .46;

    return function setArm(wrist, elbow) {
      connect(upper, shoulderJoint.getWorldPosition(new THREE.Vector3()), elbow, .255);
      connect(lower, elbow, wrist, .21);
      elbowJoint.position.copy(elbow);
      palm.position.copy(wrist);
      palm.rotation.x = .06;
      palm.rotation.y = Math.atan2(wrist.x - elbow.x, wrist.z - elbow.z) * .65;
    };
  }

  const rightArm = arm(1);
  const leftArm = arm(-1);
  const wrist = new THREE.Vector3();
  const elbow = new THREE.Vector3();
  const restWrist = new THREE.Vector3(.71, 1.46, -.88);
  const restElbow = new THREE.Vector3(.88, 1.52, -1.47);
  const leftWrist = new THREE.Vector3(-.86, 1.47, -.73);
  const leftElbow = new THREE.Vector3(-.94, 1.55, -1.38);

  return function pose(lean, reach, targetX, outcome) {
    body.rotation.x = lean * .35 - (outcome === 'player' ? .055 : 0);
    body.rotation.y = targetX * reach * .13;
    body.position.z = -1.86 + lean * .3;
    head.rotation.x = reach * .19 - lean * .12;
    head.rotation.y = targetX * reach * .13;
    mouth.scale.y = outcome === 'player' ? .027 : .015;
    body.updateMatrixWorld(true);
    wrist.set(targetX, 1.44 + Math.sin(reach * Math.PI) * .36, -.5).lerp(restWrist, 1 - reach);
    elbow.copy(restElbow).add(new THREE.Vector3((targetX - .6) * reach * .48, lean * .29, lean * .43));
    rightArm(wrist, elbow);
    leftArm(leftWrist, leftElbow);
  };
}
