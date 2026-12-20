/* Private presentation only: consume the existing verified model's state and results. */
(() => {
 'use strict';
 const fmt = (x,n=3) => {
   if(Object.is(x,-0))return '0';
   if(x && (Math.abs(x)<.01||Math.abs(x)>=1e8)){
    const [a,b]=x.toExponential(n).split('e');
    const sup='⁰¹²³⁴⁵⁶⁷⁸⁹';
    return a.replace('-', '−')+' × 10'+[...String(Number(b))].map(c=>c==='-'?'⁻':sup[Number(c)]).join('');
   }
   return new Intl.NumberFormat('en',{maximumFractionDigits:n}).format(x).replace('-','−');
 };
 const N=fmt, f=(v,u)=>N(v)+' '+u, p=(v,u)=>'('+f(v,u)+')', R='8.314 462 618 J mol⁻¹ K⁻¹';
 const ds='ΔS';
 const lines={
   stir:(s,r)=>[
    'Take heat into the liquid and work done by the liquid as positive. Q = '+f(r.Q,'J')+' ('+(s.heatOut===0?'no heat transfer':'heat leaves')+'); W = '+f(r.W,'J')+' ('+(s.stirIn===0?'no shaft work':'shaft work enters')+').',
    'ΔU = Q − W = '+p(r.Q,'J')+' − '+p(r.W,'J')+' = '+f(r.dU,'J')+'.',
    'mc = '+p(s.mass,'kg')+' × '+p(s.cp,'J kg⁻¹ K⁻¹')+' = '+f(s.mass*s.cp,'J/K')+'. ΔT ≈ ΔU/(mc) = '+p(r.dU,'J')+' ÷ ['+p(s.mass,'kg')+' × '+p(s.cp,'J kg⁻¹ K⁻¹')+'] ≈ '+f(r.dT,'K')+'.',
    r.dU===0?'No net energy change; the model predicts no temperature change.':r.dU<0?'The well-mixed liquid cools; heat leaving exceeds shaft work entering.':'The liquid warms despite losing heat; shaft work entering is larger.'
   ],
   heater:(s,r)=>[
    'Q = mcΔT = '+p(s.mass,'kg')+' × '+p(s.cp,'J kg⁻¹ K⁻¹')+' × '+p(s.deltaT,'K')+' = '+f(r.energy,'J')+'.',
    'Pwater = ηP = '+N(s.eff)+' × '+p(s.power,'W')+' = '+f(r.netPower,'W')+'.',
    't = Q/Pwater = '+p(r.energy,'J')+' ÷ '+p(r.netPower,'J/s')+' ≈ '+f(r.time,'s')+'. Only the useful fraction warms the water.'
   ],
   gas:(s,r)=>[
    'V = '+f(s.v,'L')+' × 10⁻³ m³/L = '+f(r.v,'m³')+'. Use absolute T and R = '+R+'.',
    'P = nRT/V = ['+p(s.n,'mol')+' × '+'('+R+')'+' × '+p(s.T,'K')+'] ÷ '+p(r.v,'m³')+' ≈ '+f(r.p,'Pa')+' = '+f(r.p/1000,'kPa')+'.',
    'N = nNₐ = '+p(s.n,'mol')+' × (6.022 140 76 × 10²³ mol⁻¹) ≈ '+N(r.particleCount)+' particles.',
    'Mean kinetic energy = 3kᵦT/2 = 1.5 × (1.380 649 × 10⁻²³ J/K) × '+p(s.T,'K')+' ≈ '+f(r.meanTranslationalEnergyJ,'J per particle')+', not the whole sample’s energy.'
   ],
   particles:(s,r)=>[
    'Convert pressure to '+f(s.p*1000,'Pa')+' and volume to '+f(s.v/1000,'m³')+'. Temperature is already '+f(s.T,'K')+'.',
    'n = PV/(RT) = ['+p(s.p*1000,'Pa')+' × '+p(s.v/1000,'m³')+'] ÷ [('+R+') × '+p(s.T,'K')+'] ≈ '+f(r.n,'mol')+'.',
    'N = nNₐ ≈ '+p(r.n,'mol')+' × (6.022 140 76 × 10²³ mol⁻¹) ≈ '+N(r.particleCount)+' particles. Final count uses unrounded n.'
   ],
   cylinder:(s,r)=>[
    'Convert the internal radius to '+f(s.r/100,'m')+' and length to '+f(s.len/100,'m')+'.',
    'V = πr²ℓ = π × '+p(s.r/100,'m')+'² × '+p(s.len/100,'m')+' ≈ '+f(r.v,'m³')+' = '+f(r.v*1000,'L')+'.',
    'P = nRT/V ≈ ['+p(s.n,'mol')+' × ('+R+') × '+p(s.T,'K')+'] ÷ '+p(r.v,'m³')+' ≈ '+f(r.p/1000,'kPa')+' absolute. Final pressure uses unrounded V.'
   ],
   compression:(s,r)=>[
    'V₂ = P₁V₁/P₂ = '+p(s.p1,'kPa')+' × '+p(s.v1,'L')+' ÷ '+p(s.p2,'kPa')+' ≈ '+f(r.v2,'L')+'.',
    'W = P₁V₁ ln(V₂/V₁) ≈ '+p(s.p1*s.v1,'J')+' × ln('+N(r.v2)+'/'+N(s.v1)+') ≈ '+f(r.W,'J')+' because 1 kPa·L = 1 J.',
    'ΔU = 0 for this ideal gas at fixed temperature; Q = W = '+f(r.Q,'J')+'. '+(r.W<0?'Heat leaves on compression.':r.W>0?'Heat enters on expansion.':'The state is unchanged.')
   ],
   isobaric:(s,r)=>[
    'Wₒₙ = P(V₁ − V₂) = PV₁(1 − r), where r = V₂/V₁. Use 1 kPa·L = 1 J.',
    'V₁ = Wₒₙ/[P(1 − r)] = '+p(s.workOn,'J')+' ÷ ['+p(s.p,'kPa')+' × (1 − '+N(s.ratio)+')] ≈ '+f(r.v1,'L')+'. V₂ = rV₁ ≈ '+N(s.ratio)+' × '+p(r.v1,'L')+' ≈ '+f(r.v2,'L')+'.',
    'Work done by the gas is the negative of the work on it: '+f(r.workBy,'J')+'.'
   ],
   volume:(s,r)=>[
    'T₂ = T₁ + ΔT = '+p(s.T1,'K')+' + '+p(s.dT,'K')+' = '+f(r.T2,'K')+'.',
    'V₂ = V₁T₂/T₁ = '+p(s.v1,'L')+' × '+p(r.T2,'K')+' ÷ '+p(s.T1,'K')+' ≈ '+f(r.v2,'L')+'.',
    'ΔV = V₁ΔT/T₁ = '+p(s.v1,'L')+' × '+p(s.dT,'K')+' ÷ '+p(s.T1,'K')+' ≈ '+f(r.dV,'L')+'. The sign records expansion, contraction or no change. Both V₁ and T₁ are needed to determine ΔV from ΔT.'
   ],
   refrigerator:(s,r)=>[
    'Temperature lift = Tₕ − T꜀ = '+p(s.hotK,'K')+' − '+p(s.coldK,'K')+' = '+f(r.temperatureLiftK,'K')+'.',
    'Theoretical reversible COPcool = T꜀/(Tₕ − T꜀) = '+p(s.coldK,'K')+' ÷ '+p(r.temperatureLiftK,'K')+' = '+N(r.coolingCOP)+'. Theoretical reversible COPheat = COPcool + 1 = '+N(r.heatingCOP)+'.',
    'Q꜀ = COPcool × W = '+N(r.coolingCOP)+' × '+p(s.workInJ,'J')+' ≈ '+f(r.coldHeatJ,'J')+'. Qₕ = Q꜀ + W ≈ '+p(r.coldHeatJ,'J')+' + '+p(s.workInJ,'J')+' ≈ '+f(r.hotHeatJ,'J')+'.',
    s.workInJ===0?'With zero work input both heat transfers are zero. The realized cooling and heating ratios Q꜀/W and Qₕ/W are both undefined (0/0); the theoretical reversible COPs depend only on the reservoir temperatures.':'For positive work the ideal model realizes these ratios. An actual machine need not attain the reversible COPs; COP is not a thermal efficiency.'
   ],
   phase:(s,r)=>[
    'Qrev = '+(s.direction==='freeze'?'−mL':'mL')+' = '+(s.direction==='freeze'?'−[':'[')+p(s.massKg,'kg')+' × '+p(s.latentHeatJPerKg,'J/kg')+'] = '+f(r.heatIntoSystemJ,'J')+'.',
    ds+' = Qrev/T = '+p(r.heatIntoSystemJ,'J')+' ÷ '+p(s.temperatureK,'K')+' = '+f(r.deltaSystemEntropyJPerK,'J/K')+'. This is the sample’s entropy change, not the surroundings’ or total change.'
   ],
   isothermal:(s,r)=>[
    ds+' = Qrev/T = '+p(r.heatIntoSystemJ,'J')+' ÷ '+p(s.temperatureK,'K')+' = '+f(r.deltaSystemEntropyJPerK,'J/K')+'. Its sign follows the signed heat into the sample.'
   ],
   sensible:(s,r)=>[
    'Q = C(Tf − Ti) = '+p(s.capacity,'J/K')+' × ['+p(s.finalK,'K')+' − '+p(s.initialK,'K')+'] = '+f(r.heatIntoSystemJ,'J')+'.',
    ds+' = C ln(Tf/Ti) = '+p(s.capacity,'J/K')+' × ln('+N(s.finalK)+'/'+N(s.initialK)+') ≈ '+f(r.deltaSystemEntropyJPerK,'J/K')+'. Use absolute temperatures in the logarithm, not one endpoint for all of Q.'
   ],
   engine:(s,r)=>[
    'ηrev = 1 − T꜀/Tₕ = 1 − '+N(s.coldK)+'/'+N(s.hotK)+' = '+N(r.eta)+' ('+f(100*r.eta,'%')+'). Both temperatures are in kelvin.',
    'W = ηrevQₕ = '+N(r.eta)+' × '+p(s.heatInJ,'J')+' = '+f(r.workJ,'J')+'. Qrejected = Qₕ − W = '+p(s.heatInJ,'J')+' − '+p(r.workJ,'J')+' = '+f(r.rejectJ,'J')+'.'
   ],
   actual:(s,r)=>[
    'Carnot ceiling = 1 − '+N(s.coldK)+'/'+N(s.hotK)+' = '+f(100*r.etaMax,'%')+' (not the actual efficiency).',
    s.basis==='measured work'?(r.eta===null?'With zero heat input and zero work, the measured efficiency 0/0 is undefined.':'ηactual = W/Qₕ = '+p(r.workJ,'J')+' ÷ '+p(s.heatInJ,'J')+' ≈ '+f(100*r.eta,'%')+'.'):'W = ηactualQₕ = '+N(r.eta)+' × '+p(s.heatInJ,'J')+' = '+f(r.workJ,'J')+'.',
    'Qrejected = '+p(s.heatInJ,'J')+' − '+p(r.workJ,'J')+' = '+f(r.rejectJ,'J')+'.'
   ],
   target:(s,r)=>[
    'For a reversible engine at a fixed cold-reservoir temperature, Tₕ(target) = T꜀/(1 − ηtarget) = '+p(s.coldK,'K')+' ÷ (1 − '+N(r.eta)+') = '+f(r.hotK,'K')+'.',
    'ΔTₕ = '+p(r.hotK,'K')+' − '+p(s.hotK,'K')+' = '+f(r.deltaHotK,'K')+'. W = '+N(r.eta)+' × '+p(s.heatInJ,'J')+' = '+f(r.workJ,'J')+'; rejected heat = '+p(s.heatInJ,'J')+' − '+p(r.workJ,'J')+' = '+f(r.rejectJ,'J')+'.'
   ],
 };
 // Text equivalent describes the plotted quantity, actual point/transfer values,
 // and essential interpretation, without depending on hue or a hover tooltip.
 const graphText={
   gas:(s,r)=>'At '+f(s.T,'K')+', the marker is '+f(r.p/1000,'kPa')+'. The line rises at fixed amount and volume.',
   particles:(s,r)=>'The marker is '+f(r.n,'mol')+' at '+f(s.v,'L')+'; pressure and temperature stay fixed.',
   cylinder:(s,r)=>'At radius '+f(s.r,'cm')+', the marker is '+f(r.p/1000,'kPa')+'. Pressure falls as radius increases.',
   compression:(s,r)=>'Initial: '+f(s.v1,'L')+' at '+f(s.p1,'kPa')+'. Final: '+f(r.v2,'L')+' at '+f(s.p2,'kPa')+'. '+(r.v2<s.v1?'The path moves left.':r.v2>s.v1?'The path moves right.':'The markers coincide.'),
   isobaric:(s,r)=>'Volume falls from '+f(r.v1,'L')+' to '+f(r.v2,'L')+' at '+f(s.p,'kPa')+'. The shaded area gives '+f(s.workOn,'J')+' of work on the gas.',
   volume:(s,r)=>'Initial: '+f(s.T1,'K')+' and '+f(s.v1,'L')+'. Final: '+f(r.T2,'K')+' and '+f(r.v2,'L')+'. '+(s.dT<0?'Both decrease.':s.dT>0?'Both increase.':'The markers coincide.'),
   stir:(s,r)=>'Signed bars: Q = '+f(r.Q,'J')+'; −W = '+f(-r.W,'J')+'; ΔU = '+f(r.dU,'J')+'. '+(r.dU<0?'ΔU lies below zero.':r.dU>0?'ΔU lies above zero.':'ΔU lies at zero.'),
   heater:(s,r)=>'The target marker is '+f(s.deltaT,'K')+' after '+f(r.time,'s')+'. The slope is the rate of temperature rise.',
   refrigerator:(s,r)=>'Transfer magnitudes: cold heat removed '+f(r.coldHeatJ,'J')+'; work in '+f(s.workInJ,'J')+'; hot heat delivered '+f(r.hotHeatJ,'J')+'.',
   phase:(s,r)=>'Sample entropy changes from zero to '+f(r.deltaSystemEntropyJPerK,'J/K')+' during '+(s.direction==='freeze'?'freezing':'melting')+'.',
   isothermal:(s,r)=>'Sample entropy changes from zero to '+f(r.deltaSystemEntropyJPerK,'J/K')+' at fixed '+f(s.temperatureK,'K')+'.',
   sensible:(s,r)=>'At '+f(s.finalK,'K')+', the final plotted entropy change is '+f(r.deltaSystemEntropyJPerK,'J/K')+'. This is not elapsed time.',
 };
 const engineGraph=(s,r)=>'Transfer magnitudes: heat absorbed '+f(s.heatInJ,'J')+'; work out '+f(r.workJ,'J')+'; heat rejected '+f(r.rejectJ,'J')+'.';
 const graphCaption=document.querySelector('#graph-caption,#graph-note');
 const plot=document.querySelector('#graph');
 const equivalent=document.createElement('p');
 equivalent.id='psn-u8-graph-values';equivalent.className='psn-u8-graph-values';
 if(graphCaption&&plot){
  graphCaption.after(equivalent);
  plot.setAttribute('aria-describedby',[plot.getAttribute('aria-describedby'),equivalent.id].filter(Boolean).join(' '));
 }
 const root=document.documentElement;
 const original=document.getElementById('relation')||document.getElementById('steps');
 const caption=document.querySelector('#rows')?.closest('table')?.caption;
 const normalCaption=caption?.textContent;
 if(!original)return;
 root.classList.add('psn-u8-worksheet');
 const explore=document.getElementById('explore');
 const stateLabel=document.createElement('p');
 stateLabel.className='psn-u8-print-state';
 stateLabel.textContent='Explore worksheet · Values used are shown in the worked substitution.';
 const heading=document.querySelector('#givens')||document.querySelector('main header');
 if(heading)heading.after(stateLabel);
 const noteState=()=>root.classList.toggle('psn-u8-print-explore',explore?.getAttribute('aria-pressed')==='true');
 if(explore)new MutationObserver(noteState).observe(explore,{attributes:true,attributeFilter:['aria-pressed']});
 noteState();
 const detail=document.createElement('div');detail.id='psn-u8-worked';
 detail.setAttribute('aria-labelledby','psn-u8-worked-title');
 const title=document.createElement('h3');title.id='psn-u8-worked-title';title.textContent='Numerical substitution';
 const list=document.createElement('ol');detail.append(title,list);original.after(detail);original.hidden=true;
 function render(){
   if(!root.dataset.psnWorked)return;
   const {mode,s,r}=JSON.parse(root.dataset.psnWorked);
   if(!Object.hasOwn(lines,mode))return;
   const setupCaption=document.getElementById('setup-caption');
   if(mode==='refrigerator'&&s.workInJ===0&&setupCaption){
     setupCaption.textContent='No work enters and no heat is transferred between either reservoir and the pump. The × marks show zero transfers; the reservoir temperatures still define the reversible COPs.';
   }
   if(caption)caption.textContent=mode==='refrigerator'?'Theoretical reversible COPs and heat transfers for the present inputs':normalCaption;
   if(graphCaption&&plot)equivalent.textContent=(graphText[mode]||engineGraph)(s,r);
   list.replaceChildren(...lines[mode](s,r).map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));
 }
 new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-psn-worked']});render();
})();
