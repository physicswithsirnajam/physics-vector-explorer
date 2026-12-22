      if (/^lab-phys11-u04-original-alt(?:15|24)$/.test(item.id)) {
        const p=current.inputs, q=original.inputs, unequal=Object.hasOwn(p,'force');
        const F=(n,u)=>fmt(n)+' '+u, tip=unequal?p.force:p.tau;
        const [i,a]=current.results.map(row=>row[1]), torque=unequal?current.results[2][1]:p.tau;
        const addedA=p.m*p.r**2, addedB=unequal?p.otherMass*p.otherRadius**2:addedA;
        const add=(m,r)=>'('+F(m,'kg')+') × ('+F(r,'m')+')²';
        const variable=unequal?'force':'tau', input=item.inputs.find(x=>x.id===variable);
        const max=input.max, slope=(unequal?p.lever:1)/i;
        const interpretation=(unequal?'The pull is perpendicular to its lever arm; with negligible resisting torque it supplies the net torque. ':'Both equal point masses contribute the same inertia. ')+
          (tip===0?'Zero net torque gives zero angular acceleration; this does not imply zero angular speed.':'At fixed inertia, doubling the drive doubles angular acceleration. At fixed torque, larger inertia reduces angular acceleration.');
        const steps='I = '+F(p.base,'kg·m²')+' + '+(unequal?add(p.m,p.r)+' + '+add(p.otherMass,p.otherRadius):'2 × '+add(p.m,p.r))+' ≈ '+F(i,'kg·m²')+'. '+
          (unequal?'τ = ('+F(p.lever,'m')+') × ('+F(p.force,'N')+') ≈ '+F(torque,'N·m')+'. ':'')+
          'α = ('+F(torque,'N·m')+') / ('+F(i,'kg·m²')+') ≈ '+F(a,'rad/s²')+'.';
        const axis=unequal?'Tangential force (N)':'Net torque (N·m)';
        for(const [id,s] of Object.entries({
          givens:item.inputs.map(x=>x.label+' = '+F(p[x.id],x.unit)).join(' · '),
          substitution:steps,intermediate:'Load A contributes '+F(addedA,'kg·m²')+'; load B contributes '+F(addedB,'kg·m²')+'. Inputs already use SI. Use unrounded intermediate values.',
          interpretation,result:current.results.map(([label,n,u])=>label+' ≈ '+F(n,u)).join(' · '),
          'plot-title':'Angular acceleration at fixed geometry','plot-value':F(a,'rad/s²'),
          legend:'Line: current geometry · circle: current · square: original geometry.',
          observation:'Plot slope = '+F(slope,unequal?'(rad/s²)/N':'(rad/s²)/(N·m)')+'. The line passes through zero.'
        })) byId(id).textContent=s;
        views.table('Quantity','Calculation',current.results.map(([label,n,u],idx)=>[label,F(n,u),F(original.results[idx][1],u)]),'Original');
        const a0=original.results[1][1];
        views.plot([[[[0,0],[max,slope*max]],'current-line']],[[q[variable],a0,'reference-marker'],[tip,a,'nominal']],
          [0,max,Math.max(a0,slope*max)*1.12],axis,'Angular acceleration (rad/s²)',
          'At '+F(tip,input.unit)+', angular acceleration is '+F(a,'rad/s²')+'. '+interpretation,112,tick);
        return;
      }
