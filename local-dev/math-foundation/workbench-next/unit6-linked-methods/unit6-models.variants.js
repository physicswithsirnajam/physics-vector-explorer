'use strict';
const Unit6WaterReference=Object.freeze({"density":998,"roomAbsolute":101.3,"vaporAbsolute":2.34,"temperatureC":20});
/* Unit 6 model mechanics. No practice records are embedded. */
'use strict';
const LabUnit6StudentModels = (() => {
  const LIMIT = 3, AREA_MIN = 12, AREA_MAX = 84, SI_AREA = 0.0001;
  const finite = v => Number.isFinite(v);
  const fmt = n => n === 0 ? '0' : Math.abs(n) < .001 ? n.toExponential(4).replace(/\.?0+e/, 'e') : String(Number(n.toPrecision(5)));
  const values = (v, keys) => keys.map(k => {
    if (typeof v[k] !== 'number' && (typeof v[k] !== 'string' || !v[k].trim())) throw new RangeError('Enter all numeric model inputs.');
    const q = Number(v[k]);
    if (!finite(q)) throw new RangeError('Enter finite model inputs.');
    return q;
  });
  const scope = (n, lo, hi) => finite(n) && n >= lo && n <= hi;
  function continuity(v) {
    const [a1,a2,v1] = values(v,['a1','a2','v1']);
    if (!scope(a1,AREA_MIN,AREA_MAX) || !scope(a2,AREA_MIN,AREA_MAX) || !scope(v1,-LIMIT,LIMIT))
      throw new RangeError('Areas must be 12–84 cm² and section 1 axial mean velocity must be between −3 and +3 m/s.');
    const q = a1 * SI_AREA * v1, raw = q / (a2 * SI_AREA);
    // Allow floating-point roundoff at the documented inclusive boundary only.
    if (Math.abs(raw) > LIMIT + Number.EPSILON * LIMIT * 4)
      throw new RangeError('Section 2 exceeds the ±3 m/s teaching range. Choose a wider section or a slower input.');
    const v2 = Math.max(-LIMIT, Math.min(LIMIT,raw));
    return {a1,a2,v1,v2,q,qL:q*1000};
  }
  function hydrostatic(v) {
    const [density,g,depth,p0] = values(v,['density','gravity','depth','surface']);
    if (!scope(density,500,1500) || !scope(g,8,11) || !scope(depth,0,10) || !scope(p0,80,120))
      throw new RangeError('Use the stated density, gravity, depth and absolute surface-pressure ranges.');
    const delta = density * g * depth / 1000;
    return {density,g,depth,p0,delta,absolute:p0+delta};
  }
  function write(byId, entries) {
    for (const [id,text] of Object.entries(entries)) byId(id).textContent=text;
  }
  function renderContinuity(item,s,ref,byId,views) {
    const plotFor = q => {
      const lower=Math.min(AREA_MAX,Math.max(AREA_MIN,Math.abs(q)/(LIMIT*SI_AREA)));
      return Array.from({length:33},(_,i)=>{
        const area=lower+(AREA_MAX-lower)*i/32;
        return [area,Math.min(LIMIT,Math.max(-LIMIT,q/(area*SI_AREA)))];
      });
    };
    const way=s.q>0?'Flow is left to right along the +x axis.':s.q<0?'Flow is right to left, opposing the +x axis.':'Zero volume flow; neither direction is indicated.';
    write(byId,{
      givens:'A₁ = '+fmt(s.a1)+' cm² · A₂ = '+fmt(s.a2)+' cm² · v₁ = '+fmt(s.v1)+' m/s (signed)',
      substitution:'Q = ('+fmt(s.a1)+' × 10⁻⁴ m²)('+fmt(s.v1)+' m/s) = '+fmt(s.q)+' m³/s; v₂ = '+fmt(s.q)+' m³/s ÷ ('+fmt(s.a2)+' × 10⁻⁴ m²) = '+fmt(s.v2)+' m/s.',
      intermediate:'A₁ = '+fmt(s.a1*SI_AREA)+' m²; A₂ = '+fmt(s.a2*SI_AREA)+' m². 1 m³/s = 1,000 L/s.',
      result:'v₂ = '+fmt(s.v2)+' m/s · Q = '+fmt(s.q)+' m³/s ('+fmt(s.qL)+' L/s)',
      'plot-value':'Q = '+fmt(s.q)+' m³/s',
      legend:'Solid: selected Q · dashed: fixed Learn Q · markers: sections 1 and 2',
      observation:way+' Plot varies section area at each fixed Q; it does not model the transition shape or pressure loss.',
    });
    views.table('Quantity','Current',[
      ['Section 1 axial mean velocity',fmt(s.v1)+' m/s',fmt(ref.v1)+' m/s'],
      ['Section 2 axial mean velocity',fmt(s.v2)+' m/s',fmt(ref.v2)+' m/s'],
      ['Signed volume flow rate',fmt(s.q)+' m³/s · '+fmt(s.qL)+' L/s',fmt(ref.q)+' m³/s · '+fmt(ref.qL)+' L/s'],
    ],'Learn reference');
    views.plot([[plotFor(s.q),'current-line'],[plotFor(ref.q),'reference-line']],
      [[s.a1,s.v1,'nominal'],[s.a2,s.v2,'reference']], [AREA_MIN,AREA_MAX,LIMIT,-LIMIT],
      'Section area (cm²)','Signed axial mean velocity (m/s)',
      'Separate fixed signed-flow curves over the valid teaching range. The two selected markers are actual pipe sections.');
  }
  function renderHydro(item,s,ref,byId,views) {
    const maxDepth=Math.max(1,s.depth,ref.depth);
    const pAt = (v,h) => v.p0+v.density*v.g*h/1000;
    write(byId,{
      givens:'ρ = '+fmt(s.density)+' kg/m³ · g = '+fmt(s.g)+' m/s² · h = '+fmt(s.depth)+' m · p₀ = '+fmt(s.p0)+' kPa absolute',
      substitution:'Δp = ('+fmt(s.density)+' kg/m³)('+fmt(s.g)+' m/s²)('+fmt(s.depth)+' m) = '+fmt(s.delta*1000)+' Pa = '+fmt(s.delta)+' kPa; p_abs = ('+fmt(s.p0)+' + '+fmt(s.delta)+') kPa = '+fmt(s.absolute)+' kPa.',
      intermediate:'Multiply density × gravity × vertical depth to get '+fmt(s.delta*1000)+' Pa, then divide by 1,000 to convert to kPa.',
      result:'Δp (relative to modeled surface) = '+fmt(s.delta)+' kPa · p_abs = '+fmt(s.absolute)+' kPa',
      'plot-value':fmt(s.absolute)+' kPa absolute at '+fmt(s.depth)+' m',
      legend:'Solid: selected model · dashed: fixed Learn model · marker: selected probe',
      observation:'At depth zero, the pressure increment is zero and p_abs equals p₀. The increment is not defined relative to external atmospheric pressure.',
    });
    views.table('Quantity','Current',[
      ['Modeled surface pressure (absolute)',fmt(s.p0)+' kPa',fmt(ref.p0)+' kPa'],
      ['Increment relative to modeled surface',fmt(s.delta)+' kPa',fmt(ref.delta)+' kPa'],
      ['Absolute pressure at probe',fmt(s.absolute)+' kPa',fmt(ref.absolute)+' kPa'],
    ],'Learn reference');
    views.plot([[[[0,s.p0],[maxDepth,pAt(s,maxDepth)]],'current-line'],
      [[[0,ref.p0],[maxDepth,pAt(ref,maxDepth)]],'reference-line']],
      [[s.depth,s.absolute,'nominal']], [0,maxDepth,Math.max(pAt(s,maxDepth),pAt(ref,maxDepth))+5,Math.min(s.p0,ref.p0)-5],
      'Vertical depth below surface (m)','Absolute pressure (kPa)',
      'Pressure begins at the modeled absolute surface pressure. Positive depth is downward from that surface; the slope is density times gravity.');
  }
  function drawing(item,root,description) {
    root.setAttribute('viewBox','0 0 390 210');
    root.dataset.setupModel=item.model;
    const node = (tag,attrs={},text) => {
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,v);
      if(text!==undefined)el.textContent=text;
      return el;
    };
    root.replaceChildren(node('title',{id:'physical-setup-title'},item.title+' — Model Setup'),
      node('desc',{id:'physical-setup-desc'},description));
    const add=(tag,a,t)=>root.append(node(tag,a,t));
    const text=(x,y,t,align='start')=>add('text',{x,y,fill:'#132b45','text-anchor':align,'font-size':11},t);
    const line=(x1,y1,x2,y2,color='#245b76',dash='')=>add('line',{x1,y1,x2,y2,stroke:color,'stroke-width':2,'stroke-dasharray':dash});
    const arrow=(x,y,u,v,color='#85530c')=>{
      const d=Math.hypot(u-x,v-y);if(d<1)return;
      line(x,y,u,v,color);
      const a=Math.atan2(v-y,u-x);
      add('path',{d:'M '+(u-7*Math.cos(a-.45))+' '+(v-7*Math.sin(a-.45))+' L '+u+' '+v+' L '+(u-7*Math.cos(a+.45))+' '+(v-7*Math.sin(a+.45)),fill:'none',stroke:color,'stroke-width':2});
    };
    return {add,text,line,arrow};
  }
  function pipeSetup(item,s,root) {
    const H=a=>12+Math.sqrt(a/AREA_MAX)*25, left=H(s.a1),right=H(s.a2), y=98;
    const desc='Two pipe cross-sections have areas '+fmt(s.a1)+' and '+fmt(s.a2)+' square centimetres and signed axial mean velocities '+fmt(s.v1)+' and '+fmt(s.v2)+' metres per second. Positive x points right. '+(s.q===0?'No flow.':s.q>0?'Water flows right.':'Water flows left.')+' Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    add('path',{d:'M 36 '+(y-left)+' H 137 L 244 '+(y-right)+' H 353 V '+(y+right)+' H 244 L 137 '+(y+left)+' H 36 Z',
      fill:'#d4e9f3',stroke:'#245b76','stroke-width':2});
    line(89,y-left,89,y+left,'#245b76','4 3');line(292,y-right,292,y+right,'#245b76','4 3');
    text(89,28,'Section 1 │ '+fmt(s.a1)+' cm²','middle');text(292,28,'Section 2 │ '+fmt(s.a2)+' cm²','middle');
    text(89,150,'v₁ = '+fmt(s.v1)+' m/s','middle');text(292,150,'v₂ = '+fmt(s.v2)+' m/s','middle');
    arrow(262,175,340,175);text(344,180,'+x');
    if(s.q>0) arrow(139,y,239,y);
    else if(s.q<0) arrow(239,y,139,y);
    else text(194,y+4,'No flow','middle');
    text(18,186,'Q = '+fmt(s.q)+' m³/s');text(18,203,'Schematic · not to scale');
    return desc;
  }
  function tankSetup(item,s,root) {
    const y0=63, probe=y0+s.depth/10*98;
    const desc='A static fluid tank has a free surface at depth zero with absolute pressure '+fmt(s.p0)+' kilopascals. Positive depth points downward. The probe is '+fmt(s.depth)+' metres below the surface; gravity '+fmt(s.g)+' metres per second squared points down. Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    add('rect',{x:41,y:y0,width:218,height:114,fill:'#d4e9f3'});
    add('path',{d:'M 41 46 V 177 H 259 V 46',fill:'none',stroke:'#245b76','stroke-width':2});
    line(26,y0,284,y0,'#245b76','5 3');text(42,40,'Surface h = 0 · p₀ = '+fmt(s.p0)+' kPa absolute');
    add('circle',{cx:163,cy:probe,r:6,fill:'#85530c',stroke:'#213448','stroke-width':1.5});
    line(163,probe,255,probe,'#245b76','4 3');text(171,Math.max(84,probe-8),'Probe');
    arrow(294,y0,294,174);text(305,173,'+h');
    if (s.depth>0)arrow(275,y0,275,probe);
    text(302,Math.min(153,Math.max(80,(probe+y0)/2)), 'h = '+fmt(s.depth)+' m');
    text(45,191,'ρ = '+fmt(s.density)+' kg/m³ · g = '+fmt(s.g)+' m/s² downward');
    text(45,205,'Schematic · not to scale');
    return desc;
  }
  // Three additional private models.
  // Three private independent pilot drafts; mechanics authored separately from the Python oracle.
  const G=9.81, RE=.1, CAP=6;
  const {density:RHO, roomAbsolute:ROOM, vaporAbsolute:VAPOUR, temperatureC:TEMP}=Unit6WaterReference;
  const pi=Math.PI, micro=x=>fmt(x*1e6)+' µN', floorTiny=(x,relative)=>Math.abs(x)<=1e-12*relative;
  function bounded(v,fields){
    const vals=values(v,fields.map(x=>x[0]));
    if(fields.some((x,i)=>!scope(vals[i],x[1],x[2])))throw new RangeError('Enter values in the displayed model ranges.');
    return vals;
  }
  function flotation(v){
    const [m,rho,a,H]=bounded(v,[['mass',2,18],['density',940,1120],['area',.046,.09],['height',.18,.32]]);
    const capacity=a*H, massLimit=rho*capacity, required=m/rho;
    const weight=m*G, maxBuoyancy=massLimit*G;
    const status=floorTiny(m-massLimit,Math.max(m,massLimit))?'threshold':m>massLimit?'no_float':'floats';
    const depth=status==='no_float'?null:status==='threshold'?H:required/a;
    const freeboard=depth===null?null:H-depth;
    return {m,rho,a,H,capacity,massLimit,required,weight,maxBuoyancy,status,depth,freeboard};
  }
  function podStatus(s){
    return s.status==='no_float'?'No unsupported surface float. Full-submergence buoyancy is only a benchmark.'
      :s.status==='threshold'?'Zero-freeboard threshold. Full submergence is neutrally buoyant in this idealization, with no unique surface equilibrium.'
      :'Free flotation: weight balances buoyancy and the displaced liquid mass equals the loaded pod mass.';
  }
  function renderPod(item,s,ref,byId,views){
    const depth=x=>x.depth===null?'No surface equilibrium':fmt(x.depth)+' m';
    const free=x=>x.freeboard===null?'Not applicable':fmt(x.freeboard)+' m';
    const results=x=>x.depth===null?'No unsupported surface float'
      :'Displaced volume '+fmt(x.required)+' m³ · depth '+depth(x)+' · freeboard '+free(x);
    write(byId,{
      givens:'Loaded mass '+fmt(s.m)+' kg · density '+fmt(s.rho)+' kg/m³ · footprint '+fmt(s.a)+' m² · pod height '+fmt(s.H)+' m · g = 9.81 m/s²',
      substitution:'Required support volume = '+fmt(s.m)+' kg ÷ ('+fmt(s.rho)+' kg/m³) = '+fmt(s.required)+' m³. Physical capacity = '+fmt(s.a)+' m² × '+fmt(s.H)+' m = '+fmt(s.capacity)+' m³.',
      intermediate:s.depth===null?'The required support volume exceeds the physical capacity. No freeboard or immersion depth is assigned.'
        :'Equilibrium depth = '+fmt(s.required)+' m³ ÷ '+fmt(s.a)+' m² = '+fmt(s.depth)+' m; freeboard = ('+fmt(s.H)+' − '+fmt(s.depth)+') m = '+fmt(s.freeboard)+' m.',
      result:results(s), 'plot-value':'Zero-freeboard mass '+fmt(s.massLimit)+' kg',
      legend:'Solid: selected pod/liquid · dashed: Learn reference · square: zero-freeboard threshold',
      observation:podStatus(s)+' The ideal line extends only to each geometry’s threshold; a threshold can be outside the Explore mass slider.',
    });
    views.table('Quantity','Current',[
      ['Required support volume',fmt(s.required)+' m³ · '+fmt(s.required*1000)+' L',fmt(ref.required)+' m³ · '+fmt(ref.required*1000)+' L'],
      ['Physical displaced volume capacity',fmt(s.capacity)+' m³',fmt(ref.capacity)+' m³'],
      ['Surface-equilibrium immersion',depth(s),depth(ref)],['Freeboard',free(s),free(ref)],
      ['Weight down',fmt(s.weight)+' N',fmt(ref.weight)+' N'],
      ['Maximum buoyancy at full submergence',fmt(s.maxBuoyancy)+' N',fmt(ref.maxBuoyancy)+' N'],
    ],'Learn reference');
    const series=v=>[[2,2/(v.rho*v.a)],[v.massLimit,v.H]];
    const markers=[[s.massLimit,s.H,'reference']];
    if(s.depth!==null)markers.push([s.m,s.depth,'nominal']);
    views.plot([[series(s),'current-line'],[series(ref),'reference-line']],markers,
      [2,Math.max(18,s.massLimit,ref.massLimit)+.5,1.1*Math.max(s.H,ref.H)],'Loaded mass (kg)','Immersion at equilibrium (m)',
      'Only floating and zero-freeboard states are plotted; above each threshold there is no surface-equilibrium depth.');
  }
  function setupPod(item,s,root){
    const desc='Upright rectangular sensor pod, ballast tray and liquid surface. '+podStatus(s)+' Horizontal footprint '+fmt(s.a)+' square metres. '+(s.depth===null?'The sketch shows only the fully submerged force benchmark.':'Immersion '+fmt(s.depth)+' metres; freeboard '+fmt(s.freeboard)+' metres.')+' Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    const surface=110,H=76,under=s.depth===null?H:H*s.depth/s.H;
    const top=s.depth===null?surface+9:surface+under-H,base=top+H;
    add('rect',{x:17,y:surface,width:356,height:115,fill:'#e5f2f7'});
    line(16,surface,372,surface,'#245b76','5 3');
    add('rect',{x:122,y:top,width:116,height:H,fill:'#dce8f3',stroke:'#a9d2e6','stroke-width':2});
    if(under>0)add('rect',{x:123,y:base-under,width:114,height:under,fill:'#7cb4d0',opacity:.75});
    line(126,top+17,233,top+17);text(130,top+13,'Ballast tray');
    const buoyY=base-under/2;
    add('circle',{cx:190,cy:buoyY,r:3,fill:'#132b45'});
    arrow(190,buoyY,190,buoyY-21);text(197,buoyY-10,s.depth===null?'Max Fᵦ':'Fᵦ up');
    arrow(163,top+34,163,top+58);text(143,top+32,'mg down','middle');
    text(16,91,'Liquid surface');
    if(s.depth===null){
      text(21,25,'No surface float'); text(21,42,'Full-submergence benchmark');
    }else{
      arrow(268,base,268,surface);text(277,(base+surface)/2+4,'h '+fmt(s.depth)+' m');
      if(s.freeboard>0)arrow(268,surface,268,top);
      text(277,Math.min(85,(top+surface)/2+4),'Free '+fmt(s.freeboard)+' m');
    }
    text(18,199,'Footprint is horizontal: '+fmt(s.a)+' m²');text(18,208,'Schematic · not to scale');
    return desc;
  }

  function stokesModel(v){
    const [rmm,rhoB,rhoF,mu,vmm]=bounded(v,[['radius',.2,1.2],['beadDensity',1600,3200],['fluidDensity',850,1100],['viscosity',.1,.7],['trialVelocity',-50,50]]);
    if(rhoB<=rhoF)throw new RangeError('This model is restricted to beads denser than the liquid.');
    const r=rmm/1000, vTrial=vmm/1000, volume=4*pi*r**3/3;
    const weight=rhoB*G*volume, buoyancy=rhoF*G*volume, apparent=(rhoB-rhoF)*G*volume;
    const coeff=6*pi*mu*r, estimate=2*r**2*G*(rhoB-rhoF)/(9*mu);
    const reTrial=rhoF*2*r*Math.abs(vTrial)/mu,reTerminal=rhoF*2*r*estimate/mu;
    const drag=reTrial<=RE?(vTrial===0?0:-coeff*vTrial):null;
    const vt=reTerminal<=RE?estimate:null;
    return {rmm,rhoB,rhoF,mu,vmm,r,vTrial,weight,buoyancy,apparent,coeff,reTrial,reTerminal,drag,vt,
      net:drag===null?null:apparent+drag, terminalDrag:vt===null?null:-apparent};
  }
  function direction(n){
    return n===0?'zero':n>0?'downward':'upward';
  }
  function signedForce(n){
    return n===null?'Not reported (Re > 0.10)':n===0?'0 µN':micro(Math.abs(n))+' '+direction(n)+' (signed '+micro(n)+')';
  }
  function terminalVelocity(x){
    return x.vt===null?'Not reported (Re > 0.10)':fmt(x.vt*1000)+' mm/s downward';
  }
  function renderStokes(item,s,ref,byId,views){
    const atTrial=s.drag===null?'Frame drag withheld · Re_frame = '+fmt(s.reTrial)+' > 0.10'
      :'Frame drag '+signedForce(s.drag);
    const atTerminal=s.vt===null?'Terminal speed withheld · Re_terminal check = '+fmt(s.reTerminal)+' > 0.10'
      :'Terminal speed '+terminalVelocity(s);
    write(byId,{
      givens:'r = '+fmt(s.rmm)+' mm · ρ_bead = '+fmt(s.rhoB)+' kg/m³ · ρ_oil = '+fmt(s.rhoF)+' kg/m³ · dynamic μ = '+fmt(s.mu)+' Pa·s · v_frame = '+fmt(s.vmm)+' mm/s · g = 9.81 m/s²',
      substitution:(s.drag===null?'Frame: diameter-based Reynolds check fails; do not substitute into a reported drag result.'
        :'Frame: −6π('+fmt(s.mu)+' Pa·s)('+fmt(s.r)+' m)('+fmt(s.vTrial)+' m/s) = '+fmt(s.drag)+' N.')+
        (s.vt===null?' Terminal: domain check fails; terminal speed withheld.'
          :' Terminal: 2('+fmt(s.r)+')²(9.81)('+fmt(s.rhoB)+'−'+fmt(s.rhoF)+') ÷ [9('+fmt(s.mu)+')] m/s.'),
      intermediate:'Take down positive. Re = ρ_oil(2r)|v|/μ. Frame Re = '+fmt(s.reTrial)+'; terminal screening Re = '+fmt(s.reTerminal)+'. The two checks are independent.',
      result:atTrial+' · '+atTerminal,'plot-value':'Apparent weight '+micro(s.apparent)+' downward',
      legend:'Solid: selected low-Re line · dashed: Learn low-Re line · markers only in each valid state',
      observation:'Quasi-steady, unbounded, low-Re approximation. Frame or terminal values are withheld separately where Re exceeds 0.10; no acceleration trajectory is asserted.',
    });
    views.table('Quantity','Current',[
      ['Diameter-based Re at trial frame',fmt(s.reTrial),fmt(ref.reTrial)],
      ['Terminal Re screening estimate',fmt(s.reTerminal),fmt(ref.reTerminal)],
      ['Instantaneous signed drag (down positive)',signedForce(s.drag),signedForce(ref.drag)],
      ['Instantaneous signed net force',signedForce(s.net),signedForce(ref.net)],
      ['Apparent weight downward',micro(s.apparent),micro(ref.apparent)],
      ['Terminal settling speed',terminalVelocity(s),terminalVelocity(ref)],
      ['Terminal signed drag',signedForce(s.terminalDrag),signedForce(ref.terminalDrag)],
    ],'Learn reference');
    const vmax=x=>Math.min(50,RE*x.mu/(2*x.r*x.rhoF)*1000);
    const segment=x=>[[-vmax(x),x.coeff*vmax(x)*1000],[vmax(x),-x.coeff*vmax(x)*1000]];
    const marks=[];
    if(s.drag!==null)marks.push([s.vmm,s.drag*1e6,'nominal']);
    if(s.vt!==null)marks.push([s.vt*1000,s.terminalDrag*1e6,'reference']);
    const span=Math.max(1,...segment(s).map(x=>Math.abs(x[1])),...segment(ref).map(x=>Math.abs(x[1])));
    views.plot([[segment(s),'current-line'],[segment(ref),'reference-line']],marks,
      [-50,Math.max(50,s.vt===null?50:s.vt*1000),span*1.1,-span*1.1],'Signed bead velocity (mm/s)','Signed drag (µN)',
      'Each line stops at its low-Reynolds domain. Circle identifies a valid trial frame; square identifies valid terminal balance.');
  }
  function beadSetup(item,s,root){
    const desc='Two frames in a wide quiescent liquid column. Down is positive. Weight is down, buoyancy up, and valid drag opposes trial velocity. '+
      (s.drag===null?'Trial drag is withheld. ':'Trial drag is '+direction(s.drag)+'. ')+
      (s.vt===null?'Terminal force balance is withheld outside low Re.':'At valid downward terminal motion, weight balances buoyancy and upward drag.')+' Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    function panel(x,label){
      add('rect',{x,y:44,width:172,height:133,fill:'#d4e9f3',stroke:'#245b76','stroke-width':1.5});
      text(x+8,29,label);
    }
    function sphere(x,velocity,drag){
      add('circle',{cx:x,cy:96,r:15,fill:'#a0cbdc',stroke:'#132b45','stroke-width':1.5});
      arrow(x,112,x,143);text(x+6,145,'W');
      arrow(x,80,x,57);text(x+5,57,'Fᵦ');
      if(velocity!==null && velocity!==0){
        const y1=velocity>0?79:119,y2=velocity>0?119:79;
        arrow(x-33,y1,x-33,y2,'#132b45');text(x-49,102,'v');
      }
      if(drag!==null && drag!==0){
        const y1=drag>0?78:119,y2=drag>0?119:78;
        arrow(x+34,y1,x+34,y2,'#155871');text(x+42,103,'F_d');
      }
    }
    panel(15,'Selected frame');panel(202,'Terminal check');
    sphere(88,s.vTrial,s.drag);
    text(22,165,s.drag===null?'Drag withheld':s.drag===0?'Zero trial drag':'Re '+fmt(s.reTrial));
    if(s.vt===null){text(219,91,'Outside low-Re range');text(219,109,'Terminal state withheld');}
    else {sphere(276,s.vt,s.terminalDrag);text(210,165,'Net force = 0');}
    arrow(342,181,342,202);text(350,200,'+y');
    text(16,200,'Isolated bead · schematic, not to scale');
    return desc;
  }
  function bernoulli(v){
    const [d1,d2,v1,dz,p1g]=bounded(v,[['boreA',20,80],['boreB',20,80],['speedA',0,2.5],['rise',-1,2],['gaugeA',-90,100]]);
    const a1=pi*(d1/1000)**2/4,a2=pi*(d2/1000)**2/4,q=a1*v1;
    const raw=q/a2;
    if(raw>CAP+4*Number.EPSILON*CAP)throw new RangeError('Tap B exceeds the 6.0 m/s classroom model limit.');
    const v2=Math.min(CAP,raw), kinetic=RHO*(v1**2-v2**2)/2000, height=-RHO*G*dz/1000;
    const p2g=p1g+kinetic+height, p1abs=ROOM+p1g, p2abs=ROOM+p2g;
    if(Math.min(p1abs,p2abs)<=VAPOUR+1e-12)throw new RangeError('At least one ideal tap is at or below '+fmt(VAPOUR)+' kPa absolute: the single-phase liquid model is not admitted.');
    return {d1,d2,a1,a2,v1,v2,dz,q,p1g,p1abs,p2g,p2abs,kinetic,height};
  }
  function renderTap(item,s,ref,byId,views){
    const segment=x=>[[0,x.p1g],[1,x.p1g+x.kinetic],[2,x.p2g]], a=segment(s),b=segment(ref);
    const all=[...a,...b].map(p=>p[1]);
    write(byId,{
      givens:'d_A '+fmt(s.d1)+' mm · d_B '+fmt(s.d2)+' mm · v_A '+fmt(s.v1)+' m/s · z_B − z_A '+fmt(s.dz)+' m · A gauge '+fmt(s.p1g)+' kPa · water '+fmt(RHO)+' kg/m³ · g 9.81 m/s²',
      substitution:'A_A = π('+fmt(s.d1/1000)+')²/4; Q = '+fmt(s.a1)+' × '+fmt(s.v1)+' = '+fmt(s.q)+' m³/s; v_B = '+fmt(s.q)+' m³/s ÷ '+fmt(s.a2)+' m² = '+fmt(s.v2)+' m/s. B gauge = ['+fmt(s.p1g)+' + ('+fmt(s.kinetic)+') + ('+fmt(s.height)+')] kPa = '+fmt(s.p2g)+' kPa.',
      intermediate:'Kinetic term '+fmt(RHO)+'('+fmt(s.v1)+'²−'+fmt(s.v2)+'²)/2000 = '+fmt(s.kinetic)+' kPa. Height term −'+fmt(RHO)+'(9.81)('+fmt(s.dz)+')/1000 = '+fmt(s.height)+' kPa. Add '+fmt(ROOM)+' kPa to gauge pressures for absolute.',
      result:'Q '+fmt(s.q)+' m³/s ('+fmt(s.q*1000)+' L/s) · v_B '+fmt(s.v2)+' m/s · B gauge '+fmt(s.p2g)+' kPa · B absolute '+fmt(s.p2abs)+' kPa',
      'plot-value':'B: '+fmt(s.p2g)+' kPa gauge',
      legend:'Solid: selected balance · dashed: Learn reference · bars: A to speed balance to B',
      observation:'Both gauge readings are relative to the same room atmosphere. Single-phase check uses both absolute tap pressures and a '+fmt(VAPOUR)+' kPa floor at '+fmt(TEMP)+' °C; passing does not establish conditions elsewhere in the network.',
    });
    views.table('Quantity','Current',[
      ['Volume flow',fmt(s.q)+' m³/s',fmt(ref.q)+' m³/s'],['Section B mean speed',fmt(s.v2)+' m/s',fmt(ref.v2)+' m/s'],
      ['A gauge pressure',fmt(s.p1g)+' kPa',fmt(ref.p1g)+' kPa'],['Kinetic term',fmt(s.kinetic)+' kPa',fmt(ref.kinetic)+' kPa'],
      ['Elevation term',fmt(s.height)+' kPa',fmt(ref.height)+' kPa'],['B gauge pressure',fmt(s.p2g)+' kPa',fmt(ref.p2g)+' kPa'],
      ['A absolute pressure',fmt(s.p1abs)+' kPa',fmt(ref.p1abs)+' kPa'],['B absolute pressure',fmt(s.p2abs)+' kPa',fmt(ref.p2abs)+' kPa'],
    ],'Learn reference');
    const bars=a.map(([x,y])=>[[[x,0],[x,y]],'current-line']);
    views.plot([[a,'current-line'],[b,'reference-line'],...bars], a.map(([x,y])=>[x,y,'nominal']),
      [-.2,2.2,Math.max(0,...all)+5,Math.min(0,...all)-5],
      'Balance step (0: A; 1: speed; 2: height = B)','Pressure balance (kPa gauge)',
      'Pressure budget bars are net levels from the common zero gauge reference. Gaps between successive levels are signed kinetic and height terms, not distance along the pipe.');
  }
  function tapSetup(item,s,root){
    const desc='One full pipe with tap A at the origin height and tap B at a relative height '+fmt(s.dz)+' metres. Bore diameters are '+fmt(s.d1)+' and '+fmt(s.d2)+' millimetres. '+(s.q===0?'No water flow; the static limit is shown.':'The mean flow points from A to B.')+
      ' Static tap symbols are distinct from flow arrows. Common room pressure is '+fmt(ROOM)+' kilopascals absolute. Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    const yA=103,yB=yA-s.dz*22, a=5+s.d1*0.15,b=5+s.d2*0.15;
    add('path',{d:'M 31 '+(yA-a)+' H 142 L 239 '+(yB-b)+' H 337 V '+(yB+b)+' H 239 L 142 '+(yA+a)+' H 31 Z',
      fill:'#d4e9f3',stroke:'#245b76','stroke-width':2});
    line(318,yA,374,yA,'#245b76','4 3');line(318,yB,374,yB,'#245b76','4 3');
    arrow(361,166,361,42);text(367,45,'+z');
    // Pressure taps are circles on short stems, not flow arrows.
    for(const [x,y,dia,half,label] of [[91,yA,s.d1,a,'A'],[285,yB,s.d2,b,'B']]){
      line(x,y-half,x,y-half-16);add('circle',{cx:x,cy:y-half-19,r:4,fill:'#132b45'});
      text(x-11,y-half-24,'Tap '+label);
      const pos=x-30;
      arrow(pos,y+half,pos,y-half);line(pos-4,y+half,pos+4,y+half);
      text(x-43,y+half+16,'Bore '+fmt(dia)+' mm');
    }
    if(s.q>0)arrow(151,yA+(yB-yA)*.18,229,yA+(yB-yA)*.87);
    else text(190,yA+(yB-yA)/2+4,'No flow','middle');
    text(30,168,'B height relative to A: '+fmt(s.dz)+' m');
    text(30,184,'B gauge '+fmt(s.p2g)+' kPa · absolute '+fmt(s.p2abs)+' kPa');
    text(30,202,'Common room pressure '+fmt(ROOM)+' kPa absolute · schematic');
    return desc;
  }

  function manifold(v){
    const [Q,speed,mode,N,f]=values(v,['totalFlow','targetSpeed','allocationMode','outlets','selectedShare']);
    if(!scope(Q,0,4)||!scope(speed,.5,4)||!(mode===0||mode===1))
      throw new RangeError('Use finite flow and speed within the teaching controls and choose 0 for equal or 1 for a prescribed share.');
    const equal=mode===0;
    if(equal&&(!scope(N,2,5)||!Number.isInteger(N)))throw new RangeError('Equal allocation requires a whole outlet count from 2 through 5.');
    if(!equal&&!scope(f,.05,.80))throw new RangeError('Prescribed selected share must be within 0.05–0.80.');
    const fraction=equal?1/N:f,qb=Q*fraction,others=Q-qb;
    if(Q===0)return {Q,speed,equal,N,fraction,qb,others,status:'no-positive-speed-sizing',area:null,bore:null};
    const area=(qb/1000)/speed,bore=2000*Math.sqrt(area/pi);
    return {Q,speed,equal,N,fraction,qb,others,status:bore>=5&&bore<=90?'valid':'outside-illustrative-catalogue',area,bore};
  }
  const boreFor=(q,speed)=>2000*Math.sqrt((q/1000)/(pi*speed));
  function renderManifold(item,s,ref,byId,views){
    const allocation=x=>x.equal?'1 / '+x.N+' equal shares':'Prescribed selected share '+fmt(100*x.fraction)+'%';
    const bore=x=>x.bore===null?'Withheld: no positive-speed bore at zero supply':fmt(x.bore)+' mm';
    write(byId,{
      givens:'Measured supply '+fmt(s.Q)+' L/s · '+allocation(s)+' · selected target mean speed '+fmt(s.speed)+' m/s',
      substitution:'q_selected = '+fmt(s.Q)+' × '+fmt(s.fraction)+' = '+fmt(s.qb)+' L/s; q_other = '+fmt(s.Q)+' − '+fmt(s.qb)+' = '+fmt(s.others)+' L/s.',
      intermediate:s.bore===null?'Zero supply cannot sustain the selected positive velocity in any positive open bore.':
        'A = ('+fmt(s.qb)+' ÷ 1000) ÷ '+fmt(s.speed)+' = '+fmt(s.area)+' m²; d = 2 × ('+fmt(s.area)+' m²/π)^(1/2) = '+fmt(s.bore/1000)+' m; ×1,000 mm/m = '+fmt(s.bore)+' mm.',
      result:'Selected '+fmt(s.qb)+' L/s · others together '+fmt(s.others)+' L/s · bore '+bore(s),
      'plot-value':bore(s),
      legend:'Solid: selected prescribed discharge · dashed: Learn reference · circle: selected target',
      observation:(s.status==='outside-illustrative-catalogue'?'Ideal bore lies outside the illustrative 5–90 mm catalogue; continuity still holds. ':
        s.bore===null?'Zero supply: no positive-speed sizing curve. ':'Bore is an ideal sizing result. ')+
        (s.equal?'Equal division was prescribed for all outlets.':'The remaining outlets are grouped; their individual flows are not inferred.')+
        ' The bore alone does not determine actual flow or pressure loss.',
    });
    views.table('Quantity','Current',[
      ['Measured supply',fmt(s.Q)+' L/s',fmt(ref.Q)+' L/s'],['Selected branch',fmt(s.qb)+' L/s',fmt(ref.qb)+' L/s'],
      ['All other branches',fmt(s.others)+' L/s',fmt(ref.others)+' L/s'],
      ['Circular internal diameter',bore(s),bore(ref)],
    ],'Learn reference');
    const curve=x=>x.bore===null?[]:Array.from({length:31},(_,i)=>{const v=.5+3.5*i/30;return [v,boreFor(x.qb,v)];});
    const lines=[[curve(s),'current-line'],[curve(ref),'reference-line']].filter(([pts])=>pts.length);
    views.plot(lines,s.bore===null?[]:[[s.speed,s.bore,'nominal']],
      [.5,4,1.1*Math.max(1,boreFor(s.qb,.5),boreFor(ref.qb,.5))],
      'Target mean speed (m/s)','Internal bore diameter (mm)',
      'Diameter varies as inverse square root of target speed with the chosen prescribed flow held fixed. A zero supply has no positive-speed sizing curve.');
  }
  function manifoldSetup(item,s,root) {
    const desc='Supply meter and a manifold with a selected branch and the remaining branches. '+(s.equal?'All '+s.N+' outlets have equal prescribed shares.':'The selected fraction is prescribed; remaining individual shares are not inferred.')+
      ' Selected flow '+fmt(s.qb)+' litres per second, other outlets together '+fmt(s.others)+' litres per second. '+(s.bore===null?'No bore is reported at zero supply.':'End view marks the full internal diameter across the circular bore.')+
      ' Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    text(15,20,'Metered supply: prescribed outlet shares');
    add('rect',{x:18,y:74,width:52,height:35,rx:5,fill:'#d4e9f3',stroke:'#245b76','stroke-width':2});
    text(44,95,'Meter','middle');
    add('rect',{x:101,y:54,width:52,height:75,rx:7,fill:'#d4e9f3',stroke:'#245b76','stroke-width':2});
    text(126,95,'Split','middle');
    line(70,91,101,91);line(153,68,266,68);line(153,113,264,113);
    if(s.Q>0){arrow(71,91,99,91);arrow(166,68,257,68);arrow(166,113,257,113);}
    text(174,54,'Selected '+fmt(s.qb)+' L/s');text(169,147,'Other outlets: '+fmt(s.others)+' L/s');
    const cx=320,cy=86;
    text(cx,35,'Selected bore end view','middle');
    if(s.bore!==null){
      add('circle',{cx,cy,r:27,fill:'#d4e9f3',stroke:'#245b76','stroke-width':2});
      arrow(cx-26,cy,cx+26,cy);line(cx-26,cy-6,cx-26,cy+6);line(cx+26,cy-6,cx+26,cy+6);
      text(cx,126,'d = '+fmt(s.bore)+' mm','middle');
    }else text(cx,88,'No diameter','middle');
    text(15,164,s.equal?fmt(s.N)+' equal regulated/verified outlets':'Selected share '+fmt(100*s.fraction)+'%; other shares unspecified');
    text(15,183,'Supply '+fmt(s.Q)+' L/s · selected target '+fmt(s.speed)+' m/s');
    text(15,201,'Diagram schematic · assignments are model inputs');
    return desc;
  }
  function outlet(v){
    const [h,diameter,area,flag]=values(v,['depth','diameter','surfaceArea','freeCondition']);
    if(!scope(h,-.2,1.8)||!scope(diameter,8,22)||!scope(area,.0008,.2)||!(flag===0||flag===1))
      throw new RangeError('Use the stated head, bore and surface-area ranges; boundary selector must be 0 or 1.');
    const d=diameter/1000,opening=pi*d*d/4,ratio=opening/area,cutoff=4*d,free=flag===1;
    const fields={h,diameter,area,d,opening,ratio,cutoff,free,pointLimit:h===0&&free};
    if(!free)return {...fields,status:'not-free',speed:null,q:null};
    if(h<=-d/2)return {...fields,status:'dry',speed:0,q:0};
    if(h<cutoff)return {...fields,status:'shallow-withheld',speed:null,q:null};
    if(ratio>.10)return {...fields,status:'finite-surface-speed',speed:null,q:null};
    const speed=Math.sqrt(2*G*h);
    return {...fields,status:'ideal',speed,q:opening*speed};
  }
  const outletNote={
    'not-free':'Same ambient/free exit condition not verified. No ideal outlet result.',
    dry:'Opening wholly above the waterline: dry, no outlet flow.',
    'shallow-withheld':'Finite opening below the conservative centerline head criterion; no representative outlet speed or flow.',
    'finite-surface-speed':'Opening/surface ratio above 0.10; the negligible surface-speed model is withheld.',
    ideal:'Same ambient pressures cancel. Quasi-steady ideal geometric outflow, not an arbitrary real discharge.',
  };
  function renderOutlet(item,s,ref,byId,views){
    const speed=x=>x.speed===null?'Withheld':fmt(x.speed)+' m/s';
    const flow=x=>x.q===null?'Withheld':fmt(x.q)+' m³/s ('+fmt(x.q*1000)+' L/s)';
    const start=x=>x.cutoff;
    const curve=x=>{
      if(!x.free||x.ratio>.10)return [];
      return Array.from({length:32},(_,i)=>{const h=start(x)+(1.8-start(x))*i/31;return [h,Math.sqrt(2*G*h)];});
    };
    write(byId,{
      givens:'h (surface relative to opening centre) '+fmt(s.h)+' m · circular bore '+fmt(s.diameter)+' mm · liquid free-surface area '+fmt(s.area)+' m² · g = 9.81 m/s²',
      substitution:s.status==='ideal'?'v = (2 × 9.81 × '+fmt(s.h)+')^(1/2) = '+speed(s)+'; Q = ('+fmt(s.opening)+' m²) × ('+fmt(s.speed)+' m/s) = '+flow(s)+'.':outletNote[s.status],
      intermediate:'A_open = π('+fmt(s.d)+'/2)² = '+fmt(s.opening)+' m²; ratio = '+fmt(s.ratio)+'. Finite-hole teaching cutoff: h ≥ '+fmt(s.cutoff)+' m; dry for h ≤ '+fmt(-s.d/2)+' m.',
      result:s.status==='ideal'||s.status==='dry'?'Outlet speed '+speed(s)+' · ideal geometric flow '+flow(s):'Withheld · '+outletNote[s.status],
      'plot-value':s.pointLimit?'Point-opening limit only: v(0) = 0; finite-hole output remains withheld.':speed(s),
      legend:'Solid: selected valid curve · dashed: Learn · origin square: mathematical point-opening limit only',
      observation:outletNote[s.status]+' The positive shallow band is shaded and not extrapolated. The result is instantaneous, not a drain-time prediction.',
    });
    views.table('Quantity','Current',[
      ['Signed surface height from opening centre',fmt(s.h)+' m',fmt(ref.h)+' m'],['Opening area / liquid free-surface area',fmt(s.ratio),fmt(ref.ratio)],
      ['Physical finite-hole speed',speed(s),speed(ref)],['Geometric outlet flow',flow(s),flow(ref)],
    ],'Learn reference');
    const max=Math.sqrt(2*G*1.8)*1.05;
    const lines=[[curve(s),'current-line'],[curve(ref),'reference-line']].filter(([points])=>points.length);
    const marks=s.free?[[0,0,'reference']]:[];
    if(s.status==='ideal')marks.push([s.h,s.speed,'nominal']);
    views.plot(lines,marks,[0,1.8,max],'Liquid surface height from opening centre (m)','Ideal jet speed (m/s)',
      'The shaded positive shallow range is outside the finite-hole teaching domain. The origin is only a mathematical point-opening limit, never a finite-hole prediction.',
      undefined,undefined,{start:0,end:s.cutoff,height:max});
  }
  function outletSetup(item,s,root){
    const desc='Wide tank with the side-opening centre as the vertical datum. The liquid free-surface area is the broad horizontal exposed liquid surface, not the circular area of the opening. Signed surface elevation '+fmt(s.h)+' metres above that center. '+outletNote[s.status]+' Surface and free air exposure are at the same pressure only if the boundary check is satisfied. Schematic, not to scale.';
    const {add,text,line,arrow}=drawing(item,root,desc);
    const y=122, surface=y-Math.sign(s.h)*Math.min(55,7+Math.abs(s.h)*27)*(s.h===0?0:1);
    add('rect',{x:54,y:surface,width:199,height:160-surface,fill:'#d4e9f3'});
    add('path',{d:'M 54 49 V 160 H 253 V 131 M 253 112 V 49',fill:'none',stroke:'#245b76','stroke-width':2});
    line(46,surface,262,surface,'#245b76','5 3');
    line(240,y,325,y,'#245b76','5 3');
    line(253,112,269,112);line(253,131,269,131);
    text(18,20,'Liquid free surface');text(204,20,s.free?'Same room air at free jet':'Free / same-air condition not verified');
    text(18,40,'Free-surface area '+fmt(s.area)+' m²');text(269,147,'Opening centre');
    if(s.h!==0)arrow(29,y,29,surface);
    text(62,66,'h = '+fmt(s.h)+' m');
    if(s.status==='ideal')arrow(271,y,344,y);
    else if(s.status==='dry')text(277,111,'Dry opening');
    else text(277,111,'Jet withheld');
    text(20,180,'Circular opening diameter '+fmt(s.diameter)+' mm');
    text(20,196,'Surface speed neglected only inside the valid model domain');
    text(20,209,'Schematic · not to scale');
    return desc;
  }

  return Object.freeze({models:Object.freeze({
    'unit6-manifold-pilot-d1':{title:'Bore versus target mean speed',formula:'pilotU6Manifold',calculate:manifold,render:renderManifold,setup:manifoldSetup},
    'unit6-torricelli-pilot-d1':{title:'Ideal jet speed versus head',formula:'pilotU6Outlet',calculate:outlet,render:renderOutlet,setup:outletSetup},
    'unit6-pod-pilot-d1':{title:'Immersion versus loaded mass',formula:'pilotU6Pod',calculate:flotation,render:renderPod,setup:setupPod},
    'unit6-stokes-pilot-d1':{title:'Low-Re signed drag versus velocity',formula:'pilotU6Stokes',calculate:stokesModel,render:renderStokes,setup:beadSetup},
    'unit6-bernoulli-pilot-d1':{title:'Signed gauge pressure budget',formula:'pilotU6Taps',calculate:bernoulli,render:renderTap,setup:tapSetup},
    'unit6-continuity-draft-v2':{title:'Velocity versus area at fixed signed flow',formula:'heldLaterContinuity',calculate:continuity,render:renderContinuity,setup:pipeSetup},
    'unit6-hydrostatic-draft-v2':{title:'Absolute pressure versus vertical depth',formula:'reviewHydrostatic',calculate:hydrostatic,render:renderHydro,setup:tankSetup}
  })});
})();

