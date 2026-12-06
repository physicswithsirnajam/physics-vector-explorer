#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V338: retain immutable source indexes and ungraded academic holds, add real Unit 7–8 discovery. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const finders=[
 ['portal/textbook-resource-finder.html','numericals','verified-textbook-index-v103.json',28],
 ['portal/descriptive-answer-finder.html','descriptive','verified-descriptive-index-v104.json',64],
 ['portal/slo-study-finder.html','slo','verified-slo-study-index-v106.json',48]
];
const common=read('portal/unit78-finder-v338.js'),css=read('portal/unit78-finder-v338.css');
assert.ok(fs.existsSync(path.join(root,'.nojekyll')),'GitHub Pages static publishing must bypass Jekyll: otherwise Unit8 teacher-review Markdown containing TeX braces fails the Pages build');
assert.equal(fs.readFileSync(path.join(root,'.nojekyll'),'utf8'),'','The .nojekyll marker should be an empty file at publishing root');
assert.ok(common.includes('unit78-discovery')&&common.includes('datasets')&&common.includes('sourceNotice'));
assert.match(common,/NOT a verified original textbook end-exercise answer/);
assert.ok(!/localStorage|sessionStorage|indexedDB|initializeApp|firebaseConfig|uploadResult|sendBeacon|innerHTML\s*=/.test(common));
assert.ok(css.includes('@media(max-width:420px)')&&css.includes('focus-visible'));
for(const [file,kind,index,count] of finders){
 const src=read(file);
 assert.ok(src.includes('data-psn-finder-scope="'+kind+'"'),file+' scope');
 assert.ok(src.includes('<option value="7">Unit 7')&&src.includes('<option value="8">Unit 8'),file+' missing Unit 7/8');
 assert.ok(src.includes('All Units 1–8 (source links and topic previews)'),file+' stale dropdown');
 assert.ok(src.includes('./unit78-finder-v338.js?v=338')&&src.includes('./unit78-finder-v338.css?v=338'));
 assert.ok(src.includes(index),'Previous independently indexed sources lost');
 assert.ok(!/firebaseConfig|initializeApp|FIREBASE_APPCHECK_DEBUG_TOKEN|sendReport/.test(src));
}
assert.equal(json('portal/verified-textbook-index-v103.json').entries.length,28);
assert.equal(json('portal/verified-descriptive-index-v104.json').records.length,64);
assert.equal(json('portal/verified-slo-study-index-v106.json').entries.length,48);
const links=[
 ['portal/unit-07-learning-desk-v320.html','guided-practice'],
 ['portal/unit-07-topic72-deformation-v162.html','calculator'],
 ['portal/unit-08-learning-desk-v320.html','worked-example-finder'],
 ['portal/unit-08-topic81-thermal-equilibrium-v225.html','example81'],
 ['portal/unit-08-topic82-kinetic-gases-work-v226.html','example82'],
 ['portal/unit-08-topic84-first-law-v228.html','example83'],
 ['portal/unit-08-topic88-carnot-engine-v232.html','example84'],
 ['portal/unit-08-topic89-refrigerator-v233.html','example85'],
 ['portal/unit-08-topic810-entropy-v234.html','example86']
];
for(const [page,id] of links){
 const text=read(page);
 assert.ok(new RegExp('id=["\\x27]'+id+'["\\x27]').test(text),'Proposed source link does not exist: '+page+'#'+id);
}
for(const page of ['portal/unit-07-learning-intro-v145.html','portal/unit-07-topic73-elastic-energy-v163.html','portal/unit-08-topic83-gas-laws-v227.html','portal/unit-08-topic85-heat-engine-v229.html','portal/unit-08-topic86-reversible-processes-v230.html','portal/unit-08-topic87-second-law-v231.html','portal/unit-08-learning-desk-v320.html','portal/textbook-exercise-status-v216.html'])assert.ok(fs.existsSync(path.join(root,page)));
const dashboard=read('portal/index.html'),hub=read('portal/learning-hub.js');
assert.ok(dashboard.includes('Explore Units 1–10 (Units 7–10 provisional, ungraded)'),'Units7–10 are discoverable as ungraded practice');
assert.ok(dashboard.includes('Browse all units with study or practice resources'));
assert.ok(dashboard.includes('./release-check-v338.html'));
assert.ok(hub.includes('Unit 7 has '+ require('./lib/unit7-live-inventory.cjs').count +' provisional ungraded MCQs')&&hub.includes('Unit 8 has '+u8Live.count+' independently authored provisional ungraded MCQs')&&hub.includes('Unit 9 Waves has '+require('./lib/grade11-live-inventory.cjs').counts.get(9)+' original ungraded MCQs'),'Unit7/8 existing banks and Unit9 new bank independently described');
assert.ok(hub.includes('Number(u.partialTestBuilderMcqCount)>0'),'Public provisional resource access gate preserved');
assert.equal(json('question-bank/manifest.json').grades.find(g=>g.grade===11).totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const grade=json('portal/learning-catalog.json').grades.find(g=>g.grade===11);
const u7=grade.units.find(u=>u.unit===7),u8=grade.units.find(u=>u.unit===8);
assert.equal(u7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);assert.equal(u8.partialTestBuilderMcqCount,u8Live.count);
for(const u of [u7,u8]){
 assert.equal(u.questionBankCount,0);assert.equal(u.assessmentStatus,'not-published');assert.equal(u.cloudResultSaving,false);assert.equal(u.examReady,false);
}
const hold50=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const hold14=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(hold50.length,51);assert.equal(hold14.length,15);
assert.ok(hold50.slice(1).every(x=>x.endsWith(',HOLD')));assert.ok(hold14.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
const version=read('portal/release-check-v338.html');
assert.match(version,/V338 source-linked Units 7–8 navigation/);
for (const marker of ['V339 · Mix Units 7 + 8 button','V339 · Grouped scenarios preserve mixed-unit allocation','V339 · Unit 7/8 results cannot upload grades','?units=7%2C8','V342 · New 60-MCQ adapter released','Current · Manifest '+u8Live.pretty+' and Set4 source']) assert.ok(version.includes(marker),'V340 release checker missing: '+marker);
assert.match(version,/<img\s+src="\.\/assets\/physics-with-sir-najam-official-logo\.png"[^>]+alt="[^"]+"/,'V338 must retain the exact official image branding with meaningful alt text');
assert.equal((version.match(/sitewide-science-print-v112\.js\?v=112/g)||[]).length,1,'V338 public checker must load the official science/print-watermark layer exactly once');
assert.doesNotMatch(version,/shared\/navigation\.js/,'V338 release checker uses a direct science/print loader rather than two competing loaders');
assert.ok(version.includes('cache:\\x27no-store\\x27')||version.includes("cache:'no-store'"));
assert.ok(version.includes('credentials:\\x27omit\\x27')||version.includes("credentials:'omit'"));
assert.ok(!/localStorage|sessionStorage|indexedDB|sendBeacon|uploadResult|postMessage/.test(version));
assert.ok(version.includes('Latest source detected')&&version.includes('Older source detected'));
assert.ok(read('build-your-physics-test.html').includes('const n=i+1,live=n<=10'));
assert.ok(read('portal/exam-quick-access.html').includes('<option value="8">Unit 8 — Heat and Thermodynamics (ungraded practice)'));
console.log('V338 STATIC PASS: Units7/8 accessible from three source finders and dashboard with real source anchors; immutable original 28/64/48 indexes, 48 Unit8 and 2352 total; no new school scoring, SLO certification, storage or original exercise release.');

// V416 selected-note release: each immutable topic bank has exact keys, rights and scenario integrity.
{
 const qc416=json('quality/master-progress/v416-u8-topics84-810-release-qc.json');
 assert.deepEqual(qc416.reviews.map(r=>r.topic),['8.4','8.5','8.6','8.7','8.8','8.9','8.10']);
 let selected416=0;
 for(const r of qc416.reviews){const p='question-bank/grade-11/'+r.releaseBank,b=json(p);assert.equal(require('node:crypto').createHash('sha256').update(read(p)).digest('hex'),r.releaseBankSha256);assert.deepEqual(b.questions.map(q=>q.id),r.selectedIds);selected416+=b.questions.length;const groups=new Map();for(const q of b.questions){assert.equal(q.topic,r.topic);assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);assert.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);assert.equal(q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).optionId,q.correctOptionId);assert.equal(q.teacherReviewDecision,'PENDING');assert.ok(!q.schoolScoredEligible&&!q.studentScoreCloudSave&&!q.officialItemLevelCertified&&!q.independentHumanTeacherCertified&&!q.originalNbfExercise&&!q.originalGuidebookExercise);if(q.stimulusSetId){if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);groups.get(q.stimulusSetId).push(q);}}for(const v of groups.values()){assert.equal(v.length,4);assert.ok(v.every(q=>q.stimulusText===v[0].stimulusText));}assert.equal(groups.size,r.counts.scenarioGroups);assert.equal(b.questions.length,r.counts.proposed);assert.equal(r.dispositions.length,r.sourceCount);assert.equal(r.dispositions.filter(x=>x.disposition==='proposed_provisional_v416').length,b.questions.length);}
 assert.equal(selected416,qc416.additionalCount);
}

