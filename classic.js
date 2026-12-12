// Educational models of three default Gymnasium tasks. The host owns the
// random stream and time limits. Stop after termination or truncation.
// https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/envs/__init__.py#L24-L55
//
// State arrays hold integrator precision. Observation arrays contain
// float32 values. Recovering state from a recorded observation loses
// precision, so use the recorded frames when exact replay matters.
const classic = (() => {
  const { cos, sin, PI, fround } = Math;
  const clip = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  const sample4 = (rng, radius) => Array.from({length:4}, () => 2 * radius * rng() - radius);
  const direct = state => ({state, obs:state.map(fround)});
  function read(obs, size) {
    if (obs?.length !== size || !Array.from(obs).every(Number.isFinite))
      throw new RangeError(`Expected ${size} finite observation values.`);
    return Array.from(obs);
  }
  function check(a, count) {
    if (!Number.isInteger(a) || a < 0 || a >= count)
      throw new RangeError(`Action must be an integer from 0 to ${count-1}.`);
  }

  // https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/envs/classic_control/cartpole.py#L110-L224
  const cartpole = {
    reset(rng) { return direct(sample4(rng, 0.05)); },
    fromObs(obs) { return read(obs, 4); },
    step([x, v, theta, omega], a) {
      check(a, 2);
      const force = a === 0 ? -10 : 10;
      const dt = 0.02, s = sin(theta), c = cos(theta);
      const drive = (force + 0.05 * (omega ** 2) * s) / 1.1;
      const alpha = (9.8 * s - drive * c) / (0.5 * (4/3 - 0.1 * (c ** 2) / 1.1));
      const accel = drive - 0.05 * alpha * c / 1.1;
      // Explicit Euler uses velocities from the start of the step.
      const next = [x + dt*v, v + dt*accel, theta + dt*omega, omega + dt*alpha];
      const terminated = Math.abs(next[0]) > 2.4 || Math.abs(next[2]) > 24 * PI / 360;
      return {...direct(next), reward:1, terminated};
    }
  };

  // https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/envs/classic_control/mountain_car.py#L99-L158
  const mountaincar = {
    reset(rng) { return direct([-0.6 + (-0.4 - (-0.6)) * rng(), 0]); },
    fromObs(obs) { return read(obs, 2); },
    step([x, v], a) {
      check(a, 3);
      const accel = (a - 1) * 0.001 - 0.0025 * cos(3 * x);
      let speed = clip(v + accel, -0.07, 0.07);
      const position = clip(x + speed, -1.2, 0.6);
      if (position === -1.2 && speed < 0) speed = 0;
      const terminated = position >= 0.5 && speed >= 0;
      return {...direct([position, speed]), reward:-1, terminated};
    }
  };

  // https://github.com/Farama-Foundation/Gymnasium/blob/main/gymnasium/envs/classic_control/acrobot.py#L142-L266
  // Gymnasium's default "book" dynamics, with unit lengths, masses and
  // moments of inertia and each center of mass halfway down its link.
  function derivative([q, r, u, v], torque) {
    const s = sin(r), c = cos(r);
    const m11 = 3.5 + c, m12 = 1.25 + 0.5*c, m22 = 1.25;
    const g2 = 4.9 * cos(q + r - PI/2);
    const load = -0.5 * v**2 * s - v*u*s + 1.5 * 9.8 * cos(q - PI/2) + g2;
    const elbow = (torque + m12/m11 * load - 0.5 * u**2 * s - g2) / (m22 - m12**2 / m11);
    const shoulder = -(m12 * elbow + load) / m11;
    return [u, v, shoulder, elbow];
  }
  function integrate(state, torque) {
    const dt = 0.2;
    const slope = offset => derivative(offset, torque);
    const advance = (k, t) => state.map((x,i) => x + t*k[i]);
    const k1 = slope(state);
    const k2 = slope(advance(k1, dt/2));
    const k3 = slope(advance(k2, dt/2));
    const k4 = slope(advance(k3, dt));
    return state.map((x,i) => x + dt/6 * (k1[i] + 2*k2[i] + 2*k3[i] + k4[i]));
  }
  function wrap(angle) {
    const q = angle % (2*PI);
    return q > PI ? q - 2*PI : q < -PI ? q + 2*PI : q;
  }
  function angles(state) {
    const [q,r,u,v] = state;
    return {state, obs:[cos(q), sin(q), cos(r), sin(r), u, v].map(fround)};
  }
  const acrobot = {
    reset(rng) { return angles(sample4(rng, 0.1).map(fround)); },
    fromObs(obs) {
      const [c1,s1,c2,s2,u,v] = read(obs, 6);
      return [Math.atan2(s1,c1), Math.atan2(s2,c2), u, v];
    },
    step(state, a) {
      check(a, 3);
      const [q,r,u,v] = integrate(state, a - 1);
      const next = [wrap(q), wrap(r), clip(u,-4*PI,4*PI), clip(v,-9*PI,9*PI)];
      const terminated = -cos(next[0]) - cos(next[0] + next[1]) > 1;
      return {...angles(next), reward:terminated ? 0 : -1, terminated};
    }
  };
  return {cartpole, mountaincar, acrobot};
})();
