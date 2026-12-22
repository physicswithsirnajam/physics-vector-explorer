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
// Radial Learn and valid Explore: signed solver is unchanged; describe its
// selected region and distinguish the surface value from its two limits.
const radialSup='⁰¹²³⁴⁵⁶⁷⁸⁹';
const numR=n=>x(n).replace(/e([+-]?)(\d+)/,(_,sign,digits)=>' × 10'+(sign==='-'?'⁻':'')+[...digits].map(i=>radialSup[Number(i)]).join(''));
const valR=(n,u)=>numR(n)+' '+u;
function field(d,sphere){
 const a=radial(d.q,d.r,sphere?d.radius:null), q=d.q*1e-9, rr=d.r*.01,R=sphere?d.radius*.01:null;
 const edge=sphere?radial(d.q,d.radius,d.radius):null;
 const at=sphere&&d.r===d.radius,inside=sphere&&d.r<d.radius;
 const used=inside||at?R:rr;
 const chosen=inside?'Interior: use V = kQ/R and Eᵣ = 0.':at?'At the surface: the table uses the just-outside field; both sides share the same voltage.':'Use the observation radius in the inverse-distance and inverse-square expressions.';
 const finalDirection=a.E===0?'zero field, no direction':radialDirection(a.E);
 return {
 given:[`Net charge Q = ${valR(d.q,'nC')}; observation radius r = ${valR(d.r,'cm')}.`,sphere?`Conductor radius R = ${valR(d.radius,'cm')}; isolated sphere in electrostatic equilibrium; zero voltage at infinity.`:'One point charge in vacuum; zero voltage at infinity.',k],
 required:[sphere?'Identify the region, find signed Eᵣ and V, and compare the two limiting fields at the surface.':'Find the signed radial field, its magnitude and direction, and the voltage.'],
 formula:[sphere?'For r < R: Eᵣ = 0, V = kQ/R. For r > R: Eᵣ = kQ/r², V = kQ/r. Just inside the surface Eᵣ = 0; just outside Eᵣ = kQ/R².':'For an isolated point source Eᵣ = kQ/r², |E| = |Eᵣ| and V = kQ/r. Positive Eᵣ means outward.'],
 conversions:[`Q = ${numR(d.q)} × 10⁻⁹ C = ${valR(q,'C')}; r = (${numR(d.r)})(0.01 m) = ${valR(rr,'m')}.`,...(sphere?[`R = (${numR(d.radius)})(0.01 m) = ${valR(R,'m')}.`]:[])],
 substitution:[chosen,`kQ = (8.987 551 7923 × 10⁹ N·m²/C²)(${valR(q,'C')}) = ${valR(K*q,'N·m²/C')}.`,`V = (${valR(K*q,'N·m²/C')})/(${valR(used,'m')}).`,inside?'Eᵣ = 0 throughout the conducting interior.':`Eᵣ = (${valR(K*q,'N·m²/C')})/(${valR(used,'m')})².`],
 intermediate:[inside?'There is no inverse-square calculation at the interior observation radius.':`Radial denominator squared = ${valR(used**2,'m²')}.`,...(sphere?[`At R, V has the common limit ${valR(edge.V,'V')}. The surface exterior field uses (${valR(K*q,'N·m²/C')})/(${valR(R,'m')})².`]:[])],
 answers:[`At the probe Eᵣ = ${valR(a.E,'N/C')}; |E| = ${valR(Math.abs(a.E),'N/C')} (${finalDirection}); V = ${valR(a.V,'V')}.`,...(sphere?[`At r = R: Eᵣ just inside = 0 N/C; just outside = ${valR(edge.E,'N/C')}.`]:[])],
 interpretation:[sphere?'Excess charge lies on the surface, not at the centre. The central point-charge equivalent applies only outside. Electric potential is continuous at the surface; a nonzero surface charge creates a jump in the radial field.':d.q===0?'The selected source charge is zero, so potential and field are zero. There is no field direction.':`The field is ${radialDirection(a.E)}. Reversing the source sign reverses V and Eᵣ without changing |E|.`]
 };
}
function fit(d){
 const rr=d.r*.01,E=d.direction*d.E, q=chargeFromField(E,d.r).qC, a=radial(q*1e9,d.r);
 const sign=E===0?'zero field, no direction':radialDirection(E);
 return {
 given:[`|E| = ${valR(d.E,'N/C')}, r = ${valR(d.r,'cm')}; selected field: ${sign}. One isolated point source or measured outside a spherical source.`,k],
 required:['Infer charge magnitude, signed charge and potential under the stated direction; compare with direction unknown.'],
 formula:['Eᵣ = kQ/r² ⇒ Q = Eᵣr²/k. V = kQ/r = Eᵣr in this single-source model; V = 0 at infinity.'],
 conversions:[`r = (${numR(d.r)})(0.01 m) = ${valR(rr,'m')}; outward is positive, so Eᵣ = ${valR(E,'N/C')}.`, 'Convert C to nC by multiplying by 10⁹; 1 N·m/C = 1 V.'],
 substitution:[`Q = (${valR(E,'N/C')})(${valR(rr,'m')})²/(8.987 551 7923 × 10⁹ N·m²/C²). V = (${valR(E,'N/C')})(${valR(rr,'m')}).`],
 intermediate:[`r² = ${valR(rr**2,'m²')}; Eᵣr² = ${valR(E*rr**2,'N·m²/C')}. Check: kQ/r = ${valR(a.V,'V')}.`],
 answers:[`|Q| = ${valR(Math.abs(q)*1e9,'nC')}; Q = ${valR(q*1e9,'nC')}, V = ${valR(a.V,'V')}.`,E===0?'At zero field this model gives Q = 0 and V = 0 regardless of the selected direction.':`Without direction, Q = ±${valR(Math.abs(q)*1e9,'nC')} and V = ±${valR(Math.abs(a.V),'V')}, with matching signs.`],
 interpretation:[E===0?'Zero field implies zero source charge only in this stipulated one-source/exterior model; electric fields from multiple charges can cancel at a point.':'Field magnitude alone cannot tell the sign. V = Eᵣr is not the general uniform-field potential difference.']
 };
}
export function workedVoltage(lab,mode,d){
 if(lab==='voltage')return mode==='axis'?axial(d):inverse(d);
 if(lab==='radial')return mode==='fit'?fit(d):field(d,mode==='sphere');
 throw new RangeError('Unknown worked voltage mode.');
}
