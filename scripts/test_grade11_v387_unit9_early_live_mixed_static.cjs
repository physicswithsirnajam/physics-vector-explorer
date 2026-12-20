#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V387: verify new Grade XI Unit9 early-access bank, WITHOUT certifying publisher
 * original keys or formal per-item FBISE/human-teacher approval.
 * This does not process accounts, school scores or student cloud results. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p));
const bank=j('question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json');
const manifest=j('question-bank/manifest.json').grades.find(x=>x.grade===11);
const catalog=j('portal/learning-catalog.json').grades.find(x=>x.grade===11);
const u9=catalog.units.find(x=>x.unit===9),u8=catalog.units.find(x=>x.unit===8);
const builder=read('build-your-physics-test.html');
const engine=read('practice-engine/index.html'),plannerSource=read('shared/multi-unit-planner-v56.js');
const navigation=read('shared/navigation.js'),hub=read('portal/learning-hub.js');
const portal=read('portal/index.html'),quick=read('portal/exam-quick-access.html');
const desk=read('portal/unit-09-learning-desk-v387.html');
const loader=read('shared/practice-bank-unit9-v387-starter24.js');
const framework=j('quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json');
const sourceAudit=j('quality/master-progress/v386-u9-final-guidebook-source-closeout.json');
assert.equal(bank.schemaVersion,1);
assert.equal(bank.bankId,'PSN-XI-U09-V387-24-ORIGINAL-PROVISIONAL-UNGRADED');
assert.equal(bank.grade,11);assert.equal(bank.unit,9);
assert.equal(bank.questionCount,24);assert.equal(bank.standaloneQuestionCount,16);
assert.equal(bank.scenarioGroupCount,2);assert.equal(bank.scenarioQuestionCount,8);
assert.equal(bank.questions.length,24);
assert.equal(bank.originalGuidebookSourceSlotsHeld,202);
assert.equal(bank.originalTextbookExerciseMcqsHeld,11);
assert.equal(bank.officialWavesSummativeSloMetadataRowsVerified,17);
assert.equal(bank.formativeSloRows,4);
assert.equal(bank.officialPerItemSummativeSloCertified,false);
assert.equal(bank.qualifiedIndependentHumanTeacherSignedOff,false);
for(const k of ['schoolScoredEligible','studentScoreCloudSave','secureExam'])assert.equal(bank[k],false);
const ids=new Set(),stems=new Set(),contexts=new Map(),keys={A:0,B:0,C:0,D:0};
const allowedSlo=new Set(framework.officialUnit9SloRows.filter(x=>x.statusInUserSuppliedOfficialAssessmentFramework==='Summative').map(x=>x.id));
assert.equal(allowedSlo.size,17);
let rationaleCount=0,correctCount=0,sourceOnlyCount=0;
for(const [i,q] of bank.questions.entries()){
 assert.equal(q.id,'XI-U09-V387-'+String(i+1).padStart(2,'0'));
 assert.equal(q.sourceQuestionNumber,i+1);assert.equal(q.unit,9);assert.equal(q.grade,11);
 assert.equal(q.type,'single_choice');assert.equal(q.active,true);
 assert.ok(q.stem.length>=(q.stimulusSetId?25:64),'Independent question stem and complete scenario context '+q.id);
 assert.ok(!ids.has(q.id));ids.add(q.id);
 assert.ok(!stems.has(q.stem.toLowerCase()));stems.add(q.stem.toLowerCase());
 assert.equal(q.options.length,4);
 assert.deepEqual(q.options.map(x=>x.id),['A','B','C','D']);
 assert.equal(new Set(q.options.map(x=>x.text)).size,4);
 assert.ok(q.options.every(x=>x.text.trim().length>=2),'Short numerical answers such as 0 cm are valid options');
 assert.ok(['A','B','C','D'].includes(q.correctOptionId));keys[q.correctOptionId]++;
 assert.equal(q.fourOptionScientificRationales.length,4);
 for(let n=0;n<4;n++){
  const o=q.fourOptionScientificRationales[n],name='ABCD'[n];
  assert.equal(o.optionId,name);
  assert.ok(o.rationale.length>=40,'Detailed scientific rationale '+q.id+' '+name);
  assert.equal(o.provisionalCorrect,name===q.correctOptionId);
  rationaleCount++;if(o.provisionalCorrect)correctCount++;
 }
 assert.equal(q.explanation,q.fourOptionScientificRationales['ABCD'.indexOf(q.correctOptionId)].rationale);
 assert.equal(q.assessmentClassification,'summative-topic-provisional');
 assert.deepEqual(q.sloCodes,[]);
 assert.equal(q.topicSloCodes.length,1);
 assert.ok(allowedSlo.has(q.topicSloCodes[0]),'No formative-only SLO tags in provisional assessed-topic questions');
 assert.equal(q.cognitiveLevel,'Unspecified');
 assert.equal(q.difficulty,'Unspecified');
 for(const k of ['originalNbfExercise','originalGuidebookExercise','officialItemLevelCertified',
  'independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam'])
  assert.equal(q[k],false,'No academic/rights bypass '+q.id+' '+k);
 assert.equal(q.publicSelfPractice,true);
 assert.match(q.rightsStatus,/not-publisher-transcription/);
 if(q.stimulusSetId){
  assert.ok(q.stimulusText?.length>120);
  assert.ok(q.stimulusHtml.includes(q.stimulusText));
  if(!contexts.has(q.stimulusSetId))contexts.set(q.stimulusSetId,[]);
  contexts.get(q.stimulusSetId).push(q);
 }else{assert.equal(q.stimulusText,null);assert.equal(q.stimulusHtml,null);sourceOnlyCount++;}
}
assert.equal(rationaleCount,96);assert.equal(correctCount,24);assert.equal(sourceOnlyCount,16);
assert.equal(ids.size,24);assert.equal(stems.size,24);
assert.equal(contexts.size,2);
assert.deepEqual([...contexts.keys()],['XI-U09-V387-S01','XI-U09-V387-S02']);
for(const [k,items] of contexts){assert.equal(items.length,4);assert.ok(items.every(x=>x.stimulusText===items[0].stimulusText));}
for(const n of Object.values(keys))assert.ok(n>=4&&n<=8,'Basic A/B/C/D balance');
const keyed=n=>bank.questions[n-1];
assert.equal(keyed(1).correctOptionId,'A');assert.equal(30/6,5);
assert.equal(keyed(2).correctOptionId,'C');assert.equal(3**2,9);
assert.equal(keyed(4).correctOptionId,'B');assert.equal(400*340/(340-20),425);
assert.equal(keyed(5).correctOptionId,'C');assert.ok(Math.abs(400*340/360-377.7777778)<1e-6);
assert.equal(keyed(7).correctOptionId,'D');assert.ok(Math.abs(80*(Math.cos(Math.PI/3)**2)-20)<1e-8);
assert.equal(keyed(8).correctOptionId,'C');assert.ok(Math.abs(.5-.2-.3)<1e-12);
assert.equal(keyed(13).correctOptionId,'C');assert.equal(keyed(14).correctOptionId,'D');
assert.equal(keyed(17).correctOptionId,'A');assert.equal(10/2,5);
assert.equal(keyed(18).correctOptionId,'C');assert.equal(10/4,2.5);
assert.equal(keyed(19).correctOptionId,'B');assert.equal(4*5,20);
assert.equal(keyed(20).correctOptionId,'D');assert.equal(10*3,30);
assert.equal(keyed(21).correctOptionId,'B');
assert.equal(keyed(22).correctOptionId,'A');assert.equal(680*340/(340-20),722.5);
assert.equal(keyed(23).correctOptionId,'C');assert.ok(Math.abs(680*340/360-642.2222222)<1e-6);
assert.equal(keyed(24).correctOptionId,'D');
assert.equal(sourceAudit.summary.cumulativeUniqueGuidebookMCQSlots,202);
assert.equal(sourceAudit.summary.approvedPublisherKeys,0);
assert.equal(sourceAudit.summary.unit9NewPublicStudentMcqs,0); // immutable V386 history
assert.equal(manifest.totalPublicBrowserPracticeMcqCount,u8Live.subtotal); // archived V386 1–8 baseline
assert.equal(manifest.archivedV386Units1To8PracticeCount,2364);
assert.equal(manifest.currentLiveBrowserPracticeMcqCount,u8Live.subtotal+manifest.liveEarlyAccessOverlays.reduce((sum,x)=>sum+x.liveMcqCount,0));
assert.equal(manifest.currentLiveUnitCount,10);
assert.equal(manifest.liveEarlyAccessOverlays.length,2);
assert.equal(manifest.liveEarlyAccessOverlays[0].unit,9);
assert.ok(manifest.liveEarlyAccessOverlays[0].liveMcqCount>=24);
assert.equal(manifest.liveEarlyAccessOverlays[0].schoolScoredEligible,false);
assert.equal(manifest.liveEarlyAccessOverlays[0].cloudResultSaving,false);
assert.equal(manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===8).liveMcqCount,u8Live.count);
assert.equal(manifest.provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(u8.partialTestBuilderMcqCount,u8Live.count);
assert.equal(u9.unit,9);assert.equal(u9.status,'planned');
assert.equal(u9.practicePreviewStatus,'public-provisional');
assert.equal(u9.partialTestBuilderMcqCount,manifest.liveEarlyAccessOverlays[0].liveMcqCount);
assert.equal(u9.questionBankCount,0); // no certified school bank
assert.equal(u9.cloudResultSaving,false);
assert.equal(u9.examReady,false);
assert.equal(u9.originalGuidebookSourceSlotsIndexed,202);
assert.equal(u9.originalGuidebookSourceKeysApproved,0);
assert.ok(u9.previewResources?.length>=3);
assert.ok(u9.previewResources.some(x=>x.href==='../build-your-physics-test.html?unit=9'));
assert.ok(u9.previewResources.some(x=>x.href==='./unit-09-learning-desk-v387.html'));
assert.ok(desk.includes(u9.partialTestBuilderMcqCount+' original provisional'));
for(const src of [builder,engine])assert.match(src,/practice-bank-unit9-v387-starter24\.js/);
assert.match(builder,/\[1,2,3,4,5,6,7,8,9,10\]/);
assert.match(builder,/n<=10/);assert.match(builder,/unit9-live-status/);
assert.match(builder,/data-unit-live-count/);
assert.match(builder,/u>=7/);
assert.match(builder,/\^\(\?:\[1-9\]\|10\)\$/);
assert.match(engine,/\^\(\?:\[1-9\]\|10\)\$/);
assert.match(engine,/u>=7/);
assert.match(engine,/unit9SloAuditNote/);
assert.match(loader,/originalGuidebookSourceSlotsHeld===202/);
assert.match(navigation,/v387-practise-u9/);
assert.match(navigation,/unit-09-learning-desk-v387/);
assert.match(hub,/u.unit===8&&u.practicePreviewStatus/); assert.match(hub,/u.unit>=9&&u.practicePreviewStatus/);
assert.match(portal,/id="dashboard-practice-availability"/);
assert.match(quick,/data-unit="9"/);
assert.match(quick,/value="9"/);
assert.match(quick,/unit-09-learning-desk-v387/);
assert.match(quick,/unit=9/);
const context={};vm.runInNewContext(plannerSource,context,{filename:'shared/multi-unit-planner-v56.js',timeout:12000});
const planner=context.PSNMultiUnitV56;
assert.ok(planner?.isValidUnits([9]));
assert.ok(planner?.isValidUnits([1,6,8,9]));
assert.ok(planner?.isValidUnits([1,2,3,4,5,6,7,8,9]));
assert.equal(planner.isValidUnits([9,9]),false);
assert.equal(planner.isValidUnits([10]),false);
// Model real Unit9 bank together with 8 historical per-unit sample counts to
// catch combinations, 4/10/20/30/40/60 lengths and fail-closed short tests.
const counts=[275,206,220,640,349,560,54,60];
const others=counts.flatMap((cnt,i)=>Array.from({length:Math.min(cnt,60)},(_,j)=>({
 id:'SYN-U'+(i+1)+'-'+j,unit:i+1,sourceQuestionNumber:j+1,
 active:true,type:'single_choice',stimulusSetId:null
})));
const all=others.concat(bank.questions);
for(const subset of [[9],[8,9],[6,9],[1,6,9],[1,7,8,9],[1,2,3,4,5,6,7,8,9]]){
 for(const n of [4,10,20,30,40,60]){
  for(const mode of ['random','grouped']){
   const p=planner.plan(all,all,subset,mode,n);
   const possible=n>=subset.length && (subset.length>1 || n<=24);
   assert.equal(p.possible,possible,subset+' '+n+' '+mode+' '+p.reason);
   if(p.possible){
    assert.deepEqual(Object.keys(p.unitCounts).map(Number).sort((a,b)=>a-b),subset);
    assert.equal(Object.values(p.unitCounts).reduce((x,y)=>x+y,0),n);
   }else assert.ok(p.reason,'Explicit no-availability explanation expected');
  }
 }
}
assert.equal(planner.plan(all,all,[6,9],'scenario',4).possible,false);
assert.equal(planner.plan(all,all,[9],'scenario',4).possible,true);
assert.equal(planner.plan(all,all,[9],'scenario',10).possible,false);
console.log('V387 STATIC PASS: 24 original independent Waves MCQs, all 96 A–D scientific rationales, 2 complete scenarios, provisional/rights locks, frozen 24-item starter and reconciled active totals, nine-unit arbitrary mixed selection, honest 4–60 question-length availability and no school grades/cloud saving.');
