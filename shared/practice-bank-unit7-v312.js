/* V312 — additive owner-authorized, FBISE-framework-checked Unit 7 self-practice.
 * V55 and V306 original student adapters, the first 30 questions and original
 * V308 staged 12 source records remain immutable. No official SLO certification,
 * secure examination scoring, Firebase grade writes, or Unit 8 bank unlock.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function'||prior.expected?.[7]!==30){
 throw Error('V312 requires the untouched V306 30-question source adapter first');
}
const stageName='unit-07-v308-next12-staged-review.json';
const receiptName='unit-07-v312-additional12-browser-practice-release.json';
const expected=Object.freeze({...prior.expected,7:42});
const names=Object.freeze({...prior.names,7:'Physics of Solids — 42 provisional MCQs (10 core, 2 enrichment in next12)'});
function ensure(condition,message){if(!condition)throw Error('Unit7 V312 academic release boundary: '+message)}
async function loadBank(unit,basePath){
 if(unit!==7)return prior.loadBank(unit,basePath);
 ensure(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid local source directory');
 const first=await prior.loadBank(7,basePath);
 ensure(first?.questions?.length===30,'V306 first30 source adapter changed');
 const [stageResponse,receiptResponse]=await Promise.all([
  fetch(basePath+stageName,{cache:'no-store'}),
  fetch(basePath+receiptName,{cache:'no-store'})
 ]);
 ensure(stageResponse.ok&&receiptResponse.ok,'new source or release receipt missing');
 const [stage,receipt]=await Promise.all([stageResponse.json(),receiptResponse.json()]);
 ensure(stage?.schemaVersion===1&&stage.status==='STAGED-NOT-PUBLISHED'&&
  stage.publicSelfPractice===false&&stage.ownerPublicSelfPracticePermission===false&&
  stage.newCandidateCount===12&&stage.studentAvailableMcqCount===0&&
  stage.studentScoredReleaseCount===0&&stage.questions?.length===12,
  'original V308 inactive staging is not preserved');
 ensure(receipt?.schemaVersion===1&&receipt.releaseId==='PSN-XI-U07-V312-ADDITIONAL12-PROVISIONAL-UNGRADED'&&
  receipt.sourceBank===stageName&&receipt.sourceBankId===stage.bankId&&receipt.sourceBankVersion===stage.bankVersion&&
  receipt.previousPublicRelease==='unit-07-v306-public-practice-release.json'&&
  receipt.status==='provisional-browser-only-self-practice'&&receipt.publicSelfPractice===true&&
  receipt.newQuestionCount===12&&receipt.previousUnit7Count===30&&receipt.newUnit7Count===42&&
  receipt.previousTotalStudentPractice===2280&&receipt.newTotalStudentPractice===2292&&
  receipt.retainedUnreleasedOriginalTopicQuestions===198&&
  receipt.originalNbfEndExerciseStillHeld===34,'release receipt source lineage, scope or count changed');
 ensure(receipt.secureExam===false&&receipt.boardEligible===false&&
  receipt.schoolScoredEligible===false&&receipt.studentScoreCloudSave===false&&
  receipt.independentQualifiedTeacherScienceCertification===false&&
  receipt.officialPerItemSloCognitiveCertification===false&&
  receipt.individualSloCertifiedCount===0&&receipt.cognitiveCertifiedCount===0,
  'unverified student scoring, Firebase, official or item SLO status enabled');
 ensure(receipt.officialFramework?.sourcePdfSha256==='b32750bffe85fb1515ab88c97def4bea78a3a5993294bb20c47d266521c05950'&&
  receipt.officialFramework.exceptionQ26?.includes('No defensible specific verified SLO')&&
  receipt.officialFramework.sectionAQuestions===80&&receipt.officialFramework.sectionAMarks===40,
  'official FBISE framework source or Q26 limitation changed');
 ensure(Array.isArray(receipt.items)&&receipt.items.length===12&&
  JSON.stringify(receipt.sourceIds)===JSON.stringify(stage.questions.map(q=>q.id)),
  'reviewed original source selection mismatch');
 const sourceIds=new Set(first.questions.map(q=>q.id)),counts={'7.1':0,'7.2':0,'7.3':0},uses={core:0,enrichment:0};
 const additional=stage.questions.map((q,i)=>{
  const r=receipt.items[i];
  ensure(q&&r&&r.id===q.id&&r.sourceRowSha256===q.source?.originalQcRowSha256&&
   r.topic===q.topic&&!sourceIds.has(q.id)&&q.grade===11&&q.unit===7&&
   q.type==='single_choice'&&q.active===false&&q.release==='STAGED-NOT-PUBLISHED'&&
   q.boardEligible===false&&q.schoolScoredEligible===false&&q.studentScoreCloudSave===false&&
   q.options?.map(o=>o.id).join('')==='ABCD'&&
   q.options.some(o=>o.id===q.correctOptionId)&&
   typeof q.stem==='string'&&q.stem.trim()&&
   typeof q.explanation==='string'&&q.explanation.trim()&&
   Array.isArray(q.sloCodes)&&q.sloCodes.length===0&&
   q.cognitiveLevel==='Unspecified'&&q.assessmentClassification==='summative-topic-provisional'&&
   q.stimulusSetId===null&&q.stimulusHtml===null&&
   q.source?.officialItemLevelCertified===false&&
   q.source.teacherScienceSignoff==='PENDING'&&q.source.teacherCognitiveSignoff==='PENDING',
   'unsafe, altered, duplicated or previously certified original source '+String(q?.id));
  ensure(Object.hasOwn(counts,q.topic)&&Object.hasOwn(uses,r.practiceUse),'invalid topic or core/enrichment');
  ensure(r.studentSloFilterEligible===false&&r.studentCognitiveFilterEligible===false&&
   r.schoolScoredEligible===false&&r.officialPerItemSloCertification===false,
   'unauthorized individual item release filter');
  if(q.id==='XI-U07-T073-Q026'){
   ensure(r.practiceUse==='enrichment'&&r.proposedSlo===null&&r.figure714Caution===true,
   'unmapped force–extension proportionality Q26 must stay enrichment without an asserted SLO');
  }
  if(q.id==='XI-U07-T073-Q027'){
   ensure(r.proposedSlo==='P-11-B-27'&&r.proposedItemCognitive==='Understanding'&&
    r.frameworkParentCognitive==='Application'&&r.figure714Caution===true,
    'individual Understanding vs parent SLO Application distinction required');
  }
  sourceIds.add(q.id);counts[q.topic]++;uses[r.practiceUse]++;
  return {...q,active:true,
   status:'provisional-browser-self-practice-no-school-score',
   release:'V312-owner-authorized-12-additional-ungraded-practice',
   publicSelfPractice:true,secureExam:false,boardEligible:false,
   schoolScoredEligible:false,studentScoreCloudSave:false,
   practiceUseCategory:r.practiceUse,topicSourceMapped:true,
   frameworkParentSloSuggestion:r.proposedSlo,
   cognitiveSuggestionNotCertified:r.proposedItemCognitive,
   frameworkParentCognitiveNotItemCertification:r.frameworkParentCognitive,
   figure714TeachingCaution:r.figure714Caution,
   assessmentClassification:'summative-topic-provisional',sloCodes:[],
   cognitiveLevel:'Unspecified',difficulty:'Unspecified',
   officialItemLevelCertified:false,approvedQuestionSlo:false};
 });
 ensure(JSON.stringify(counts)===JSON.stringify({'7.1':4,'7.2':4,'7.3':4})&&
  JSON.stringify(uses)===JSON.stringify({core:10,enrichment:2}),
  'topic or review scope counts drifted');
 const combined=first.questions.concat(additional);
 ensure(combined.length===42&&new Set(combined.map(q=>q.id)).size===42,
  'combined student practice source count or uniqueness changed');
 return {
  ...first,questions:combined,bankId:receipt.releaseId,
  bankVersion:'v312-unit7-first30-plus-reviewed12-ungraded-provisional',
  title:names[7],unit:7,grade:11,publicSelfPractice:true,secureExam:false,
  schoolScoredEligible:false,studentScoreCloudSave:false,
  academicStatus:'teacher-draft-reviewed-owner-authorized-browser-practice-only-no-certified-graded-SLO-bank'
 };
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected,names});
})(typeof window==='object'?window:globalThis);
