import * as THREE from 'three';

const vertical = new THREE.Vector3(0, 1, 0);

export function attachCableAccessory(scene, grips, ankle, exercise, { outlet, setTravel, originalBar }) {
  const gripAxis = new THREE.Vector3();
  const direction = new THREE.Vector3();
  const cableMaterial = new THREE.MeshStandardMaterial({ color: 0xb9a999, metalness: .33, roughness: .55 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x49413b, metalness: .42, roughness: .58 });
  const link = new THREE.Mesh(new THREE.CylinderGeometry(.0036, .0036, 1, 8), cableMaterial);
  const barRotation = new THREE.Quaternion();
  function connect(mesh, start, end) {
    direction.subVectors(end, start);
    mesh.position.copy(start).lerp(end, .5);
    mesh.scale.y = direction.length();
    mesh.quaternion.setFromUnitVectors(vertical, direction.normalize());
  }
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
  const single = type === 'single-handle';
  const handle = new THREE.Group();
  if (single) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-.068, 0, 0), new THREE.Vector3(-.074, .045, 0),
      new THREE.Vector3(-.030, .125, 0), new THREE.Vector3(0, .145, 0),
      new THREE.Vector3(.030, .125, 0), new THREE.Vector3(.074, .045, 0),
      new THREE.Vector3(.068, 0, 0),
    ]);
    handle.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 24, .009, 8), metal));
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(.016, .016, .14, 16), rubberGrip);
    grip.rotation.z = Math.PI / 2;
    handle.add(grip);
  }
  const split = flexible || type === 'v-bar' || type === 'parallel-grip';
  if (exercise.cuff) {
    cuff.position.y = .059;
    ankle.add(cuff);
  } else if (originalBar || single) {
    scene.add(originalBar ?? handle);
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
  const horizontal = new THREE.Vector3(1, 0, 0);
  const basis = new THREE.Matrix4();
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
        const supportHand = exercise.pattern === 'hipIn' ? grips.left : grips.right;
        supportHand.getWorldPosition(right);
        const base = supportLeg
          ? a.copy(right).add(new THREE.Vector3(-.25, 0, .07))
          : a.copy(outlet).setY(right.y);
        connect(support, base, right);
        if (supportLeg) connect(supportLeg, b.copy(base).setY(.04), base);
      }
    } else if (single) {
      grips.left.getWorldPosition(center);
      grips.left.getWorldQuaternion(barRotation);
      gripAxis.set(1, 0, 0).applyQuaternion(barRotation);
      pull.subVectors(outlet, center);
      pull.addScaledVector(gripAxis, -pull.dot(gripAxis)).normalize();
      handle.position.copy(center);
      const depth = a.crossVectors(gripAxis, pull);
      handle.quaternion.setFromRotationMatrix(basis.makeBasis(gripAxis, pull, depth));
      connector.copy(center).addScaledVector(pull, .145);
    } else if (originalBar) {
      grips.left.getWorldPosition(left);
      grips.right.getWorldPosition(right);
      center.copy(left).lerp(right, .5);
      gripAxis.subVectors(left, right).normalize();
      originalBar.quaternion.setFromUnitVectors(horizontal, gripAxis);
      originalBar.position.copy(center).addScaledVector(vertical, .035);
      connector.copy(originalBar.position).addScaledVector(vertical, .068);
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
        let gripDirection=gripAxis;
        if(flexible||type==='parallel-grip'){
          const g=index===0?grips.left:grips.right;
          gripDirection=new THREE.Vector3(1,0,0).applyQuaternion(g.getWorldQuaternion(barRotation)).normalize();
        }
        connect(ends[index], a.copy(hand).addScaledVector(gripDirection, -width),
          b.copy(hand).addScaledVector(gripDirection, width));
        if(flexible){const end=hand.clone().addScaledVector(gripDirection,Math.sign(gripDirection.dot(connector.clone().sub(hand)))*width);connect(strands[index],connector,end);}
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
    setTravel?.(THREE.MathUtils.clamp((length - restLength) * .5, 0, .67));
  };
}
