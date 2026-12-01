/* V342: LIVE public UNGRADED Test Builder Unit8 adapter.
 * Derive 12 existing V337 original Topic8.2/8.3 ungraded Set4 MCQs on top of
 * the immutable 48 V334 questions, retaining the four-question gas-laws scenario.
 * Source material has provisional science keys, NOT independent teacher/FBISE approval.
 * The 50 original NBF end exercises and 14 alternatives remain HOLD.
 * This explicit release is ungraded only; no qualified independent teacher/FBISE certification or score writes.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function'||prior.expected?.[7]!==54||prior.expected?.[8]!==48)
 throw Error('V342 live adapter requires unchanged V334 Unit8 48 and Unit7 54');
const filename='unit-08-v337-original-topic82-83-set4-12-ungraded.json';
const need=(ok,msg)=>{if(!ok)throw Error('V342 LIVE safety: '+msg)};
const escapeHtml=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const expected=Object.freeze({...prior.expected,8:60});
const names=Object.freeze({...prior.names,8:'Heat and Thermodynamics — 60 original provisional MCQs (four intact scenarios; ungraded)'});
async function loadBank(unit,basePath){
 if(unit!==8)return prior.loadBank(unit,basePath);
 need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid relative source path');
 const old=await prior.loadBank(8,basePath);
 need(old?.questions?.length===48&&old.bankId==='PSN-XI-U08-V334-LIVE-48-ORIGINAL-PROVISIONAL-UNSCORED'&&
  old.schoolScoredEligible===false&&old.studentScoreCloudSave===false&&old.secureExam===false,
  'original V334 48 source or ungraded guard changed');
 const r=await fetch(basePath+filename,{cache:'no-store'});
 need(r.ok,'V337 original Set4 source missing');
 const source=await r.json();
 need(source.schemaVersion===1&&source.bankId==='PSN-XI-U08-V337-SET4-12-ORIGINAL-TOPIC82-83-UNSCORED'&&
  source.status==='public-provisional-original-ungraded-standalone-self-check-only'&&
  source.grade===11&&source.unit===8&&source.questionCount===12&&source.questions?.length===12&&
  source.scenarioSetCount===1&&source.scenarioQuestionCount===4&&
  source.liveTestBuilderUnit8QuestionsUnchanged===48&&source.liveTestBuilderTotalUnchanged===2352&&
  source.originalNbfEndExerciseBank===false&&source.originalNbfHeldExerciseCount===50&&
  source.priorTeacherAlternativesHeldCount===14&&source.testBuilderEligible===false&&
  source.schoolScoredEligible===false&&source.secureExam===false&&
  source.independentQualifiedTeacherCertified===false&&source.officialIndividualQuestionSloCertified===false&&
  source.studentAccountOrCloudResultSaving===false&&source.guidebookIndependentSourceCheckPerformed===false,
  'Set4 remains a held-out original, ungraded and uncertified source');
 const ids=new Set(old.questions.map(q=>q.id));
 const stems=new Set(old.questions.map(q=>q.stem.trim().toLowerCase()));
 const counts={A:0,B:0,C:0,D:0},groups=new Map();
 const additions=source.questions.map((q,i)=>{
  need(q&&q.id==='XI-U08-V337-SET4-SC'+String(i+1).padStart(2,'0')&&
   q.reviewCandidateId==='XI-U08-V335-NBF-C'+String(i+1).padStart(2,'0')&&
   q.grade===11&&q.unit===8&&/^8\.[23](?:\.\d+)?$/.test(q.topic)&&
   typeof q.stem==='string'&&q.stem.trim().length>60&&
   !ids.has(q.id)&&!stems.has(q.stem.trim().toLowerCase())&&
   q.options?.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&
   q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&
   new Set(q.options.map(o=>o.text.trim().toLowerCase())).size===4&&
   Object.hasOwn(counts,q.correctOptionId)&&
   Array.isArray(q.solutionSteps)&&q.solutionSteps.length===2&&
   q.solutionSteps.every(s=>typeof s==='string'&&s.trim().length>20)&&
   q.explanation===q.solutionSteps.join(' ')&&
   q.sourceLesson&&/^\.\/unit-08-topic8[23]-/.test(q.sourceLesson)&&
   q.sourcePages&&q.guidebookPages===null&&
   q.originalTextbookExercise===false&&q.originalGuidebookExercise===false&&
   q.sourceGuideAnswerCopied===false&&q.officialIndividualSloCertified===false&&
   q.cognitiveCertified===false&&q.qualifiedIndependentTeacherCertified===false&&
   q.publicUngradedLessonSelfCheck===true&&q.testBuilderEligible===false&&
   q.schoolScoredEligible===false&&q.studentAccountOrCloudResultSaving===false&&
   q.secureExam===false,
   'Set4 item changed or uncertified source got promoted without review: '+String(q?.id));
  ids.add(q.id);stems.add(q.stem.trim().toLowerCase());counts[q.correctOptionId]++;
  if(q.stimulusSetId){
   need(typeof q.stimulusText==='string'&&q.stimulusText.length>80,'missing complete stimulus');
   if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);
   groups.get(q.stimulusSetId).push(q.stimulusText);
  }else need(q.stimulusText===null,'unexpected source scenario');
  return {
   id:q.id,grade:11,unit:8,type:'single_choice',active:true,sourceQuestionNumber:i+1,
   topic:q.topic,stem:q.stem,options:q.options.map(o=>({id:o.id,text:o.text})),
   correctOptionId:q.correctOptionId,explanation:q.explanation,
   explanationHtml:q.solutionSteps.map((s,k)=>'<p><strong>Step '+(k+1)+'.</strong> '+escapeHtml(s)+'</p>').join(''),
   workedSolutionStyle:'v342-staged-v337-original-two-step-ungraded',
   sloCodes:[],cognitiveLevel:'Unspecified',difficulty:'Unspecified',
   assessmentClassification:'summative-topic-provisional',
   stimulusSetId:q.stimulusSetId,
   stimulusHtml:q.stimulusText?'<p><strong>Original practice scenario:</strong> '+escapeHtml(q.stimulusText)+'</p>':null,
   sourceLesson:q.sourceLesson.slice(2),sourcePages:q.sourcePages,
   guideBookPrintedPages:null,sourceOriginalId:q.reviewCandidateId,
   sourceType:'v337-original-NBF-topic82-83-standalone-self-check-staged-for-ungraded-builder',
   originalTextbookExercise:false,originalGuidebookExercise:false,
   officialItemLevelCertified:false,publicSelfPractice:true,schoolScoredEligible:false,
   studentScoreCloudSave:false,secureExam:false,
   reviewAuthority:'OWNER_DELEGATED_AI_ASSISTED_NOT_INDEPENDENT_HUMAN_OR_FBISE_CERTIFICATION'
  };
 });
 need(JSON.stringify(counts)===JSON.stringify({A:3,B:3,C:3,D:3}),'V337 answer distribution changed');
 need(groups.size===1,'exactly one complete new gas-laws scenario required');
 for(const [id,items] of groups)need(items.length===4&&new Set(items).size===1,'scenario split or inconsistent: '+id);
 need(additions.filter(q=>q.stimulusSetId).length===4,'four complete scenario MCQs required');
 const result=old.questions.concat(additions);
 need(result.length===60&&new Set(result.map(q=>q.id)).size===60&&
  new Set(result.map(q=>q.stem.trim().toLowerCase())).size===60,
  '60 unique provisional originals required');
 const allGroups=new Map();
 for(const q of result.filter(q=>q.stimulusSetId)){
  if(!allGroups.has(q.stimulusSetId))allGroups.set(q.stimulusSetId,[]);
  allGroups.get(q.stimulusSetId).push(q);
 }
 need(allGroups.size===4,'three prior groups plus one complete new group');
 for(const [id,items] of allGroups)need(items.length===4&&items.every(q=>q.stimulusHtml===items[0].stimulusHtml),'invalid four-question group '+id);
 return {...old,questions:result,bankId:'PSN-XI-U08-V342-LIVE-60-ORIGINAL-PROVISIONAL-UNSCORED',
  bankVersion:'v342-live-v334-48-plus-v337-set4-12-ungraded',
  title:names[8],publicSelfPractice:true,schoolScoredEligible:false,
  studentScoreCloudSave:false,secureExam:false,
  officialPerItemSloCertified:false,independentHumanTeacherCertified:false,
  academicStatus:'V342-PUBLIC-UNSCORED-BROWSER-PRACTICE-NOT-TEACHER-OR-FBISE-CERTIFIED'};
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected,names});
})(typeof window==='object'?window:globalThis);
