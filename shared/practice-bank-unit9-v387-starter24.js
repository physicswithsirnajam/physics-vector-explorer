/* V387 — Grade XI Unit9 Waves independently authored provisional public self-practice.
 * 24 original items, including two complete four-item situations. Source
 * guidebook's 202 held publisher positions and all 11 original NBF exercise
 * MCQs are NOT imported. No official teacher/FBISE certification or scoring.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function'||prior.expected?.[7]!==54||prior.expected?.[8]!==60)
 throw Error('V387 Unit9 requires unchanged preceding 54/60 live review banks');
const expected=Object.freeze({...prior.expected,9:24});
const names=Object.freeze({...prior.names,9:'Waves — 24 original provisional MCQs (two complete scenarios; ungraded)'});
const file='unit-09-v387-24-original-provisional-ungraded.json';
function need(condition,message){if(!condition)throw Error('V387 Unit9 review gate: '+message);}
async function loadBank(unit,basePath){
 if(unit!==9)return prior.loadBank(unit,basePath);
 need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'source folder');
 const r=await fetch(basePath+file,{cache:'no-store'});
 need(r.ok,'new Unit9 starter bank could not be fetched');
 const d=await r.json();
 need(d.schemaVersion===1&&d.bankId==='PSN-XI-U09-V387-24-ORIGINAL-PROVISIONAL-UNGRADED'&&
  d.status==='public-provisional-original-ungraded-starter-only'&&
  d.grade===11&&d.unit===9&&d.questionCount===24&&d.questions?.length===24&&
  d.standaloneQuestionCount===16&&d.scenarioGroupCount===2&&d.scenarioQuestionCount===8,
  'original source envelope modified');
 need(d.originalGuidebookSourceSlotsHeld===202&&d.originalTextbookExerciseMcqsHeld===11&&
  d.officialWavesSummativeSloMetadataRowsVerified===17&&d.formativeSloRows===4&&
  d.officialPerItemSummativeSloCertified===false&&
  d.qualifiedIndependentHumanTeacherSignedOff===false&&
  d.schoolScoredEligible===false&&d.studentScoreCloudSave===false&&d.secureExam===false,
  'academic rights or grading lock modified');
 const ids=new Set(),stems=new Set(),groups=new Map();
 for(let i=0;i<24;i++){
  const q=d.questions[i];
  need(q.id==='XI-U09-V387-'+String(i+1).padStart(2,'0')&&q.grade===11&&q.unit===9&&
   q.active===true&&q.type==='single_choice'&&q.sourceQuestionNumber===i+1,
   'item identity or order changed');
  need(!ids.has(q.id)&&!stems.has(q.stem.toLowerCase()),'duplicate item');
  ids.add(q.id);stems.add(q.stem.toLowerCase());
  need(q.options?.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&
   q.options.every(o=>typeof o.text==='string'&&o.text.length>=2)&&
   q.options.some(o=>o.id===q.correctOptionId),'4-option structure or unique key');
  need(q.fourOptionScientificRationales?.length===4&&
   q.fourOptionScientificRationales.every((a,j)=>a.optionId==='ABCD'[j]&&a.rationale.length>=40&&
    a.provisionalCorrect===('ABCD'[j]===q.correctOptionId)),
    'one-choice science rationales or provisional key');
  need(q.explanation===q.fourOptionScientificRationales['ABCD'.indexOf(q.correctOptionId)].rationale,
   'correct option explanation mismatch');
  need(q.assessmentClassification==='summative-topic-provisional'&&
   q.cognitiveLevel==='Unspecified'&&q.difficulty==='Unspecified'&&
   q.sloCodes.length===0&&q.topicSloCodes?.length===1&&/^P-11-D-\d{2}$/.test(q.topicSloCodes[0]),
   'provisional labels must not claim individual official SLO mapping');
  need(q.originalNbfExercise===false&&q.originalGuidebookExercise===false&&
   q.officialItemLevelCertified===false&&q.independentHumanTeacherCertified===false&&
   q.schoolScoredEligible===false&&q.studentScoreCloudSave===false&&q.secureExam===false&&
   q.publicSelfPractice===true,'individual academic or score guard');
  if(q.stimulusSetId){
   need(typeof q.stimulusText==='string'&&q.stimulusText.length>120&&
    typeof q.stimulusHtml==='string'&&q.stimulusHtml.includes(q.stimulusText),
    'complete scenario context');
   if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);
   groups.get(q.stimulusSetId).push(q);
  }else need(q.stimulusText===null&&q.stimulusHtml===null,'unexpected standalone stimulus');
 }
 need(groups.size===2,'exactly two complete original scenarios required');
 for(const [id,items] of groups){
  need(items.length===4&&items.every(q=>q.stimulusText===items[0].stimulusText),
   'scenario split or inconsistent shared situation '+id);
 }
 return {bankId:d.bankId,bankVersion:d.bankVersion,unit:9,grade:11,title:names[9],
  questions:d.questions,publicSelfPractice:true,
  schoolScoredEligible:false,studentScoreCloudSave:false,secureExam:false,
  officialPerItemSloCertified:false,independentHumanTeacherCertified:false,
  academicStatus:'V387-24-ORIGINAL-PROVISIONAL-UNGRADED-QUESTION-AND-SLO-TEACHER-SIGNOFF-PENDING'};
}
root.PSNPracticeBankV55=Object.freeze({...prior,expected,names,loadBank});
})(typeof window==='object'?window:globalThis);
