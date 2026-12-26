import { exercises, muscles } from './exercises.js';
import { attachmentExercises } from './cable-attachments.js';
import { attachmentRig } from './attachment-motion.js';
import { samplePose } from './physics.js';
import { preparedRigKey } from './test/rig-key.js';
import { createBarGripConstraint } from './test/grip-constraint.js';
import { createCatalogGripConstraint } from './catalog-grip.js';

export const catalog=[...exercises,...attachmentExercises.map(attachmentRig)];
const helpers={
 curl:['brachioradialis'],hammer:[],reverseCurl:['biceps','wristExtensors'],
 press:[],lateral:['supraspinatus'],front:['chest'],
 triceps:[],wristFlex:[],wristExtend:[],
 latPull:['teresMajor','biceps','brachialis','brachioradialis','posterior','chest'],
 straightPull:['teresMajor','posterior','triceps'],row:['teresMajor','posterior','biceps','brachialis','brachioradialis'],
 bentRow:['teresMajor','posterior','biceps','brachialis','brachioradialis'],highRow:['biceps','brachialis','brachioradialis'],
 reverseFly:['externalRotators'],facePull:['biceps','brachialis'],fly:['anterior'],
 crunch:['obliques'],hinge:['adductors'],squat:['adductors','hipHamstrings'],splitSquat:['adductors','hipHamstrings'],
 hipBack:['hipHamstrings'],hipOut:['tensorFasciae'],hipIn:['gracilis'],diagonal:['abductors','hipHamstrings','tensorFasciae'],kneeDrive:['sartorius','tensorFasciae'],kneeCurl:['calves'],kneeExtension:[],
 calfRaise:[],shrug:['levatorScapulae'],
};
const stabilizers={
 press:['upperTrapezius','lowerTrapezius','serratus'],lateral:['upperTrapezius','lowerTrapezius','serratus','externalRotators'],
 front:['upperTrapezius','serratus'],latPull:['upperBack','lowerTrapezius','externalRotators'],
 straightPull:['upperBack','abdominals'],row:['spinalErectors'],bentRow:['spinalErectors','abdominals'],
 highRow:['externalRotators'],facePull:['lowerTrapezius'],reverseFly:['externalRotators'],
 hinge:['spinalErectors','abdominals'],squat:['spinalErectors','abdominals','gluteMedius'],
 splitSquat:['gluteMedius','abdominals'],kneeExtension:['iliopsoas','abdominals'],
 hipOut:['abdominals'],hipIn:['abdominals'],hipBack:['abdominals'],diagonal:['abdominals'],
};
// Atlas geometry is shared by topology, not repeated for each of 120 cards.
export function rigTopology(e){
 return [e.articulated?'art':'angles',e.pattern==='crunch'?'lumbar':'trunk',e.articulated&&(e.standing||e.hingedSeat)?'pelvis':'normal',e.lean?'lean':'upright'].join('-');
}
export function hybridExercise(source,{captureOnly=false}={}){
 const e={...source,catalogHybrid:true,captureOnly,preparedRigKey:preparedRigKey+':'+rigTopology(source),
   hybridHelpers:[...new Set([...(helpers[source.profile]??[]),...(stabilizers[source.profile]??[])])].filter(g=>!source.targets.includes(g)),
   hybridStabilizers:(stabilizers[source.profile]??[]).filter(g=>!source.targets.includes(g))};
 // Keep the separately validated lat-pulldown solution exactly as in the
 // experimental scene; all other cable bars use handle-specific constraints.
 if(['lat-pulldown-wide','lat-pulldown-medium','lat-pulldown-underhand'].includes(e.id))
   e.gripConstraint=createBarGripConstraint(e);
 else if(e.articulated&&!e.cuff&&e.pulley)e.gripConstraint=createCatalogGripConstraint(e);
 return e;
}
export function nominalLoad(e){
 const kg=e.cuff?5:e.grip==='single'||['fly','lateral','front','facePull','triceps','curl','hammer','reverseCurl','highRow','straightPull'].includes(e.profile)?5:20;
 return e.pulley ? {kg,kind:'cable',label:kg+' кг · условное натяжение блока'}
   : {kg:e.mass,kind:'dumbbell',label:e.mass+' кг '+(e.grip==='shared'?'· одна гантель на две руки':e.grip==='single'?'· рабочая рука':'· на каждую гантель')};
}
export function cableOutlet(e){
 if(!e.pulley)return null;
 if(e.equipmentId==='latPulldown')return [0,2.159,(e.seated ? .37:e.pattern==='facePull'?1.59:1.14)-.254];
 return [e.tower[0],e.pulley==='high'?2.105:.167,e.tower[1]];
}
export function angularFrame(e,phase){
 if(e.mechanism==='original-curl')e={...e,start:[0,11,0,9,0,0],end:[0,11,0,120,0,0]};
 const progress=(1-Math.cos(phase*2*Math.PI))/2;
 return {pose:samplePose(e,e.alternate?Math.min(1,phase*2):phase),
 secondaryPose:e.alternate?samplePose(e,Math.max(0,phase*2-1)):undefined,progress};
}
export function sampleHybrid(dataset,phase){
 const samples=dataset.samples;
 const pos=Math.max(0,Math.min(1,phase))*(samples.length-1);
 const a=samples[Math.floor(pos)],b=samples[Math.min(samples.length-1,Math.floor(pos)+1)],t=pos%1;
 const bySide={};
 for(const side of ['left','right']){
  bySide[side]={};
  for(const name of new Set([...Object.keys(a.bySide[side]),...Object.keys(b.bySide[side])])){
   const x=a.bySide[side][name],y=b.bySide[side][name];
   if(a.available&&b.available&&x&&y&&Number.isFinite(x.activation)&&Number.isFinite(y.activation))
    bySide[side][name]={force:x.force+(y.force-x.force)*t,activation:x.activation+(y.activation-x.activation)*t};
  }
 }
 return {bySide,error:Math.max(a.angleErrorDeg,b.angleErrorDeg),residual:Math.max(a.residualNm,b.residualNm),
  available:a.available&&b.available,reason:a.reason||b.reason||'',scope:a.scope==='partial'||b.scope==='partial'?'partial':'full',balance:a.balance};
}
export const muscleLabel=id=>muscles[id]?.name??id;
