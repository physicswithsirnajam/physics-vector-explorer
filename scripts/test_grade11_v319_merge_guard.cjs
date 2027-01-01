#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/**
 * V319 stable merge-gate invariants.
 * This check runs on EVERY pull request (no path filtering) and on main pushes.
 * It checks current source/catalog consistency and gates unintended scored use,
 * instead of pinning a historical release count to 42 or 54 forever.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const json=p=>JSON.parse(read(p));
const exists=p=>fs.existsSync(path.join(ROOT,p));
const manifest=json('question-bank/manifest.json');
const catalogue=json('portal/learning-catalog.json');
const grade=manifest.grades.find(g=>g.grade===11);
const catalogGrade=catalogue.grades.find(g=>g.grade===11);
assert.ok(grade && catalogGrade,'Grade XI manifest and catalogue required');
assert.ok(grade.units.length>=6,'Expected core units 1–6');
const sumCore=grade.units.reduce((sum,x)=>sum+Number(x.liveMcqCount||0),0);
assert.equal(grade.coreReleasedBankMcqCount,sumCore,'Core MCQ count differs from manifest units');
assert.equal(sumCore,2250,'Unit1–6 approved baseline changed without a documented revision');
const supp=grade.provisionalBrowserPracticeAdditions;
assert.ok(Array.isArray(supp),'Separate provisional practice registry is required');
const sumAdditions=supp.reduce((sum,x)=>sum+Number(x.liveMcqCount||0),0);
assert.equal(grade.totalPublicBrowserPracticeMcqCount,sumCore+sumAdditions,
 'Grade XI public Test Builder total differs from actual core + provisional registry');
const u7=supp.find(x=>x.unit===7);
const c7=catalogGrade.units.find(x=>x.unit===7);
const c8=catalogGrade.units.find(x=>x.unit===8);
assert.ok(u7&&c7&&c8,'Unit 7 provisional and Unit 8 held metadata required');
assert.equal(c7.partialTestBuilderMcqCount,u7.liveMcqCount,'Unit 7 catalog and registry disagree');
assert.equal(u7.sourceOriginalTopicCount,240,'Owner-original topic inventory must not silently change');
assert.equal(u7.sourceTopicMcqRemainingHeldCount,u7.sourceOriginalTopicCount-u7.liveMcqCount,
 'Remaining owner-original topic MCQs must exclude only published source items');
