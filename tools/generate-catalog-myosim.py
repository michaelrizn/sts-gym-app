"""Reproducible, quasi-static model estimates for all catalog exercises.
Capture displayed rig positions with capture-catalog.mjs first.
Python: myo-sim==0.3.0, mujoco==4.2.0, numpy, scipy.
No EMG, inertial load, subject-specific geometry, or calibrated support forces.
"""
import json, sys, os, math
from pathlib import Path
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.optimize import least_squares, lsq_linear
import myo_sim
import mujoco as mj
ROOT=Path(__file__).resolve().parents[1]
UPPER=('elv_angle','shoulder_elv','shoulder_rot','elbow_flexion','pro_sup','deviation','flexion')
LOWER=('hip_flexion','hip_adduction','hip_rotation','knee_angle','ankle_angle')
LEG_PROFILES={'squat','splitSquat','hinge','calfRaise','hipBack','hipOut','hipIn','diagonal','kneeDrive','kneeCurl','kneeExtension'}
GROUPS={
'biceps':('BIClong','BICshort'),'brachialis':('BRA',),'brachioradialis':('BRD',),
'anterior':('DELT1',),'lateral':('DELT2',),'posterior':('DELT3',),'triceps':('TRIlong','TRIlat','TRImed'),
'latissimus':('LAT1','LAT2','LAT3'),'chest':('PECM1','PECM2','PECM3'),'externalRotators':('INFSP','TMIN'),
'wristFlexors':('FCR','FCU'),'wristExtensors':('ECRL','ECRB','ECU'),
'abdominals':('rect_abd',),'gluteus':('glmax1','glmax2','glmax3'),'gluteMedius':('glmed1','glmed2','glmed3'),
'abductors':('glmed1','glmed2','glmed3','glmin1','glmin2','glmin3'),
'adductors':('addbrev','addlong','addmagDist','addmagIsch','addmagMid','addmagProx'),
'hipHamstrings':('bflh','semimem','semiten'),'hamstrings':('bflh','bfsh','semimem','semiten'),
'quadriceps':('recfem','vasint','vaslat','vasmed'),'rectusFemoris':('recfem',),
'iliopsoas':('iliacus','psoas'),'calves':('gaslat','gasmed','soleus'),
 'teresMajor':('TMAJ',),'supraspinatus':('SUPSP',),'tensorFasciae':('tfl',),'sartorius':('sart',),'gracilis':('grac',),
 'obliques':tuple('EO'+str(i) for i in range(1,7))+tuple('IO'+str(i) for i in range(1,7)),
 'spinalErectors':tuple('IL_L'+str(i) for i in range(1,5))+tuple('LTpL_L'+str(i) for i in range(1,6))}
UPPER_GROUPS={'biceps','brachialis','brachioradialis','anterior','lateral','posterior','triceps','latissimus','chest','externalRotators','wristFlexors','wristExtensors','teresMajor','supraspinatus'}
def cv(x):return np.array(x)[...,[0,2,1]]*np.array([1,-1,1])
def unit(x):return x/max(np.linalg.norm(x),1e-12)
def angle(a,b):return float(np.rad2deg(np.arccos(np.clip(np.dot(unit(a),unit(b)),-1,1))))
def vector(a):return np.asarray(a,dtype=float)
def directions(pts):return np.array([unit(b-a) for a,b in zip(pts,pts[1:])])
def init():
 global m,d,eq,coords,groups,bodymass
 m,d=myo_sim.load('myofullbody'); bodymass=float(m.body_mass.sum())
 eq=[]
 for i in range(m.neq):
  if m.eq_type[i]!=int(mj.mjtEq.mjEQ_JOINT):continue
  j,k=m.eq_obj1id[i],m.eq_obj2id[i]
  eq.append((int(m.jnt_qposadr[j]),int(m.jnt_qposadr[k]) if k>=0 else None,m.eq_data[i,:5].copy()))
 coords={s:{n:m.joint(n+'_'+a).id for n in UPPER+LOWER} for s,a in [('right','r'),('left','l')]}
 groups={}
 for s,a in [('right','r'),('left','l')]:
  groups[s]={}
  for label,names in GROUPS.items():
   ids=[]
   for n in names:
    name=n+('' if a=='r' and label in UPPER_GROUPS else '_'+a)
    i=mj.mj_name2id(m,mj.mjtObj.mjOBJ_ACTUATOR,name)
    if i>=0:ids.append(i)
   if ids:groups[s][label]=ids
