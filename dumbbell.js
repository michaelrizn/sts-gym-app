import * as THREE from 'three';

export function createDumbbell({ handle = .16, radius = .049, plateScale = 1 } = {}) {
  const grip = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: 0xa49a91, roughness: .48, metalness: .3 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x2a2623, roughness: .79 });
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, handle, 16), steel);
  bar.rotation.z = Math.PI / 2;
  grip.add(bar);
  for (const side of [-1, 1]) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, .035, 8), rubber);
    plate.rotation.z = Math.PI / 2;
    plate.position.x = side * (handle / 2 - .007);
    plate.scale.set(plateScale, 1, plateScale);
    grip.add(plate);
  }
  return grip;
}
