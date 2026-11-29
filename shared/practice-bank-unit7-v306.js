/* V306 — approved public browser-only Unit 7 pilot layered over V55.
 * All original V55 source adapters remain unchanged and PINNED.
 * Owner authorized 30 source-matched candidates for ungraded self-practice
 * on 2026-11-29; that authorization is NOT an independent scientific key or
 * official FBISE SLO/cognitive approval. Never reuse as secure exam engine.
 */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
if(!prior||typeof prior.loadBank!=='function')throw Error('Load source adapter before V306');
const unit7Source='unit-07-v303-first30-staged-review.json';
const unit7Release='unit-07-v306-public-practice-release.json';
const expected=Object.freeze({...prior.expected,7:30});
const names=Object.freeze({...prior.names,7:'Physics of Solids — first 30 provisional MCQs (Topics 7.1–7.3)'});
function requireValue(ok,msg){if(!ok)throw Error('Unit 7 V306 pilot source integrity: '+msg);}
async function loadBank(unit,basePath){
 if(unit!==7)return prior.loadBank(unit,basePath);
 requireValue(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid source directory');
 const [sourceResponse,receiptResponse]=await Promise.all([
  fetch(basePath+unit7Source,{cache:'no-store'}),
  fetch(basePath+unit7Release,{cache:'no-store'})
 ]);
 requireValue(sourceResponse.ok&&receiptResponse.ok,'source or owner-authorized release missing');
 const [source,receipt]=await Promise.all([sourceResponse.json(),receiptResponse.json()]);
 requireValue(source?.schemaVersion===1&&source.bankId==='PSN-XI-U07-V303-SOURCE-STAGED-30'&&
  source.status==='STAGED-NOT-PUBLISHED'&&source.publicSelfPractice===false&&
  source.ownerPublicSelfPracticePermission===false&&source.studentAvailableMcqCount===0&&
  source.questionBankUnit7CentralAdapterConnected===false&&source.questions?.length===30,
  'original staged bank changed');
 requireValue(receipt?.schemaVersion===1&&receipt.sourceBank===unit7Source&&
  receipt.sourceBankId===source.bankId&&receipt.sourceBankVersion===source.bankVersion&&
  receipt.status==='provisional-browser-only-self-practice'&&receipt.publicSelfPractice===true&&
  receipt.totalLivePilotQuestions===30&&receipt.secureExam===false&&
  receipt.schoolScoredEligible===false&&receipt.boardEligible===false&&
  receipt.individualSloCertified===false&&receipt.studentScoreCloudSave===false&&
  receipt.assessmentClassification==='summative-topic-provisional'&&
  receipt.cognitiveLevel==='Unspecified','public pilot authorization/boundary changed');
 requireValue(JSON.stringify(receipt.topics)===JSON.stringify({'7.1':10,'7.2':10,'7.3':10})&&
  Array.isArray(receipt.sourceIds)&&receipt.sourceIds.length===30&&
  JSON.stringify(receipt.sourceIds)===JSON.stringify(source.questions.map(q=>q.id)),
  'original source release selection mismatch');
 const seen=new Set(),counts={'7.1':0,'7.2':0,'7.3':0};
 const questions=source.questions.map(q=>{
  const topic=String(q.topic||'').slice(0,3);
  requireValue(Object.hasOwn(counts,topic)&&q.grade===11&&q.unit===7&&
   q.active===false&&q.boardEligible===false&&q.schoolScoredEligible===false&&
   q.type==='single_choice'&&
   q.status==='owner-original-first-pass-source-screened-teacher-science-and-fbise-final-signoff-pending'&&
   q.options?.map(o=>o.id).join('')==='ABCD'&&
   q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&
   q.options.some(o=>o.id===q.correctOptionId)&&
   typeof q.stem==='string'&&q.stem.trim()&&
   typeof q.explanation==='string'&&q.explanation.trim()&&
   Array.isArray(q.sloCodes)&&q.sloCodes.length===0&&
   q.cognitiveLevel==='Unspecified'&&q.difficulty==='Unspecified'&&
   q.assessmentClassification==='summative-topic-provisional'&&
   q.stimulusSetId===null&&q.stimulusHtml===null&&
   q.source?.officialItemLevelCertified===false&&!seen.has(q.id),
   'unsafe, certified, duplicated or structurally invalid source item '+String(q?.id));
  seen.add(q.id);counts[topic]++;
  return {
   ...q,
   active:true,release:'V306-owner-authorized-provisional-student-self-practice',
   status:'provisional-browser-self-practice-no-school-score',
   publicSelfPractice:true,secureExam:false,
   boardEligible:false,schoolScoredEligible:false,studentScoreCloudSave:false,
   assessmentClassification:'summative-topic-provisional',sloCodes:[],
   cognitiveLevel:'Unspecified',difficulty:'Unspecified',
   approvedQuestionSlo:false,officialItemLevelCertified:false
  };
 });
 requireValue(JSON.stringify(counts)===JSON.stringify({'7.1':10,'7.2':10,'7.3':10}),'source topic counts mismatch');
 return {
  schemaVersion:1,status:'practice-pilot',bankId:receipt.releaseId,
  bankVersion:'v306-unit7-first30-owner-approved-browser-only',
  title:names[7],unit:7,grade:11,questions,
  publicSelfPractice:true,secureExam:false,
  schoolScoredEligible:false,studentScoreCloudSave:false,
  academicStatus:'source-matched-owner-approved-provisional-self-practice-independent-teacher-SLO-QC-pending'
 };
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected,names});
})(typeof window==='object'?window:globalThis);
