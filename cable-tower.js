import * as THREE from 'three';
import { attachCableAccessory } from './cable-accessory.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const asset = new URL('./models/single-cable-tower.glb', import.meta.url);
const stackHomeY = .626;

export async function createCableTower(exercise) {
  const { scene: source } = await new GLTFLoader().loadAsync(asset.href);
  const tower = new THREE.Group();
  source.position.set(1.24, 0, -.49);
  tower.add(source);
  const partByName = (name) => source.getObjectByName(THREE.PropertyBinding.sanitizeNodeName(name));

  const high = new THREE.Vector3(0, 2.105, 0);
  const low = new THREE.Vector3(0, .167, 0);
  const rollers = ['Outlet roller', 'Outlet bracket A', 'Outlet bracket B']
    .map(partByName);
  for (const height of [high.y, low.y]) {
    rollers.forEach((part) => {
      const copy = part.clone();
      copy.position.y += height - 1.3;
      source.add(copy);
    });
  }
  rollers.forEach((part) => part.removeFromParent());

  const steel = new THREE.MeshStandardMaterial({ color: 0x8e8073, metalness: .48, roughness: .46 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x49413b, metalness: .42, roughness: .58 });
  const cableMaterial = new THREE.MeshStandardMaterial({ color: 0xb9a999, metalness: .33, roughness: .55 });
  const stackMaterial = partByName('L Weight stack plates (20)').material;
  for (const x of [-.47, .12]) {
    const upright = new THREE.Mesh(new THREE.BoxGeometry(.061, 2.00, .061), darkSteel);
    upright.position.set(x, 1.13, -.25);
    tower.add(upright);
    const rail = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, .12, -.22),
      new THREE.Vector3(x, .17, -.03),
      new THREE.Vector3(x, .25, .02),
      new THREE.Vector3(x, 1.26, .02),
      new THREE.Vector3(x, 1.35, -.04),
      new THREE.Vector3(x, 1.36, -.22),
    ]);
    tower.add(new THREE.Mesh(new THREE.TubeGeometry(rail, 28, .015, 8), steel));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(.072, .065, .48), darkSteel);
    foot.position.set(x, .036, -.04);
    foot.rotation.y = x < 0 ? -.21 : .21;
    tower.add(foot);
  }
  for (const height of [.13, 2.13]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(.62, .065, .065), darkSteel);
    brace.position.set(-.175, height, -.25);
    tower.add(brace);
  }

  const handle = new THREE.Group();
  const gripOrigin = new THREE.Vector3(1.24, -1.026, -.517);
  for (const name of ['Handle frame', 'Handle grip']) {
    const part = partByName(name);
    part.position.copy(gripOrigin);
    handle.add(part);
  }
  const movingStack = new THREE.Group();
  for (const name of ['L Head plate', 'L Head plate bushings (nylon)', 'L Selector rod', 'L Selector rod boss', 'L Selector pull pin']) {
    movingStack.add(partByName(name));
  }
  const plates = partByName('L Weight stack plates (20)');
  const plateHeight = .0254;
  const lifted = 4;
  // Leave the lower plates in the tower and animate the selected top plates.
  plates.scale.y = (20 - lifted) / 20;
  plates.position.y = .118 * (1 - plates.scale.y);
  for (let i = 0; i < lifted; i++) {
    const plate = new THREE.Mesh(new THREE.BoxGeometry(.279, .020, .109), stackMaterial);
    plate.position.set(-1.52, stackHomeY - plateHeight * (i + .5), -.10);
    movingStack.add(plate);
  }
  source.add(movingStack);

  const link = new THREE.Mesh(new THREE.CylinderGeometry(.0036, .0036, 1, 8), cableMaterial);
  const stackLink = link.clone();
  const idleLink = link.clone();
  const liftPoint = new THREE.Vector3(-.28, .68, -.59);
  const stackTop = new THREE.Vector3(-.28, 2.105, -.59);
  const vertical = new THREE.Vector3(0, 1, 0);
  const direction = new THREE.Vector3();
  const offset = new THREE.Vector3();
  function connect(mesh, start, end) {
    direction.subVectors(end, start);
    mesh.position.copy(start).lerp(end, .5);
    mesh.scale.y = direction.length();
    mesh.quaternion.setFromUnitVectors(vertical, direction.normalize());
  }
  tower.add(stackLink, idleLink);
  connect(stackLink, stackTop, liftPoint);
  connect(idleLink, high.clone().add(new THREE.Vector3(-.064, 0, -.22)),
    low.clone().add(new THREE.Vector3(-.064, 0, -.22)));

  if (!exercise) {
    const parked = new THREE.Vector3(0, high.y - .26, .085);
    handle.position.copy(parked);
    tower.add(handle, link);
    offset.copy(parked).y += .168;
    connect(link, high, offset);
    return { tower };
  }

  const [x, z] = exercise.tower;
  tower.position.set(x, 0, z);
  tower.rotation.y = Math.atan2(-x, -z);
  tower.updateMatrixWorld(true);
  const outlet = tower.localToWorld((exercise.pulley === 'high' ? high : low).clone());
  const gripPosition = new THREE.Vector3();
  const gripAxis = new THREE.Vector3();
  const handleUp = new THREE.Vector3();
  const handleDepth = new THREE.Vector3();
  const handRotation = new THREE.Quaternion();
  const gripBasis = new THREE.Matrix4();

  function setTravel(travel) {
    movingStack.position.y = travel;
    offset.copy(liftPoint).y += travel;
    connect(stackLink, stackTop, offset);
  }

  function attach(scene, grip, ankle) {
    if (exercise.articulated) return attachCableAccessory(scene, grip, ankle, exercise, { outlet, setTravel });
    scene.add(handle, link);
    return (travel) => {
      grip.getWorldPosition(gripPosition);
      grip.getWorldQuaternion(handRotation);
      gripAxis.set(1, 0, 0).applyQuaternion(handRotation);
      handleUp.subVectors(outlet, gripPosition);
      handleUp.addScaledVector(gripAxis, -handleUp.dot(gripAxis));
      if (handleUp.lengthSq() < 1e-8) handleUp.set(0, 1, 0).applyQuaternion(handRotation);
      handleUp.normalize();
      handleDepth.crossVectors(gripAxis, handleUp).normalize();
      handle.position.copy(gripPosition);
      handle.quaternion.setFromRotationMatrix(gripBasis.makeBasis(gripAxis, handleUp, handleDepth));
      offset.copy(gripPosition).addScaledVector(handleUp, .168);
      connect(link, outlet, offset);

      setTravel(travel);
    };
  }
  return { tower, outlet, attach };
}
