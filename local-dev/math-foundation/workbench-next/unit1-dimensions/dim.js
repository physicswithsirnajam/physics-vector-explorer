      const chosen=/^lab-phys11-u01-(?:ex02|as02|np02|np04|np05)$/.test(item.id);
      if(chosen){
        const n=k=>String(selected[k]).replace('-','−'), basis='Base units in order: mass (M), length (L) and time (T).';
        const maths={
          pendulum:`(Mᴬ)(Lᴮ)(LT⁻²)ᴰ gives (a, b + d, −2d). Substituting a = ${n('massPower')}, b = ${n('lengthPower')}, d = ${n('gravityPower')} yields ${tuple(active.result)}. Match (0, 0, 1): a = 0, d = −½ and b = ½. An angle in radians is dimensionless.`,
          acceleration:'Dimensions of v, x and t are LT⁻¹, L and T, respectively. Divide by subtracting denominator powers and multiply by adding powers. For the selected option '+active.label+' the result is '+tuple(active.result)+'; acceleration requires (0, 1, −2).',
          expressions:`For (a), [v] = LT⁻¹, [a] = LT⁻² and [x] = L. The velocity power ${n('velocityPower')} gives L exponent (${n('velocityPower')} − 2) and T exponent (2 − ${n('velocityPower')}). For (b), the time power ${n('timePower')} gives T exponent (${n('timePower')} − 2); the factor 2 is dimensionless.`,
          drag:`Rearrange c = F/(rᵖvᑫ) for p = ${n('radiusPower')}, q = ${n('speedPower')}. Force has MLT⁻²; r has L and v has LT⁻¹. Subtract denominator powers: (1, 1 − p − q, −2 + q) = ${tuple(active.result)}.`,
          pressure:`Density contributes (1, −3, 0), gravity (0, 1, −2) and depth (0, 1, 0). For powers a = ${n('densityPower')}, b = ${n('gravityPower')}, c = ${n('depthPower')}, the sum (a, −3a + b + c, −2b) becomes ${tuple(active.result)}. Pressure requires (1, −1, −2).`
        };
        const clean=maths[item.model].replace('(Mᴬ)(Lᴮ)(LT⁻²)ᴰ','[m]ᵃ [ℓ]ᵇ [g]ᵈ');
        const trial=item.model==='expressions' && (selected.velocityPower!==2 || selected.timePower!==2)
          || item.model==='drag' && (selected.radiusPower!==1 || selected.speedPower!==1)
          || item.model==='pressure' && (selected.densityPower!==1 || selected.gravityPower!==1 || selected.depthPower!==1);
        if(trial){
          const symbol=byId('symbol');
          const ns='http://www.w3.org/1998/Math/MathML';
          const el=(name,...children)=>{
            const node=document.createElementNS(ns,name);
            node.append(...children);
            return node;
          };
          const m=x=>el('mi',x), op=x=>el('mo',x), number=x=>el('mn',x), row=(...x)=>el('mrow',...x);
          const raise=(base,k)=>{
            const v=n(k);
            const power=v.startsWith('−')?row(op('−'),number(v.slice(1))):number(v);
            return el('msup',base,power);
          };
          const exp=(x,k)=>raise(m(x),k);
          let spoken, equation;
          if(item.model==='expressions'){
            spoken='(a) v to the power '+n('velocityPower')+' divided by (a × x); (b) a × t to the power '+n('timePower')+' divided by 2.';
            equation=row(el('mtext','(a)'),el('mfrac',exp('v','velocityPower'),row(m('a'),m('x'))),
              op(','),el('mtext','(b)'),el('mfrac',row(m('a'),exp('t','timePower')),number('2')));
          }else if(item.model==='drag'){
            spoken='c equals F divided by (r to the power '+n('radiusPower')+' × v to the power '+n('speedPower')+').';
            equation=row(m('c'),op('='),el('mfrac',m('F'),row(exp('r','radiusPower'),exp('v','speedPower'))));
          }else{
            spoken='Trial right-hand side: rho to the power '+n('densityPower')+' × g to the power '+n('gravityPower')+' × h to the power '+n('depthPower')+'.';
            equation=row(exp('ρ','densityPower'),op('·'),exp('g','gravityPower'),op('·'),exp('h','depthPower'));
          }
          if(item.model==='pressure'){
            const substitution=byId('substitution');
            const describe='Trial right-hand-side dimensions: (M L to the power −3) to the power '+n('densityPower')
              +' × (L T to the power −2) to the power '+n('gravityPower')+' × L to the power '+n('depthPower')+'.';
            if(byId('text-mode').checked)substitution.textContent=describe;
            else{
              const base=(...pieces)=>row(op('['),...pieces,op(']'));
              const math=el('math',row(raise(base(m('M'),el('msup',m('L'),row(op('−'),number('3')))),'densityPower'),
                op('·'),raise(base(m('L'),el('msup',m('T'),row(op('−'),number('2')))),'gravityPower'),
                op('·'),raise(base(m('L')),'depthPower')));
              math.setAttribute('aria-label',describe);
              substitution.replaceChildren(math);
            }
          }
          if(byId('text-mode').checked)symbol.textContent=spoken;
          else{
            const math=el('math',equation);
            math.setAttribute('aria-label',spoken);
            symbol.replaceChildren(math);
          }
        }
        const steps=byId('intermediate');
        const methodStep=document.createElement('p');methodStep.textContent=clean;steps.prepend(methodStep);
        const compare=active.target?'Compare with the reference exponents; a match is necessary, not proof of the full law.':
          rows.length===2?'These are different expressions. Compare their exponents without treating them as physical points on a trajectory.':
          'Read the calculated SI base-unit powers. A negative exponent means that unit is in the denominator.';
        const lesson=item.model==='pendulum'?'Dimensions give the scaling and allow a dimensionless amplitude factor; they do not determine 2π or the small-angle approximation.':
          item.model==='expressions'?'All zero exponents mean dimensionless, not numerically equal to one.':
          item.model==='pressure'?'Dimensional consistency says nothing about pressure offsets, density variation or whether the hydrostatic assumptions hold.':
          item.model==='drag'?'The coefficient changes units if the assumed powers change; it is not automatically a dimensionless drag coefficient.':compare;
        text('observation',compare);text('interpretation',lesson);text('diagram-caption',basis);
        const diagram=byId('diagram');diagram.querySelector('.schematic').hidden=true;
        const g=byId('graph');g.toggleAttribute('hidden',false);
        const secondary=active.target??(rows.length===2?rows[1].result:null);
        const bound=Math.max(1,...active.result.map(Math.abs),...(secondary||[]).map(Math.abs));
        const x=v=>270+130*v/bound;
        const descriptor='Current '+tuple(active.result)+(secondary?'; '+(active.target?'target ':'second expression ')+tuple(secondary):'')+'. '+basis;
        g.replaceChildren(svg('title',{id:'chart-name'},'Dimension exponents'),
          svg('desc',{id:'chart-summary'},descriptor),
          svg('line',{x1:x(0),x2:x(0),y1:29,y2:169,stroke:'#8cabb2'}),
          svg('text',{x:270,y:21,'text-anchor':'middle'},'Signed exponents'),
          ...['Mass M','Length L','Time T'].flatMap((label,i)=>{
            const y=49+i*48, v=active.result[i], a=x(v), w=secondary?.[i], b=x(w??0);
            return [svg('text',{x:14,y:y+14},label),
              svg('line',{x1:x(0),x2:a,y1:y,y2:y,stroke:'#48ad9b','stroke-width':5}),
              svg('circle',{cx:a,cy:y,r:3.5,fill:'#48ad9b'}),
              svg('text',{x:a+(v<0?-8:8),y:y+4,'text-anchor':v<0?'end':'start'},String(v).replace('-','−')),
              ...(secondary?[svg('line',{x1:x(0),x2:b,y1:y+17,y2:y+17,stroke:'#b68026','stroke-width':3,'stroke-dasharray':'4 3'}),
                svg('rect',{x:b-3,y:y+14,width:6,height:6,fill:'#b68026'}),
                svg('text',{x:b+(w<0?-8:8),y:y+21,'text-anchor':w<0?'end':'start'},String(w).replace('-','−'))]:[])];
          }));
        text('plot-title','Dimension exponents');
        text('legend','Solid/circle: '+(rows.length===2?'expression (a)':'selected')+
          (secondary?' · dashed/square: '+(active.target?'reference':'expression (b)'):'')+'. Read signs about the shared zero line.');
      }