// V417: independently retain prior identity dispositions and test every added bank.
{
 const old=json('quality/master-progress/v416-u8-topics84-810-release-qc.json'), now=json('quality/master-progress/v417-u8-cumulative-original-release-qc.json');
 assert.deepEqual(now.reviews.map(r=>r.topic),old.reviews.map(r=>r.topic));
 let n=0,groups=0;const seen=new Set(),stems=new Set();
 for(const r of now.reviews){const prior=old.reviews.find(x=>x.topic===r.topic),p='question-bank/grade-11/'+r.releaseBank,b=json(p),before=new Map(prior.dispositions.map(d=>[d.id,d.disposition])),after=new Map(r.dispositions.map(d=>[d.id,d.disposition]));
  assert.equal(r.sourceCount,prior.sourceCount);assert.equal(after.size,before.size);assert.equal(r.sourceSha256,prior.sourceSha256);
  for(const [id,d] of before){if(d==='source_provenance_hold')assert.equal(after.get(id),d);if(d==='proposed_provisional_v416')assert.equal(after.get(id),'integrated_v416');if(after.get(id)==='proposed_provisional_v417')assert.equal(d,'retained_for_further_source_and_duplicate_QC');}
  assert.equal(require('node:crypto').createHash('sha256').update(read(p)).digest('hex'),r.releaseBankSha256);assert.deepEqual(b.questions.map(q=>q.id),r.selectedIds);assert.equal(b.questions.length,r.counts.proposed);assert.equal(r.dispositions.filter(d=>d.disposition==='proposed_provisional_v417').length,b.questions.length);
  const byGroup=new Map();for(const q of b.questions){assert.equal(q.topic,r.topic);assert.equal(after.get(q.id),'proposed_provisional_v417');assert.ok(!seen.has(q.id));seen.add(q.id);const s=q.stem.trim().normalize('NFC');assert.ok(!stems.has(s));stems.add(s);assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);assert.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);assert.equal(q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).optionId,q.correctOptionId);assert.ok(!q.schoolScoredEligible&&!q.studentScoreCloudSave&&!q.secureExam&&!q.officialItemLevelCertified&&!q.independentHumanTeacherCertified&&!q.originalNbfExercise&&!q.originalGuidebookExercise);assert.equal(q.teacherReviewDecision,'PENDING');if(q.stimulusSetId){if(!byGroup.has(q.stimulusSetId))byGroup.set(q.stimulusSetId,[]);byGroup.get(q.stimulusSetId).push(q);}}
  for(const v of byGroup.values()){assert.equal(v.length,4);assert.ok(v.every(q=>q.stimulusText===v[0].stimulusText));}assert.equal(byGroup.size,r.counts.scenarioGroups);n+=b.questions.length;groups+=byGroup.size;
 }assert.equal(n,now.additionalCount);assert.equal(groups,now.scenarioGroups-old.scenarioGroups);
}

