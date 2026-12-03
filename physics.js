import { simulateCurl } from './curl-physics.js';

const sampleCount = 240;
export const radians = (degrees) => degrees * Math.PI / 180;

// Locations in the atlas bind pose. Both the rendered rig and MuJoCo share these offsets.
export const jointPoints = {
  trunk: [0, .878, .004],
  shoulder: [.163, 1.379, -.006],
  elbow: [.213, 1.112, -.008],
  wrist: [.253, .876, .042],
  grip: [.263, .802, .092],
};
const xyz = (values) => values.join(' ');
const offset = (a, b) => jointPoints[a].map((value, index) => value - jointPoints[b][index]);

const unit = (values) => {
  const length = Math.hypot(...values);
  return values.map((value) => value / length);
};
const forearm = unit(offset('wrist', 'elbow'));
const perpendicular = (direction, axis) => {
  const projection = direction.reduce((sum, value, index) => sum + value * axis[index], 0);
  return unit(direction.map((value, index) => value - projection * axis[index]));
};

// Left-side axes in the bind pose. Reflection reverses the Y and Z components
// of a rotation axis for the right side, while the X component keeps its sign.
export const armAxes = {
  abduction: [0, 0, 1],
  flexion: [-1, 0, 0],
  rotation: unit(offset('shoulder', 'elbow')),
  elbow: perpendicular([-1, 0, 0], forearm),
  twist: forearm,
  wrist: perpendicular([-1, .09, .04], forearm),
};

const axes = Object.keys(armAxes);
const makeJoint = (axis) =>
  `<joint name="${axis}" axis="${xyz(armAxes[axis])}" damping="0.025" armature="0.001"/>`;

// Constant representative moment arms (m) and peak isometric forces (N).
// These simplified lines of action are estimated for teaching, not subject-specific parameters.
const lines = [
  ['abduction', 'lateral', .043, 1100], ['abduction', 'anterior', .021, 460],
  ['abduction', 'adductors', -.042, 1250],
  ['flexion', 'anterior', .04, 1050], ['flexion', 'posterior', -.038, 950],
  ['rotation', 'internalRotators', .035, 740], ['rotation', 'externalRotators', -.032, 680],
  ['elbow', 'biceps', .04, 770], ['elbow', 'brachialis', .032, 670],
  ['elbow', 'brachioradialis', .034, 400], ['elbow', 'triceps', -.032, 1300],
  ['twist', 'supinators', -.018, 480], ['twist', 'pronators', .019, 480],
  ['wrist', 'wristFlexors', .022, 490], ['wrist', 'wristExtensors', -.022, 470],
];

export function samplePose(exercise, phase) {
  const progress = (1 - Math.cos(phase * 2 * Math.PI)) / 2;
  if (!exercise.middle) {
    return exercise.start.map((start, i) => radians(start + (exercise.end[i] - start) * progress));
  }
  const first = progress < .5;
  const a = first ? exercise.start : exercise.middle;
  const b = first ? exercise.middle : exercise.end;
  const t = first ? progress * 2 : progress * 2 - 1;
  const eased = t ** 3 * (t * (6 * t - 15) + 10);
  return a.map((start, i) => radians(start + (b[i] - start) * eased));
}

