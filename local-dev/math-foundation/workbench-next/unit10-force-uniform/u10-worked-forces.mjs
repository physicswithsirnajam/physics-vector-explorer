/* Render data for original Learn and current Explore. No assessment mapping or held source material. */
import {K,ELEM,G,planarForce,ionPair,uniform} from './u10-models.mjs';
const superDigits='⁰¹²³⁴⁵⁶⁷⁸⁹';
const f=x=>x===0?'0':Math.abs(x)>=1e6||Math.abs(x)<1e-4?x.toExponential(5).replace(/e([+-]?\d+)/,(_,e)=>' × 10'+String(Number(e)).replace(/-/g,'⁻').replace(/\d/g,d=>superDigits[d])):Number(x.toPrecision(6)).toString();
const v=(x,u)=>f(x)+' '+u;
const xy=(x,y)=>'('+f(x)+', '+f(y)+')';
export function workedForce(lab,mode,d){
 if(lab==='force'&&mode==='planar'){
  const sources=[{q:d.q1,x:d.x1,y:d.y1},{q:d.q2,x:d.x2,y:d.y2}];
  const s=planarForce(d.q,d.x,d.y,sources),q=d.q*1e-9;
  const legs=sources.map((a,i)=>{const dx=(d.x-a.x)*.01,dy=(d.y-a.y)*.01,r=s.terms[i].r;return {dx,dy,r,ux:a.q===0?0:dx/r,uy:a.q===0?0:dy/r,F:a.q===0?0:K*a.q*1e-9*q/r**2};});
  return {
   given:['Marker q = '+v(d.q,'nC')+' at '+xy(d.x,d.y)+' cm.',...sources.map((a,i)=>'Post '+(i?'B':'A')+': Q = '+v(a.q,'nC')+' at '+xy(a.x,a.y)+' cm.'),'k = '+v(K,'N·m²/C²')+' (vacuum).'],
   required:['Find each force component, then the resultant magnitude and direction from +x.'],
   formula:['For each post, the displacement vector Δr = r_marker − r_post, r = √(Δx² + Δy²), and F = (kQq/r²)(Δr/r).','Add x components and y components separately; |F| = √(Fₓ² + Fᵧ²). Determine the direction from both signs.'],
   conversions:['1 nC = 10⁻⁹ C; 1 cm = 0.01 m. k = '+v(K,'N·m²/C²')+'.','Marker charge = '+v(q,'C')+'; posts A and B = '+v(d.q1*1e-9,'C')+' and '+v(d.q2*1e-9,'C')+'.'],
   substitution:legs.flatMap((a,i)=>sources[i].q===0?[(i?'B':'A')+': source charge is zero; its force contribution is zero without evaluating the point-source expression.']:[(i?'B':'A')+': Δr = '+xy(a.dx,a.dy)+' m; r = √[('+f(a.dx)+')² + ('+f(a.dy)+')²] m = '+v(a.r,'m')+'.','Signed factor for '+(i?'B':'A')+': ('+f(K)+')('+f(sources[i].q*1e-9)+')('+f(q)+')/('+f(a.r)+')² = '+v(a.F,'N')+'.']),
   intermediate:legs.map((a,i)=>sources[i].q===0?(i?'B':'A')+': components (0, 0) μN.':(i?'B':'A')+': multiply '+v(a.F,'N')+' by '+xy(a.ux,a.uy)+' to obtain '+xy(s.terms[i].Fx*1e6,s.terms[i].Fy*1e6)+' μN.').concat(['Add the pairs to get '+xy(s.Fx*1e6,s.Fy*1e6)+' μN.']),
   answers:['Resultant components '+xy(s.Fx*1e6,s.Fy*1e6)+' μN; magnitude ≈ '+v(s.magnitude*1e6,'μN')+'.',s.angle===null?'Direction is undefined at zero force.':'Direction ≈ '+v(s.angle,'°')+' from +x (counterclockwise positive).'],
   interpretation:['A positive product Qq means repulsion; a negative product means attraction. The contributions combine as vectors, not by adding magnitudes.']};
 }
 if(lab==='force'&&mode==='pair'){
  const o=ionPair(d.l,d.r,d.d),ql=d.l*ELEM,qr=d.r*ELEM,m=d.d*1e-9;
  return {given:['Left and right charges: '+f(d.l)+'e and '+f(d.r)+'e; separation '+v(d.d,'nm')+'.','e = '+v(ELEM,'C')+'; k = '+v(K,'N·m²/C²')+' (vacuum).'],
  required:['Find the magnitude and direction of the force on the right charge.'],
  formula:['Fₓ = kQ_left Q_right/r²; +x points from left to right.'],
  conversions:['e = '+v(ELEM,'C')+' and 1 nm = 10⁻⁹ m. Thus Q_left = '+v(ql,'C')+', Q_right = '+v(qr,'C')+', r = '+v(m,'m')+'.'],
  substitution:['Fₓ = ('+f(K)+')('+f(ql)+')('+f(qr)+')/('+f(m)+')² N.'],
  intermediate:['Charge product = '+v(ql*qr,'C²')+'; r² = '+v(m*m,'m²')+'.'],
  answers:['Fₓ ≈ '+v(o.signed,'N')+'; |F| ≈ '+v(o.magnitude,'N')+'; '+o.relation+'.'],
  interpretation:[(o.signed<0?'The right charge is pulled left.':o.signed>0?'The right charge is pushed right.':'Zero charge product produces no force.')+' The graph plots a magnitude, not signed force. These are ideal isolated charges, not a model of an atom’s binding.']};
 }
 if(lab==='uniform'&&['balance','work'].includes(mode)){
  const o=uniform(d.mass,d.q,d.gap,d.lo,d.hi,d.a,d.b),mass=d.mass*1e-9,q=d.q*1e-12,D=d.gap*.01,a=d.a*.01,b=d.b*.01,work=mode==='work';
  return {given:['Bottom and top plate voltages: '+v(d.lo,'V')+' and '+v(d.hi,'V')+'; plate gap '+v(d.gap,'cm')+'.','Probe mass '+v(d.mass,'μg')+' and charge '+v(d.q,'pC')+'; take upward positive and g = '+v(G,'m/s²')+'.','Initial and final heights: '+v(d.a,'cm')+' and '+v(d.b,'cm')+'.'+(work?'':' These are reference positions for the readout; force balance does not depend on them in the uniform field.')],
  required:[work?'Find ΔV, work by the electric field and work by gravity.':'Find the field and net force. Determine the charge required for balance at this mass and the mass that the given charge can support.'],
  formula:['Eᵧ = −(V_top − V_bottom)/D; F_e = qEᵧ; F_g = −mg.',work?'For Δz = z₂ − z₁, ΔV = −EᵧΔz, W_e = −qΔV, and W_g = −mgΔz.':'For zero acceleration, qEᵧ − mg = 0. Hence q_bal = mg/Eᵧ when Eᵧ ≠ 0, and m_bal = qEᵧ/g only for upward electric force.'],
  conversions:['1 cm = 0.01 m, 1 μg = 10⁻⁹ kg, 1 pC = 10⁻¹² C. D = '+v(D,'m')+', m = '+v(mass,'kg')+', q = '+v(q,'C')+'; g = '+v(G,'m/s²')+'.',...(work?['z₁ = '+v(a,'m')+', z₂ = '+v(b,'m')+'.']:[])],
  substitution:['Eᵧ = −[('+f(d.hi)+') − ('+f(d.lo)+')]/('+f(D)+') = '+v(o.E,'V/m')+' (same units as N/C).',work?'ΔV = −('+f(o.E)+')('+f(b-a)+') = '+v(o.dV,'V')+'.':'F_e = ('+f(q)+')('+f(o.E)+'); mg = ('+f(mass)+')('+f(G)+').'],
  intermediate:work?['Δz = '+v(b-a,'m')+'; V₁ = '+v(o.V1,'V')+' and V₂ = '+v(o.V2,'V')+'.','W_e = −('+f(q)+')('+f(o.dV)+') J; W_g = −('+f(o.weight)+')('+f(b-a)+') J.']:['F_e = '+v(o.electric,'N')+' and weight magnitude = '+v(o.weight,'N')+'.','F_net = ('+f(o.electric)+') − ('+f(o.weight)+') N = '+v(o.net,'N')+'.',o.qBalanceC===null?'Eᵧ is zero: no finite charge balances a positive weight.':'q_bal = ('+f(o.weight)+' N)/('+f(o.E)+' N/C) = '+v(o.qBalanceC,'C')+'.',o.massBalanceKg===null?'A non-upward electric force cannot support a positive mass.':'m_bal = ('+f(o.electric)+' N)/('+f(G)+' m/s²) = '+v(o.massBalanceKg,'kg')+'.','a = F_net/m = ('+f(o.net)+' N)/('+f(mass)+' kg) = '+v(o.acceleration,'m/s²')+'.'],
  answers:work?['Potential change ≈ '+v(o.dV,'V')+'.','Electric work ≈ '+v(o.electricWork,'J')+'; gravitational work ≈ '+v(o.gravityWork,'J')+'.']:['Net force ≈ '+v(o.net,'N')+'; acceleration ≈ '+v(o.acceleration,'m/s²')+'.',o.qBalanceC===null?'No balancing charge at zero field.':'Balancing charge for this mass ≈ '+v(o.qBalanceC*1e12,'pC')+'.',o.massBalanceKg===null?'The given charge supports no positive mass.':'Supported mass for the given charge ≈ '+v(o.massBalanceKg*1e9,'μg')+'.'],
  interpretation:[work?(b===a?'No displacement: both work terms and the potential change are zero.':(b>a?'The probe moves upward. ':'The probe moves downward. ')+(o.electricWork>0?'The electric field does positive work.':o.electricWork<0?'The electric field does negative work.':'The electric field does zero work.')+(o.gravityWork<0?' Gravity does negative work.':' Gravity does positive work.'))+' Work by an external agent is not included.':(o.electric>0?'The electric force points upward.':o.electric<0?'The electric force points downward.':'The electric force is zero.')+' Balance means zero net vertical force, not stable trapping.']};
 }
 return null;
}