def address(j):return int(m.jnt_qposadr[j])
def apply_eq():
 for a,b,p in eq:
  d.qpos[a]=m.qpos0[a]+np.polynomial.polynomial.polyval(d.qpos[b]-m.qpos0[b] if b is not None else 0,p)
def kin():
 apply_eq();mj.mj_kinematics(m,d)
def pts(names,s):return np.array([d.body(n+'_'+('r' if s=='right' else 'l')).xpos.copy() for n in names])
def solve_side(side,kind,sample,prev):
 jids=[coords[side][n] for n in (UPPER if kind=='arm' else LOWER)]
 qids=[address(j) for j in jids]; lo=m.jnt_range[jids,0]+1e-6;hi=m.jnt_range[jids,1]-1e-6
 if kind=='arm':
  # Forearm rotation from the visible rig. Fit the hand direction too, so
  # wrist flexion is not inferred solely from the shoulder/elbow pose.
  target=directions(cv([sample[n] for n in ('shoulder','elbow','wrist','grip')]))
  pron=np.clip(-1.2+sample['twist']*.98,lo[4],hi[4])
  def actual():
   return directions(pts(('humerus','ulna','scaphoid','thirdmc'),side))
  def f(x):
   d.qpos[qids]=x;kin();v=actual()
   return np.r_[(v[:2]-target[:2]).ravel(),.35*(v[2]-target[2]),.12*(x[4]-pron),.025*(x-(prev if prev is not None else np.zeros(7)))]
  base=np.array([0,1.3,0,1,pron,0,0])
  seeds=[prev] if prev is not None else [np.array([a,e,r,b,pron,0,0]) for a in (-1,0,1) for e in (.15,1.5,2.7) for r in (-1,1) for b in (.3,1.5)]
 else:
  target=np.vstack([directions(cv([sample[n] for n in ('hip','knee','ankle')])),unit(cv(sample['footForward']))])
  def actual():
   p=pts(('femur','tibia','talus','calcn','toes'),side)
   return np.vstack([directions(p[:3]),unit(p[-1]-p[-2])])
  def f(x):
   d.qpos[qids]=x;kin();v=actual()
   return np.r_[(v[:2]-target[:2]).ravel(),.30*(v[2]-target[2]),.025*(x-(prev if prev is not None else np.zeros(5)))]
  base=np.array([.25,0,0,.4,0]); seeds=[prev] if prev is not None else [base,np.array([1.3,0,0,1.5,0]),np.array([-.3,-.4,0,.4,0])]
 def run(seed):return least_squares(f,np.clip(seed,lo,hi),bounds=(lo,hi),max_nfev=55,ftol=1e-6,gtol=1e-6,xtol=1e-6)
 if prev is not None:
  best=run(prev)
  if best.cost>.02:
   best=min([best,run(base)],key=lambda a:a.cost)
 else: best=min(map(run,seeds),key=lambda a:a.cost)
 d.qpos[qids]=best.x;kin();v=actual()
 return best.x,max(angle(a,b) for a,b in zip(v[:2],target[:2])),angle(v[2],target[2])
def project(jids):
 # Derivative of constrained qpos with respect to independent coordinates.
 # Free-root stays fixed. MuJoCo joint equality polynomial uses qpos0 offsets.
 q0=d.qpos.copy(); J=np.empty((m.nv,len(jids)))
 for c,j in enumerate(jids):
  k=address(j); d.qpos[:]=q0;d.qpos[k]+=1e-5;apply_eq();plus=d.qpos.copy()
  d.qpos[:]=q0;d.qpos[k]-=1e-5;apply_eq();minus=d.qpos.copy()
  mj.mj_differentiatePos(m,J[:,c].copy(),2e-5,minus,plus) if False else None
  col=np.empty(m.nv);mj.mj_differentiatePos(m,col,2e-5,minus,plus);J[:,c]=col
 d.qpos[:]=q0;return J
def jac(body,point):
 j=np.zeros((3,m.nv));jr=np.zeros_like(j);mj.mj_jac(m,d,j,jr,point,body);return j
