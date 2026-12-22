'use strict';
(() => {
 const mount=document.querySelector('#psn-journey-session');
 if(!mount)return;
 const $=sel=>mount.querySelector(sel);
 const mirrors=[...document.querySelectorAll('[data-psn-session-pathway]')];
 const progressOutlet=document.querySelector('[data-psn-session-progress]');
 const exercise={
  estimates:{label:'Unit 1 · Time and orders of magnitude',heading:'Estimation: how many operations fit into a day?',prediction:'A fictional process completes 100 million independent operations each second at a constant rate. Predict what happens to the count when its run time doubles.',pred:'It doubles',wrongPrediction:'It quadruples',inputLabel:'Running time (days)',legend:'Fixed rate: 100 million operations per second',instruction:'Compare 2 days with 4 days. First convert each duration into seconds.',calculate:d=>'N = (10⁸ s⁻¹) × ('+d+' × 86,400 s) = '+(8.64*d).toLocaleString('en',{maximumFractionDigits:3})+' × 10¹² operations.',observation:'Two days gives 17.28 × 10¹² operations; four days gives 34.56 × 10¹². ',solve:'At the same constant rate, find the count for 3 days. Enter the coefficient multiplying 10¹² operations.',answer:25.92,wrong:'Multiply 3 by 86,400 seconds/day and by 10⁸ operations/second; express the count in 10¹² operations.',reason:'At fixed rate, the count is proportional to elapsed time; converting days to seconds makes the time units cancel.',transfer:'Keep the same 3-day duration but reduce the rate to 50 million operations each second. Enter the new coefficient multiplying 10¹² operations.',newAnswer:12.96,condition:'At fixed elapsed time the count is proportional to the rate, so halving the rate halves the count.',wrongCondition:'At fixed elapsed time the count is independent of the rate.',newWrong:'At the same duration, multiply the original count by 0.5.',simulation:'../numerical-laboratory/interface/?unit=1#lab-phys11-u01-as01',simulationLabel:'Open the Unit 1 time-estimate Laboratory',next:['Compare 2 and 4 days after converting both to seconds.','Use the constant rate and 3 days to calculate operations.','Explain which units cancel and then halve the rate.','Compare the calculated count with its rounded order of magnitude. A power of ten is not the exact count.'],recognition:'You converted time units, calculated a rate–time estimate and applied it to a different rate.',predictHint:'A constant rate repeats the same count in each equal time interval.',solveHint:'There are 86,400 seconds in one day.'},
  radial:{label:'Unit 4 · Circular Motion',heading:'Circular motion: Why does doubling angular speed matter?',prediction:'A rotating platform carries a small marker at a fixed radius of 2 m. Predict what happens to its inward acceleration magnitude when the angular speed doubles.',pred:'It quadruples',wrongPrediction:'It doubles',solve:'A marker 2 m from the axis rotates steadily at 3 rad/s. Enter its inward acceleration magnitude in m/s².',answer:18,wrong:'Use a = ω²r: square 3 rad/s, then multiply by 2 m.',reason:'At fixed radius, centripetal acceleration is proportional to the square of angular speed; its direction is toward the axis.',transfer:'Keep the angular speed at 3 rad/s and move the marker to a radius of 1 m. Enter its new inward acceleration magnitude in m/s².',newAnswer:9,condition:'At fixed angular speed, acceleration magnitude is proportional to radius; it still points inward.',wrongCondition:'At fixed angular speed, halving the radius doubles the acceleration.',newWrong:'Keep ω at 3 rad/s and halve r in a = ω²r. Do not hold tangential speed fixed.',inputLabel:'Angular speed (rad/s)',legend:'Steady circular motion at 2 m radius; magnitude is inward',instruction:'Compare 2 and 4 rad/s with the radius held at 2 m.',calculate:w=>'Inward acceleration = ('+w+' rad/s)² × 2 m = '+(2*w*w)+' m/s².',simulation:'../numerical-laboratory/interface/?unit=4#lab-phys11-u04-original-alt11',simulationLabel:'Open the Unit 4 rotating habitat Laboratory',next:['Compare 2 and 4 rad/s with the same radius.','Square the angular speed, then multiply by radius.','Contrast keeping angular speed fixed with keeping tangential speed fixed.','Repeat the comparison by changing radius rather than angular speed.'],recognition:'You distinguished the squared speed relationship from the linear radius relationship, and kept the direction inward.',observation:'The inward acceleration magnitudes were 8 and 32 m/s². ',predictHint:'Keep radius fixed and square the angular speed ratio.',solveHint:'Multiply 2 m by the square of 3 rad/s; radians are dimensionless.'},
  energy:{label:'Unit 5 · Work and Energy',heading:'Kinetic energy: What changes when speed or mass changes?',prediction:'A 2 kg cart doubles its speed from 2 to 4 m/s. Predict how its kinetic energy changes.',pred:'It quadruples',solve:'The same 2 kg cart moves at 3 m/s. Enter its kinetic energy in joules.',answer:9,wrong:'Use Eₖ = ½mv²: multiply half the mass by the square of 3 m/s.',reason:'The mass is unchanged, so doubling speed multiplies energy by 2² = 4.',transfer:'At the same 3 m/s, replace the 2 kg cart with a 4 kg cart. Enter its kinetic energy in joules.',newAnswer:18,condition:'Speed is fixed. At fixed speed, kinetic energy is proportional to mass.',wrongCondition:'Doubling mass has the same squared effect as doubling speed.',newWrong:'Keep 3 m/s fixed: ½ × 4 kg × (3 m/s)².',inputLabel:'Cart speed (m/s)',legend:'Cart speed at fixed mass 2 kg',instruction:'Move the slider to 2 m/s and 4 m/s. Compare kinetic energy with the mass unchanged.',calculate:v=>'Kinetic energy = ½ × 2 kg × ('+v+' m/s)² = '+(v*v)+' J.',simulation:'../portal/simulations.html?unit=5',simulationLabel:'Explore more Work and Energy simulations',next:['Compare 2 m/s and 4 m/s at the same 2 kg mass.','Use Eₖ = ½mv² to solve for 3 m/s.','Explain why the speed ratio is squared and then change the mass instead.','Contrast doubling mass at fixed speed with doubling speed at fixed mass.'],recognition:'You used the squared speed relationship and transferred it to a new mass at fixed speed.'},

  fluids:{label:'Unit 6 · Fluid Dynamics',heading:'Fluid flow: Why does water speed up in a narrower section?',prediction:'A closed pipe carries a steady 12 L/s flow. Predict how the average speed changes if its cross-sectional area doubles.',pred:'It halves',solve:'For a cross-sectional area of 3 dm² and a flow rate of 12 L/s, enter the average speed in m/s.',answer:0.4,wrong:'Convert 12 L/s to 0.012 m³/s and 3 dm² to 0.03 m², then use v = Q/A.',reason:'Steady incompressible flow in an unbranched pipe has the same volume flow rate at every cross-section, so v = Q/A.',transfer:'Increase the steady flow to 18 L/s, keeping the cross-sectional area at 3 dm². Enter the new average speed in m/s.',newAnswer:0.6,condition:'At fixed area, average speed is proportional to the volume flow rate.',wrongCondition:'At fixed area, average speed stays the same even when volume flow rate changes.',newWrong:'Convert 18 L/s to 0.018 m³/s and divide by the unchanged 0.03 m².',inputLabel:'Cross-sectional area (dm²)',legend:'Steady flow rate: 12 L/s of incompressible water in an unbranched pipe',instruction:'Move the slider to 2 dm² and 4 dm². Compare the speeds with the same volume flow rate.',calculate:a=>'Average speed = 0.012 m³/s ÷ '+(a/100).toFixed(2)+' m² = '+(1.2/a).toLocaleString('en',{maximumFractionDigits:3})+' m/s.',simulation:'../portal/simulations.html?unit=6',simulationLabel:'Explore more Fluid Dynamics simulations',next:['Compare 2 dm² and 4 dm² at a steady 12 L/s.','Convert litres to cubic metres and square decimetres to square metres, then apply v = Q/A.','Explain why the area and speed change while the volume flow rate is fixed.','Contrast doubling area at fixed flow rate with doubling flow rate at fixed area.'],recognition:'You converted the units, used the continuity relationship and applied it to a different flow rate at fixed area.',observation:'At 2 and 4 dm² the average speed was 0.6 and 0.3 m/s. ',predictHint:'Keep volume flow rate fixed. Compare how much cross-sectional area the same flow has to pass through.',solveHint:'Use Q in m³/s and A in m² so Q/A is a speed in m/s.'},
  field:{label:'Unit 10 · Electrostatics',heading:'Electric field: What changes if you double the distance?',prediction:'Keep an isolated positive 4 nC point charge fixed. Predict what happens to the field magnitude when the distance doubles.',pred:'It becomes one quarter',solve:'At 3 cm from the 4 nC charge, enter the field magnitude in N/C. Use k = 9.0 × 10⁹ N·m²/C².',answer:40000,wrong:'Convert 4 nC to 4 × 10⁻⁹ C and 3 cm to 0.03 m. Use E = k|q|/r².',reason:'With charge fixed, the denominator is r². Doubling r multiplies the denominator by four.',transfer:'Keep the 3 cm distance, but replace the source with a positive 8 nC point charge. Enter the field magnitude in N/C.',newAnswer:80000,condition:'At fixed distance, field magnitude is proportional to charge magnitude. The field of this positive charge points outward.',wrongCondition:'Field magnitude is proportional to charge squared, and the field points inward.',newWrong:'Keep r = 0.03 m and use q = 8 × 10⁻⁹ C. The field of a positive point charge points outward.',inputLabel:'Distance from charge (cm)',legend:'Isolated positive 4 nC charge in air; approximate air as vacuum; k = 9.0 × 10⁹ N·m²/C²',instruction:'Move the slider to 2 cm and 4 cm. Compare field magnitude at the same charge.',calculate:r=>'Field magnitude = (9.0 × 10⁹ N·m²/C²)(4 × 10⁻⁹ C) ÷ ('+(r/100).toFixed(2)+' m)² ≈ '+Math.round(36/(r/100)**2).toLocaleString('en')+' N/C, outward.',simulation:'unit-10-numerical-laboratory.html',simulationLabel:'Open the Unit 10 Numerical Laboratory',next:['Compare 2 cm and 4 cm at the same 4 nC charge.','Convert nC to C and cm to m before using E = k|q|/r².','Explain the distance change while keeping charge fixed.','Contrast doubling the charge with doubling the distance.'],recognition:'You applied the inverse-square law to distance and transferred to a changed charge at fixed distance.',observation:'At 2 and 4 cm, the field magnitude was 90,000 and 22,500 N/C. ',predictHint:'Double the denominator distance, then square that factor.',solveHint:'Compute the magnitude with r² in m²; infer direction separately from the positive charge.'},
  projectile:{label:'Unit 3 · Translatory Motion',heading:'Horizontal launch: What changes range and flight time?',prediction:'Two objects leave the edge horizontally from 5 m above level ground. With no drag and g = 10 m/s², predict what happens to range if the horizontal speed doubles.',pred:'It doubles',wrongPrediction:'It quadruples',solve:'A ball leaves horizontally at 3 m/s, 5 m above the ground. Use g = 10 m/s² and no drag. Enter the horizontal range in metres.',answer:3,wrong:'First use t = √(2h/g) = 1 s. Then multiply the horizontal speed by 1 s.',reason:'At fixed drop height, the initial vertical speed is zero and flight time is unchanged, so range is proportional to horizontal speed.',transfer:'Keep the horizontal speed at 3 m/s but raise the edge to 20 m. With the same g and no drag, enter the new range in metres.',newAnswer:6,condition:'Quadrupling drop height doubles flight time because t is proportional to √h; horizontal speed is unchanged.',wrongCondition:'Quadrupling drop height quadruples flight time and range.',newWrong:'Use t = √(2 × 20/10) = 2 s, then R = 3 m/s × 2 s.',inputLabel:'Horizontal launch speed (m/s)',legend:'Horizontal launch, 5 m vertical drop, g = 10 m/s², no drag',instruction:'Set the horizontal speed to 2 m/s and 4 m/s. Compare distance and time.',calculate:v=>'Time = √(2 × 5 m ÷ 10 m/s²) = 1 s; range = '+v+' m/s × 1 s = '+v+' m.',simulation:'../numerical-laboratory/interface/#lab-phys11-u03-original-alt10',simulationLabel:'Open the horizontal-launch Numerical Laboratory',next:['Compare ranges at 2 m/s and 4 m/s for a fixed height.','Find flight time from the vertical drop before calculating range.','Explain why horizontal speed does not affect flight time in this model.','Contrast doubling horizontal speed with quadrupling the drop height.'],recognition:'You separated vertical flight time from horizontal motion and transferred the model to a higher launch point.',observation:'The ranges are 2 and 4 m; both flight times are 1 s. ',predictHint:'Compare the vertical motions before comparing the horizontal distances.',solveHint:'Use vertical displacement first: h = ½gt².'},
  springs:{label:'Unit 7 · Elasticity',heading:'Springs: How does a second spring change the extension?',prediction:'An ideal spring with stiffness 200 N/m carries a static load. Predict what happens to its extension when the force doubles within its linear range.',pred:'It doubles',wrongPrediction:'It quadruples',solve:'A static force of 3 N extends a 200 N/m spring within its linear range. Enter the extension in centimetres.',answer:1.5,wrong:'Use x = F/k = 3/200 m, then multiply the result in metres by 100.',reason:'Stiffness is fixed and the spring is within its linear range, so extension is proportional to force.',transfer:'Connect two identical 200 N/m springs in series. A steady 3 N load acts through both and there is no load at their junction. Enter their combined extension in centimetres.',newAnswer:3,condition:'Both springs carry the same 3 N, and their extensions add.',wrongCondition:'Each spring carries only half the force, because the force splits at their junction.',newWrong:'Each spring extends 1.5 cm at 3 N. In series add the two extensions.',inputLabel:'Applied force (N)',legend:'One ideal 200 N/m spring under a static load, within its linear range',instruction:'Move the slider to 2 N and 4 N. Compare extensions at fixed stiffness.',calculate:f=>'Extension = '+f+' N ÷ 200 N/m = '+(f/200).toString()+' m = '+(f/2)+' cm.',simulation:'unit-07-lab-pr02.html',simulationLabel:'Open the series-springs Numerical Laboratory',next:['Compare 2 N and 4 N at fixed stiffness.','Apply x = F/k at 3 N, then convert to centimetres.','Explain why doubling the load doubles extension in the linear range.','Compare series and parallel springs: where is the force shared, and where do extensions add?'],recognition:'You used the linear force–extension relationship and applied it to two springs in series.',observation:'At 2 and 4 N, the extension was 1 and 2 cm. ',predictHint:'In the linear range x = F/k, with k constant.',solveHint:'Divide by 200 N/m first, then convert metres to centimetres.'},

  thermal:{label:'Unit 8 · Thermodynamics',heading:'Refrigerator: Where does the electrical work go?',prediction:'For this idealized operating model, cooling COP is held fixed at 3 while the drive runs. Predict what happens to the heat removed from the cold space if positive work input doubles.',pred:'It doubles',wrongPrediction:'It stays the same',solve:'Remove 15 kJ from the cold space at cooling COP 3. Enter the required work input in kJ.',answer:5,wrong:'Rearrange COP = Q_c/W to W = Q_c/COP. The result is an energy, not a COP.',reason:'At fixed positive cooling COP, Q_c = COP × W, so cold-side heat is proportional to work input.',transfer:'For the same model at 4 kJ of work input, enter the heat delivered to the warmer room in kJ.',newAnswer:16,condition:'The warm side receives both the heat removed from the cold space and the work input.',wrongCondition:'The warm side receives only the heat removed from the cold space.',newWrong:'Calculate cold-side heat first, then add the work: 3 × 4 kJ + 4 kJ.',inputLabel:'Work input (kJ)',legend:'Steady refrigerator cycle; assumed operating cooling COP 3 at positive work input',instruction:'Set the work input to 2 kJ and 4 kJ. Compare heat removed and heat delivered. This is an idealized constant-COP model, not a general performance prediction.',calculate:w=>'At W = '+w+' kJ: Q_c = 3 × '+w+' kJ = '+(3*w)+' kJ. Q_h = Q_c + W = '+(4*w)+' kJ.',simulation:'unit-08-lab-thermal-cycles.html',simulationLabel:'Open Unit 8 Thermal Cycles',next:['Compare cold-side removal and warm-side delivery at 2 kJ and 4 kJ.','Solve for the input energy by dividing the cold-side heat by the cooling COP.','Write the energy balance before deciding which heat flow the question asks for.','Compare cooling COP Q_c/W with heating COP Q_h/W. At zero work and transfer, a realized ratio is undefined.'],recognition:'You calculated work from cooling COP and used the energy balance to find heat delivered on the warm side.',observation:'Cold-side removal was 6 and 12 kJ; warm-side delivery was 8 and 16 kJ. ',predictHint:'Keep the ratio Q_c/W fixed; do not use heat delivered to the room.',solveHint:'Q_c is the cold-side transfer; divide it by the dimensionless COP.',solveDiagnosis:{45:'Multiplying 15 kJ by the COP reverses the relationship; divide cold-side heat by COP.'},transferDiagnosis:{12:'12 kJ is the heat removed from the cold space. The room also receives 4 kJ of work.'}},
  vectors:{
   label:'Unit 2 · Vectors and signed work',heading:'Signed work: Which part of a force acts along the motion?',
   prediction:'A constant 6 N force makes an angle of 120° with a straight displacement. Predict how its signed work changes if the displacement doubles.',
   pred:'It becomes twice as negative',wrongPrediction:'It becomes positive',
   inputLabel:'Displacement (m)',legend:'One constant 6 N force at 120° to the displacement; not net work',
   instruction:'Move the slider to 2 m and 4 m. Compare the signs and magnitudes of the work done by this force.',
   calculate:d=>'Force projection = 6 N × cos 120° = −3 N; work = (−3 N) × '+d+' m = −'+(3*d)+' J.',
   observation:'At 2 m and 4 m the work is −6 J and −12 J. Its magnitude doubles but its sign stays negative. ',
   predictHint:'First decide whether the force component along the displacement points with it or against it.',
   solve:'At 120° and a displacement of 3 m, enter the work done by this 6 N force in joules. Include its sign.',
   answer:-9,wrong:'Use the signed projection: 6 N × cos 120° = −3 N; multiply by 3 m.',solveHint:'At 120°, the cosine is −½, not +½.',
   solveDiagnosis:{9:'9 J is the magnitude. At 120° the signed work is negative.',18:'18 J would apply if the force and displacement were parallel. Use the cosine of their actual angle.'},
   reason:'The cosine of 120° is negative, so the force has a component opposite the displacement.',
   wrongReason:'Work cannot be negative because both force and displacement have positive magnitudes.',
   transfer:'Keep 6 N and 3 m but turn the force to 60° from the displacement. Enter the new signed work in joules.',
   newAnswer:9, condition:'At 60° the force component along the displacement is positive. At 90° that component would be zero.',
   wrongCondition:'Because force and displacement magnitudes are unchanged, the work keeps its original sign.',
   newWrong:'Use cos 60° = +½. Use the angle between the two vectors, not the supplementary angle.',
   transferDiagnosis:{'-9':'−9 J is the 120° case. The new angle is acute, so its cosine is positive.',0:'Zero would require a perpendicular force, at 90°.'},
   simulation:'../numerical-laboratory/interface/?unit=2#lab-phys11-u02-as02',simulationLabel:'Open the Unit 2 signed-projection Laboratory',
   next:['Compare the work at 2 m and 4 m at the same angle.','Find the signed force component before multiplying by distance.','Explain the sign independently of the magnitudes.','Contrast 60°, 90° and 120°. Signed projection is a component in newtons here; work multiplies it by the displacement in metres.'],
   recognition:'You used a signed projection to calculate work and explained the effect of turning the force.'
  },
  waves:{label:'Unit 9 · Waves',heading:'Waves: What changes at a boundary?',inputLabel:'Frequency (Hz)',legend:'Wave frequency at fixed 12 m/s',instruction:'Move the slider to 2 Hz and 4 Hz. Compare wavelength while wave speed stays fixed.',calculate:f=>'Wavelength = 12 m/s ÷ '+f+' Hz = '+(12/f).toLocaleString('en',{maximumFractionDigits:3})+' m.',simulation:'../portal/simulations.html?unit=9',simulationLabel:'Explore more Waves simulations',next:['Compare 2 Hz and 4 Hz at the same 12 m/s wave speed.','Use wavelength = speed ÷ frequency to solve the 5 Hz case.','Justify which quantity is held fixed, then try the new medium.','Explain why frequency stays fixed at a stationary boundary, then vary the frequency in the Waves simulations.'],recognition:'You calculated a wavelength, explained the inverse relationship and applied it in a second medium.',prediction:'At fixed wave speed, predict what happens when frequency doubles.',pred:'Wavelength halves',solve:'A wave travels at 12 m/s at a frequency of 5 Hz. Enter its wavelength in metres.',answer:2.4,wrong:'Divide the speed by the frequency. The result is in metres.',reason:'At fixed speed, frequency times wavelength must stay constant.',transfer:'A fixed 3 Hz source sends a wave across a stationary boundary. The speed falls from 12 m/s to 6 m/s. Enter the wavelength in the second medium, in metres.',newAnswer:2,condition:'The source remains at 3 Hz. The boundary changes speed and wavelength, not frequency.',wrongCondition:'The frequency halves at the boundary because wave speed halves.',newWrong:'Use the speed in the second medium and the frequency fixed by the source.'},
 };
 const topicOrder=['waves','fluids','field','springs','projectile','thermal','radial','estimates','energy','vectors'];
 const topicCount=topicOrder.length;
 const fresh=()=>({seen:new Set()});
 const states=Object.fromEntries(Object.keys(exercise).map(unit=>[unit,fresh()]));
 let selected='waves', revisionFocus='all';
 const focusSkills=Object.freeze({solve:'calculation',explain:'reasoning',transfer:'application'});
 const reasonable=(input,expected)=>input.value.trim()!==''&&Number.isFinite(input.valueAsNumber)&&Math.abs(input.valueAsNumber-expected)<1e-8;
 const field=(id,label)=>'<label for="'+id+'">'+label+'</label><p><input id="'+id+'" type="number" step="any" inputmode="decimal" required></p>';
 const completed=s=>Number(Boolean(s.solve))+Number(Boolean(s.explain))+Number(Boolean(s.transfer));
 const badgePaths={vectors:'M4 17h15m-4 -3 4 3 -4 3M5 16l9-9m-4 0h4v4',estimates:'M12 4a8 8 0 1 0 .01 0M12 7v5l4 2',radial:'M20 12a8 8 0 1 1 -8 -8M20 12h-7m3 -3 -3 3 3 3',waves:'M4 12c3-8 5-8 8 0s5 8 8 0',fluids:'M4 8h11l-3-3m3 3-3 3m8 5H9l3-3m-3 3 3 3',field:'M6 12h12M12 6v12M12 3v1m0 16v1M3 12h1m16 0h1',springs:'M12 2v3l-5 2 10 3-10 3 10 3-5 2v4',thermal:'M4 8h11l-3-3m3 3-3 3M20 16H9l3-3m-3 3 3 3',projectile:'M3 5q11 0 16 13M3 20h18',energy:'M13 3 5 13h6l-1 8 9-11h-6z'};
 const badgeList=()=>Object.keys(badgePaths).map(unit=>{
  const earned=states[unit].transfer===true;
  return '<li class="v1-transfer-badge'+(earned?' is-earned':'')+'"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="'+badgePaths[unit]+'"></path></svg><span><strong>'+exercise[unit].label+'</strong><small>'+(earned?'Transfer demonstrated':'Not yet demonstrated')+'</small></span></li>';
 }).join('');

 const skillCounts=()=>[
  ['Calculation','solve'],['Reasoning','explain'],['Application','transfer'],
 ].map(([label,key])=>[label,Object.values(states).filter(s=>Boolean(s[key])).length]);
 const skillMap=()=>skillCounts().map(([label,count])=>
  '<li><span>'+label+'</span> <meter min="0" max="'+topicCount+'" value="'+count+'" aria-label="'+label+'" aria-valuetext="'+count+' of '+topicCount+' topics">'+count+' of '+topicCount+'</meter> <strong>'+count+'/'+topicCount+'</strong></li>'
 ).join('');
 const observation=(s,u)=>s.seen.has(2)&&s.seen.has(4)
  ? (exercise[u].observation||(u==='waves'?'At 2 and 4 Hz the wavelength was 6 and 3 m. ':'At 2 and 4 m/s the energy was 4 and 16 J. '))+(s.prediction==='right'?'The observations support your prediction.':'The observations do not support your prediction. Use them to revise the relationship.')
  : 'Compare settings 2 and 4 to see how the result changes.';

 const labels=['Predict','Explore','Solve','Explain','Apply'];
 const descriptions=['Make a prediction before comparing the model.','Observe both model settings.','Calculate with units and the original conditions.','Describe the physical relationship.','Test the same principle in a new situation.'];
 const progress=u=>{const s=states[u];return s?{available:true,milestones:{predict:!!s.predicted,explore:s.seen.has(2)&&s.seen.has(4),solve:!!s.solve,explain:!!s.explain,transfer:!!s.transfer}}:{available:false,milestones:{}};};
 const resumeStage=s=>!s.predicted?0:!(s.seen.has(2)&&s.seen.has(4))?1:!s.solve?2:!s.explain?3:4;
 function bestNext(){
  const candidates=topicOrder;
  return candidates.filter(unit=>states[unit].predicted&&!states[unit].transfer)
   .sort((a,b)=>resumeStage(states[b])-resumeStage(states[a]))[0]||
   candidates.find(unit=>!states[unit].transfer)||null;
 }
 const hubUnitFilter=document.querySelector('#hub-unit-filter');
 function pathwayTarget(outlet){
  const chosen=hubUnitFilter?.value;
  if(outlet.dataset.psnSessionPathway==='hub'&&chosen&&chosen!=='all'){
   const n=String(Number(chosen));
   return {scoped:true,unit:topicOrder.find(key=>exercise[key].label.startsWith('Unit '+n+' ·'))||null};
  }
  return {scoped:false,unit:bestNext()};
 }
 hubUnitFilter?.addEventListener('change',renderPathways);
 function renderPathways(){
  if(!mounted)return;
  for(const outlet of mirrors){
   const {unit,scoped}=pathwayTarget(outlet);
   // Reuse the anchor so a model update cannot replace a keyboard focus target.
   let section=outlet.firstElementChild;
   if(!section){
    section=document.createElement('section');
    const id='session-pathway-'+outlet.dataset.psnSessionPathway;
    section.className='psn-session-pathway-card';section.setAttribute('aria-labelledby',id);
    section.innerHTML='<h3 id="'+id+'">Your next learning step</h3><p></p><a href="#revision-and-challenges"></a>';
    const anchor=section.querySelector('a');
    anchor.addEventListener('click',event=>{
     if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     const target=pathwayTarget(outlet).unit;
     if(target){selected=target;states[target].active=resumeStage(states[target]);$('#psn-session-unit').value=target;render();}
     // Preserve actual workspace routing; focus after its hash handler shows the panel.
     setTimeout(()=>{
      if(!mounted)return;
      if(!target){const shelf=$('.v1-badge-shelf:not(.v1-skill-map)');shelf.open=true;shelf.querySelector('summary').focus();}
      else $('#psn-session-title')?.focus();
     },0);
    });
    outlet.append(section);
   }
   const p=section.querySelector('p'),a=section.querySelector('a');
   section.querySelector('h3').textContent=scoped?'Challenge for this unit':outlet.dataset.psnSessionPathway==='hub'?'Challenge across your units':'Continue learning';
   a.hidden=scoped&&!unit;
   if(scoped&&!unit){
    p.textContent='No challenge is linked to this unit. Use the unit resources above or choose All units for other suggestions.';
    outlet.hidden=false;
    continue;
   }
   if(unit){
    const done=states[unit].transfer===true,active=states[unit].predicted;
    p.textContent=exercise[unit].label+' · '+(done?'Completed in this tab. ':active?'Continue at '+labels[resumeStage(states[unit])]+'. ':'Start by making a prediction. ')+'This suggestion uses only this tab.';
    a.textContent=done?'Review this challenge':active?'Continue this challenge':'Start an ungraded challenge';
   }else{
    p.textContent='You solved, explained and applied all '+topicCount+' methods in this tab. These are practice achievements, not formal mastery.';
    a.textContent='Review session recognition';
   }
   outlet.hidden=false;
  }
 }
 function renderProgressSummary(){
  if(!mounted||!progressOutlet)return;
  if(!progressOutlet.firstElementChild){
   const section=document.createElement('section');section.className='psn-session-pathway-card psn-session-progress-card';
   section.setAttribute('aria-labelledby','psn-session-progress-title');
   section.innerHTML='<h3 id="psn-session-progress-title">Challenge evidence in this tab</h3><p>Calculation, reasoning and application are tracked separately. Nothing here is saved with your account.</p>'+
    '<label for="psn-session-focus">Choose a revision focus</label><select id="psn-session-focus"><option value="all">All topics and outcomes</option><option value="solve">Calculation still to demonstrate</option><option value="explain">Reasoning still to demonstrate</option><option value="transfer">Application still to demonstrate</option></select><p id="psn-focus-result" role="status"></p><ul></ul>';
   const filter=section.querySelector('select');filter.value=revisionFocus;
   filter.addEventListener('change',()=>{revisionFocus=Object.hasOwn(focusSkills,filter.value)?filter.value:'all';renderProgressSummary();});
   const list=section.querySelector('ul');
   for(const unit of topicOrder){
    const item=document.createElement('li'),title=document.createElement('strong'),status=document.createElement('span'),anchor=document.createElement('a');
    item.dataset.sessionProgressTopic=unit;title.textContent=exercise[unit].label;
    anchor.href='#revision-and-challenges';
    anchor.addEventListener('click',event=>{
     if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
     selected=unit;const state=states[unit];state.active=resumeStage(state);$('#psn-session-unit').value=unit;render();
     setTimeout(()=>{if(!mounted)return;if(state.transfer)$('#v1-note')?.click();else $('#psn-session-title')?.focus();},0);
    });
    item.append(title,status,anchor);list.append(item);
   }
   progressOutlet.append(section);
  }
  let visible=0;
  for(const item of progressOutlet.querySelectorAll('[data-session-progress-topic]')){
   const unit=item.dataset.sessionProgressTopic,state=states[unit],link=item.querySelector('a');
   item.hidden=revisionFocus!=='all'&&state[revisionFocus]===true;
   if(!item.hidden)visible++;
   const status=state.transfer?'Transfer demonstrated':state.predicted?'Next: '+labels[resumeStage(state)]:'Not started';
   item.querySelector('span').textContent=completed(state)+' of 3 demonstrated · '+status+
     (revisionFocus!=='all'&&!item.hidden?' · '+focusSkills[revisionFocus]+' not yet demonstrated':'');
   link.textContent=state.transfer?'Open recognition':state.predicted?'Continue '+labels[resumeStage(state)]:'Start challenge';
   link.setAttribute('aria-label',link.textContent+' · '+exercise[unit].label);
  }
  const result=progressOutlet.querySelector('#psn-focus-result');
  const announcement=revisionFocus==='all'?visible+' topics in this tab.':visible===0?'No topics need this skill in this tab. This is practice evidence, not mastery.':visible+' '+(visible===1?'topic needs':'topics need')+' '+focusSkills[revisionFocus]+' evidence.';
  if(result.textContent!==announcement)result.textContent=announcement;
  progressOutlet.hidden=false;
 }
 const renderSteps=s=>[
  ['Predict',s.predicted],['Explore two inputs',s.seen.has(2)&&s.seen.has(4)],['Solve the numerical',s.solve],['Explain the method',s.explain],['Transfer to a new case',s.transfer],
 ].map(([label,yes])=>'<li>'+label+': '+(yes?'done':'not yet')+'</li>').join('');
 function view(unit,{link,title}){
  const q=exercise[unit],s=states[unit];if(!q)return null;
  const step=s.active??0;
  const nav='<nav class="v1-step-nav" aria-label="Challenge steps">'+labels.map((label,index)=>'<button type="button" data-v1-stage-index="'+index+'"'+(index===step?' aria-current="step"':'')+'>'+label+'<span data-step-check="'+index+'" aria-hidden="true"></span></button>').join('')+'</nav>';
  const panel=(tag,index,id='')=>'<'+tag+' class="card v1-step-panel" data-v1-panel="'+index+'"'+(index===step?'':' hidden')+(id?' id="'+id+'"':'')+'>';
  const hint=t=>'<details class="v1-step-hint"><summary>Show a hint</summary><p>'+t+'</p></details>';
  return {title:'Predict, Explore, Solve, Explain',body:'<section class="v1-stage">'+
  '<p class="label">'+title+' · Optional ungraded challenge</p><p class="notice">Ungraded practice for this tab. No answers or recognition are saved.</p><details class="v1-step-evidence"><summary>How evidence works</summary><p>Three application checks: calculation, explanation and transfer. Predictions and model comparisons guide your reasoning; they are not scores. Evidence clears when you leave the workspace or reload.</p></details>'+
  '<p class="v1-step-meta"><strong id="v1-check-count">'+completed(s)+' of 3</strong> checks demonstrated <span id="v1-step-index"> · Step '+(step+1)+' of 5</span></p>'+'<progress id="psn-session-progress" max="3" value="'+completed(s)+'" aria-label="Evidence checks demonstrated"></progress>'+nav+
  '<details class="v1-step-evidence"><summary>Review evidence so far</summary><ul id="v1-step-status">'+renderSteps(s)+'</ul></details>'+
  panel('section',0)+'<h4 tabindex="-1">1 · Predict</h4><p>'+q.prediction+'</p><div class="v1-choice-row" role="group" aria-label="Choose a prediction"><button type="button" data-v1-predict="right" aria-pressed="'+(s.prediction==='right')+'">Record my prediction: '+q.pred+'</button><button type="button" class="secondary" data-v1-predict="retry" aria-pressed="'+(s.prediction==='retry')+'">Record my prediction: '+(q.wrongPrediction||'It doubles')+'</button></div>'+hint(q.predictHint||(unit==='waves'?'Which quantity stays fixed when frequency doubles?':'Keep the cart mass fixed and compare the role of speed.'))+'</section>'+
  panel('section',1)+'<h4 tabindex="-1">2 · Explore</h4><p>'+q.instruction+'</p><p id="v1-observation">'+observation(s,unit)+'</p><fieldset><legend>'+q.legend+'</legend><label for="psn-session-frequency">'+q.inputLabel+': <output id="psn-session-frequency-value">1</output></label><input id="psn-session-frequency" type="range" min="1" max="6" step="1" value="1"><p id="psn-session-model" role="status"></p></fieldset>'+hint('On a keyboard, focus the slider and use the arrow keys to reach both settings.')+'</section>'+
  panel('form',2,'v1-solve')+'<h4 tabindex="-1">3 · Solve</h4>'+field('v1-solve-value',q.solve)+hint(q.solveHint||(unit==='waves'?'Wavelength equals speed divided by frequency.':'Use half the mass times the square of the speed.'))+'<button>Check this calculation</button></form>'+
  panel('form',3,'v1-explain')+'<h4 tabindex="-1">4 · Explain</h4><fieldset><legend>Why does your result make sense?</legend><label class="option"><input type="radio" name="why" value="correct"> '+q.reason+'</label><label class="option"><input type="radio" name="why" value="wrong">'+(q.wrongReason||'The result always changes by the same additive amount.')+'</label></fieldset>'+hint('Name the quantity that stays fixed, then connect the two quantities that change.')+'<button>Check my explanation</button></form>'+
  panel('form',4,'v1-transfer')+'<h4 tabindex="-1">5 · Apply</h4>'+field('v1-transfer-value',q.transfer)+'<fieldset><legend>Which physical condition justifies your calculation?</legend><label class="option"><input type="radio" name="v1-condition" value="right"> '+q.condition+'</label><label class="option"><input type="radio" name="v1-condition" value="wrong"> '+q.wrongCondition+'</label></fieldset>'+hint(q.newWrong)+'<button>Check the new case</button></form>'+
  '<p id="v1-feedback" class="status-line v1-step-feedback" role="status" aria-live="polite"></p><p class="actions v1-step-actions"><button type="button" class="secondary" id="v1-back">Previous step</button><button type="button" id="v1-next">Next step</button></p>'+
  '<div class="card psn-session-recognition"><h4>Recognition</h4><p id="v1-badge">'+(s.transfer?'Transfer practice badge earned this session.':'Badge criteria: solve, explain and apply the method in a new case.')+'</p><label class="option"><input id="v1-celebrate-opt" type="checkbox" '+(s.celebrate?'checked':'')+'> Show an optional milestone highlight</label><p class="milestone" id="v1-celebration" hidden>New case completed. Take a moment to notice what you understood.</p><button class="secondary" type="button" id="v1-note" '+(s.transfer?'':'disabled')+'>Show my session completion note</button></div>'+
  '<details class="v1-badge-shelf v1-skill-map"><summary>Skills demonstrated this session</summary><p>Each topic contributes once to each skill. No grades, time or clicks count.</p><ul id="v1-skill-map">'+skillMap()+'</ul></details>'+
  '<details class="v1-badge-shelf"><summary>Session badge collection</summary><p>Earn one per challenge by calculating, explaining and applying the method to a new case. These badges clear when you leave.</p><ul id="v1-badge-collection">'+badgeList()+'</ul></details>'+
  '<p class="actions">'+'<a data-psn-companion href="'+q.simulation+'" target="_blank" rel="noopener">'+q.simulationLabel+' (new tab)</a> · <a href="#learning-hub">Browse revision topics</a><button type="button" id="psn-session-reset" class="secondary">Clear session challenges</button>'+'</p></section>'};
 }
 function bind(page,unit){
  const q=exercise[unit],s=states[unit];if(!q)return;
  const slider=$('#psn-session-frequency');
  slider.value=s.frequency??1;
  const compare=(record=false)=>{
   const frequency=Number(slider.value);s.frequency=frequency;
   if(record&&s.predicted&&[2,4].includes(frequency))s.seen.add(frequency);
   $('#psn-session-frequency-value').value=String(frequency);
   $('#psn-session-model').textContent=q.calculate(frequency);
   $('#v1-observation').textContent=observation(s,unit);
   if(record)refresh();
  };
  slider.addEventListener('input',()=>compare(true));compare();
  const feedback=text=>{$('#v1-feedback').textContent=text;};
  const panels=[...mount.querySelectorAll('[data-v1-panel]')],stageButtons=[...mount.querySelectorAll('[data-v1-stage-index]')];
  const draft=s.draft??={};
  for(const id of ['v1-solve-value','v1-transfer-value']){
   const node=$('#'+id);node.value=draft[id]??'';node.addEventListener('input',()=>{draft[id]=node.value;});
  }
  for(const name of ['why','v1-condition']){
   mount.querySelectorAll('input[name='+name+']').forEach(x=>{
    x.checked=draft[name]===x.value;
    x.addEventListener('change',()=>{if(x.checked)draft[name]=x.value;});
   });
  }
  function activate(index,focus=false){
   s.active=index;panels.forEach((panel,i)=>{panel.hidden=i!==index;});
   stageButtons.forEach((button,i)=>{if(i===index)button.setAttribute('aria-current','step');else button.removeAttribute('aria-current');});
   $('#v1-step-index').textContent=' · Step '+(index+1)+' of 5';
   $('#v1-back').hidden=index===0;$('#v1-next').hidden=index===4;
   if(index<4)$('#v1-next').textContent='Continue to '+labels[index+1];
   if(focus){feedback(descriptions[index]);panels[index].querySelector('h4').focus();}
  }
  stageButtons.forEach((button,i)=>button.onclick=()=>activate(i,true));
  $('#v1-back').onclick=()=>activate(s.active-1,true);
  $('#v1-next').onclick=()=>activate(s.active+1,true);
  activate(s.active??0);
  const refresh=()=>{
   $('#v1-check-count').textContent=completed(s)+' of 3';
   $('#v1-badge-collection').innerHTML=badgeList();
   $('#v1-skill-map').innerHTML=skillMap();
   $('#psn-session-progress').value=completed(s);
   $('.psn-session-recognition').classList.toggle('psn-session-earned',s.transfer===true);$('#v1-step-status').innerHTML=renderSteps(s);
   const evidence=Object.values(progress(unit).milestones);
   $('#psn-session-revision').textContent='Next revision: '+q.next[s.transfer?3:s.solve?2:s.seen.has(2)&&s.seen.has(4)?1:0];
   mount.querySelectorAll('[data-step-check]').forEach((mark,i)=>{mark.textContent=evidence[i]?' ✓':'';});
   $('#v1-note').disabled=!s.transfer;$('#v1-badge').textContent=s.transfer?'Transfer practice badge earned this session.':'Badge criteria: solve, explain and apply the method in a new case.';
   renderPathways();renderProgressSummary();
  };
  mount.querySelectorAll('[data-v1-predict]').forEach(b=>b.onclick=()=>{s.predicted=true;s.prediction=b.dataset.v1Predict;mount.querySelectorAll('[data-v1-predict]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));$('#v1-observation').textContent=observation(s,unit);feedback('Prediction recorded. Compare both model settings next.',b.parentNode);refresh();});
  const solve=$('#v1-solve');solve.onsubmit=e=>{e.preventDefault();
   if(!s.predicted||!s.seen.has(2)||!s.seen.has(4)){feedback('Compare model settings 2 and 4 before solving.',solve);return;}
   if(!reasonable($('#v1-solve-value'),q.answer)){feedback((q.solveDiagnosis?.[$('#v1-solve-value').valueAsNumber]||q.wrong)+' Try again.',solve);return;}
   s.solve=true;refresh();feedback('Correct. Now justify the relationship in words.',solve);
  };
  const explain=$('#v1-explain');explain.onsubmit=e=>{e.preventDefault();
   if(!s.solve){feedback('Solve the numerical before explaining it.',explain);return;}
   if($('input[name=why]:checked')?.value!=='correct'){feedback('Revisit the variable you kept fixed, then try again.',explain);return;}
   s.explain=true;refresh();feedback('That reasoning fits the model. Try the new case next.',explain);
  };
  const transfer=$('#v1-transfer');transfer.onsubmit=e=>{e.preventDefault();
   if(!s.explain){feedback('Explain the original case before attempting transfer.',transfer);return;}
   if(!reasonable($('#v1-transfer-value'),q.newAnswer)){feedback((q.transferDiagnosis?.[$('#v1-transfer-value').valueAsNumber]||q.newWrong)+' Try again.',transfer);return;}
   if($('input[name=v1-condition]:checked')?.value!=='right'){feedback('The number is not enough. Check which physical condition still holds in the new case.',transfer);return;}
   const first=!s.transfer;s.transfer=true;refresh();feedback('You applied the method to a new case.',transfer);
   if(first&&s.celebrate)$('#v1-celebration').hidden=false;
  };
  $('#v1-celebrate-opt').onchange=e=>{s.celebrate=e.target.checked;if(!s.celebrate)$('#v1-celebration').hidden=true;};
  $('#v1-note').onclick=()=>{
   if(!s.transfer)return;
   const note=$('#psn-session-note');note.hidden=!note.hidden;
   $('#v1-note').setAttribute('aria-expanded',String(!note.hidden));
   if(!note.hidden)note.focus();
  };
  $('#psn-session-reset').onclick=()=>{const unit=selected;clear();selected=unit;sync();$('#psn-session-title')?.focus();};
  refresh();
 }
 // UI visibility consumes the real app's enrolled learner presentation state.
 // This is not backend authorization: no identity, data or score storage is used.
 let mounted=false,pageActive=true;
 function clear(){mount.classList.remove('psn-session-classroom');for(const unit of Object.keys(exercise))states[unit]=fresh();selected='waves';revisionFocus='all';mount.replaceChildren();mount.hidden=true;for(const outlet of [...mirrors,...(progressOutlet?[progressOutlet]:[])]){outlet.replaceChildren();outlet.hidden=true;}mounted=false;}
 function sync(){
  const dashboard=document.querySelector('#dashboard-screen');
  const learner=document.querySelector('#enrolled-learner-content');
  const allowed=pageActive&&document.body.classList.contains('psn-portal-enrollment-approved')&&dashboard&&learner&&!dashboard.hidden&&!learner.hidden;
  if(!allowed){if(mounted)clear();return;}
  if(mounted)return;
  mount.hidden=false;mounted=true;
  const groups=[['Units 1–4 · Foundations and motion',['estimates','vectors','projectile','radial']],['Units 5–7 · Energy, fluids and materials',['energy','fluids','springs']],['Units 8–10 · Heat, waves and fields',['thermal','waves','field']]];
  const choices=groups.map(([label,units])=>'<optgroup label="'+label+'">'+units.map(u=>'<option value="'+u+'">'+exercise[u].label+'</option>').join('')+'</optgroup>').join('');
  mount.innerHTML='<div class="psn-session-toolbar"><label for="psn-session-unit">Choose an ungraded challenge</label><select id="psn-session-unit">'+choices+'</select><button id="psn-session-projector" type="button" aria-pressed="false">Classroom view</button></div><div id="psn-session-body"></div>';
  const mode=$('#psn-session-projector');
  const projector=enabled=>{
   mount.classList.toggle('psn-session-classroom',enabled);
   mode.setAttribute('aria-pressed',String(enabled));
   if(enabled)($(".v1-step-panel:not([hidden])")||mount).scrollIntoView({block:'start',behavior:'instant'});
  };
  mode.addEventListener('click',()=>projector(mode.getAttribute('aria-pressed')!=='true'));
  mount.onkeydown=event=>{
   if(event.key==='Escape'&&mode.getAttribute('aria-pressed')==='true'){
    event.preventDefault();projector(false);mode.focus();
   }
  };
  const picker=$('#psn-session-unit');
  picker.value=selected;
  picker.addEventListener('change',()=>{if(!Object.hasOwn(exercise,picker.value))return;selected=picker.value;render();});
  render();
 }
 function render(){
  const unit=selected,q=exercise[unit];
  const rendered=view(unit,{title:q.label});
  $('#psn-session-body').innerHTML='<h3 id="psn-session-title" tabindex="-1">'+q.heading+'</h3>'+rendered.body+
    '<aside class="psn-session-revision-card" aria-labelledby="psn-session-revision-heading"><h4 id="psn-session-revision-heading">What to revise next</h4><p id="psn-session-revision" aria-live="polite"></p></aside><p id="psn-session-note" role="note" tabindex="-1" hidden>'+
    'Session recognition: '+q.recognition+' This is not a grade, certificate or saved achievement.</p>';
  $('#v1-note').setAttribute('aria-controls','psn-session-note');
  $('#v1-note').setAttribute('aria-expanded','false');
  bind('v1challenge',unit);
 }

 document.addEventListener('psn-portal-shell-closed',clear);
 // A back/forward cache entry can keep a document alive after navigation.
 // Clear the in-memory learner state before the document is cached.
 window.addEventListener('pagehide',()=>{pageActive=false;clear();});
 window.addEventListener('pageshow',()=>{pageActive=true;sync();});
 const observer=new MutationObserver(sync);
 observer.observe(document.body,{attributes:true,attributeFilter:['class']});
 for(const id of ['dashboard-screen','enrolled-learner-content']){
  const node=document.getElementById(id);
  if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden']});
 }
 sync();
})();
