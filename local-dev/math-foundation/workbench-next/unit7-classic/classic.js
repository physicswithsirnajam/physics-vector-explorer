/* Private Unit 7 presentation: works from a snapshot of the exact solved model. */
(() => {
 'use strict';
 const q=s=>document.querySelector(s), e=(tag,text)=>{const el=document.createElement(tag);if(text)el.textContent=text;return el};
 const root=document.documentElement,r=q('#results'),graphs=q('#graphs'),title=q('h1');
 if(!r||!graphs||!title)return;
 document.body.classList.add('psn-u7-classic');
 document.addEventListener('click',event=>{
  const button=event.target.closest('.psn-private-tools button[aria-pressed="true"]');
  if(button&&document.body.classList.contains('psn-private-projection')&&innerWidth>=1040){
   window.scrollTo({top:0,behavior:'instant'});
  }
 });
 const setup=q('#setup')||document.body.querySelector('figure');
 const brand=()=>{const p=e('p');p.className='psn-u7-classic-brand';const img=e('img');img.src='/assets/branding/physics-with-sir-najam-logo.png';img.alt='';p.append(img,'Physics with Sir Najam · Grade XI Numerical Laboratory');return p;};
 title.before(brand());
 const solution=e('section');solution.className='psn-u7-classic-solution';solution.id='psn-u7-classic-solution';
 const h=e('h2','Numerical substitution'),ls=e('ol');solution.append(h,ls);r.before(solution);
 const strip=e('div');strip.className='psn-u7-classic-grid';
 const math=e('div'), figures=e('div'), continuation=e('h2');continuation.className='psn-u7-classic-continuation';
 solution.before(strip);strip.append(math,figures);
 math.append(solution,r);figures.append(brand(),continuation,graphs);
 if(setup)math.prepend(setup);
 const fmt=(x,d=5)=>{
  x=Number(x);if(!Number.isFinite(x))return '—';
  if(Math.abs(x)>=1e7||Math.abs(x)>0&&Math.abs(x)<.001){const [m,p]=x.toExponential(3).split('e');return Number(m)+' × 10'+[...String(Number(p))].map(c=>c==='-'?'⁻':'⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');}
  return new Intl.NumberFormat('en',{maximumFractionDigits:d}).format(x).replace('-','−');
 };
 const value=(label)=>[...r.querySelectorAll('dt')].find(n=>n.textContent===label)?.nextElementSibling?.textContent.trim();
 const lines={
  pedestal:(v,z)=>{
   const A=v.area/1e4,E=v.modulus*1e9,w=v.density*9.80665*A*v.length;
   return ['Area = '+fmt(v.area)+' cm² = '+fmt(A)+' m²; E = '+fmt(v.modulus)+' GPa = '+fmt(E)+' Pa. Adopt g = 9.80665 m/s².',
    'Self-weight = ρgAL = '+fmt(v.density)+' kg/m³ × 9.80665 m/s² × '+fmt(A)+' m² × '+fmt(v.length)+' m ≈ '+fmt(w)+' N.',
    'Base reaction = top load + self-weight = '+fmt(v.load)+' N + '+fmt(w)+' N ≈ '+fmt(z.reaction)+' N.',
    'Shortening = (top load + half the self-weight)L/(AE) ≈ ['+fmt(v.load)+' + '+fmt(w)+'/2] × '+fmt(v.length)+' ÷ ('+fmt(A)+' × '+fmt(E)+') m ≈ '+value('Shortening')+'.'];},
  'ARCHIVE-U07-PR01':(v)=>[
   'F = '+fmt(v.F)+' kN = '+fmt(v.F*1e3)+' N; A = '+fmt(v.A)+' mm² = '+fmt(v.A*1e-6)+' m²; E = '+fmt(v.E*1e9)+' Pa.',
   'σ = F/A = ('+fmt(v.F*1e3)+' N) ÷ ('+fmt(v.A*1e-6)+' m²) ≈ '+value('Signed axial stress')+'.',
   'ε = σ/E and ΔL = εL, so ΔL ≈ ['+fmt(v.F*1e3)+' ÷ ('+fmt(v.A*1e-6)+' × '+fmt(v.E*1e9)+')] × '+fmt(v.L)+' m ≈ '+value('Signed length change')+'. '+(Number(v.F)<0?'Negative means compression.':Number(v.F)>0?'Positive means tension.':'There is no unique inverse diameter at zero force.')
  ],
  'AS02-LOAD-SHARING':(v)=>[
   'u = '+fmt(v.p)+'% ÷ 100 = '+fmt(v.p/100)+'. Rleft = '+fmt(v.P)+' × (1 − '+fmt(v.p/100)+') N = '+value('Left reaction')+'; Rright = '+fmt(v.P)+' × '+fmt(v.p/100)+' N = '+value('Right reaction')+'.',
   'AE = ('+fmt(v.A*1e-6)+' m²) × ('+fmt(v.E*1e9)+' Pa) = '+fmt(v.A*1e-6*v.E*1e9)+' N.',
   'Compressive strain magnitude ε = R/(AE). Left: '+fmt(v.P*(1-v.p/100))+' ÷ '+fmt(v.A*1e-6*v.E*1e9)+' ≈ '+value('Left compression')+'; right: '+fmt(v.P*(v.p/100))+' ÷ '+fmt(v.A*1e-6*v.E*1e9)+' ≈ '+value('Right compression')+'. Convert dimensionless strain to microstrain by multiplying by 10⁶.',
   'These are strains, not shortening lengths. For a known length L, δ = εL = RL/(AE); L is not specified.'
  ],
  'ARCHIVE-U07-PR02':(v)=>[
   'Δx₁ = F/k₁ = '+fmt(v.F)+' ÷ '+fmt(v.k1)+' m = '+value('Upper extension')+'; Δx₂ = '+fmt(v.F)+' ÷ '+fmt(v.k2)+' m = '+value('Lower extension')+'.',
   'Total extension = Δx₁ + Δx₂ = '+value('Total extension')+'. Stored energy is the triangular area, ½FΔx = ½ × '+fmt(v.F)+' N × ('+value('Total extension')+') = '+value('Total stored energy')+'.'
  ],
  'U07-V221-AXIAL-STRESS':(v)=>[
   'Diameter = '+fmt(v.d)+' cm = '+fmt(v.d/100)+' m; radius = '+fmt(v.d/200)+' m.',
   'A = πr² = π × ('+fmt(v.d/200)+' m)² ≈ '+value('Original cross-section')+'.',
   'σ = F/A = '+fmt(v.F)+' N ÷ [π × ('+fmt(v.d/200)+' m)²] ≈ '+fmt(v.F/(Math.PI*(v.d/200)**2))+' Pa = '+fmt((v.F/(Math.PI*(v.d/200)**2))/1e6)+' MPa. This is not a strength or strain estimate.'
  ],
  'U07-V221-SIMPLE-SHEAR-SLAB':(v)=>[
   'A = '+fmt(v.A)+' cm² = '+fmt(v.A*1e-4)+' m²; h = '+fmt(v.h)+' mm = '+fmt(v.h/1000)+' m; G = '+fmt(v.G*1e9)+' Pa.',
   'τ = F/A = '+fmt(v.F)+' N ÷ ('+fmt(v.A*1e-4)+' m²) = '+value('Shear stress')+'. γ = τ/G ≈ '+value('Shear strain')+'. δ = γh ≈ '+value('Sideways displacement')+'. Use shear modulus, not Young modulus.'
  ],
  'NP01-INVERSE-SHEAR':(v)=>[
   'Measured shift δ = '+fmt(v.shift)+' µm = '+fmt(v.shift/1e6)+' m; h = '+fmt(v.h/1000)+' m; A = '+fmt(v.A*1e-4)+' m².',
   'γ = δ/h ≈ '+value('Measured shear strain')+'. τ = Gγ, with G = '+fmt(v.G*1e9)+' Pa, so τ ≈ '+value('Shear stress')+'.',
   'F = τA = GδA/h ≈ '+fmt(v.G*1e9)+' × '+fmt(v.shift/1e6)+' × '+fmt(v.A*1e-4)+' ÷ '+fmt(v.h/1000)+' N ≈ '+value('Inferred sideways force')+'. This is simple shear, not bending.'
  ],
 };
 function reflect(){
  continuation.textContent=title.textContent+' · Graphs and numerical data (continued)';
  if(!root.dataset.psnU7Worked||!r.querySelector('dd')){
   solution.hidden=true;
   return;
  }
  h.textContent=q('#explore').getAttribute('aria-pressed')==='true'?'Numerical substitution · Current Explore values':'Numerical substitution · Learn baseline';
  const z=JSON.parse(root.dataset.psnU7Worked), render=lines[z.id];
  if(!render){solution.hidden=true;return;}
  document.body.classList.toggle('psn-u7-support-share',z.id==='AS02-LOAD-SHARING');
  const values=Object.fromEntries(Object.entries(z.values).map(([k,x])=>[k,Number(x)]));
  ls.replaceChildren(...render(values,z).map(text=>e('li',text)));
  solution.hidden=false;
 }
 new MutationObserver(reflect).observe(r,{childList:true,subtree:true});
 reflect();
})();
