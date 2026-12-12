// Educational Planck 1.4.2 rigid-body model of the discrete LunarLander-v2 task.
// Mechanics, units and reward refer to Gym 0.26.2, with default gravity and wind off.
// https://github.com/openai/gym/blob/0.26.2/gym/envs/box2d/lunar_lander.py#L32-L68
// https://github.com/openai/gym/blob/0.26.2/gym/envs/box2d/lunar_lander.py#L283-L389
// https://github.com/openai/gym/blob/0.26.2/gym/envs/box2d/lunar_lander.py#L450-L557
// The browser RNG and solver differ from NumPy and pyBox2D. For external
// trajectories, replay recorded observations, not newly simulated actions.
const lander = (() => {
  const H = 40 / 3, pad = H / 4, hz = 50;
  const v = (x, y) => new window.planck.Vec2(x, y);
  const noise = rng => 2 * rng() - 1;

  function terrain(world, rng) {
    const surface = world.createBody();
    const edge = (a, b) => new window.planck.Edge(v(...a), v(...b));
    surface.createFixture(edge([0, 0], [20, 0]));
    const heights = Array.from({length: 12}, () => H * rng() / 2);
    heights.fill(pad, 3, 8);
    // v2 uses a 0.33 smoothing coefficient, making the plateau 0.99 * pad.
    const points = Array.from({length: 11}, (_, i) => {
      const y = 0.33 * (heights[(i + 11) % 12] + heights[i] + heights[i + 1]);
      return Object.freeze([2 * i, y]);
    });
    for (let j = 1; j < points.length; ++j) {
      surface.createFixture(edge(points[j - 1], points[j]), {friction: 0.1});
    }
    return Object.freeze(points);
  }

  function suspension(world, hull, side) {
    const {Box, RevoluteJoint} = window.planck;
    const reach = side * 2 / 3;
    const strut = world.createDynamicBody(v(10 - reach, H), 0.05 * side);
    strut.createFixture(new Box(2 / 30, 8 / 30), {
      density: 1, filterCategoryBits: 32, filterMaskBits: 1
    });
    world.createJoint(new RevoluteJoint({
      bodyA: hull, bodyB: strut,
      localAnchorA: v(0, 0), localAnchorB: v(reach, 0.6),
      referenceAngle: 0, enableMotor: true, enableLimit: true,
      motorSpeed: 0.3 * side, maxMotorTorque: 40,
      lowerAngle: -0.65 * side - 0.25, upperAngle: -0.65 * side + 0.25
    }));
    return strut;
  }

  function reset(rng) {
    const {World, Polygon} = window.planck;
    const world = new World(v(0, -10));
    const ground = terrain(world, rng);
    const hull = world.createDynamicBody(v(10, H));
    const shape = [[-17,-10],[17,-10],[17,0],[14,17],[-14,17],[-17,0]];
    hull.createFixture(new Polygon(shape.map(([x, y]) => v(x / 30, y / 30))), {
      density: 5, friction: 0.1, filterCategoryBits: 16, filterMaskBits: 1
    });
    hull.applyForceToCenter(v(1000 * noise(rng), 1000 * noise(rng)));
    const legs = [-1, 1].map(sign => suspension(world, hull, sign));
    const state = {world, ground, hull, legs, rng, feet: [0, 0], crash: false};
    const contact = flag => pair => {
      for (const fixture of [pair.getFixtureA(), pair.getFixtureB()]) {
        const body = fixture.getBody();
        if (flag && body === hull) state.crash = true;
        const i = legs.indexOf(body);
        if (i >= 0) state.feet[i] = flag;
      }
    };
    world.on('begin-contact', contact(1));
    world.on('end-contact', contact(0));
    // The first, engine-off integration belongs to reset, not the episode.
    const {obs, scene} = step(state, 0);
    return {state, obs, scene};
  }

  function burn({rng, hull}, action) {
    const d = noise(rng), e = noise(rng); // drawn even on a coasting frame
    if (action === 0) return 0;
    const main = action === 2;
    const down = main ? 4 + 2 * d : d;
    const lateral = main ? e : 3 * e + 12 * (action - 2);
    const angle = hull.getAngle(), c = Math.cos(angle), s = Math.sin(angle);
    const dx = (c * lateral - s * down) / 30;
    const dy = (s * lateral + c * down) / 30;
    const p = hull.getPosition();
    // v2 intentionally retained here, with unequal x/y lever-arm factors.
    const x = p.x - dx - (main ? 0 : 17 * s / 30);
    const y = p.y - dy + (main ? 0 : 14 * c / 30);
    const power = main ? 13 : 0.6;
    hull.applyLinearImpulse(v(dx * power, dy * power), v(x, y));
    return main ? 0.30 : 0.03;
  }

  function pose(body) {
    const {x, y} = body.getPosition();
    return Object.freeze([x, y, body.getAngle()]);
  }

  function step(state, action) {
    if (!Number.isInteger(action) || action < 0 || action > 3) {
      throw new RangeError('LunarLander expects an integer action from 0 to 3.');
    }
    const {world, hull, legs, feet, ground} = state;
    const cost = burn(state, action);
    world.step(1 / hz, 180, 60);
    const body = pose(hull), velocity = hull.getLinearVelocity();
    const scene = Object.freeze({ground, body, legs: Object.freeze(legs.map(pose))});
    const x = (body[0] - 10) / 10, y = (body[1] - pad - 0.6) / (H / 2);
    const vx = velocity.x / 5, vy = velocity.y / 7.5;
    const obs = [x, y, vx, vy, body[2], hull.getAngularVelocity() * 0.4, ...feet].map(Math.fround);
    const potential = 10 * (feet[0] + feet[1]) -
      100 * (Math.hypot(x, y) + Math.hypot(vx, vy) + Math.abs(body[2]));
    const delta = potential - (state.potential ?? potential);
    state.potential = potential;
    const rested = !hull.isAwake();
    const failed = state.crash || Math.abs(x) >= 1;
    const reward = rested ? 100 : failed ? -100 : delta - cost;
    return {state, obs, scene, reward, terminated: rested || failed};
  }

  return {reset, step};
})();
