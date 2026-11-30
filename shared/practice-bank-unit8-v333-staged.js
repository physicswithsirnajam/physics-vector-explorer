/* V333 — STAGED, NOT WIRED TO STUDENT PAGES.
 * Preflight adapter: preserve V326 36 unchanged, derive 12 existing independently
 * authored V332 self-study MCQs as ungraded browser candidates.
 *
 * No school exams, score uploads, official per-item certification, or original
 * NBF exercise answers. Source JSON and all existing student bank files remain
 * unchanged; activating this requires a separate, comprehensively tested PR.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function'||prior.expected?.[7]!==54||prior.expected?.[8]!==36)
 throw Error('V333 needs original V318+V326 ungraded practice adapters; activation is separate');
const expected=Object.freeze({...prior.expected,8:48});
const names=Object.freeze({...prior.names,8:'Heat and Thermodynamics — 48 original provisional MCQs (3 intact scenarios; 12 guide-topic checks)'});
const filename='unit-08-v332-original-guide-set3-12-ungraded.json';
const need=(ok,msg)=>{if(!ok)throw Error('V333 staged original-guidebank integration safety: '+msg)};
const escapeHtml=x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const requiredKeys=['A','B','C','D'];
async function loadBank(unit,basePath){
 if(unit!==8)return prior.loadBank(unit,basePath);
 need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid source base');
 const old=await prior.loadBank(8,basePath);
 need(old?.questions?.length===36&&old.bankId==='PSN-XI-U08-V326-36-INDEPENDENT-PROVISIONAL-UNGRADED'&&
  old.schoolScoredEligible===false&&old.studentScoreCloudSave===false,'upstream 36 or original holds changed');
 const response=await fetch(basePath+filename,{cache:'no-store'});
 need(response.ok,'original V332 source unavailable');
 const source=await response.json();
 need(source.schemaVersion===1&&source.bankId==='PSN-XI-U08-V332-INDEPENDENT-GUIDE-ANCHORED-UNSCORED-SET3-12'&&
  source.status==='public-original-ungraded-source-anchored-study-self-check-only'&&
  source.grade===11&&source.unit===8&&source.questionCount===12&&source.questions?.length===12&&
  source.liveTestBuilderUnit8QuestionsUnchanged===36&&source.liveTestBuilderTotalUnchanged===2340&&
  source.originalNbfEndExerciseBank===false&&source.originalNbfHeldExerciseCount===50&&
  source.priorTeacherAlternativesHeldCount===14&&source.testBuilderEligible===false&&
  source.schoolScoredEligible===false&&source.independentQualifiedTeacherCertified===false&&
  source.officialIndividualQuestionSloCertified===false&&source.studentAccountOrCloudResultSaving===false,
  'source identity, fixed original holds or provisional flags changed');
 const oldIds=new Set(old.questions.map(q=>q.id)),oldStems=new Set(old.questions.map(q=>q.stem.trim().toLowerCase()));
 const newIds=new Set(),newStems=new Set(),counts={A:0,B:0,C:0,D:0};
 const additions=source.questions.map((q,i)=>{
  need(q&&q.id==='XI-U08-V332-GUIDE-SC'+String(i+1).padStart(2,'0')&&
   q.reviewCandidateId==='XI-U08-V331-GUIDE-C'+String(i+1).padStart(2,'0')&&
   q.grade===11&&q.unit===8&&/^8\.1(?:\.\d+)?$/.test(q.topic)&&
   typeof q.stem==='string'&&q.stem.trim().length>60&&
   !oldIds.has(q.id)&&!newIds.has(q.id)&&
   !oldStems.has(q.stem.trim().toLowerCase())&&!newStems.has(q.stem.trim().toLowerCase())&&
   q.options?.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&
   q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&
   new Set(q.options.map(o=>o.text.trim().toLowerCase())).size===4&&
   requiredKeys.includes(q.correctOptionId)&&
   Array.isArray(q.solutionSteps)&&q.solutionSteps.length===2&&
   q.solutionSteps.every(s=>typeof s==='string'&&s.trim())&&
   typeof q.explanation==='string'&&q.explanation.trim()&&
   q.sourceLesson==='./unit-08-topic81-thermal-equilibrium-v225.html'&&
   q.sourcePages&&q.sourceGuidePages&&
   q.originalTextbookExercise===false&&q.originalGuidebookExercise===false&&
   q.officialIndividualSloCertified===false&&q.cognitiveCertified===false&&
   q.qualifiedIndependentTeacherCertified===false&&q.publicUngradedLessonSelfCheck===true&&
   q.testBuilderEligible===false&&q.schoolScoredEligible===false&&
   q.studentAccountOrCloudResultSaving===false,
   'an authored question or held release flag changed: '+String(q?.id));
  oldIds.add(q.id);newIds.add(q.id);newStems.add(q.stem.trim().toLowerCase());
  counts[q.correctOptionId]++;
  return {
   id:q.id,grade:11,unit:8,type:'single_choice',active:true,topic:q.topic,
   stem:q.stem,options:q.options.map(o=>({id:o.id,text:o.text})),
   correctOptionId:q.correctOptionId,explanation:q.explanation,
   explanationHtml:q.solutionSteps.map((step,k)=>'<p><strong>Step '+(k+1)+'.</strong> '+escapeHtml(step)+'</p>').join(''),
   workedSolutionStyle:'v333-staged-two-step-original-guide-unggraded',
   sloCodes:[],cognitiveLevel:'Unspecified',difficulty:'Unspecified',
   assessmentClassification:'summative-topic-provisional',
   stimulusSetId:null,stimulusHtml:null,sourceLesson:q.sourceLesson.slice(2),
   sourcePages:q.sourcePages,guideBookPrintedPages:q.sourceGuidePages,
   sourceType:'v332-original-independent-guide-topic-self-study-reused-for-ungraded-browser-practice',
   sourceOriginalId:q.reviewCandidateId,originalTextbookExercise:false,originalGuidebookExercise:false,
   officialItemLevelCertified:false,publicSelfPractice:true,schoolScoredEligible:false,
   studentScoreCloudSave:false,secureExam:false,
   reviewAuthority:'OWNER_DELEGATED_AI_ASSISTED_NOT_INDEPENDENT_HUMAN_OR_FBISE_CERTIFICATION'
  };
 });
 need(JSON.stringify(counts)===JSON.stringify({A:3,B:3,C:3,D:3}),'key distribution changed');
 const combined=old.questions.concat(additions);
 need(combined.length===48&&new Set(combined.map(q=>q.id)).size===48,
  'V333 must preserve 36 original + 12 further original self-study MCQs, never duplicate');
 need(combined.filter(q=>q.stimulusSetId!==null&&q.stimulusSetId!==undefined).length===12,
  'all three pre-existing intact four-question scenarios must survive');
 return {...old,questions:combined,bankId:'PSN-XI-U08-V333-STAGED-48-ORIGINAL-PROVISIONAL-UNSCORED',
  bankVersion:'v333-staged-36-original-plus12-v332-guide-topic-integration-preview',
  title:names[8],publicSelfPractice:true,schoolScoredEligible:false,studentScoreCloudSave:false,
  secureExam:false,officialPerItemSloCertified:false,independentHumanTeacherCertified:false,
  academicStatus:'V333-PREFLIGHT-ONLY-NOT-RELEASED-OR-CERTIFIED'};
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected,names});
})(typeof window==='object'?window:globalThis);
