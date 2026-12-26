// This module is imported lazily from the catalog and the actual scene.
import * as THREE from 'three';
import { exercises } from '../exercises.js';
import { loadEcorche } from '../ecorche.js';
import { createBarGripConstraint } from './grip-constraint.js';
import { hasPreparedRig } from './rig-cache.js';
import { preparedRigKey } from './rig-key.js';
export const hybridGroups=['latissimus','biceps','brachialis','brachioradialis','posterior','chest','externalRotators','triceps'];
export function hybridExercise(name){
  const source=exercises.find(e=>e.id==='lat-pulldown-'+name);
  if(!source)throw Error('Missing hybrid exercise');
  return {...source,targets:hybridGroups,preparedRigKey,gripConstraint:createBarGripConstraint(source)};
}
let warming;
export function prepareHybridRig(){
  if(!warming)warming=(async()=>{
    if(await hasPreparedRig(preparedRigKey))return true;
    const scene=new THREE.Scene();
    try{
      const person=await loadEcorche(scene,hybridExercise('wide'));
      return await person.preparedReady;
    }finally{
      const geoms=new Set(),mats=new Set(),skeletons=new Set();
      scene.traverse(o=>{if(o.geometry)geoms.add(o.geometry);if(o.material)mats.add(o.material);if(o.skeleton)skeletons.add(o.skeleton)});
      geoms.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());skeletons.forEach(s=>s.dispose());
    }
  })().catch(()=>false);
  return warming;
}
