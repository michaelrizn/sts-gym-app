import * as THREE from 'three';
import { muscles } from './exercises.js';
import { armAxes, jointPoints, radians } from './physics.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const modelUrl = 'https://cdn.jsdelivr.net/gh/Charleeh/ecorche@320805e06aee51e2e6f6b22533eb2a59d43f2d4d/model/ecorche.meshopt.glb';
const standingFloor = .0041;
const hipHeight = .878;
const kneeHeight = .454;
const floorOffset = hipHeight - kneeHeight + standingFloor - .022;
const vector = (...coordinates) => new THREE.Vector3(...coordinates);

// Finger joint centres are taken from the corresponding phalanges in the bind pose.
const digitPivots = {
  index: [[.287, .801, .058], [.297, .769, .078], [.303, .753, .091]],
  middle: [[.263, .803, .059], [.272, .764, .083], [.275, .745, .099]],
  ring: [[.246, .807, .059], [.248, .770, .083], [.249, .752, .099]],
  little: [[.232, .813, .062], [.226, .785, .078], [.224, .767, .091]],
  thumb: [[.302, .843, .071], [.313, .821, .080]],
};

// Écorché is a standing, unrigged mesh. Joint centres are in its original metre coordinates.
export async function loadEcorche(scene, exercise) {
  const preparedModule=exercise.preparedRigKey && !exercise.captureOnly ? await import('./test/rig-cache.js') : null;
  const preparedKey=exercise.preparedRigKey;
  // A prepared surface pack consists of merged geometry and skin attributes.
  // Bone construction below is deterministic and remains the same for both paths.

  const figure = new THREE.Group();
  const bones = [];
  function joint(parent, pivot) {
    const bone = new THREE.Bone();
    bone.position.copy(pivot);
    if (parent) bone.position.sub(parent.pivot);
    (parent?.bone ?? figure).add(bone);
    const entry = { bone, pivot, index: bones.length };
    bones.push(bone);
    return entry;
  }

  const torso = joint(null, vector(0, 0, 0));
  // Separate lumbar and thoracic flexion in kneeling crunches.
  const lumbar = exercise.pattern === 'crunch' ? joint(torso, vector(...jointPoints.trunk)) : null;
  const trunk = lumbar ? joint(lumbar, vector(0, 1.073, .004)) : joint(torso, vector(...jointPoints.trunk));
  const limbs = {};
  const rotation = new THREE.Quaternion();
  const abduction = new THREE.Quaternion();
  const flexion = new THREE.Quaternion();
  const barAxis = new THREE.Vector3(1, 0, 0);
  for (const side of ['left', 'right']) {
    const sign = side === 'left' ? 1 : -1;
    const point = (x, y, z) => vector(x * sign, y, z);
    const shoulder = joint(trunk, point(...jointPoints.shoulder));
    const elbow = joint(shoulder, point(...jointPoints.elbow));
    // Skin weights rotate the soft tissues progressively towards the wrist.
    // The ulnar hinge itself remains aligned with the humerus.
    const forearm = Array.from({ length: 3 }, () => joint(elbow, elbow.pivot));
    const wrist = joint(forearm.at(-1), point(...jointPoints.wrist));
    const axes = Object.fromEntries(Object.entries(armAxes).map(([id, [x, y, z]]) =>
      [id, vector(x, y * sign, z * sign)]));
    const digits = Object.fromEntries(Object.entries(digitPivots).map(([id, pivots]) => {
      let parent = wrist;
      const joints = pivots.map((pivot) => {
        parent = joint(parent, point(...pivot));
        return parent;
      });
      return [id, joints];
    }));
    const hip = joint(torso, point(.093, hipHeight, .004));
    const knee = joint(hip, point(.080, kneeHeight, .003));
    const ankle = joint(knee, point(.106, .067, .009));
    const biceps = joint(shoulder, point(.178, 1.246, .014));
    const brachialis = joint(shoulder, point(.205, 1.190, -.006));
    limbs[side] = { shoulder, elbow, forearm, wrist, digits, hip, knee, ankle, biceps, brachialis, axes };
  }

  const surfaces = {
    body: { material: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), parts: [] },
  };
  const catalog=Boolean(exercise.catalogHybrid);
  const surfaceGroups=catalog ? ['hipHamstrings','gluteMedius','rectusFemoris',...Object.keys(muscles).filter(id=>!['hipHamstrings','gluteMedius','rectusFemoris'].includes(id))] : exercise.targets;
  if(catalog) {
    // All anatomical regions are kept in a consistent surface pack. Distinguish
    // left/right; duplicate semantic groups share the same atlas meshes.
    for(const id of surfaceGroups)for(const side of ['left','right']) surfaces[id+':'+side]={
      material:new THREE.MeshStandardMaterial({color:0x8b5046,vertexColors:true,roughness:.88}),parts:[]
    };
  } else for (const id of exercise.targets) {
    surfaces[id] = {
      material: new THREE.MeshStandardMaterial({ color: muscles[id].color, roughness: .71 }),
      parts: [],
    };
  }
  const smooth = (value, min, max) => THREE.MathUtils.smoothstep(value, min, max);

  function assignSkin(name, layer, center, position, skinIndex, skinWeight, surface) {
    const side = center.x < 0 ? 'right' : 'left';
    const { shoulder, elbow, forearm, wrist, digits, hip, knee, ankle } = limbs[side];
    const arm = /deltoid/.test(name) ||
      (Math.abs(center.x) > .156 && center.y > .72 && center.y < 1.41 &&
       !/clavicle|scapula|pectoral|latissimus|serratus|trapezius/.test(name));
    const leg = center.y < .87 && !/sacrum|hip bone|lumbar/.test(name) ||
      /gluteus|iliacus|psoas|rectus femoris|sartorius|tensor fasciae|iliotibial/.test(name);
    const skeleton = layer === 'skeleton';
    const phalanx = /^(proximal|middle|distal) phalanx of (?:left|right) (index|middle|ring|little) finger$/.exec(name);
    const thumb = /^(proximal|distal) phalanx of (?:left|right) thumb$/.exec(name);
    const digit = phalanx ? digits[phalanx[2]][['proximal', 'middle', 'distal'].indexOf(phalanx[1])]
      : thumb ? digits.thumb[thumb[1] === 'proximal' ? 0 : 1] : null;
    for (let index = 0; index < position.count; index++) {
      const y = position.getY(index);
      let upper = y >= hipHeight ? trunk : torso;
      let lower = torso;
      let blend = exercise.lean && upper === trunk ? 1 - smooth(y, hipHeight, 1.035) : 0;
      if ((exercise.standing || exercise.hingedSeat) && exercise.articulated && !/hip bone|sacrum/.test(name)) {
        upper = trunk;
        blend = 1 - smooth(y, .82, 1.08);
      }
      if (arm) {
        upper = limbs[side][surface] ?? shoulder;
        lower = elbow;
        blend = 1 - smooth(y, 1.071, 1.175);
        if (skeleton && !/radius$/.test(name)) {
          upper = digit ?? (/humerus/.test(name) ? shoulder : center.y < .875 ? wrist : elbow);
          blend = 0;
        } else if (y < .907) {
          upper = forearm.at(-1);
          lower = wrist;
          blend = skeleton ? 0 : 1 - smooth(y, .854, .907);
          if (!skeleton && y < .82) {
            const x = Math.abs(position.getX(index));
            const digit = x > .279 ? digits.index : x > .253 ? digits.middle
              : x > .239 ? digits.ring : digits.little;
            upper = wrist;
            lower = digit[0];
            blend = 1 - smooth(y, digit[0].pivot.y - .010, digit[0].pivot.y + .011);
            if (x < .304 && y < digit[0].pivot.y - .012) {
              upper = digit[0];
              lower = digit[1];
              blend = 1 - smooth(y, digit[1].pivot.y - .009, digit[1].pivot.y + .013);
            }
          }
        } else if (y < 1.071) {
          const fraction = (1 - smooth(y, .907, 1.071)) * forearm.length;
          const segment = Math.min(forearm.length - 1, Math.floor(fraction));
          upper = segment === 0 ? elbow : forearm[segment - 1];
          lower = forearm[segment];
          blend = fraction - segment;
        } else if (skeleton) {
          upper = elbow;
          blend = 0;
        } else if (y > 1.31 && /deltoid|coracobrachialis/.test(name)) {
          upper = shoulder;
          lower = trunk;
          blend = smooth(y, 1.31, 1.405);
        }
      } else if (leg) {
        if (skeleton) {
          upper = /femur|patella/.test(name) ? hip : ankle && center.y < .082 ? ankle : knee;
          if (exercise.standing || exercise.hingedSeat) blend = 0;
        } else if (ankle && y < .115) {
          upper = knee;
          lower = ankle;
          blend = 1 - smooth(y, .045, .115);
        } else if (y > kneeHeight + .052) {
          upper = exercise.lean && /psoas|iliacus/.test(name) ? trunk : torso;
          lower = hip;
          blend = 1 - smooth(y, .807, .964);
        } else {
          upper = hip;
          lower = knee;
          blend = 1 - smooth(y, .402, .506);
        }
      }
      if (lumbar && !leg && !arm && y > hipHeight) {
        upper = lumbar;
        lower = trunk;
        blend = smooth(y, .98, 1.18);
      }
      skinIndex[index * 4] = upper.index;
      skinIndex[index * 4 + 1] = lower.index;
      skinWeight[index * 4] = 1 - blend;
      skinWeight[index * 4 + 1] = blend;
    }
  }

  const prepared=preparedModule ? await preparedModule.readPreparedRig(preparedKey,catalog?['body']:Object.keys(surfaces),catalog) : null;
  let anatomy;
  if(!prepared&&!exercise.captureOnly){
  ({scene:anatomy}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl));
  anatomy.updateMatrixWorld(true);
  const normalMatrix = new THREE.Matrix3();
  const transformedPosition = new THREE.Vector3();
  const transformedNormal = new THREE.Vector3();
  anatomy.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { name = mesh.name, layer } = mesh.userData;
    const label = name.toLowerCase();
    const highlight = (exercise.grip !== 'single' && !exercise.cuff) || label.includes('left');
    const region=surfaceGroups.find(id=>muscles[id].match.test(label));
    const surface=catalog && region ? region+':'+(label.includes('right')?'right':'left')
      : highlight && region || 'body';
    const { position, normal, color } = mesh.geometry.attributes;
    const coords = new Float32Array(position.count * 3);
    const normals = new Float32Array(coords.length);
    const colors = new Float32Array(coords.length);
    normalMatrix.getNormalMatrix(mesh.matrixWorld);
    for (let vertex = 0; vertex < position.count; vertex++) {
      transformedPosition.fromBufferAttribute(position, vertex).applyMatrix4(mesh.matrixWorld).toArray(coords, vertex * 3);
      transformedNormal.fromBufferAttribute(normal, vertex).applyNormalMatrix(normalMatrix).toArray(normals, vertex * 3);
      // Mute the atlas's reds so active muscles are easy to distinguish.
      const tone = .22 + .24 * (color ? color.getX(vertex) : 1);
      colors.set(layer === 'skeleton' ? [tone * 1.19, tone * 1.14, tone] : [tone * .91, tone * .48, tone * .44], vertex * 3);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(coords, 3));
    geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setIndex(mesh.geometry.index);
    geometry.computeBoundingBox();
    const indices = new Uint16Array(position.count * 4);
    const weights = new Float32Array(position.count * 4);
    assignSkin(label, layer, geometry.boundingBox.getCenter(new THREE.Vector3()),
      geometry.attributes.position, indices, weights, surface.split(':')[0]);
    geometry.setAttribute('skinIndex', new THREE.BufferAttribute(indices, 4));
    geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4));
    surfaces[surface].parts.push(geometry);
  });
  }

  scene.add(figure);
  figure.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  const pack={};
  for (const [name,{ material, parts }] of Object.entries(surfaces)) {
    if(exercise.captureOnly)continue;
    if(catalog && (prepared ? !prepared[name] : !parts.length)){ material.dispose();delete surfaces[name];continue; }
    if (!prepared&&!parts.length) throw new Error('Écorché anatomy layer is missing');
    const geometry=prepared ? preparedModule.preparedGeometry(THREE,prepared[name]) : mergeGeometries(parts);
    if(preparedModule&&!prepared)pack[name]=preparedModule.geometryRecord(geometry);
    const mesh = new THREE.SkinnedMesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .65, 0), 1.5);
    figure.add(mesh);
    mesh.bind(skeleton);
    parts.forEach((part) => part.dispose());
  }
  anatomy?.traverse((mesh) => {
    if (mesh.isMesh) mesh.geometry.dispose();
  });
  const preparedReady=preparedModule&&!prepared ? preparedModule.writePreparedRig(preparedKey,pack,catalog) : Promise.resolve(Boolean(prepared));

  if (exercise.pulley || exercise.standing) {
    torso.bone.position.y = -standingFloor;
  } else {
    torso.bone.position.y = -floorOffset;
    for (const { hip, knee } of Object.values(limbs)) {
      hip.bone.rotation.x = -Math.PI / 2;
      knee.bone.rotation.x = Math.PI / 2;
    }
  }
  trunk.bone.rotation.x = radians(exercise.lean ?? 0);
  const grips = {};
  for (const [side, { wrist, digits, axes }] of Object.entries(limbs)) {
    const sign = side === 'left' ? 1 : -1;
    for (const [id, joints] of Object.entries(digits)) {
      if (side === 'right' && exercise.grip === 'single') continue;
      if (id === 'thumb') {
        joints[0].bone.rotation.set(-.31, 0, -.29 * sign);
        joints[1].bone.quaternion.setFromAxisAngle(axes.wrist, .39);
      } else {
        const bends = exercise.grip === 'shared' ? [.45, .53, .28] : [.79, .81, .46];
        joints.forEach(({ bone }, index) => bone.quaternion.setFromAxisAngle(axes.wrist, bends[index]));
      }
    }
    const grip = new THREE.Group();
    const [x, y, z] = jointPoints.grip;
    grip.position.copy(vector(x * sign, y, z).sub(wrist.pivot));
    grip.quaternion.setFromUnitVectors(barAxis, vector(1, -.08 * sign, -.045 * sign).normalize());
    wrist.bone.add(grip);
    grips[side] = grip;
  }

  const targetDirection = new THREE.Vector3();
  const bindDirection = new THREE.Vector3();
  const parentRotation = new THREE.Quaternion();
  const footRotation = new THREE.Quaternion();
  const trunkRotation = new THREE.Quaternion();
  const pelvisRotation = new THREE.Quaternion();
  const trunkDirection = vector(0, 1, 0);
  const localBend = new THREE.Vector3();
  const localStart = new THREE.Vector3();
  const footAxis = vector(1, 0, 0);
  function aimBone(joint, child, direction) {
    joint.bone.parent.getWorldQuaternion(parentRotation).invert();
    targetDirection.copy(direction).applyQuaternion(parentRotation).normalize();
    bindDirection.subVectors(child.pivot, joint.pivot).normalize();
    joint.bone.quaternion.setFromUnitVectors(bindDirection, targetDirection);
  }

  function poseAttachment(values, progress) {
    const read = (index) => localBend.fromArray(values, index * 3);
    const start = (index) => localStart.fromArray(values, index * 3);
    const pelvis = read(0).clone();
    const spine = read(1).sub(pelvis).normalize();
    trunkRotation.setFromUnitVectors(trunkDirection, spine);
    if (lumbar) {
      const lean = Math.atan2(spine.z, spine.y);
      lumbar.bone.rotation.x = lean - .52 * progress;
      trunk.bone.rotation.x = .52 * progress;
      torso.bone.position.copy(pelvis).sub(lumbar.pivot);
    } else if (exercise.standing || exercise.hingedSeat) {
      // The pelvis tilts with the hip hinge. Keep the trunk aligned in world
      // coordinates and pivot around the hip centers rather than the floor.
      const lean = Math.atan2(spine.z, spine.y);
      pelvisRotation.setFromAxisAngle(footAxis, lean * (exercise.pattern === 'squat' ? .56 : .88));
      torso.bone.quaternion.copy(pelvisRotation);
      torso.bone.position.copy(pelvis).sub(localStart.copy(trunk.pivot).applyQuaternion(pelvisRotation));
      trunk.bone.quaternion.copy(pelvisRotation.invert()).multiply(trunkRotation);
    } else {
      trunk.bone.quaternion.copy(trunkRotation);
      torso.bone.position.copy(pelvis).sub(trunk.pivot);
    }
    const bent = exercise.variant?.includes('kneeling') || exercise.pattern === 'crunch';
    for (const [side, limb] of Object.entries(limbs)) {
      const first = side === 'left' ? 8 : 2;
      const { shoulder, elbow, forearm, wrist, hip, knee, ankle, axes } = limb;
      // Direction vectors alone discard the shoulder translation in shrugs.
      if (exercise.pattern === 'shrug') {
        shoulder.bone.position.y = shoulder.pivot.y - trunk.pivot.y + values[first * 3 + 1] - values[4];
      }
      aimBone(shoulder, elbow, read(first + 1).sub(start(first)));
      aimBone(elbow, wrist, read(first + 2).sub(start(first + 1)));
      wrist.bone.quaternion.identity();
      const twist = exercise.palm === 'up' ? 0 : exercise.palm === 'in' ? 1.36 : 2.45;
      forearm.forEach(({ bone }, index) => bone.quaternion.setFromAxisAngle(axes.twist, twist * (index + 1) / forearm.length));
      aimBone(hip, knee, read(first + 4).sub(start(first + 3)));
      aimBone(knee, ankle, read(first + 5).sub(start(first + 4)));
      if (bent || exercise.pattern === 'kneeCurl' && side === 'left') {
        ankle.bone.quaternion.identity();
      } else {
        ankle.bone.parent.getWorldQuaternion(parentRotation).invert();
        ankle.bone.quaternion.copy(parentRotation)
          .multiply(footRotation.setFromAxisAngle(footAxis, exercise.pattern === 'calf-raise'
            ? .36 * progress : side === 'right' && exercise.pattern === 'split-squat' ? .48
              : side === 'right' && exercise.pattern === 'reverse-lunge' ? .48 * Math.min(1, progress / .40) : .03));
      }
    }
  }

  function poseArms(angles, secondaryPose, progress) {
    for (const [side, limb] of Object.entries(limbs)) {
      const { axes } = limb;
      const [liftFront, liftSide, turnShoulder, flexElbow, twist, flexWrist] =
        side === 'right' && secondaryPose ? secondaryPose : angles;
      if (exercise.shoulderTravel) {
        limb.shoulder.bone.position.y = limb.shoulder.pivot.y - trunk.pivot.y + exercise.shoulderTravel * progress;
      }
      if (side === 'right' && exercise.grip === 'single') {
        limb.shoulder.bone.rotation.set(.11, 0, exercise.pulley ? -.035 : .13);
        limb.elbow.bone.quaternion.setFromAxisAngle(axes.elbow, exercise.pulley ? .16 : .62);
        continue;
      }
      limb.shoulder.bone.quaternion.copy(abduction.setFromAxisAngle(axes.abduction, liftSide))
        .multiply(flexion.setFromAxisAngle(axes.flexion, liftFront))
        .multiply(rotation.setFromAxisAngle(axes.rotation, turnShoulder));
      limb.elbow.bone.quaternion.setFromAxisAngle(axes.elbow, flexElbow);
      limb.forearm.forEach(({ bone }, index) =>
        bone.quaternion.setFromAxisAngle(axes.twist, twist * (index + 1) / limb.forearm.length));
      limb.wrist.bone.quaternion.setFromAxisAngle(axes.wrist, flexWrist);
      const bend = smooth(flexElbow, .11, 2.25);
      limb.biceps.bone.scale.set(1 + .10 * bend, 1 - .15 * bend, 1 + .19 * bend);
      limb.biceps.bone.position.z = limb.biceps.pivot.z - limb.shoulder.pivot.z + .009 * bend;
      limb.brachialis.bone.scale.set(1 + .09 * bend, 1 - .09 * bend, 1 + .09 * bend);
    }
  }

  function pose(angles, forces = {}, preview, activity, secondaryPose, progress = 0) {
    if (exercise.articulated) {
      poseAttachment(angles, progress);
      exercise.gripConstraint?.({ limbs, grips, aimBone, values: angles, progress });
    } else {
      poseArms(angles, secondaryPose, progress);
    }
    if(exercise.captureOnly)return;
    if(catalog){
      const semantic=(id,name)=>{
        if(id==='hamstrings' && name==='hipHamstrings')return true;
        if(id==='abductors' && name==='gluteMedius')return true;
        if(id==='quadriceps' && name==='rectusFemoris')return true;
        return id===name;
      };
      for(const [key,{material}] of Object.entries(surfaces)){
        if(key==='body')continue;
        const [name,side]=key.split(':');
        const target=exercise.targets.find(id=>semantic(id,name));
        const helper=exercise.hybridHelpers?.find(id=>semantic(id,name));
        const activeSide=(!exercise.cuff&&exercise.grip!=='single') || side==='left';
        const model=forces?.bySide?.[side];
        const value=model?.[target??helper??name];
        const chosen=(target||helper)&&activeSide&&preview!=='overview';
        // Fixed anatomical target hue; the only additional brightness comes
        // from the actual computed activation. Absent/invalid estimates stay
        // qualitative and do not masquerade as zero or a measured force.
        if(!chosen){
          material.color.setHex(0xffffff);material.emissive.setHex(0x000000);
          material.emissiveIntensity=0;material.roughness=.88;material.vertexColors=true;
        }else{
          const color=target?muscles[target].color:exercise.hybridStabilizers?.includes(helper)?0x9db7cd:0xf5c277;
          const activation=value?.activation;
          const exertion=preview==='anatomy'?1:Number.isFinite(activation)?THREE.MathUtils.clamp(activation,0,1):0;
          material.color.setHex(color).multiplyScalar(target ? .64+.75*Math.sqrt(exertion) : .42+.5*Math.sqrt(exertion));
          material.vertexColors=false;material.roughness=.71;
          material.emissive.setHex(color);material.emissiveIntensity=.08+.15*exertion;
        }
        // Three recompiles the program when the vertex-colors flag changes.
        if(material.userData.vertexColors!==material.vertexColors){material.userData.vertexColors=material.vertexColors;material.needsUpdate=true;}
      }
    }else for (const id of exercise.targets) {
      const { color, scale } = muscles[id];
      const exertion = preview === 'overview' ? 0
        : preview === 'anatomy' ? 1 : activity ?? THREE.MathUtils.clamp((forces[id] ?? 0) / scale, 0, 1);
      const { material } = surfaces[id];
      material.color.setHex(preview === 'overview' ? 0x8b5046 : color).multiplyScalar(.48 + .63 * exertion);
      material.emissive.setHex(color);
      material.emissiveIntensity = exertion * .18;
    }
  }
  function snapshot(){
    figure.updateMatrixWorld(true);
    const pos=b=>b.getWorldPosition(vector()).toArray();
    const axis=(b,v)=>v.applyQuaternion(b.getWorldQuaternion(new THREE.Quaternion())).toArray();
    const signed=(bone,axis)=>2*Math.atan2(bone.quaternion.x*axis.x+bone.quaternion.y*axis.y+bone.quaternion.z*axis.z,bone.quaternion.w);
    return {pelvis:pos(torso.bone),pelvisUp:axis(torso.bone,vector(0,1,0)),trunkUp:axis(trunk.bone,vector(0,1,0)),
      sides:Object.fromEntries(Object.entries(limbs).map(([side,l])=>[side,{
        shoulder:pos(l.shoulder.bone),elbow:pos(l.elbow.bone),wrist:pos(l.wrist.bone),grip:pos(grips[side]),
        hip:pos(l.hip.bone),knee:pos(l.knee.bone),ankle:pos(l.ankle.bone),footForward:axis(l.ankle.bone,vector(0,0,1)),
        gripDirection:axis(grips[side],vector(1,0,0)),twist:signed(l.forearm.at(-1).bone,l.axes.twist),wristFlex:signed(l.wrist.bone,l.axes.wrist),
        wristDeviation:l.wrist.bone.quaternion.angleTo(new THREE.Quaternion())
      }]))};
  }
  return { grips, pose, snapshot, preparedReady, loadedFromPrepared:Boolean(prepared), ankle: limbs.left.ankle?.bone, orbitOrigin: torso.bone.getWorldPosition(new THREE.Vector3()) };
}
