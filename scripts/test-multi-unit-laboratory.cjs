'use strict';

const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {readApprovedProjection, readApprovedExpansion, readPrivateReview, assembleOverlay, recordSha256} =
  require('../local-dev/math-foundation/interface/release-overlay.cjs');
const units = require('../local-dev/math-foundation/interface/units.cjs');
const {models} = require('../local-dev/math-foundation/vectors.js');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const exact = 'a'.repeat(40);
const basePin = 'b'.repeat(64);
const control = (id, value, unit, min, max) => ({id,label:id,unit,min,max,step:1,original:value});
const academic = (id, unit, model, inputs) => ({
  id:'lab-' + id.toLowerCase(), grade:'XI', subject:'Physics', unit:'Unit ' + unit, topic:'Synthetic test fixture',
  kind:'example', title:'Synthetic release-contract input', model, inputs, modes:['learn','explore'],
  source:{id, label:'Synthetic validator fixture', type:'original_nbf_textbook', kind:'example', textbookNumber:'fixture',
    printedPages:'fixture', wording:'Synthetic test', slo:[unit===1?'P-11-A-01':'P-11-B-01'],
    assessment:unit===1?'Fixture only':'Summative',
    frameworkCognitiveLevels:{[unit===1?'P-11-A-01':'P-11-B-01']:unit===1?'Application':'Understanding + Application'},
    cognitiveDemand:'Fixture only', status:'approved_for_publication', teacherReviewRequired:false},
  question:'Resolve an invented displacement.', required:'Find signed components in metres.',
  objective:'Compare directions.', concept:'Split the vector into Cartesian components.',
  assumptions:'Angles measured counterclockwise from positive x.', interpretation:'Signs indicate direction.',
  misconception:'Signed components may be negative.', hints:['Inspect the quadrant.']
});
const first = academic('PHYS11-U01-EX01', 1, 'gravitational', [
  control('mass',60,'kg',30,150),control('rise',4,'m',0,8),control('gravity',10,'m/s²',8,12)
]);
const second = academic('PHYS11-U02-EX99', 2, 'vector-components', [
  control('magnitude',10,'m',0,100),control('direction',120,'degrees',0,360)
]);
const third = academic('PHYS11-U02-EX98', 2, 'vector-resultant', [
  control('ax',3,'m',-100,100),control('ay',4,'m',-100,100),
  control('bx',-6,'m',-100,100),control('by',0,'m',-100,100)
]);
const fixtureContracts = {...units, 3:{...units[3],models:{},approvedRecordSha256:{}}, 2:{...units[2],models:{'PHYS11-U02-EX99':second.model,'PHYS11-U02-EX98':third.model}}};
const ownerReview = 'approved_student_release', publicationRights = 'cleared_for_publication';
const expansion = {schema:'psn-lab-expansion-v1', revision:exact, baseProjectionSha256:basePin,
  units:[{unit:2,ownerReview,publicationRights,records:[second,third]}]};
const pinned = value => {
  const bytes = Buffer.from(JSON.stringify(value));
  return [bytes,exact,sha(bytes)];
};
const inspect = bundle => readApprovedExpansion(...pinned(bundle), basePin, fixtureContracts);

assert.throws(() => readApprovedExpansion(...pinned(expansion),basePin),/exact approved unit set/);
assert.throws(() => readApprovedExpansion(pinned(expansion)[0],exact,basePin,basePin,fixtureContracts),/digest/);
assert.throws(() => readApprovedExpansion(...pinned(expansion),sha('other'),fixtureContracts),/bound/);
const threeUnits = {...fixtureContracts, 3:{number:3,models:{'PHYS11-U03-EX01':'gravitational'}}};
assert.throws(() => readApprovedExpansion(...pinned(expansion),basePin,threeUnits),/exact approved unit set/);

