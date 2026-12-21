/* Bounded vector models for the shared Laboratory interface. */
const LabVectorPilot = (() => {
  const limit = 1000000;
  const epsilon = 1e-12;
  const radians = degrees => degrees * Math.PI / 180;
  const degrees = rad => rad * 180 / Math.PI;
  const tidy = n => Math.abs(n) < epsilon ? 0 : n;

  function number(values, key, min, max) {
    const raw = values[key];
    const value = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new RangeError(key + ' must be between ' + min + ' and ' + max + '.');
    }
    return value;
  }

  function components(values) {
    const magnitude = number(values, 'magnitude', 0, limit);
    const direction = number(values, 'direction', 0, 360);
    const angle = radians(direction);
    return {magnitude, direction, x:magnitude * tidy(Math.cos(angle)), y:magnitude * tidy(Math.sin(angle))};
  }

  function resultant(values) {
    const term = id => number(values, id, -100, 100);
    const ax = term('ax'), ay = term('ay'), bx = term('bx'), by = term('by');
    const x = ax + bx, y = ay + by;
    const magnitude = Math.hypot(x, y);
    return {x,y,magnitude,direction:magnitude === 0 ? null : (degrees(Math.atan2(y,x)) + 360) % 360,ax,ay,bx,by};
  }

  function fromCartesian(values) {
    return resultant({...values, bx:0, by:0});
  }

  function recoverMagnitude(values) {
    const component = number(values, 'component', -limit, limit);
    const direction = number(values, 'direction', 0, 360);
    const axis = number(values, 'axis', 0, 1);
    if (!Number.isInteger(axis)) throw RangeError('Select the x (0) or y (1) component.');
    const factor = tidy(axis === 0 ? Math.cos(radians(direction)) : Math.sin(radians(direction)));
    const magnitude = factor === 0 || component / factor < 0 ? null : Math.abs(component / factor);
    return {component,direction,axis,factor,magnitude,
      status:factor === 0 ? (component === 0 ? 'underdetermined' : 'inconsistent') :
        magnitude === null ? 'inconsistent' : 'unique'};
  }

  function products(values) {
    const term = id => number(values, id, -limit, limit);
    const ax = term('ax'), ay = term('ay'), bx = term('bx'), by = term('by');
    const az = Object.hasOwn(values, 'az') ? term('az') : 0;
    const bz = Object.hasOwn(values, 'bz') ? term('bz') : 0;
    const dot = ax * bx + ay * by + az * bz;
    const cross = [ay*bz - az*by, az*bx - ax*bz, ax*by - ay*bx];
    const crossMagnitude = Math.hypot(...cross);
    const lengthA = Math.hypot(ax,ay,az), lengthB = Math.hypot(bx,by,bz);
    const angle = lengthA === 0 || lengthB === 0 ? null : degrees(Math.atan2(crossMagnitude,dot));
    return {ax,ay,az,bx,by,bz,dot,cross,crossMagnitude,angle,
      aOnB:lengthB ? dot/lengthB : null, bOnA:lengthA ? dot/lengthA : null};
  }

  function polarProducts(values) {
    const a = number(values,'a',0,limit), b = number(values,'b',0,limit);
    const angleA = number(values,'angleA',0,360), angleB = number(values,'angleB',0,360);
    const gap = radians(angleB-angleA);
    const dot = a*b*tidy(Math.cos(gap)), z = a*b*tidy(Math.sin(gap));
    return {a,b,angleA,angleB,dot,cross:[0,0,z],crossMagnitude:Math.abs(z),
      angle:a === 0 || b === 0 ? null : degrees(Math.atan2(Math.abs(z),dot))};
  }

  function productRatio(values) {
    const ratio = number(values,'ratio',0,limit);
    return {ratio,angles:ratio === 0 ? [0,180] : [degrees(Math.atan(ratio))]};
  }

  function productAngles(values) {
    const dot = number(values, 'dotMagnitude', 0, limit ** 2);
    const cross = number(values, 'crossMagnitude', 0, limit ** 2);
    if (dot === 0 && cross === 0) return {dot,cross,angles:[]};
    const acute = degrees(Math.atan2(cross,dot));
    return {dot,cross,angles:dot === 0 ? [90] : [acute,180-acute]};
  }

  function render(item, value, reference, byId, chart) {
    const {svg, table} = chart;
    const text = (id, message) => { byId(id).textContent = message; };
    const format = n => {
      const q = LabMath.format(n,'1',{digits:4,mode:'decimal'});
      return String(Number(q.coefficient)).replace('-', '−');
    };
    const unit = item.inputs[0].unit;
    const point = v => '(' + format(v.x) + ', ' + format(v.y) + ') ' + unit;
    const angle = value.magnitude === 0 ? 'Direction undefined for a zero vector' : format(value.direction) + '° counterclockwise from +x';
    const sum = item.model === 'vector-resultant';
    const cartesian = item.model === 'vector-cartesian';
    text('givens', cartesian ? point(value) : sum
      ? 'A = ' + point({x:value.ax,y:value.ay}) + ' · B = ' + point({x:value.bx,y:value.by})
      : 'Magnitude ' + format(value.magnitude) + ' ' + unit + ' · direction ' + format(value.direction) + '°');
    text('substitution', cartesian ? 'Magnitude = hypot' + point(value) + '; direction = atan2(y, x)' : sum
      ? '(' + format(value.ax) + ' + ' + format(value.bx) + ', ' + format(value.ay) + ' + ' + format(value.by) + ') ' + unit
      : format(value.magnitude) + ' × (cos ' + format(value.direction) + '°, sin ' + format(value.direction) + '°) ' + unit);
    text('intermediate', cartesian ? 'Use both component signs to identify the quadrant.' : sum ? 'Add signed components, then use the magnitude and atan2 for direction.' : 'The signs follow the quadrant.');
    text('result', point(value) + ' · magnitude ' + format(value.magnitude) + ' ' + unit + ' · ' + angle);
    text('plot-value', point(value));
    text('diagram-caption', 'Cartesian vector · ' + point(value));
    text('legend', 'Solid line: selected vector. Dashed line: original vector. Both axes use the same scale and fit both vectors.');
    text('observation', sum ? 'Opposite equal vectors cancel; a zero resultant has no direction.' : 'At a fixed magnitude, changing direction redistributes the components.');
    const reviewed=/^lab-phys11-u02-(ex01|as01|np05)$/.test(item.id);
    if(reviewed){
      if(cartesian){
        text('substitution','F = [(('+format(value.x)+' '+unit+')² + ('+format(value.y)+' '+unit+')²)]^(1/2) = '+format(value.magnitude)+' '+unit+'.');
        text('intermediate',value.magnitude===0?'Both signed components vanish. A zero force has no direction; do not evaluate atan2(0, 0).':
          'Direction = atan2('+format(value.y)+' '+unit+', '+format(value.x)+' '+unit+') = '+format(value.direction)+'° counterclockwise from +x (normalized to 0–360°). The two signs determine the quadrant.');
      }else{
        const data='('+format(value.magnitude)+' '+unit+')';
        text('substitution','Fₓ = '+data+' cos('+format(value.direction)+'°) = '+format(value.x)+' '+unit+
          '; Fᵧ = '+data+' sin('+format(value.direction)+'°) = '+format(value.y)+' '+unit+'.');
        text('intermediate',value.magnitude===0?'Both components are zero. The input angle only sets an orientation for a nonzero force.':
          'The sine and cosine are dimensionless; their signs give the direction along each axis. 360° is equivalent to 0°.');
      }
      if(!cartesian){
        const ax=Math.abs(value.x), ay=Math.abs(value.y);
        const dominance=Math.abs(ax-ay)<1e-9?'Both projections have the same magnitude.':ax>ay?'The horizontal projection has the greater magnitude.':'The vertical projection has the greater magnitude.';
        text('interpretation',value.magnitude===0?'Both signed components are zero; there is no force direction.':
          'For the values shown, '+dominance+' Read the component signs to find the directions along the axes.');
      }
      if(value.magnitude===0)text('observation','There is a point at the origin instead of an arrow: zero force has no direction.');
    }
    table('Vector', 'x (' + unit + ')', [['Selected',format(value.x),format(value.y)], ['Original',format(reference.x),format(reference.y)]], 'y (' + unit + ')');
    const line = (x1,y1,x2,y2,attrs={}) => svg('line',{x1,y1,x2,y2,...attrs});
    const extent = Math.max(1, Math.ceil(Math.max(Math.abs(value.x),Math.abs(value.y),
      Math.abs(reference.x),Math.abs(reference.y))));
    const offset = 70 / extent;
    function draw(v, referenceLine) {
      if (v.magnitude === 0) return svg('circle',{cx:220,cy:108,r:4,fill:'none',stroke:'#f1ffff',...(reviewed?{class:'psn-u2-vector-zero'}:{})});
      const style = referenceLine ? {stroke:'#f3cb84','stroke-dasharray':'5 4'} : {stroke:'#f1ffff','marker-end':'url(#vector-tip)'};
      const label=reviewed?{class:referenceLine?'psn-u2-vector-original':'psn-u2-vector-selected'}:{};
      return line(220,108,220+v.x*offset,108-v.y*offset,{...style,...label,'stroke-width':3});
    }
    const marker = svg('marker',{id:'vector-tip',orient:'auto',refX:7,refY:4,markerWidth:8,markerHeight:8,
      markerUnits:'userSpaceOnUse',viewBox:'0 0 8 8'});
    marker.append(svg('path',{d:'M0 0 L8 4 L0 8 z',fill:'#f1ffff'}));
    const defs = svg('defs',{}); defs.append(marker);
    byId('graph').replaceChildren(
      svg('title',{id:'chart-name'},'Cartesian vector comparison'),
      svg('desc',{id:'chart-summary'},'Selected ' + point(value) + '; original ' + point(reference) + '.'),
      defs, line(140,108,300,108,{stroke:'#97b0b5'}), line(220,30,220,188,{stroke:'#97b0b5'}),
      svg('text',{x:306,y:112},'+x (' + unit + ')'), svg('text',{x:229,y:32},'+y (' + unit + ')'),
      line(290,104,290,112,{stroke:'#97b0b5'}), line(216,38,224,38,{stroke:'#97b0b5'}),
      svg('text',{x:290,y:128,'text-anchor':'middle'},String(extent)),
      svg('text',{x:212,y:42,'text-anchor':'end'},String(extent)),
      draw(reference,true), draw(value,false), svg('circle',{cx:220,cy:108,r:2,fill:'#fff'}));
  }

  function renderSignedPower(value,reference,byId,chart) {
    const f=n=>Number(n.toPrecision(6)).toString();
    const say=(id,s)=>byId(id).textContent=s;
    const p=value.ax*value.bx, q=value.ay*value.by;
    const precision=Math.hypot(value.ax,value.ay)*Math.hypot(value.bx,value.by);
    say('givens','Force = ('+f(value.ax)+', '+f(value.ay)+') N; velocity = ('+f(value.bx)+', '+f(value.by)+') m/s.');
    say('substitution','P = ('+f(value.ax)+' N)('+f(value.bx)+' m/s) + ('+f(value.ay)+' N)('+f(value.by)+' m/s) = ['+f(p)+' + ('+f(q)+')] N·m/s.');
    say('intermediate','1 N·m/s = 1 J/s = 1 W. '+(value.dot<0?'Negative: the force removes mechanical energy at that instant.':value.dot>0?'Positive: the force does positive work on the moving object at that instant.':'Zero: this force transfers no mechanical energy at that instant.'));
    say('result','Power = '+f(value.dot)+' W');
    say('plot-value','P = '+f(value.dot)+' W');
    say('plot-title','Instantaneous power · signed power versus angle');
    chart.table('Vector relationship','Result',[['Selected','Power = '+f(value.dot)+' W'],['Original','Power = '+f(reference.dot)+' W']]);
    if(value.angle===null) {
      say('legend','Angle undefined when either vector is zero. No angle curve or marker is drawn.');
      say('observation','The component dot product still gives 0 W. No direction is assigned to a zero vector.');
      const svg=chart.svg;
      byId('graph').replaceChildren(svg('title',{id:'chart-name'},'No force–velocity angle'),svg('desc',{id:'chart-summary'},'At least one vector is zero; power is zero and angle undefined.'),
        svg('text',{x:225,y:110,'text-anchor':'middle'},'Zero vector: no angle axis'));
      return;
    }
    say('legend','Fixed selected force and velocity magnitudes; solid P = |F||v| cos θ. Circle: selected angle and power.');
    say('observation','The angle is '+f(value.angle)+'°. Beyond 90° the curve is negative; at 90° it is zero.');
    const n=Math.max(precision,1e-9);
    const points=Array.from({length:37},(_,i)=>{const a=5*i;return [a,precision*tidy(Math.cos(radians(a)))];});
    chart.plot([[points,'current-line']],[[value.angle,value.dot,'nominal']],[0,180,n,-n],
      'Angle between force and velocity (°)','Signed power (W)',
      'Power varies as cosine at fixed magnitudes. Selected angle '+f(value.angle)+' degrees and power '+f(value.dot)+' watts.',76,f);
  }

  function renderProductFamily(item, value, reference, byId, chart) {
    const set = (key,content) => { byId(key).textContent=content; };
    const f = n => Number(n.toPrecision(6)).toString();
    const AS=item.id.endsWith('as03'), ratio=item.id.endsWith('np01'), inverse=item.id.endsWith('np04');
    const unit=AS?'unit²':'N·m';
    const describe = v => (ratio||inverse) ? (v.angles.length?v.angles.map(x=>f(x)+'°').join(' or '):'No angle can be inferred') :
      AS?'Cross-product magnitude = '+f(v.crossMagnitude)+' '+unit:
      'Absolute dot product = '+f(Math.abs(v.dot))+' '+unit+'; cross-product magnitude = '+f(v.crossMagnitude)+' '+unit+
      '; signed dot product = '+f(v.dot)+' '+unit;
    const answer=describe(value);
    let angles, description, setup;
    if(ratio){
      angles=value.angles;
      set('givens','Cross-product magnitude = '+f(value.ratio)+' × signed dot product. Both vectors are nonzero.');
      set('substitution',value.ratio===0?'Zero × signed dot product = 0. Because both magnitudes are nonzero, sin θ = 0.':
        'tan θ = '+f(value.ratio)+' (dimensionless); θ = arctan('+f(value.ratio)+') = '+f(angles[0])+'°.');
      set('intermediate',value.ratio===0?'The cross product vanishes for parallel and antiparallel nonzero vectors. Division by cos θ is unnecessary here.':
        'A positive cross magnitude divided by a signed dot product makes the dot positive. Select the acute branch, not the obtuse supplement.');
      description=value.ratio===0?'Zero product ratio allows 0° or 180°. The dot signs differ.':
        'Positive finite ratio permits one acute angle. At 90° the dot vanishes, so this ratio is undefined.';
      set('misconception',value.ratio===0?'Zero cross magnitude does not distinguish parallel from antiparallel. Do not discard either signed-dot branch.':
        'The denominator is a signed dot product. Taking its absolute value would incorrectly allow an obtuse supplement for a positive ratio.');
      setup='Reference direction and admissible direction of the other vector';
    } else if(inverse) {
      angles=value.angles;
      set('givens','|A·B| = '+f(value.dot)+'; |A×B| = '+f(value.cross)+' (same product units).');
      set('substitution',!angles.length?'Both products are zero: atan2(0, 0) does not determine a physical angle.':
        'α = atan2('+f(value.cross)+', '+f(value.dot)+') = '+f(angles[0])+'°; 180° − '+f(angles[0])+'° = '+f(180-angles[0])+'°.');
      set('intermediate',!angles.length?'Two nonzero vectors cannot have both sine and cosine zero. At least one vector is zero, so the angle is undefined.':
        angles.length===1?'Zero dot with nonzero cross gives a single perpendicular solution; α and its supplement coincide.':
        'The common product unit cancels. The dot magnitude alone does not distinguish a positive from a negative dot.');
      description=!angles.length?'No defined angle: both products vanish.':angles.length===1?'One angle: 90° (perpendicular).':
        'Both angles fit the magnitudes. A positive signed dot selects the acute or 0° solution; a negative signed dot selects its obtuse or 180° supplement.';
      setup='Reference direction and admissible angle branches';
    } else {
      angles=value.angle===null?[]:[value.angle];
      const delta=value.angleB-value.angleA;
      const m='('+f(value.a)+' '+(AS?'units':'N')+')('+f(value.b)+' '+(AS?'units':'m')+')';
      set('givens',m+' at headings '+f(value.angleA)+'° (A) and '+f(value.angleB)+'° (B), measured from the same axis.');
      set('substitution','Δ heading = '+f(value.angleB)+'° − '+f(value.angleA)+'° = '+f(delta)+'°. '+
        (AS?'':'A·B = '+m+' cos('+f(delta)+'°) = '+f(value.dot)+' '+unit+'. ')+
        '|A×B| = '+m+' |sin('+f(delta)+'°)| = '+f(value.crossMagnitude)+' '+unit+'.');
      set('intermediate',value.angle===null?'At least one vector is zero. Both products are zero but the angle between the vectors is undefined.':
        '|A||B| = '+f(value.a*value.b)+' '+unit+'; the smaller angle between directions is '+f(value.angle)+'°. '+
        (AS?'Take the absolute value of the sine: clockwise and counterclockwise separations of equal size give the same cross magnitude.':
          'The absolute dot value is |'+f(value.dot)+' '+unit+'|; keep the signed dot distinct. Reversing the cross-product order reverses its normal.'));
      description=value.angle===null?'No direction comparison for the zero vector.':
        AS?'The cross magnitude peaks at 90° for fixed lengths and is zero for parallel or antiparallel vectors.':
        'N·m labels these vector products. This force-first cross magnitude is not a computed torque vector; torque uses position × force.';
      set('concept',value.angle===null?'At least one vector has zero length, so the angle between the vectors is undefined.':
        'The selected headings have a smaller included angle of '+f(value.angle)+'°. Work with the heading difference, not the sum.');
      if(AS)set('assumptions','Original exercise: use A along positive x and B at 60° for the diagram. Explore uses the selected headings relative to the same axis.');
      setup='Smaller angle between the selected directions';
    }
    set('result',answer);
    set('interpretation',description);
    set('observation',description);
    set('plot-value',angles.length?angles.map(n=>f(n)+'°').join(' / '):'Angle undefined');
    set('diagram-caption',setup+'; diagram is not drawn to a magnitude scale.');
    set('legend','Angle diagram, not a graph of product magnitude. Numerical results are listed in the table.');
    chart.table('Vector relationship','Result',[['Selected',answer],['Original',describe(reference)]]);
    const svg=chart.svg;
    const line=(x,y,kind)=>svg('line',{x1:220,y1:120,x2:x,y2:y,class:kind,'stroke-width':3});
    const ref=angles.length?[line(315,120,'u2-product-reference'),svg('text',{x:321,y:138},'A / reference')]:[];
    const rays=angles.flatMap((n,i)=>{
      const r=85-i*12; const a=radians(n), x=220+r*Math.cos(a),y=120-r*Math.sin(a);
      const labelAngle=n===0?0:n===180?180:n;
      return [line(x,y,'u2-product-angle'+i),
        svg('text',{x:x+(n>90?-7:7),y:y-(n===180||n===0?10:5),'text-anchor':n>90?'end':'start'},f(labelAngle)+'°')];
    });
    byId('graph').replaceChildren(svg('title',{id:'chart-name'},setup),
      svg('desc',{id:'chart-summary'},answer+'. '+description),
      ...ref,...rays,...(angles.length?[]:[svg('text',{x:220,y:120,'text-anchor':'middle'},'Angle undefined')]));
  }

  function renderRelationship(item, value, reference, byId, chart) {
    if (/^lab-phys11-u02-(as03|np01|np03|np04)$/.test(item.id)) {
      return renderProductFamily(item,value,reference,byId,chart);
    }
    if(item.id==='lab-phys11-u02-ex02')return renderSignedPower(value,reference,byId,chart);
    const text = (id, message) => { byId(id).textContent = message; };
    const f = n => Number(n.toPrecision(6)).toString();
    const show = n => n === null ? 'undefined' : f(n);
    const entry = id => item.inputs.find(input => input.id === id);
    const operandUnit = id => entry(id)?.unit || '1';
    const productUnit = (a,b) => [operandUnit(a),operandUnit(b)].filter(unit => unit !== '1').join('·') || '1';
    let givens, substitution, explanation, summarize;
    if ('ratio' in value) {
      givens = '|A×B| = ' + f(value.ratio) + ' × (A·B)';
      substitution = 'Angle = arctan(' + f(value.ratio) + ')';
      explanation = 'For a positive ratio and nonzero vectors, the signed dot product must be positive. At ratio zero the equation alone permits either parallel orientation.';
      summarize = v => v.ratio === 0 ? '0° or 180°' : f(v.angles[0]) + '°';
    } else if ('angles' in value) {
      givens = '|A·B| = ' + f(value.dot) + '; |A×B| = ' + f(value.cross);
      substitution = 'Acute reference angle = atan2(' + f(value.cross) + ', ' + f(value.dot) + ')';
      explanation = 'Product magnitudes discard the sign of the dot product. A signed positive dot product selects the acute solution.';
      summarize = v => v.angles.length ? v.angles.map(angle => f(angle) + '°').join(' or ') :
        'No defined angle can be inferred from two zero products.';
    } else if ('factor' in value) {
      const unit = operandUnit('component');
      givens = (value.axis === 0 ? 'x' : 'y') + ' component = ' + f(value.component) + ' ' + unit + ', direction = ' + f(value.direction) + '°';
      substitution = value.factor === 0 ? 'A zero factor cannot be used as a divisor.' :
        'Magnitude = ' + f(value.component) + ' ÷ ' + f(value.factor) + ' ' + unit;
      explanation = 'A zero trigonometric factor cannot determine a magnitude. The recovered magnitude must be nonnegative.';
      summarize = v => v.status === 'unique' ? f(v.magnitude) + ' ' + unit +
        (v.magnitude === 0 ? ' (direction undefined)' : '') : v.status === 'inconsistent' ? 'No compatible vector' : 'Magnitude underdetermined';
    } else {
      const polar = 'a' in value;
      const unit = polar ? productUnit('a','b') : productUnit('ax','bx');
      givens = polar ? f(value.a) + ' ' + operandUnit('a') + ' at ' + f(value.angleA) + '°; ' +
        f(value.b) + ' ' + operandUnit('b') + ' at ' + f(value.angleB) + '°' :
        'A = (' + [value.ax,value.ay,value.az].map(f).join(', ') + ') ' + operandUnit('ax') +
        '; B = (' + [value.bx,value.by,value.bz].map(f).join(', ') + ') ' + operandUnit('bx');
      substitution = polar ? f(value.a) + ' × ' + f(value.b) + ' × [cos, sin](' + f(value.angleB - value.angleA) + '°)' :
        'Dot terms = ' + [value.ax*value.bx,value.ay*value.by,value.az*value.bz].map(f).join(' + ') +
        '; cross = (' + value.cross.map(f).join(', ') + ') ' + unit;
      explanation = 'The dot product is symmetric. Reversing the operands negates the ordered cross product. The angle is undefined if either vector is zero.';
      summarize = v => 'Dot = ' + f(v.dot) + ' ' + unit + '; cross = (' + v.cross.map(f).join(', ') +
        ') ' + unit + '; |cross| = ' + f(v.crossMagnitude) + ' ' + unit + '; angle = ' + show(v.angle) +
        (v.angle === null ? '' : '°');
      if (item.model === 'vector-projections') {
        explanation = 'The scalar projection is signed. Divide the dot product by the magnitude of the vector onto which you project.';
        substitution += '; divide by |B| for A onto B, or |A| for B onto A';
        summarize = v => 'A onto B = ' + show(v.aOnB) + ' ' + operandUnit('ax') +
          '; B onto A = ' + show(v.bOnA) + ' ' + operandUnit('bx');
      } else if (item.model === 'vector-power') {
        explanation = 'Instantaneous power is the signed dot product. N·m/s is equivalent to W.';
        summarize = v => 'Power = ' + f(v.dot) + ' W';
      } else if (item.model === 'vector-area') {
        explanation = 'The length of the cross product gives the parallelogram area. Swapping sides reverses the normal while preserving area.';
        summarize = v => 'Area = ' + f(v.crossMagnitude) + ' m²; ordered cross product = (' +
          v.cross.map(f).join(', ') + ') m²';
      } else if (item.model === 'vector-product-magnitudes') {
        summarize = v => 'Absolute dot product = ' + f(Math.abs(v.dot)) + ' ' + unit +
          '; cross-product magnitude = ' + f(v.crossMagnitude) + ' ' + unit +
          '; signed dot product = ' + f(v.dot) + ' ' + unit;
      } else if (item.model === 'vector-cross-magnitude') {
        summarize = v => 'Cross-product magnitude = ' + f(v.crossMagnitude) + ' ' + unit;
      }
    }
    text('givens', givens);
    text('substitution', substitution);
    text('intermediate', explanation);
    text('result', summarize(value));
    const comparison = 'angles' in value ? (value.angles.map(angle => f(angle) + '°').join(' / ') || 'Undefined') :
      'factor' in value ? (value.magnitude === null ? 'No unique result' : f(value.magnitude) + ' ' + operandUnit('component')) :
        item.model === 'vector-area' ? f(value.crossMagnitude) + ' m²' :
          value.angle === null ? 'Angle undefined' : f(value.angle) + '°';
    const relationReadouts={
      'vector-power':v=>'P = '+f(v.dot)+' W',
      'vector-projections':v=>'A onto B: '+show(v.aOnB)+' '+operandUnit('ax')+' · B onto A: '+show(v.bOnA)+' '+operandUnit('bx'),
      'vector-cross-magnitude':v=>'|A×B| = '+f(v.crossMagnitude)+' '+productUnit('a','b'),
      'vector-product-magnitudes':v=>'|A·B| = '+f(Math.abs(v.dot))+' · |A×B| = '+f(v.crossMagnitude)+' '+productUnit('a','b')
    };
    const relation=relationReadouts[item.model];
    text('plot-value', relation ? relation(value) : comparison);
    text('diagram-caption', 'Selected and original values');
    text('legend', relation ? 'The orientation sketch has no quantity axis. See the calculated values above and in the numerical table.' : 'The table compares the selected calculation with the original values.');
    text('observation', explanation);
    chart.table('Vector relationship', 'Result', [['Selected',summarize(value)], ['Original',summarize(reference)]]);
    const svg = chart.svg;
    const angles = 'angles' in value ? value.angles : 'factor' in value ? [value.direction] : [value.angle];
    const line = (x1,y1,x2,y2,color) => svg('line',{x1,y1,x2,y2,stroke:color,'stroke-width':3});
    const rays = angles.flatMap((angle,index) => {
      if (angle === null) return [];
      const x = 220+64*Math.cos(radians(angle)), y = 109-64*Math.sin(radians(angle));
      return [line(220,109,x,y,index ? '#f3cb84' : '#f1ffff'),
        svg('text',{x,y:y<100 ? y-9 : y+20,'text-anchor':'middle'},f(angle)+'°')];
    });
    const area = item.model === 'vector-area' && value.angle !== null;
    const title = area ? 'Parallelogram in its own plane' :
      'factor' in value ? 'Direction from positive x' : 'Angle between normalized directions';
    const areaShape = [];
    if (area) {
      const lengthA = Math.hypot(value.ax,value.ay,value.az), lengthB = Math.hypot(value.bx,value.by,value.bz);
      const scale = 90 / Math.max(lengthA,lengthB);
      const bx = lengthB*scale*Math.cos(radians(value.angle));
      const by = lengthB*scale*Math.sin(radians(value.angle));
      const ax = lengthA*scale;
      areaShape.push(svg('polygon',{points:
        '180,160 ' + (180+ax) + ',160 ' + (180+ax+bx) + ',' + (160-by) + ' ' + (180+bx) + ',' + (160-by),
        fill:'#28404f',stroke:'#f3cb84','stroke-width':2}),
        svg('text',{x:180+ax/2,y:181,'text-anchor':'middle'},'A'),
        svg('text',{x:169+bx/2,y:158-by/2,'text-anchor':'end'},'B'));
    }
    text('diagram-caption', title + (area ? '. Side lengths share a common scale.' : '. Ray lengths are illustrative.'));
    byId('graph').replaceChildren(svg('title',{id:'chart-name'},title),
      svg('desc',{id:'chart-summary'},summarize(value)),
      ...(area ? areaShape : [line(220,109,300,109,'#97b0b5'), svg('text',{x:304,y:113},'Reference'),
        ...rays, ...(rays.length ? [] : [svg('text',{x:220,y:170,'text-anchor':'middle'},'Direction undefined')])]));
  }

  const models = Object.freeze({
    'vector-components':Object.freeze({calculate:components,render,title:'Vector components',formula:'vectorResolutionLaw'}),
    'vector-resultant':Object.freeze({calculate:resultant,render,title:'Vector resultant',formula:'vectorSumLaw'}),
    'vector-cartesian':Object.freeze({calculate:fromCartesian,render,title:'Cartesian vector',formula:'vectorCartesianLaw'}),
    'vector-recover':Object.freeze({calculate:recoverMagnitude,render:renderRelationship,title:'Recover a magnitude',formula:'vectorResolutionLaw'}),
    'vector-products':Object.freeze({calculate:products,render:renderRelationship,title:'Dot and cross products',formula:'vectorProductsLaw'}),
    'vector-product-magnitudes':Object.freeze({calculate:polarProducts,render:renderRelationship,title:'Product magnitudes',formula:'vectorProductsLaw'}),
    'vector-polar-products':Object.freeze({calculate:polarProducts,render:renderRelationship,title:'Dot and cross products',formula:'vectorProductsLaw'}),
    'vector-projections':Object.freeze({calculate:products,render:renderRelationship,title:'Scalar projections',formula:'vectorProjectionLaw'}),
    'vector-power':Object.freeze({calculate:products,render:renderRelationship,title:'Instantaneous power',formula:'vectorPowerLaw'}),
    'vector-area':Object.freeze({calculate:products,render:renderRelationship,title:'Parallelogram area',formula:'vectorAreaLaw'}),
    'vector-cross-magnitude':Object.freeze({calculate:polarProducts,render:renderRelationship,title:'Cross-product magnitude',formula:'vectorProductsLaw'}),
    'vector-product-ratio':Object.freeze({calculate:productRatio,render:renderRelationship,title:'Angle from a signed product ratio',formula:'vectorProductRatioLaw'}),
    'vector-product-angles':Object.freeze({calculate:productAngles,render:renderRelationship,title:'Angles from product magnitudes',formula:'vectorProductAnglesLaw'})
  });
  return Object.freeze({models});
})();
if (typeof module !== 'undefined') module.exports = LabVectorPilot;