def load_force(e,snapshot):
 forces=[]
 working=['left'] if e['grip']=='single' or e['cuff'] else ['right','left']
 if e['load']['kind']=='cable':
  center=np.mean([vector(snapshot['sides'][s]['ankle' if e['cuff'] else 'grip']) for s in working],axis=0)
  direction=cv(unit(vector(e['outlet'])-center)); amount=e['load']['kg']*9.81/len(working)
 else:
  direction=np.array([0,0,-1.]);amount=e['load']['kg']*9.81/(len(working) if e['grip']=='shared' else 1)
 for s in working:
  name=('tibia_' if e['cuff'] else 'thirdmc_')+('r' if s=='right' else 'l')
  body=m.body(name).id
  at=d.body(('talus_' if e['cuff'] else 'thirdmc_')+('r' if s=='right' else 'l')).xpos.copy()
  forces.append((body,at,direction*amount))
 return forces
def solve_sample(e,snapshot,prev):
 d.qpos[:]=m.qpos0;d.qvel[:]=0;d.act[:]=0
 tilt=math.atan2(snapshot['pelvisUp'][2],snapshot['pelvisUp'][1])
 trunk=math.atan2(snapshot['trunkUp'][2],snapshot['trunkUp'][1])
 d.qpos[3:7]=[math.cos(tilt/2),math.sin(tilt/2),0,0]
 d.qpos[address(m.joint('flex_extension').id)]=np.clip(-(trunk-tilt),-1.35,.7538);kin()
 leg=e['profile'] in LEG_PROFILES; spine=e['profile']=='crunch'
 active=['left'] if e['grip']=='single' or e['cuff'] else ['left','right']
 errors=[]; wristErrors=[]; jids=[]
 for s in ('right','left'):
  for kind in ('arm','leg'):
   # Arm positions matter for centre of mass even in leg exercises.
   prior=prev.get((s,kind)); p,err,hand=solve_side(s,kind,snapshot['sides'][s],prior);prev[s,kind]=p
   if s in active and ((kind=='arm' and not leg) or (kind=='leg' and leg)):
    errors.append(err)
    if kind=='arm': wristErrors.append(hand)
   if s in active and kind=='arm' and not leg and not spine:
    jids.extend(coords[s][n] for n in UPPER)
   if s in active and kind=='leg' and leg:
    jids.extend(coords[s][n] for n in LOWER)
 if spine:jids.append(m.joint('flex_extension').id)
 # Keep the trunk/pelvis fixed except the explicit crunch DOF.
 J=project(jids);mj.mj_forward(m,d);bias=J.T@d.qfrc_bias.copy()
 loads=load_force(e,snapshot); balance='fixed posture; no measured support'
 if leg and not e['cuff']:
  # Approximate static floor reaction. Distribution follows COM projection
  # between foot support points; not inverse dynamics or measured force plates.
  total=np.array([0.,0.,bodymass*9.81])-sum((f for _,_,f in loads),np.zeros(3))
  feet=[]
  for s in ('right','left'):
   suf='r' if s=='right' else 'l'; heel=d.body('calcn_'+suf).xpos.copy();toe=d.body('toes_'+suf).xpos.copy()
   at=toe if e['profile']=='calfRaise' else .45*heel+.55*toe
   feet.append((m.body('calcn_'+suf).id,at))
  ab=feet[1][1][:2]-feet[0][1][:2];co=d.subtree_com[0,:2];w=float(np.clip(np.dot(co-feet[0][1][:2],ab)/max(np.dot(ab,ab),1e-9),.05,.95))
  loads.extend((b,p,total*t) for (b,p),t in zip(feet,[1-w,w]));balance='estimated static floor reaction'
 if spine:balance='fixed pelvis; cable and gravity; knee support not calibrated'
 demand=bias.copy()
 for b,p,f in loads:demand-=J.T@jac(b,p).T@f
 moment=np.zeros((m.nu,m.nv))
 for i,(start,count) in enumerate(zip(d.moment_rowadr,d.moment_rownnz)):
  moment[i,d.moment_colind[start:start+count]]=d.actuator_moment[start:start+count]
 B=moment@J
 d.act[:]=0;mj.mj_forward(m,d);passive=np.minimum(0,d.actuator_force.copy())
 d.act[:]=1;mj.mj_forward(m,d);cap=np.maximum(0,-d.actuator_force-passive)
 A=-B.T*cap;rhs=demand-B.T@passive
 cols=np.nonzero(np.linalg.norm(A,axis=0)>1e-5)[0]
 x=np.zeros(m.nu)
 if len(cols):
  M=A[:,cols];fit=lsq_linear(np.vstack([M,np.eye(len(cols))*.08]),np.r_[rhs,np.zeros(len(cols))],bounds=(0,1),tol=1e-6,max_iter=80)
  x[cols]=fit.x
 residual=float(np.linalg.norm(A@x-rhs));err=max(errors,default=0);werr=max(wristErrors,default=0)
 demandNorm=float(np.linalg.norm(rhs))
 available=bool(err<=12 and residual<=max(3,.15*demandNorm) and (leg or spine or werr<=35))
 reason='' if available else 'pose mismatch' if err>12 or werr>35 else 'static moment residual'
 scope='full'; partialResidual=None
 if not available and reason=='static moment residual' and err<=12 and werr<=35:
  # Constrained-joint estimate if a full selected-DOF equilibrium is
  # impossible. This is a separate calculation with other DOFs externally
  # fixed, never relabelled as full equilibrium.
  wanted={'triceps':('elbow_flexion',),'curl':('elbow_flexion',),'hammer':('elbow_flexion',),
   'reverseCurl':('elbow_flexion',),'lateral':('shoulder_elv',),'front':('shoulder_elv',),
   'straightPull':('shoulder_elv','elv_angle'),'highRow':('shoulder_elv','elbow_flexion'),
   'row':('shoulder_elv','elbow_flexion'),'hipBack':('hip_flexion',),'diagonal':('hip_flexion','hip_adduction'),
   'kneeCurl':('knee_angle',),'kneeExtension':('knee_angle',)}.get(e['profile'],())
  ii=[i for i,j in enumerate(jids) if any(m.joint(j).name.startswith(k+'_') for k in wanted)]
  if ii:
   P=A[ii,:];r=rhs[ii];c=np.nonzero(np.linalg.norm(P,axis=0)>1e-5)[0]
   if len(c):
    F=lsq_linear(np.vstack([P[:,c],np.eye(len(c))*.08]),np.r_[r,np.zeros(len(c))],bounds=(0,1),tol=1e-6,max_iter=80)
    px=np.zeros(m.nu);px[c]=F.x;partialResidual=float(np.linalg.norm(P@px-r))
    if partialResidual<=max(2,.12*np.linalg.norm(r)):
     available=True;scope='partial';reason='isolated joint estimate; remaining joints fixed externally';x=px;A=P
 # Keep diagnostic estimates for auditing, not UI if the fit fails.
 bySide={s:{} for s in ('left','right')}
 labels=set(e['targets']+e['helpers'])
 for s in active:
  for name in sorted(labels):
   ix=groups[s].get(name)
   if not ix:continue
   if not np.any(np.linalg.norm(A[:,ix],axis=0)>.0001):continue
   if available:bySide[s][name]={'force':round(float(np.sum(cap[ix]*x[ix])),2),'activation':round(float(np.mean(x[ix])),4)}
 if not any(bySide.values()) and available:reason='target/assist muscles not actuated in this model'
 return {'bySide':bySide,'angleErrorDeg':round(err,2),'handErrorDeg':round(werr,2),'residualNm':round(residual,3),
  'demandNm':round(demandNorm,3),'available':available,'reason':reason,'balance':balance,'scope':scope,'partialResidualNm':None if partialResidual is None else round(partialResidual,3)}
