    if (/^lab-phys11-u04-original-alt(?:15|24)$/.test(item.id)) {
      const unequal=Object.hasOwn(p,'force'), rB=unequal?p.otherRadius:p.r, mB=unequal?p.otherMass:p.m;
      const scale=64/Math.max(p.r,rB,p.lever??0), cx=104,cy=108;
      circle(cx,cy,73);line(cx-p.r*scale,cy,cx+rB*scale,cy,blue,'4 3');axis(cx,cy);
      if(p.m>0) circle(cx-p.r*scale,cy,6,gold,gold);
      if(mB>0) circle(cx+rB*scale,cy,6,teal,teal);
      text(cx-p.r*scale,cy+20,'A',12,ink,'middle');text(cx+rB*scale,cy-12,'B',12,ink,'middle');
      const torque=unequal?result(2):p.tau;
      if(unequal&&p.force>0){
        const y=cy+p.lever*scale;
        line(cx,cy,cx,y,gold,'3 3');
        path('M'+cx+' '+(y-8)+' h8 v8',gold);
        arrow(cx,y,44,0,teal);
        text(cx+48,y+4,'F',13,teal);
      } else if (!unequal&&torque>0) {
        path('M76 56 A61 61 0 0 0 47 90',gold);arrow(47,90,-4,13,gold);
      }
      labels(['A: '+f(p.m)+' kg at '+f(p.r)+' m','B: '+f(mB)+' kg at '+f(rB)+' m',
        unequal?'Lever: '+f(p.lever)+' m; F = '+f(p.force)+' N':'Net torque: '+f(torque)+' N·m',
        'α ≈ '+f(result(1))+' rad/s²'],200,54);
      text(cx,195,'Top view · fixed axis ⊙',12,ink,'middle');
      note='Small masses are treated as point loads. Distances from the central axis use one scale; marker sizes and any force arrow are schematic. '+
        (torque===0?'Zero drive: no torque arrow and zero angular acceleration.':unequal?
          'The tangential force shown at the separate lever is perpendicular to it. The illustrated positive torque is anticlockwise viewed from above.':
          'The curved arrow shows the selected positive direction of net torque, anticlockwise viewed from above.');
      desc.textContent=note+' '+item.inputs.map(x=>x.label+' '+f(p[x.id])+' '+x.unit).join('; ')+'.';
      return note;
    }
