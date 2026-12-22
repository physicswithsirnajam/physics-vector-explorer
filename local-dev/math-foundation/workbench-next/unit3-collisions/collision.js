  function collision(item, v, ref, byId, views) {
    const reviewed=/^lab-phys11-u03-original-alt(?:04|05|11)$/.test(item.id);
    const stick=v.type==='stick', f=format, M=v.totalMass, p1=v.m1*v.u1, p2=v.m2*v.u2;
    const p=(m,u)=>'('+f(m)+' kg) × ('+f(u)+' m/s)';
    const energy=(m,u)=>'½('+f(m)+' kg)('+f(u)+' m/s)²';
    const post=stick?'Both share v = ('+f(v.momentumBefore)+' kg·m/s) ÷ ('+f(M)+' kg) ≈ '+f(v.v1)+' m/s.':
      'Approach speed = ('+f(v.u1)+' − '+f(v.u2)+') m/s = '+f(v.approachSpeed)+' m/s. '+
      'Use p = (m₁ + m₂)v₁ + m₂(u₁ − u₂). v₁ = ['+f(v.momentumBefore)+' kg·m/s − ('+f(v.m2)+' kg)('+f(v.approachSpeed)+' m/s)] ÷ ('+f(M)+' kg) ≈ '+f(v.v1)+' m/s; v₂ = v₁ + '+f(v.approachSpeed)+' m/s ≈ '+f(v.v2)+' m/s.';
    render(v, ref, byId, views, {
      givens: 'm₁ = ' + v.m1 + ' kg · m₂ = ' + v.m2 + ' kg · u₁ = ' + v.u1 + ' m/s · u₂ = ' + v.u2 + ' m/s',
      substitution: reviewed?'p = '+p(v.m1,v.u1)+' + '+p(v.m2,v.u2)+' = ('+f(p1)+' + '+f(p2)+') kg·m/s ≈ '+f(v.momentumBefore)+' kg·m/s. '+post:
        'p(before) = (' + v.m1 + ')(' + v.u1 + ') + (' + v.m2 + ')(' + v.u2 + ')',
      intermediate: reviewed?'Momentum after ≈ '+f(v.momentumAfter)+' kg·m/s. Initial kinetic energy = '+energy(v.m1,v.u1)+' + '+energy(v.m2,v.u2)+' ≈ '+f(v.kineticBefore)+' J. Final kinetic energy ≈ '+f(v.kineticAfter)+' J. '+(stick?'Decrease ≈ '+f(v.kineticLoss)+' J transfers to other forms; total energy is not destroyed.':'Kinetic energy is conserved within rounding.'):
        stick?'The carts share a final velocity. Momentum is conserved. Compare kinetic energies separately.':'The elastic collision conserves momentum and kinetic energy.',
      result: 'v₁ = ' + f(v.v1) + ' m/s · v₂ = ' + f(v.v2) + ' m/s',
      'plot-value': f(v.momentumAfter) + ' kg m/s',
      'diagram-caption': reviewed?'Signed velocities before and after impact; negative means left.':'Speed before and after the collision',
      legend: 'Solid: object 1 · dashed: object 2',
      observation: reviewed?'Stages 0 (before) and 1 (after) are snapshots, not an elapsed-time axis. '+(stick?'Both endpoints coincide because the carts stick.':'The separation speed equals the approach speed for an elastic impact.'):
        'The objects approach in one dimension. The table preserves the signs of final velocities.'
    }, [['Final velocity 1','v1','m/s'],['Final velocity 2','v2','m/s'],
      ['Momentum before','momentumBefore','kg m/s'],['Momentum after','momentumAfter','kg m/s'],
      ['Kinetic energy before','kineticBefore','J'],['Kinetic energy after','kineticAfter','J']]);
    const raw=[[v.u1,v.v1],[v.u2,v.v2]], series=reviewed?raw:raw.map(row=>row.map(Math.abs));
    const max=Math.max(1,...series.flat().map(Math.abs));
    views.plot(series.map((xs,i)=>[xs.map((y,x)=>[x,y]),i?'reference-line':'current-line']), [],
      [0,1,max,reviewed?-max:0], '0: before · 1: after', reviewed?'Velocity (m/s)':'Speed (m/s)',
      reviewed?'Before and after: object 1 '+f(v.u1)+' to '+f(v.v1)+' m/s; object 2 '+f(v.u2)+' to '+f(v.v2)+' m/s. Positive right, negative left.':'Each line connects the speeds before and after impact. It does not represent motion during impact.');
  }