for (const mutate of [
  copy => copy.revision=basePin,
  copy => copy.units.push(copy.units[0]),
  copy => copy.units[0].records.pop(),
  copy => copy.units[0].records[1]=copy.units[0].records[0],
  copy => copy.units[0].records[0].source.teacherReviewRequired=true,
  copy => copy.units[0].records[0].source.status='teacher_review_required',
  copy => copy.units[0].records[0].source.slo=['P-11-A-01'],
  copy => copy.units[0].records[0].source.frameworkCognitiveLevels={'P-11-B-01':'Application'},
  copy => copy.units[0].records[0].unit='Unit 1',
  copy => copy.units[0].records[0].modes.push('test'),
  copy => copy.units[0].publicationRights='held',
  copy => copy.units[0].records[0].answerKey='held'
]) {
  const copy=structuredClone(expansion); mutate(copy);
  assert.throws(() => inspect(copy));
}
// The focused Unit 3 assessment contract is exercised via a synthetic allowlist.
const formative = academic('PHYS11-U03-EX99', 3, 'motion-constant', first.inputs);
const summative = academic('PHYS11-U03-EX98', 3, 'motion-constant', first.inputs);
for (const [item, slo, assessment] of [[formative, 'P-11-B-11', 'Formative'],
  [summative, 'P-11-B-04', 'Summative']]) {
  Object.assign(item.source, {slo:[slo], assessment, frameworkCognitiveLevels:{[slo]:'Application'}});
}
formative.source.strictSummativeEligible = false;
const unit3Fixture = {...fixtureContracts, 3:{...units[3],originalPractice:false,
  models:{[formative.source.id]:formative.model,[summative.source.id]:summative.model},
  approvedRecordSha256:{[formative.source.id]:recordSha256(formative),[summative.source.id]:recordSha256(summative)}}};
const cumulativeFixture = {...expansion, units:[...expansion.units,
  {unit:3,ownerReview,publicationRights,records:[formative,summative]}]};
assert.ok(Object.keys(units[3].models).every(id=>/^phys11-u03-original-alt[0-9]{2}$/.test(id)));
assert.throws(() => inspect(cumulativeFixture), /exact approved unit set/);
const inspectUnit3 = bundle => readApprovedExpansion(...pinned(bundle), basePin, unit3Fixture);
assert.deepEqual(inspectUnit3(cumulativeFixture)[1].records.map(item=>item.source.assessment), ['Formative','Summative']);
const tampered = structuredClone(cumulativeFixture);
tampered.units[1].records[0].title = 'Changed after review';
assert.throws(() => inspectUnit3(tampered), /reviewed fingerprints/);
const original = structuredClone(formative);
original.id = 'lab-phys11-u03-original-alt01';
original.kind = 'exercise';
Object.assign(original.source,{id:'phys11-u03-original-alt01',kind:'exercise',type:'independent_original_practice',
  textbookNumber:'Not applicable',printedPages:'Not applicable',status:'provisional_ai_reviewed'});
const originalContracts = {...fixtureContracts, 3:{...units[3],models:{[original.source.id]:original.model},
  approvedRecordSha256:{[original.source.id]:recordSha256(original)}}};
const originalFixture = {...expansion,units:[...expansion.units,{
  unit:3,ownerReview:'standing_policy_ai_reviewed',publicationRights:'independent_original_content',records:[original]
}]};
const inspectOriginal = bundle => readApprovedExpansion(...pinned(bundle),basePin,originalContracts);
assert.equal(inspectOriginal(originalFixture)[1].records[0].review,'Provisionally AI-reviewed');
for (const change of [
  entry => entry.ownerReview = 'approved_student_release',
  entry => entry.publicationRights = 'cleared_for_publication',
  entry => entry.records[0].source.strictSummativeEligible = true,
  entry => entry.records[0].source.status = 'approved_for_publication',
  entry => entry.records[0].source.type = 'original_nbf_textbook',
  entry => entry.records[0].source.printedPages = '52',
  entry => entry.records[0].source.teacherReviewRequired = true,
  entry => entry.records[0].modes.push('test'),
  entry => entry.records[0].question = 'Modified draft',
]) {
  const modified=structuredClone(originalFixture);
  change(modified.units[1]);
  assert.throws(() => inspectOriginal(modified));
}
assert.throws(() => assembleOverlay([], read, [inspectUnit3(cumulativeFixture)[1]]), /held for private review/);

