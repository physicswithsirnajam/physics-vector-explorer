/* Shared scientific plots, accessible tables and typed calculation views. */
const LabModelViews = (() => {
  function create(byId, typeset, fixedScale = () => byId('fixed-scale').checked) {
    const quantity = (value, unit) => ({value, unit, policy:{mode:'shortest'}});
    function display(value, unit) {
      const q = LabMath.format(value, unit, {digits:5});
      // Remove insignificant trailing zeros only for plot and result labels.
      return (q.rounded ? '≈ ' : '') + Number(q.coefficient) +
        (q.exponent === null ? '' : ' × 10^(' + q.exponent + ')') + (q.unit ? ' ' + q.unit : '');
    }
    function svg(tag, attrs, content) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
      for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
      if (content !== undefined) el.textContent = content;
      return el;
    }
    function plot(series, markers, bounds, xUnit, yUnit, summary, left = 57, tickLabel = value => display(value,'1'), area = null) {
      const graph = byId('graph');
      const [xmin, xmax, ymax, ymin = 0] = bounds;
      const X = x => left + (x - xmin) * (417 - left) / (xmax - xmin);
      const Y = y => 175 - (y - ymin) * 150 / (ymax - ymin);
      graph.replaceChildren(svg('title',{id:'chart-name'},byId('plot-title').textContent),
        svg('desc',{id:'chart-summary'}, summary));
      for (let i = 0; i <= 4; i++) {
        const x = xmin + (xmax - xmin) * i / 4, y = ymin + (ymax - ymin) * i / 4;
        graph.append(svg('line',{x1:X(x),x2:X(x),y1:25,y2:175,stroke:'#476569'}),
          svg('line',{x1:left,x2:417,y1:Y(y),y2:Y(y),stroke:'#476569'}),
          svg('text',{x:X(x),y:197,'text-anchor':'middle'},tickLabel(x)),
          svg('text',{x:left-7,y:Y(y)+4,'text-anchor':'end'},tickLabel(y)));
      }
      graph.append(svg('text',{x:left,y:21},yUnit),svg('text',{x:420,y:213,'text-anchor':'end'},xUnit));
      if (area && area.end > area.start && area.height > 0) {
        graph.append(svg('rect',{x:X(area.start),y:Y(area.height),width:X(area.end)-X(area.start),
          height:Y(0)-Y(area.height),fill:'currentColor',opacity:.2,class:'work-area'}));
      }
      for (const [points, style] of series) {
        const d = points.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join(' ');
        graph.append(svg('path',{d, class:style, fill:'none','stroke-width':3}));
      }
      for (const [x,y,style] of markers) {
        const cx = X(x), cy = Y(y);
        const marker = style === 'nominal'
          ? svg('circle',{cx,cy,r:5,class:style})
          : svg('rect',{x:cx-7,y:cy-7,width:14,height:14,class:style});
        graph.append(marker);
      }
    }
    function table(xHead, yHead, rows, referenceHeading = '') {
      byId('ref-head').hidden = !referenceHeading;
      byId('ref-head').textContent = referenceHeading;
      byId('caption').textContent = byId('plot-title').textContent;
      byId('x-head').textContent = xHead;
      byId('y-head').textContent = yHead;
      byId('rows').replaceChildren(...rows.map(pair => {
        const tr = document.createElement('tr');
        for (const value of pair) tr.insertCell().textContent = value;
        return tr;
      }));
    }
    function renderEnergy(s) {
      typeset(byId('substitution'),'subEnergy',{mass:quantity(s.mass,'kg'),speed:quantity(s.speed,'m/s')});
      typeset(byId('intermediate'),'speedSquared',{speed:quantity(s.speed,'m/s')});
      byId('intermediate').append('Speed squared: ' + display(s.square,'m²/s²'));
      byId('result').textContent = display(s.result,'J');
      byId('givens').textContent = 'Cart mass ' + display(s.mass,'kg') + ', speed ' +
        display(s.speed,'m/s') + '. Classical, nonrelativistic motion. Reference cart ' + display(s.referenceMass,'kg') + '.';
      const fixed = fixedScale();
      const comparison = s.ratio === null ? 'Both energies are zero, so the ratio is undefined.'
        : s.mass === s.referenceMass ? 'The current and reference energies are equal.'
        : 'Current energy is ' + display(s.ratio,'1') + ' times the reference energy.';
      const observation = 'At ' + display(s.speed,'m/s') + ', current energy is ' + display(s.result,'J') +
        ' and reference energy is ' + display(s.reference,'J') + '. ' + comparison +
        (fixed ? ' Fixed axes across all masses.' : ' The vertical scale adjusts to fit both curves.');
      byId('legend').textContent = 'Solid line and circle: current cart. Dashed line and square: ' +
        display(s.referenceMass,'kg') + ' reference cart.';
      byId('observation').textContent = observation + ' At fixed mass, doubling speed quadruples energy.';
      plot([[s.curve,'current-line'],[s.referenceCurve,'reference-line']],
        [[s.speed,s.reference,'reference-marker'],[s.speed,s.result,'nominal']],
        fixed ? s.fixedBounds : s.autoBounds,'Speed (m/s)','Energy (J)',observation);
      const samples = s.curve.flatMap(([x,y],i)=>i % 12 === 0 ? [[x,y,s.referenceCurve[i][1]]] : []);
      if (!samples.some(([x])=>x===s.speed)) samples.push([s.speed,s.result,s.reference]);
      samples.sort((a,b)=>a[0]-b[0]);
      table('Speed (m/s)','Current (J)',samples.map(row=>row.map(n=>display(n,'1'))),'Reference (J)');
    }
    function renderPower(s) {
      const values = {resistance:quantity(s.resistance,'ohm'),current:quantity(s.current,'A')};
      typeset(byId('substitution'),'subPower',values);
      const intermediate = byId('intermediate');
      intermediate.replaceChildren();
      const relative = document.createElement('div');
      typeset(relative,'relativeCurrent',{current:values.current,spread:quantity(s.spread,'A')});
      const expression = document.createElement('div');
      if (s.withinLimit) typeset(expression,'subSpread',{...values,spread:quantity(s.spread,'A')});
      else expression.textContent = 'Outside the 10% first-order teaching range. Use the exact bounds.';
      intermediate.append(relative,expression,
        'Relative current uncertainty: ' + display(100*s.fraction,'%') +
        (s.withinLimit ? '. First-order power uncertainty: ±' + display(s.firstOrder,'W') +
          ' (approximately ' + display(200*s.fraction,'%') + ').' : '.'));
      byId('result').textContent = display(s.result,'W');
      const summary = 'Exact bounded power interval: ' + display(s.lower,'W') + ' to ' + display(s.upper,'W') +
        '. Endpoints assume a bounded current and constant resistance.';
      byId('observation').textContent = summary;
      byId('givens').textContent = 'Current ' + display(s.current,'A') + ' ± ' + display(s.spread,'A') +
        '. Ideal resistor with fixed resistance ' + display(s.resistance,'ohm') + '. The input uncertainty is a bound.';
      byId('legend').textContent = 'Circle: nominal power. Squares: exact endpoints.' +
        (s.withinLimit ? ' The first-order uncertainty is reported below the graph.' : '') +
        ' The current axis is zoomed around the input.';
      plot([[s.curve,'current-line']],[[s.current-s.spread,s.lower,'endpoint-marker'],
        [s.current+s.spread,s.upper,'endpoint-marker'],[s.current,s.result,'nominal']],
        [s.curve[0][0],s.curve.at(-1)[0],s.curve.at(-1)[1]],'Current (A)','Power (W)',summary);
      table('Current (A)','Power (W)',[[s.current-s.spread,s.lower],[s.current,s.result],[s.current+s.spread,s.upper]]
        .map(([x,y])=>[display(x,'1'),display(y,'1')]));
    }
    function renderGravitational(s, {typed, original}) {
      const selected = {
        mass: typed(s.mass, 'kg', 'mass'),
        rise: typed(s.rise, 'm', 'rise'),
        gravity: typed(s.gravity, 'm/s²', 'gravity')
      };
      typeset(byId('substitution'), 'gravSub', selected);
      const intermediate = byId('intermediate');
      const weight = document.createElement('div');
      const work = document.createElement('div');
      const units = document.createElement('div');
      const weightValue = quantity(Number(s.weight.toPrecision(13)), 'N');
      typeset(weight, 'gravWeight', {weight: weightValue});
      typeset(work, 'gravWork', {weight: weightValue, rise: selected.rise});
      typeset(units, 'gravSI');
      intermediate.replaceChildren(weight, work, units);

      const energy = LabMath.format(s.result, 'J', {digits: 2, scientific: true});
      const superscripts = '⁰¹²³⁴⁵⁶⁷⁸⁹';
      const exponent = String(energy.exponent).replace(/[0-9-]/g, digit => digit === '-' ? '⁻' : superscripts[digit]);
      byId('result').textContent = original ? '≈ ' + energy.coefficient + ' × 10' + exponent + ' J'
        : s.rise === 0 ? '0 J' : '≈ ' + display(s.result, 'J').replace(/^≈ /, '');
      const summary = 'The gradient is weight mg (J/m = N). Current slope ' + display(s.weight, 'N') +
        ', original slope ' + display(s.referenceWeight, 'N') + '. ' +
        (s.rise === 0 ? 'Zero vertical rise gives zero energy gain.' :
          'The selected point at ' + display(s.rise, 'm') + ' is ' + display(s.result, 'J') + '.');
      byId('legend').textContent = 'Solid line and circle: current estimate. Dashed line and square: original relationship and point. Fixed scales.';
      byId('observation').textContent = summary + ' At fixed mass and gravity, energy gain is directly proportional to vertical rise.';
      const maxRise = s.fixedBounds[1];
      plot([
        [[[0, 0], [maxRise, s.weight * maxRise]], 'current-line'],
        [[[0, 0], [maxRise, s.referenceWeight * maxRise]], 'reference-line']
      ], [[s.referenceRise, s.referenceResult, 'reference-marker'], [s.rise, s.result, 'nominal']],
      s.fixedBounds, 'Vertical rise (m)', 'Energy gain (J)', summary, 80);
      const heights = [...new Set([0, s.referenceRise, s.rise, maxRise / 2, maxRise])].sort((a, b) => a - b);
      table('Rise (m)', 'Current (J)', heights.map(h => [h, s.weight * h, s.referenceWeight * h]
        .map(value => display(value, '1'))), 'Original (J)');
    }

    function staircase(s) {
      const diagram = byId('staircase');
      const ground = 133, top = ground - 96 * s.rise / s.fixedBounds[1];
      const landing = 245;
      const profile = 'M18 ' + ground + ' H58' + Array.from({length: 6}, (_, i) =>
        ' V' + (ground + (top - ground) * (i + 1) / 6) + ' H' + (58 + (i + 1) * 28)).join('') + ' H285';
      diagram.replaceChildren(
        svg('line', {class: 'datum', x1: 15, y1: ground, x2: 365, y2: ground}),
        svg('path', {class: 'treads', d: profile, fill: 'none'}),
        svg('circle', {class: 'person', cx: landing + 8, cy: top - 32, r: 6}),
        svg('path', {class: 'person', d: 'M' + (landing + 8) + ' ' + (top - 25) +
          ' v13 m-8-6 l8-3 l8 5 m-8 4 l-7 12 m7-12 l7 12', fill: 'none'}),
        svg('text', {x: 18, y: 157}, 'Lower floor · reference level')
      );
      if (s.rise > 0) {
        diagram.append(
          svg('line', {class: 'datum', x1: 285, y1: top, x2: 365, y2: top}),
          svg('path', {class: 'dimension', d: 'M316 ' + top + ' V' + ground +
            (ground - top >= 13 ? ' m-4-5 l4 5 l4-5 M312 ' + (top + 5) + ' l4-5 l4 5' : ''), fill: 'none'}),
          svg('text', {x: 300, y: Math.max(22, top - 10)}, 'Δh')
        );
      } else {
        diagram.append(svg('text', {x: 288, y: ground - 12}, 'Zero rise'));
      }
    }

    return Object.freeze({energy: renderEnergy, power: renderPower, gravitational: renderGravitational, staircase, display, plot, table, svg});
  }
  return Object.freeze({create});
})();

