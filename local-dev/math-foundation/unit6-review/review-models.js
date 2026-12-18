/* Review-only Unit 6 mechanisms. No scenario records, Learn values or publication authority. */
'use strict';
const LabUnit6PilotDrafts = (() => {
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
      substitution:'Q = ('+fmt(s.a1)+' × 10⁻⁴ m²)('+fmt(s.v1)+' m/s) = '+fmt(s.q)+' m³/s; v₂ = '+fmt(s.q)+' ÷ ('+fmt(s.a2)+' × 10⁻⁴) m/s',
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
      substitution:'Δp = ('+fmt(s.density)+')('+fmt(s.g)+')('+fmt(s.depth)+') Pa = '+fmt(s.delta)+' kPa; p_abs = '+fmt(s.p0)+' + '+fmt(s.delta)+' kPa',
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
  const {density:RHO, roomAbsolute:ROOM, vaporAbsolute:VAPOUR, temperatureC:TEMP}=globalThis.PSNU6ReviewWaterCondition;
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
      substitution:'Required support volume = '+fmt(s.m)+' ÷ '+fmt(s.rho)+' = '+fmt(s.required)+' m³. Physical capacity = '+fmt(s.a)+' × '+fmt(s.H)+' = '+fmt(s.capacity)+' m³.',
      intermediate:s.depth===null?'The required support volume exceeds the physical capacity. No freeboard or immersion depth is assigned.'
        :'Equilibrium depth = '+fmt(s.required)+' ÷ '+fmt(s.a)+' m; freeboard = '+fmt(s.H)+' − '+fmt(s.depth)+' m.',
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
    text(20,105,'Liquid surface');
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
        :'Frame: −6π('+fmt(s.mu)+')('+fmt(s.r)+')('+fmt(s.vTrial)+') N.')+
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
      substitution:'A_A = π('+fmt(s.d1/1000)+')²/4; Q = '+fmt(s.a1)+' × '+fmt(s.v1)+' = '+fmt(s.q)+' m³/s; v_B = Q ÷ '+fmt(s.a2)+' m². B gauge = '+fmt(s.p1g)+' + ('+fmt(s.kinetic)+') + ('+fmt(s.height)+') kPa.',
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
        'A = ('+fmt(s.qb)+' ÷ 1000) ÷ '+fmt(s.speed)+' = '+fmt(s.area)+' m²; d = 2√(A/π) = '+fmt(s.bore)+' mm.',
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
    text(cx,46,'Selected bore end view','middle');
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
      substitution:s.status==='ideal'?'v = √[2 × 9.81 × '+fmt(s.h)+'] = '+speed(s)+'; Q = '+fmt(s.opening)+' × '+fmt(s.speed)+' m³/s.':outletNote[s.status],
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
