      if(/^lab-phys11-u01-(?:as01|np01|np06|np07)$/.test(item.id)){
        const N=x=>new Intl.NumberFormat('en-US',{maximumFractionDigits:4}).format(x);
        const E=x=>'10'+superscript(x);
        const estimated={
          computer:[
            N(selected.days)+' d × 24 h/d × 3,600 s/h = '+N(state.left)+' s.',
            N(state.left)+' s ÷ ('+E(selected.intervalPower)+' s/operation) = '+scientific(state.result)+' operations.',
            'Assumes uninterrupted operation at a constant time per operation. This estimates throughput from the supplied model; it is not a hardware benchmark.'
          ],
          heartbeat:[
            N(selected.years)+' yr × 365 d/yr × 86,400 s/d = '+N(state.left)+' s.',
            N(state.left)+' s × '+N(selected.rate)+' beats/s = '+scientific(state.result)+' beats.',
            'Uses 365 days per year and a constant average rate; the instantaneous rate varies. This is not a prediction for a particular person.'
          ],
          proton:[
            E(selected.samplePower)+' kg ÷ '+E(selected.referencePower)+' kg: the kg units cancel.',
            'Subtract exponents: '+selected.samplePower+' − ('+selected.referencePower+') = '+(selected.samplePower-selected.referencePower)+', so the ratio is '+E(selected.samplePower-selected.referencePower)+'.',
            'The ratio gives proton-mass equivalents at the stated comparison mass, not the actual number of protons in a bacterium. Chemical composition would be needed to infer a particle count.'
          ],
          solar:[
            E(selected.solarPower)+' km ÷ '+E(selected.particlePower)+' km: the km units cancel.',
            'Subtract exponents: '+selected.solarPower+' − ('+selected.particlePower+') = '+(selected.solarPower-selected.particlePower)+', so the diameter ratio is '+E(selected.solarPower-selected.particlePower)+'.',
            'The supplied comparison is labelled a proton diameter, not a hydrogen-atom diameter. It cannot answer how many hydrogen atoms span the Sun; use an atom diameter and a justified solar diameter for that different estimate.'
          ]
        }[item.model];
        byId('intermediate').replaceChildren(...estimated.slice(0,2).map(value=>{
          const step=document.createElement('p'); step.textContent=value; return step;
        }));
        text('interpretation',estimated[2]);
        if(item.model==='solar'||item.model==='proton')text('source-comparison','Printed reference (not validated as a literal count): '+item.source.printedReference);
        text('plot-title','Estimate on a logarithmic scale');
        text('observation','Selected estimate '+scientific(state.result)+'; nearest decade '+E(state.order)+'. '+
          'A logarithmic midpoint is √10 times the lower decade (about 3.16 times).');
      }
