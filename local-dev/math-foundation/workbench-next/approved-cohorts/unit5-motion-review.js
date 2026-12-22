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
    const reviewed=/^lab-phys11-u03-original-alt0[12]$/.test(item.id);
    const ft=v.turnTime, split=ft===null?null:v.u*ft+.5*v.a*ft*ft;
    const explanation=ft===null
      ? (v.t===0?'No elapsed time: displacement and distance are both zero.':'No interior reversal. Distance = |'+format(v.s)+' m| = '+format(v.distance)+' m.')
      : 'v reaches zero at t = −u/a = '+format(ft)+' s. Position change to that point is '+format(split)+' m; the second leg is '+format(v.s-split)+' m. Add their magnitudes: '+format(v.distance)+' m.';
    const parts='v = ('+v.u+' m/s) + ('+v.a+' m/s²)('+v.t+' s) ≈ '+format(v.v)+' m/s; s = ('+v.u+' m/s)('+v.t+' s) + ½('+v.a+' m/s²)('+v.t+' s)² ≈ '+format(v.s)+' m.';
    render(v, ref, byId, views, {
      givens: 'u = ' + v.u + ' m/s · a = ' + v.a + ' m/s² · t = ' + v.t + ' s',
      substitution: reviewed?parts:'v = ' + v.u + ' + (' + v.a + ')(' + v.t + '); s = (' + v.u + ')(' + v.t + ') + ½(' + v.a + ')(' + v.t + ')²',
      intermediate: reviewed?explanation:'Displacement is signed. Distance includes both legs if velocity reverses.',
      result: 'v = ' + format(v.v) + ' m/s · s = ' + format(v.s) + ' m · distance = ' + format(v.distance) + ' m',
      'plot-value': format(v.distance) + ' m travelled',
      'diagram-caption': 'Speed against time',
      legend: 'Solid: current · dashed: original',
      observation: reviewed
        ? (ft===null?'No interior reversal. The area of the nonnegative speed–time trace is distance; use signed velocity for displacement.'
          :'Reversal at '+format(ft)+' s. The speed graph touches zero and its two positive areas give total distance, not signed displacement.')
        : v.turnTime === null ? 'No reversal within the interval.' : 'Reversal at ' + format(v.turnTime) + ' s.'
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
    const reviewed=/^lab-phys11-u03-original-alt0[68]$/.test(item.id);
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
    const parts=stop=>'t = ('+stop.speed+' m/s) / ('+stop.deceleration+' m/s²) ≈ '+format(stop.time)+' s; d = ½('+stop.speed+' m/s)('+format(stop.time)+' s) ≈ '+format(stop.distance)+' m.';
    const margin=()=> 'Margin = ('+format(v.margin+v.distance)+' − '+format(v.distance)+') m ≈ '+format(v.margin)+' m. Positive leaves modeled spare length; negative is a shortfall; zero just meets the modeled limit.';
    render(v,ref,byId,views,{
      givens:comparison ? 'Initial speed ' + v.a.speed + ' m/s · braking magnitudes ' + v.a.deceleration + ' and ' + v.b.deceleration + ' m/s²'
        : 'Initial speed ' + v.a.speed + ' m/s · braking magnitude ' + v.a.deceleration + ' m/s² · available ' + (v.margin+v.distance) + ' m',
      substitution: reviewed ? (comparison?'A: '+parts(v.a)+' B: '+parts(v.b):parts(v.a)) : [v.a, ...(comparison ? [v.b] : [])].map(stop =>
        't = ' + stop.speed + ' ÷ ' + stop.deceleration +
        ', s = ' + stop.speed + ' × ' + format(stop.time) + ' ÷ 2').join(' · '),
      intermediate: reviewed ? (comparison?'Each distance is the area of its triangle, ½ × initial speed × stopping time. At zero initial speed both areas vanish.':margin()) : 'The area under each speed–time line equals the braking distance.',
      result,'plot-value':result,'diagram-caption':'Ideal braking',
      legend:comparison ? 'Solid: ' + firstLabel + ' · dashed: ' + secondLabel : 'Solid: current · dashed: original',
      observation:comparison ? 'Compare the stopping distances represented by the two areas.'
        : (v.margin < 0 ? 'The required ideal braking distance exceeds the available length.' : reviewed&&Math.abs(v.margin)<1e-10
           ? 'The ideal stop exactly fits the available length, with no modeled margin. This is not a safety certification.'
           : 'The ideal braking distance fits the stated length.')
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
          '1: calculation · 2: original', label + ' magnitude (' + unit + ')',
          label + ' magnitude in ' + unit + '. Signed numerical results are in the adjacent table.');
      }
    };
  }

  // Shared mechanics models. Record admission is handled separately from calculation.
  function gapSetup(item,current,canvas) {
    const p=current.inputs, results=current.results, ns='http://www.w3.org/2000/svg';
    canvas.replaceChildren(); canvas.setAttribute('viewBox','0 0 390 240');canvas.setAttribute('role','img');canvas.dataset.setupModel=item.model;
    function add(tag,attrs,body){const x=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))x.setAttribute(k,String(v));if(body!==undefined)x.textContent=body;canvas.append(x);return x;}
    const ink='#172b45', blue='#245984', green='#146d5c';
    const text=(x,y,s,size=12)=>add('text',{x,y,'font-size':size,fill:ink,'text-anchor':'middle'},s);
    const line=(x,y,X,Y)=>add('line',{x1:x,y1:y,x2:X,y2:Y,stroke:blue,'stroke-width':2});
    const rect=(x,y,w,h,c)=>add('rect',{x,y,width:w,height:h,rx:4,fill:c,stroke:ink,'stroke-width':1.5});
    function arrow(x,y,v){if(!v)return;const len=Math.sign(v)*Math.min(46,18+Math.abs(v)*4),X=x+len;line(x,y,X,y);add('path',{d:`M ${X-Math.sign(v)*7} ${y-5} L ${X} ${y} L ${X-Math.sign(v)*7} ${y+5}`,stroke:blue,fill:'none','stroke-width':2});}
    add('title',{id:'physical-setup-title'},item.title);const desc=add('desc',{id:'physical-setup-desc'},'');
    if(item.model==='motion-recoil-frames'){
      text(195,17,'Two independent trials · lab frame',14);
      for(let i=0;i<2;i++){
        const y=50+i*98,a=results[i*2][1],b=results[i*2+1][1];
        text(195,y-12,i?'B: speed relative to glider A':'A: speed relative to lab');
        line(24,y+28,366,y+28);rect(78,y,62,26,'#c5d9ed');rect(250,y+6,36,20,'#f2d59e');
        text(109,y+17,'A (M)');text(268,y+20,'B (m)');arrow(78,y+12,a);arrow(286,y+12,b);
        text(109,y+45,format(a)+' m/s');text(268,y+45,format(b)+' m/s');
      }
      text(195,231,'Both total momenta = 0 · arrows schematic',11);
      desc.textContent='Gliders A and B separate in opposite directions; in trial A quoted speed is lab-frame, in trial B relative to glider A. Arrow lengths illustrative.';
    }else{
      text(195,21,'Positive direction → · constant net force',14);
      line(22,106,368,106);rect(42,72,60,30,'#c5d9ed');rect(263,72,60,30,'#c5d9ed');
      for(const x of [54,90,275,311])add('circle',{cx:x,cy:105,r:7,fill:ink});
      arrow(103,65,p.u);arrow(323,65,p.v);text(73,49,'Before: '+format(p.u)+' m/s');text(293,49,'After: '+format(p.v)+' m/s');
      line(72,129,292,129);text(182,145,'Displacement = '+format(p.s)+' m');
      const F=results[2][1];rect(173,155,44,23,'#d7e6ec');text(195,170,'cart');arrow(F<0?173:217,166,F);text(195,196,'During interval: net force = '+format(F)+' N');text(195,221,'Impulse = '+format(results[3][1])+' N s · schematic',11);
      desc.textContent='Two snapshots of the same cart on a rail, with signed net-force direction during the interval. Arrow lengths are illustrative; no arrow for zero velocity or force.';
    }return desc.textContent;
  }
  function rampWork(inputs) {
    const {m,h,g,angle}=inputs;
    if (![m,h,g,angle].every(Number.isFinite) || m<=0 || g<=0 || h<0 || angle<=0 || angle>90) {
      throw new RangeError('Use positive mass and gravity, nonnegative descent and an angle above 0° through 90°.');
    }
    const sine=Math.sin(angle*Math.PI/180);
    const pathLength=h/sine, force=m*g*sine, work=m*g*h;
    if (![pathLength,force,work].every(Number.isFinite)) throw new RangeError('Use inputs in the finite model range.');
    return {inputs,pathLength,force,work,
      substitution:'F∥ = '+m+' × '+g+' × sin('+angle+'°); s = '+h+' ÷ sin('+angle+'°); W = '+m+' × '+g+' × '+h,
      intermediate:'F∥ = '+format(force)+' N; s = '+format(pathLength)+' m. The product F∥s equals mgh before rounding.',
      results:[['Work by gravity',work,'J'],['Work by gravity',work/1000,'kJ'],
        ['Downhill gravity component',force,'N'],['Distance along ramp',pathLength,'m']]};
  }

  function rampSetup(item,current,canvas) {
    const {inputs:{h,angle},pathLength,force}=current;
    const {sin,cos,PI}=Math;
    const radians=angle*PI/180, dx=135*cos(radians),dy=135*sin(radians);
    const x=84,y=48, footX=x+dx,footY=y+dy;
    const sx=x+dx*.47,sy=y+dy*.47;
    const description='Straight incline at '+format(angle)+'° to horizontal. Vertical drop '+format(h)+
      ' m, path length '+format(pathLength)+' m. Downhill component of gravity '+format(force)+
      ' N. Friction and other forces are outside the graph. Diagram lengths are schematic.';
    function add(tag,attributes,value) {
      const element=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [key,val] of Object.entries(attributes)) element.setAttribute(key,val);
      if(value!==undefined) element.textContent=value;
      canvas.append(element);
    }
    canvas.replaceChildren();
    canvas.setAttribute('viewBox','0 0 390 250');
    canvas.dataset.setupModel=item.model;
    add('title',{id:'physical-setup-title'},'Geometry and gravity along the incline');
    add('desc',{id:'physical-setup-desc'},description);
    add('path',{d:`M ${x} ${y} V ${footY} H ${footX+43}`,fill:'none',stroke:'currentColor','stroke-dasharray':'4 3'});
    if(h>0) {
      add('path',{d:`M ${x} ${y} L ${footX} ${footY}`,fill:'none',stroke:'#245984','stroke-width':4});
      add('rect',{x:sx-12,y:sy-10,width:24,height:20,rx:2,fill:'#f2d59e',stroke:'#172b45',transform:`rotate(${angle} ${sx} ${sy})`});
      const ax=sx+33*cos(radians),ay=sy+33*sin(radians);
      add('path',{d:'M 0 0 H 33 M 25 -5 L 33 0 L 25 5',transform:`translate(${sx} ${sy-14}) rotate(${angle})`,fill:'none',stroke:'#146d5c','stroke-width':2});
      add('text',{x:Math.min(ax+16,234),y:ay-11,fill:'currentColor','font-size':13},'F∥');
    } else add('circle',{cx:x,cy:y,r:7,fill:'#245984'});
    const lines=['θ = '+format(angle)+'°','h = '+format(h)+' m','s = '+format(pathLength)+' m','F∥ = '+format(force)+' N'];
    lines.forEach((label,index)=>add('text',{x:258,y:56+index*28,fill:'currentColor','font-size':13},label));
    add('text',{x:195,y:230,'text-anchor':'middle',fill:'currentColor','font-size':12},
      h===0?'Zero-length path · no displacement and no work':'Downhill is positive · schematic lengths');
    return description;
  }

  const rampModel={
    ...worked('Force along the ramp against distance','unit5RampWork',rampWork),
    setup:rampSetup,
    render(item,current,original,byId,views) {
      const {pathLength,force,work}=current;
      for(const [id,value] of Object.entries({
        givens:item.inputs.map(control=>control.label+' = '+current.inputs[control.id]+' '+control.unit).join(' · '),
        substitution:current.substitution,intermediate:current.intermediate,
        result:format(work)+' J ('+format(work/1000)+' kJ)', 'plot-value':format(force)+' N',
        'diagram-caption':'Work by gravity is the area under the downhill force component.',
        legend:pathLength ? 'Shaded rectangle: work by gravity over the chosen path.' : 'Only the starting point is plotted at zero path length.',
        observation:'At fixed vertical descent, a steeper ramp has a larger downhill force component and a shorter path. Gravity does the same work.'
      })) byId(id).textContent=value;
      views.table('Quantity','Calculation',current.results.map(([label,n,unit],index)=>
        [label,format(n)+' '+unit,format(original.results[index][1])+' '+unit]),'Original');
      views.plot(pathLength ? [[[[0,force],[pathLength,force]],'current-line']] : [],
        [[pathLength,force,'nominal']],[0,Math.max(pathLength,original.pathLength,0.01)*1.08,Math.max(force,original.force)*1.12],
        'Distance along ramp (m)','Downhill component (N)',
        'Constant downhill gravity component '+format(force)+' N over '+format(pathLength)+' m. Area '+format(work)+' J.',
        82,value=>format(value),{start:0,end:pathLength,height:force});
    }
  };

  const stoppingWork={
    ...worked('Work against motion','unit5StoppingWork',inputs=>{
      const {mass,speed,force}=inputs;
      if (![mass,speed,force].every(Number.isFinite) || mass<=0 || speed<0 || force<=0) {
        throw new RangeError('Use a positive mass and opposing force, and a nonnegative initial speed.');
      }
      const kinetic=mass*speed**2/2, distance=kinetic/force;
      return {inputs,substitution:`K = ½ × ${mass} × ${speed}²; d = ${format(kinetic)} ÷ ${force}`,
        intermediate:'The force points opposite travel. Its negative work removes the initial kinetic energy.',
        results:[['Stopping distance',distance,'m'],['Initial kinetic energy',kinetic,'J'],['Work by opposing force',-kinetic,'J']]};
    }),
    setup(item,current,canvas) {
      const {speed,force}=current.inputs, distance=current.results[0][1];
      canvas.replaceChildren();
      canvas.dataset.setupModel=item.model;
      canvas.setAttribute('viewBox','0 0 390 190');
      function add(tag,attrs,value) {
        const element=document.createElementNS('http://www.w3.org/2000/svg',tag);
        for (const [key,val] of Object.entries(attrs)) element.setAttribute(key,val);
        if(value!==undefined) element.textContent=value;
        canvas.append(element);
      }
      const text=(x,y,value)=>add('text',{x,y,fill:'currentColor','font-size':13,'text-anchor':'middle'},value);
      const description='Forward is right. A constant opposing force acts while the cart moves. The track is level and the drawing is schematic.';
      add('title',{id:'physical-setup-title'},'Cart stopped by a constant opposing force');
      add('desc',{id:'physical-setup-desc'},description);
      add('path',{d:'M24 111 H366',stroke:'#245984','stroke-width':3});
      add('rect',{x:80,y:81,width:60,height:27,rx:4,fill:'#f2d59e',stroke:'#172b45'});
      if (speed>0) {
        add('path',{d:'M143 82 H189 l-8 -5 m8 5 l-8 5 M77 95 H35 l8 -5 m-8 5 l8 5',stroke:'#146d5c',fill:'none','stroke-width':2});
        text(271,84,`Forward speed ${format(speed)} m/s`);
        text(271,105,`Opposing force ${format(force)} N`);
      } else text(271,95,'Initially at rest');
      text(195,148,`Stopping distance ${format(distance)} m`);
      text(195,174,'Schematic · arrows show direction');
      return description;
    }
  };

  function towSurvey(inputs) {
    const {mass,distance,speed,startDrag,endDrag} = inputs;
    if (!Object.values(inputs).every(Number.isFinite) || !(mass > 0 && distance > 0 && speed > 0 && startDrag >= 0 && endDrag >= 0)) {
      throw new RangeError('Use positive mass, distance and speed, and nonnegative resistance readings.');
    }
    const loss = (startDrag + endDrag) * distance / 2;
    const gain = mass * speed ** 2 / 2;
    const supplied = loss + gain;
    return {inputs, results:[['Work by water',-loss,'J'],['Kinetic-energy gain',gain,'J'],
      ['Cable work',supplied,'J'],['Equivalent tension',supplied/distance,'N']],
      substitution:`The average of the linear drag magnitudes is (${startDrag} + ${endDrag}) N / 2 = ${format((startDrag+endDrag)/2)} N. Resistance acts opposite motion, so its work is −(${format((startDrag+endDrag)/2)} N)(${distance} m) = ${format(-loss)} J. From rest, ΔK = ½(${mass} kg)(${speed} m/s)² = ${format(gain)} J.`,
      intermediate:`Cable work = ΔK − W_water = [${format(gain)} − (${format(-loss)})] J = ${format(supplied)} J. Equivalent constant tension = (${format(supplied)} J)/(${distance} m) = ${format(supplied/distance)} N. This is not an instantaneous cable force.`,
      series:[[[[0,startDrag],[distance,endDrag]],'current-line']],
      bounds:[0,distance,Math.max(1,startDrag,endDrag)*1.12],axes:['Distance (m)','Resistance magnitude (N)'],
      legend:'Line: measured resistance magnitude along the tow.',
      observation:'The area under the line is the energy transferred to the water. Resistance points opposite travel, so its work on the float is negative.'};
  }

  function kineticDerivation(inputs) {
    const {mass,initial,acceleration,distance} = inputs;
    if (![mass,initial,acceleration,distance].every(Number.isFinite) || mass <= 0 || initial < 0 || acceleration <= 0 || distance < 0) {
      throw new RangeError('Use positive mass and acceleration with nonnegative entry speed and displacement.');
    }
    const force = mass*acceleration, work = force*distance;
    const speed = Math.sqrt(initial**2+2*acceleration*distance);
    const start = mass*initial**2/2, end = mass*speed**2/2;
    return {inputs,results:[['Net work',work,'J'],['Initial kinetic energy',start,'J'],['Final kinetic energy',end,'J'],
      ['Kinetic-energy change',end-start,'J'],['Final speed',speed,'m/s'],['Net force',force,'N']],
      substitution:`F_net = ma = (${mass} kg)(${acceleration} m/s²) = ${format(force)} N. Then W_net = (${format(force)} N)(${distance} m) = ${format(work)} J. Kinematically, v² = (${initial} m/s)² + 2(${acceleration} m/s²)(${distance} m) = ${format(speed**2)} m²/s², so v ≈ ${format(speed)} m/s.`,
      intermediate:`K_i = ½(${mass} kg)(${initial} m/s)² = ${format(start)} J; K_f = ½(${mass} kg)(${format(speed)} m/s)² ≈ ${format(end)} J. The difference ${format(end-start)} J is the net work. For a from-rest start, K_i = 0 J, so the net work directly gives K_f.`,
      series:distance ? [[[[0,start],[distance,end]],'current-line'],[[[0,0],[distance,work]],'reference-line']] : [],
      markers:[[distance,end,'nominal'],[distance,work,'reference-marker']],
      bounds:[0,distance || 1,Math.max(1,end)*1.12],axes:['Displacement (m)','Energy (J)'],
      legend:'Solid: kinetic energy. Dashed: work added. At zero entry speed the curves coincide.',
      observation:'Both slopes equal the net force. Their vertical separation equals the glider’s entry kinetic energy.'};
  }

  function lampBudget(inputs) {
    const {inputPower,lightPower,time} = inputs;
    if (![inputPower,lightPower,time].every(Number.isFinite) || inputPower <= 0 || time <= 0 || lightPower < 0 || lightPower > inputPower) {
      throw new RangeError('Use positive input power and duration. Light power must be between zero and the electrical input.');
    }
    const energy = inputPower*time, light = lightPower*time;
    return {inputs, results:[['Input energy',energy,'J'],['Light energy',light,'J'],
      ['Other energy transfers',energy-light,'J'],['Useful-light efficiency',100*lightPower/inputPower,'%']],
      substitution:`Input = ${inputPower} W × ${time} s. Light = ${lightPower} W × ${time} s.`,
      intermediate:`Other transfers = ${format(energy)} J − ${format(light)} J. Efficiency = 100 × ${lightPower} W / ${inputPower} W.`,
      series:[[[[0,0],[time,energy]],'current-line'],[[[0,0],[time,light]],'reference-line']],
      bounds:[0,time,energy*1.12],axes:['Elapsed time (s)','Cumulative energy (J)'],
      legend:'Solid: electrical input. Dashed: useful light. At 100% the lines coincide.',
      observation:'Each slope gives a power. The vertical gap gives the energy transferred through other pathways up to that time.'};
  }

  function energySetup(item,state,canvas) {
    const p = state.inputs;
    canvas.replaceChildren();
    canvas.dataset.setupModel = item.model;
    canvas.setAttribute('viewBox','0 0 390 190');
    function add(tag,attrs,content) {
      const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
      for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
      if (content !== undefined) node.textContent = content;
      canvas.append(node);
    }
    const text = (x,y,label) => add('text',{x,y,fill:'currentColor','font-size':13,'text-anchor':'middle'},label);
    const line = d => add('path',{d,fill:'none',stroke:'#245984','stroke-width':2});
    add('title',{id:'physical-setup-title'},item.title);
    let description;
    if (item.model === 'work-tow-survey') {
      description = `A ${p.mass} kg float travels right over ${p.distance} m. Cable tension acts right. Water resistance opposes travel and varies from ${p.startDrag} to ${p.endDrag} N. Final speed ${p.speed} m/s.`;
      text(195,22,'Tow direction → · horizontal water surface');
      line('M20 104 H370');
      add('path',{d:'M145 77 H238 L223 101 H160 Z',fill:'#d5a94d',stroke:'#172b45'});
      text(192,94,p.mass+' kg');
      line('M238 77 H316 l-8 -5 m8 5 l-8 5');
      text(284,58,'Cable pull');
      // A direction cue, not a force-vector magnitude.
      if (p.startDrag || p.endDrag) {
        line('M145 85 H78 l8 -5 m-8 5 l8 5');
        text(88,63,'Water resistance');
      }
      text(195,132,`Resistance: ${p.startDrag} N at start → ${p.endDrag} N at end`);
      text(195,155,`From rest to ${p.speed} m/s over ${p.distance} m`);
    } else if (item.model === 'work-derive-kinetic') {
      description = `A glider moves on a level track from entry speed ${p.initial} m/s to ${format(state.results[4][1])} m/s across ${p.distance} m. Net force points right.`;
      text(195,22,'Glider on a level air track · positive to the right');
      line('M24 105 H366');
      add('path',{d:'M67 101 L74 73 H141 L149 101 Z',fill:'#d5a94d',stroke:'#172b45'});
      text(108,94,p.mass+' kg');
      line('M153 81 H222 l-8 -5 m8 5 l-8 5');
      text(270,64,'Net force '+format(state.results[5][1])+' N');
      text(195,134,`Entry ${p.initial} m/s · final ${format(state.results[4][1])} m/s`);
      text(195,156,'Track displacement '+p.distance+' m');
    } else {
      description = `Electrical supply delivers ${p.inputPower} W to a steady lamp. The collector measures ${p.lightPower} W of light. Other pathways carry ${p.inputPower-p.lightPower} W.`;
      text(195,22,'Signal lamp and optical collector');
      line('M27 80 H125 l-8 -5 m8 5 l-8 5');
      text(71,62,p.inputPower+' W in');
      add('circle',{cx:157,cy:80,r:23,fill:'#efdc99',stroke:'#172b45'});
      line('M144 67 l26 26 m0 -26 l-26 26');
      if (p.lightPower > 0) line('M187 80 H295 l-8 -5 m8 5 l-8 5');
      line('M308 58 Q335 80 308 102');
      text(260,56,p.lightPower+' W light');
      text(195,135,`Other transfers: ${p.inputPower-p.lightPower} W`);
      text(195,157,`Operating interval: ${p.time} s`);
    }
    text(195,180,'Schematic · lengths are illustrative');
    add('desc',{id:'physical-setup-desc'},description);
    return description;
  }

  function energyAccount(title,formula,calculate) {
    return {title,formula,setup:energySetup,
      calculate(raw) {
        const values = {};
        for (const [key,value] of Object.entries(raw)) {
          if (typeof value !== 'number' && !(typeof value === 'string' && value.trim())) throw new RangeError('Enter a number for each quantity.');
          values[key] = Number(value);
        }
        return calculate(values);
      },
      render(item,state,original,byId,views) {
        byId('givens').textContent = item.inputs.map(i => i.label+' = '+state.inputs[i.id]+' '+i.unit).join(' · ');
        for (const key of ['substitution','intermediate','legend','observation']) byId(key).textContent = state[key];
        byId('result').textContent = state.results.map(([name,n,u]) => name+' '+format(n)+' '+u).join(' · ');
        byId('plot-value').textContent = state.axes[1];
        views.table('Quantity','Calculation',state.results.map(([name,n,u],i) =>
          [name,format(n)+' '+u,format(original.results[i][1])+' '+u]),'Original');
        views.plot(state.series,state.markers || [],state.bounds,...state.axes,state.legend+' '+state.observation,72,n => String(Number(n.toPrecision(3))));
      }};
  }

  const workedModels = {
    'work-derive-kinetic':energyAccount('Kinetic energy and net work along the track','unit5KineticDerivation',kineticDerivation),
    'work-tow-survey':energyAccount('Resistance along the tow','unit5TowSurvey',towSurvey),
    'work-lamp-budget':energyAccount('Input and useful energy over time','unit5LampBudget',lampBudget),
    'work-guide-cycle': {
      ...worked('Cumulative work along the round trip','unit5GuideCycle',inputs => {
        const {mass,height,friction} = inputs;
        if (![mass,height,friction].every(Number.isFinite) || mass <= 0 || height < 0 || friction < 0) {
          throw new RangeError('Use positive mass and nonnegative travel and friction.');
        }
        const gravityLeg = mass * 9.8 * height;
        const padLeg = -friction * height;
        return {inputs, substitution:`Weight = (${mass} kg)(9.8 m/s²) = ${format(mass*9.8)} N. Gravity work on ascent is −(${format(mass*9.8)} N)(${height} m) = ${format(-gravityLeg)} J; descent gives ${format(gravityLeg)} J. On either leg, the pad runs against the motion: W_pad = −(${friction} N)(${height} m) = ${format(padLeg)} J.`,
          intermediate:`Round-trip gravity work = (${format(-gravityLeg)} + ${format(gravityLeg)}) J = 0 J. The pad changes force direction at the turn, but it still opposes motion: round-trip pad work = 2(${format(padLeg)} J) = ${format(2*padLeg)} J.`,
          results:[['Pad round trip',2*padLeg,'J'],['Gravity round trip',0,'J'],
            ['Gravity upward',-gravityLeg,'J'],['Gravity downward',gravityLeg,'J'],
            ['Pad upward',padLeg,'J'],['Pad downward',padLeg,'J']]};
      }),
      render(item,current,original,byId,views) {
        const {height:h} = current.inputs;
        const [padEnd,gravityEnd,gravityTurn,,padTurn] = current.results.map(row => row[1]);
        const turn = 'At turnaround ('+format(h)+' m): gravity '+format(gravityTurn)+' J, pad '+format(padTurn)+' J.';
        const finish = 'At return ('+format(2*h)+' m): gravity '+format(gravityEnd)+' J, pad '+format(padEnd)+' J.';
        const summary = h ? 'Start: both 0 J. '+turn+' '+finish : 'Zero travel: both forces do zero work at the origin.';
        byId('givens').textContent = item.inputs.map(i=>i.label+' = '+current.inputs[i.id]+' '+i.unit).join(' · ');
        byId('substitution').textContent = current.substitution;
        byId('intermediate').textContent = current.intermediate;
        byId('result').textContent = current.results.map(([name,v,u])=>name+' '+format(v)+' '+u).join(' · ');
        byId('legend').textContent = 'Solid: gravity. Dashed: pad. Circle: turnaround or zero-travel origin.';
        byId('plot-value').textContent = format(2*h)+' m total';
        byId('observation').textContent = summary+' Path distance increases on both legs. Gravity adds energy on the return leg. Sliding friction removes energy whenever it acts.';
        views.table('Quantity','Calculation',current.results.map(([name,n,u],i)=>
          [name,format(n)+' '+u,format(original.results[i][1])+' '+u]),'Original');
        const series = h ? [[[[0,0],[h,gravityTurn],[2*h,gravityEnd]],'current-line'],
          [[[0,0],[h,padTurn],[2*h,padEnd]],'reference-line']] : [];
        views.plot(series,[[h,gravityTurn,'nominal']],[0,2*h || 1,0,Math.min(-1,gravityTurn,padEnd)*1.1],
          'Total path distance (m)','Cumulative work (J)',summary,67,n => String(Number(n.toPrecision(3))));
      },
      setup(item,current,canvas) {
        const {height,friction,mass} = current.inputs;
        canvas.replaceChildren();
        canvas.dataset.setupModel = item.model;
        canvas.setAttribute('viewBox','0 0 390 200');
        function add(tag,attrs,value) {
          const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
          for (const [name,v] of Object.entries(attrs)) node.setAttribute(name,v);
          if (value !== undefined) node.textContent = value;
          canvas.append(node);
        }
        const label = (x,y,value) => add('text',{x,y,'text-anchor':'middle','font-size':13,fill:'currentColor'},value);
        const desc = height === 0 ? 'No travel. Both forces do zero work.' :
          'Two views of the same carriage. Gravity points down throughout. '+(friction ? 'Sliding friction reverses when the carriage reverses.' : 'The pad exerts zero friction.');
        add('title',{id:'physical-setup-title'},'Instrument carriage on a vertical guide');
        add('desc',{id:'physical-setup-desc'},desc+' Mass '+mass+' kg, travel per leg '+height+' m, pad '+friction+' N.');
        for (const [x,up] of [[102,true],[288,false]]) {
          label(x,21,height ? (up ? 'Upward leg ↑' : 'Downward leg ↓') : 'At starting height');
          add('path',{d:`M ${x-14} 33 v75 M ${x+14} 33 v75`,stroke:'#245984','stroke-width':3});
          add('rect',{x:x-24,y:60,width:48,height:27,rx:3,fill:'#f2d59e',stroke:'#172b45'});
          label(x,79,mass+' kg');
          label(x,130,'Gravity ↓ '+format(mass*9.8)+' N');
          label(x,153,height ? (friction ? 'Pad '+(up?'↓ ':'↑ ')+friction+' N' : 'Pad 0 N') : 'No sliding');
        }
        label(195,185,'Travel per leg '+height+' m · schematic');
        return desc;
      }
    },
    'work-stop-track':stoppingWork,
    reviewRampWorkGraph:rampModel,
    'motion-recoil-frames': {...worked('Recoil and relative velocity','unit3RecoilFrames',inputs=>{
      const {m,w}=inputs, M=inputs.massA ?? inputs.M;if(![M,m,w].every(Number.isFinite)||M<=0||m<=0||w<0)throw new RangeError('Use positive masses and nonnegative speed.');
      const a=-m*w/M,b=w,c=-m*w/(M+m),d=M*w/(M+m);
      return {inputs,substitution:'A: V = −('+m+' × '+w+')/'+M+'; B: V = −('+m+' × '+w+')/('+M+' + '+m+')',intermediate:'A: lab speed given; B: glider B lab velocity = quoted relative speed + glider A lab velocity. Both start with zero momentum.',results:[['Trial A: glider A',a,'m/s'],['Trial A: glider B',b,'m/s'],['Trial B: glider A',c,'m/s'],['Trial B: glider B',d,'m/s']]};
    }),setup:gapSetup},
    'motion-impulse-rail': {...worked('Uniform motion and impulse','unit3ImpulseRail',inputs=>{
      const {m,u,v,s}=inputs;if(![m,u,v,s].every(Number.isFinite)||m<=0||u<0||v<0||s<=0||u+v<=0)throw new RangeError('Use positive mass and distance, nonnegative speeds, and nonzero mean speed.');
      const t=2*s/(u+v),a=(v-u)/t,F=m*a,J=F*t;
      return {inputs,substitution:'t = 2 × '+s+' / ('+u+' + '+v+'); a = ('+v+' − '+u+') / '+format(t)+'; F = '+m+' × '+format(a),intermediate:'Impulse = F t = m(v − u). Initial momentum = m u; final momentum = m v.',results:[['Acceleration',a,'m/s²'],['Time',t,'s'],['Net force',F,'N'],['Impulse',J,'N s'],['Initial momentum',m*u,'kg m/s'],['Final momentum',m*v,'kg m/s']]};
    }),setup:gapSetup},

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
    ...Unit5MethodReview.build(energyAccount),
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
