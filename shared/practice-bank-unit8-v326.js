/* V326 — Unit8 standalone/mixed ungraded browser practice, layered over V318.
 * Original NBF exercise 50 and independent teacher candidates 14 remain HOLD.
 * This PUBLIC student bank contains 24 prior independently authored checks and
 * 12 NEW original scenario-based MCQs anchored to user-provided Unit8 NBF and guide.
 * No school grades, Firebase result saving, per-item official FBISE certification.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function'||prior.expected?.[7]!==54)
 throw Error('V326 requires the existing immutable Unit 7 V318 adapter');
const expected=Object.freeze({...prior.expected,8:36});
const names=Object.freeze({...prior.names,8:'Heat and Thermodynamics — 36 original provisional MCQs (3 intact scenarios)'});
const file='unit-08-v326-36-provisional-practice.json';
function need(condition,msg){if(!condition)throw Error('Unit8 V326 ungraded academic guard: '+msg)}
async function loadBank(unit,basePath){
 if(unit!==8)return prior.loadBank(unit,basePath);
 need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid base path');
 const response=await fetch(basePath+file,{cache:'no-store'});
 need(response.ok,'source file missing or unavailable');
 const data=await response.json();
 need(data.schemaVersion===1&&data.bankId==='PSN-XI-U08-V326-36-INDEPENDENT-PROVISIONAL-UNGRADED'&&
   data.grade===11&&data.unit===8&&data.status==='public-provisional-ungraded-browser-self-practice-only'&&
   data.questionCount===36&&data.questions?.length===36&&data.scenarioGroupCount===3&&
   data.originalGuideInspiredScenarioCount===12&&data.independentStudyCarryForwardCount===24,
   'bank identity and count must remain pinned');
 need(data.originalNbfEndExerciseBank===false&&data.originalNbfHeldExerciseCount===50&&
   data.heldTeacherAlternativeCount===14&&data.schoolScoredEligible===false&&
   data.studentScoreCloudSave===false&&data.secureExam===false&&
   data.independentHumanTeacherCertified===false&&data.officialFbisePerItemSloCertified===false,
   'original publisher hold or independent science/certification boundary changed');
 const seen=new Set(),groups=new Map();
 for(const q of data.questions){
   need(q&&q.grade===11&&q.unit===8&&q.active===true&&q.type==='single_choice'&&
     typeof q.id==='string'&&!seen.has(q.id)&&typeof q.stem==='string'&&q.stem.trim()&&
     q.options?.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&
     q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&
     q.options.some(o=>o.id===q.correctOptionId)&&
     typeof q.explanation==='string'&&q.explanation.trim()&&
     q.assessmentClassification==='summative-topic-provisional'&&
     Array.isArray(q.sloCodes)&&q.sloCodes.length===0&&q.cognitiveLevel==='Unspecified'&&
     q.difficulty==='Unspecified'&&q.secureExam===false&&
     q.schoolScoredEligible===false&&q.studentScoreCloudSave===false&&
     q.officialItemLevelCertified===false&&q.publicSelfPractice===true,
     'invalid/unsafe item '+String(q?.id));
   seen.add(q.id);
   if(q.stimulusSetId){
     need(typeof q.stimulusHtml==='string'&&q.stimulusHtml.startsWith('<p><strong>Original practice scenario:'),'scenario missing authored stimulus');
     if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);
     groups.get(q.stimulusSetId).push(q);
   }
 }
 need(groups.size===3,'three complete scenario groups required');
 for(const [id,q] of groups)need(q.length===4&&q.every(x=>x.stimulusHtml===q[0].stimulusHtml),'incomplete/mismatched group '+id);
 need(data.questions.filter(q=>!q.stimulusSetId).length===24,'existing 24 solo checks must remain intact');
 return {unit:8,grade:11,questions:data.questions,bankId:data.bankId,bankVersion:data.bankVersion,
  title:names[8],publicSelfPractice:true,secureExam:false,schoolScoredEligible:false,studentScoreCloudSave:false,
  academicStatus:'provisional-human-FBISE-item-certification-outstanding-not-original-NBF-end-exercises'};
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected,names});
})(typeof window==='object'?window:globalThis);
