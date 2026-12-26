"""Experimental quasi-static arm model; regenerate from the corrected hybrid rig captured by capture-hybrid-grips.mjs.
Requires myo-sim==0.3.0, mujoco==4.2.0, numpy and scipy. No measured EMG.
The torso is fixed; cables split a nominal 20 kg load equally between the hands.
"""
import json
from pathlib import Path
import numpy as np
from scipy.optimize import least_squares, lsq_linear
import mujoco as mj
import myo_sim

ROOT = Path(__file__).resolve().parents[1]
MODEL = 'myotorso_arms'
m, d = myo_sim.load(MODEL)
axes = ('elv_angle', 'shoulder_elv', 'shoulder_rot', 'elbow_flexion')
ids = [[int(m.joint(j+'_'+side).qposadr[0]) for j in (*axes, 'pro_sup')] for side in ('r', 'l')]
eq = []
for i in range(m.neq):
    if int(m.eq_type[i]) == int(mj.mjtEq.mjEQ_JOINT):
        j, k = m.eq_obj1id[i], m.eq_obj2id[i]
        eq.append((int(m.jnt_qposadr[j]), int(m.jnt_qposadr[k]) if k >= 0 else None, m.eq_data[i,:5].copy()))

def setq(x, pron):
    d.qpos[:] = m.qpos0
    d.qvel[:] = 0
    for side in range(2):
        d.qpos[ids[side]] = np.r_[x[side*4:side*4+4], pron]
    for a,b,p in eq:
        d.qpos[a] = np.polynomial.polynomial.polyval(d.qpos[b] if b is not None else 0, p)
    # Position and tendon geometry only; no simulation stepping.
    mj.mj_forward(m, d)

def points(side):
    return np.array([d.body(a+'_'+side).xpos.copy() for a in ('humerus','ulna','scaphoid')])

def unit(v):
    return v / max(np.linalg.norm(v), 1e-12)

def dirs(p):
    return np.r_[unit(p[1]-p[0]), unit(p[2]-p[1])]

def convert(p):
    # Écorché (x, up, forward) -> MyoSim (x, back, up).
    return np.asarray(p)[..., [0,2,1]] * np.array([1,-1,1])

GROUPS = {'latissimus': ('LAT1','LAT2','LAT3'), 'biceps': ('BIClong','BICshort'),
          'brachialis': ('BRA',), 'brachioradialis': ('BRD',),
          'posterior': ('DELT3',), 'chest': ('PECM1','PECM2','PECM3'),
          'externalRotators': ('INFSP','TMIN'), 'triceps': ('TRIlong','TRIlat','TRImed')}