/* Scenario-specific teaching setups. All quantities are read from the validated
   calculation snapshot or its exact selected input state. Never a replacement for
   the analytical graph. No external images, animation or source-derived artwork. */
const LabPhysicalSetups = (() => {
  const ink='#183651',blue='#285b87',gold='#9b6517',green='#17694e',red='#9f3835',muted='#526779';
  const f=n=>n==null?'undefined':Number.isFinite(+n)?(+n!==0&&(Math.abs(+n)>=1e6||Math.abs(+n)<.001)?Number((+n).toPrecision(4)).toExponential().replace('e+','e'):String(Number((+n).toPrecision(4)))):'undefined';
  const legacy=new Set(['gravitational','disc','circle','percentage']);
  const unit1=new Set(['pendulum','resistance','computer','acceleration','heartbeat','expressions','drag','pressure','proton','solar','electrical']);
  const vectors=new Set(['vector-resultant','vector-components','vector-cartesian','vector-power','vector-area','vector-projections','vector-cross-magnitude','vector-product-ratio','vector-recover','vector-product-magnitudes','vector-product-angles']);
  const motion=new Set(['motion-constant','motion-projectile','motion-collision','motion-sticking','motion-braking','motion-angle-ratio','motion-runway','motion-cliff','jump','horizontal','paired-kinematics','drop']);
  function supports(item){return unit1.has(item.model)||vectors.has(item.model)||motion.has(item.model);}
  function kind(item){return supports(item)?'custom':legacy.has(item.model)?'legacy':null;}
  function render(item,s,selected,root){
    if(!supports(item)) throw Error('No scenario setup for '+item.id);
    const ns='http://www.w3.org/2000/svg';
    const node=(tag,attrs={},value)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(value!==undefined)el.textContent=value;return el;};
    root.setAttribute('viewBox','0 0 390 220');
    root.dataset.setupModel=item.model;
    const title=node('title',{id:'physical-setup-title'},item.title+' — model setup');
    const desc=node('desc',{id:'physical-setup-desc'},'');
    root.replaceChildren(title,desc);
    const add=(tag,attrs,value)=>{const n=node(tag,attrs,value);root.append(n);return n;};
    const txt=(x,y,t,color=ink,size=12,align='start')=>{
      const el=add('text',{x,y,fill:color,'font-size':size,'text-anchor':align,'font-weight':500},t);
      // Explicit SVG label styling avoids inherited page-wide text sizes.
      el.style.fontSize=size+'px';el.style.fontFamily='system-ui, sans-serif';
      const width=el.getComputedTextLength();
      if(width>366)el.style.fontSize=Math.max(10,size*366/width)+'px';
      const b=el.getBBox();
      if(b.x<8)el.setAttribute('x',x+8-b.x);
      else if(b.x+b.width>382)el.setAttribute('x',x+382-b.x-b.width);
      return el;
    };
    const ln=(x1,y1,x2,y2,color=ink,width=2,dash='')=>add('line',{x1,y1,x2,y2,stroke:color,'stroke-width':width,...(dash?{'stroke-dasharray':dash}:{})});
    const box=(x,y,w,h,fill='#dae7f1',stroke=blue,rx=4)=>add('rect',{x,y,width:w,height:h,rx,fill,stroke,'stroke-width':1.5});
    const circle=(x,y,r,fill=blue,stroke=ink)=>add('circle',{cx:x,cy:y,r,fill,stroke,'stroke-width':1.4});
    const path=(d,color=blue,fill='none',width=2)=>add('path',{d,stroke:color,fill,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round'});
    function arrow(x,y,xx,yy,color=blue){const d=Math.hypot(xx-x,yy-y);if(d<1)return;ln(x,y,xx,yy,color,2.4);const a=Math.atan2(yy-y,xx-x),l=Math.min(8,d*.45);path(`M${xx-l*Math.cos(a-.48)} ${yy-l*Math.sin(a-.48)} L${xx} ${yy} L${xx-l*Math.cos(a+.48)} ${yy-l*Math.sin(a+.48)}`,color,'none',2.4);}
    function cart(x,y,label,color=blue,type='cart'){
      if(type==='puck'||type==='ball'){circle(x,y,13,color);return;}
      if(type==='jet'){path(`M${x-22} ${y+3} L${x-13} ${y+1} L${x-18} ${y-9} L${x-11} ${y-9} L${x-3} ${y-1} L${x+8} ${y-1} L${x+20} ${y-5} L${x+25} ${y+1} L${x+17} ${y+6} L${x-2} ${y+7} L${x-13} ${y+13} L${x-18} ${y+13} L${x-11} ${y+7} Z`,ink,color,1.4);circle(x+8,y+10,3,ink);return;}
      if(type==='car'){path(`M${x-22} ${y+7} V${y-4} L${x-13} ${y-7} L${x-6} ${y-15} H${x+7} L${x+15} ${y-6} L${x+22} ${y-3} V${y+7} Z`,ink,color,1.4);}
      else if(type==='bus'||type==='train'){box(x-26,y-18,52,26,color,ink,3);for(let i=0;i<4;i++)box(x-21+11*i,y-14,8,9,'#e5edf5',ink,1);}
      else box(x-20,y-15,40,23,color,ink);
      circle(x-11,y+10,5,ink);circle(x+11,y+10,5,ink);
      if(type==='camera'){box(x-9,y-29,18,13,'#d4ac63');path(`M${x+9} ${y-27} l8 -4 v14 l-8 -4`,ink,gold);}
      if(type==='crawler'){box(x-22,y+6,44,9,'#d0d9df',ink,5);}
      if(label)txt(x,y-20,label,ink,11,'middle');
    }
    const bottom=(a,b)=>{txt(12,194,a,ink,12);txt(12,211,b,muted,11);};
    const vals=(ids)=>ids.map(id=>{const i=item.inputs.find(q=>q.id===id);return i?f(selected[id])+' '+(i.unit==='exponent'?'':i.unit):'';});
    const tuple=a=>'('+a.map(f).join(', ')+')';
    let summary='';
    txt(12,19,'Model setup · schematic',ink,13);
    if(item.model.startsWith('vector-')){
      if(item.model==='vector-resultant'){
        const pts=[[0,0],[s.ax,s.ay],[s.x,s.y]], xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
        const xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
        const k=Math.min(290/Math.max(1,xmax-xmin),110/Math.max(1,ymax-ymin));
        const pos=([x,y])=>[195+(x-(xmin+xmax)/2)*k,105-(y-(ymin+ymax)/2)*k];
        const [o,a,b]=pts.map(pos);
        arrow(...o,...a,blue);arrow(...a,...b,green);arrow(...o,...b,gold);
        if(s.magnitude===0)circle(...o,4,gold);
        bottom('Resultant ('+f(s.x)+', '+f(s.y)+')','Blue: A · green: B · gold: resultant; common scale.');
        summary='Head-to-tail vector addition with signed components and the resultant.';
      } else if(['vector-components','vector-cartesian','vector-recover'].includes(item.model)){
        let a=s.direction,mag=s.magnitude,x=s.x,y=s.y;
        if(item.model==='vector-recover'){x=mag===null?0:mag*Math.cos(a*Math.PI/180);y=mag===null?0:mag*Math.sin(a*Math.PI/180);}
        if(item.model==='vector-cartesian'){x=s.x;y=s.y;}
        const ox=185,oy=106,k=65/Math.max(1e-12,Math.abs(x),Math.abs(y),Math.abs(mag||0));
        ln(28,oy,356,oy,muted,1);ln(ox,28,ox,177,muted,1);txt(359,oy+4,'x',muted);txt(ox+7,34,'y',muted);
        if(item.source.id.toLowerCase().endsWith('ex01'))cart(ox,oy+15,'',blue);
        if(item.model==='vector-cartesian'){path('M42 170 L330 47 L330 170 Z',muted,'#e1e9ef',1);box(ox-13,oy-6,26,20,'#d6ac63');path(`M${ox-7} ${oy-6} q7 -13 14 0`,ink);}
        if(mag===null){const rad=a*Math.PI/180;ln(ox,oy,ox+60*Math.cos(rad),oy-60*Math.sin(rad),gold,2,'5 4');txt(195,161,'Magnitude not determined',red,12,'middle');}
        else if(mag===0)circle(ox,oy,4,gold);
        else {const xx=ox+x*k,yy=oy-y*k;ln(xx,yy,xx,oy,muted,1,'4 3');ln(xx,yy,ox,yy,muted,1,'4 3');arrow(ox,oy,xx,oy,gold);arrow(ox,oy,ox,yy,green);arrow(ox,oy,xx,yy,blue);txt(ox+8,oy-9,'F',blue,12);}
        bottom('F = '+f(mag)+' N · θ = '+(a===null?'undefined':f(a)+'°'),'Fx = '+(mag===null?'—':f(x))+' N · Fy = '+(mag===null?'—':f(y))+' N');
        summary='Force and its signed Cartesian components; '+(mag===null?'the magnitude is not uniquely determined.':'arrows share a local scale.')+(item.model==='vector-cartesian'?' Ramp slope illustrative, not given by the force components.':'');
      } else {
        const pair=(cx,cy,angle,lA=58,lB=58,area=false,labels=['A','B'])=>{const a=angle*Math.PI/180,bx=cx+lB*Math.cos(a),by=cy-lB*Math.sin(a);if(area&&lA&&lB)path(`M${cx} ${cy} L${cx+lA} ${cy} L${bx+lA} ${by} L${bx} ${by} Z`,gold,'#f4e8d0');arrow(cx,cy,cx+lA,cy,blue);arrow(cx,cy,bx,by,green);txt(cx+lA+4,cy+16,labels[0],blue,11);txt(bx,Math.max(35,by-7),labels[1],green,11,'middle');};
        if(s.angles){const angles=s.angles;if(!angles.length){txt(195,95,'No defined angle',red,15,'middle');txt(195,118,'Both product magnitudes are zero.',muted,12,'middle');}else if(angles.length===2){pair(100,124,angles[0],48,48);pair(288,124,angles[1],48,48);txt(100,155,f(angles[0])+'°',ink,12,'middle');txt(288,155,f(angles[1])+'°',ink,12,'middle');}else{pair(170,130,angles[0]);txt(195,164,'θ = '+f(angles[0])+'°',ink,12,'middle');}bottom('Possible included angles: '+(angles.length?angles.map(a=>f(a)+'°').join(' or '):'undefined'),'Ray lengths are illustrative; signs determine ambiguity.');summary='Possible relative directions from the given product information.';}
        else if(s.angle===null){txt(195,95,'Angle undefined for a zero vector',red,13,'middle');bottom('Dot = '+f(s.dot)+' · |cross| = '+f(s.crossMagnitude),'No direction is assigned to a zero vector.');summary='At least one vector is zero.';}
        else {const A='a' in s?s.a:Math.hypot(s.ax,s.ay,s.az),B='b' in s?s.b:Math.hypot(s.bx,s.by,s.bz),k=65/Math.max(1e-12,A,B),area=item.model==='vector-area',power=item.model==='vector-power';if(power){cart(160,141,'Engine',blue);ln(24,154,360,154,muted,1);}pair(160,115,s.angle,power?58:A*k,power?58:B*k,area,power?['F','v']:['A','B']);if(item.model==='vector-projections'){const proj=B*k*Math.cos(s.angle*Math.PI/180);ln(160+proj,115,160+B*k*Math.cos(s.angle*Math.PI/180),115-B*k*Math.sin(s.angle*Math.PI/180),muted,1,'4 3');arrow(160,115,160+proj,115,gold);const theta=s.angle*Math.PI/180, aOnB=A*k*Math.cos(theta);const px=160+aOnB*Math.cos(theta),py=115-aOnB*Math.sin(theta);ln(160+A*k,115,px,py,muted,1,'4 3');arrow(160,115,px,py,red);}bottom('Included angle = '+f(s.angle)+'°',area?'Area = '+f(s.crossMagnitude)+' m² · sides in their own plane':power?'Power = '+f(s.dot)+' W · force-aligned view':item.model==='vector-projections'?'A on B '+f(s.aOnB)+' · B on A '+f(s.bOnA):'Dot = '+f(s.dot)+' · |cross| = '+f(s.crossMagnitude));summary=area?'Parallelogram in the plane of the two side vectors.':power?'Force-aligned view of force and velocity at the engine; arrow lengths illustrative, not a common scale for unlike units. Their relative angle determines instantaneous power.':item.model==='vector-projections'?'Gold: B on A; red: A on B. A-aligned view.':'Relative directions and signed vector products; A-aligned plane illustration.';}
      }
    } else if(motion.has(item.model)){
      const model=item.model;
      if(model==='motion-constant'){
        const turn=s.turnTime===null?null:s.u*s.turnTime+.5*s.a*s.turnTime**2, positions=[0,s.s,...(turn===null?[]:[turn])],lo=Math.min(...positions),hi=Math.max(...positions),X=x=>hi===lo?195:52+286*(x-lo)/(hi-lo);
        ln(25,103,365,103,muted);ln(25,112,365,112,muted,1);ln(25,144,365,144,muted);ln(25,153,365,153,muted,1);const kind=item.id.endsWith('alt01')?'camera':item.id.endsWith('alt02')?'crawler':/\bbus\b/i.test(item.title)?'bus':/\bcar\b/i.test(item.title)?'car':'cart';cart(X(0),91,'',blue,kind);cart(X(s.s),132,'',green,kind);txt(12,51,'Initial u = '+f(s.u)+' m/s',blue);txt(12,169,'Final v = '+f(s.v)+' m/s',green);const vmax=Math.max(1,Math.abs(s.u),Math.abs(s.v));arrow(X(0),58,X(0)+s.u/vmax*26,58,blue);arrow(X(s.s),103,X(s.s)+s.v/vmax*26,103,green);if(turn!==null){ln(X(turn),75,X(turn),149,gold,1,'4 3');txt(195,36,'Turn at t = '+f(s.turnTime)+' s',gold,11,'middle');}bottom('Displacement '+f(s.s)+' m · distance '+f(s.distance)+' m','Positions share a scale; arrows show signed motion.');summary='Start and finish on a straight path; '+(turn===null?'no reversal.':'turning position included.');
      } else if(model==='motion-collision'||model==='motion-sticking'){
        const puck=item.id.endsWith('alt11'),type=puck?'puck':/\bballs?\b/i.test(item.question)?'ball':'cart',vmax=Math.max(1,Math.abs(s.u1),Math.abs(s.u2),Math.abs(s.v1),Math.abs(s.v2));const vel=(x,y,v,c)=>arrow(x,y,x+v/vmax*48,y,c);
        txt(12,43,'Before · '+f(s.m1)+' kg and '+f(s.m2)+' kg');ln(30,95,360,95,muted);cart(110,83,'',blue,type);cart(270,83,'',green,type);vel(110,53,s.u1,blue);vel(270,53,s.u2,green);txt(110,112,'u₁ '+f(s.u1),blue,11,'middle');txt(270,112,'u₂ '+f(s.u2),green,11,'middle');ln(30,172,360,172,muted);txt(12,131,'After');cart(s.type==='stick'?174:110,160,'',blue,type);cart(s.type==='stick'?216:270,160,'',green,type);if(s.type==='stick'){ln(194,157,196,157,gold,5);vel(195,136,s.v1,blue);}else{vel(110,136,s.v1,blue);vel(270,136,s.v2,green);}bottom('v₁ = '+f(s.v1)+' m/s · v₂ = '+f(s.v2)+' m/s','Before/after snapshots; sizes illustrative; right is positive.');summary='Two objects before and after an ideal '+(s.type==='stick'?'joining':'elastic')+' collision.';
      } else if(model==='motion-braking'||model==='motion-runway'){
        const runs=s.b?[s.a,s.b]:[s.a],avail=s.b?0:s.margin+s.distance,max=Math.max(1,avail,...runs.map(a=>a.distance));const vehicle=/\bjet\b/i.test(item.question)?'jet':/\bcar\b/i.test(item.question)?'car':'cart';runs.forEach((a,i)=>{const y=70+i*70;ln(42,y+18,354,y+18,muted);cart(42,y+4,'',blue,vehicle);const x=42+a.distance/max*298;cart(x,y+4,'',green,vehicle);if(a.speed>0)arrow(42,y-24,70,y-24,blue);ln(42,y+27,x,y+27,gold,2);txt(190,y-15,(s.b?(item.source.type==='independent_original_practice'?'Setting '+(i+1):i?'Wet braking':'Dry braking')+': ':'Ideal stop: ')+f(a.distance)+' m',ink,12,'middle');if(!s.b){const q=42+avail/max*298;ln(q,y-20,q,y+23,red,2,'3 3');txt(195,143,'Available = '+f(avail)+' m',red,12,'middle');}});bottom('Initial speed '+f(s.a.speed)+' m/s',s.b?'Shared distance scale · stop positions compared.':'Margin '+f(s.margin)+' m · dashed limit is available track.');summary='Braking rail with calculated stopping positions and '+(s.b?'two controller settings.':'available distance limit.');
      } else if(['motion-projectile','motion-angle-ratio','motion-cliff','horizontal'].includes(model)){
        const flight=model==='motion-angle-ratio'?s.flight:s, horizontal=model==='motion-cliff'||model==='horizontal';const h=horizontal?(model==='horizontal'?s.inputs.h:s.height):flight.maxHeight,R=horizontal?(model==='horizontal'?s.results[0][1]:s.range):flight.range;
        const y0=168,scale=Math.min(300/Math.max(R,1e-8),112/Math.max(h,1e-8)),x0=42;
        ln(20,y0,372,y0,muted);if(horizontal){box(17,y0-h*scale,25,Math.max(2,h*scale),'#cbd6e0');}const points=Array.from({length:41},(_,i)=>{const q=i/40;return [x0+R*scale*q,y0-scale*(horizontal?h*(1-q*q):4*h*q*(1-q))];});path(points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' '),blue,'none',2.6);const shape=(xy,color)=>{const [x,y]=xy;if(item.id.endsWith('alt03')){path(`M${x-7} ${y} q-3 -7 5 -9 q7 -2 10 5 q2 6 -5 8 q-8 2 -10 -4 Z`,ink,color,1);}else if(item.id.endsWith('alt09')){box(x-5,y-5,10,10,color,ink,2);}else{circle(x,y,5,color);}};
        if(model==='motion-angle-ratio'&&item.source.type==='independent_original_practice'){box(x0-13,y0-8,13,8,'#d6e8f2');path(`M${x0-13} ${y0-4} h7 l6 -4`,ink);}
        else shape(points[0],gold);
        if(R>0||h>0)shape(points.at(-1),green);
        if(!horizontal&&h>0){const a=flight.angle*Math.PI/180,dx=36*Math.cos(a),dy=-36*Math.sin(a);arrow(x0,y0,x0+dx,y0+dy,green);if(dx>1)arrow(x0,y0,x0+dx,y0,blue);if(dy<-1)arrow(x0,y0,x0,y0+dy,gold);const peak=points[20];ln(peak[0],peak[1],peak[0],y0,gold,1,'4 3');}
        if(horizontal&&(model==='horizontal'?s.inputs.u:s.speed)>0)arrow(x0,points[0][1],x0+30,points[0][1],green);txt(195,42,horizontal?'Horizontal launch':'Launch and landing at equal height',ink,12,'middle');txt(195,58,horizontal?'Initial vertical speed = 0':'Launch angle '+f(flight.angle)+'°',muted,11,'middle');bottom('Height '+f(h)+' m · range '+f(R)+' m',model==='motion-angle-ratio'?'Illustrative speed 20 m/s; g = 9.8 m/s².':'Ideal trajectory; no air resistance. Equal spatial scale.');summary='Model of the '+(horizontal?'horizontal launch from an elevated surface.':'equal-level projectile trajectory. Green is initial velocity, blue and gold are its horizontal and vertical components; velocity arrows are illustrative.');
      } else if(model==='jump'||model==='drop'){
        const jump=model==='jump',h=jump?s.inputs.h:s.results[0][1],speed=jump?s.results[0][1]:s.results[1][1];ln(110,54,110,158,muted,2,'4 4');if(jump&&item.source.type!=='independent_original_practice'){const person=(y,color)=>{circle(110,y-13,4,color);ln(110,y-9,110,y+2,color,2);ln(101,y-4,119,y-4,color,2);ln(110,y+2,104,y+10,color,2);ln(110,y+2,116,y+10,color,2);};person(148,blue);person(54,green);}else{circle(110,jump?158:54,6,blue);circle(110,jump?54:158,6,green);}
        if(!jump&&/\btower\b/i.test(item.question)){path('M34 158 L50 48 L74 48 L62 158 Z',muted,'#e3e9ee');for(let y=64;y<155;y+=18)ln(44-(y-64)*.1,y,72-(y-64)*.1,y,muted,1);}if(h>0)arrow(137,jump?146:68,137,jump?74:145,green);ln(67,54,67,158,gold);ln(62,54,72,54,gold);ln(62,158,72,158,gold);txt(18,102,'h',gold);txt(160,58,jump?'Peak: v = 0':'Released from rest');txt(160,157,jump?'Release / return level':item.source.type==='independent_original_practice'?'Light gate':'Landing level');txt(160,110,'g downward',red);arrow(148,94,148,122,red);bottom('Vertical change '+f(h)+' m · '+(jump?'launch speed ':item.source.type==='independent_original_practice'?'gate velocity ':'impact velocity ')+f(speed)+' m/s','Vertical path, schematic; upward is positive.');summary=jump?'Vertical motion rises and returns to its release level.':item.source.type==='independent_original_practice'?'Sensor falls from rest to a lower light gate.':'Object falls from rest to the landing level.';
      } else if(model==='paired-kinematics'){
        const v=s.inputs;for(const [i,u,w] of [[0,v.u,v.v],[1,v.carInitial,v.carFinal]]){const y=62+i*74;ln(28,y+22,363,y+22,muted);const vehicle=item.source.type==='independent_original_practice'?'cart':i?'car':'train';cart(62,y+9,'',blue,vehicle);cart(304,y+9,'',green,vehicle);arrow(62,y-17,62+36*u/Math.max(1,u,w),y-17,blue);arrow(304,y-17,304+36*w/Math.max(1,u,w),y-17,green);txt(195,y-10,'Trial '+(i+1)+' · '+f(u)+' → '+f(w)+(i?' m/s':' km/h'),ink,12,'middle');}bottom('Q1 time '+f(s.results[0][1])+' s · Q2 a '+f(s.results[1][1])+' m/s²','Separate trials; arrow lengths comparable within each trial.');summary=item.source.type==='independent_original_practice'?'Two independent motor trials: slowing cart and accelerating trolley.':'Two independent uniform-acceleration situations, slowing and speeding up.';
      }
    } else {
      const model=item.model;
      if(model==='pendulum'){ln(115,40,275,40,muted,3);ln(195,40,195,152,muted,1,'5 4');ln(195,40,240,143,blue,2);circle(240,143,14,gold);txt(246,93,'ℓ',blue);txt(210,75,'θ',ink);txt(258,148,'m',ink);arrow(240,151,240,178,red);txt(252,175,'g',red);bottom('Dimensions: '+tuple(s.active.result)+' · target '+tuple(s.active.target),'Powers are varied, not the physical pendulum dimensions.');summary='Simple pendulum with length, bob mass, angle and gravity.';}
      else if(model==='resistance'||model==='electrical'){path('M70 105 V48 H155 l8 -9 13 18 13 -18 13 18 13 -18 13 9 H320 V156 H223 M167 156 H70 V105',blue);ln(182,141,182,171,ink,3);ln(197,147,197,165,ink,2);ln(167,156,182,156,blue);ln(197,156,223,156,blue);arrow(86,48,130,48,green);txt(105,37,'I',green);txt(195,28,'R',gold,12,'middle');txt(195,184,'Voltage source',muted,11,'middle');bottom('I = '+f(s.current.value)+' ± '+f(s.current.delta)+' A',model==='resistance'?'V = '+f(s.other.value)+' ± '+f(s.other.delta)+' V':'R = '+f(s.other.value)+' ± '+f(s.other.delta)+' Ω');summary='Closed circuit showing current direction and resistor; measurement bounds below.';}
      else if(model==='computer'){for(let i=0;i<3;i++){box(90+i*72,42,58,109,'#dce7f1');for(let j=0;j<4;j++){box(96+i*72,51+j*23,46,16,'#b9cfe1');circle(135+i*72,59+j*23,2,green);}}bottom('Elapsed '+f(s.left)+' s ÷ '+f(s.right)+' s per operation','Estimate '+f(s.result)+' operations; ideal uniform rate.');summary='Supercomputer rack and the operation time used for the estimate.';}
      else if(model==='heartbeat'){path('M195 143 C158 115 111 91 133 63 C151 41 179 50 195 71 C211 50 239 41 257 63 C279 91 232 115 195 143 Z',red,'#efd4d0');path('M105 104 H158 l10 -10 11 28 12 -50 14 32 H282',blue,'none',2.5);bottom('Elapsed '+f(s.left)+' s · rate '+f(s.right)+' beats/s','Estimated beats '+f(s.result)+' · pulse trace illustrative.');summary='Stylized heart and illustrative pulse, with the actual rate and duration.';}
      else if(model==='proton'||model==='solar'){if(model==='proton'){box(35,50,134,77,'#d7e9da',green,35);for(let i=0;i<5;i++)circle(59+i*19,89,5,green);circle(294,89,19,gold);txt(102,147,'Bacterium',ink,12,'middle');txt(294,147,'Comparison proton',ink,12,'middle');}else{circle(100,94,53,'#f2cc72',gold);circle(287,94,17,'#d6e8f2',blue);ln(47,94,153,94,ink);ln(270,94,304,94,ink);txt(100,156,'Sun',ink,12,'middle');txt(287,156,'Proton diameter',ink,12,'middle');}bottom('Compared values '+f(s.left)+' ÷ '+f(s.right), 'Ratio '+f(s.result)+' · objects not drawn to common scale.');summary=model==='proton'?'Mass-equivalent comparison, not a count of actual protons.':'Printed comparison uses a proton diameter, not an atomic diameter; the quotient is not a literal count of hydrogen atoms. Geometry not to scale.';}
      else if(model==='drag'){circle(194,103,34,'#d5e5f2');ln(194,103,228,103,gold);txt(211,96,'r',gold);arrow(231,74,315,74,green);txt(274,63,'v',green);arrow(158,103,82,103,red);txt(89,89,'drag F',red);bottom('Coefficient dimension '+tuple(s.active.result),'M, L, T exponents · geometry illustrative.');summary='Spherical object moving through fluid; drag opposes velocity.';}
      else if(model==='pressure'){path('M66 40 V157 H319 V40',blue,'none',3);box(68,66,249,89,'#cbe8f3',blue,0);ln(68,66,317,66,blue);ln(193,67,193,132,gold);circle(193,132,4,ink);txt(205,101,'h',gold);txt(90,88,'density ρ');arrow(280,88,280,122,red);txt(290,112,'g',red);bottom('Right side '+tuple(s.active.result)+' · target '+tuple(s.active.target),'Exponents varied; liquid geometry illustrative.');summary='Hydrostatic pressure at depth h below a liquid surface.';}
      else {const rows=s.rows;txt(195,40,'Dimensional balance (M, L, T)',ink,14,'middle');rows.slice(0,4).forEach((row,i)=>{const y=58+i*29;box(18,y,354,25,row===s.active?'#e2edda':'#e4edf4');txt(28,y+17,row.label,ink,11);txt(360,y+17,tuple(row.result),row.matches===false?red:green,12,'end');});bottom('Selected: '+tuple(s.active.result)+(s.active.target?' · target '+tuple(s.active.target):''),'Exponent vectors, not a physical scale.');summary='Mathematical setup comparing dimensional exponent vectors.';}
    }
    if(!summary)throw Error('Missing setup description '+item.id);
    desc.textContent=summary+' Selected inputs: '+item.inputs.map(i=>i.label+' '+f(selected[i.id])+' '+i.unit).join('; ')+'.';
    root.dataset.activityId=item.id;
    return summary;
  }
  return Object.freeze({supports,kind,render});
})();

