      if(/^lab-phys11-u04-original-alt(?:18|22)$/.test(item.id)){
        const p=current.inputs, q=original.inputs, vals=current.results, f=fmt, F=(n,u)=>f(n)+' '+u;
        const arc=item.id.endsWith('18'), rc=arc?null:p.r+p.offset, limit=arc?null:vals[0][1];
        const currentValue=vals[1][1];
        const trial=arc?null:p.m*(p.g-p.speed*p.speed/rc);
        const interpretation=arc?(p.length===0?'No swept arc and no angular turn at the selected nonzero radius.':
          'The radian angle is a ratio of lengths. A longer arc at the same radius gives a proportionally larger turn; an arc is not its chord.'):
          current.contactState==='lost'?'A negative trial normal is not a physical downward track force. Contact at the crest cannot be maintained at this speed; subsequent motion is not modeled.':
          current.contactState==='limit'?'At the ideal threshold the normal force is zero: weight alone provides the required inward acceleration.':
          'Upward support reduces the net downward force to the required inward m v²/r. Use centre-of-mass radius, not track radius alone.';
        const substitution=arc?`θ = s/r = (${F(p.length,'m')})/(${F(p.r,'m')}) ≈ ${F(currentValue,'rad')}; the metre units cancel.`:
          `r(CM) = ${F(p.r,'m')} + ${F(p.offset,'m')} = ${F(rc,'m')}. v(limit)² = (${F(p.g,'m/s²')})(${F(rc,'m')}); take the positive root ≈ ${F(limit,'m/s')}. Trial N = (${F(p.m,'kg')})[${F(p.g,'m/s²')} − (${F(p.speed,'m/s')})²/(${F(rc,'m')})] ≈ ${F(trial,'N')}.`;
        const title=arc?'Turn angle at fixed radius':'Normal force while contact is possible';
        for(const [id,s]of Object.entries({
          givens:item.inputs.map(i=>i.label+' = '+p[i.id]+' '+i.unit).join(' · '),substitution,intermediate:interpretation,interpretation,
          result:vals.map(([name,n,u])=>name+' ≈ '+F(n,u)).join(' · '),'plot-title':title,'plot-value':F(currentValue,arc?'rad':'N'),
          observation:arc?'The line slope is 1/r at constant radius.':'For this radius and mass, contact ends at '+F(limit,'m/s')+'. Markers beyond the curve indicate separation, not an extension of the contact solution.',
          legend:arc?'Solid: ideal angle at selected radius · circle: selected arc':'Solid: support for speeds from zero to the contact limit. Circle: selected speed; square: exact threshold.'
        }))byId(id).textContent=s;
        views.table('Quantity','Calculation',vals.map(([label,n,u],i)=>[label,F(n,u),F(original.results[i][1],u)]),'Original');
        if(arc){
          const max=item.inputs.find(x=>x.id==='length').max;
          views.plot([[[[0,0],[max,max/p.r]],'current-line']],[[p.length,currentValue,'nominal']],[0,max,1.1*max/p.r],
           'Swept arc length (m)','Turn angle (rad)',`Selected arc ${F(p.length,'m')} at radius ${F(p.r,'m')} produces ${F(currentValue,'rad')}. `+interpretation,112,tick);
        }else{
          const max=Math.max(1,p.speed,limit)*1.08;
          const curve=Array.from({length:33},(_,i)=>limit*i/32).map(v=>[v,Math.max(0,p.m*(p.g-v*v/rc))]);
          views.plot([[curve,'current-line']],[[limit,0,'reference-marker'],[p.speed,currentValue,'nominal']],[0,max,p.m*p.g*1.12],
           'Crest speed (m/s)','Supported normal force (N)',`Threshold ${F(limit,'m/s')}; selected ${F(p.speed,'m/s')}, support ${F(currentValue,'N')}. `+interpretation,112,tick);
        }
        return;
      }
