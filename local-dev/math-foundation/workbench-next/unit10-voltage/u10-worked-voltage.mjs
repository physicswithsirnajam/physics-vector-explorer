import {K,axisAt,potentialZeros,inverseSingleCharge,radial,chargeFromField} from './u10-models.mjs';

const x=(v)=>v===0?'0':Math.abs(v)<.001||Math.abs(v)>=10000?v.toExponential(4).replace('e+','e'):Number(v.toPrecision(5)).toString();
const v=(n,u)=>x(n)+' '+u;
const k='k = 8.987 551 7923 × 10⁹ N·m²/C² (vacuum).';
const arrow=n=>n>0?'right':n<0?'left':'neither direction';
const radialDirection=n=>n>0?'outward':n<0?'inward':'zero';
const less=(n,scale)=>Math.abs(n)<=8*Number.EPSILON*scale?0:n;
const both=(x,y)=>Math.abs(x)+Math.abs(y);
const place=(n)=>n===null?'no finite root':v(n,'cm');
function axial(d){
 const l=d.left*1e-9,r=d.right*1e-9,s=d.gap*.01,p=d.probe*.01;
 const dl=p,dr=p-s,RL=Math.abs(dl),RR=Math.abs(dr);
 const a=axisAt(d.left,d.right,d.gap,d.probe),[L,R]=a.parts,z=potentialZeros(d.left,d.right,d.gap);
 const V=less(a.V,both(L.V,R.V));
 const leftTerm=l===0?'Qₗ is zero: left voltage and field contributions are both 0; there is no point source at xₗ.':
   'Vₗ = k × ('+v(l,'C')+') ÷ ('+v(RL,'m')+'); Eₓ,ₗ = k × ('+v(l,'C')+') × ('+Math.sign(dl)+') ÷ ('+v(RL,'m')+')².';
 const rightTerm=r===0?'Qᵣ is zero: right voltage and field contributions are both 0; there is no point source at xᵣ.':
   'Vᵣ = k × ('+v(r,'C')+') ÷ ('+v(RR,'m')+'); Eₓ,ᵣ = k × ('+v(r,'C')+') × ('+Math.sign(dr)+') ÷ ('+v(RR,'m')+')².';
 const rootFormula=z.all?'With no charges, V is zero everywhere.':z.between===null?
   'One nonzero charge cannot cancel itself. Like-sign contributions also cannot cancel at a finite point.':
   'For unlike charges solve |Qₗ|/rₗ = |Qᵣ|/rᵣ. Between the sources use x₀ = d|Qₗ|/(|Qₗ| + |Qᵣ|); outside, test x₀ = dQₗ/(Qₗ + Qᵣ) only when the net charge is nonzero.';
 const roots=z.all?'There are infinitely many zeros: every rail position.':
   z.between===null?'There is no finite voltage-zero root for these source settings.':
   'Interior x₀ = ('+v(d.gap,'cm')+') × '+x(Math.abs(d.left))+' / ('+x(Math.abs(d.left))+' + '+x(Math.abs(d.right))+') ≈ '+v(z.between,'cm')+'. '+
     (z.outside===null?'Equal and opposite charges have no finite exterior zero (the exterior expression would divide by zero).':
      'Exterior x₀ = ('+v(d.gap,'cm')+') × ('+x(d.left)+') / ('+x(d.left)+' + ('+x(d.right)+')) ≈ '+v(z.outside,'cm')+', '+(z.outside<0?'left of both charges.':'right of both charges.')) ;
 const rootText=z.all?'V = 0 at every rail position.':'Interior zero: '+place(z.between)+'. Exterior zero: '+place(z.outside)+'.';
 const rule=z.all?'With both sources absent, the potential and field are zero throughout the model.':
   z.between===null?'A finite potential zero is not implied by any field-direction change. The chosen source configuration does not provide opposite scalar contributions to cancel.':
   'At the interior voltage zero the fields of the unlike charges point together toward the negative charge ('+(l>0?'right':'left')+'), rather than cancelling.';
 return {
 given:[`Qₗ = ${v(d.left,'nC')} at xₗ = 0 cm; Qᵣ = ${v(d.right,'nC')} at xᵣ = ${v(d.gap,'cm')}.`,`Probe x = ${v(d.probe,'cm')}; V = 0 at infinity.`,k],
 required:['Find the contributions to voltage and signed field, the net voltage and field at the probe, and the finite positions where V = 0.'],
 formula:['Δxᵢ = x − xᵢ, rᵢ = |Δxᵢ|. Vᵢ = kQᵢ/rᵢ; Eₓ,ᵢ = (kQᵢ/rᵢ²) sign(Δxᵢ). Add scalars for voltage and signed components for field.',
 rootFormula],
 conversions:[`1 nC = 10⁻⁹ C: Qₗ = ${v(l,'C')}, Qᵣ = ${v(r,'C')}.`,`1 cm = 0.01 m: d = ${v(s,'m')}, x = ${v(p,'m')}, Δxₗ = ${v(dl,'m')}, Δxᵣ = ${v(dr,'m')}.`],
 substitution:[leftTerm,rightTerm,roots],
 intermediate:[`Vₗ = ${v(L.V,'V')}; Vᵣ = ${v(R.V,'V')}. Thus V = (${x(L.V)}) + (${x(R.V)}) V before final rounding.`,
 `Eₓ,ₗ = ${v(L.E,'N/C')}; Eₓ,ᵣ = ${v(R.E,'N/C')}. Add their signed components before final rounding.`,
 rootText],
 answers:[`At the probe V = ${v(V,'V')}; Eₓ = ${v(a.E,'N/C')} (${arrow(a.E)}). ${rootText}`],
 interpretation:[rule]
 };
}
function inverse(d){
 const a=inverseSingleCharge(d.V,d.E), cm=a.r*100, nC=a.chargeC*1e9;
 return {
 given:[`The same probe reports V = ${v(d.V,'V')} and field magnitude |E| = ${v(d.E,'N/C')}. One isolated point source, with V = 0 at infinity.`,k],
 required:['Find the distance from the source and the magnitude and sign of the source charge.'],
 formula:['V = kQ/r and |E| = k|Q|/r². Dividing magnitudes gives r = |V|/|E|. Then Q = Vr/k.'],
 conversions:['V and N/C are already SI. 1 V/(N/C) = 1 m. Multiply metres by 100 for cm and coulombs by 10⁹ for nC.'],
 substitution:[`r = |${x(d.V)}|/${x(d.E)} m; Q = (${x(d.V)} V) × (${v(a.r,'m')})/(8.987 551 7923 × 10⁹ N·m²/C²).`],
 intermediate:[`Distance in SI: ${v(a.r,'m')}. Before division by k, Vr = ${v(d.V*a.r,'V·m')}. Back-check: |V|/r = ${v(Math.abs(d.V)/a.r,'N/C')}.`],
 answers:[`r = ${v(a.r,'m')} (${v(cm,'cm')}); Q = ${v(a.chargeC,'C')} (${v(nC,'nC')}).`],
 interpretation:['The field measurement is a magnitude, so it does not reveal polarity. The '+(d.V>0?'positive':'negative')+' signed voltage fixes the corresponding source sign in this isolated model. The ratio would not locate a general collection of charges.']
 };
}
function field(d,sphere){
 const a=radial(d.q,d.r,sphere?d.radius:null), q=d.q*1e-9, rr=d.r*.01,R=sphere?d.radius*.01:null;
 const edge=sphere?radial(d.q,d.radius,d.radius):null;
 return {
 given:[`Net charge Q = ${v(d.q,'nC')}; observation radius r = ${v(d.r,'cm')}.`,sphere?`Conductor radius R = ${v(d.radius,'cm')}; isolated sphere in electrostatic equilibrium; zero voltage at infinity.`:'One point charge in vacuum; zero voltage at infinity.',k],
 required:[sphere?'Identify the region, find signed Eᵣ and V, and compare the two limiting fields at the surface.':'Find the signed radial field, its magnitude and direction, and the voltage.'],
 formula:[sphere?'For r < R: Eᵣ = 0, V = kQ/R. For r > R: Eᵣ = kQ/r², V = kQ/r. At R compare the just-inside and just-outside values.':'For an isolated point source Eᵣ = kQ/r², |E| = |Eᵣ| and V = kQ/r. Positive Eᵣ means outward.'],
 conversions:[`Q = ${x(d.q)} × 10⁻⁹ C = ${v(q,'C')}; r = ${x(d.r)} × 0.01 m = ${v(rr,'m')}.`,...(sphere?[`R = ${x(d.radius)} × 0.01 m = ${v(R,'m')}.`]:[])],
 substitution:[`kQ = (8.987 551 7923 × 10⁹) × (${x(q)}) N·m²/C.`,...(sphere?[`r = ${v(rr,'m')} > R = ${v(R,'m')}; use the exterior formula for this observed probe.`]:[]),`Eᵣ = kQ/(${x(rr)})²; V = kQ/${x(rr)}.`,...(sphere?[`At the surface just outside, Eᵣ = kQ/(${x(R)})²; just inside Eᵣ = 0.`]:[])],
 intermediate:[`kQ = ${v(K*q,'N·m²/C')}; r² = ${v(rr**2,'m²')}.`,...(sphere?[`R² = ${v(R**2,'m²')}. The just-inside and just-outside voltage is the same: ${v(edge.V,'V')}.`]:[])],
 answers:[`At the probe Eᵣ = ${v(a.E,'N/C')}; |E| = ${v(Math.abs(a.E),'N/C')} (${radialDirection(a.E)}); V = ${v(a.V,'V')}.`,...(sphere?[`At r = R: Eᵣ just inside = 0 N/C; just outside = ${v(edge.E,'N/C')}.`]:[])],
 interpretation:[sphere?'The excess charge is distributed uniformly over the surface in this isolated spherical model. For exterior measurements only, it gives the same result as a mathematical point charge at the centre; it does not physically sit at the centre.':`The field is ${radialDirection(a.E)}. In this one-source situation, changing the source sign reverses V and Eᵣ without changing |E|.`]
 };
}
function fit(d){
 const rr=d.r*.01,E=d.direction*d.E, q=chargeFromField(E,d.r).qC, a=radial(q*1e9,d.r);
 return {
 given:[`Field magnitude |E| = ${v(d.E,'N/C')} at r = ${v(d.r,'cm')}. For the worked example assume ${radialDirection(E)} direction. There is only one point source or the exterior equivalent of a spherical source.`,k],
 required:['Infer charge magnitude and signed charge under the stated direction assumption. Find V at the probe and the possible signs if the direction is unknown.'],
 formula:['Eᵣ = kQ/r² ⇒ Q = Eᵣr²/k. V = kQ/r = Eᵣr for this one-source case, referenced to zero at infinity.'],
 conversions:[`r = ${x(d.r)} × 0.01 m = ${v(rr,'m')}. With outward positive, Eᵣ = ${v(E,'N/C')}.`, 'Convert C to nC by multiplying by 10⁹. A value in N·m/C is in V.'],
 substitution:[`Q = (${x(E)} N/C) × (${x(rr)} m)²/(8.987 551 7923 × 10⁹ N·m²/C²). V = (${x(E)} N/C) × (${x(rr)} m).`],
 intermediate:[`r² = ${v(rr**2,'m²')}; Eᵣr² = ${v(E*rr**2,'N·m²/C')}. Independently, kQ/r = ${v(a.V,'V')}.`],
 answers:[`|Q| = ${v(Math.abs(q)*1e9,'nC')}; assumed Q = ${v(q*1e9,'nC')}, V = ${v(a.V,'V')}. Without direction the possible voltages are ±${v(Math.abs(a.V),'V')}.`],
 interpretation:['Both charge signs produce the same field magnitude. The direction assumption determines which signed answer is physically appropriate; V = Eᵣr here is not the general uniform-field voltage-change formula.']
 };
}
export function workedVoltage(lab,mode,d){
 if(lab==='voltage')return mode==='axis'?axial(d):inverse(d);
 if(lab==='radial')return mode==='fit'?fit(d):field(d,mode==='sphere');
 throw new RangeError('Unknown worked voltage mode.');
}