// V418: preserve cumulative identity dispositions and verify every new immutable bank.
{
 const old=json('quality/master-progress/v417-u8-cumulative-original-release-qc.json'), now=json('quality/master-progress/v418-u8-cumulative-original-release-qc.json');
 assert.deepEqual(now.reviews.map(r=>r.topic),old.reviews.map(r=>r.topic));
 let n=0,groups=0;const seen=new Set(),stems=new Set();
 for(const r of now.reviews){const prior=old.reviews.find(x=>x.topic===r.topic),p='question-bank/grade-11/'+r.releaseBank,b=json(p),before=new Map(prior.dispositions.map(d=>[d.id,d.disposition])),after=new Map(r.dispositions.map(d=>[d.id,d.disposition]));
  assert.equal(r.sourceCount,prior.sourceCount);assert.equal(after.size,before.size);assert.equal(r.sourceSha256,prior.sourceSha256);
  for(const [id,d] of before){if(d==='source_provenance_hold'||d==='integrated_v416')assert.equal(after.get(id),d);if(d==='proposed_provisional_v417')assert.equal(after.get(id),'integrated_v417');if(after.get(id)==='proposed_provisional_v418')assert.equal(d,'retained_for_further_source_and_duplicate_QC');}
  assert.equal(require('node:crypto').createHash('sha256').update(read(p)).digest('hex'),r.releaseBankSha256);assert.deepEqual(b.questions.map(q=>q.id),r.selectedIds);assert.equal(b.questions.length,r.counts.proposed);assert.equal(r.dispositions.filter(d=>d.disposition==='proposed_provisional_v418').length,b.questions.length);
  const byGroup=new Map();for(const q of b.questions){assert.equal(q.topic,r.topic);assert.equal(after.get(q.id),'proposed_provisional_v418');assert.ok(!seen.has(q.id));seen.add(q.id);const s=q.stem.trim().normalize('NFC');assert.ok(!stems.has(s));stems.add(s);assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);assert.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);assert.equal(q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).optionId,q.correctOptionId);assert.ok(!q.schoolScoredEligible&&!q.studentScoreCloudSave&&!q.secureExam&&!q.officialItemLevelCertified&&!q.independentHumanTeacherCertified&&!q.originalNbfExercise&&!q.originalGuidebookExercise);assert.equal(q.teacherReviewDecision,'PENDING');if(q.stimulusSetId){if(!byGroup.has(q.stimulusSetId))byGroup.set(q.stimulusSetId,[]);byGroup.get(q.stimulusSetId).push(q);}}
  for(const v of byGroup.values()){assert.equal(v.length,4);assert.ok(v.every(q=>q.stimulusText===v[0].stimulusText));}assert.equal(byGroup.size,r.counts.scenarioGroups);n+=b.questions.length;groups+=byGroup.size;
 }assert.equal(n,now.additionalCount);assert.equal(groups,now.scenarioGroups-old.scenarioGroups);
}

