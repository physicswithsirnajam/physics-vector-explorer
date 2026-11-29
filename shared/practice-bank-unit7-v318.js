/* V318 — additive owner-delegated Unit 7 next12 ungraded self-practice.
 * No direct original source edits; Q29 gets a source-linked corrected DISPLAY
 * variant only. No school-scored grade, Firebase write, or certified item SLO.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function'||prior.expected?.[7]!==42){
 throw Error('V318 must follow untouched V306 + V312 (42 questions)');
}
const sourceName='unit-07-v318-next12-original-source-staged.json';
const receiptName='unit-07-v318-additional12-provisional-browser-release.json';
const expected=Object.freeze({...prior.expected,7:54});
const names=Object.freeze({...prior.names,7:'Physics of Solids — 54 provisional MCQs (4 enrichment; 12 V318 additions)'});
function need(x,msg){if(!x)throw Error('Unit 7 V318 original-source / ungraded release safety: '+msg);}
async function loadBank(unit,basePath){
 if(unit!==7)return prior.loadBank(unit,basePath);
 need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid source directory');
 const previous=await prior.loadBank(7,basePath);
 need(previous?.questions?.length===42&&new Set(previous.questions.map(x=>x.id)).size===42,'V312 bank changed');
 const responses=await Promise.all([sourceName,receiptName].map(f=>fetch(basePath+f,{cache:'no-store'})));
 need(responses.every(r=>r.ok),'V318 source or receipt missing');
 const [source,receipt]=await Promise.all(responses.map(r=>r.json()));
 need(source?.schemaVersion===1&&source.bankId==='XI-U07-V318-NEXT12-ORIGINAL-IMMUTABLE-STAGE'&&
   source.status==='STAGED-NOT-PUBLISHED'&&source.publicSelfPractice===false&&
   source.ownerPublicSelfPracticePermission===false&&source.studentAvailableMcqCount===0&&
   source.studentScoredReleaseCount===0&&source.questions?.length===12,'original 12 source stage mutated');
 need(receipt?.schemaVersion===1&&receipt.releaseId==='PSN-XI-U07-V318-ADDITIONAL12-DELEGATED-QC-UNGRADED'&&
   receipt.sourceBank===sourceName&&receipt.sourceBankId===source.bankId&&receipt.sourceBankVersion===source.bankVersion&&
   receipt.previousRelease==='unit-07-v312-additional12-browser-practice-release.json'&&
   receipt.scope==='provisional-browser-only-self-practice'&&receipt.publicSelfPractice===true&&
   receipt.newQuestionCount===12&&receipt.previousUnit7Count===42&&receipt.newUnit7Count===54&&
   receipt.previousTotalStudentPractice===2292&&receipt.newTotalStudentPractice===2304&&
   receipt.remainingUnpublishedOriginalTopicCount===186&&receipt.originalNbfEndExerciseStillHeld===34&&
   receipt.releaseRequiresRuntimeOverlayForQ29===true&&receipt.sourceOriginalsUnchanged===true,
   'release receipt provenance, counts or correction scope invalid');
 need(receipt.secureExam===false&&receipt.boardEligible===false&&receipt.schoolScoredEligible===false&&
   receipt.studentScoreCloudSave===false&&receipt.individualOfficialSloCertifiedCount===0&&
   receipt.individualCognitiveCertifiedCount===0&&receipt.independentHumanScienceSignoff===false,
   'unauthorized scored/FBISE/teacher-certified release');
 need(JSON.stringify(receipt.practiceUseCounts)===JSON.stringify({core:10,enrichment:2})&&
   JSON.stringify(receipt.topicCounts)===JSON.stringify({'7.1':4,'7.2':4,'7.3':4})&&
   receipt.items?.length===12&&
   JSON.stringify(receipt.sourceIds)===JSON.stringify(source.questions.map(q=>q.id)),
   'original source ID order, balanced topics or practice use mismatch');
 const originalIds=new Set(previous.questions.map(q=>q.id));
 const topics={'7.1':0,'7.2':0,'7.3':0},uses={core:0,enrichment:0};
 const additional=source.questions.map((q,i)=>{
   const r=receipt.items[i];
   need(r&&q&&q.id===r.id&&q.topic===r.topic&&r.sourceOriginalNumber===q.sourceQuestionNumber&&
     r.sourceRowSha256===q.source?.originalQcRowSha256&&
     typeof q.source.documentSha256==='string'&&/^[a-f0-9]{64}$/.test(q.source.documentSha256)&&
     q.grade===11&&q.unit===7&&q.type==='single_choice'&&q.active===false&&
     q.release==='STAGED-NOT-PUBLISHED'&&q.boardEligible===false&&
     q.schoolScoredEligible===false&&q.studentScoreCloudSave===false&&
     q.options?.map(o=>o.id).join('')==='ABCD'&&
     q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&
     q.options.some(o=>o.id===q.correctOptionId)&&
     typeof q.stem==='string'&&q.stem.trim()&&
     typeof q.explanation==='string'&&q.explanation.trim()&&
     Array.isArray(q.sloCodes)&&q.sloCodes.length===0&&q.cognitiveLevel==='Unspecified'&&
     q.assessmentClassification==='summative-topic-provisional'&&q.source.officialItemLevelCertified===false&&
     q.source.qualifiedTeacherSignoff==='NOT_OBTAINED'&&
     r.officialPerItemSloCertification===false&&r.schoolScoredEligible===false&&
     r.cloudGradeSaving===false&&!originalIds.has(q.id),
     'unsafe, duplicated, altered or unverified original source item '+String(q?.id));
   need(Object.hasOwn(topics,q.topic)&&Object.hasOwn(uses,r.practiceUse),'invalid topic/use');
   originalIds.add(q.id);topics[q.topic]++;uses[r.practiceUse]++;
   let stem=q.stem,explanation=q.explanation,options=q.options;
   if(q.id==='XI-U07-T073-Q029'){
     const c=receipt.correction;
     need(c?.id===q.id&&r.ownerDelegatedDecision==='APPROVE_DERIVED_REWORDING'&&
       c.originalStem===q.stem&&c.originalOptionB===q.options[1].text&&
       c.originalExplanation===q.explanation&&c.sourceCorrectOptionUnchanged===q.correctOptionId&&
       c.revisedStem.includes('fixed applied load')&&
       c.revisedOptionB.includes('same applied load')&&
       c.revisedExplanation.includes('same applied load'),'fixed-load measurement correction missing');
     stem=c.revisedStem;explanation=c.revisedExplanation;
     options=q.options.map(o=>o.id==='B'?{...o,text:c.revisedOptionB}:o);
   }else{
     need(r.ownerDelegatedDecision===(r.practiceUse==='enrichment'?'KEEP_AS_ENRICHMENT':'KEEP_UNCHANGED'),
       'owner-delegated decision or enrichment status mismatch');
   }
   return {...q,stem,options,explanation,active:true,publicSelfPractice:true,
     status:'provisional-browser-self-practice-no-school-score',
     release:'V318-owner-delegated-ai-qc-source-linked-ungraded',
     secureExam:false,boardEligible:false,schoolScoredEligible:false,studentScoreCloudSave:false,
     assessmentClassification:'summative-topic-provisional',sloCodes:[],cognitiveLevel:'Unspecified',
     difficulty:'Unspecified',officialItemLevelCertified:false,approvedQuestionSlo:false,
     practiceUseCategory:r.practiceUse,frameworkParentSloSuggestionNotCertified:r.sourceProposedParentSloNotCertified,
     originalSourceQuestionPreserved:true,derivedStudentDisplayCorrection:q.id==='XI-U07-T073-Q029',
     reviewAuthority:'OWNER_DELEGATED_ASSISTANT_NOT_INDEPENDENT_HUMAN_CERTIFICATION'};
 });
 need(JSON.stringify(topics)===JSON.stringify({'7.1':4,'7.2':4,'7.3':4})&&
   JSON.stringify(uses)===JSON.stringify({core:10,enrichment:2}),
   'new topic or enrichment inventory mismatch');
 const combined=previous.questions.concat(additional);
 need(combined.length===54&&new Set(combined.map(q=>q.id)).size===54,'total unit7 count or unique IDs mismatch');
 return {...previous,questions:combined,bankId:receipt.releaseId,
   bankVersion:'v318-42-plus-12-owner-delegated-ungraded',
   title:names[7],publicSelfPractice:true,secureExam:false,
   schoolScoredEligible:false,studentScoreCloudSave:false,
   academicStatus:'source-checked-owner-delegated-AI-assisted-provisional-browser-self-practice-no-qualified-human-scored-SLO-certification'};
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected,names});
})(typeof window==='object'?window:globalThis);
