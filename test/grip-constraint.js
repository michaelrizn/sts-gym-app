import * as THREE from 'three';

// Only the experimental hybrid lat-bar exercises use this constraint.
// The source trajectory records wrist centres; the held bar belongs at
// the palm centre, not at a wrist position or an arbitrary pronation angle.
const X = new THREE.Vector3(1,0,0);
const vector = () => new THREE.Vector3();
const quat = () => new THREE.Quaternion();
function world(bone){return bone.getWorldPosition(vector());}
function unitProjection(v, axis){
  return v.clone().addScaledVector(axis,-v.dot(axis)).normalize();
}
const fingerAngles={index:[.32,.96,.72],middle:[.24,1.20,.88],ring:[.24,1.04,.96],little:[.08,.88,.64]};
function clamp(x,a,b){return Math.max(a,Math.min(b,x));}

export function createBarGripConstraint(exercise) {
  const width=exercise.spacing+.005;
  // A positive/negative direction chooses which side of the transverse grip
  // axis the thumb lies on: supinated vs pronated (not a mirrored palm).
  const desiredAxis=X.clone().multiplyScalar(exercise.palm==='up'?1:-1);
  function solveArm(limb, grip, target, pole, aimBone) {
    const {shoulder,elbow,wrist,forearm}=limb;
    wrist.bone.quaternion.identity();
    forearm.forEach(({bone})=>bone.quaternion.identity());
    const s=world(shoulder.bone), delta=target.clone().sub(s);
    const a=elbow.pivot.distanceTo(shoulder.pivot), b=wrist.pivot.distanceTo(elbow.pivot);
    const len=clamp(delta.length(),Math.abs(a-b)+1e-4,a+b-1e-4);
    const direction=delta.normalize();
    const along=(a*a-b*b+len*len)/(2*len);
    const height=Math.sqrt(Math.max(0,a*a-along*along));
    const bend=unitProjection(pole.clone().sub(s),direction);
    if(bend.lengthSq()<1e-7)bend.copy(unitProjection(new THREE.Vector3(0,-1,-.4),direction));
    const end=s.clone().addScaledVector(direction,len);
    const neutralDot=X.clone().applyQuaternion(grip.quaternion).dot(wrist.pivot.clone().sub(elbow.pivot).normalize());
    const neutralAngle=Math.acos(clamp(neutralDot,-1,1));
    const middleAt=angle=>s.clone().addScaledVector(direction,along)
      .addScaledVector(bend.clone().applyAxisAngle(direction,angle),height);
    // Pick the nearby elbow plane with the straightest wrist, not an arbitrary
    // shoulder roll. The recorded elbow direction is the regularizer.
    const score=angle=>{
      const forearm=end.clone().sub(middleAt(angle)).normalize();
      const deviation=Math.acos(clamp(forearm.dot(desiredAxis),-1,1))-neutralAngle;
      return deviation*deviation+.15*angle*angle;
    };
    let best=0,cost=Infinity;
    for(let i=-16;i<=16;i++){
      const angle=i*.055, value=score(angle);
      if(value<cost){best=angle;cost=value;}
    }
    let low=Math.max(-.88,best-.055),high=Math.min(.88,best+.055);
    // Refine continuously, avoiding a discrete elbow-plane jump during playback.
    for(let i=0;i<12;i++){
      const left=(2*low+high)/3,right=(low+2*high)/3;
      if(score(left)<score(right))high=right;else low=left;
    }
    const middle=middleAt((low+high)/2);
    aimBone(shoulder,elbow,middle.clone().sub(s));
    aimBone(elbow,wrist,end.clone().sub(middle));
  }
  function alignHand(limb, grip) {
    const {elbow,wrist,forearm,axes}=limb;
    const axis=world(wrist.bone).sub(world(elbow.bone)).normalize();
    const current=X.clone().applyQuaternion(grip.getWorldQuaternion(quat()));
    const a=unitProjection(current,axis), b=unitProjection(desiredAxis,axis);
    // The full change in pronation belongs to the forearm, not the wrist.
    const handedness=Math.sign(axes.twist.clone().applyQuaternion(elbow.bone.getWorldQuaternion(quat())).dot(axis));
    const twist=handedness*Math.atan2(axis.dot(vector().crossVectors(a,b)),clamp(a.dot(b),-1,1));
    forearm.forEach(({bone},i)=>bone.quaternion.setFromAxisAngle(axes.twist,twist*(i+1)/forearm.length));
    const turned=X.clone().applyQuaternion(grip.getWorldQuaternion(quat()));
    // A small residual swing is the physiological wrist deviation. The
    // resulting palm grip axis is exactly parallel to the straight bar.
    const correction=quat().setFromUnitVectors(turned,desiredAxis);
    const desired=correction.multiply(wrist.bone.getWorldQuaternion(quat()));
    wrist.bone.quaternion.copy(wrist.bone.parent.getWorldQuaternion(quat()).invert().multiply(desired));
  }
  return ({limbs,grips,aimBone,values})=>{
    for(const [side,limb] of Object.entries(limbs)){
      const sign=side==='left'?1:-1, first=side==='left'?8:2;
      const grip=grips[side];
      const pole=new THREE.Vector3().fromArray(values,(first+1)*3);
      // Fit phalanx flexion to the 28.6 mm diameter bar. The intermediate
      // joints no longer go through the cylinder centre.
      for(const [finger,angles] of Object.entries(fingerAngles)){
        limb.digits[finger].forEach(({bone},i)=>bone.quaternion.setFromAxisAngle(limb.axes.wrist,angles[i]));
      }
      const target=world(limb.wrist.bone);
      // A wide, fixed hand span needs slight elbow bend at the top to avoid
      // forcing the wrist sideways at the arm's maximum reach.
      if(exercise.variant==='wide')target.y-=.035*Math.max(0,(target.y-1.42)/.17);
      // First align the hand, then find the wrist position that puts the
      // palm centre at its stationary, symmetric contact on the rigid bar.
      // Keep the source wrist height/depth and elbow-pole trajectory.
      for(let i=0;i<8;i++){
        solveArm(limb,grip,target,pole,aimBone);
        alignHand(limb,grip);
        const error=sign*width-world(grip).x;
        if(Math.abs(error)<.00015)break;
        target.x+=error;
      }
    }
  };
}