group_ids = {key: [m.actuator(a+suf).id for a in names for suf in ('','_l')] for key,names in GROUPS.items()}
poses = json.loads((ROOT/'test/hybrid-poses.json').read_text())
result = {}
for variant in ('wide', 'medium', 'underhand'):
    prev = None
    samples = []
    # The model's forearm rotation is an imposed approximate pose, not a grip contact solution.
    pron = -1.2 if variant=='underhand' else 1.2
    for sample in poses[variant]:
        p = np.array(sample['pose']).reshape(-1,3)
        grip_center = np.asarray(sample['gripCenter'])
        tilt = np.arctan2((p[1]-p[0])[2], (p[1]-p[0])[1])
        c,s = np.cos(tilt),np.sin(tilt)
        rot = np.array([[1,0,0],[0,c,-s],[0,s,c]])
        target = dirs(convert((p@rot)[2:5]))
        m.opt.gravity[:] = convert(np.array([0,-9.81,0])@rot)
        def fun(v):
            setq(np.tile(v,2), pron)
            return np.r_[dirs(points('r'))-target,
                         (v-prev)*.015 if prev is not None else v*.002]
        lower = m.jnt_range[ids[0][:4],0]+1e-5
        upper = m.jnt_range[ids[0][:4],1]-1e-5
        seeds = [prev] if prev is not None else [np.array([a,e,r,b]) for a in (-1,0,1) for e in (1.5,2.7) for r in (-1,1) for b in (.2,1.3)]
        sol = min((least_squares(fun,np.clip(seed,lower,upper),bounds=(lower,upper),max_nfev=100) for seed in seeds), key=lambda x:x.cost)
        prev = sol.x
        x = np.tile(prev,2)
        setq(x,pron)
        # Compare upper and lower arm directions in anatomical joint space.
        joint_error = np.rad2deg(np.arccos(np.clip([np.dot(a,b) for a,b in zip(dirs(points('r')).reshape(2,3),target.reshape(2,3))],-1,1)))
        q0 = d.qpos.copy()
        bias = d.qfrc_bias.copy()
        w0 = np.array([points('r')[-1], points('l')[-1]])
        # Differentiate the constrained pose wrt independent coordinates.
        # This includes the prescribed scapula/clavicle rhythm in the derivatives.
        Jq = np.empty((m.nv,8)); Jl = np.empty((m.nu,8)); Jw = np.empty((2,3,8))
        for j in range(8):
            dx = np.zeros(8); dx[j]=1e-4
            setq(x+dx,pron)
            plus=(d.qpos.copy(),d.actuator_length.copy(),np.array([points('r')[-1],points('l')[-1]]))
            setq(x-dx,pron)
            minus=(d.qpos.copy(),d.actuator_length.copy(),np.array([points('r')[-1],points('l')[-1]]))
            Jq[:,j]=(plus[0]-minus[0])/(2e-4)
            Jl[:,j]=(plus[1]-minus[1])/(2e-4)
            Jw[:,:,j]=(plus[2]-minus[2])/(2e-4)
        setq(x,pron)
        tension = convert(unit(np.array([0,2.159,.116]) - grip_center)@rot)*20*9.81/2
        # Quasi-static equilibrium, ignores acceleration, seat/thigh forces and friction.
        demand = Jq.T @ bias - np.einsum('sij,i->j',Jw,tension)
        d.act[:]=0; mj.mj_forward(m,d); passive=np.minimum(0,d.actuator_force.copy())
        d.act[:]=1; mj.mj_forward(m,d); capacity=np.maximum(0,-d.actuator_force-passive)
        # Muscle actuator force is negative along the increasing tendon-length coordinate.
        passive_moment = Jl.T@passive
        A=-Jl.T*capacity
        rhs=demand-passive_moment
        # Small regularizer chooses a low-activation solution among non-unique equilibria.
        fit = lsq_linear(np.vstack([A,np.eye(m.nu)*.08]),np.r_[rhs,np.zeros(m.nu)],bounds=(0,1),tol=1e-7)
        active_force = capacity * fit.x
        # Residual indicates model insufficiency; do not silently present it as reliable.
        residual = float(np.linalg.norm(A@fit.x-rhs))
        groups = {key: round(float(np.sum(active_force[idx])/2),2) for key,idx in group_ids.items()}
        activation = {key: round(float(np.mean(fit.x[idx])),4) for key,idx in group_ids.items()}
        setq(x,pron)
        # Model native upper torso/arm points, aligned to the catalog's shoulder midpoint.
        body_names=['torso','clavicle_r','scapula_r','humerus_r','ulna_r','scaphoid_r','clavicle_l','scapula_l','humerus_l','ulna_l','scaphoid_l']
        mp=np.array([d.body(name).xpos.copy() for name in body_names])
        world=(mp[:,[0,2,1]]*np.array([1,1,-1]))@rot.T
        world += (p[2]+p[8])/2-(world[3]+world[8])/2
        samples.append({'forces':groups,'activation':activation,'residualNm':round(residual,3),
                        'angleErrorDeg':round(float(max(joint_error)),2),
                        'points':np.round(world,5).tolist()})
    result[variant]=samples
    print(variant, 'max residual',max(s['residualNm'] for s in samples),'angle error',max(s['angleErrorDeg'] for s in samples))
out={'model':MODEL,'myosimVersion':myo_sim.__version__,'mujocoVersion':mj.__version__,
     'loadKg':20,'pointNames':body_names,'variants':result}
(ROOT/'test').mkdir(exist_ok=True)
(ROOT/'test/myosim-data.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n')