const Unit6ActivityScope = Object.freeze({"lab-phys11-u06-pr01-v2":["unit6-continuity-draft-v2","independent",2],"lab-phys11-u06-pr02-v2":["unit6-hydrostatic-draft-v2","supplementary",2],"lab-phys11-u06-pr03-d1":["unit6-pod-pilot-d1","independent",1],"lab-phys11-u06-pr04-d1":["unit6-stokes-pilot-d1","supplementary",1],"lab-phys11-u06-pr05-d1":["unit6-bernoulli-pilot-d1","independent",1],"lab-phys11-u06-pr06-d1":["unit6-manifold-pilot-d1","independent",1],"lab-phys11-u06-pr07-d1":["unit6-torricelli-pilot-d1","independent",1]});
const Unit6ActivityBadge = item => item.unit === 'Unit 6' && Object.hasOwn(Unit6ActivityScope,item.id) ? (Unit6ActivityScope[item.id][1] === 'supplementary' ? 'Supplementary ungraded practice' : 'Independent practice') : null;
if (typeof formulaCatalog !== 'undefined') for (const [name,formula] of Object.entries({"heldLaterContinuity":{"revision":1,"title":"Signed continuity","fallback":"Q = A\u2081v\u2081 = A\u2082v\u2082","tree":["mrow",{},[["mtext",{},["Q = A\u2081v\u2081 = A\u2082v\u2082"]]]],"slots":{}},"reviewHydrostatic":{"revision":1,"title":"Pressure below a liquid surface","fallback":"\u0394p = \u03c1gh, p = p\u2080 + \u0394p","tree":["mrow",{},[["mtext",{},["\u0394p = \u03c1gh, p = p\u2080 + \u0394p"]]]],"slots":{}},"pilotU6Pod":{"revision":1,"title":"Floating bodies","fallback":"\u03c1gV\u209b = mg; h = V\u209b/A","tree":["mrow",{},[["mtext",{},["\u03c1gV\u209b = mg; h = V\u209b/A"]]]],"slots":{}},"pilotU6Stokes":{"revision":1,"title":"Drag at low Reynolds number","fallback":"F\u1d05 = \u22126\u03c0\u03bcrv; Re = 2\u03c1r|v|/\u03bc","tree":["mrow",{},[["mtext",{},["F\u1d05 = \u22126\u03c0\u03bcrv; Re = 2\u03c1r|v|/\u03bc"]]]],"slots":{}},"pilotU6Taps":{"revision":1,"title":"Pressure and speed","fallback":"p\u1d2e \u2212 p\u1d2c = \u03c1(v\u1d2c\u00b2 \u2212 v\u1d2e\u00b2)/2 \u2212 \u03c1g(z\u1d2e \u2212 z\u1d2c)","tree":["mrow",{},[["mtext",{},["p\u1d2e \u2212 p\u1d2c = \u03c1(v\u1d2c\u00b2 \u2212 v\u1d2e\u00b2)/2 \u2212 \u03c1g(z\u1d2e \u2212 z\u1d2c)"]]]],"slots":{}},"pilotU6Manifold":{"revision":1,"title":"Sizing a branch outlet","fallback":"q = fQ; A = q/v; d = 2(A/\u03c0)^(1/2)","tree":["mrow",{},[["mtext",{},["q = fQ; A = q/v; d = 2"]],["msqrt",{},[["mtext",{},["A/\u03c0"]]]],["mtext",{},[""]]]],"slots":{}},"pilotU6Outlet":{"revision":1,"title":"Flow from a wide tank","fallback":"v = (2gh)^(1/2); Q = (\u03c0d\u00b2/4)v","tree":["mrow",{},[["mtext",{},["v = "]],["msqrt",{},[["mtext",{},["2gh"]]]],["mtext",{},["; Q = (\u03c0d\u00b2/4)v"]]]],"slots":{}}})) {
  if (Object.hasOwn(formulaCatalog,name)) throw new TypeError('Unit 6 formula key collision');
  Object.defineProperty(formulaCatalog,name,{value:formula,enumerable:true});
}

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
  const out = (equation,steps,results,graph,interpretation) => ({equation,steps,results,graph:{...graph,interpretation}});
  // Numerical display only: the accepted solvers and graph domains remain unchanged.
  const p = (x,unit) => '('+v(x,unit)+')';
  // Keep extra digits only in the cancellation operands; no solver rounding changes.
  const pressureOperand = x => String(Number(x.toPrecision(12)));
  const gravity = p(g,'m/s²');
  const litres = ' × (0.001 m³/L)';
  const millimetres = ' × (0.001 m/mm)';
  const centimetres = ' × (0.01 m/cm)';
  const kpaToPa = ' × (1,000 Pa/kPa)';
  const paToKpa = ' ÷ (1,000 Pa/kPa)';
  const mToMm = ' × (1,000 mm/m)';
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
      return out('V = π(d/2)²L; Fᵦ = ρgV',[
        'Convert the dimensions: d = '+p(x.diameter,'cm')+centimetres+' = '+v(x.diameter*.01,'m')+'; L = '+p(x.length,'cm')+centimetres+' = '+v(x.length*.01,'m')+'.',
        'For a fully immersed cylinder, the displaced volume equals its whole volume: V = π['+p(x.diameter*.01,'m')+'/2]²'+p(x.length*.01,'m')+' ≈ '+v(volume,'m³')+'.',
        'Use the liquid density and g = 9.81 m/s²: Fᵦ = '+p(x.liquid,'kg/m³')+gravity+p(volume,'m³')+' ≈ '+v(b,'N')+' upward. This is upthrust, not the cylinder weight.'
      ],
        [['Displaced volume',v(volume,'m³')],['Upthrust',v(b,'N upward')]],
        curve('Cylinder length (cm)','Upthrust (N)',x.length,1,50,L=>force(x.liquid,circular(x.diameter*10)*L/100)),
        'At fixed diameter and liquid density, upthrust is proportional to length. The marker at '+v(x.length,'cm')+' gives '+v(b,'N')+' upward. Only wholly immersed states follow this line.');
    }),
    'weight-from-upthrust':spec('Find solid weight from measured upthrust',
      'A solid is held fully immersed and clear of the vessel. The stated upthrust is not the tension in the support. Solid and liquid densities are separate.',
      'pr03',[f.upthrust,f.liquid,f.solid],x=>{
      const vol=x.force/(x.liquid*g);
      return out('V = Fᵦ/(ρ_liquid g); W = ρ_solid Vg',[
        'The measured '+v(x.force,'N')+' is the buoyant force, not the string tension. For full immersion use the liquid density to find the solid volume.',
        'V = Fᵦ/(ρ_liquid g) = '+p(x.force,'N')+'/['+p(x.liquid,'kg/m³')+gravity+'] ≈ '+v(vol,'m³')+'.',
        'Use the solid density in the second step: W = '+p(x.solid,'kg/m³')+p(vol,'m³')+gravity+' ≈ '+v(force(x.solid,vol),'N')+' downward, neglecting air upthrust.'
      ],
        [['Solid volume',v(vol,'m³')],['Weight in air neglecting air upthrust',v(force(x.solid,vol),'N')]],
        curve('Measured upthrust (N)','Solid weight (N)',x.force,0,80,b=>b*x.solid/x.liquid),
        'With both densities fixed, the line has slope ρ_solid/ρ_liquid ≈ '+fmt(x.solid/x.liquid)+'. The marker pairs the measured '+v(x.force,'N')+' upthrust with the inferred '+v(force(x.solid,vol),'N')+' weight.');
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
        [
        'Calculate the weight of displaced air: Fᵦ = '+p(x.air,'kg/m³')+gravity+p(x.volume,'m³')+' ≈ '+v(b,'N')+' upward.',
        'Subtract the weight of the lifting gas and of the empty structure: W_gas = '+p(x.gas,'kg/m³')+gravity+p(x.volume,'m³')+' ≈ '+v(gas,'N')+'; W_structure = '+p(x.structure,'kg')+gravity+' ≈ '+v(x.structure*g,'N')+'.',
        'Unloaded lift margin = '+p(b,'N')+' − '+p(gas,'N')+' − '+p(x.structure*g,'N')+' ≈ '+v(net,'N')+'.',
        net<0?'A negative margin means the unloaded envelope cannot lift statically; there is no supported payload.'
          :net===0?'A zero margin means the unloaded envelope is neutral; the available payload is 0 kg.'
          :'Convert the positive lift margin into the limiting mass: '+p(net,'N')+'/'+gravity+' ≈ '+v(net/g,'kg')+'. This neglects drag and assumes static balance.'
      ],
        [['Gross upthrust',v(b,'N')],['Gas weight',v(gas,'N')],['Lift margin',v(net,'N')],
         ['Supported payload', net<0?'None: no static lift for the unloaded envelope in this model':
           net===0?'0 kg: unloaded neutral, no payload reserve':v(net/g,'kg')]],
        curve('Envelope volume (m³)','Excess upward force (N)',x.volume,1,180,margin),
        'Hold both densities and the structure mass fixed. The margin changes by '+v((x.air-x.gas)*g,'N/m³')+' per extra cubic metre; points below zero cannot lift statically. The marker at '+v(x.volume,'m³')+' shows '+v(net,'N')+'.');
    }),
    'branch-speed':spec('Speed in a measured branch bore',
      'The specified fraction of the measured incompressible inlet flow goes down one circular branch. Continuity alone does not infer the allocation; the split is a measured input.',
      'pr06',[f.flow,f.share,f.bore],x=>{
      const q=x.flow*x.share/100, speed=boreSpeed(q,x.bore);
      if(speed>8+1e-10)stateError('Selected mean branch speed exceeds the 8 m/s teaching range.');
      const minimumBore=Math.max(8,Math.min(x.bore,2000*Math.sqrt(q*.001/(8*Math.PI))));
      return out('q_branch = fQ; v_branch = q_branch/A',[
        'Convert the prescribed percentage to a fraction: f = '+fmt(x.share)+'/100 = '+fmt(x.share/100)+'. Thus q_branch = '+fmt(x.share/100)+p(x.flow,'L/s')+' = '+v(q,'L/s')+'; all other flow is '+p(x.flow,'L/s')+' − '+p(q,'L/s')+' = '+v(x.flow-q,'L/s')+'.',
        'Convert q_branch: '+p(q,'L/s')+litres+' = '+v(q*.001,'m³/s')+'. Convert the bore: '+p(x.bore,'mm')+millimetres+' = '+v(x.bore*.001,'m')+'.',
        'Use the circular area A = π['+p(x.bore*.001,'m')+'/2]² ≈ '+v(circular(x.bore),'m²')+'. So v_branch = '+p(q*.001,'m³/s')+'/'+p(circular(x.bore),'m²')+' ≈ '+v(speed,'m/s')+'.'
      ],
        [['Selected branch flow',v(q,'L/s')],['Other branch flow',v(x.flow-q,'L/s')],
         ['Selected branch speed',v(speed,'m/s')]],
        curve('Branch bore (mm)','Branch speed (m/s)',x.bore,minimumBore,160,d=>boreSpeed(q,d)),
        'At the prescribed branch flow '+v(q,'L/s')+', speed varies as 1/d²; it does not predict a new allocation. The marker is '+v(x.bore,'mm')+' and '+v(speed,'m/s')+'. Smaller bores beyond the 8 m/s teaching limit are omitted.');
    }),
    'channel-depth':spec('Depth and speed in a rectangular open channel',
      'Compare two steady reaches of the same rectangular channel. Width and total discharge are the same; no prediction about slope, roughness, depth selection, turbulence or natural river behavior.',
      'pr01',[f.width,f.deepA,f.deepB,f.channelQ],x=>{
      const minDepth=x.discharge/(5*x.width);
      if(Math.min(x.depthA,x.depthB)<minDepth-1e-10)stateError('At least one reach exceeds the 5 m/s teaching range.');
      return out('A = wh; v = Q/(wh)',[
        'Use the same measured Q = '+v(x.discharge,'m³/s')+' in both reaches. Areas are A_A = '+p(x.width,'m')+p(x.depthA,'m')+' = '+v(x.width*x.depthA,'m²')+' and A_B = '+p(x.width,'m')+p(x.depthB,'m')+' = '+v(x.width*x.depthB,'m²')+'.',
        'Reach A: v_A = '+p(x.discharge,'m³/s')+'/'+p(x.width*x.depthA,'m²')+' ≈ '+v(x.discharge/(x.width*x.depthA),'m/s')+'.',
        'Reach B: v_B = '+p(x.discharge,'m³/s')+'/'+p(x.width*x.depthB,'m²')+' ≈ '+v(x.discharge/(x.width*x.depthB),'m/s')+'. These are cross-sectional means, not surface speeds.'
      ],
        [['Reach A speed',v(x.discharge/(x.width*x.depthA),'m/s')],['Reach B speed',v(x.discharge/(x.width*x.depthB),'m/s')]],
        curve('Water depth (m)','Mean speed (m/s)',x.depthB,Math.max(.05,Math.min(minDepth,x.depthB)),2,d=>x.discharge/(x.width*d)),
        'At fixed width and volume flow, mean speed falls as 1/depth; the marker is reach B at '+v(x.depthB,'m')+'. Changing channel width, roughness or slope is outside this particular comparison.');
    }),
    'panel-force':spec('Net force from pressure on opposite faces',
      'A flat thin panel has parallel faces, equal exposed areas, and separate uniform average pressures. Both gauges share one pressure reference. Ignore edge forces and any variation over a face.',
      'pr05',[f.pFront,f.pBack,f.area],x=>{
      const d=x.front-x.back,net=1000*d*x.area;
      return out('F_net = (p_front − p_back)A',[
        'Both gauges have the same reference. Compute their signed difference: Δp = '+p(x.front,'kPa')+' − '+p(x.back,'kPa')+' = '+v(d,'kPa')+'.',
        'Convert the difference, not the area: '+p(d,'kPa')+kpaToPa+' = '+v(1000*d,'Pa')+'.',
        'Multiply the signed pressure difference by the equal area of each face: F_net = '+p(1000*d,'N/m²')+p(x.area,'m²')+' ≈ '+v(net,'N')+'. '+(net===0?'Equal face pressures give no net force.':net>0?'The net pressure force acts from front toward back.':'The net pressure force acts from back toward front.')
      ],
        [['Pressure difference',v(d,'kPa')],['Signed resultant force',v(net,'N')],
         ['Direction',net===0?'No net pressure force':net>0?'Front toward back':'Back toward front']],
        curve('Front-face gauge pressure (kPa)','Signed resultant force (N)',x.front,-10,20,p=>1000*(p-x.back)*x.area),
        'With the back pressure fixed at '+v(x.back,'kPa')+', the line crosses zero when the front pressure equals it. The sign above or below zero gives the force direction; the marker shows '+v(net,'N')+'.');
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
        [
        'Terminal speed is '+p(x.speed,'mm/s')+millimetres+' = '+v(x.speed*.001,'m/s')+'. The solid–liquid contrast is '+p(x.solid,'kg/m³')+' − '+p(x.liquid,'kg/m³')+' = '+v(contrast,'kg/m³')+'.',
        'At terminal speed, the submerged weight minus buoyancy balances Stokes drag. Substitute into r²: 9'+p(x.viscosity,'Pa·s')+p(x.speed*.001,'m/s')+' / [2'+gravity+p(contrast,'kg/m³')+'] ≈ '+v(r*r,'m²')+'. The positive square root is '+v(r,'m')+'; convert metres to millimetres:'+mToMm+' gives '+v(r*1000,'mm')+', so 2r ≈ '+v(2*r*1000,'mm')+'.',
        'Check diameter-based Re = '+p(x.liquid,'kg/m³')+p(2*r,'m')+p(x.speed*.001,'m/s')+'/'+p(x.viscosity,'Pa·s')+' ≈ '+fmt(Re)+' (dimensionless), at or below the model limit 0.10.'
      ],
        [['Radius',v(r*1000,'mm')],['Diameter',v(2*r*1000,'mm')],['Reynolds number',fmt(Re)]],
        curve('Terminal speed (mm/s)','Radius within model limit (mm)',x.speed,0,maxV,s=>1000*radius(s)),
        'At fixed densities and viscosity, inferred radius is proportional to the square root of terminal speed. This is an inference, not a trajectory. The algebraic zero-speed origin is a limiting point, not measured input; high-Re points are withheld.');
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
        [
        'The equal static pressures cancel along this ideal streamline. Use upward-positive rise Δz = '+v(x.rise,'m')+' and g = 9.81 m/s².',
        'v_B² = '+p(x.va,'m/s')+'² − 2'+gravity+p(x.rise,'m')+' ≈ '+v(vb*vb,'m²/s²')+'. The nonnegative square root gives v_B ≈ '+v(vb,'m/s')+'.',
        'As an inverse check, ['+p(x.va,'m/s')+'² − '+p(vb,'m/s')+'²] / [2'+gravity+'] ≈ '+v((x.va*x.va-vb*vb)/(2*g),'m')+'. The zero-speed limit does not establish a finite steady flow.'
      ],
        [['Downstream speed at B',v(vb,'m/s')],['Recovered elevation change, B − A',v((x.va*x.va-vb*vb)/(2*g),'m')]],
        curve('Elevation change, B − A (m)','Downstream speed (m/s)',x.rise,-2,vmax,speed),
        'A larger upward rise uses more of the same incoming kinetic head and lowers v_B at equal pressure. The marker pairs '+v(x.rise,'m')+' with '+v(vb,'m/s')+'; the curve stops at the available head or at the stated control limit.');
    }),
    'two-bore-pressure':spec('Pressure difference from common measured flow',
      'One ideal, steady, incompressible stream passes two full circular sections. A meter supplies total flow, not either section speed. A and B are connected on the same streamline.',
      'pr05',[f.flow,f.a,f.b,f.h,f.liquid],x=>{
      const vb=boreSpeed(x.flow,x.b),va=boreSpeed(x.flow,x.a);
      if(Math.max(va,vb)>8+1e-10)stateError('A section exceeds the 8 m/s teaching range.');
      const maxFlow=Math.min(20,8*1000*circular(Math.min(x.a,x.b)));
      const pressure=(a,b)=>-x.liquid*streamTerm(a,b,x.rise)/1000;
      return out('v_A = Q/A_A; v_B = Q/A_B; p_B − p_A = −ρ[(v_B² − v_A²)/2 + g(z_B − z_A)]',
        [
        'Convert the common flow: '+p(x.flow,'L/s')+litres+' = '+v(x.flow*.001,'m³/s')+'. Bore A = '+p(x.a,'mm')+millimetres+' = '+v(x.a*.001,'m')+'; bore B = '+p(x.b,'mm')+millimetres+' = '+v(x.b*.001,'m')+'.',
        'Areas π(d/2)² are '+v(circular(x.a),'m²')+' and '+v(circular(x.b),'m²')+'. Divide the same SI flow by each area: '+p(x.flow*.001,'m³/s')+'/'+p(circular(x.a),'m²')+' ≈ '+v(va,'m/s')+'; '+p(x.flow*.001,'m³/s')+'/'+p(circular(x.b),'m²')+' ≈ '+v(vb,'m/s')+'.',
        'Signed energy term S = ['+p(vb,'m/s')+'² − '+p(va,'m/s')+'²]/2 + '+gravity+p(x.rise,'m')+' ≈ '+v(streamTerm(va,vb,x.rise),'m²/s²')+'.',
        'Then p_B − p_A = −'+p(x.liquid,'kg/m³')+p(streamTerm(va,vb,x.rise),'m²/s²')+' ≈ '+v(1000*pressure(va,vb),'Pa')+';'+paToKpa+' ≈ '+v(pressure(va,vb),'kPa')+'. The sign identifies the higher-pressure section, not the direction of flow.'
      ],
        [['Speed at A',v(va,'m/s')],['Speed at B',v(vb,'m/s')],['Pressure change, B − A',v(pressure(va,vb),'kPa')]],
        curve('Common volume flow (L/s)','Pressure change, B − A (kPa)',x.flow,.1,Math.max(x.flow,maxFlow),q=>pressure(boreSpeed(q,x.a),boreSpeed(q,x.b))),
        'At fixed bores, density and rise, both speeds scale with flow; their kinetic-pressure contribution scales with flow squared. Equal bores give a flat line. The graph reports a signed pressure difference, not absolute pressure or real losses.');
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
        [
        'Apply each absolute reference separately: p_A,abs = ('+pressureOperand(x.pa)+' + '+pressureOperand(x.refA)+') kPa ≈ '+pressureOperand(A)+' kPa absolute; p_B,abs = ('+pressureOperand(x.pb)+' + '+pressureOperand(x.refB)+') kPa ≈ '+pressureOperand(B)+' kPa absolute.',
        'Subtract before rounding: Δp = [('+pressureOperand(A)+' kPa) − ('+pressureOperand(B)+' kPa)]'+kpaToPa+' ≈ '+v(d,'Pa')+'. The result table rounds the individual pressures for display.',
        'Form the signed speed-and-height term: S = ['+p(x.vb,'m/s')+'² − '+p(x.va,'m/s')+'²]/2 + '+gravity+p(x.rise,'m')+' ≈ '+v(S,'m²/s²')+'.',
        'Infer ρ = '+p(d,'Pa')+'/'+p(S,'m²/s²')+' ≈ '+v(rho,'kg/m³')+'. Do not erase inconsistent signs by taking absolute values. Near-zero terms are held out by the teaching-model guards.'
      ],
        [['Pressure at A',v(A,'kPa absolute')],['Pressure at B',v(B,'kPa absolute')],
         ['Signed speed-and-height term',v(S,'m²/s²')],['Inferred density',v(rho,'kg/m³')]],
        curve('Density (kg/m³)','Predicted pressure A − B (kPa)',rho,Math.min(from,rho),to,r=>r*S/1000),
        'At the measured speeds and elevation change, the forward model predicts a linear signed pressure difference proportional to density (slope S/1,000 when pressure is plotted in kPa). The marker at '+v(rho,'kg/m³')+' returns the measured '+v(d/1000,'kPa')+' difference. This is an inferred density under the stated model, not independent confirmation of it.');
    }),
    'paired-streams':spec('Compare pressures and load from two streams',
      'Two level paths run from an explicitly common upstream total pressure. At the final sections they expose opposite equal faces of a stationary partition to uniform static pressure. Apply Bernoulli separately along each path; no arbitrary external-stream or real aerodynamic-load inference is made.',
      'pr05',[f.slow,f.fast,f.density,f.area],x=>{
      const pressure=second=>.5*x.density*(second**2-x.slow**2);
      return out('p_first − p_second = ½ρ(v_second² − v_first²); F = (p_first − p_second)A',
        [
        'Subtract two level-stream Bernoulli balances with the same upstream total pressure. The signed speed-square difference is '+p(x.fast,'m/s')+'² − '+p(x.slow,'m/s')+'² = '+v(x.fast**2-x.slow**2,'m²/s²')+'.',
        'Then p_first − p_second = ½'+p(x.density,'kg/m³')+p(x.fast**2-x.slow**2,'m²/s²')+' ≈ '+v(pressure(x.fast),'Pa')+'.',
        'Use equal exposed areas: F = '+p(pressure(x.fast),'N/m²')+p(x.area,'m²')+' ≈ '+v(pressure(x.fast)*x.area,'N')+'. '+(x.fast===x.slow?'Equal speeds give zero load in this model.':x.fast>x.slow?'The net load points from the first side toward the second.':'The net load points from the second side toward the first.')
      ],
        [['Static pressure difference, first − second',v(pressure(x.fast),'Pa')],
         ['Signed force on the partition',v(pressure(x.fast)*x.area,'N')]],
        curve('Second stream speed (m/s)','First − second static pressure (Pa)',x.fast,0,16,pressure),
        'With the first speed fixed at '+v(x.slow,'m/s')+', equal speeds give zero static difference. A larger second speed gives a positive difference. This graph does not imply a general aerodynamic force law.');
    }),
  };
  return Object.freeze({specs:Object.freeze(variants),circular,boreSpeed,streamTerm,force});
})();
if (typeof module !== 'undefined') module.exports=LabUnit6Methods;