for (const change of [
  source => source.assessment = 'Summative',
  source => source.strictSummativeEligible = true,
  source => source.slo.push('P-11-B-13'),
  source => source.frameworkCognitiveLevels['P-11-B-11'] = 'Understanding',
  source => source.kind = 'exercise'
]) {
  const copy = structuredClone(cumulativeFixture);
  change(copy.units[1].records[0].source);
  assert.throws(() => inspectUnit3(copy), /Invalid, duplicated or held/);
}
const base=readApprovedProjection(...pinned({schema:'psn-unit1-student-v1',revision:exact,ownerReview,publicationRights,records:[first]}));
const [extra] = inspect(expansion);
const componentModel = models['vector-components'].calculate;
const resolution = componentModel({magnitude:10,direction:120});
assert.ok(Math.abs(resolution.x+5)<1e-12 && Math.abs(resolution.y-5*Math.sqrt(3))<1e-12);
assert.equal(componentModel({magnitude:23,direction:270}).x,0);
assert.equal(componentModel({magnitude:23,direction:360}).y,0);
assert.throws(() => componentModel({magnitude:-1,direction:20}),RangeError);
assert.throws(() => componentModel({magnitude:10,direction:''}),RangeError);
const sum = models['vector-resultant'].calculate;
assert.deepEqual(sum({ax:3,ay:4,bx:-3,by:-4}),{ax:3,ay:4,bx:-3,by:-4,x:0,y:0,magnitude:0,direction:null});
assert.deepEqual(sum({ax:1,ay:0,bx:-1,by:-2}),{ax:1,ay:0,bx:-1,by:-2,x:0,y:-2,magnitude:2,direction:270});
assert.throws(() => sum({ax:101,ay:0,bx:0,by:0}),RangeError);

const calculate = (model,value) => models['vector-' + model].calculate(value);
const close = (actual, expected) => assert.ok(Math.abs(actual-expected) < 1e-10, String(actual));
close(calculate('cartesian',{ax:-3,ay:-3}).direction,225);
assert.equal(calculate('cartesian',{ax:0,ay:0}).direction,null);
close(calculate('components',{magnitude:250,direction:120}).x,-125);
close(calculate('recover',{component:-40,direction:180,axis:0}).magnitude,40);
assert.equal(calculate('recover',{component:0,direction:90,axis:0}).status,'underdetermined');
assert.equal(calculate('recover',{component:1,direction:90,axis:0}).status,'inconsistent');
assert.equal(calculate('recover',{component:-1,direction:0,axis:0}).status,'inconsistent');
assert.throws(() => calculate('recover',{component:5,direction:45,axis:0.5}),RangeError);
const ab={ax:2,ay:3,az:4,bx:5,by:-1,bz:2};
const ordered=calculate('products',ab);
const reversed=calculate('products',{ax:ab.bx,ay:ab.by,az:ab.bz,bx:ab.ax,by:ab.ay,bz:ab.az});
assert.equal(ordered.dot,15);
assert.equal(reversed.dot,ordered.dot);
assert.deepEqual(ordered.cross,[10,16,-17]);
assert.deepEqual(reversed.cross,ordered.cross.map(n => -n));
close(ordered.crossMagnitude,Math.sqrt(645));
close(ordered.aOnB,15/Math.sqrt(30));
assert.equal(calculate('products',{ax:1,ay:0,bx:0,by:0}).aOnB,null);
assert.equal(calculate('products',{ax:1,ay:0,bx:0,by:0}).angle,null);
assert.equal(calculate('polar-products',{a:2,b:3,angleA:20,angleB:200}).dot,-6);
assert.equal(calculate('polar-products',{a:2,b:3,angleA:20,angleB:290}).cross[2],-6);
close(calculate('product-ratio',{ratio:1}).angles[0],45);
const angles=(dotMagnitude,crossMagnitude) => calculate('product-angles',{dotMagnitude,crossMagnitude}).angles;
angles(1,1).forEach((angle,i) => close(angle,[45,135][i]));
assert.deepEqual(angles(0,2),[90]);
assert.deepEqual(angles(2,0),[0,180]);
assert.deepEqual(angles(0,0),[]);
assert.throws(() => angles(-1,1),RangeError);

