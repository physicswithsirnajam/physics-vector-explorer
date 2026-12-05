/* V437 — Unit 10 first source-screened original-only ungraded practice bank. */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
const descriptor=Object.freeze({"file":"unit-10-v437-23-original-provisional-ungraded.json","sha256":"19f6dd5ef2dfcb79af99f903b3734251854f85b4d3dae675618920f57511a270","ids":["XI-U10-V437-Q03","XI-U10-V437-Q04","XI-U10-V437-Q06","XI-U10-V437-Q07","XI-U10-V437-Q10","XI-U10-V437-Q12","XI-U10-V437-Q13","XI-U10-V437-Q14","XI-U10-V437-Q16","XI-U10-V437-Q17","XI-U10-V437-Q18","XI-U10-V437-Q19","XI-U10-V437-Q21","XI-U10-V437-Q22","XI-U10-V437-Q24","XI-U10-V437-Q29","XI-U10-V437-Q30","XI-U10-V437-Q31","XI-U10-V437-Q32","XI-U10-V437-Q33","XI-U10-V437-Q34","XI-U10-V437-Q35","XI-U10-V437-Q36"]});
function need(ok,msg){if(!ok)throw Error('Unit 10 provisional practice gate: '+msg);}
const fieldIntensityDescriptor=Object.freeze({"file":"unit-10-v438-19-original-provisional-ungraded.json","sha256":"4b91f0f911fe127a1a7d61131f784f6416956348dc47cc5c168b98e90014dea9","ids":["XI-U10-V438-Q03","XI-U10-V438-Q04","XI-U10-V438-Q06","XI-U10-V438-Q09","XI-U10-V438-Q12","XI-U10-V438-Q14","XI-U10-V438-Q15","XI-U10-V438-Q18","XI-U10-V438-Q21","XI-U10-V438-Q22","XI-U10-V438-Q24","XI-U10-V438-Q29","XI-U10-V438-Q30","XI-U10-V438-Q31","XI-U10-V438-Q32","XI-U10-V438-Q33","XI-U10-V438-Q34","XI-U10-V438-Q35","XI-U10-V438-Q36"],"topic":"10.2","sourceType":"owner-notes-original-direct-import-V438","sloCodes":["P-11-E-01","P-11-E-02","P-11-E-05","P-11-E-08"]});
const fieldLinesDescriptor=Object.freeze({"file":"unit-10-v439-12-original-provisional-ungraded.json","sha256":"4e43539f66740c2224c7679304f61302a6f7002fda409cbcab9fcbee8bc34824","ids":["XI-U10-V439-Q04","XI-U10-V439-Q06","XI-U10-V439-Q11","XI-U10-V439-Q13","XI-U10-V439-Q17","XI-U10-V439-Q18","XI-U10-V439-Q20","XI-U10-V439-Q23","XI-U10-V439-Q29","XI-U10-V439-Q30","XI-U10-V439-Q31","XI-U10-V439-Q32"],"topic":"10.3","sourceType":"owner-notes-original-direct-import-V439","sloCodes":["P-11-E-03"]});
const potentialGradientDescriptor=Object.freeze({"file":"unit-10-v440-13-original-provisional-ungraded.json","sha256":"262eda2ff68939940465a5662581049c0f5f2941ade627c94ff8e3dfab62ca49","ids":["XI-U10-V440-Q01","XI-U10-V440-Q03","XI-U10-V440-Q04","XI-U10-V440-Q07","XI-U10-V440-Q08","XI-U10-V440-Q13","XI-U10-V440-Q18","XI-U10-V440-Q19","XI-U10-V440-Q22","XI-U10-V440-Q33","XI-U10-V440-Q34","XI-U10-V440-Q35","XI-U10-V440-Q36"],"topic":"10.4","sourceType":"owner-notes-original-direct-import-V440","sloCodes":["P-11-E-02","P-11-E-04"]});
const faradayDescriptor=Object.freeze({"file":"unit-10-v440-4-faraday-original-provisional-ungraded.json","sha256":"cea5045a7aa12aa2ca0a5783e7d7c370c821707364a5c122bfe3851b34d82d2c","ids":["XI-U10-V440-F01","XI-U10-V440-F02","XI-U10-V440-F03","XI-U10-V440-F04"],"topic":"10.4","sourceType":"owner-original-gap-supplement-V440","sloCodes":["P-11-E-06"],"authoring":true});
const faradayNotesDescriptor=Object.freeze({"file":"unit-10-v441-2-faraday-original-provisional-ungraded.json","sha256":"77f186153eaf1625f28933fa0feef7d0690cc1f79f0f6c1ddcc48f0632af1683","ids":["XI-U10-V441-Q22","XI-U10-V441-Q24"],"topic":"10.4","sourceType":"owner-notes-original-direct-import-V441","sloCodes":["P-11-E-06"]});
const fieldLinesGapDescriptor=Object.freeze({"file":"unit-10-v443-5-field-lines-original-provisional-ungraded.json","sha256":"43bf13a873ccc93b11a8fbdeae733eece482a6f4e0d674b25272d5284291acb9","ids":["XI-U10-V443-F01","XI-U10-V443-F02","XI-U10-V443-F03","XI-U10-V443-F04","XI-U10-V443-F05"],"topic":"10.3","sourceType":"owner-original-gap-supplement-V443","sloCodes":["P-11-E-03"],"authoring":true});
function validate(d,spec=descriptor){
 need(d.schemaVersion===1&&d.grade===11&&d.unit===10&&d.status==='public-provisional-original-ungraded-addition'&&d.testOnly===false&&d.questionCount===spec.ids.length&&d.questions?.length===spec.ids.length,'bank envelope/count');
 need(['officialPerItemSummativeSloCertified','qualifiedIndependentHumanTeacherSignedOff','schoolScoredEligible','studentScoreCloudSave','secureExam'].every(k=>d[k]===false),'bank approval and security');
 const ids=new Set(),stems=new Set(),groups=new Map(),normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 for(const [i,q] of d.questions.entries()){
  need(q.id===spec.ids[i]&&!ids.has(q.id)&&q.unit===10&&q.grade===11&&q.type==='single_choice'&&q.active===true&&q.topic===(spec.topic||'10.1'),'identity/topic');ids.add(q.id);
  need(typeof q.stem==='string'&&normalize(q.stem)&&!stems.has(normalize(q.stem)),'stem');stems.add(normalize(q.stem));
  need(q.options?.length===4&&q.options.map(o=>o.id).join('')==='ABCD'&&q.options.every(o=>typeof o.text==='string'&&o.text.trim())&&new Set(q.options.map(o=>o.text.trim())).size===4&&/^[ABCD]$/.test(q.correctOptionId),'options/key');
  need(q.fourOptionScientificRationales?.length===4&&q.fourOptionScientificRationales.every((o,j)=>o.optionId==='ABCD'[j]&&typeof o.rationale==='string'&&o.rationale.trim()&&o.provisionalCorrect===('ABCD'[j]===q.correctOptionId))&&q.explanation===q.fourOptionScientificRationales['ABCD'.indexOf(q.correctOptionId)].rationale,'option rationales');
  need(q.sourceType===(spec.sourceType||'owner-notes-original-direct-import-V437')&&(spec.authoring===true?(q.sourceNotesId===null&&q.sourceNotesManifest===null&&/^F\d{2}$/.test(q.sourceOriginalId)):/^Q\d{2}$/.test(q.sourceNotesId))&&q.rightsStatus==='independently-authored-not-publisher-transcription','source identity and rights');
  need(q.teacherReviewDecision==='PENDING'&&q.publicSelfPractice===true&&q.studentPublishApproved===true&&['originalNbfExercise','originalGuidebookExercise','officialItemLevelCertified','independentHumanTeacherCertified','schoolScoredEligible','studentScoreCloudSave','secureExam'].every(k=>q[k]===false),'item academic and security flags');
  need(q.sloCodes?.length===0&&q.topicSloCodes?.length===1&&(spec.sloCodes||['P-11-E-05','P-11-E-07']).includes(q.topicSloCodes[0])&&q.assessmentClassification==='summative-topic-provisional'&&q.cognitiveLevel==='Unspecified'&&q.difficulty==='Unspecified','provisional topic mapping only');
  if(q.stimulusSetId){need(q.stimulusText&&q.stimulusHtml==='<p>'+q.stimulusText+'</p>','scenario context');if(!groups.has(q.stimulusSetId))groups.set(q.stimulusSetId,[]);groups.get(q.stimulusSetId).push(q);}else need(q.stimulusText===null&&q.stimulusHtml===null,'standalone context');
 }
 for(const g of groups.values())need(g.length===4&&g.every(q=>q.stimulusText===g[0].stimulusText&&q.stimulusHtml===g[0].stimulusHtml),'incomplete scenario');
 need(groups.size===d.scenarioGroupCount&&d.scenarioQuestionCount===groups.size*4&&d.standaloneQuestionCount+d.scenarioQuestionCount===d.questionCount,'scenario totals');
 return d.questions;
}
function makeOverlay(previous){
 need(previous&&typeof previous.loadBank==='function'&&Number.isInteger(previous.expected?.[9])&&previous.expected?.[8]>=465,'previous bank chain');
 const expected=Object.freeze({...previous.expected,10:descriptor.ids.length}),names=Object.freeze({...previous.names,10:'Electrostatics — '+expected[10]+' original provisional MCQs (Topic 10.1; ungraded)'});
 async function loadBank(unit,basePath){
  if(unit!==10)return previous.loadBank(unit,basePath);
  need(typeof basePath==='string'&&/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'relative path');
  const r=await root.fetch(basePath+descriptor.file,{cache:'no-store'});need(r.ok,'bank unavailable');const raw=await r.text();
  need(root.crypto?.subtle&&typeof TextEncoder==='function','fingerprint unavailable');
  const hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),v=>v.toString(16).padStart(2,'0')).join('');
  need(hash===descriptor.sha256,'fingerprint mismatch');
  const d=JSON.parse(raw),questions=validate(d);
  return {...d,title:names[10],questions,publicSelfPractice:true,schoolScoredEligible:false,studentScoreCloudSave:false,secureExam:false,officialPerItemSloCertified:false,independentHumanTeacherCertified:false};
 }
 return Object.freeze({...previous,expected,names,loadBank});
}
function appendOriginalBank(previous,spec,topics,previousCount){
 need(previous?.expected?.[10]===previousCount,'preserved prior banks');
 const expected=Object.freeze({...previous.expected,10:previousCount+spec.ids.length}),names=Object.freeze({...previous.names,10:'Electrostatics — '+expected[10]+' original provisional MCQs ('+topics+'; ungraded)'});
 async function loadBank(unit,basePath){
  const original=await previous.loadBank(unit,basePath);if(unit!==10)return original;
  const r=await root.fetch(basePath+spec.file,{cache:'no-store'});need(r.ok,'additional Unit10 bank unavailable');const raw=await r.text();
  need(root.crypto?.subtle&&typeof TextEncoder==='function','fingerprint unavailable');const hash=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),v=>v.toString(16).padStart(2,'0')).join('');need(hash===spec.sha256,'additional Unit10 fingerprint mismatch');
  const addition=JSON.parse(raw),selected=validate(addition,spec),questions=[...original.questions,...selected];
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();need(new Set(questions.map(q=>q.id)).size===expected[10]&&new Set(questions.map(q=>normalize(q.stem))).size===expected[10],'combined identity/stem');
  return {...original,title:names[10],questionCount:questions.length,standaloneQuestionCount:original.standaloneQuestionCount+addition.standaloneQuestionCount,scenarioGroupCount:original.scenarioGroupCount+addition.scenarioGroupCount,scenarioQuestionCount:original.scenarioQuestionCount+addition.scenarioQuestionCount,questions,selectedFingerprint:undefined,componentFingerprints:[...(original.componentFingerprints||[original.selectedFingerprint]),addition.selectedFingerprint]};
 }
 return Object.freeze({...previous,expected,names,loadBank});
}
function makeExpandedOverlay(previous){return appendOriginalBank(previous,fieldIntensityDescriptor,'Topics 10.1–10.2',descriptor.ids.length);}
function makeFieldLinesOverlay(previous){return appendOriginalBank(previous,fieldLinesDescriptor,'Topics 10.1–10.3',descriptor.ids.length+fieldIntensityDescriptor.ids.length);}
function makePotentialGradientOverlay(previous){return appendOriginalBank(previous,potentialGradientDescriptor,'Topics 10.1–10.4 (partial)',descriptor.ids.length+fieldIntensityDescriptor.ids.length+fieldLinesDescriptor.ids.length);}
function makeFaradayOverlay(previous){return appendOriginalBank(previous,faradayDescriptor,'Topics 10.1–10.4 and Faraday cage',descriptor.ids.length+fieldIntensityDescriptor.ids.length+fieldLinesDescriptor.ids.length+potentialGradientDescriptor.ids.length);}
function makeFaradayNotesOverlay(previous){return appendOriginalBank(previous,faradayNotesDescriptor,'Topics 10.1–10.4 and Faraday cage',descriptor.ids.length+fieldIntensityDescriptor.ids.length+fieldLinesDescriptor.ids.length+potentialGradientDescriptor.ids.length+faradayDescriptor.ids.length);}
function makeFieldLinesGapOverlay(previous){return appendOriginalBank(previous,fieldLinesGapDescriptor,'Topics 10.1–10.4 and Faraday cage',73);}
if(typeof module==='object'&&module.exports){module.exports={makeOverlay,makeExpandedOverlay,makeFieldLinesOverlay,makePotentialGradientOverlay,makeFaradayOverlay,makeFaradayNotesOverlay,validate,descriptor,fieldIntensityDescriptor,fieldLinesDescriptor,potentialGradientDescriptor,faradayDescriptor,faradayNotesDescriptor,fieldLinesGapDescriptor,makeFieldLinesGapOverlay};}else{root.PSNPracticeBankV55=makeFieldLinesGapOverlay(makeFaradayNotesOverlay(makeFaradayOverlay(makePotentialGradientOverlay(makeFieldLinesOverlay(makeExpandedOverlay(makeOverlay(prior)))))));}
})(typeof window==='object'?window:globalThis);
