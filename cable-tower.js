import * as THREE from 'three';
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

  function attachAccessory(scene, grips, ankle) {
    const metal = new THREE.MeshStandardMaterial({ color: 0xb9a999, metalness: .54, roughness: .41 });
    const fabric = new THREE.MeshStandardMaterial({ color: 0x826b59, roughness: .86 });
    const rubberGrip = new THREE.MeshStandardMaterial({ color: 0x49403b, roughness: .78 });
    const type = exercise.attachment;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(.076, .071, .095, 24, 1, true), fabric);
    cuff.material.side = THREE.DoubleSide;
    const section = (radius, material) =>
      new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 1, 12), material);
    const across = section(.013, metal);
    const ends = [section(.019, rubberGrip), section(.019, rubberGrip)];
    const supports = [section(.011, metal), section(.011, metal)];
    const strands = [section(.014, fabric), section(.014, fabric)];
    const wings = type === 'lat-bar' ? [section(.013, metal), section(.013, metal)] : [];
    const flexible = type === 'rope';
    const split = flexible || type === 'v-bar' || type === 'parallel-grip';
    if (exercise.cuff) {
      cuff.position.y = .059;
      ankle.add(cuff);
    } else {
      scene.add(...ends);
      if (flexible) scene.add(...strands);
      else if (split) scene.add(...supports);
      else scene.add(across, ...supports, ...wings);
    }
    scene.add(link);

    const left = new THREE.Vector3();
    const right = new THREE.Vector3();
    const center = new THREE.Vector3();
    const pull = new THREE.Vector3();
    const connector = new THREE.Vector3();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    let restLength;
    const support = exercise.cuff ? section(.021, darkSteel) : null;
    const supportLeg = exercise.cuff && exercise.tower[1] < 0 ? section(.026, darkSteel) : null;
    if (support) scene.add(support);
    if (supportLeg) scene.add(supportLeg);
    return () => {
      if (exercise.cuff) {
        cuff.getWorldPosition(center);
        pull.subVectors(outlet, center).normalize();
        connector.copy(center).addScaledVector(pull, .078);
        if (restLength === undefined) {
          grips.right.getWorldPosition(right);
          const base = supportLeg
            ? a.copy(right).add(new THREE.Vector3(-.25, 0, .07))
            : a.copy(outlet).setY(right.y);
          connect(support, base, right);
          if (supportLeg) connect(supportLeg, b.copy(base).setY(.04), base);
        }
      } else {
        grips.left.getWorldPosition(left);
        grips.right.getWorldPosition(right);
        center.copy(left).lerp(right, .5);
        gripAxis.subVectors(left, right).normalize();
        pull.subVectors(outlet, center).normalize();
        connector.copy(center).addScaledVector(pull, flexible ? .23 : split ? .12 : .055);
        if (!split) {
          const extra = .055;
          connect(across, a.copy(left).addScaledVector(gripAxis, extra),
            b.copy(right).addScaledVector(gripAxis, -extra));
          connect(supports[0], center, connector);
          supports[1].visible = false;
        }
        for (const [index, hand] of [left, right].entries()) {
          const width = flexible ? .045 : .066;
          const gripDirection = type === 'parallel-grip' ? pull : gripAxis;
          connect(ends[index], a.copy(hand).addScaledVector(gripDirection, -width),
            b.copy(hand).addScaledVector(gripDirection, width));
          if (flexible) connect(strands[index], connector, hand);
          else if (split) connect(supports[index], connector, hand);
          if (wings.length) {
            const sign = index === 0 ? 1 : -1;
            a.copy(hand).addScaledVector(gripAxis, sign * .055);
            b.copy(a).addScaledVector(gripAxis, sign * .13);
            b.y -= .044;
            connect(wings[index], a, b);
          }
        }
      }
      connect(link, outlet, connector);
      const length = outlet.distanceTo(connector);
      restLength ??= length;
      setTravel(THREE.MathUtils.clamp((length - restLength) * .5, 0, .67));
    };
  }

  function attach(scene, grip, ankle) {
    if (exercise.articulated) return attachAccessory(scene, grip, ankle);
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