const held = structuredClone(second);
held.source.status = 'teacher_review_required';
held.source.teacherReviewRequired = true;
const draft = {schema:'psn-unit2-review-v1',sourceSha256:basePin,ownerReview:'pending',publicationRights:'pending',records:[held]};
const draftBytes = Buffer.from(JSON.stringify(draft));
const privateUnit = readPrivateReview(draftBytes,sha(draftBytes));
assert.throws(() => readPrivateReview(draftBytes,basePin),/digest/);
assert.throws(() => assembleOverlay(base,read,[privateUnit]),/explicit private review/);
assert.throws(() => readApprovedExpansion(draftBytes,exact,sha(draftBytes),basePin,fixtureContracts));
const privateOverlay = assembleOverlay(base,read,[privateUnit],{privateReview:true});
assert.match(privateOverlay.get('numerical-laboratory/interface/index.html'),/Private Unit 2 review/);
assert.doesNotMatch(privateOverlay.get('portal/learning-catalog.json'),/numerical-lab-unit2/);
assert.match(privateOverlay.get('numerical-laboratory/interface/approved-activities.js'),/PSNLabReviewUnits/);

const legacy = assembleOverlay(base,read);
const cumulative = assembleOverlay(base,read,[extra]);
assert.deepEqual([...cumulative.keys()].filter(key=>!legacy.has(key)).sort(),
  ['numerical-laboratory/vectors.js','portal/unit-02-numericals.html','portal/unit-02.html']);
assert.deepEqual([...cumulative], [...assembleOverlay(base,read,[extra])]);
assert.equal(cumulative.get('portal/unit-01.html'),legacy.get('portal/unit-01.html'));
for (const page of ['exam-quick-access.html','index.html','simulations.html','unit-02-numericals.html']) {
  assert.match(cumulative.get('portal/' + page),/data-lab-unit="2"/);
  assert.doesNotMatch(legacy.get('portal/' + page) || '',/data-lab-unit="2"/);
}
const reviewBase = name => name === 'portal/exam-quick-access.html'
  ? (legacy.get(name) || read(name)) + '<!-- approved restricted-link cleanup already applied -->'
  : legacy.get(name) || read(name);
const previewDiscovery = assembleOverlay(base,read,[privateUnit],{privateReview:true,reviewBase});
assert.match(previewDiscovery.get('portal/exam-quick-access.html'),/Private review/);
assert.match(previewDiscovery.get('portal/exam-quick-access.html'),/cleanup already applied/);
assert.doesNotMatch(previewDiscovery.get('portal/exam-quick-access.html'),/Private review.*Private review/);
assert.throws(() => assembleOverlay(base,read,[extra],{reviewBase}),/private only/);
assert.match(cumulative.get('portal/unit-02.html'),/numerical-laboratory\/interface\/\?unit=2/);
assert.match(cumulative.get('numerical-laboratory/interface/index.html'),/vectors\.js/);
assert.doesNotMatch(legacy.get('numerical-laboratory/interface/index.html'),/vectors\.js/);
const liveCatalogue=JSON.parse(cumulative.get('portal/learning-catalog.json'));
const grade=liveCatalogue.grades.find(grade=>grade.grade===11);
assert.equal(grade.units.find(unit=>unit.unit===1).resourceIds[0],'numerical-lab-unit1');
assert.equal(grade.units.find(unit=>unit.unit===2).resourceIds[0],'numerical-lab-unit2');

if (process.argv[2]) {
  const output=fs.realpathSync(process.argv[2]);
  assert.ok(!output.startsWith(root + path.sep) && output!==root,'Keep rehearsals outside the checkout');
  let reviewed = base;
  if (process.argv[3]) {
    const bytes=fs.readFileSync(process.argv[3]);
    reviewed=readApprovedProjection(bytes,JSON.parse(bytes).revision,sha(bytes));
    assert.equal(reviewed.length,15);
  }
  const preview = {...extra, records:extra.records.map(record=>({...record,
    title:record.model==='vector-components'?'Synthetic displacement resolution':'Synthetic displacement addition',
    review:'Synthetic fixture', publication:'Local rehearsal only',
    source:{id:record.source.id.toLowerCase(),label:'Synthetic rehearsal',type:'synthetic_fixture',slo:[]}
  }))};
  cumulative.clear();
  for (const entry of assembleOverlay(reviewed,read,[preview])) cumulative.set(...entry);
  for (const [name,content] of cumulative) {
    const file=path.join(output,name);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    const labelled=name.endsWith('/interface/index.html') ? content.replace('<head>', '<head>\n<meta name="robots" content="noindex,nofollow">')
      .replace('<body class="psn-student-lab">','<body class="psn-student-lab"><p>Local rehearsal · Unit 2 fixtures are synthetic.</p>') : content;
    fs.writeFileSync(file,labelled);
  }
}
console.log('PASS cumulative contracts, fail-closed production admission, Unit 1 links, vector oracles and deterministic composition.');


