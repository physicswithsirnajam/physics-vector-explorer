/* Exact ungraded method variants. No reviewed scenario values or textbook text. */
'use strict';
const LabUnit6Methods = (() => {
  const g = 9.81;
  const field = (id,label,unit,min,max,step) => Object.freeze({id,label,unit,min,max,step});
  const f = {
    flow:field('flow','Total volume flow','L/s',.1,20,.01), share:field('share','Selected branch share','%',2,98,1),
    bore:field('bore','Circular bore','mm',8,160,1),
    a:field('a','Section A bore','mm',12,140,1), b:field('b','Section B bore','mm',12,140,1),
    density:field('density','Fluid density','kg/m³',.5,1800,.01),
    liquid:field('liquid','Liquid density','kg/m³',500,1600,1),
    solid:field('solid','Solid density','kg/m³',250,8500,1),
    air:field('air','Ambient air density','kg/m³',.7,1.6,.01),
    gas:field('gas','Lifting gas density','kg/m³',.05,1.7,.001),
    vol:field('volume','Gas envelope volume','m³',1,180,.1),
    structure:field('structure','Empty structure mass','kg',0,180,.1),
    width:field('width','Channel width','m',.25,6,.01),
    deepA:field('depthA','Depth in reach A','m',.05,2,.01),deepB:field('depthB','Depth in reach B','m',.05,2,.01),
    channelQ:field('discharge','Volume flow','m³/s',.005,6,.005),
    h:field('rise','Elevation change, B − A','m',-2,2,.001),
    va:field('va','Speed at A','m/s',0,9,.01),vb:field('vb','Speed at B','m/s',0,9,.01),
    pa:field('pa','Pressure reading at A','kPa',-40,220,.01),pb:field('pb','Pressure reading at B','kPa',-40,220,.001),
    refA:field('refA','Reference pressure for A reading','kPa absolute',0,115,.01),
    refB:field('refB','Reference pressure for B reading','kPa absolute',0,115,.01),
    pFront:field('front','Pressure on front face','kPa gauge',-10,20,.01),
    pBack:field('back','Pressure on back face','kPa gauge',-10,20,.01),
    area:field('area','Exposed area per face','m²',.02,3,.0001),
    cylD:field('diameter','Cylinder diameter','cm',1,30,.1),
    cylH:field('length','Cylinder length','cm',1,50,.1),
    upthrust:field('force','Measured upthrust','N',.05,80,.01),
    speed:field('speed','Measured terminal speed (downward)','mm/s',.05,12,.01),
    viscosity:field('viscosity','Dynamic viscosity','Pa·s',.05,2,.01),
    slow:field('slow','First stream speed','m/s',0,16,.1),fast:field('fast','Second stream speed','m/s',0,16,.1)
  };
  const fmt = x => x === 0 ? '0' : String(Number(x.toPrecision(5)));
  const v = (x,unit) => fmt(x)+' '+unit;
  const circular = d => Math.PI*(d/2000)**2;
  const force = (rho,volume) => rho*g*volume;
  const stateError = text => {throw new RangeError(text);};
  const curve = (labelX,labelY,at,from,to,fn) => ({xLabel:labelX,yLabel:labelY,
    points:Array.from({length:25},(_,i)=>{const x=from+(to-from)*i/24;return [x,fn(x)];}),marker:[at,fn(at)]});
  const out = (equation,steps,results,graph) => ({equation,steps:[steps],results,graph});
  const spec = (title,premise,model,fields,solve) => Object.freeze({title,premise,model,fields:Object.freeze(fields),solve(raw){
    const x={};
    for(const {id,label,min,max} of fields){
      const t=Object.hasOwn(raw,id)?raw[id]:undefined;
      if((typeof t!=='number'&&typeof t!=='string')||String(t).trim()===''||
         !Number.isFinite(Number(t))||Number(t)<min||Number(t)>max)
        stateError(label+' must be within '+min+' to '+max+'.');
      x[id]=Number(t);
    }
    return solve(x);
  }});
  const streamTerm=(va,vb,rise)=>.5*(vb**2-va**2)+g*rise;
  const boreSpeed=(flow,bore)=>flow*.001/circular(bore);
  const variants = {
    'immersed-cylinder':spec('Upthrust on a fully immersed cylinder',
      'The cylinder is wholly immersed in a static liquid and does not touch the vessel. Use geometry to find the volume that displaces liquid.',
      'pr03',[f.cylD,f.cylH,f.liquid],x=>{
      const volume=circular(x.diameter*10)*x.length/100;
      const b=force(x.liquid,volume);
      return out('V = π(d/2)²L; Fᵦ = ρgV','Convert both dimensions from centimetres to metres before calculating cylinder volume.',
        [['Displaced volume',v(volume,'m³')],['Upthrust',v(b,'N upward')]],
        curve('Cylinder length (cm)','Upthrust (N)',x.length,1,50,L=>force(x.liquid,circular(x.diameter*10)*L/100)));
    }),
    'weight-from-upthrust':spec('Find solid weight from measured upthrust',
      'A solid is held fully immersed and clear of the vessel. The stated upthrust is not the tension in the support. Solid and liquid densities are separate.',
      'pr03',[f.upthrust,f.liquid,f.solid],x=>{
      const vol=x.force/(x.liquid*g);
      return out('V = Fᵦ/(ρ_liquid g); W = ρ_solid Vg','Match upthrust to displaced-liquid weight; then reuse the volume with the solid density.',
        [['Solid volume',v(vol,'m³')],['Weight in air neglecting air upthrust',v(force(x.solid,vol),'N')]],
        curve('Measured upthrust (N)','Solid weight (N)',x.force,0,80,b=>b*x.solid/x.liquid));
    }),
    'gas-payload':spec('Payload available from a lifting gas',
      'A closed envelope displaces its stated external volume of ambient air. Its gas occupies that same volume. Lift margin subtracts both gas and structure; no claim about balloon design or pressure.',
      'pr03',[f.air,f.gas,f.vol,f.structure],x=>{
      const b=force(x.air,x.volume),gas=force(x.gas,x.volume);
      const margin=V=>{
        const lifted=force(x.air,V), fill=force(x.gas,V), dry=x.structure*g, diff=lifted-fill-dry;
        return Math.abs(diff)<=1e-12*Math.max(1,lifted,fill,dry)?0:diff;
      };
      const net=margin(x.volume);
      return out('Fᵦ = ρ_air gV; margin = (ρ_air − ρ_gas)gV − m_structure g',
        'First calculate lift and gas weight separately. Divide the lift margin by g only to express payload mass.',
        [['Gross upthrust',v(b,'N')],['Gas weight',v(gas,'N')],['Lift margin',v(net,'N')],
         ['Supported payload', net<0?'None: no static lift for the unloaded envelope in this model':
           net===0?'0 kg: unloaded neutral, no payload reserve':v(net/g,'kg')]],
        curve('Envelope volume (m³)','Excess upward force (N)',x.volume,1,180,margin));
    }),
    'branch-speed':spec('Speed in a measured branch bore',
      'The specified fraction of the measured incompressible inlet flow goes down one circular branch. Continuity alone does not infer the allocation; the split is a measured input.',
      'pr06',[f.flow,f.share,f.bore],x=>{
      const q=x.flow*x.share/100, speed=boreSpeed(q,x.bore);
      if(speed>8+1e-10)stateError('Selected mean branch speed exceeds the 8 m/s teaching range.');
      const minimumBore=Math.max(8,Math.min(x.bore,2000*Math.sqrt(q*.001/(8*Math.PI))));
      return out('q_branch = fQ; v_branch = q_branch/A','Use the prescribed flow share; convert L/s to m³/s and mm to m before dividing.',
        [['Selected branch flow',v(q,'L/s')],['Other branch flow',v(x.flow-q,'L/s')],
         ['Selected branch speed',v(speed,'m/s')]],
        curve('Branch bore (mm)','Branch speed (m/s)',x.bore,minimumBore,160,d=>boreSpeed(q,d)));
    }),
    'channel-depth':spec('Depth and speed in a rectangular open channel',
      'Compare two steady reaches of the same rectangular channel. Width and total discharge are the same; no prediction about slope, roughness, depth selection, turbulence or natural river behavior.',
      'pr01',[f.width,f.deepA,f.deepB,f.channelQ],x=>{
      const minDepth=x.discharge/(5*x.width);
      if(Math.min(x.depthA,x.depthB)<minDepth-1e-10)stateError('At least one reach exceeds the 5 m/s teaching range.');
      return out('A = wh; v = Q/(wh)','Compare mean speeds at known depths and fixed width and discharge. A shallower reach is faster only under the stated comparison.',
        [['Reach A speed',v(x.discharge/(x.width*x.depthA),'m/s')],['Reach B speed',v(x.discharge/(x.width*x.depthB),'m/s')]],
        curve('Water depth (m)','Mean speed (m/s)',x.depthB,Math.max(.05,Math.min(minDepth,x.depthB)),2,d=>x.discharge/(x.width*d)));
    }),
    'panel-force':spec('Net force from pressure on opposite faces',
      'A flat thin panel has parallel faces, equal exposed areas, and separate uniform average pressures. Both gauges share one pressure reference. Ignore edge forces and any variation over a face.',
      'pr05',[f.pFront,f.pBack,f.area],x=>{
      const d=x.front-x.back,net=1000*d*x.area;
      return out('F_net = (p_front − p_back)A','The shared reference cancels: Δp = ('+fmt(x.front)+' − '+fmt(x.back)+') × 1000 = '+v(1000*d,'Pa')+'. Multiply by '+v(x.area,'m²')+'. Positive force acts from front toward back.',
        [['Pressure difference',v(d,'kPa')],['Signed resultant force',v(net,'N')],
         ['Direction',net===0?'No net pressure force':net>0?'Front toward back':'Back toward front']],
        curve('Front-face gauge pressure (kPa)','Signed resultant force (N)',x.front,-10,20,p=>1000*(p-x.back)*x.area));
    }),
    'inverse-stokes':spec('Find sphere radius from terminal speed',
      'A sphere falls steadily in a large still viscous liquid. Use buoyancy and linear drag, then recheck the Reynolds limit. This model assumes a smooth sphere, tiny Reynolds number and negligible walls.',
      'pr04',[f.speed,f.viscosity,f.liquid,f.solid],x=>{
      const contrast=x.solid-x.liquid;
      if(contrast<=0)stateError('A sinking sphere must be denser than the liquid.');
      const radius=s=>Math.sqrt(9*x.viscosity*s*.001/(2*g*contrast));
      const r=radius(x.speed), Re=x.liquid*2*r*x.speed*.001/x.viscosity;
      if(Re>.1)stateError('The calculated state exceeds the teaching model’s Reynolds limit of 0.10; no physical radius is reported.');
      const maxV=Math.min(12,x.speed*Math.pow(.1/Re,2/3));
      return out('r = √[9 μ vₜ/(2g(ρ_s − ρ_l))]; Re = ρ_l(2r)vₜ/μ',
        'Use m/s in the force balance. Then check the diameter-based Reynolds number from the same radius.',
        [['Radius',v(r*1000,'mm')],['Diameter',v(2*r*1000,'mm')],['Reynolds number',fmt(Re)]],
        curve('Terminal speed (mm/s)','Radius within model limit (mm)',x.speed,0,maxV,s=>1000*radius(s)));
    }),
    'equal-pressure-head':spec('Speed after a rise at equal pressures',
      'Sections A and B are on one ideal steady streamline and have the same static pressure. A measured upstream speed is nonzero. Elevation is upward-positive; the model does not infer a section geometry or flow allocation.',
      'pr05',[f.va,f.h],x=>{
      if(x.va<=0)stateError('Enter a nonzero measured upstream speed.');
      const vmax=Math.min(2,x.va*x.va/(2*g));
      if(x.rise>vmax+1e-12)stateError('This rise exceeds the kinetic head available at equal pressures. No real downstream speed fits.');
      const speed=h=>Math.sqrt(Math.max(0,x.va*x.va-2*g*h));
      const vb=speed(x.rise);
      return out('v_B² = v_A² − 2g(z_B − z_A); z_B − z_A = (v_A² − v_B²)/(2g)',
        'Cancel the equal static pressures. Check that the squared speed is nonnegative. The zero-speed end is an ideal energy limit, not proof of a finite-throughput state.',
        [['Downstream speed at B',v(vb,'m/s')],['Recovered elevation change, B − A',v((x.va*x.va-vb*vb)/(2*g),'m')]],
        curve('Elevation change, B − A (m)','Downstream speed (m/s)',x.rise,-2,vmax,speed));
    }),
    'two-bore-pressure':spec('Pressure difference from common measured flow',
      'One ideal, steady, incompressible stream passes two full circular sections. A meter supplies total flow, not either section speed. A and B are connected on the same streamline.',
      'pr05',[f.flow,f.a,f.b,f.h,f.liquid],x=>{
      const vb=boreSpeed(x.flow,x.b),va=boreSpeed(x.flow,x.a);
      if(Math.max(va,vb)>8+1e-10)stateError('A section exceeds the 8 m/s teaching range.');
      const maxFlow=Math.min(20,8*1000*circular(Math.min(x.a,x.b)));
      const pressure=(a,b)=>-x.liquid*streamTerm(a,b,x.rise)/1000;
      return out('v_A = Q/A_A; v_B = Q/A_B; p_B − p_A = −ρ[(v_B² − v_A²)/2 + g(z_B − z_A)]',
        'Calculate both mean speeds from the same discharge before using the signed Bernoulli terms.',
        [['Speed at A',v(va,'m/s')],['Speed at B',v(vb,'m/s')],['Pressure change, B − A',v(pressure(va,vb),'kPa')]],
        curve('Common volume flow (L/s)','Pressure change, B − A (kPa)',x.flow,.1,Math.max(x.flow,maxFlow),q=>pressure(boreSpeed(q,x.a),boreSpeed(q,x.b))));
    }),
    'inverse-density':spec('Find density from pressure, speed and head',
      'Assume one steady, incompressible, single-phase streamline with negligible loss and no shaft work. A reference of 0 means the reading is already absolute; a nonzero reference converts a gauge reading through p_abs = p_read + p_ref. Treat speed and elevation as measured inputs.',
      'pr05',[f.pa,f.pb,f.refA,f.refB,f.va,f.vb,f.h],x=>{
      const A=x.pa+x.refA,B=x.pb+x.refB,S=streamTerm(x.va,x.vb,x.rise),d=1000*(A-B);
      if([x.refA,x.refB].some(r=>r!==0&&r<60))stateError('Use 0 for an absolute reading or a 60–115 kPa gauge reference.');
      if(A<=0||B<=0)stateError('Converted absolute pressures must be positive.');
      if(Math.abs(S)<.05){
        if(Math.abs(S)<1e-12&&Math.abs(d)<1e-9)stateError('Both terms are zero. These observations fit any density under the model.');
        if(Math.abs(S)<1e-12)stateError('Nonzero pressure difference is inconsistent with a zero speed and height term.');
        stateError('The speed and height term is near zero. These readings do not identify density reliably.');
      }
      if(d===0)stateError('A nonzero energy term with zero pressure difference cannot give positive density.');
      if(Math.abs(d)<20)stateError('Pressure difference is below the declared 20 Pa teaching resolution, not a universal instrument limit.');
      const rho=d/S;
      if(rho<=0||rho>2500)stateError('The signed readings do not give a positive density in the stated model range.');
      const from=rho*.45,to=Math.min(2500,Math.max(rho*1.6,rho+1));
      return out('ρ = (p_A,abs − p_B,abs) / [(v_B² − v_A²)/2 + g(z_B − z_A)]',
        'Convert to absolute, then subtract: Δp = ('+fmt(A)+' − '+fmt(B)+') × 1000 = '+v(d,'Pa')+'. Divide by the signed speed-and-height term '+v(S,'m²/s²')+'. Never take absolute values to hide an opposing sign.',
        [['Pressure at A',v(A,'kPa absolute')],['Pressure at B',v(B,'kPa absolute')],
         ['Signed speed-and-height term',v(S,'m²/s²')],['Inferred density',v(rho,'kg/m³')]],
        curve('Density (kg/m³)','Predicted pressure A − B (kPa)',rho,Math.min(from,rho),to,r=>r*S/1000));
    }),
    'paired-streams':spec('Compare pressures and load from two streams',
      'Two level paths run from an explicitly common upstream total pressure. At the final sections they expose opposite equal faces of a stationary partition to uniform static pressure. Apply Bernoulli separately along each path; no arbitrary external-stream or real aerodynamic-load inference is made.',
      'pr05',[f.slow,f.fast,f.density,f.area],x=>{
      const pressure=second=>.5*x.density*(second**2-x.slow**2);
      return out('p_first − p_second = ½ρ(v_second² − v_first²); F = (p_first − p_second)A',
        'Apply one balance to each path. The static difference is ½ × '+fmt(x.density)+' × ('+fmt(x.fast)+'² − '+fmt(x.slow)+'²) = '+v(pressure(x.fast),'Pa')+'. Multiply by '+v(x.area,'m²')+'. Positive force acts from the first side toward the second.',
        [['Static pressure difference, first − second',v(pressure(x.fast),'Pa')],
         ['Signed force on the partition',v(pressure(x.fast)*x.area,'N')]],
        curve('Second stream speed (m/s)','First − second static pressure (Pa)',x.fast,0,16,pressure));
    }),
  };
  return Object.freeze({specs:Object.freeze(variants),circular,boreSpeed,streamTerm,force});
})();
if (typeof module !== 'undefined') module.exports=LabUnit6Methods;