def exercise(e):
 prev={};samples=[]
 frames=e['samples'] if e['alternate'] else e['samples'][:13]
 for snapshot in frames:
  samples.append(solve_sample(e,snapshot,prev))
 if not e['alternate']:samples=samples+samples[-2::-1]
 out={'id':e['id'],'model':'myofullbody','myosimVersion':myo_sim.__version__,'mujocoVersion':mj.__version__,
  'load':e['load'],'samples':samples,'qualitative':sorted(set(e['targets']+e['helpers'])-set(GROUPS)),
  'assumption':'quasi-static estimate, no measured EMG; prescribed motion; generic subject and external load'}
 (ROOT/'models/myosim'/f"{e['id']}.json").write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
 print(e['id'],sum(s['available'] for s in samples),round(max(s['angleErrorDeg'] for s in samples),1),round(max(s['residualNm'] for s in samples),1),flush=True)
 return out
if __name__=='__main__':
 poses=json.loads(Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/gym-catalog-poses.json').read_text())
 (ROOT/'models/myosim').mkdir(exist_ok=True)
 if len(sys.argv)>2:poses=[e for e in poses if e['id'] in sys.argv[2:]]
 with ProcessPoolExecutor(max_workers=min(4,len(poses)),initializer=init) as p:list(p.map(exercise,poses))