/* Reference-only companion must never bind held data or invent an activity. */
{
  const {renderSourceCompanion,groups}=require('../local-dev/math-foundation/interface/source-companion.cjs');
  for (const unit of [3,4]) {
    const count=unit===3?16:17;
    const prefix='lab-phys11-u0'+unit+'-original-alt';
    const models=unit===3?['motion-constant','motion-constant','motion-projectile','motion-collision','motion-sticking','motion-braking','motion-angle-ratio','motion-runway','motion-projectile','motion-cliff','motion-collision','jump','horizontal','paired-kinematics','drop','motion-projectile']:['rotation-sector','rotation-arc','rotation-rim','rotation-start','rotation-stop','rotation-two-marks','rotation-tether','rotation-track','rotation-crest','rotation-friction','rotation-habitat','rotation-rod','rotation-sphere','rotation-torque','rotation-assembly','rotation-conserve','rotation-centrifuge'];
    const sample=Array.from({length:count},(_,i)=>({id:prefix+String(i+1).padStart(2,'0'),unit:'Unit '+unit,model:models[i],source:{type:'independent_original_practice'}}));
    const href='../numerical-laboratory/interface/?unit='+unit;
    const html=renderSourceCompanion(unit,sample,href);
    const rows=groups[unit].flatMap(g=>g[1]);
    assert.equal(rows.length,unit===3?20:17);
    assert.equal(new Set(groups[unit].flatMap(([g,rs])=>rs.map(r=>g+':'+r[0]))).size,rows.length);
    assert.match(html,/not the original questions or exact textbook solutions/);
    const links=[...html.matchAll(/href="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(links.length,unit===3?17:17);
    assert.ok(links.every(link=>sample.some(r=>link===href+'#'+r.id)));
    assert.throws(()=>renderSourceCompanion(unit,sample.slice(1),href),/complete selected original batch/);
    assert.throws(()=>renderSourceCompanion(unit,sample,'https://external.example/'),/Unexpected companion route/);
    const held=sample.map(r=>({...r,source:{type:'held'}}));
    assert.throws(()=>renderSourceCompanion(unit,held,href),/complete selected original batch/);
    assert.equal(rows.filter(r=>r[3]==='gap').length,unit===3?3:0);
    assert.equal(rows.filter(r=>r[3]==='partial').length,unit===3?0:11);
    assert.throws(()=>renderSourceCompanion(unit,sample.map((r,i)=>i===0?{...r,model:'incorrect-model'}:r),href),/Companion model binding mismatch/);
  }
  console.log('PASS reference-only companion: 37 positions, 34 valid links, 11 partial and 3 gap dispositions; held records rejected.');
}

{
  const old = require('../local-dev/math-foundation/interface/units.cjs');
  const next = require('../local-dev/math-foundation/interface/expanded-original-units.cjs');
  const pins = require('../local-dev/math-foundation/interface/original-expansion-pins.json');
  assert.equal(Object.keys(pins).length,12);
  for (const [number,expected] of [[3,18],[4,25],[5,2]]) {
    assert.equal(Object.keys(next[number].models).length,expected);
    assert.equal(Object.keys(next[number].approvedRecordSha256).length,expected);
    for (const [id,digest] of Object.entries(old[number]?.approvedRecordSha256??{})) {
      assert.equal(next[number].approvedRecordSha256[id],digest);
      assert.equal(next[number].models[id],old[number].models[id]);
    }
  }
  const {assembleOverlay}=require('../local-dev/math-foundation/interface/release-overlay.cjs');
  assert.throws(()=>assembleOverlay([],()=>'', [{unit:next[5],records:[]}]),/complete cumulative original-practice/);
  console.log('PASS additive 71-record profile preserves historical contracts and rejects incomplete Unit 5 selection.');
}
