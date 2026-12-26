import * as THREE from 'three';
import { createBarGripConstraint } from './test/grip-constraint.js';
const world=b=>b.getWorldPosition(new THREE.Vector3());
function neutralContact(fixedHalf){
 return ({limbs,grips,aimBone})=>{
  // Keep the neutral wrist in its anatomical plane. Move the elbow/wrist
  // with 2-bone IK to the actual grip contact, not by bending the wrist.
  const l=world(grips.left),r=world(grips.right),center=l.clone().lerp(r,.5);
  const half=fixedHalf??Math.max(.083,(l.x-r.x)/2);
  for(const [side,limb] of Object.entries(limbs)){
    const sign=side==='left'?1:-1;
    const {wrist,elbow,shoulder}=limb;
    const target=world(wrist.bone),pole=world(elbow.bone);
    const desired=center.clone().add(new THREE.Vector3(sign*half,0,0));
    const a=elbow.pivot.distanceTo(shoulder.pivot),b=wrist.pivot.distanceTo(elbow.pivot);
    for(let i=0;i<16;i++){
      const delta=desired.clone().sub(world(grips[side]));
      if(delta.length()<.00015)break;
      target.add(delta);
      const s=world(shoulder.bone),d=target.clone().sub(s),len=THREE.MathUtils.clamp(d.length(),Math.abs(a-b)+1e-4,a+b-1e-4);d.normalize();
      const along=(a*a-b*b+len*len)/(2*len),height=Math.sqrt(Math.max(0,a*a-along*along));
      const bend=pole.clone().sub(s);bend.addScaledVector(d,-bend.dot(d)).normalize();
      const middle=s.clone().addScaledVector(d,along).addScaledVector(bend,height);
      aimBone(shoulder,elbow,middle.clone().sub(s));aimBone(elbow,wrist,s.clone().addScaledVector(d,len).sub(middle));
    }
  }
 };
}
export function createCatalogGripConstraint(e){
  if(e.grip==='single')return null;
  if(e.attachment==='rope')return neutralContact();
  if(e.attachment==='parallel-grip')return neutralContact((e.spacing??.105)+.005);
  if(!['straight-bar','lat-bar','v-bar','parallel-grip'].includes(e.attachment))return null;
  const span=e.spacing??(e.attachment==='v-bar'?.13:e.attachment==='parallel-grip'?.105:e.attachment==='lat-bar'
    ?(/wide/.test(e.variant)?.29:/medium|underhand/.test(e.variant)?.18:.26):.17);
  return createBarGripConstraint({...e,spacing:span});
}
