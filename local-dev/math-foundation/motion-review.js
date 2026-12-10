/* Adapters for the existing motion and collision engines in private Laboratory review. */
const LabMotionReview = (() => {
  const motion = PSNTranslatoryMotion;
  const collisions = PSNUnit3Collisions;
  const format = value => String(Number(value.toFixed(4)));
  const render = (v, reference, byId, views, summary, rows) => {
    for (const [id, value] of Object.entries(summary)) byId(id).textContent = value;
    views.table('Quantity', 'Current', rows.map(([label, key, unit]) =>
      [label, format(v[key]) + ' ' + unit, format(reference[key]) + ' ' + unit]), 'Original');
  };
  function constant(item, v, ref, byId, views) {
    render(v, ref, byId, views, {
      givens: 'u = ' + v.u + ' m/s · a = ' + v.a + ' m/s² · t = ' + v.t + ' s',
      substitution: 'v = ' + v.u + ' + (' + v.a + ')(' + v.t + '); s = (' + v.u + ')(' + v.t + ') + ½(' + v.a + ')(' + v.t + ')²',
      intermediate: 'Displacement is signed. Distance includes both legs if velocity reverses.',
      result: 'v = ' + format(v.v) + ' m/s · s = ' + format(v.s) + ' m · distance = ' + format(v.distance) + ' m',
      'plot-value': format(v.distance) + ' m travelled',
      'diagram-caption': 'Speed against time',
      legend: 'Solid: current · dashed: original',
      observation: v.turnTime === null ? 'No reversal within the interval.' : 'Reversal at ' + format(v.turnTime) + ' s.'
    }, [['Final velocity','v','m/s'],['Displacement','s','m'],['Distance','distance','m']]);
    const speed = s => {
      const points = [[0,Math.abs(s.u)],[s.t,Math.abs(s.v)]];
      if (s.turnTime !== null) points.splice(1,0,[s.turnTime,0]);
      return points;
    };
    views.plot([[speed(v),'current-line'],[speed(ref),'reference-line']], [],
      [0,Math.max(1,v.t,ref.t),Math.max(1,Math.abs(v.u),Math.abs(ref.u),Math.abs(v.v),Math.abs(ref.v))],
      'Time (s)','Speed (m/s)','Speed can reach zero at a reversal.');
  }
  function projectile(item, v, ref, byId, views) {
    render(v, ref, byId, views, {
      givens: 'Launch speed = ' + v.speed + ' m/s · angle = ' + v.angle + '° · g = ' + v.g + ' m/s²',
      substitution: 'Horizontal component = ' + format(v.ux) + ' m/s · vertical component = ' + format(v.uy) + ' m/s',
      intermediate: 'Flight time = twice the ascent time. Range = horizontal velocity × flight time.',
      result: 'Time = ' + format(v.flightTime) + ' s · height = ' + format(v.maxHeight) + ' m · range = ' + format(v.range) + ' m',
      'plot-value': format(v.range) + ' m range',
      'diagram-caption': 'Equal-level projectile trajectory',
      legend: 'Solid: current · dashed: original',
      observation: 'No drag. Launch and landing heights are equal.'
    }, [['Flight time','flightTime','s'],['Maximum height','maxHeight','m'],['Range','range','m']]);
    const points = s => motion.sampleProjectile(s,32).map(({x,y}) => [x,y]);
    views.plot([[points(v),'current-line'],[points(ref),'reference-line']], [],
      [0,Math.max(1,v.range,ref.range),Math.max(1,v.maxHeight,ref.maxHeight)],
      'Horizontal distance (m)','Height (m)','Compared equal-level projectile trajectories.');
  }
  function collision(item, v, ref, byId, views) {
    render(v, ref, byId, views, {
      givens: 'm₁ = ' + v.m1 + ' kg · m₂ = ' + v.m2 + ' kg · u₁ = ' + v.u1 + ' m/s · u₂ = ' + v.u2 + ' m/s',
      substitution: 'p(before) = (' + v.m1 + ')(' + v.u1 + ') + (' + v.m2 + ')(' + v.u2 + ')',
      intermediate: 'The elastic collision conserves momentum and kinetic energy.',
      result: 'v₁ = ' + format(v.v1) + ' m/s · v₂ = ' + format(v.v2) + ' m/s',
      'plot-value': format(v.momentumAfter) + ' kg m/s',
      'diagram-caption': 'Speed before and after the collision',
      legend: 'Solid: object 1 · dashed: object 2',
      observation: 'The objects approach in one dimension. The table preserves the signs of final velocities.'
    }, [['Final velocity 1','v1','m/s'],['Final velocity 2','v2','m/s'],
      ['Momentum before','momentumBefore','kg m/s'],['Momentum after','momentumAfter','kg m/s'],
      ['Kinetic energy before','kineticBefore','J'],['Kinetic energy after','kineticAfter','J']]);
    const speeds = [[Math.abs(v.u1),Math.abs(v.v1)],[Math.abs(v.u2),Math.abs(v.v2)]];
    views.plot(speeds.map((series,index) => [series.map((y,x)=>[x,y]), index ? 'reference-line' : 'current-line']), [],
      [0,1,Math.max(1,...speeds.flat())], '0: before · 1: after','Speed (m/s)',
      'Each line connects the speeds before and after impact. It does not represent motion during impact.');
  }
  const models = Object.freeze({
    'motion-constant': {calculate: v => motion.motion(+v.u,+v.a,+v.t), render:constant,
      title:'Constant acceleration', formula:'unit3MotionLaw'},
    'motion-projectile': {calculate: v => motion.projectile(+v.speed,+v.angle,+v.gravity), render:projectile,
      title:'Projectile trajectory', formula:'unit3ProjectileLaw'},
    'motion-collision': {calculate: v => collisions.collision(+v.m1,+v.m2,+v.u1,+v.u2,'elastic'), render:collision,
      title:'Elastic collision', formula:'unit3CollisionLaw'}
  });
  return Object.freeze({models});
})();
