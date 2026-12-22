"""Apply exact presentation-only Unit 6 variant changes to the private baseline."""
from hashlib import sha256
from pathlib import Path
import sys

BASE="08c378308b5c8b3a5390bb8944ea732ae24cea3f7312e62d8c4bca42bc976f22"
src=Path(sys.argv[1]).read_bytes()
assert sha256(src).hexdigest()==BASE,"Expected exact accepted Unit 6 primary private candidate"
original=src.decode()
s=original
def change(old,new):
    global s
    assert s.count(old)==1,old
    s=s.replace(old,new)

change("  const out = (equation,steps,results,graph) => ({equation,steps:[steps],results,graph});",
"""  const out = (equation,steps,results,graph,interpretation) => ({equation,steps,results,graph:{...graph,interpretation}});
  // Numerical display only: the accepted solvers and graph domains remain unchanged.
  const p = (x,unit) => '('+v(x,unit)+')';
  const gravity = p(g,'m/s²');
  const litres = ' × (0.001 m³/L)';
  const millimetres = ' × (0.001 m/mm)';
  const centimetres = ' × (0.01 m/cm)';
  const kpaToPa = ' × (1,000 Pa/kPa)';
  const paToKpa = ' ÷ (1,000 Pa/kPa)';
  const mToMm = ' × (1,000 mm/m)';""")
