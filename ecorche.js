import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const modelUrl = 'https://cdn.jsdelivr.net/gh/Charleeh/ecorche@320805e06aee51e2e6f6b22533eb2a59d43f2d4d/model/ecorche.meshopt.glb';
const standingFloor = .0041;
const hipHeight = .878;
const kneeHeight = .454;
const floorOffset = hipHeight - kneeHeight + standingFloor - .022;
const vector = (...coordinates) => new THREE.Vector3(...coordinates);

// Écorché is a standing, unrigged mesh. Joint centres are in its original metre coordinates.
export async function loadEcorche(scene) {
  const { scene: anatomy } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl);
  anatomy.updateMatrixWorld(true);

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
  const limbs = {};
  for (const side of ['left', 'right']) {
    const sign = side === 'left' ? 1 : -1;
    const point = (x, y, z) => vector(x * sign, y, z);
    const shoulder = joint(torso, point(.163, 1.379, -.006));
    const elbow = joint(shoulder, point(.213, 1.112, -.008));
    const fingers = joint(elbow, point(.265, .794, .065));
    const hip = joint(torso, point(.093, hipHeight, .004));
    const knee = joint(hip, point(.080, kneeHeight, .003));
    const biceps = side === 'left' ? joint(shoulder, point(.178, 1.246, .014)) : shoulder;
    const brachialis = side === 'left' ? joint(shoulder, point(.205, 1.190, -.006)) : shoulder;
    limbs[side] = { shoulder, elbow, fingers, hip, knee, biceps, brachialis };
  }

  const surfaces = {
    body: { material: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88 }), parts: [] },
    biceps: { material: new THREE.MeshStandardMaterial({ color: 0xf77f64, roughness: .71 }), parts: [] },
    brachialis: { material: new THREE.MeshStandardMaterial({ color: 0xf3ca72, roughness: .71 }), parts: [] },
  };
  const smooth = (value, min, max) => THREE.MathUtils.smoothstep(value, min, max);

  function assignSkin(name, layer, center, position, skinIndex, skinWeight, surface) {
    const side = center.x < 0 ? 'right' : 'left';
    const { shoulder, elbow, fingers, hip, knee } = limbs[side];
    const arm = Math.abs(center.x) > .156 && center.y > .72 && center.y < 1.41 &&
      !/clavicle|scapula|pectoral|latissimus|serratus|trapezius/.test(name);
    const leg = center.y < .87 && !/sacrum|hip bone|lumbar/.test(name) ||
      /gluteus|iliacus|psoas|rectus femoris|sartorius|tensor fasciae|iliotibial/.test(name);
    const skeleton = layer === 'skeleton';
    for (let index = 0; index < position.count; index++) {
      const y = position.getY(index);
      let upper = torso;
      let lower = torso;
      let blend = 0;
      if (arm) {
        upper = surface === 'body' ? shoulder : limbs.left[surface];
        lower = elbow;
        blend = 1 - smooth(y, 1.071, 1.175);
        if (skeleton) {
          upper = /humerus/.test(name) ? shoulder : elbow;
          lower = fingers;
          blend = name.includes('phalanx') && !name.includes('thumb') ? 1 : 0;
        } else if (center.y < .90) {
          upper = elbow;
          lower = fingers;
          blend = (1 - smooth(y, .754, .814)) * .93;
        } else if (surface === 'body') {
          lower = blend > 0 ? elbow : shoulder;
          if (y > 1.31 && /deltoid|coracobrachialis/.test(name)) {
            upper = shoulder;
            lower = torso;
            blend = smooth(y, 1.31, 1.405);
          }
        }
      } else if (leg) {
        if (skeleton) {
          upper = /femur|patella/.test(name) ? hip : knee;
        } else if (y > kneeHeight + .052) {
          upper = torso;
          lower = hip;
          blend = 1 - smooth(y, .807, .964);
        } else {
          upper = hip;
          lower = knee;
          blend = 1 - smooth(y, .402, .506);
        }
      }
      skinIndex[index * 4] = upper.index;
      skinIndex[index * 4 + 1] = lower.index;
      skinWeight[index * 4] = 1 - blend;
      skinWeight[index * 4 + 1] = blend;
    }
  }

  const normalMatrix = new THREE.Matrix3();
  const transformedPosition = new THREE.Vector3();
  const transformedNormal = new THREE.Vector3();
  anatomy.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const { name = mesh.name, layer } = mesh.userData;
    const label = name.toLowerCase();
    const surface = /left biceps brachii/.test(label) ? 'biceps'
      : label === 'left brachialis' ? 'brachialis' : 'body';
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
      geometry.attributes.position, indices, weights, surface);
    geometry.setAttribute('skinIndex', new THREE.BufferAttribute(indices, 4));
    geometry.setAttribute('skinWeight', new THREE.BufferAttribute(weights, 4));
    surfaces[surface].parts.push(geometry);
  });

  scene.add(figure);
  figure.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones);
  for (const { material, parts } of Object.values(surfaces)) {
    if (!parts.length) throw new Error('Écorché anatomy layer is missing');
    const mesh = new THREE.SkinnedMesh(mergeGeometries(parts), material);
    mesh.frustumCulled = false;
    mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, .65, 0), 1.5);
    figure.add(mesh);
    mesh.bind(skeleton);
    parts.forEach((part) => part.dispose());
  }
  anatomy.traverse((mesh) => {
    if (mesh.isMesh) mesh.geometry.dispose();
  });

  torso.bone.position.y = -floorOffset;
  for (const { hip, knee } of Object.values(limbs)) {
    hip.bone.rotation.x = -Math.PI / 2;
    knee.bone.rotation.x = Math.PI / 2;
  }
  const { left, right } = limbs;
  left.shoulder.bone.rotation.z = .19;
  left.fingers.bone.rotation.x = -.93;
  right.shoulder.bone.rotation.set(.11, 0, .13);
  right.elbow.bone.rotation.x = -.62;

  const grip = new THREE.Group();
  // The bar lies across the palm, with fingertips curling around it.
  grip.position.copy(vector(.263, .802, .092).sub(left.elbow.pivot));
  grip.rotation.z = .09;
  left.elbow.bone.add(grip);

  function pose(angle, forces) {
    const bend = smooth(angle, .11, 2.25);
    left.elbow.bone.rotation.x = -angle;
    left.biceps.bone.scale.set(1 + .10 * bend, 1 - .15 * bend, 1 + .19 * bend);
    left.biceps.bone.position.z = left.biceps.pivot.z - left.shoulder.pivot.z + .009 * bend;
    left.brachialis.bone.scale.set(1 + .09 * bend, 1 - .09 * bend, 1 + .09 * bend);

    for (const [index, [name, color, reference]] of [
      ['biceps', 0xf77f64, 440], ['brachialis', 0xf3ca72, 341],
    ].entries()) {
      const exertion = THREE.MathUtils.clamp(forces[index] / reference, 0, 1);
      surfaces[name].material.color.setHex(color).multiplyScalar(.48 + .63 * exertion);
      surfaces[name].material.emissive.setHex(color);
      surfaces[name].material.emissiveIntensity = exertion * .18;
    }
  }
  return { grip, pose };
}
