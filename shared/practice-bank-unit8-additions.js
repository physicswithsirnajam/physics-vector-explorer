/* V413: Unit 8 additive overlay AFTER existing Unit 9 loader. Prior banks remain immutable; provisional ungraded original-only. */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
const approved=Object.freeze([{"unit":8,"scope":"public-provisional-ungraded-originals-only","authorizationEvidence":"Owner authorized topic-by-topic Unit 8 Build Your Test expansion under quality-first provisional-only safeguards; V401 standing release policy; specific holds remain.","file":"unit-08-v413-topic81-8-original-provisional-ungraded.json","sha256":"61378bb38e7f128f9138b4a991e6a4b7e40a95195f71f1b50204ed9f2e1b08ae","ids":["PHYS11-U08-T8.1-PARTA-Q23","PHYS11-U08-T8.1-PARTA-Q48","PHYS11-U08-T8.1-PARTA-Q49","PHYS11-U08-T8.1-PARTA-Q51","PHYS11-U08-T8.1-PARTA-Q61","PHYS11-U08-T8.1-PARTA-Q62","PHYS11-U08-T8.1-PARTA-Q63","PHYS11-U08-T8.1-PARTA-Q64"]},{"unit":8,"scope":"public-provisional-ungraded-originals-only","authorizationEvidence":"Owner explicitly delegates all ten Unit8 topics after V413; apply V401 standing provisional-original release safeguards; specific holds remain; no direct merge.","file":"unit-08-v414-topic81-12-original-provisional-ungraded.json","sha256":"ee85595613f4d47d220d0aacab3ee645ab95f7958c96600ac9df4e742be14070","ids":["PHYS11-U08-T8.1-PARTA-Q37","PHYS11-U08-T8.1-PARTA-Q38","PHYS11-U08-T8.1-PARTA-Q39","PHYS11-U08-T8.1-PARTA-Q40","PHYS11-U08-T8.1-PARTA-Q57","PHYS11-U08-T8.1-PARTA-Q58","PHYS11-U08-T8.1-PARTA-Q59","PHYS11-U08-T8.1-PARTA-Q60","PHYS11-U08-T8.1-PARTA-Q73","PHYS11-U08-T8.1-PARTA-Q74","PHYS11-U08-T8.1-PARTA-Q75","PHYS11-U08-T8.1-PARTA-Q76"]},{"unit":8,"scope":"public-provisional-ungraded-originals-only","authorizationEvidence":"Owner explicitly delegates Unit 8 all ten topics; V401 standing original-only safeguards; specific holds preserved; no direct merge.","file":"unit-08-v415-topic82-21-original-provisional-ungraded.json","sha256":"b60d181ad5524480e3d1ea4328e519bc1c12b8489f4ebf17c6c0786f0ed10900","ids":["PHYS11-U08-T8.2-PARTA-Q17","PHYS11-U08-T8.2-PARTA-Q18","PHYS11-U08-T8.2-PARTA-Q20","PHYS11-U08-T8.2-PARTA-Q26","PHYS11-U08-T8.2-PARTA-Q35","PHYS11-U08-T8.2-PARTA-Q39","PHYS11-U08-T8.2-PARTA-Q43","PHYS11-U08-T8.2-PARTA-Q46","PHYS11-U08-T8.2-PARTA-Q50","PHYS11-U08-T8.2-PARTA-Q57","PHYS11-U08-T8.2-PARTA-Q58","PHYS11-U08-T8.2-PARTA-Q59","PHYS11-U08-T8.2-PARTA-Q60","PHYS11-U08-T8.2-PARTA-Q73","PHYS11-U08-T8.2-PARTA-Q74","PHYS11-U08-T8.2-PARTA-Q75","PHYS11-U08-T8.2-PARTA-Q76","PHYS11-U08-T8.2-PARTA-Q77","PHYS11-U08-T8.2-PARTA-Q78","PHYS11-U08-T8.2-PARTA-Q79","PHYS11-U08-T8.2-PARTA-Q80"]},{"unit":8,"scope":"public-provisional-ungraded-originals-only","authorizationEvidence":"Owner explicitly delegates Unit 8 all ten topics; V401 standing original-only safeguards; specific holds preserved; no direct merge.","file":"unit-08-v415-topic83-21-original-provisional-ungraded.json","sha256":"e3d8a2c5d89f6a3b3cc7e78424f3b194539b88597524410a1f6f8199d75d5adc","ids":["PHYS11-U08-T8.3-PARTA-Q08","PHYS11-U08-T8.3-PARTA-Q18","PHYS11-U08-T8.3-PARTA-Q25","PHYS11-U08-T8.3-PARTA-Q26","PHYS11-U08-T8.3-PARTA-Q28","PHYS11-U08-T8.3-PARTA-Q29","PHYS11-U08-T8.3-PARTA-Q31","PHYS11-U08-T8.3-PARTA-Q35","PHYS11-U08-T8.3-PARTA-Q36","PHYS11-U08-T8.3-PARTA-Q46","PHYS11-U08-T8.3-PARTA-Q53","PHYS11-U08-T8.3-PARTA-Q54","PHYS11-U08-T8.3-PARTA-Q55","PHYS11-U08-T8.3-PARTA-Q69","PHYS11-U08-T8.3-PARTA-Q70","PHYS11-U08-T8.3-PARTA-Q71","PHYS11-U08-T8.3-PARTA-Q72","PHYS11-U08-T8.3-PARTA-Q77","PHYS11-U08-T8.3-PARTA-Q78","PHYS11-U08-T8.3-PARTA-Q79","PHYS11-U08-T8.3-PARTA-Q80"]}]);
function need(ok,message){if(!ok)throw Error('Unit 8 additive gate: '+message);}
function validate(bank,descriptor,old){
  need(bank.schemaVersion===1&&bank.grade===11&&bank.unit===8&&bank.status==='public-provisional-original-ungraded-addition','bank envelope');
  need(bank.questions?.length===descriptor.ids.length&&bank.questionCount===descriptor.ids.length,'bank count');
  const guards=['officialPerItemSummativeSloCertified','qualifiedIndependentHumanTeacherSignedOff','schoolScoredEligible','studentScoreCloudSave','secureExam'];
  need(guards.every(k=>bank[k]===false),'bank safety flags');
  const ids=new Set(old.map(q=>q.id)), stems=new Set(old.map(q=>q.stem.trim().normalize('NFC'))), oldGroups=new Set(old.map(q=>q.stimulusSetId).filter(Boolean)), groups=new Map();
  for(const [i,q] of bank.questions.entries()){
    need(q.id===descriptor.ids[i]&&!ids.has(q.id)&&q.grade===11&&q.unit===8&&q.type==='single_choice'&&q.active===true,'identity');
    need(typeof q.stem==='string'&&q.stem.trim()&&!stems.has(q.stem.trim().normalize('NFC')),'duplicate or missing stem');
    ids.add(q.id);stems.add(q.stem.trim().normalize('NFC'));
    need(/^8\.(?:[1-9]|10)(?:\.\d+)?$/.test(q.topic)&&typeof q.sourceOriginalId==='string'&&q.sourceOriginalId.trim()&&typeof q.sourcePages==='string'&&q.sourcePages.trim(),'source identity or topic');
    need(q.options?.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&new Set(q.options.map(o=>o.text.trim().normalize('NFC'))).size===4&&/^[ABCD]$/.test(q.correctOptionId),'options or key');
    need(q.fourOptionScientificRationales?.length===4&&q.fourOptionScientificRationales.every((o,j)=>o.optionId==='ABCD'[j]&&typeof o.rationale==='string'&&o.rationale.trim()&&o.provisionalCorrect===('ABCD'[j]===q.correctOptionId))&&q.explanation===q.fourOptionScientificRationales['ABCD'.indexOf(q.correctOptionId)].rationale,'option review');
    need(q.publicSelfPractice===true&&q.studentPublishApproved===true&&q.teacherReviewDecision==='PENDING'&&q.rightsStatus==='independent-original-not-publisher-transcription'&&q.sourceRightsReview==='AI-reviewed-no-publisher-transcription'&&['originalNbfExercise','originalGuidebookExercise','officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam'].every(k=>q[k]===false),'item rights or safety flags');
    need(q.sloCodes?.length===0&&q.cognitiveLevel==='Unspecified'&&q.difficulty==='Unspecified'&&['summative-topic-provisional','supplementary-topic-provisional'].includes(q.assessmentClassification),'no uncertified item-level mapping');
    if(q.stimulusSetId){need(!oldGroups.has(q.stimulusSetId)&&typeof q.stimulusText==='string'&&q.stimulusText.trim()&&typeof q.stimulusHtml==='string'&&q.stimulusHtml.trim(),'scenario context');if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);groups.get(q.stimulusSetId).push(q);}
    else need(q.stimulusSetId===null&&q.stimulusText===null&&q.stimulusHtml===null,'standalone context');
  }
  for(const [id,qs] of groups)need(qs.length===4&&qs.every(q=>q.stimulusText===qs[0].stimulusText&&q.stimulusHtml===qs[0].stimulusHtml),'incomplete scenario '+id);
  need(bank.scenarioGroupCount===groups.size&&bank.scenarioQuestionCount===4*groups.size&&bank.standaloneQuestionCount+bank.scenarioQuestionCount===bank.questionCount,'scenario totals');
  return bank.questions;
}
function makeOverlay(previous,descriptors){
  need(previous&&typeof previous.loadBank==='function'&&previous.expected?.[8]===60&&Number.isInteger(previous.expected?.[9]),'existing loader chain');
  const configured=descriptors.map(a=>Object.freeze({...a,ids:Object.freeze([...a.ids])}));
  for(const a of configured)need(a.unit===8&&a.scope==='public-provisional-ungraded-originals-only'&&typeof a.authorizationEvidence==='string'&&a.authorizationEvidence.trim()&&/^[a-z0-9-]+\.json$/.test(a.file)&&/^[a-f0-9]{64}$/.test(a.sha256)&&a.ids.length&&new Set(a.ids).size===a.ids.length,'release descriptor');
  const expected=Object.freeze({...previous.expected,8:60+configured.reduce((n,a)=>n+a.ids.length,0)});
  const names=Object.freeze({...previous.names,8:'Heat and Thermodynamics — '+expected[8]+' original provisional MCQs (ungraded)'});
  async function loadBank(unit,basePath){
    if(unit!==8||!configured.length)return previous.loadBank(unit,basePath);
    need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'relative path');
    const old=await previous.loadBank(unit,basePath);
    need(old?.questions?.length===60&&old.schoolScoredEligible===false&&old.studentScoreCloudSave===false&&old.secureExam===false,'unchanged original bank');
    const result=old.questions.slice();
    for(const a of configured){
      const r=await root.fetch(basePath+a.file,{cache:'no-store'});need(r.ok,'bank unavailable');const raw=await r.text();
      need(root.crypto?.subtle&&typeof TextEncoder==='function','fingerprint unavailable');
      const hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),v=>v.toString(16).padStart(2,'0')).join('');
      need(hash===a.sha256,'fingerprint mismatch');result.push(...validate(JSON.parse(raw),a,result));
    }
    need(result.length===expected[8],'runtime count');
    return {...old,bankId:'PSN-XI-U08-ADD-ORIGINAL-PROVISIONAL-UNSCORED',bankVersion:'unit8-additive-reviewed-originals',title:names[8],questions:result,publicSelfPractice:true,schoolScoredEligible:false,studentScoreCloudSave:false,secureExam:false,officialPerItemSloCertified:false,independentHumanTeacherCertified:false};
  }
  return Object.freeze({...previous,expected,names,loadBank});
}
if(typeof module==='object'&&module.exports){module.exports={makeOverlay,validate};}else if(approved.length){root.PSNPracticeBankV55=makeOverlay(prior,approved);}
})(typeof window==='object'?window:globalThis);
