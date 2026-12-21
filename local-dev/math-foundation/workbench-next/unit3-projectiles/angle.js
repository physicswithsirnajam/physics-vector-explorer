  function angleRow(item, v, ref, byId, views) {
    const points = state => motion.sampleProjectile(state.flight,32).map(({x,y})=>[x,y]);
    const answer=format(v.angle)+'°';
    render(v,ref,byId,views,{
      givens:'H/R = '+v.ratio,substitution:'H/R = tan(θ)/4; tan(θ) = 4 × '+format(v.ratio)+' = '+format(4*v.ratio)+' (dimensionless); θ = arctan('+format(4*v.ratio)+') ≈ '+answer+'.',
      intermediate:'For nonzero horizontal range at equal levels, divide H = u²sin²θ/(2g) by R = u²sin(2θ)/g. Cancel the common factors, leaving tan(θ)/4. Convert the inverse tangent to degrees.',
      result:answer,'plot-value':answer,'diagram-caption':'Illustrative flight at 20 m/s and 9.8 m/s²',
      legend:'Solid: current · dashed: original',observation:'The plotted speed and gravity illustrate the chosen angle; the ratio determines the answer.'
    },[['Angle','angle','°'],['Height/range','ratio','ratio']]);
    views.plot([[points(v),'current-line'],[points(ref),'reference-line']],[],
      [0,Math.max(v.flight.range,ref.flight.range),Math.max(v.flight.maxHeight,ref.flight.maxHeight)],
      'Horizontal distance (m)','Height (m)','Ideal equal-level trajectory for the chosen height-to-range ratio: '+format(v.flight.maxHeight)+' m high and '+format(v.flight.range)+' m across under the illustrative settings.');
  }