assert.equal(u7.originalNbfEndExerciseStillHeld,34,'Distinct end-of-unit exercises remain held');
assert.equal(u7.status,'provisional-ungraded-browser-only-supplement');
for(const [label,obj] of [['manifest Unit7',u7],['catalogue Unit7',c7]]){
 assert.equal(obj.schoolScoredEligible||false,false,label+' may not enable school scoring');
 assert.equal(obj.cloudResultSaving||false,false,label+' may not enable cloud grades');
}
assert.equal(u7.exactFbiseModeReady,false);
assert.equal(u7.individualSloVerifiedCount,0);
assert.equal(u7.officialSummativeCountCertified,0);
assert.equal(c7.questionBankCount,0);
assert.equal(c7.examReady,false);
assert.equal(c7.assessmentStatus,'not-published');
assert.equal(c8.questionBankCount,0,'No fabricated Unit 8 student bank');
const u8=supp.find(x=>x.unit===8);
assert.ok(u8,'Unit8 must have a separate provisional self-practice inventory');
assert.equal(u8.liveMcqCount,u8Live.count);
assert.equal(u8.underlyingV326OriginalCount,36);
assert.equal(u8.additionalV332GuideTopicCount,12);
assert.equal(u8.priorRuntimeLoader,'shared/practice-bank-unit8-v342-live60.js');
assert.equal(c8.partialTestBuilderMcqCount,u8.liveMcqCount,'Unit8 catalogue and manifest practice count disagree');
assert.equal(c8.assessmentStatus,'not-published','school-scored Unit8 originals remain held');
assert.equal(c8.examReady,false);
assert.equal(c8.cloudResultSaving,false);
assert.equal(u8.originalNbfHeldExerciseCount||u8.sourceOriginalNbfHeldExerciseCount,50);
assert.equal(u8.independentTeacherAlternativesHeldCount,14);
assert.equal(u8.scenarioGroupCount,u8Live.groups);
assert.equal(u8.schoolScoredEligible,false);
assert.equal(u8.cloudResultSaving,false);
assert.equal(u8.officialSummativeCountCertified,0);
assert.ok(exists('question-bank/'+u8.path)&&exists(u8.publicRuntimeLoader));
const u8bank=json('question-bank/'+u8.path);
assert.equal(u8bank.bankId,'PSN-XI-U08-V326-36-INDEPENDENT-PROVISIONAL-UNGRADED');
assert.equal(u8bank.questionCount,36);
assert.equal(u8bank.originalNbfEndExerciseBank,false);
assert.equal(u8bank.originalNbfHeldExerciseCount,50);
assert.equal(u8bank.heldTeacherAlternativeCount,14);
assert.equal(u8bank.schoolScoredEligible,false);
assert.equal(u8bank.studentScoreCloudSave,false);
assert.equal(u8bank.officialFbisePerItemSloCertified,false);
const u8guide=json('question-bank/grade-11/unit-08-v332-original-guide-set3-12-ungraded.json');
assert.equal(u8guide.questionCount,12);
assert.equal(u8guide.testBuilderEligible,false,'source standalone Set3 remains ungraded-only; V334 uses an explicit adapter');
assert.equal(u8guide.schoolScoredEligible,false);
assert.equal(u8guide.studentAccountOrCloudResultSaving,false);
assert.equal(u8guide.originalNbfHeldExerciseCount,50);
assert.equal(u8guide.priorTeacherAlternativesHeldCount,14);
const u8set4=json('question-bank/grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json');
assert.equal(u8set4.questionCount,12);assert.equal(u8set4.schoolScoredEligible,false);assert.equal(u8set4.originalNbfHeldExerciseCount,50);
assert.equal(new Set([...u8bank.questions,...u8guide.questions,...u8set4.questions].map(q=>q.id)).size,60,'central 60 must be unique 36 + 12 + 12 distinct original IDs');
assert.ok(u8guide.questions.every(q=>q.officialIndividualSloCertified===false&&q.cognitiveCertified===false&&
  q.qualifiedIndependentTeacherCertified===false&&q.originalTextbookExercise===false&&
  q.originalGuidebookExercise===false&&q.solutionSteps?.length===2),'No publisher-original, certification or missing worked solution');
assert.ok(u8.sourceFiles.includes('grade-11/unit-08-v337-original-topic82-83-set4-12-ungraded.json'),'V342 must register Set4 source');
assert.ok(u8.sourceFiles.includes('grade-11/unit-08-v332-original-guide-set3-12-ungraded.json'),'Live overlay must explicitly register Set3 source');
assert.equal(u8bank.questions.filter(q=>q.stimulusSetId).length,12);
assert.equal(new Set(u8bank.questions.filter(q=>q.stimulusSetId).map(q=>q.stimulusSetId)).size,3);
assert.ok(u8bank.questions.every(q=>q.schoolScoredEligible===false&&q.studentScoreCloudSave===false&&
  q.officialItemLevelCertified===false&&q.sloCodes.length===0&&q.cognitiveLevel==='Unspecified'));

const builder=read('build-your-physics-test.html');
const engine=read('practice-engine/index.html');
const guide=read('student-guide.html');
const nav=read('shared/navigation.js');
const sync=read('portal/attempt-sync.js');
const total=grade.totalPublicBrowserPracticeMcqCount;
const pretty=n=>n.toLocaleString('en-US');
const unit7Live=require('./lib/unit7-live-inventory.cjs');
const expectedUnit=unit7Live.count;
assert.equal(u7.liveMcqCount,expectedUnit);assert.equal(c7.ungradedEnrichmentMcqCount,unit7Live.enrichment);
assert.ok(u7.publicRuntimeLoader.startsWith('shared/practice-bank-unit7-')&&
          u7.publicRuntimeLoader.endsWith('.js')&&exists(u7.publicRuntimeLoader),
 'No source-verified Unit7 runtime adapter');
