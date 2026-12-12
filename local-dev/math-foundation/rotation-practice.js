/* Original Unit 4 fixed-axis practice adapters. No source records or held answers in this module. */
const LabRotationPractice = (() => {
  'use strict';
  const fmt = x => String(Number(x.toPrecision(6)));
  const tick = x => x === 0 ? '0' : Math.abs(x) < .001 || Math.abs(x) >= 100000
    ? x.toExponential(2).replace('e+', 'e') : String(Number(x.toPrecision(4)));
  const state = (inputs, substitution, intermediate, results, observation) => {
    if (results.some(([,value]) => !Number.isFinite(value))) throw new RangeError('The selected state is not finite.');
    return {inputs, substitution, intermediate, results, observation};
  };
  function worked(title, formula, solve) {
    function calculate(raw) {
      const p=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,typeof v==='string' && v.trim()===''?NaN:Number(v)]));
      if (Object.values(p).some(x=>!Number.isFinite(x))) throw new RangeError('Enter finite inputs.');
      return solve(p);
    }
    return Object.freeze({title, formula, calculate, render(item,current,original,byId,views) {
      const input=item.inputs[0], [name,value,unit]=current.results[0];
      const previous=original.results[0][1];
      const curve=Array.from({length:33},(_,i)=>{
        const x=input.min+(input.max-input.min)*i/32;
        return [x,calculate({...current.inputs,[input.id]:x}).results[0][1]];
      });
      const maxValue=Math.max(value,previous,...curve.map(([,y])=>y));
      const ceil=maxValue>0?maxValue*1.1:1;
      const fmtUnit=(n,u)=>fmt(n)+(u==='1'?'':' '+u);
      const result=current.results.map(([k,n,u])=>k+' ≈ '+fmtUnit(n,u)).join(' · ');
      const text={givens:item.inputs.map(i=>i.label+' = '+current.inputs[i.id]+' '+i.unit).join(' · '),substitution:current.substitution,intermediate:current.intermediate,result,'plot-value':fmtUnit(value,unit),'diagram-caption':name+' versus '+input.label,legend:'Solid line: vary '+input.label+' with other calculation inputs fixed · circle: calculation · square: original (other inputs may differ)',observation:current.observation||item.interpretation};
      for (const [id,s] of Object.entries(text)) byId(id).textContent=s;
      views.table('Quantity','Calculation',current.results.map(([k,n,u],i)=>[k,fmtUnit(n,u),fmtUnit(original.results[i][1],u)]),'Original');
      views.plot([[curve,'current-line']],[[current.inputs[input.id],value,'nominal'],[original.inputs[input.id],previous,'reference']],[input.min,input.max,ceil],input.label+' ('+input.unit+')',name+' ('+unit+')',name+' versus '+input.label+'. Original comparison uses original inputs, which may differ from the curve. Axis ticks are rounded; e denotes a power of ten.', 112, tick);
    }});
  }
  const models=Object.freeze({
  "rotation-sector": worked("Turn an exhibit dial", "unit4Rotation1", p => {
    const a=p.deg*Math.PI/180;
    return state(p, `θ = ${p.deg} × π ÷ 180`, 'Convert the angle by the exact degree-to-radian factor.', [['Angle',a,'rad']]);
  }),
  "rotation-arc": worked("Sweep of a lighthouse model", "unit4Rotation2", p => {
    return state(p,`s = ${p.r} × ${p.theta}`,'The radian is dimensionless for SI multiplication.',[['Arc length',p.r*p.theta,'m']]);
  }),
  "rotation-rim": worked("Speed at a pottery wheel rim", "unit4Rotation3", p => {
    const w=2*Math.PI*p.rpm/60;
    return state(p,`ω = 2π × ${p.rpm} ÷ 60; v = ${p.r} × ${fmt(w)}`,`Frequency = ${fmt(p.rpm/60)} Hz.`,[['Angular speed',w,'rad/s'],['Tangential speed',p.r*w,'m/s']]);
  }),
  "rotation-start": worked("Spin-up of a turntable", "unit4Rotation4", p => {
    const w=p.u+p.a*p.t,s=p.u*p.t+.5*p.a*p.t**2;
    return state(p,`ω = ${p.u} + ${p.a} × ${p.t}; θ = ${p.u} × ${p.t} + ½ × ${p.a} × ${p.t}²`,`Initial-speed contribution = ${fmt(p.u*p.t)} rad; acceleration contribution = ${fmt(.5*p.a*p.t**2)} rad.`,[['Angular displacement',s,'rad'],['Final angular velocity',w,'rad/s']]);
  }),
  "rotation-stop": worked("Braking a display rotor", "unit4Rotation5", p => {
    const t=p.w/p.b;
    return state(p,`t = ${p.w} ÷ ${p.b}; θ = ${p.w}² ÷ (2 × ${p.b})`,`Signed α = −${p.b} rad/s²; mean angular speed = ${fmt(p.w/2)} rad/s.`,[['Stopping angle',p.w*p.w/(2*p.b),'rad'],['Stopping time',t,'s']]);
  }),
  "rotation-two-marks": worked("Two marks on a rotating disk", "unit4Rotation6", p => {
    return state(p,`vA = ${p.r1} × ${p.omega}; vB = ${p.r2} × ${p.omega}`,'Both markers rotate through the same angle in a given time.',[['Marker A speed',p.r1*p.omega,'m/s'],['Marker B speed',p.r2*p.omega,'m/s']]);
  }),
  "rotation-tether": worked("Tension in a tabletop tether", "unit4Rotation7", p => {
    const a=p.speed**2/p.r;
    return state(p,`a = ${p.speed}² ÷ ${p.r}; F = ${p.m} × ${fmt(a)}`,'Vertical weight and normal force balance; the tether acts inward.',[['Tension',p.m*a,'N'],['Radial acceleration',a,'m/s²']]);
  }),
  "rotation-track": worked("Radius of a guided model cart", "unit4Rotation8", p => {
    return state(p,`r = ${p.m} × ${p.speed}² ÷ ${p.f}`,'The specified force is the net radial force.',[['Radius',p.m*p.speed**2/p.f,'m']]);
  }),
  "rotation-crest": worked("Contact at a model coaster crest", "unit4Rotation9", p => {
    const limit=Math.sqrt(p.g*p.r),candidate=p.m*(p.g-p.speed**2/p.r);
    return state(p,`vlim = √(${p.g} × ${p.r}); N(contact assumption) = ${p.m} × (${p.g} − ${p.speed}² ÷ ${p.r})`,candidate>=0?'Contact solution is nonnegative.':`Trial normal = ${fmt(candidate)} N: negative, so the assumed circular contact fails.`,[['Limiting speed',limit,'m/s'],['Contact normal',Math.max(0,candidate),'N']],candidate>=0?'Ideal contact is possible; the calculated normal is the contact force.':'Contact is lost; normal support is zero at separation. The subsequent trajectory is not modeled.');
  }),
  "rotation-friction": worked("Grip on a level demonstration track", "unit4Rotation10", p => {
    return state(p,`vmax = √(${p.mu} × ${p.g} × ${p.r})`,'Mass cancels from μmg = mv²/r at the threshold.',[['Maximum ideal speed',Math.sqrt(p.mu*p.g*p.r),'m/s']]);
  }),
  "rotation-habitat": worked("Rotation rate of a model habitat", "unit4Rotation11", p => {
    const w=Math.sqrt(p.a/p.r);
    return state(p,`ω = √(${p.a} ÷ ${p.r}); T = 2π ÷ ${fmt(w)}`,'The target acceleration is supplied by the inward support force per unit mass.',[['Angular speed',w,'rad/s'],['Period',2*Math.PI/w,'s']]);
  }),
  "rotation-rod": worked("Inertia of a balanced beam", "unit4Rotation12", p => {
    return state(p,`I = ${p.m} × ${p.length}² ÷ 12`,'This shape factor applies only to the stated midpoint axis.',[['Moment of inertia',p.m*p.length**2/12,'kg m²']]);
  }),
  "rotation-sphere": worked("Angular momentum of a solid practice ball", "unit4Rotation13", p => {
    const i=.4*p.m*p.r**2;
    return state(p,`I = 2 × ${p.m} × ${p.r}² ÷ 5; L = ${fmt(i)} × ${p.omega}`,'Use the solid-sphere factor 2/5 for a diameter axis.',[['Angular momentum',i*p.omega,'kg m²/s'],['Moment of inertia',i,'kg m²']]);
  }),
  "rotation-torque": worked("Motor torque on a disk", "unit4Rotation14", p => {
    const i=.5*p.m*p.r**2;
    return state(p,`I = ${p.m} × ${p.r}² ÷ 2; α = ${p.torque} ÷ ${fmt(i)}`,'All torques about the fixed axis have already been combined.',[['Angular acceleration',p.torque/i,'rad/s²'],['Moment of inertia',i,'kg m²']]);
  }),
  "rotation-assembly": worked("Loaded demonstration platform", "unit4Rotation15", p => {
    const i=p.base+2*p.m*p.r**2;
    return state(p,`I = ${p.base} + 2 × ${p.m} × ${p.r}²; α = ${p.tau} ÷ ${fmt(i)}`,`Added inertia = ${fmt(2*p.m*p.r**2)} kg m².`,[['Total inertia',i,'kg m²'],['Angular acceleration',p.tau/i,'rad/s²']]);
  }),
  "rotation-conserve": worked("A rotating stool with movable masses", "unit4Rotation16", p => {
    const l=p.i1*p.w;
    return state(p,`L = ${p.i1} × ${p.w}; ωf = ${fmt(l)} ÷ ${p.i2}`,'External torque is negligible; internal work can change rotational kinetic energy.',[['Final angular speed',l/p.i2,'rad/s'],['Conserved angular momentum',l,'kg m²/s']]);
  }),
  "rotation-centrifuge": worked("Radial acceleration in a sample rotor", "unit4Rotation17", p => {
    const w=2*Math.PI*p.rpm/60,a=p.r*w*w;
    return state(p,`ω = 2π × ${p.rpm} ÷ 60; a = ${p.r} × ${fmt(w)}²; ratio = ${fmt(a)} ÷ 9.8`,`Angular speed = ${fmt(w)} rad/s. The ratio is dimensionless.`,[['Radial acceleration',a,'m/s²'],['Acceleration ratio to g',a/9.8,'1']]);
  }),
  });
  return Object.freeze({models});
})();