const Unit6VariantDefaults=Object.freeze({"branch-speed":{"bore":28,"flow":4.36,"share":31},"channel-depth":{"depthA":0.56,"depthB":0.34,"discharge":0.47,"width":1.7},"equal-pressure-head":{"rise":0.27,"va":3.4},"gas-payload":{"air":1.21,"gas":0.168,"structure":13.6,"volume":31.4},"immersed-cylinder":{"diameter":8.4,"length":13.5,"liquid":1040},"inverse-density":{"pa":12.32,"pb":11.472,"refA":101.1,"refB":101.1,"rise":0.063,"va":0.74,"vb":1.12},"inverse-stokes":{"liquid":982,"solid":2460,"speed":4.13,"viscosity":0.37},"paired-streams":{"area":0.0368,"density":997,"fast":2.1,"slow":1.4},"panel-force":{"area":0.0368,"back":1.87,"front":3.42},"two-bore-pressure":{"a":43,"b":37,"flow":2.88,"liquid":1004,"rise":0.23},"weight-from-upthrust":{"force":5.85,"liquid":1020,"solid":1680}});

function Unit6AppendMethodLinks(node,item){
  const short=item.id.split('-').at(-2);
  const variants=Object.entries(LabUnit6Methods.specs).filter(([key,model])=>
    model.model===short && Object.hasOwn(Unit6VariantDefaults,key));
  if(!variants.length)return;
  const paragraph=document.createElement('span');
  paragraph.className='unit6-variant-links';
  paragraph.append(' · Method variants: ');
  for(const [i,[key,model]] of variants.entries()){
    if(i)paragraph.append(' · ');
    const a=document.createElement('a');
    const url=new URL('../../portal/unit-06-numerical-laboratory.html',location.href);
    url.searchParams.set('method',key);
    url.hash='method-variants';
    a.href=url.href;a.textContent=model.title;paragraph.append(a);
  }
  node.append(paragraph);
}
/* Generic Unit 6 Learn/Explore panel. Contains no scenario settings. */
'use strict';
(() => {
  if (typeof document === 'undefined') return;
  const doc = document;
  const NS = 'http://www.w3.org/2000/svg';
  const MAX_POINTS = 401;
  const own = (obj, key) => obj != null && Object.hasOwn(obj, key);
  const asText = x => typeof x === 'string' && x.trim().length > 0;
  const finite = x => typeof x === 'number' && Number.isFinite(x);
  const number = x => x === 0 ? '0' : String(Number(x.toPrecision(6)));
  const invalid = text => { throw new RangeError(text); };
  const el = (name, value) => {
    const node = doc.createElement(name);
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const svgEl = (name, attributes = {}, value) => {
    const node = doc.createElementNS(NS, name);
    for (const [key, val] of Object.entries(attributes)) node.setAttribute(key, String(val));
    if (value !== undefined) node.textContent = value;
    return node;
  };
  const row = (values, headings = false) => {
    const tr = el('tr');
    for (const value of values) {
      const cell = el(headings ? 'th' : 'td', value);
      if (headings) cell.scope = 'col';
      tr.append(cell);
    }
    return tr;
  };
  function inputs(spec, controls) {
    const values = Object.create(null);
    for (const f of spec.fields) {
      const raw = controls[f.id];
      if (typeof raw === 'string' && raw.trim() === '') invalid('Enter a value for ' + f.label + '.');
      if (typeof raw !== 'string' && typeof raw !== 'number') invalid('Enter a value for ' + f.label + '.');
      const n = Number(raw);
      if (!Number.isFinite(n)) invalid('Enter a finite value for ' + f.label + '.');
      if (n < f.min || n > f.max) invalid(f.label + ' must be between ' + f.min + ' and ' + f.max + '.');
      values[f.id] = n;
    }
    return values;
  }
  function validateResult(data) {
    const pair = p => Array.isArray(p) && p.length === 2 && p.every(finite);
    if (!data || !asText(data.equation) || !Array.isArray(data.steps) || !data.steps.length ||
        !data.steps.every(asText) || !Array.isArray(data.results) || !data.results.length ||
        !data.results.every(r => Array.isArray(r) && r.length === 2 && r.every(asText)) ||
        !asText(data.graph?.xLabel) || !asText(data.graph?.yLabel) || !asText(data.graph?.interpretation) ||
        !Array.isArray(data.graph.points) || !data.graph.points.length ||
        data.graph.points.length > MAX_POINTS || !data.graph.points.every(pair) || !pair(data.graph.marker))
      invalid('This method did not return a complete set of results.');
    return data;
  }
  function graphPanel(graph, id, key) {
    const plot = [...graph.points, graph.marker];
    function bounds(values) {
      let min = Math.min(...values), max = Math.max(...values);
      if (min === max) {
        const pad = Math.max(1, Math.abs(min) * .1);
        min -= pad; max += pad;
      }
      if (!Number.isFinite(min) || !Number.isFinite(max) || !Number.isFinite(max-min))
        invalid('The graph range is not representable.');
      return [min,max];
    }
    const [xmin,xmax] = bounds(plot.map(p => p[0]));
    const [ymin,ymax] = bounds(plot.map(p => p[1]));
    const left = 60, right = 363, top = 16, bottom = 155;
    const x = a => left+(right-left)*(a-xmin)/(xmax-xmin);
    const y = b => bottom-(bottom-top)*(b-ymin)/(ymax-ymin);
    const figure = el('figure');
    const art = svgEl('svg', {viewBox:'0 0 380 195', role:'img', 'aria-labelledby':id+'-title '+id+'-desc'});
    art.style.cssText = 'display:block;width:100%;height:auto;background:#fff;border:1px solid #cbd5e1;color:#132b45';
    art.append(
      svgEl('title', {id:id+'-title'}, graph.yLabel+' versus '+graph.xLabel),
      svgEl('desc', {id:id+'-desc'}, graph.interpretation+' The circle marks the selected result. Numerical points are provided in the following table.'),
      svgEl('path', {d:'M'+left+' '+top+'V'+bottom+'H'+right,fill:'none',stroke:'#29445f','stroke-width':1.5}),
    );
    const coords = graph.points.map(([a,b]) => x(a).toFixed(2)+','+y(b).toFixed(2)).join(' ');
    if (graph.points.length>1) art.append(svgEl('polyline',{points:coords,fill:'none',stroke:'#155e75','stroke-width':2.5}));
    else art.append(svgEl('circle',{cx:x(graph.points[0][0]),cy:y(graph.points[0][1]),r:3,fill:'#155e75'}));
    art.append(svgEl('circle', {cx:x(graph.marker[0]),cy:y(graph.marker[1]),r:5,fill:'#fff',stroke:'#8a4e13','stroke-width':2.5}));
    const tick = (a,b,text,anchor) => svgEl('text',{x:a,y:b,'text-anchor':anchor,fill:'#132b45','font-size':11},text);
    const lowTick=key==='equal-pressure-head' && ymin>0 && ymin<=2e-7 ? '≈ 0' : number(ymin);
    art.append(tick(left,174,number(xmin),'start'),tick(right,174,number(xmax),'end'),
      tick(left-5,top+5,number(ymax),'end'),tick(left-5,bottom,lowTick,'end'));
    const caption = el('figcaption','Horizontal axis: '+graph.xLabel+' · Vertical axis: '+graph.yLabel);
    const table = el('table');
    const title = el('caption','Calculated graph values');
    const thead = el('thead'); thead.append(row(['Point',graph.xLabel,graph.yLabel],true));
    const tbody = el('tbody');
    tbody.append(row(['Selected',number(graph.marker[0]),number(graph.marker[1])]));
    for (const [a,b] of graph.points) tbody.append(row(['Curve',number(a),number(b)]));
    table.append(title,thead,tbody);
    const alternate = el('details');
    alternate.append(el('summary','Show graph values'),table);
    const interpretation=el('p',graph.interpretation);
    interpretation.className='unit6-graph-interpretation';
    caption.append(interpretation);
    figure.append(art,caption,alternate);
    return figure;
  }
  function setup(key) {
    if(!['panel-force','paired-streams','inverse-density'].includes(key))return null;
    const inverse=key==='inverse-density', predicted=key==='paired-streams';
    const fig=el('figure'), name='unit6-method-setup';
    const art=svgEl('svg',{viewBox:'0 0 390 148',role:'img','aria-labelledby':name+'-title '+name+'-desc'});
    art.style.cssText='display:block;width:100%;height:auto;background:#f5f9fd;border:1px solid #cbd5e1';
    const note=inverse?'Two measured static pressures and mean speeds along one raised pipe; the example is schematic. Signed elevation can be positive or negative.'
      :predicted?'Separate ideal paths share the specified upstream total pressure at equal height. Two face pressures push inward onto one stationary partition.'
      :'Two independently measured pressures push inward on equal faces of one stationary partition. Positive normal direction is from the front face to the back face.';
    art.append(svgEl('title',{id:name+'-title'},inverse?'Static taps and elevation datum':'Opposing pressures on a partition'),
      svgEl('desc',{id:name+'-desc'},note));
    const txt=(x,y,str)=>art.append(svgEl('text',{x,y,fill:'#132b45','font-size':12},str));
    const line=(d,stroke='#245b76',width=2,fill='none')=>art.append(svgEl('path',{d,fill,stroke,'stroke-width':width}));
    if(inverse){
      line('M24 80H146L237 38H352V70H245L154 112H24Z','#245b76',2,'#d4e9f3');
      line('M76 81V58M294 39V18');
      line('M49 95H114m0 0-7-5m7 5-7 5M267 54H328m0 0-7-5m7 5-7 5','#875910');
      line('M361 53V95m0-42-4 7m4-7 4 7m-4 35-4-7m4 7 4-7','#245b76');
      txt(52,52,'Tap A');txt(269,13,'Tap B');txt(53,130,'Measured vₐ');txt(263,88,'Measured vᵦ');txt(305,111,'zᵦ − zₐ');
    }else{
      line('M185 39H205V103H185Z','#245b76',2,'#b7d6e8');
      line('M60 67H171m0 0-8-5m8 5-8 5M330 67H218m0 0 8-5m-8 5 8 5','#875910');
      line('M246 112H315m0 0-7-5m7 5-7 5');
      txt(54,53,'First-side pressure');txt(233,53,'Second-side pressure');
      txt(143,122,'Equal face areas');txt(246,135,'Positive normal');
      txt(22,22,predicted?'Assume equal height and a shared upstream total pressure':'Measure both pressures against the same reference');
    }
    fig.append(art,el('figcaption',note));
    return fig;
  }
  function view(answer, id, key) {
    const section = el('div');
    const steps = el('ol');
    for (const line of answer.steps) steps.append(el('li',line));
    const results = el('dl');
    for (const [label,value] of answer.results) results.append(el('dt',label),el('dd',value));
    const schematic=setup(key);
    if(schematic)section.append(el('h3','Model setup'),schematic);
    section.append(el('h3','Equation'),el('p',answer.equation),el('h3','Calculation steps'),steps,
      el('h3','Results'),results,el('h3','Graph'),graphPanel(answer.graph,id,key));
    return section;
  }
  function start() {
    const mount = doc.querySelector('[data-unit6-variants]');
    if (!mount) return;
    const library = typeof LabUnit6Methods === 'undefined' ? null : LabUnit6Methods;
    const defaultSet = typeof Unit6VariantDefaults === 'undefined' ? null : Unit6VariantDefaults;
    if (!library?.specs || !defaultSet) return;
    const keys = Object.keys(library.specs).filter(key => /^[a-z][a-z0-9-]{0,63}$/.test(key) &&
      own(defaultSet,key) && defaultSet[key] && typeof defaultSet[key] === 'object');
    if (!keys.length) return;
    let key = new URLSearchParams(location.search).get('method');
    if (!keys.includes(key)) key = keys[0];
    let mode = 'learn';
    let fields = Object.create(null);
    let draft = Object.create(null);
    const selector = el('select');
    selector.id = 'unit6-method-choice';
    for (const method of keys) {
      const option = el('option',asText(library.specs[method]?.title) ? library.specs[method].title : method);
      option.value = method;
      selector.append(option);
    }
    selector.value = key;
    const label = el('label','Choose a method');
    label.htmlFor = selector.id;
    const toolbar = el('div');
    toolbar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:.55rem';
    const learn = el('button','Learn'), explore = el('button','Explore'), reset = el('button','Reset to Learn values');
    for (const b of [learn,explore,reset]) b.type = 'button';
    const title = el('h3');
    const premise = el('p');
    const controls = el('fieldset');
    const status = el('p');
    status.setAttribute('role','status');
    status.setAttribute('aria-live','polite');
    const error = el('p');
    error.setAttribute('role','alert');
    const output = el('div');
    output.id = 'unit6-method-output';
    for (const b of [learn,explore,reset]) b.setAttribute('aria-controls',output.id);
    toolbar.append(label,selector,learn,explore,reset);
    mount.append(toolbar,title,premise,controls,status,error,output);

    function spec() {
      const model = library.specs[key];
      if (!model || !asText(model.title) || !asText(model.premise) || !Array.isArray(model.fields) ||
          !model.fields.length || model.fields.length > 12 || typeof model.solve !== 'function' ||
          !model.fields.every(f => typeof f.id === 'string' && /^[a-z][a-zA-Z0-9-]{0,47}$/.test(f.id) &&
            asText(f.label) && typeof f.unit === 'string' && [f.min,f.max,f.step].every(finite) &&
            f.min < f.max && f.step > 0 && own(defaultSet[key],f.id) && finite(defaultSet[key][f.id])) ||
          new Set(model.fields.map(f=>f.id)).size !== model.fields.length)
        invalid('Method is unavailable.');
      return model;
    }
    function showError(problem) {
      output.replaceChildren(); // Never leave a previous valid diagram, result or step visible.
      status.textContent = '';
      error.textContent = problem instanceof RangeError ? problem.message : 'This method is unavailable.';
    }
    function calculate() {
      error.textContent = '';
      output.replaceChildren();
      try {
        const active = spec();
        const values = inputs(active, mode === 'learn' ? defaultSet[key] : draft);
        const answer = validateResult(active.solve(values));
        output.append(view(answer,'unit6-method-current-graph',key));
        status.textContent = mode === 'learn' ? 'Showing fixed Learn values.' : 'Showing updated Explore values.';
      } catch (problem) { showError(problem); }
    }
    function refreshMode() {
      learn.setAttribute('aria-pressed',String(mode==='learn'));
      explore.setAttribute('aria-pressed',String(mode==='explore'));
      reset.hidden = mode==='learn';
      for (const f of Object.keys(fields)) {
        fields[f].readOnly = mode==='learn';
        fields[f].value = mode==='learn' ? defaultSet[key][f] : draft[f];
      }
      calculate();
    }
    function showMethod() {
      controls.replaceChildren();
      fields = Object.create(null);
      draft = Object.create(null);
      mode = 'learn';
      title.textContent = ''; premise.textContent = '';
      try {
        const active = spec();
        title.textContent = active.title;
        premise.textContent = active.premise;
        controls.append(el('legend','Method inputs'));
        for (const f of active.fields) {
          const field = el('input');
          const id = 'unit6-method-input-'+f.id;
          const name = el('label',f.label+(f.unit.trim() ? ' ('+f.unit+')' : ''));
          name.htmlFor = field.id = id;
          field.type = 'number'; field.min = f.min; field.max = f.max; field.step = f.step;
          field.style.cssText='display:block;width:100%;max-width:15rem;box-sizing:border-box';
          draft[f.id] = defaultSet[key][f.id];
          field.addEventListener('input', () => { if (mode==='explore') { draft[f.id]=field.value; calculate(); } });
          fields[f.id] = field;
          const box = el('div'); box.style.cssText='padding:.2rem 0';
          box.append(name,field); controls.append(box);
        }
      } catch (problem) { showError(problem); return; }
      refreshMode();
    }
    selector.addEventListener('change', () => { if (keys.includes(selector.value)) { key = selector.value; showMethod(); } });
    learn.addEventListener('click', () => { mode='learn'; refreshMode(); });
    explore.addEventListener('click', () => { mode='explore'; refreshMode(); });
    reset.addEventListener('click', () => { draft=Object.assign(Object.create(null),defaultSet[key]); refreshMode(); });
    showMethod();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();

