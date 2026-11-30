const step = 0.002;
const curlSamples = 1500;
const duration = step * curlSamples;
const lower = 0.12;
const span = 2.25 - lower;
const armLength = 0.29;
const flexors = [
  { id: 'biceps', momentArm: 0.04, strength: 800 },
  { id: 'brachialis', momentArm: 0.029, strength: 620 },
];
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function simulateCurl(mj, dumbbellMass = 5) {
  const tendons = flexors.map(({ id, momentArm }) =>
    `<fixed name="${id}"><joint joint="elbow" coef="${-momentArm}"/></fixed>`).join('');
  const muscles = flexors.map(({ id, momentArm, strength }) =>
    `<muscle name="${id}" tendon="${id}" force="${strength}"
      lengthrange="${-2.5 * momentArm} 0" range="0.78 1.12"/>`).join('');
  const model = mj.MjModel.from_xml_string(`
    <mujoco model="seated dumbbell curl">
      <compiler angle="radian"/>
      <option timestep="${step}" integrator="implicitfast" gravity="0 0 -9.81"/>
      <worldbody>
        <body name="forearm">
          <joint name="elbow" type="hinge" axis="0 -1 0" range="0.03 2.4" damping="0.18"/>
          <inertial pos="0 0 -0.15" mass="1.4" diaginertia="0.015 0.015 0.003"/>
          <body name="dumbbell" pos="0 0 -${armLength}">
            <inertial pos="0 0 0" mass="${dumbbellMass}" diaginertia="0.004 0.004 0.004"/>
          </body>
        </body>
      </worldbody>
      <tendon>${tendons}</tendon>
      <actuator>${muscles}</actuator>
    </mujoco>`);
  const data = new mj.MjData(model);
  const probe = new mj.MjData(model);
  try {
    data.qpos[0] = lower;
    const angularFrequency = 2 * Math.PI / duration;
    const inertia = 0.019 + 1.4 * 0.15 ** 2 + dumbbellMass * armLength ** 2;
    const frames = [];
    // Warm up two repetitions so playback begins from a settled loop.
    for (let frame = -2 * curlSamples; frame <= curlSamples; frame++) {
      const phase = frame * step * angularFrequency;
      const target = lower + span * (1 - Math.cos(phase)) / 2;
      const velocity = span * angularFrequency * Math.sin(phase) / 2;
      const acceleration = span * angularFrequency ** 2 * Math.cos(phase) / 2;

      mj.mj_forward(model, data);
      probe.qpos[0] = data.qpos[0];
      probe.qvel[0] = data.qvel[0];
      probe.act.fill(1);
      mj.mj_forward(model, probe);
      const maxTorque = probe.qfrc_actuator[0];
      probe.act.fill(0);
      mj.mj_forward(model, probe);
      const passiveTorque = probe.qfrc_actuator[0];
      const torque = data.qfrc_bias[0] + inertia * acceleration + 0.18 * velocity
        + 35 * (target - data.qpos[0]) + 5 * (velocity - data.qvel[0]);
      const control = clamp((torque - passiveTorque) / Math.max(0.001, maxTorque - passiveTorque), 0, 1);
      data.ctrl.fill(control);

      if (frame >= 0) {
        frames.push({
          angle: data.qpos[0],
          forces: flexors.map((_, index) => Math.max(0, -data.actuator_force[index])),
        });
      }
      mj.mj_step(model, data);
    }
    return frames;
  } finally {
    probe.delete();
    data.delete();
    model.delete();
  }
}