// V420: preserve historical source holds and verify selected records against their exact predecessor.
{
 const now=json('quality/master-progress/v420-u8-cumulative-original-release-qc.json');
 assert.deepEqual(now.reviews.map(r=>r.topic),['8.1','8.3','8.4','8.5','8.6']);
 let n=0,groups=0;const ids=new Set(),stems=new Set();
 for(const r of now.reviews){const priorRaw=json(r.priorRecord),prior=priorRaw.reviews?priorRaw.reviews.find(x=>x.topic===r.topic):priorRaw,p='question-bank/grade-11/'+r.releaseBank,b=json(p),before=new Map(prior.dispositions.map(d=>[d.id,d.disposition])),after=new Map(r.dispositions.map(d=>[d.id,d.disposition]));
  assert.equal(before.size,r.sourceCount);assert.equal(after.size,before.size);assert.equal(r.sourceSha256,prior.sourceSha256);
  for(const [id,d] of before){assert.ok(after.has(id));if(d==='source_provenance_hold')assert.equal(after.get(id),d);if(after.get(id)==='proposed_provisional_v420')assert.equal(d,r.priorEligibleDisposition);else assert.equal(after.get(id),({proposed_provisional_v418:'integrated_v418',proposed_provisional_v414:'integrated_v414',proposed_provisional_v415:'integrated_v415'})[d]||d);}
  assert.equal(require('node:crypto').createHash('sha256').update(read(p)).digest('hex'),r.releaseBankSha256);assert.deepEqual(b.questions.map(q=>q.id),r.selectedIds);assert.equal(b.questions.length,r.counts.proposed);assert.equal(r.dispositions.filter(d=>d.disposition==='proposed_provisional_v420').length,b.questions.length);
  const byGroup=new Map();for(const q of b.questions){assert.equal(q.topic,r.topic);assert.equal(after.get(q.id),'proposed_provisional_v420');assert.ok(!ids.has(q.id));ids.add(q.id);const s=q.stem.trim().normalize('NFC');assert.ok(!stems.has(s));stems.add(s);assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);assert.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);assert.equal(q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).optionId,q.correctOptionId);assert.ok(!q.schoolScoredEligible&&!q.studentScoreCloudSave&&!q.secureExam&&!q.officialItemLevelCertified&&!q.independentHumanTeacherCertified&&!q.originalNbfExercise&&!q.originalGuidebookExercise);assert.equal(q.teacherReviewDecision,'PENDING');if(q.stimulusSetId){if(!byGroup.has(q.stimulusSetId))byGroup.set(q.stimulusSetId,[]);byGroup.get(q.stimulusSetId).push(q);}}
  for(const v of byGroup.values()){assert.equal(v.length,4);assert.ok(v.every(q=>q.stimulusText===v[0].stimulusText));}assert.equal(byGroup.size,r.counts.scenarioGroups);n+=b.questions.length;groups+=byGroup.size;
 }assert.equal(n,now.additionalCount);assert.equal(groups,now.scenarioGroups-36);
}

