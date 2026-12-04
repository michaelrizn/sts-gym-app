import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { attachCableAccessory } from './cable-accessory.js';

function removeParkedCable(machine) {
  const cable = machine.children.find((part) => part.material?.name === 'Cable');
  if (!cable) throw new Error('Missing cable geometry in Lat Pulldown');
  const geometry = cable.geometry;
  const { position } = geometry.attributes;
  const kept = [];
  for (let i = 0; i < geometry.index.count; i += 3) {
    const face = [geometry.index.getX(i), geometry.index.getX(i + 1), geometry.index.getX(i + 2)];
    if (!face.every((vertex) => position.getZ(vertex) > .242)) kept.push(...face);
  }
  geometry.setIndex(kept);
}

export async function createLatPulldown(exercise) {
  const url = new URL('./models/lat-pulldown.glb', import.meta.url);
  const { scene: tower } = await new GLTFLoader().loadAsync(url.href);
  if (!exercise) return { tower };

  const originalBar = tower.getObjectByName('Lat_Bar');
  originalBar.removeFromParent();
  removeParkedCable(tower.getObjectByName('Machine'));
  const roller = tower.getObjectByName('Knee_Rollers');
  if (exercise.seated) roller.position.y = .654;
  tower.rotation.y = Math.PI;
  tower.position.z = exercise.seated ? .37 : exercise.pattern === 'facePull' ? 1.59 : 1.14;
  tower.updateMatrixWorld(true);
  const outlet = tower.localToWorld(new THREE.Vector3(0, 2.159, .254));
  const attach = (scene, grips, ankle) => attachCableAccessory(scene, grips, ankle, exercise, {
    outlet, originalBar: exercise.attachment === 'lat-bar' ? originalBar : null,
  });
  // From the athlete's front, the rear column would sit between the camera
  // and the athlete. Cut the column only in that view, retaining the seat.
  const frontCut = new THREE.Plane(new THREE.Vector3(0, 0, -1), outlet.z + .32);
  const materials = new Set();
  tower.traverse((part) => { if (part.isMesh) materials.add(part.material); });
  for (const material of materials) material.clippingPlanes = [frontCut];
  let clipped = true;
  const showFront = (enabled) => {
    if (enabled === clipped) return;
    clipped = enabled;
    for (const material of materials) material.clippingPlanes = enabled ? [frontCut] : [];
  };
  return { tower, outlet, attach, showFront };
}
