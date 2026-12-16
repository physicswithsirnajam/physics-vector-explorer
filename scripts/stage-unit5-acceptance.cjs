'use strict';
// Keyless, localhost-only QA. Never supplies new approval, rights or signing metadata.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'), lab='local-dev/math-foundation/';
const {assembleOverlay,readApprovedProjection,readApprovedExpansion,recordSha256}=
  require('../local-dev/math-foundation/interface/release-overlay.cjs');
const sha=x=>createHash('sha256').update(x).digest('hex');
const input=fs.readFileSync(process.argv[2]);
const out=path.resolve(process.argv[3]);
assert.ok(!out.startsWith(root+path.sep)&&out!==root,'QA output must remain outside repository.');
const revision=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const livePin='b1ca023ee2ef9d5a930d70d02ba9f347dc602a98b6693134eb1ac46bb99b7566';
assert.equal(sha(input),livePin,'The retained 71-activity public snapshot changed; stop rather than substitute.');
const catalogue=input.toString().match(/^globalThis\.PSNApprovedActivities = (\[.*\]);globalThis\.PSNAcademicOnly = true;globalThis\.PSNStudentRelease = true;/s);
assert.ok(catalogue,'Published catalogue must be JSON, not executable input.');
const retained=JSON.parse(catalogue[1]);
const inventoryRoot=path.join(root,'docs/numerical-laboratory/pages-deployment');
const registered=JSON.parse(fs.readFileSync(path.join(inventoryRoot,'SOURCE_POSITION_REGISTER.json')))
  .units.find(u=>u.unit===5).numberedPositions;
const coverage=fs.readFileSync(path.join(inventoryRoot,'UNIT5_ACCEPTANCE_CROSSWALK.md'),'utf8');
const rows=[...coverage.matchAll(/^\| ((?:EX|AS|NP)[0-9]{2}),.*$/gm)];
assert.deepEqual(rows.map(r=>r[1]).sort(),registered.map(r=>r.position.split('-').at(-1)).sort());
assert.deepEqual(['Equivalent method','Partial','Gap'].map(k=>rows.filter(r=>
  r[0].includes('**'+k+'**')||r[0].includes('**'+k+',')).length),[9,2,0]);
assert.ok(registered.every(r=>r.status==='held_rights_and_academic_review'));
const ids=records=>records.map(r=>r.id);
assert.equal(retained.length,71);
assert.equal(new Set(ids(retained)).size,71);
const raw=n=>retained.filter(r=>r.unit==='Unit '+n).map(({review,publication,...record})=>record);
assert.deepEqual([1,2,3,4,5].map(n=>raw(n).length),[15,11,18,25,2]);
const selection=[
  ['guide-cycle','03','382a3a8cbb261fdcfaf1107e7866634b8b9ffd4d1212a2f7e1012a15b6269b24'],
  ['tow-survey','04','7013b01a89fddc35beaf89ac2563f2505fb7dbc624c6d76662994991c9f79ceb'],
  ['kinetic-derivation','06','f2f6c92dd173ed7ea6bd1a547ed9d3ca56127f4d7a76cf2923ae52576aa360e5'],
];
const coreMethods=process.argv.includes('--core-methods');
const methods=coreMethods || process.argv.includes('--methods');
const core=selection.map(([name,number,pin])=>{
  const r=JSON.parse(fs.readFileSync(path.join(root,lab,'unit5-review',name+'.json')));
  assert.equal(r.id,'lab-phys11-u05-original-alt'+number);
  assert.equal(recordSha256(r),pin);
  assert.equal(r.source.teacherReviewRequired,true);
  assert.equal(r.source.status,'candidate');
  assert.equal(r.source.strictSummativeEligible,false);
  return r;
});
const extended=methods ? require('../local-dev/math-foundation/unit5-review/methods/selection.cjs').records() : [];
const selected=coreMethods ? [...core,...extended.filter(r=>!r.id.endsWith('alt12'))] : methods ?
  [...core,require('../local-dev/math-foundation/unit5-review/lamp-budget.json'),...extended] : core;
const expectedCount=retained.length+selected.length;
if (methods) {
  const spec=JSON.parse(fs.readFileSync(path.join(inventoryRoot,'UNIT5_FINAL_REVIEW_SELECTION.json')));
  const manifest=coreMethods?spec.core:[...spec.core,...spec.supplementary];
  assert.equal(expectedCount,coreMethods?79:81);
  assert.deepEqual(selected.map(r=>r.id).sort(),manifest.map(r=>r.id).sort());
  for (const r of selected) assert.equal(recordSha256(r),manifest.find(x=>x.id===r.id).canonicalSha256);
}
const make=(schema,extra)=>Buffer.from(JSON.stringify({schema,revision,...extra}));
/* The signed system is not invoked. Recreate the existing issued selections only:
 * declarations here describe already-public 71, not any prospective candidates. */
const foundation=make('psn-unit1-student-v1',{ownerReview:'approved_student_release',
  publicationRights:'cleared_for_publication',records:raw(1)});