const runtimeName=path.basename(u7.publicRuntimeLoader);
assert.ok(builder.includes(runtimeName)&&engine.includes(runtimeName),
 'Actual builder and engine must load the latest manifest-backed source adapter');
assert.ok(builder.includes(pretty(total)),'Test Builder total missing/outdated');
assert.match(guide,/import \{updateGuide\} from '\.\/portal\/practice-availability\.js'/);
const {describeGradePractice}=require('../portal/practice-availability.js');
const practiceSummary=describeGradePractice(json('portal/learning-catalog.json'));
assert.equal(practiceSummary.total,grade.currentLiveBrowserPracticeMcqCount);
assert.equal(practiceSummary.units.find(u=>u.unit===7).count,expectedUnit);
assert.equal(practiceSummary.units.find(u=>u.unit===8).count,u8Live.count);
assert.doesNotMatch(guide,/id="question-total">[0-9]/,'Do not ship a duplicated fixed total');
assert.ok(builder.includes('all '+expectedUnit+' provisional source-matched MCQs'),
 'Builder provisional science/SLO notice stale');
assert.ok(nav.includes('unit.unit===7&&preview&&unit.partialTestBuilderMcqCount>=54'),
 'Unit7 practice must remain discoverable in the navigation resource drawer');
const navCountMarkers=["unit.questionBankCount||unit.partialTestBuilderMcqCount||0", "count+' provisional MCQs'", "'psn-drawer-unit-status'", "name.append(status)", "summary.append(name,indicator)", "individual teacher signoffs", "unit.unit===7&&preview&&unit.partialTestBuilderMcqCount>=54"];
 const navCountContract=s=>navCountMarkers.every(m=>s.includes(m));
 assert.ok(navCountContract(nav),"Unit7 native summary derives catalogue count and keeps provisional teacher hold");
 for(const marker of navCountMarkers)assert.equal(navCountContract(nav.split(marker).join("REMOVED_CONTRACT")),false,"negative mutation must fail: "+marker);
assert.ok(engine.includes('Unit 7 provisional practice caution:</strong> '+expectedUnit),
 'Critical: student question-report academic warning must use current Unit7 count');
assert.ok(engine.includes('unit7SloAuditNote'),
 'Student feedback must keep noncertified Unit7 caution');
assert.ok(engine.includes('practice-bank-unit7-v306.js')&&
          engine.includes('practice-bank-unit7-v312.js'),
 'Original V306/V312 source loader protection unexpectedly removed');
assert.ok(sync.includes('if(v306ContainsUnit7){updateButton();return;}')&&
          sync.includes('if(v306ContainsUnit7||uploading||saved'),
 'Firebase result saving must stay blocked for any Unit7 test');
assert.ok(builder.includes("p.mode==='class'&&!p.units.some(u=>u>=7)"),
 'Units 7–10 Class Test must remain blocked');
assert.ok(builder.includes("Number(el.value)>10"),'Units 7–10 ungraded browser practice must be selectable');
assert.ok(builder.includes('practice-bank-unit8-v326.js')&&engine.includes('practice-bank-unit8-v326.js'),'Original Unit8 36 runtime must remain');
assert.equal(u8.publicRuntimeLoader,'shared/practice-bank-unit8-additions.js');
assert.ok(builder.indexOf('practice-bank-unit8-additions.js')>builder.indexOf('practice-bank-unit9-v387-starter24.js')&&engine.indexOf('practice-bank-unit8-additions.js')>engine.indexOf('practice-bank-unit9-v387-starter24.js'),'New Unit 8 additive overlay must follow the preserved loader chain');
assert.ok(builder.includes('practice-bank-unit8-v334-live.js')&&engine.includes('practice-bank-unit8-v334-live.js'),'Original V334 48-question overlay must remain loaded in both entry points');
assert.ok(builder.includes('practice-bank-unit8-v342-live60.js')&&engine.includes('practice-bank-unit8-v342-live60.js'),'V342 60-question ungraded overlay must be loaded in both entry points');
assert.ok(builder.indexOf('practice-bank-unit8-v326.js')<builder.indexOf('practice-bank-unit8-v334-live.js')&&
 engine.indexOf('practice-bank-unit8-v326.js')<engine.indexOf('practice-bank-unit8-v334-live.js'),'V334 overlay must follow original V326 adapter');
