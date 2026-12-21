      if(/^lab-phys11-u04-original-alt(?:12|13|14|16|23)$/.test(item.id)){
        const id=item.id.slice(-2), p=current.inputs, q=original.inputs, vals=current.results, f=fmt, F=(x,u)=>f(x)+' '+u;
        let work,note,title,xlabel,ylabel,lo=0,hi,cy,ref=null,tx,rx,at,rt,curve,other,plotReadable;
        const maxInput=k=>item.inputs.find(x=>x.id===k).max, minInput=k=>item.inputs.find(x=>x.id===k).min;
        if(id==='12'){
          const I=vals[0][1];
          work=`I = ML²/12 = (${F(p.m,'kg')})(${F(p.length,'m')})²/12 ≈ ${F(I,'kg·m²')}.`;
          note='This is a uniform slender rod about its midpoint with an axis perpendicular to the rod. At fixed mass, doubling length quadruples I; this factor does not apply to an end axis.';
          title='Midpoint inertia at fixed rod mass';xlabel='Full rod length (m)';ylabel='Moment of inertia (kg·m²)';lo=minInput('length');hi=maxInput('length');tx=p.length;at=I;curve=x=>p.m*x*x/12;
        }else if(id==='13'){
          const [L,I,Is,Ls]=vals.map(x=>x[1]);
          work=`Uniform solid: I = ⅖(${F(p.m,'kg')})(${F(p.r,'m')})² ≈ ${F(I,'kg·m²')}; L = (${F(I,'kg·m²')})(${F(p.omega,'rad/s')}) ≈ ${F(L,'kg·m²/s')}. Equal-mass thin shell: I = ⅔Mr² ≈ ${F(Is,'kg·m²')}; L ≈ ${F(Ls,'kg·m²/s')}.`;
          note=p.omega===0?'Both angular momenta are zero at rest, even though their inertias differ.':'Both bodies spin about a diameter at the same angular speed; the thin shell has higher inertia because mass is distributed farther from the axis.';
          title='Solid sphere vs thin shell';xlabel='Angular speed (rad/s)';ylabel='Angular momentum (kg·m²/s)';hi=maxInput('omega');tx=p.omega;at=L;curve=x=>I*x;other=x=>Is*x;rt=Ls;rx=tx;
        }else if(id==='14'){
          const [a,I]=vals.map(x=>x[1]);
          work=`I = ½(${F(p.m,'kg')})(${F(p.r,'m')})² ≈ ${F(I,'kg·m²')}; α = τ(net)/I = (${F(p.torque,'N·m')})/(${F(I,'kg·m²')}) ≈ ${F(a,'rad/s²')}.`;
          note=p.torque===0?'Zero net torque gives zero angular acceleration, not necessarily zero angular velocity.':'Only net torque about the fixed central axis enters. The acceleration points along the selected positive torque axis.';
          title='Angular acceleration at fixed disk inertia';xlabel='Net axial torque (N·m)';ylabel='Angular acceleration (rad/s²)';hi=maxInput('torque');tx=p.torque;at=a;curve=x=>x/I;
        }else if(id==='16'){
          const [w,L]=vals.map(x=>x[1]);
          work=`Lᵢ = Iᵢωᵢ = (${F(p.i1,'kg·m²')})(${F(p.w,'rad/s')}) = ${F(L,'kg·m²/s')}; with negligible external torque, L𝒻 = Lᵢ, so ω𝒻 = (${F(L,'kg·m²/s')})/(${F(p.i2,'kg·m²')}) ≈ ${F(w,'rad/s')}.`;
          note=p.w===0?'Zero initial angular momentum gives zero final spin for positive inertia.':p.i1===p.i2?'Unchanged inertia gives unchanged spin. With negligible external torque, internal work may still transfer energy.':'Lower final moment of inertia gives faster spin at fixed angular momentum. Internal work can change rotational kinetic energy; angular momentum conservation does not assert kinetic-energy conservation.';
          title='Final spin at fixed initial angular momentum';xlabel='Final moment of inertia (kg·m²)';ylabel='Final angular speed (rad/s)';lo=minInput('i2');hi=maxInput('i2');tx=p.i2;at=w;curve=x=>L/x;
        }else{
          const [T,a,I]=vals.map(x=>x[1]);
          work=`I = ½(${F(p.m,'kg')})(${F(p.r,'m')})² ≈ ${F(I,'kg·m²')}; α = −(${F(p.torque,'N·m')})/(${F(I,'kg·m²')}) ≈ ${F(a,'rad/s²')}. Set ω=0: t = −(${F(p.speed,'rad/s')})/(${F(a,'rad/s²')}) ≈ ${F(T,'s')}.`;
          note=p.speed===0?'The disk starts at rest, so modeled stopping time is zero. This does not extend the brake model beyond rest.':'The torque was entered as a magnitude; its signed value opposes the motion. The graph stops at rest, not a prediction of subsequent reversal.';
          title='Angular speed until the disk reaches rest';xlabel='Elapsed braking time (s)';ylabel='Angular speed (rad/s)';hi=Math.max(T,0.5);tx=T;at=0;curve=x=>Math.max(0,p.speed+a*x);
        }
        const atRest=id==='23'&&p.speed===0;
        const displayed=vals.map(([label,n,u],i)=>[atRest&&i===1?'Signed acceleration while braking':label,atRest&&i===1?'Not applicable (already at rest)':F(n,u),F(original.results[i][1],u)]);
        if(atRest)work=`I = ½(${F(p.m,'kg')})(${F(p.r,'m')})² ≈ ${F(vals[2][1],'kg·m²')}. The disk begins at ω = 0 rad/s, so t = 0 s; −τ/I applies only while the disk is moving.`;
        const stop=id==='23'?tx:hi;
        const points=Array.from({length:33},(_,i)=>lo+(stop-lo)*i/32).map(x=>[x,curve(x)]);
        let series=stop===lo?[]:[[points,'current-line']];
        if(other)series.push([[[lo,other(lo)],[hi,other(hi)]],'reference-line']);
        cy=1.12*Math.max(.01,...points.map(x=>x[1]),...other?[other(lo),other(hi)]:[]);
        plotReadable=`Selected ${xlabel.toLowerCase()} ${f(tx)}, ${ylabel.toLowerCase()} ${f(at)}.`+ (other?` At the same speed the thin shell angular momentum is ${F(rt,'kg·m²/s')}.`:'');
        for(const [key,v]of Object.entries({
          givens:item.inputs.map(i=>i.label+' = '+p[i.id]+' '+i.unit).join(' · '),substitution:work,intermediate:id==='13'?'Compare both at the same mass, radius and angular speed. At fixed ω, L follows I.':note,interpretation:note,
          result:displayed.map(([label,value],i)=>label+(atRest&&i===1?': ':' ≈ ')+value).join(' · '),'plot-title':title,'plot-value':id==='23'?F(tx,'s'):F(at,vals[0][2]),
          legend:atRest?'Circle: already at rest. No braking interval.':other?'Solid: solid sphere · dashed: thin shell · markers: selected speed.':id==='23'?'Solid: braking interval · circle: rest. No post-rest continuation.':'Solid: vary the horizontal-axis input with all other model inputs fixed · circle: selected value.',
          observation:plotReadable,
        }))byId(key).textContent=v;
        views.table('Quantity','Calculation',displayed,'Original');
        views.plot(series,[[tx,at,'nominal'],...other?[[rx,rt,'reference-marker']]:[]],[lo,hi,cy],xlabel,ylabel,plotReadable+' '+note,112,tick);
        return;
      }
