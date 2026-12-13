/* Numbered textbook reference companion. No textbook stems, givens, answers or figures.
 * These links point to independent original practice, not exact numbered solutions.
 * Unit 3 locators: retained direct-print inventory. Unit 4: owner-supplied printed chapter, numbered positions reconciled.
 */
const groups = Object.freeze({
  3: [
    ['Examples',[
      ['3.1',1,'Uniform acceleration','same'],
      ['3.2',2,'Uniform acceleration and displacement','same'],
      ['3.3',12,'Vertical motion and flight time','same'],
      ['3.4',13,'Horizontal launch','same'],
      ['3.5',3,'Ideal oblique projectile','same'],
      ['3.6',null,'Recoil and momentum','gap'],
      ['3.7',4,'One-dimensional elastic collision','same']
    ]],
    ['Assignments',[
      ['3.1 (i)',14,'Uniform retardation','same'],
      ['3.1 (ii)',14,'Acceleration from displacement','same'],
      ['3.2',15,'Ideal free fall','same'],
      ['3.3',16,'Ideal oblique projectile','same'],
      ['3.4',null,'Recoil and reference frames','gap']
    ]],
    ['End-of-unit numericals',[
      ['3.1',6,'Compare stopping distances','same'],
      ['3.2',7,'Projectile height-to-range ratio','same'],
      ['3.3',8,'Ideal braking and stopping length','same'],
      ['3.4',9,'Projectile time, height and range','same'],
      ['3.5',10,'Infer horizontal launch speed','same'],
      ['3.6',5,'Bodies that join after impact','same'],
      ['3.7',11,'Elastic collision with signed velocities','same'],
      ['3.8',null,'Combined kinematics and momentum','gap']
    ]]
  ],
  4: [
    ['Examples',[
      ['4.1',5,'Angular stopping; rolling-distance conversion not included','partial'],
      ['4.2',8,'Radius from inward net force','same'],
      ['4.3',14,'Torque and angular acceleration; stopping-time method not included','partial'],
      ['4.4',11,'Rotation for artificial gravity; period and frequency','same']
    ]],
    ['Assignments',[
      ['4.1',3,'Rotation-rate conversion; separate wheel comparisons not included','partial'],
      ['4.2',8,'Turn radius; requires a specified inward acceleration or force','partial'],
      ['4.3',13,'Uniform solid-sphere angular momentum','same'],
      ['4.4',17,'Radial acceleration; convert diameter to radius separately','partial']
    ]],
    ['End-of-unit numericals',[
      ['4.1',3,'Rotation-rate conversion; elapsed revolutions not an input','partial'],
      ['4.2',9,'Crest contact; effective centre-of-mass radius must be considered','partial'],
      ['4.3',12,'Inertia of a uniform rod','same'],
      ['4.4',13,'Inertia and momentum: uniform solid sphere versus ideal thin shell','partial'],
      ['4.5',16,'Conservation of angular momentum','same'],
      ['4.6',15,'Composite inertia; convert the applied tangential force to torque and adapt the mass arrangement','partial'],
      ['4.7',11,'Rotation rate in revolutions per minute for a target inward acceleration','same'],
      ['4.8',2,'Arc-length relation; the worked inverse is a check, and length is not an input','partial'],
      ['4.9',5,'Uniform angular braking; revolutions are shown, but elapsed stopping time is calculated rather than supplied','partial']
    ]]
  ]
});
const statusLabels = {same:'Same numerical skill',partial:'Related model — incomplete method',gap:'No matching model yet'};
const additions = {
  3:{'Examples:3.6':[17,'Compare recoil in two reference frames','same'],
    'Assignments:3.4':[17,'Compare recoil in two reference frames','same'],
    'End-of-unit numericals:3.8':[18,'Combined kinematics and momentum','same']},
  4:{'Examples:4.1':[19,'Stopping distance for a wheel rolling without slip','same'],
    'Examples:4.3':[23,'Stopping time from a constant opposing torque','same'],
    'Assignments:4.1':[21,'Independent wheel counts over a common interval','same'],
    'Assignments:4.4':[25,'Radial acceleration from the measured diameter','same'],
    'End-of-unit numericals:4.1':[21,'Angular rate from elapsed revolutions','same'],
    'End-of-unit numericals:4.2':[22,'Ideal crest contact with centre-of-mass radius','same'],
    'End-of-unit numericals:4.6':[24,'Tangential force and separately placed point loads','same'],
    'End-of-unit numericals:4.8':[18,'Inverse arc length','same'],
    'End-of-unit numericals:4.9':[20,'Revolutions during uniform slowdown over a known interval','same']}
};
function renderSourceCompanion(unit, records, href) {
  if (!groups[unit]) return '';
  if (href !== '../numerical-laboratory/interface/?unit='+unit) throw Error('Unexpected companion route');
  const ids = new Set(records.filter(r=>r.source?.type==='independent_original_practice' && r.unit==='Unit '+unit).map(r=>r.id));
  const expected = unit===3?16:17;
  const models = unit===3 ? ['motion-constant','motion-constant','motion-projectile','motion-collision','motion-sticking','motion-braking','motion-angle-ratio','motion-runway','motion-projectile','motion-cliff','motion-collision','jump','horizontal','paired-kinematics','drop','motion-projectile'] : ['rotation-sector','rotation-arc','rotation-rim','rotation-start','rotation-stop','rotation-two-marks','rotation-tether','rotation-track','rotation-crest','rotation-friction','rotation-habitat','rotation-rod','rotation-sphere','rotation-torque','rotation-assembly','rotation-conserve','rotation-centrifuge'];
  const expanded = ids.size === (unit===3?18:25);
  if (!expanded && ids.size!==expected) throw Error('Companion requires complete selected original batch');
  const link = number => 'lab-phys11-u'+String(unit).padStart(2,'0')+'-original-alt'+String(number).padStart(2,'0');
  for(let i=1;i<=expected;i++) {
    if(!ids.has(link(i))) throw Error('Missing companion activity identity');
    if(records.find(r=>r.id===link(i))?.model!==models[i-1]) throw Error('Companion model binding mismatch');
  }
  const reviewed = expanded ? require('./expanded-original-units.cjs')[unit].models : null;
  if (expanded && [...ids].some(id=>records.find(r=>r.id===id)?.model!==reviewed[id.slice(4)] ||
      !Object.hasOwn(reviewed,id.slice(4)))) throw Error('Expanded companion model binding mismatch');
  const escape = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  const scope=unit===3?'Numbering reconciled to the retained May 2025 chapter.':'Numbering reconciled against the supplied printed Unit 4 chapter; linked practice is still independent of the original questions.';
  return '<section class="notice" aria-labelledby="textbook-companion-'+unit+'"><h2 id="textbook-companion-'+unit+'">Textbook-position practice companion</h2>'+
    '<p>Use your own NBF textbook for the original question. These links open independently authored worked practice with adjustable inputs and Model Setup. They are not the original questions or exact textbook solutions. '+scope+'</p>'+
    groups[unit].map(([label,rows])=>'<details><summary><strong>'+label+' ('+rows.length+' positions)</strong></summary><ul>'+
      rows.map(([position,n,skill,status])=>{
        if (expanded) [n,skill,status]=additions[unit][label+':'+position] ?? [n,skill,status];
        return '<li><strong>'+escape(position)+'</strong> — '+escape(skill)+'<br><span>'+escape(statusLabels[status])+'</span>'+
       (n===null?'':' · <a href="'+href+'#'+link(n)+'">Open related practice '+n+'<span class="sr-only"> for '+escape(label)+' '+escape(position)+'</span></a>')+'</li>';}).join('')+
      '</ul></details>').join('')+'</section>';
}
module.exports={renderSourceCompanion,groups};
