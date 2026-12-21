  function projectile(item, v, ref, byId, views) {
    const reviewed=/^lab-phys11-u03-original-alt(?:03|09|16)$/.test(item.id), f=format;
    const components='uₓ = ('+f(v.speed)+' m/s)cos('+f(v.angle)+'°) ≈ '+f(v.ux)+' m/s; uᵧ = ('+f(v.speed)+' m/s)sin('+f(v.angle)+'°) ≈ '+f(v.uy)+' m/s.';
    const working='Because vᵧ = 0 at the peak, ascent time ≈ '+f(v.flightTime/2)+' s. Landing is at launch level: T = 2('+f(v.uy)+' m/s)/('+f(v.g)+' m/s²) ≈ '+f(v.flightTime)+' s. H = ('+f(v.uy)+' m/s)²/[2('+f(v.g)+' m/s²)] ≈ '+f(v.maxHeight)+' m. R = ('+f(v.ux)+' m/s)('+f(v.flightTime)+' s) ≈ '+f(v.range)+' m. Intermediates are rounded here only.';
    render(v, ref, byId, views, {
      givens: 'Launch speed = ' + v.speed + ' m/s · angle = ' + v.angle + '° · g = ' + v.g + ' m/s²',
      substitution: reviewed?components:'uₓ = ' + v.speed + ' cos(' + v.angle + '°) = ' + format(v.ux) + ' m/s · uᵧ = ' +
        v.speed + ' sin(' + v.angle + '°) = ' + format(v.uy) + ' m/s',
      intermediate: reviewed?working:'T = 2 × ' + format(v.uy) + ' ÷ ' + v.g + ' · H = ' + format(v.uy) + '² ÷ (2 × ' +
        v.g + ') · R = ' + format(v.ux) + ' × ' + format(v.flightTime),
      result: 'Time = ' + format(v.flightTime) + ' s · height = ' + format(v.maxHeight) + ' m · range = ' + format(v.range) + ' m',
      'plot-value': format(v.range) + ' m range',
      'diagram-caption': 'Equal-level projectile trajectory',
      legend: 'Solid: current · dashed: original',
      observation: reviewed?'No drag; equal launch and landing levels. Height is physical height above launch, not elapsed time. The peak occurs halfway across the range.':'No drag. Launch and landing heights are equal.'
    }, [['Flight time','flightTime','s'],['Maximum height','maxHeight','m'],['Range','range','m']]);
    const points = s => motion.sampleProjectile(s,32).map(({x,y}) => [x,y]);
    views.plot([[points(v),'current-line'],[points(ref),'reference-line']], [],
      [0,Math.max(1,v.range,ref.range),Math.max(1,v.maxHeight,ref.maxHeight)],
      'Horizontal distance (m)','Height (m)',reviewed?'Current trajectory peak '+f(v.maxHeight)+' m and landing distance '+f(v.range)+' m. Dashed shows original.':'Compared equal-level projectile trajectories.');
  }