assert.ok(sync.includes("if(v326ContainsUnit8){updateButton();return;}")&&
   sync.includes("if(v326ContainsUnit8)return;"),'No Unit8 cloud grade writes or auth init');
assert.ok(builder.indexOf('practice-bank-unit8-v334-live.js')<builder.indexOf('practice-bank-unit8-v342-live60.js')&&engine.indexOf('practice-bank-unit8-v334-live.js')<engine.indexOf('practice-bank-unit8-v342-live60.js'),'V342 source load order must follow V334');
assert.match(guide,/build-your-physics-test\.html\?unit=8/);
assert.ok(nav.includes('unit.unit===8&&preview&&unit.partialTestBuilderMcqCount>=60'),'Unit8 Build Your Test missing from unit drawer');
const receipt=json('question-bank/grade-11/unit-07-v318-additional12-provisional-browser-release.json');
const sources=json('question-bank/grade-11/unit-07-v318-next12-original-source-staged.json');
assert.equal(sources.status,'STAGED-NOT-PUBLISHED','Original V318 source remains unchanged');
assert.equal(sources.questions.length,12);
assert.equal(receipt.sourceOriginalsUnchanged,true);
assert.equal(receipt.schoolScoredEligible,false);
assert.equal(receipt.studentScoreCloudSave,false);
assert.equal(receipt.independentHumanScienceSignoff,false);
assert.equal(receipt.correction.id,'XI-U07-T073-Q029');
assert.match(receipt.correction.revisedStem,/fixed applied load/);
assert.match(receipt.correction.revisedOptionB,/same applied load/);
assert.equal(receipt.correction.sourceCorrectOptionUnchanged,'B');
for(const file of u7.sourceFiles){
 assert.ok(file.startsWith('grade-11/')&&file.endsWith('.json'));
 assert.ok(exists('question-bank/'+file),'Manifest points to missing source: '+file);
}
const gate=read('.github/workflows/grade11-merge-safety-gate.yml');
assert.ok(gate.includes('name: Grade XI Merge Safety Gate'));
assert.ok(gate.includes('  repository-invariants:'));
assert.ok(gate.includes('  pull_request:')&&gate.includes('  push:'));
assert.ok(!gate.includes('    paths:'),'Required merge gate must run on ALL pull requests');
assert.ok(gate.includes("github.event_name == 'pull_request'"));
const optimized=[
 'validate-grade11-v318-unit07-next12-browser.yml',
 'validate-grade11-v312-unit07-additional12-browser.yml',
 'validate-grade11-v307-unit07-live-browser.yml',
 'validate-grade11-v112-universal-science-print.yml',
 'validate-grade11-v316-unit07-offline-teacher-review.yml',
 'validate-grade11-v315-unit07-science-hold.yml',
 'validate-grade11-v314-unit07-keyless-next12-hold.yml',
 'validate-grade11-v317-unit07-delegated-decisions.yml',
 'validate-grade11-v140-unit-aware-sidebar.yml',
 'validate-grade11-v209-unit7-discovery.yml'
];
for(const file of optimized){
 const t=read('.github/workflows/'+file);
 assert.match(t,/^concurrency:\s*$/m,'Workflow missing concurrency: '+file);
 assert.ok(t.includes('github.event.pull_request.number || github.ref'),'Run group isolation missing: '+file);
 assert.ok(t.includes("cancel-in-progress: ${{ github.event_name == 'pull_request' }}"),'Main jobs must not be canceled: '+file);
 assert.ok(t.includes('  pull_request:')&&t.includes('  push:'),'Existing PR and main triggers must remain: '+file);
}
assert.ok(grade.totalPublicBrowserPracticeMcqCount>sumCore);
console.log('V319 MERGE SAFETY PASS: core '+sumCore+'; Unit7 '+expectedUnit+
 '; total '+total+'; Unit7 34 originals, Unit8 50 originals + 14 candidates remain held; no certified SLO or Firebase school grading; latest adapter, sidebar, result caution and Q29 precision agree.');
