      if(/^lab-phys11-u04-original-alt(?:11|17|25)$/.test(item.id)){
        const p=current.inputs,q=original.inputs,vals=current.results,old=original.results;
        const F=(n,u)=>fmt(n)+' '+u;
        const habitat=item.id.endsWith('11'), platform=item.id.endsWith('25');
        const label=(k,i)=>platform&&i===2?'Platform diameter':k;
        const R=p.r??p.diameter/2,R0=q.r??q.diameter/2;
        const boundsField=item.inputs.find(x=>x.id===(habitat?'r':'rpm'));
        const omega=habitat?vals[0][1]:2*Math.PI*p.rpm/60;
        const accel=habitat?p.a:vals[0][1];
        const period=habitat?vals[1][1]:null;
        const ask=habitat?'Required: angular speed and period; frequency and RPM are equivalent readings.':platform?'Required: inward acceleration. Its ratio to g is an optional comparison.':'Required: inward acceleration and its ratio to 9.8 m/s².';
        const note=habitat?'At fixed target inward support per unit mass, a larger radius requires a lower angular speed. The model omits Coriolis and physiological constraints.':
          p.rpm===0?'At zero rotation, inward acceleration and its ratio to g are both zero. The curve shows other rates at the same radius, not a changing rate of this stationary case.':
          'At fixed radius, doubling RPM quadruples inward acceleration in the laboratory. Apparent outward acceleration is described in the rotating frame, not an outward laboratory force. '+(platform?'This ideal model does not predict paint spreading or adhesion.':'No actual separation rate is predicted.');
        const intermediate=habitat?`T = (2π rad)/(${F(omega,'rad/s')}) ≈ ${F(period,'s')}; f = 1/T ≈ ${F(vals[2][1],'Hz')}; RPM = (${F(vals[2][1],'rev/s')})(60 s/min) ≈ ${F(vals[3][1],'rev/min')}.`:
          `aᵣ = (${F(R,'m')})(${F(omega,'rad/s')})² ≈ ${F(accel,'m/s²')}; aᵣ/g = (${F(accel,'m/s²')})/(9.8 m/s²) ≈ ${fmt(vals[1][1])}, dimensionless.`;
        const conversion=habitat?`ω = √[(${F(p.a,'m/s²')})/(${F(R,'m')})] ≈ ${F(omega,'rad/s')}.`:
          (p.diameter===undefined?`Given radius r = ${F(R,'m')}. `:`Radius r = diameter/2 = (${F(p.diameter,'m')})/2 = ${F(R,'m')}. `)+
          `f = (${F(p.rpm,'rev/min')})/(60 s/min) ≈ ${F(p.rpm/60,'Hz')}; ω = 2πf ≈ ${F(omega,'rad/s')}.`;
        const show=vals.map(([k,x,u],i)=>label(k,i)+' ≈ '+F(x,u==='1'?'dimensionless':u)).join(' · ');
        for(const [key,value]of Object.entries({
          givens:item.inputs.map(i=>i.label+' = '+p[i.id]+' '+i.unit).join(' · ')+' · '+ask,
          substitution:conversion,intermediate,result:show,'plot-value':habitat?F(omega,'rad/s'):F(accel,'m/s²'),
          observation:habitat?'Fixed acceleration: the curve decreases as radius increases.':
            p.rpm===0?'The selected point is at the origin.':'At the selected radius, the curve grows quadratically with RPM.',
          interpretation:note,
          legend:habitat?'Solid: required angular speed across radii at the selected target acceleration. Circle: selected radius.':
            'Solid: inward acceleration across RPM at the selected radius. Circle: selected speed.',
        }))byId(key).textContent=value;
        const max=Math.min(boundsField.max,habitat?Math.max(R,R0,25)*1.2:Math.max(p.rpm,q.rpm,100)*1.15);
        const min=habitat?Math.max(boundsField.min,Math.min(R,R0,10)*.75):boundsField.min;
        const curve=r=>habitat?Math.sqrt(p.a/r):R*(2*Math.PI*r/60)**2;
        const selected=habitat?R:p.rpm,Y=Math.max(curve(min),curve(max),1)*1.12;
        const points=Array.from({length:51},(_,i)=>min+(max-min)*i/50).map(x=>[x,curve(x)]);
        byId('plot-title').textContent=habitat?'Required speed at a fixed inward acceleration':'Inward acceleration vs rotation rate';
        views.table('Quantity','Calculation',vals.map(([k,x,u],i)=>[label(k,i),F(x,u==='1'?'dimensionless':u),F(old[i][1],u==='1'?'dimensionless':u)]),'Original');
        views.plot([[points,'current-line']],[[selected,curve(selected),'nominal']],[min,max,Y],
          habitat?'Habitat radius (m)':'Rotation rate (rev/min)',habitat?'Required angular speed (rad/s)':'Inward acceleration (m/s²)',
          (habitat?'Fixed target '+F(p.a,'m/s²')+'. Selected radius '+F(R,'m')+' needs '+F(omega,'rad/s')+'.':
           'Fixed radius '+F(R,'m')+'. Selected rate '+F(p.rpm,'rev/min')+' gives '+F(accel,'m/s²')+'.')+' '+note,112,tick);
        return;
      }