// V421: full ten-manifest source disposition, evidence references and selected bank integrity.
{
 const now=json('quality/master-progress/v421-u8-notes-disposition-qc.json');
 assert.deepEqual(now.reviews.map(r=>r.topic),Array.from({length:10},(_,i)=>'8.'+(i+1)));
 const manifest=json('question-bank/manifest.json').grades.find(g=>g.grade===11).provisionalBrowserPracticeAdditions.find(u=>u.unit===8);
 const bankFiles=['grade-11/unit-08-v326-36-provisional-practice.json','grade-11/unit-08-v332-original-guide-set3-12-ungraded.json','grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json',...manifest.additionalSourceBanks];
 const runtime=new Map();for(const file of bankFiles){for(const q of json('question-bank/'+file).questions){assert.ok(!runtime.has(q.id),'duplicate Unit8 runtime ID '+q.id);runtime.set(q.id,q);}}
 // Exercise the actual production validator with the same selected descriptors; fail before browser tests on schema drift.
 const {validate}=require('../shared/practice-bank-unit8-additions.js');
 const newIds=new Set(now.descriptors.flatMap(d=>d.ids));const cumulative=[...runtime.values()].filter(q=>!newIds.has(q.id));
 assert.equal(cumulative.length,425);
 for(const descriptor of now.descriptors){const file='question-bank/grade-11/'+descriptor.file;assert.equal(require('node:crypto').createHash('sha256').update(read(file)).digest('hex'),descriptor.sha256);cumulative.push(...validate(json(file),descriptor,cumulative));}
 assert.equal(cumulative.length,465);
 const normalizePrior={proposed_provisional_v420:'integrated_v420',proposed_provisional_v418:'integrated_v418',proposed_provisional_v415:'integrated_v415'};
 let records=0,processed=0,added=0,overlaps=0,holds=0,sourceHolds=0,otherHolds=0,selectedCumulative=0,groups=0;const allSourceIds=new Set();
 const holdStatuses=new Set(['source_provenance_hold','retain_private_scope_review','retain_private_quality_review','retain_private_source_discrepancy']);
 const selectedStatuses=new Set(['merged_provisional_v413','integrated_v414','integrated_v415','integrated_v416','integrated_v417','integrated_v418','integrated_v420','proposed_provisional_v421']);
 for(const r of now.reviews){const raw=json(r.priorRecord),prior=raw.reviews?raw.reviews.find(x=>x.topic===r.topic):raw;const before=new Map(prior.dispositions.map(d=>[d.id,d])),after=new Map(r.dispositions.map(d=>[d.id,d]));
  assert.equal(before.size,r.sourceCount);assert.equal(after.size,before.size);assert.equal(r.dispositions.length,r.sourceCount);assert.equal(r.sourceSha256,prior.sourceSha256);records+=r.sourceCount;
  let p=0,a=0,o=0,h=0,sh=0;
  for(const [id,d] of before){const e=after.get(id);assert.ok(e,'missing source identity '+id);assert.ok(!allSourceIds.has(id));allSourceIds.add(id);assert.equal(e.sourceCategory,d.sourceCategory);
   if(d.disposition===r.priorEligibleDisposition){p++;assert.equal(e.previousDisposition,d.disposition);assert.ok(e.reason);if(e.disposition==='proposed_provisional_v421')a++;else if(e.disposition==='retained_private_overlap_reviewed'){o++;assert.ok(runtime.has(e.overlapEvidenceId),'missing overlap evidence '+e.overlapEvidenceId);assert.notEqual(e.overlapEvidenceId,id);}else{assert.ok(holdStatuses.has(e.disposition),'unclassified retained '+id);h++;if(e.disposition==='source_provenance_hold')sh++;}}
   else assert.equal(e.disposition,normalizePrior[d.disposition]||d.disposition,'prior disposition modified '+id);
   if(selectedStatuses.has(e.disposition)){selectedCumulative++;assert.ok(runtime.has(id),'selected source not integrated '+id);}else{assert.ok(e.disposition==='retained_private_overlap_reviewed'||holdStatuses.has(e.disposition),'unrecognized final disposition '+id);assert.ok(!runtime.has(id),'private source identity released '+id);if(e.disposition==='source_provenance_hold')sourceHolds++;else if(holdStatuses.has(e.disposition))otherHolds++;}
  }
  assert.equal(p,r.counts.previouslyRetained);assert.equal(a,r.counts.proposed);assert.equal(o,r.counts.overlap);assert.equal(h,r.counts.newHolds);assert.equal(sh,r.counts.newSourceProvenanceHolds);assert.equal(p,a+o+h);assert.equal(r.counts.unclassified,0);processed+=p;added+=a;overlaps+=o;holds+=h;
  if(!r.releaseBank){assert.equal(a,0);assert.deepEqual(r.selectedIds,[]);continue;}
  const f='question-bank/grade-11/'+r.releaseBank,b=json(f);assert.equal(require('node:crypto').createHash('sha256').update(read(f)).digest('hex'),r.releaseBankSha256);assert.deepEqual(b.questions.map(q=>q.id),r.selectedIds);assert.equal(b.questions.length,a);const byGroup=new Map();
  for(const q of b.questions){assert.equal(q.topic,r.topic);assert.equal(after.get(q.id).disposition,'proposed_provisional_v421');assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);assert.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);assert.equal(q.fourOptionScientificRationales.find(o=>o.provisionalCorrect).optionId,q.correctOptionId);assert.ok(!q.schoolScoredEligible&&!q.studentScoreCloudSave&&!q.secureExam&&!q.officialItemLevelCertified&&!q.independentHumanTeacherCertified&&!q.originalNbfExercise&&!q.originalGuidebookExercise);assert.equal(q.teacherReviewDecision,'PENDING');if(q.stimulusSetId){if(!byGroup.has(q.stimulusSetId))byGroup.set(q.stimulusSetId,[]);byGroup.get(q.stimulusSetId).push(q);}}
  for(const v of byGroup.values()){assert.equal(v.length,4);assert.ok(v.every(q=>q.stimulusText===v[0].stimulusText));}assert.equal(byGroup.size,r.counts.scenarioGroups);groups+=byGroup.size;
 }
 assert.equal(records,755);assert.equal(processed,203);assert.equal(added,40);assert.equal(overlaps,149);assert.equal(holds,14);assert.equal(sourceHolds,193);assert.equal(otherHolds,8);assert.equal(selectedCumulative,405);assert.equal(selectedCumulative+overlaps+sourceHolds+otherHolds,records);assert.equal(groups,2);assert.equal(now.unclassifiedPreviouslyRetained,0);assert.equal(now.proposedUnit8Count,465);assert.equal(now.academicCompletion,false);assert.equal(now.humanApproval,false);assert.equal(now.officialPerItemCertification,false);
}