function createModel(mj, exercise, mass) {
  const loads = lines.map(([axis, name, arm, strength], index) => ({
    axis: axes.indexOf(axis), name, arm, strength: name === 'biceps' && exercise.start[4] > 50
      ? strength * (exercise.start[4] > 120 ? .32 : .63) : strength,
    id: `muscle${index}`,
  }));
  const tendons = loads.map(({ axis, id, arm }) =>
    `<fixed name="${id}"><joint joint="${axes[axis]}" coef="${-arm}"/></fixed>`).join('');
  const actuators = loads.map(({ id, strength }) =>
    `<muscle name="${id}" tendon="${id}" force="${strength}" lengthrange="-.25 .25" range=".83 1.14"/>`).join('');
  const loadPerArm = exercise.grip === 'shared' ? mass / 2 : mass;
  const model = mj.MjModel.from_xml_string(`
    <mujoco model="${exercise.id}">
      <compiler angle="radian"/>
      <option gravity="0 -9.81 0"/>
      <worldbody>
        <body euler="${radians(exercise.lean ?? 0)} 0 0">
          <body pos="${xyz(offset('shoulder', 'trunk'))}">
            ${makeJoint('abduction')}
            ${makeJoint('flexion')}
            ${makeJoint('rotation')}
            <inertial pos=".025 -.133 0" mass="2.1" diaginertia=".021 .006 .021"/>
            <body pos="${xyz(offset('elbow', 'shoulder'))}">
              ${makeJoint('elbow')}
              ${makeJoint('twist')}
              <inertial pos=".019 -.115 .023" mass="1.25" diaginertia=".012 .004 .012"/>
              <body pos="${xyz(offset('wrist', 'elbow'))}">
                ${makeJoint('wrist')}
                <inertial pos=".007 -.036 .024" mass=".44" diaginertia=".0007 .0006 .0007"/>
                <body pos="${xyz(offset('grip', 'wrist'))}">
                  <inertial pos="0 0 0" mass="${loadPerArm}" diaginertia=".004 .004 .004"/>
                </body>
              </body>
            </body>
          </body>
        </body>
      </worldbody>
      <tendon>${tendons}</tendon><actuator>${actuators}</actuator>
    </mujoco>`);
  return { model, loads };
}

function solverOrder([flexion, abduction, rotation, elbow, twist, wrist]) {
  return [abduction, flexion, rotation, elbow, twist, wrist];
}

export function calculateFrames(mj, exercise, mass = exercise.mass) {
  if (exercise.mechanism === 'original-curl') {
    return simulateCurl(mj, mass).map(({ angle, forces }) => ({
      pose: [0, .19, 0, angle, 0, 0],
      forces: { biceps: forces[0], brachialis: forces[1] },
    }));
  }
  const { model, loads } = createModel(mj, exercise, mass);
  const state = new mj.MjData(model);
  const dt = .001;
  const delta = dt / exercise.duration;
  try {
    return Array.from({ length: sampleCount + 1 }, (_, i) => {
      const phase = i / sampleCount;
      const pose = samplePose(exercise, phase);
      const q = solverOrder(pose);
      const before = solverOrder(samplePose(exercise, phase - delta));
      const after = solverOrder(samplePose(exercise, phase + delta));
      for (let axis = 0; axis < axes.length; axis++) {
        state.qpos[axis] = q[axis];
        state.qvel[axis] = (after[axis] - before[axis]) / (2 * dt);
        state.qacc[axis] = (after[axis] + before[axis] - 2 * q[axis]) / dt ** 2;
      }
      mj.mj_inverse(model, state);
      const demand = Array.from(state.qfrc_inverse);

      state.act.fill(0);
      mj.mj_forward(model, state);
      const passive = Array.from(state.actuator_force, (force) => Math.max(0, -force));
      state.act.fill(1);
      mj.mj_forward(model, state);
      const increments = Array.from(state.actuator_force, (force, index) => Math.max(0, -force - passive[index]));

      const remaining = demand.slice();
      const capacity = axes.map(() => [0, 0]);
      loads.forEach(({ axis, arm }, index) => {
        remaining[axis] -= arm * passive[index];
        capacity[axis][arm > 0 ? 1 : 0] += Math.abs(arm) * increments[index];
      });
      const controls = remaining.map((torque, axis) =>
        Math.min(1, Math.abs(torque) / Math.max(1e-5, capacity[axis][torque >= 0 ? 1 : 0])));
      const forces = {};
      const residual = demand.slice();
      loads.forEach(({ axis, name, arm }, index) => {
        const active = (arm > 0) === (remaining[axis] >= 0) ? controls[axis] : 0;
        const force = passive[index] + active * increments[index];
        forces[name] = (forces[name] ?? 0) + force;
        residual[axis] -= arm * force;
      });
      return { pose, forces, residual };
    });
  } finally {
    state.delete();
    model.delete();
  }
}
