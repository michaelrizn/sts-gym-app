import * as THREE from 'three';
import {catalog,hybridExercise,rigTopology} from './catalog-hybrid.js';
import {loadEcorche} from './ecorche.js';
import {hasPreparedRig} from './test/rig-cache.js';
const warmed=new Map();
export function prepareCatalogRig(id){
 const e=catalog.find(e=>e.id===id)??catalog.find(e=>e.id==='lat-pulldown-wide');
 const topology=rigTopology(e);
 if(warmed.has(topology))return warmed.get(topology);
 const job=(async()=>{
   const scene=new THREE.Scene(),exercise=hybridExercise(e);
   if(await hasPreparedRig(exercise.preparedRigKey,true))return true;
   try{const p=await loadEcorche(scene,exercise);return await p.preparedReady;}
   finally{
    const geometries=new Set(),materials=new Set(),skeletons=new Set();
    scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.material)materials.add(o.material);if(o.skeleton)skeletons.add(o.skeleton);});
    geometries.forEach(g=>g.dispose());materials.forEach(m=>m.dispose());skeletons.forEach(s=>s.dispose());
   }
 })().catch(()=>false);
 warmed.set(topology,job);return job;
}