changes=[
# variant id, original explanatory string(s), worked replacement, original graph terminator, replacement.
('immersed-cylinder',
"'Convert both dimensions from centimetres to metres before calculating cylinder volume.'",
"""[
        'Convert the dimensions: d = '+p(x.diameter,'cm')+centimetres+' = '+v(x.diameter*.01,'m')+'; L = '+p(x.length,'cm')+centimetres+' = '+v(x.length*.01,'m')+'.',
        'For a fully immersed cylinder, the displaced volume equals its whole volume: V = π['+p(x.diameter*.01,'m')+'/2]²'+p(x.length*.01,'m')+' ≈ '+v(volume,'m³')+'.',
        'Use the liquid density and g = 9.81 m/s²: Fᵦ = '+p(x.liquid,'kg/m³')+gravity+p(volume,'m³')+' ≈ '+v(b,'N')+' upward. This is upthrust, not the cylinder weight.'
      ]""",
"curve('Cylinder length (cm)','Upthrust (N)',x.length,1,50,L=>force(x.liquid,circular(x.diameter*10)*L/100)));",
"""curve('Cylinder length (cm)','Upthrust (N)',x.length,1,50,L=>force(x.liquid,circular(x.diameter*10)*L/100)),
        'At fixed diameter and liquid density, upthrust is proportional to length. The marker at '+v(x.length,'cm')+' gives '+v(b,'N')+' upward. Only wholly immersed states follow this line.');"""),
('weight-from-upthrust',
"'Match upthrust to displaced-liquid weight; then reuse the volume with the solid density.'",
"""[
        'The measured '+v(x.force,'N')+' is the buoyant force, not the string tension. For full immersion use the liquid density to find the solid volume.',
        'V = Fᵦ/(ρ_liquid g) = '+p(x.force,'N')+'/['+p(x.liquid,'kg/m³')+gravity+'] ≈ '+v(vol,'m³')+'.',
        'Use the solid density in the second step: W = '+p(x.solid,'kg/m³')+p(vol,'m³')+gravity+' ≈ '+v(force(x.solid,vol),'N')+' downward, neglecting air upthrust.'
      ]""",
"curve('Measured upthrust (N)','Solid weight (N)',x.force,0,80,b=>b*x.solid/x.liquid));",
"""curve('Measured upthrust (N)','Solid weight (N)',x.force,0,80,b=>b*x.solid/x.liquid),
        'With both densities fixed, the line has slope ρ_solid/ρ_liquid ≈ '+fmt(x.solid/x.liquid)+'. The marker pairs the measured '+v(x.force,'N')+' upthrust with the inferred '+v(force(x.solid,vol),'N')+' weight.');"""),
('gas-payload',
"'First calculate lift and gas weight separately. Divide the lift margin by g only to express payload mass.'",
"""[
        'Calculate the weight of displaced air: Fᵦ = '+p(x.air,'kg/m³')+gravity+p(x.volume,'m³')+' ≈ '+v(b,'N')+' upward.',
        'Subtract the weight of the lifting gas and of the empty structure: W_gas = '+p(x.gas,'kg/m³')+gravity+p(x.volume,'m³')+' ≈ '+v(gas,'N')+'; W_structure = '+p(x.structure,'kg')+gravity+' ≈ '+v(x.structure*g,'N')+'.',
        'Unloaded lift margin = '+p(b,'N')+' − '+p(gas,'N')+' − '+p(x.structure*g,'N')+' ≈ '+v(net,'N')+'.',
        net<0?'A negative margin means the unloaded envelope cannot lift statically; there is no supported payload.'
          :net===0?'A zero margin means the unloaded envelope is neutral; the available payload is 0 kg.'
          :'Convert the positive lift margin into the limiting mass: '+p(net,'N')+'/'+gravity+' ≈ '+v(net/g,'kg')+'. This neglects drag and assumes static balance.'
      ]""",
"curve('Envelope volume (m³)','Excess upward force (N)',x.volume,1,180,margin));",
"""curve('Envelope volume (m³)','Excess upward force (N)',x.volume,1,180,margin),
        'Hold both densities and the structure mass fixed. The margin changes by '+v((x.air-x.gas)*g,'N/m³')+' per extra cubic metre; points below zero cannot lift statically. The marker at '+v(x.volume,'m³')+' shows '+v(net,'N')+'.');"""),
('branch-speed',
"'Use the prescribed flow share; convert L/s to m³/s and mm to m before dividing.'",
"""[
        'Convert the prescribed percentage to a fraction: f = '+fmt(x.share)+'/100 = '+fmt(x.share/100)+'. Thus q_branch = '+fmt(x.share/100)+p(x.flow,'L/s')+' = '+v(q,'L/s')+'; all other flow is '+p(x.flow,'L/s')+' − '+p(q,'L/s')+' = '+v(x.flow-q,'L/s')+'.',
        'Convert q_branch: '+p(q,'L/s')+litres+' = '+v(q*.001,'m³/s')+'. Convert the bore: '+p(x.bore,'mm')+millimetres+' = '+v(x.bore*.001,'m')+'.',
        'Use the circular area A = π['+p(x.bore*.001,'m')+'/2]² ≈ '+v(circular(x.bore),'m²')+'. So v_branch = '+p(q*.001,'m³/s')+'/'+p(circular(x.bore),'m²')+' ≈ '+v(speed,'m/s')+'.'
      ]""",
"curve('Branch bore (mm)','Branch speed (m/s)',x.bore,minimumBore,160,d=>boreSpeed(q,d)));",
"""curve('Branch bore (mm)','Branch speed (m/s)',x.bore,minimumBore,160,d=>boreSpeed(q,d)),
        'At the prescribed branch flow '+v(q,'L/s')+', speed varies as 1/d²; it does not predict a new allocation. The marker is '+v(x.bore,'mm')+' and '+v(speed,'m/s')+'. Smaller bores beyond the 8 m/s teaching limit are omitted.');"""),
('channel-depth',
"'Compare mean speeds at known depths and fixed width and discharge. A shallower reach is faster only under the stated comparison.'",
"""[
        'Use the same measured Q = '+v(x.discharge,'m³/s')+' in both reaches. Areas are A_A = '+p(x.width,'m')+p(x.depthA,'m')+' = '+v(x.width*x.depthA,'m²')+' and A_B = '+p(x.width,'m')+p(x.depthB,'m')+' = '+v(x.width*x.depthB,'m²')+'.',
        'Reach A: v_A = '+p(x.discharge,'m³/s')+'/'+p(x.width*x.depthA,'m²')+' ≈ '+v(x.discharge/(x.width*x.depthA),'m/s')+'.',
        'Reach B: v_B = '+p(x.discharge,'m³/s')+'/'+p(x.width*x.depthB,'m²')+' ≈ '+v(x.discharge/(x.width*x.depthB),'m/s')+'. These are cross-sectional means, not surface speeds.'
      ]""",
"curve('Water depth (m)','Mean speed (m/s)',x.depthB,Math.max(.05,Math.min(minDepth,x.depthB)),2,d=>x.discharge/(x.width*d)));",
"""curve('Water depth (m)','Mean speed (m/s)',x.depthB,Math.max(.05,Math.min(minDepth,x.depthB)),2,d=>x.discharge/(x.width*d)),
        'At fixed width and volume flow, mean speed falls as 1/depth; the marker is reach B at '+v(x.depthB,'m')+'. Changing channel width, roughness or slope is outside this particular comparison.');"""),
('panel-force',
"'The shared reference cancels: Δp = ('+fmt(x.front)+' − '+fmt(x.back)+') × 1000 = '+v(1000*d,'Pa')+'. Multiply by '+v(x.area,'m²')+'. Positive force acts from front toward back.'",
"""[
        'Both gauges have the same reference. Compute their signed difference: Δp = '+p(x.front,'kPa')+' − '+p(x.back,'kPa')+' = '+v(d,'kPa')+'.',
        'Convert the difference, not the area: '+p(d,'kPa')+kpaToPa+' = '+v(1000*d,'Pa')+'.',
        'Multiply the signed pressure difference by the equal area of each face: F_net = '+p(1000*d,'N/m²')+p(x.area,'m²')+' ≈ '+v(net,'N')+'. '+(net===0?'Equal face pressures give no net force.':net>0?'The net pressure force acts from front toward back.':'The net pressure force acts from back toward front.')
      ]""",
"curve('Front-face gauge pressure (kPa)','Signed resultant force (N)',x.front,-10,20,p=>1000*(p-x.back)*x.area));",
"""curve('Front-face gauge pressure (kPa)','Signed resultant force (N)',x.front,-10,20,p=>1000*(p-x.back)*x.area),
        'With the back pressure fixed at '+v(x.back,'kPa')+', the line crosses zero when the front pressure equals it. The sign above or below zero gives the force direction; the marker shows '+v(net,'N')+'.');"""),
('inverse-stokes',
"'Use m/s in the force balance. Then check the diameter-based Reynolds number from the same radius.'",
"""[
        'Terminal speed is '+p(x.speed,'mm/s')+millimetres+' = '+v(x.speed*.001,'m/s')+'. The solid–liquid contrast is '+p(x.solid,'kg/m³')+' − '+p(x.liquid,'kg/m³')+' = '+v(contrast,'kg/m³')+'.',
        'At terminal speed, the submerged weight minus buoyancy balances Stokes drag. Substitute into r²: 9'+p(x.viscosity,'Pa·s')+p(x.speed*.001,'m/s')+' / [2'+gravity+p(contrast,'kg/m³')+'] ≈ '+v(r*r,'m²')+'. The positive square root is '+v(r,'m')+';'+mToMm+' gives '+v(r*1000,'mm')+', so 2r ≈ '+v(2*r*1000,'mm')+'.',
        'Check diameter-based Re = '+p(x.liquid,'kg/m³')+p(2*r,'m')+p(x.speed*.001,'m/s')+'/'+p(x.viscosity,'Pa·s')+' ≈ '+fmt(Re)+' (dimensionless), at or below the model limit 0.10.'
      ]""",
"curve('Terminal speed (mm/s)','Radius within model limit (mm)',x.speed,0,maxV,s=>1000*radius(s)));",
"""curve('Terminal speed (mm/s)','Radius within model limit (mm)',x.speed,0,maxV,s=>1000*radius(s)),
        'At fixed densities and viscosity, inferred radius is proportional to the square root of terminal speed. This is an inference, not a trajectory. The algebraic zero-speed origin is a limiting point, not measured input; high-Re points are withheld.');"""),
('equal-pressure-head',
"'Cancel the equal static pressures. Check that the squared speed is nonnegative. The zero-speed end is an ideal energy limit, not proof of a finite-throughput state.'",
"""[
        'The equal static pressures cancel along this ideal streamline. Use upward-positive rise Δz = '+v(x.rise,'m')+' and g = 9.81 m/s².',
        'v_B² = '+p(x.va,'m/s')+'² − 2'+gravity+p(x.rise,'m')+' ≈ '+v(vb*vb,'m²/s²')+'. The nonnegative square root gives v_B ≈ '+v(vb,'m/s')+'.',
        'As an inverse check, ['+p(x.va,'m/s')+'² − '+p(vb,'m/s')+'²] / [2'+gravity+'] ≈ '+v((x.va*x.va-vb*vb)/(2*g),'m')+'. The zero-speed limit does not establish a finite steady flow.'
      ]""",
"curve('Elevation change, B − A (m)','Downstream speed (m/s)',x.rise,-2,vmax,speed));",
"""curve('Elevation change, B − A (m)','Downstream speed (m/s)',x.rise,-2,vmax,speed),
        'A larger upward rise uses more of the same incoming kinetic head and lowers v_B at equal pressure. The marker pairs '+v(x.rise,'m')+' with '+v(vb,'m/s')+'; the curve stops at the available head or at the stated control limit.');"""),
('two-bore-pressure',
"'Calculate both mean speeds from the same discharge before using the signed Bernoulli terms.'",
"""[
        'Convert the common flow: '+p(x.flow,'L/s')+litres+' = '+v(x.flow*.001,'m³/s')+'. Bore A = '+p(x.a,'mm')+millimetres+' = '+v(x.a*.001,'m')+'; bore B = '+p(x.b,'mm')+millimetres+' = '+v(x.b*.001,'m')+'.',
        'Areas π(d/2)² are '+v(circular(x.a),'m²')+' and '+v(circular(x.b),'m²')+'. Divide the same SI flow by each area: '+p(x.flow*.001,'m³/s')+'/'+p(circular(x.a),'m²')+' ≈ '+v(va,'m/s')+'; '+p(x.flow*.001,'m³/s')+'/'+p(circular(x.b),'m²')+' ≈ '+v(vb,'m/s')+'.',
        'Signed energy term S = ['+p(vb,'m/s')+'² − '+p(va,'m/s')+'²]/2 + '+gravity+p(x.rise,'m')+' ≈ '+v(streamTerm(va,vb,x.rise),'m²/s²')+'.',
        'Then p_B − p_A = −'+p(x.liquid,'kg/m³')+p(streamTerm(va,vb,x.rise),'m²/s²')+' ≈ '+v(1000*pressure(va,vb),'Pa')+';'+paToKpa+' ≈ '+v(pressure(va,vb),'kPa')+'. The sign identifies the higher-pressure section, not the direction of flow.'
      ]""",
"curve('Common volume flow (L/s)','Pressure change, B − A (kPa)',x.flow,.1,Math.max(x.flow,maxFlow),q=>pressure(boreSpeed(q,x.a),boreSpeed(q,x.b))));",
"""curve('Common volume flow (L/s)','Pressure change, B − A (kPa)',x.flow,.1,Math.max(x.flow,maxFlow),q=>pressure(boreSpeed(q,x.a),boreSpeed(q,x.b))),
        'At fixed bores, density and rise, both speeds scale with flow; their kinetic-pressure contribution scales with flow squared. Equal bores give a flat line. The graph reports a signed pressure difference, not absolute pressure or real losses.');"""),
('inverse-density',
"'Convert to absolute, then subtract: Δp = ('+fmt(A)+' − '+fmt(B)+') × 1000 = '+v(d,'Pa')+'. Divide by the signed speed-and-height term '+v(S,'m²/s²')+'. Never take absolute values to hide an opposing sign.'",
"""[
        'Apply each absolute reference separately: p_A,abs = '+p(x.pa,'kPa')+' + '+p(x.refA,'kPa')+' = '+v(A,'kPa absolute')+'; p_B,abs = '+p(x.pb,'kPa')+' + '+p(x.refB,'kPa')+' = '+v(B,'kPa absolute')+'.',
        'Form A minus B before converting: Δp = ['+p(A,'kPa')+' − '+p(B,'kPa')+']'+kpaToPa+' ≈ '+v(d,'Pa')+'.',
        'Form the signed speed-and-height term: S = ['+p(x.vb,'m/s')+'² − '+p(x.va,'m/s')+'²]/2 + '+gravity+p(x.rise,'m')+' ≈ '+v(S,'m²/s²')+'.',
        'Infer ρ = '+p(d,'Pa')+'/'+p(S,'m²/s²')+' ≈ '+v(rho,'kg/m³')+'. Do not erase inconsistent signs by taking absolute values. Near-zero terms are held out by the teaching-model guards.'
      ]""",
"curve('Density (kg/m³)','Predicted pressure A − B (kPa)',rho,Math.min(from,rho),to,r=>r*S/1000));",
"""curve('Density (kg/m³)','Predicted pressure A − B (kPa)',rho,Math.min(from,rho),to,r=>r*S/1000),
        'At the measured speeds and elevation change, the forward model predicts a linear signed pressure difference proportional to density (slope S/1,000 when pressure is plotted in kPa). The marker at '+v(rho,'kg/m³')+' returns the measured '+v(d/1000,'kPa')+' difference. This is an inferred density under the stated model, not independent confirmation of it.');"""),
('paired-streams',
"'Apply one balance to each path. The static difference is ½ × '+fmt(x.density)+' × ('+fmt(x.fast)+'² − '+fmt(x.slow)+'²) = '+v(pressure(x.fast),'Pa')+'. Multiply by '+v(x.area,'m²')+'. Positive force acts from the first side toward the second.'",
"""[
        'Subtract two level-stream Bernoulli balances with the same upstream total pressure. The signed speed-square difference is '+p(x.fast,'m/s')+'² − '+p(x.slow,'m/s')+'² = '+v(x.fast**2-x.slow**2,'m²/s²')+'.',
        'Then p_first − p_second = ½'+p(x.density,'kg/m³')+p(x.fast**2-x.slow**2,'m²/s²')+' ≈ '+v(pressure(x.fast),'Pa')+'.',
        'Use equal exposed areas: F = '+p(pressure(x.fast),'N/m²')+p(x.area,'m²')+' ≈ '+v(pressure(x.fast)*x.area,'N')+'. '+(x.fast===x.slow?'Equal speeds give zero load in this model.':x.fast>x.slow?'The net load points from the first side toward the second.':'The net load points from the second side toward the first.')
      ]""",
"curve('Second stream speed (m/s)','First − second static pressure (Pa)',x.fast,0,16,pressure));",
"""curve('Second stream speed (m/s)','First − second static pressure (Pa)',x.fast,0,16,pressure),
        'With the first speed fixed at '+v(x.slow,'m/s')+', equal speeds give zero static difference. A larger second speed gives a positive difference. This graph does not imply a general aerodynamic force law.');"""),
]
for key,old_steps,steps,old_graph,graph in changes:
    assert s.count("'"+key+"':spec(")==1
    change(old_steps,steps)
    change(old_graph,graph)

# Preserve actual panel structure while making the authored graph interpretation
# available both on-screen and as an equivalent SVG accessible description.
change("!asText(data.graph?.xLabel) || !asText(data.graph?.yLabel) ||",
       "!asText(data.graph?.xLabel) || !asText(data.graph?.yLabel) || !asText(data.graph?.interpretation) ||")
change("'The curve shows calculated values. The circle marks the selected result. Values are provided in the following table.'",
       "graph.interpretation+' The circle marks the selected result. Numerical points are provided in the following table.'")
change("    figure.append(art,caption,alternate);",
"""    const interpretation=el('p',graph.interpretation);
    interpretation.className='unit6-graph-interpretation';
    caption.append(interpretation);
    figure.append(art,caption,alternate);""")
s=s.replace("';'+mToMm+", "'; convert metres to millimetres:'+mToMm+")
Path('unit6-models.variants.js').write_text(s,encoding='utf-8')
