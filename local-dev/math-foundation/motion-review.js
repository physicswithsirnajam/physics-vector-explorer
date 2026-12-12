/* Laboratory adapters for the shared motion and collision engines. */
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
      substitution: 'uₓ = ' + v.speed + ' cos(' + v.angle + '°) = ' + format(v.ux) + ' m/s · uᵧ = ' +
        v.speed + ' sin(' + v.angle + '°) = ' + format(v.uy) + ' m/s',
      intermediate: 'T = 2 × ' + format(v.uy) + ' ÷ ' + v.g + ' · H = ' + format(v.uy) + '² ÷ (2 × ' +
        v.g + ') · R = ' + format(v.ux) + ' × ' + format(v.flightTime),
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
      intermediate: v.type === 'stick'
        ? 'The carts share a final velocity. Momentum is conserved. Compare kinetic energies separately.'
        : 'The elastic collision conserves momentum and kinetic energy.',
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
  function brake(speed, deceleration) {
    const time = speed / deceleration;
    const state = motion.motion(speed, -deceleration, time);
    return {time, distance:state.distance, speed, deceleration};
  }

  function brakingRow(item, v, ref, byId, views) {
    const comparison = Object.hasOwn(v,'dry');
    const originalPractice = item.source.type === 'independent_original_practice';
    const firstLabel = originalPractice ? item.inputs.find(input => input.id === 'first')?.label : 'Dry braking';
    const secondLabel = originalPractice ? item.inputs.find(input => input.id === 'second')?.label : 'Wet braking';
    const rows = comparison
      ? [[firstLabel + ' · distance','dry','m'],[secondLabel + ' · distance','wet','m']]
      : [['Stopping time','time','s'],['Braking distance','distance','m'],['Remaining length','margin','m']];
    const result = comparison ? format(v.dry) + ' m · ' + format(v.wet) + ' m'
      : format(v.time) + ' s · ' + format(v.distance) + ' m · margin ' + format(v.margin) + ' m';
    const segment = stop => [[0,stop.speed],[stop.time,0]];
    render(v,ref,byId,views,{
      givens:comparison ? 'Initial speed ' + v.a.speed + ' m/s · braking magnitudes ' + v.a.deceleration + ' and ' + v.b.deceleration + ' m/s²'
        : 'Initial speed ' + v.a.speed + ' m/s · braking magnitude ' + v.a.deceleration + ' m/s² · available ' + (v.margin+v.distance) + ' m',
      substitution: [v.a, ...(comparison ? [v.b] : [])].map(stop =>
        't = ' + stop.speed + ' ÷ ' + stop.deceleration +
        ', s = ' + stop.speed + ' × ' + format(stop.time) + ' ÷ 2').join(' · '),
      intermediate:'The area under each speed–time line equals the braking distance.',
      result,'plot-value':result,'diagram-caption':'Ideal braking',
      legend:comparison ? 'Solid: ' + firstLabel + ' · dashed: ' + secondLabel : 'Solid: current · dashed: original',
      observation:comparison ? 'Compare the stopping distances represented by the two areas.'
        : (v.margin < 0 ? 'The required ideal braking distance exceeds the available length.' : 'The ideal braking distance fits the stated length.')
    },rows);
    const other = comparison ? v.b : ref.a;
    views.plot([[segment(v.a),'current-line'],[segment(other),'reference-line']],[],
      [0,Math.max(1,v.a.time,other.time),Math.max(1,v.a.speed,other.speed)],
      'Time (s)','Speed (m/s)','Area under each line shows the braking distance.');
  }

  function angleRow(item, v, ref, byId, views) {
    const points = state => motion.sampleProjectile(state.flight,32).map(({x,y})=>[x,y]);
    const answer=format(v.angle)+'°';
    render(v,ref,byId,views,{
      givens:'H/R = '+v.ratio,substitution:'θ = arctan(4 × '+v.ratio+')',
      intermediate:'H/R = tan θ / 4 for a nonzero range and equal launch and landing levels.',
      result:answer,'plot-value':answer,'diagram-caption':'Illustrative flight at 20 m/s and 9.8 m/s²',
      legend:'Solid: current · dashed: original',observation:'The plotted speed and gravity illustrate the chosen angle; the ratio determines the answer.'
    },[['Angle','angle','°'],['Height/range','ratio','ratio']]);
    views.plot([[points(v),'current-line'],[points(ref),'reference-line']],[],
      [0,Math.max(v.flight.range,ref.flight.range),Math.max(v.flight.maxHeight,ref.flight.maxHeight)],
      'Horizontal distance (m)','Height (m)','Ideal equal-level trajectory for the chosen height-to-range ratio.');
  }

  function cliffRow(item, v, ref, byId, views) {
    const result=format(v.speed)+' m/s';
    render(v,ref,byId,views,{
      givens:'Height '+v.height+' m · range '+v.range+' m · gravity '+v.gravity+' m/s²',
      substitution:'t = √(2 × '+v.height+' / '+v.gravity+'); vₓ = '+v.range+' / '+format(v.time),
      intermediate:'Time of flight = '+format(v.time)+' s.',
      result,'plot-value':result,'diagram-caption':'Horizontal launch from height',
      legend:'Solid: current · dashed: original',observation:'The vertical drop determines the flight time.'
    },[['Initial horizontal speed','speed','m/s'],['Time','time','s']]);
    const points=s=>Array.from({length:33},(_,i)=>[s.range*i/32,s.height*(1-(i/32)**2)]);
    views.plot([[points(v),'current-line'],[points(ref),'reference-line']],[],
      [0,Math.max(1,v.range,ref.range),Math.max(1,v.height,ref.height)],'Horizontal distance (m)','Height (m)','Horizontal launch followed to the landing level.');
  }

  const additional = {
    'motion-braking': {calculate: v => {
      const a=brake(+v.speed,+v.first), b=brake(+v.speed,+v.second);
      return {a,b,dry:a.distance,wet:b.distance};
    },render:brakingRow,title:'Stopping distances',formula:'unit3BrakeLaw'},
    'motion-runway': {calculate: v => {
      const a=brake(+v.speed,+v.deceleration);
      return {a,time:a.time,distance:a.distance,margin:+v.available-a.distance};
    },render:brakingRow,title:'Runway braking',formula:'unit3BrakeLaw'},
    'motion-angle-ratio': {calculate: v => {
      const ratio=+v.ratio, angle=Math.atan(4*ratio)*180/Math.PI;
      return {ratio,angle,flight:motion.projectile(20,angle,9.8)};
    },render:angleRow,title:'Height-to-range ratio',formula:'unit3RatioLaw'},
    'motion-cliff': {calculate: v => {
      const height=+v.height,range=+v.range,gravity=+v.gravity;
      const time=Math.sqrt(2*height/gravity);
      return {height,range,gravity,time,speed:range/time};
    },render:cliffRow,title:'Horizontal launch',formula:'unit3CliffLaw'}
  };

  function worked(title, formula, solve) {
    return {
      title, formula, calculate: raw => solve(Object.fromEntries(Object.entries(raw)
        .map(([key, value]) => [key, Number(value)]))),
      render(item, current, original, byId, views) {
        const {inputs, substitution, intermediate, results} = current;
        const result = results.map(([label, value, unit]) =>
          label + ' ' + format(value) + ' ' + unit).join(' · ');
        const [label, value, unit] = results[0];
        const originalValue = original.results[0][1];
        const largest = Math.max(1, Math.abs(value), Math.abs(originalValue));
        const tick = 10 ** Math.floor(Math.log10(largest));
        const ceiling = 4 * tick * Math.ceil(largest / (4 * tick));
        for (const [id, text] of Object.entries({
          givens: 'Calculation inputs · ' + item.inputs.map(control =>
            control.label + ' = ' + inputs[control.id] + ' ' + control.unit).join(' · '),
          substitution, intermediate, result, 'plot-value':format(value) + ' ' + unit,
          'diagram-caption': 'Calculated and original values',
          legend: 'Circle: calculation · square: original',
          observation: 'The chart compares magnitudes. The table preserves signed results.'
        })) byId(id).textContent = text;
        views.table('Quantity', 'Calculation', results.map(([name, number, units], index) =>
          [name, format(number) + ' ' + units, format(original.results[index][1]) + ' ' + units]), 'Original');
        views.plot([], [[1,Math.abs(value),'nominal'],[2,Math.abs(originalValue),'reference']], [0,4,ceiling],
          '1: calculation · 2: original', 'Magnitude (' + unit + ')',
          label + ' magnitude in ' + unit + '. Signed numerical results are in the adjacent table.');
      }
    };
  }

  const workedModels = {
    jump: worked('Vertical jump', 'unit3JumpLaw', inputs => {
      const {g,h} = inputs;
      if (g <= 0 || h < 0) throw new RangeError('Use positive gravity and a nonnegative height.');
      const speed = Math.sqrt(2*g*h);
      const riseTime = speed/g;
      return {inputs,
        substitution: 'u = √(2 × ' + g + ' × ' + h + '); ascent time = ' + format(speed) + ' ÷ ' + g,
        intermediate: 'Ascent time = ' + format(riseTime) + ' s. Double this time for an equal-level return.',
        results: [['initial speed',speed,'m/s'],['flight time',2*riseTime,'s']]};
    }),
    horizontal: worked('Horizontal launch from a height', 'unit3HorizontalLaw', inputs => {
      const {g,h,u} = inputs;
      if (g <= 0 || h <= 0 || u < 0) throw new RangeError('Use positive gravity and height and nonnegative launch speed.');
      const time = Math.sqrt(2*h/g);
      return {inputs,
        substitution: 't = √(2 × ' + h + ' ÷ ' + g + '); R = ' + u + ' × ' + format(time),
        intermediate: 'Vertical fall takes ' + format(time) + ' s. Horizontal speed stays ' + u + ' m/s.',
        results: [['horizontal range',u*time,'m'],['flight time',time,'s']]};
    }),
    'paired-kinematics': worked('Uniform slowing and speeding up', 'unit3PairedLaw', inputs => {
      const {u,v,a,carInitial,carFinal,carDistance} = inputs;
      if (v > u || a <= 0 || carInitial < 0 || carFinal < carInitial || carInitial + carFinal === 0 || carDistance <= 0) {
        throw new RangeError('Use slowing speeds for Q1 and nonzero advancing speeds over a positive distance for Q2.');
      }
      const speedDifference = (u-v)/3.6;
      const mean = (carFinal+carInitial)/2;
      const acceleration = (carFinal**2-carInitial**2)/(2*carDistance);
      return {inputs,
        substitution: 'Q1: (' + u + ' − ' + v + ') ÷ (3.6 × ' + a + '). Q2: (' + carFinal + '² − ' +
          carInitial + '²) ÷ (2 × ' + carDistance + '), and t = ' + carDistance + ' ÷ ' + format(mean) + '.',
        intermediate: 'Q1 speed decrease = ' + format(speedDifference) + ' m/s after conversion. Q2 mean speed = ' +
          format(mean) + ' m/s under constant acceleration.',
        results: [['Q1 elapsed time',speedDifference/a,'s'],['Q2 acceleration',acceleration,'m/s²'],
          ['Q2 elapsed time',carDistance/mean,'s']]};
    }),
    drop: worked('Free fall from rest', 'unit3DropLaw', inputs => {
      const {g,t} = inputs;
      if (g <= 0 || t < 0) throw new RangeError('Use positive gravity and nonnegative elapsed time.');
      const state = motion.motion(0,-g,t);
      return {inputs,
        substitution: 'h = ½ × ' + g + ' × ' + t + '²; v = −' + g + ' × ' + t,
        intermediate: 'The signed displacement is ' + format(state.s) + ' m with upward positive. Height is its magnitude.',
        results: [['drop height',state.distance,'m'],['impact velocity',state.v,'m/s']]};
    }),
  };

  const models = Object.freeze({
    ...additional,
    ...workedModels,
    'motion-constant': {calculate: v => motion.motion(+v.u,+v.a,+v.t), render:constant,
      title:'Constant acceleration', formula:'unit3MotionLaw'},
    'motion-projectile': {calculate: v => motion.projectile(+v.speed,+v.angle,+v.gravity), render:projectile,
      title:'Projectile trajectory', formula:'unit3ProjectileLaw'},
    'motion-sticking': {calculate: v => collisions.collision(+v.m1,+v.m2,+v.u1,+v.u2,'stick'),
      render:collision, title:'Perfectly inelastic collision', formula:'unit3StickLaw'},
    'motion-collision': {calculate: v => collisions.collision(+v.m1,+v.m2,+v.u1,+v.u2,'elastic'), render:collision,
      title:'Elastic collision', formula:'unit3CollisionLaw'}
  });
  return Object.freeze({models});
})();
