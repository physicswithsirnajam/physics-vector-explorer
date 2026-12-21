  function cliffRow(item, v, ref, byId, views) {
    const result=format(v.speed)+' m/s';
    render(v,ref,byId,views,{
      givens:'Height '+v.height+' m · range '+v.range+' m · gravity '+v.gravity+' m/s²',
      substitution:'t² = 2('+format(v.height)+' m)/('+format(v.gravity)+' m/s²) ≈ '+format(v.time*v.time)+' s²; take the positive square root t ≈ '+format(v.time)+' s. vₓ = ('+format(v.range)+' m)/('+format(v.time)+' s) ≈ '+result+'.',
      intermediate:'The initial vertical velocity is zero. The drop obeys h = ½gt², while horizontal speed is constant. Inputs already use SI units.',
      result,'plot-value':result,'diagram-caption':'Horizontal launch from height',
      legend:'Solid: current · dashed: original',observation:v.range===0?'The zero-offset boundary means zero horizontal launch speed: the vertical drop still takes a nonzero time.':'The vertical drop determines the flight time; horizontal displacement over that same time gives launch speed.'
    },[['Initial horizontal speed','speed','m/s'],['Time','time','s']]);
    const points=s=>Array.from({length:33},(_,i)=>[s.range*i/32,s.height*(1-(i/32)**2)]);
    views.plot([[points(v),'current-line'],[points(ref),'reference-line']],[],
      [0,Math.max(1,v.range,ref.range),Math.max(1,v.height,ref.height)],'Horizontal distance (m)','Height (m)','Current drop '+format(v.height)+' m to a landing offset '+format(v.range)+' m, with no drag. Dashed shows original.');
  }
