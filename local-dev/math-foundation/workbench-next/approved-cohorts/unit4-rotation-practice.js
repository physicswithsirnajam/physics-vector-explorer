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
  // Physical setup is separate from the analytical graph. Use the same validated
  // state as the worked solution; geometry is schematic unless stated otherwise.
  function setup(item, current, canvas) {
    const p=current.inputs, result=i=>current.results[i][1];
    const f=fmt, ink='#172b45', blue='#245984', teal='#12645d', gold='#976411';
    const node=(tag,attrs,content)=>{
      const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
      for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
      if(content!==undefined) el.textContent=content;
      canvas.append(el);return el;
    };
    const text=(x,y,s,size=14,color=ink,anchor='start')=>node('text',{x,y,fill:color,'font-size':size,'text-anchor':anchor},s);
    const line=(x1,y1,x2,y2,stroke=blue,dash)=>node('line',{x1,y1,x2,y2,stroke,'stroke-width':2.5,...(dash?{'stroke-dasharray':dash}:{})});
    const circle=(cx,cy,r,fill='#eaf1f8',stroke=blue)=>node('circle',{cx,cy,r,fill,stroke,'stroke-width':2});
    const rect=(x,y,width,height,fill='#eaf1f8')=>node('rect',{x,y,width,height,rx:3,fill,stroke:blue,'stroke-width':2});
    const path=(d,stroke=blue)=>node('path',{d,fill:'none',stroke,'stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});
    const arrow=(x,y,dx,dy,color=teal)=>{
      const len=Math.hypot(dx,dy); if(len<1e-8)return;
      const ex=x+dx,ey=y+dy,ux=dx/len,uy=dy/len,h=Math.min(8,len*.4);
      line(x,y,ex,ey,color);path(`M${ex-h*ux+h*.55*uy} ${ey-h*uy-h*.55*ux} L${ex} ${ey} L${ex-h*ux-h*.55*uy} ${ey-h*uy+h*.55*ux}`,color);
    };
    const point=(cx,cy,r,a)=>[cx+r*Math.cos(a),cy+r*Math.sin(a)];
    const axis=(cx,cy)=>{circle(cx,cy,5,'white',ink);circle(cx,cy,1.6,ink,ink);};
    const dimension=(x1,y1,x2,y2)=>{line(x1,y1,x2,y2,gold);line(x1,y1-4,x1,y1+4,gold);line(x2,y2-4,x2,y2+4,gold);};
    const wheel=(cx,cy,r)=>{circle(cx,cy,r);axis(cx,cy);};
    const sweep=(cx,cy,r,angle)=>{
      const a=angle%(2*Math.PI);line(cx,cy,cx+r,cy,blue,'4 4');
      const [x,y]=point(cx,cy,r,a);line(cx,cy,x,y,blue);circle(x,y,4,teal,teal);
      if(a>1e-7){const rr=r*.7,[ex,ey]=point(cx,cy,rr,a);path(`M${cx+rr} ${cy} A${rr} ${rr} 0 ${a>Math.PI?1:0} 1 ${ex} ${ey}`,gold);arrow(ex,ey,-Math.sin(a)*11,Math.cos(a)*11,gold);}
    };
    const labels=(rows,x=210,y=68)=>rows.forEach((s,i)=>text(x,y+25*i,s,14));
    canvas.replaceChildren();
    canvas.setAttribute('data-setup-model',item.model);
    canvas.setAttribute('viewBox','0 0 390 200');
    const title=node('title',{id:'physical-setup-title'},item.title+' — physical setup');
    const desc=node('desc',{id:'physical-setup-desc'},'');
    text(15,22,'Physical model · schematic',14,ink);
    let note='';
    switch(item.model){
      case 'rotation-sector': case 'rotation-arc': case 'rotation-start': case 'rotation-stop': {
        const a=item.model==='rotation-sector'?result(0):item.model==='rotation-arc'?(p.theta??result(1)):result(0);
        wheel(100,108,65);sweep(100,108,60,a);
        if(item.model==='rotation-sector'){text(100,184,'Dial · clockwise',12,ink,'middle');}
        else if(item.model==='rotation-arc'){rect(88,99,24,17,'#f6dfaf');text(100,184,item.id==='lab-phys11-u04-original-alt18'?'Theatre spotlight':'Lighthouse pointer',12,ink,'middle');}
        else if(item.model==='rotation-start'){circle(100,108,48,'none',blue);text(100,184,'Turntable',12,ink,'middle');}
        else {text(100,184,Object.hasOwn(p,'r')?'Rolling cart wheel':Object.hasOwn(p,'elapsed')?'Ceramic wheel':'Rotor',12,ink,'middle');}
        if(item.model==='rotation-sector')labels([f(p.deg)+'° clockwise','θ = '+f(a)+' rad','Full turns: '+Math.floor(a/(2*Math.PI))]);
        else if(item.model==='rotation-arc')labels(['r = '+f(p.r)+' m','θ = '+f(a)+' rad','s = '+f(result(0))+' m']);
        else if(item.model==='rotation-start')labels(['ω₀ = '+f(p.u)+' rad/s','ω = '+f(result(1))+' rad/s','θ = '+f(a)+' rad']);
        else labels(['ω₀ = '+f(p.w)+' rad/s','ω final = 0','θ = '+f(a)+' rad']);
        note='Dashed line is the initial direction. The solid radius marks the final direction; gold shows the remaining sweep after complete turns. Total angle is '+f(a)+' rad.';
        if(item.model==='rotation-start')note+=' Constant angular acceleration over '+f(p.t)+' s.';
        if(item.model==='rotation-stop')note+=' Stops after '+f(result(1))+' s; no reversal is modeled.';
        break;
      }
      case 'rotation-wheel-counts': {
        wheel(70,85,40);wheel(286,85,40);
        text(70,146,'Wheel A · '+f(p.turnsA)+' rev',13,ink,'middle');
        text(286,146,'Wheel B · '+f(p.turnsB)+' rev',13,ink,'middle');
        text(195,176,'Common interval '+f(p.elapsed)+' s',13,ink,'middle');
        note='Independent revolution counters over the same interval. Wheel sizes are illustrative. Angular rates are averages.';
        break;
      }
      case 'rotation-rim': case 'rotation-two-marks': {
        wheel(103,110,72);
        if(item.model==='rotation-rim'){
          line(103,110,175,110);circle(175,110,5,teal,teal);if(result(1)>0)arrow(175,110,0,-45);
          labels(['r = '+f(p.r)+' m','ω = '+f(result(0))+' rad/s','v = '+f(result(1))+' m/s']);
          note='The rim point moves tangentially; its radius is perpendicular to the velocity. The tangent is omitted at zero speed.';
        }else{
          const radius=Math.max(p.r1,p.r2),a=68*p.r1/radius,b=68*p.r2/radius;
          const x=103+a,y=110-b;line(103,110,x,110);line(103,110,103,y,gold);circle(x,110,5,teal,teal);circle(103,y,5,gold,gold);
          if(result(0)>0)arrow(x,110,0,-36,teal);if(result(1)>0)arrow(103,y,-36,0,gold);
          labels(['rA = '+f(p.r1)+' m','rB = '+f(p.r2)+' m','vA = '+f(result(0))+' m/s','vB = '+f(result(1))+' m/s'],205,53);
          note='The radii share one scale; markers occupy different angular positions for readability. Both have the same angular speed, while tangential speed depends on radius.';
        }break;
      }
      case 'rotation-tether': case 'rotation-track': case 'rotation-friction': case 'rotation-habitat': case 'rotation-centrifuge': {
        const r=item.model==='rotation-track'?result(0):(p.r??p.diameter/2);
        wheel(103,110,68);
        if(item.model==='rotation-track'||item.model==='rotation-friction'||item.model==='rotation-centrifuge')circle(103,110,58,'none',blue);
        if(item.model==='rotation-habitat')circle(103,110,60,'none',blue);
        line(103,110,171,110,blue,item.model==='rotation-tether'?undefined:'5 4');
        if(item.model==='rotation-track'||item.model==='rotation-friction') {rect(161,96,20,27,'#f6dfaf');circle(160,101,3,ink,ink);circle(182,101,3,ink,ink);circle(160,119,3,ink,ink);circle(182,119,3,ink,ink);}
        else if(item.model==='rotation-habitat'){circle(151,110,5,gold,gold);path('M156 110 H166 M160 102 V118 M166 110 L171 105 M166 110 L171 115',gold);}
        else if(item.model==='rotation-centrifuge'){rect(162,98,18,24,'#f6dfaf');rect(165,103,12,15,'#d3eae5');}
        else circle(171,110,8,gold,gold);
        const moving=item.model==='rotation-tether'?p.speed>0:item.model==='rotation-centrifuge'?p.rpm>0:true;
        if(moving){arrow(171,110,0,-48,teal);arrow(163,110,-42,0,gold);text(183,65,'v',15,teal);text(127,100,'inward',12,gold,'middle');}
        if(item.model==='rotation-tether')labels(['r = '+f(r)+' m','T = '+f(result(0))+' N','aᵣ = '+f(result(1))+' m/s²']);
        if(item.model==='rotation-track')labels(['r = '+f(r)+' m','v = '+f(p.speed)+' m/s','Fᵣ = '+f(p.f)+' N']);
        if(item.model==='rotation-friction')labels(['μ = '+f(p.mu),'r = '+f(r)+' m','v limit = '+f(result(0))+' m/s']);
        if(item.model==='rotation-habitat')labels(['r = '+f(r)+' m','aᵣ = '+f(p.a)+' m/s²','ω = '+f(result(0))+' rad/s']);
        if(item.model==='rotation-centrifuge')labels(['r = '+f(r)+' m','rev/min = '+f(p.rpm),'aᵣ = '+f(result(0))+' m/s²']);
        const what={'rotation-tether':'tether tension','rotation-track':'net radial force','rotation-friction':'static friction at the ideal threshold','rotation-habitat':'radial floor support','rotation-centrifuge':'sample support and radial acceleration'}[item.model];
        note='Top view: teal indicates tangential velocity; gold indicates the direction of '+what+'. Arrows indicate directions, not a common magnitude scale.';
        if(!moving)note+=' At rest, the required radial force and tangential speed are zero.';
        break;
      }
      case 'rotation-crest': {
        const contact=current.contactState!=='lost';
        path('M18 173 Q100 43 182 173');line(100,108,100,173,blue,'5 4');
        rect(80,88,40,19,contact?'#f6dfaf':'#fff');circle(87,107,4,ink,ink);circle(113,107,4,ink,ink);
        if(p.speed>0){arrow(120,82,38,0,teal);text(161,78,'v',13,teal);}
        arrow(100,111,0,44,ink);text(111,155,'mg',13);
        if(contact&&result(1)>0){const n=44*result(1)/(p.m*p.g);arrow(100,86,0,-n,gold);text(112,Math.max(34,82-n),'N',14,gold);}
        labels(['R = '+f(p.r+(p.offset??0))+' m','v = '+f(p.speed)+' m/s','N = '+f(result(1))+' N',current.contactState==='limit'?'Ideal contact limit':contact?'Contact possible':'Contact lost'],205,57);
        note=current.contactState==='limit'?'Ideal contact threshold: N = 0. Weight points down, and alone supplies the required radial force.':contact?'At the crest, weight points down and the normal force points up. The force-arrow lengths are scaled relative to weight. The net radial force is inward when moving.':'Above the threshold, the track cannot pull the cart downward. The drawing marks the crest at separation, not a later trajectory. Normal support is zero.';
        break;
      }
      case 'rotation-rod': {
        const half=22+60*p.length/item.inputs[0].max;
        rect(103-half,99,2*half,22);axis(103,110);dimension(103-half,143,103+half,143);text(103,163,'length',13,gold,'middle');
        labels(['ℓ = '+f(p.length)+' m','m = '+f(p.m)+' kg','I = '+f(result(0))+' kg m²']);
        note='The central dot marks an axis perpendicular to the rod and the page. The length changes with the input; width is exaggerated for legibility.';break;
      }
      case 'rotation-sphere': case 'rotation-torque': case 'rotation-assembly': {
        if(item.model==='rotation-sphere')wheel(103,110,64);
        else {node('ellipse',{cx:103,cy:117,rx:64,ry:24,fill:'#cbdced',stroke:blue,'stroke-width':2});node('ellipse',{cx:103,cy:109,rx:64,ry:24,fill:'#eaf1f8',stroke:blue,'stroke-width':2});axis(103,109);}
        line(103,45,103,175,ink,'5 4');text(111,45,'axis',12);
        if(item.model==='rotation-sphere'){
          node('ellipse',{cx:103,cy:110,rx:64,ry:18,fill:'none',stroke:blue,'stroke-dasharray':'5 4'});
          if(p.omega>0)arrow(103,87,0,-33,teal);
          labels(['m = '+f(p.m)+' kg','r = '+f(p.r)+' m','L = '+f(result(0))+' kg m²/s']);
          note='Solid sphere viewed with its diameter axis; dashed ellipse marks the equator. The arrow marks angular momentum along the chosen positive axis, not a surface velocity.';
        }else{
          if(item.model==='rotation-assembly'){
            const other=p.otherRadius??p.r, scale=Object.hasOwn(p,'force')?62/Math.max(p.r,other,0.01):64/item.inputs[0].max;
            line(103-p.r*scale,110,103+other*scale,110);
            circle(103-p.r*scale,110,7,gold,gold);circle(103+other*scale,110,7,gold,gold);
            labels(Object.hasOwn(p,'force')?['rA = '+f(p.r)+' m','rB = '+f(other)+' m','τ = '+f(result(2))+' N m']:
              ['r = '+f(p.r)+' m','each m = '+f(p.m)+' kg','I = '+f(result(0))+' kg m²']);
          }else labels(['r = '+f(p.r)+' m','τ = '+f(Object.hasOwn(p,'speed')?-p.torque:p.torque)+' N m','α = '+f(result(Object.hasOwn(p,'speed')?1:0))+' rad/s²']);
          if((p.torque??p.tau??p.force)>0)arrow(103,84,0,Object.hasOwn(p,'speed')?32:-32,teal);
          note=item.model==='rotation-assembly'?(Object.hasOwn(p,'force')
          ?'Two point masses can have different distances from the central axis. The applied tangential force produces the torque shown along that axis.'
          :'Two equal point masses are fixed at equal radii on a rotating platform. The axis is central. When nonzero, torque and angular acceleration point along the chosen axis.'):'A uniform disk rotates about its central axis. When nonzero, the arrow marks net torque and angular acceleration along the chosen axis, not a tangential force.';
        }break;
      }
      case 'rotation-conserve': {
        const max=Math.max(p.i1,p.i2),w1=120*p.i1/max,w2=120*p.i2/max;
        const rider=(cx,spread)=>{circle(cx,52,7,'#f6dfaf');line(cx,59,cx,83,ink);line(cx-spread,68,cx+spread,68,blue);circle(cx-spread,68,5,gold,gold);circle(cx+spread,68,5,gold,gold);path(`M${cx} 82 l-11 12 h11 l11 0`,ink);node('ellipse',{cx,cy:96,rx:33,ry:6,fill:'#eaf1f8',stroke:blue});line(cx,102,cx,115,ink);};
        text(92,37,'Before',13,ink,'middle');text(288,37,'After',13,ink,'middle');
        rider(92,p.i1>p.i2?40:p.i1<p.i2?17:28);rider(288,p.i2>p.i1?40:p.i2<p.i1?17:28);
        rect(22,120,w1,8);rect(215,120,w2,8,'#d9eee9');text(22,145,'I = '+f(p.i1)+' kg m²',13);text(22,164,'ω = '+f(p.w)+' rad/s',13);
        text(215,145,'I = '+f(p.i2)+' kg m²',13);text(215,164,'ω = '+f(result(0))+' rad/s',13);
        arrow(159,85,54,0,gold);text(195,190,'L = '+f(result(1))+' kg m²/s',15,teal,'middle');
        note='The rider and mass positions are illustrative; the bars compare system moment of inertia on one scale. Exact mass distances cannot be inferred from these inputs. With negligible external torque, angular momentum remains constant.';break;
      }
      default:throw new Error('Missing rotation setup: '+item.model);
    }
    desc.textContent=note+' '+item.inputs.map(i=>i.label+' '+f(p[i.id])+' '+i.unit).join('; ')+'. '+current.results.map(([k,v,u])=>k+' '+f(v)+' '+u).join('; ')+'.';
    return note;
  }
  function worked(title, formula, solve) {
    function calculate(raw) {
      const p=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,typeof v==='string' && v.trim()===''?NaN:Number(v)]));
      if (Object.values(p).some(x=>!Number.isFinite(x))) throw new RangeError('Enter finite inputs.');
      return solve(p);
    }
    return Object.freeze({title, formula, calculate, setup, render(item,current,original,byId,views) {
      if(item.id==='lab-phys11-u04-original-alt06'){
        const p=current.inputs, max=item.inputs[0].max;
        const f=x=>fmt(x)+' m/s';
        const va=current.results[0][1],vb=current.results[1][1];
        const cap=1.1*Math.max(p.r1,p.r2)*max;
        for(const [id,s] of Object.entries({
          givens:item.inputs.map(i=>i.label+' = '+p[i.id]+' '+i.unit).join(' · '),
          substitution:current.substitution,intermediate:current.intermediate,
          result:'Marker A ≈ '+f(va)+' · Marker B ≈ '+f(vb),
          'plot-value':'Tangential speed (m/s)',legend:'Solid/circle: A · dashed/square: B. The curves coincide for equal radii.',
          observation:current.observation
        }))byId(id).textContent=s;
        views.table('Quantity','Calculation',current.results.map(([k,n],i)=>[k,f(n),f(original.results[i][1])]),'Original');
        views.plot([[[[0,0],[max,p.r1*max]],'current-line'],[[[0,0],[max,p.r2*max]],'reference-line']],
          [[p.omega,vb,'reference-marker'],[p.omega,va,'nominal']],[0,max,cap],
          'Angular speed (rad/s)','Tangential speed (m/s)','Both marks rotate at the same angular speed. The solid A and dashed B slopes are their selected radii, in metres. The markers indicate selected speeds.',112,tick);
        return;
      }
      const plotRow=({'lab-phys11-u04-original-alt18':1,'lab-phys11-u04-original-alt19':4,
        'lab-phys11-u04-original-alt20':2,'lab-phys11-u04-original-alt24':1})[item.id] ?? 0;
      const input=item.inputs[0], [name,value,unit]=current.results[plotRow];
      const previous=original.results[plotRow][1];
      const curve=Array.from({length:33},(_,i)=>{
        const x=input.min+(input.max-input.min)*i/32;
        return [x,calculate({...current.inputs,[input.id]:x}).results[plotRow][1]];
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
    return state(p, `|θ| = (${p.deg}°)(π rad/180°) ≈ ${fmt(a)} rad.`, p.deg===0?'No rotation: both angle magnitudes are zero.':'The degree unit cancels. The value is a magnitude; the stated turn direction is clockwise. Count the full turns before interpreting the final pointer orientation.', [['Angle',a,'rad']]);
  }),
  "rotation-arc": worked("Sweep of a lighthouse model", "unit4Rotation2", p => {
    if (Object.hasOwn(p,'length')) {
      if (p.r<=0 || p.length<0) throw new RangeError('Use positive radius and nonnegative arc length.');
      const theta=p.length/p.r;
      return state(p,`θ = ${p.length} ÷ ${p.r}`,'The arc and radius must use the same unit.',[['Arc length',p.length,'m'],['Angular sweep',theta,'rad']]);
    }
    const arc=p.r*p.theta;
    return state(p,`s = (${p.r} m)(${p.theta} rad) ≈ ${fmt(arc)} m. Inverse check: (${fmt(arc)} m) / (${p.r} m) ≈ ${fmt(arc/p.r)} rad.`,
      'Use the radius and the angle in radians. The radian represents a ratio of lengths, so the arc length keeps the metre unit. The curved arc is not the straight chord.',
      [['Arc length',arc,'m'],['Angle recovered from arc length',arc/p.r,'rad']]);
  }),
  "rotation-rim": worked("Speed at a pottery wheel rim", "unit4Rotation3", p => {
    const frequency=p.rpm/60, w=2*Math.PI*p.rpm/60;
    return state(p,`f = (${p.rpm} rev/min) / (60 s/min) = ${fmt(frequency)} rev/s; ω = (2π rad/rev)(${fmt(frequency)} rev/s) ≈ ${fmt(w)} rad/s; v = (${p.r} m)(${fmt(w)} rad/s) ≈ ${fmt(p.r*w)} m/s.`,
      'Frequency is revolutions per second (Hz); angular speed is radians per second. The tangential speed is the arc distance covered per second.',
      [['Angular speed',w,'rad/s'],['Tangential speed',p.r*w,'m/s'],['Frequency',frequency,'Hz']]);
  }),
  "rotation-wheel-counts": worked("Compare two revolution counters", "unit4WheelCounts", p => {
    if (p.elapsed<=0 || p.turnsA<0 || p.turnsB<0) throw new RangeError('Use nonnegative revolution counts and positive elapsed time.');
    const a=p.turnsA/p.elapsed, b=p.turnsB/p.elapsed;
    return state(p,`fA = ${p.turnsA} ÷ ${p.elapsed}; fB = ${p.turnsB} ÷ ${p.elapsed}`,
      'Multiply each average frequency by 2π for radians per second.',
      [['Wheel A angular rate',2*Math.PI*a,'rad/s'],['Wheel B angular rate',2*Math.PI*b,'rad/s'],
        ['Wheel A frequency',a,'Hz'],['Wheel B frequency',b,'Hz']]);
  }),
  "rotation-start": worked("Spin-up of a turntable", "unit4Rotation4", p => {
    const w=p.u+p.a*p.t,s=p.u*p.t+.5*p.a*p.t**2;
    return state(p,`ω = ${p.u} + ${p.a} × ${p.t}; θ = ${p.u} × ${p.t} + ½ × ${p.a} × ${p.t}²`,`Initial-speed contribution = ${fmt(p.u*p.t)} rad; acceleration contribution = ${fmt(.5*p.a*p.t**2)} rad.`,[['Angular displacement',s,'rad'],['Final angular velocity',w,'rad/s']]);
  }),
  "rotation-stop": worked("Braking a display rotor", "unit4Rotation5", p => {
    if (Object.hasOwn(p,'elapsed')) {
      if (p.elapsed<=0 || p.w<0) throw new RangeError('Use positive elapsed time and nonnegative initial speed.');
      const angle=p.w*p.elapsed/2;
      return state(p,`θ = ½ × ${p.w} × ${p.elapsed}; N = ${fmt(angle)} ÷ (2π)`,
        'Initial speed and elapsed time determine turns only when slowdown is uniform to rest.',
        [['Stopping angle',angle,'rad'],['Stopping time',p.elapsed,'s'],['Revolutions until stop',angle/(2*Math.PI),'rev'],
          ['Signed angular acceleration',-p.w/p.elapsed,'rad/s²']]);
    }
    const t=p.w/p.b, angle=p.w*p.w/(2*p.b);
    return state(p,`t = ${p.w} ÷ ${p.b}; θ = ${p.w} × ${fmt(t)} ÷ 2`,
      `Signed α = −${p.b} rad/s². Divide θ by 2π for revolutions and t by 60 for minutes.` +
      (Object.hasOwn(p,'r') ? ` Rolling distance is ${p.r} × ${fmt(angle)} m under no slip.` : ''),
      [['Stopping angle',angle,'rad'],['Stopping time',t,'s'],['Revolutions until stop',angle/(2*Math.PI),'rev'],
        ['Stopping time in minutes',t/60,'min'], ...(Object.hasOwn(p,'r') ? [['Rolling distance without slip',p.r*angle,'m']] : [])]);
  }),
  "rotation-two-marks": worked("Two marks on a rotating disk", "unit4Rotation6", p => {
    const a=p.r1*p.omega,b=p.r2*p.omega;
    const compare=p.omega===0?'At zero angular speed both are stationary.':p.r1===p.r2?'Equal radii give equal tangential speeds.':a>b?'Marker A is farther from the centre and faster.':'Marker B is farther from the centre and faster.';
    return state(p,`v_A = (${p.r1} m)(${p.omega} rad/s) ≈ ${fmt(a)} m/s; v_B = (${p.r2} m)(${p.omega} rad/s) ≈ ${fmt(b)} m/s.`,'Both markers rotate through the same angle in a given time. '+compare,[['Marker A speed',a,'m/s'],['Marker B speed',b,'m/s']],compare);
  }),
  "rotation-tether": worked("Tension in a tabletop tether", "unit4Rotation7", p => {
    const a=p.speed**2/p.r;
    return state(p,`aᵣ = (${p.speed} m/s)² ÷ (${p.r} m) ≈ ${fmt(a)} m/s²; T = (${p.m} kg)(${fmt(a)} m/s²) ≈ ${fmt(p.m*a)} N.`,p.speed===0?'At rest there is no inward acceleration, so the ideal required tension is zero.':'All givens are in SI units. The vertical weight and normal force balance; tether tension supplies the inward net force.',[['Tension',p.m*a,'N'],['Radial acceleration',a,'m/s²']]);
  }),
  "rotation-track": worked("Radius of a guided model cart", "unit4Rotation8", p => {
    return state(p,`r = (${p.m} kg)(${p.speed} m/s)² ÷ (${p.f} N) ≈ ${fmt(p.m*p.speed**2/p.f)} m.`,'Use the specified inward net force; N = kg·m/s², so the quotient is a length.',[['Radius',p.m*p.speed**2/p.f,'m']]);
  }),
  "rotation-crest": worked("Contact at a model coaster crest", "unit4Rotation9", p => {
    const radialDistance=p.r+(p.offset??0);
    const limit=Math.sqrt(p.g*radialDistance), raw=p.m*(p.g-p.speed**2/radialDistance);
    // Roundoff at the ideal threshold cannot switch the force diagram to a detached state.
    const weight=p.m*p.g, eps=8*Number.EPSILON*Math.max(weight, Math.abs(raw), 1);
    const candidate=Math.abs(raw)<=eps ? 0 : raw;
    const contactState=candidate===0?'limit':candidate>0?'contact':'lost';
    return {...state(p,`v limit = [(${p.g} m/s²)(${radialDistance} m)]^(1/2) ≈ ${fmt(limit)} m/s; trial N = (${p.m} kg)[${p.g} m/s² − (${p.speed} m/s)² ÷ (${radialDistance} m)] ≈ ${fmt(candidate)} N.`,
      contactState==='lost'?'The negative trial N is not a force. The track cannot pull down on the unrestrained cart.':
        contactState==='limit'?'N = 0 at the ideal contact threshold. Weight alone supplies the inward net force.':
        'The positive trial N is the upward normal force. Use the radius to the centre of mass.',
      [['Limiting speed',limit,'m/s'],['Contact normal',Math.max(0,candidate),'N']],
      contactState==='limit'?'At the limiting speed N = 0. The curve varies radius and represents the limiting speed, not the cart’s actual speed.':
        contactState==='contact'?'Ideal contact is possible. The curve shows the limiting speed as radius changes; actual speed is the separate input.':
        'Contact is lost; normal support is zero at separation. The subsequent trajectory is not modeled. The curve compares limiting speeds, not this cart’s flight.'),contactState};
  }),
  "rotation-friction": worked("Grip on a level demonstration track", "unit4Rotation10", p => {
    return state(p,`v max = [(${p.mu})(${p.g} m/s²)(${p.r} m)]^(1/2) ≈ ${fmt(Math.sqrt(p.mu*p.g*p.r))} m/s.`,'The friction coefficient is dimensionless. At the threshold, μₛmg = mv²/r, so m cancels. Below it, static friction can be smaller; this is not a real-world operating speed recommendation.',[['Maximum ideal speed',Math.sqrt(p.mu*p.g*p.r),'m/s']]);
  }),
  "rotation-habitat": worked("Rotation rate of a model habitat", "unit4Rotation11", p => {
    const w=Math.sqrt(p.a/p.r), frequency=w/(2*Math.PI);
    return state(p,`ω = √(${p.a} ÷ ${p.r}); T = 2π ÷ ${fmt(w)}; f = ${fmt(w)} ÷ 2π; rpm = 60f`,
      'The target acceleration is supplied by inward support per unit mass. Each revolution is 2π radians.',
      [['Angular speed',w,'rad/s'],['Period',2*Math.PI/w,'s'],['Frequency',frequency,'Hz'],
        ['Rotation rate',60*frequency,'rpm']]);
  }),
  "rotation-rod": worked("Inertia of a balanced beam", "unit4Rotation12", p => {
    return state(p,`I = ${p.m} × ${p.length}² ÷ 12`,'This shape factor applies only to the stated midpoint axis.',[['Moment of inertia',p.m*p.length**2/12,'kg m²']]);
  }),
  "rotation-sphere": worked("Angular momentum of a solid practice ball", "unit4Rotation13", p => {
    const i=.4*p.m*p.r**2;
    return state(p,`I = 2 × ${p.m} × ${p.r}² ÷ 5; L = ${fmt(i)} × ${p.omega}`,'About a diameter, use 2/5 for a uniform solid sphere and 2/3 for an ideal thin spherical shell of the same mass and outer radius.',[['Angular momentum',i*p.omega,'kg m²/s'],['Moment of inertia',i,'kg m²'],['Thin-shell comparison: moment of inertia',2*p.m*p.r**2/3,'kg m²'],['Thin-shell comparison: angular momentum',2*p.m*p.r**2*p.omega/3,'kg m²/s']]);
  }),
  "rotation-torque": worked("Motor torque on a disk", "unit4Rotation14", p => {
    const i=.5*p.m*p.r**2;
    if (Object.hasOwn(p,'speed')) {
      if (p.torque<=0 || p.speed<0 || i<=0) throw new RangeError('Use positive braking torque magnitude and disk inertia, and nonnegative speed.');
      const deceleration=p.torque/i;
      return state(p,`I = ½ × ${p.m} × ${p.r}²; |α| = ${p.torque} ÷ ${fmt(i)}; t = ${p.speed} ÷ ${fmt(deceleration)}`,
        'The torque is a magnitude; it opposes the initially positive angular velocity.',
        [['Stopping time',p.speed/deceleration,'s'],['Signed angular acceleration',-deceleration,'rad/s²'],['Moment of inertia',i,'kg m²']]);
    }
    return state(p,`I = ${p.m} × ${p.r}² ÷ 2; α = ${p.torque} ÷ ${fmt(i)}`,'All torques about the fixed axis have already been combined. If a constant net torque opposes a specified initial angular velocity, the stopping time is |ω₀| ÷ |α|.',[['Angular acceleration',p.torque/i,'rad/s²'],['Moment of inertia',i,'kg m²']]);
  }),
  "rotation-assembly": worked("Loaded demonstration platform", "unit4Rotation15", p => {
    const i=p.base+2*p.m*p.r**2;
    if (Object.hasOwn(p,'force')) {
      if (p.force<0 || p.lever<=0 || p.otherRadius<0 || p.otherMass<0 || p.base<=0) throw new RangeError('Use positive base inertia and lever radius, and nonnegative loads and force.');
      const inertia=p.base+p.m*p.r**2+p.otherMass*p.otherRadius**2, torque=p.lever*p.force;
      return state(p,`I = ${p.base} + ${p.m} × ${p.r}² + ${p.otherMass} × ${p.otherRadius}²; τ = ${p.lever} × ${p.force}; α = τ ÷ I`,
        'Both loads are point masses. The applied force is perpendicular to its lever arm.',
        [['Total inertia',inertia,'kg m²'],['Angular acceleration',torque/inertia,'rad/s²'],['Net torque',torque,'N m']]);
    }
    return state(p,`I = ${p.base} + 2 × ${p.m} × ${p.r}²; α = ${p.tau} ÷ ${fmt(i)}`,`Added inertia = ${fmt(2*p.m*p.r**2)} kg m². Combine the terms mᵢrᵢ² for other layouts; a tangential force at radius R gives torque RF.`,[['Total inertia',i,'kg m²'],['Angular acceleration',p.tau/i,'rad/s²']]);
  }),
  "rotation-conserve": worked("A rotating stool with movable masses", "unit4Rotation16", p => {
    const l=p.i1*p.w;
    return state(p,`L = ${p.i1} × ${p.w}; ωf = ${fmt(l)} ÷ ${p.i2}`,'External torque is negligible; internal work can change rotational kinetic energy.',[['Final angular speed',l/p.i2,'rad/s'],['Conserved angular momentum',l,'kg m²/s']]);
  }),
  "rotation-centrifuge": worked("Radial acceleration in a sample rotor", "unit4Rotation17", p => {
    const r=p.r??p.diameter/2, w=2*Math.PI*p.rpm/60,a=r*w*w;
    return state(p,`ω = 2π × ${p.rpm} ÷ 60; a = ${r} × ${fmt(w)}²; ratio = ${fmt(a)} ÷ 9.8`,`Angular speed = ${fmt(w)} rad/s. The ratio is dimensionless. Convert diameter to radius by halving it.`,[['Radial acceleration',a,'m/s²'],['Acceleration ratio to g',a/9.8,'1'],['Rotor diameter',2*r,'m']]);
  }),
  });
  return Object.freeze({models});
})();