const prior=[2,3,4,5].map(n=>({unit:n,ownerReview:n===2?'approved_student_release':'standing_policy_ai_reviewed',
  publicationRights:n===2?'cleared_for_publication':'independent_original_content',records:raw(n)}));
const expansion=make('psn-lab-expansion-v1',{baseProjectionSha256:sha(foundation),units:prior});
const staged71=assembleOverlay(readApprovedProjection(foundation,revision,sha(foundation)),
  name=>fs.readFileSync(path.join(root,name),'utf8'),
  readApprovedExpansion(expansion,revision,sha(expansion),sha(foundation)));
const pathname='numerical-laboratory/interface/';
const bundle=staged71.get(pathname+'approved-activities.js');
const reconstructed=JSON.parse(bundle.slice(bundle.indexOf(' = ')+3,bundle.indexOf(';globalThis.PSNAcademicOnly')));
assert.deepEqual(reconstructed,retained,'All 71 canonical records and their order must match live.');
const unapproved=make('psn-lab-expansion-v1',{baseProjectionSha256:sha(foundation),
  units:prior.map(x=>x.unit===5?{...x,records:[...x.records,...selected]}:x)});
assert.throws(()=>readApprovedExpansion(unapproved,revision,sha(unapproved),sha(foundation)),
  /exact approved record set/,'Production must reject every expanded selection.');
const reviewTree=new Map(staged71);
const preview=selected.map(r=>({...r,source:{...r.source,type:'development_fixture'},
  review:'Owner review pending',publication:'Acceptance preview only; not published'}));
assert.equal(new Set(ids([...retained,...preview])).size,expectedCount);
reviewTree.set(pathname+'unit5-review-candidates.js','globalThis.PSNPrivateActivities = '+
  JSON.stringify([...retained,...preview])+';');
const index=reviewTree.get(pathname+'index.html');
reviewTree.set(pathname+'index.html',index
  .replace('<head>','<head><meta name="robots" content="noindex,nofollow">')
  .replace('<body class="psn-student-lab">','<body class="psn-student-lab"><p role="note" class="frame">Offline Unit 5 acceptance preview only. Candidates await owner review.</p>')
  .replace('  <script src="catalogue.js" defer></script>',
    '  <script src="unit5-review-candidates.js" defer></script>\n  <script src="catalogue.js" defer></script>'));
if (methods) {
  const prefix=lab+'unit5-review/methods/';
  const adapter='numerical-laboratory/motion-review.js';
  reviewTree.set(adapter,require('../local-dev/math-foundation/unit5-review/methods/selection.cjs').attachAdapters(reviewTree.get(adapter)));
  reviewTree.set(pathname+'method-models.js',fs.readFileSync(path.join(root,prefix,'models.js')));
  reviewTree.set(pathname+'method-graphs.css',fs.readFileSync(path.join(root,prefix,'graphs.css')));
  const html=reviewTree.get(pathname+'index.html');
  const math='<script src="../math.js"';
  assert.ok(html.includes(math));
  reviewTree.set(pathname+'index.html',html.replace(math,'<link rel="stylesheet" href="method-graphs.css"><script src="method-models.js" defer></script>'+math));
}
const desk='portal/unit-05.html';
const nav=reviewTree.get(desk);
assert.ok(nav.includes('</nav>'));
reviewTree.set(desk,nav.replace('</h1>','</h1><nav aria-label="Unit 5 Laboratory review candidates"><ul>'+
  preview.map(r=>'<li><a href="../'+pathname+'?unit=5#'+r.id+'">'+r.id+'</a></li>').join('')+
  '</ul></nav>'));
const dependencies=['portal/unit-03-motion-engine.js','portal/unit-03-collision-engine.js',
  'portal/assets/physics-with-sir-najam-official-logo.png','shared/navigation.css','shared/navigation.js',
  'shared/sitewide-science-print-v112.css','shared/print-watermark-v70.css'];
fs.mkdirSync(out);
for(const [name,overlay] of [['retained71',staged71],['review'+expectedCount,reviewTree]]) {
  const entries=new Map(dependencies.map(f=>[f,fs.readFileSync(path.join(root,f))]));
  for (const [key,value] of overlay) entries.set(key,value);
  for (const [key,value] of entries) {
    assert.ok(/^(numerical-laboratory\/|portal\/|shared\/|student-guide\.html$)/.test(key));
    const destination=path.join(out,name,key);
    fs.mkdirSync(path.dirname(destination),{recursive:true});
    fs.writeFileSync(destination,value,{flag:'wx'});
  }
}
console.log(JSON.stringify({revision,retained:retained.length,review:expectedCount,retainedSourceSha256:livePin,
  retainedCanonicalSha256:recordSha256(retained),core:selection.map(([,id,sha256])=>({id,sha256})),
  entitledNewRecords:0,signed:false,...(methods ? {productionGateRejectsExpandedScope:true,reviewPayloads:selected.map(r=>[r.source.id,recordSha256(r)])} : {productionGateRejects74:true})},null,2));
