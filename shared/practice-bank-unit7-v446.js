/* V446 additive, hash-locked owner originals; immutable V444 predecessor. */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
const file="unit-07-v446-18-reviewed-original-provisional-ungraded.json",sha256="b8d72e87ee7a5773d63136107d9bb0cf1a90fd82f56fb8bd595fc35f397eb569",ids=Object.freeze(["XI-U07-T071-Q008","XI-U07-T071-Q035","XI-U07-T071-Q041","XI-U07-T071-Q042","XI-U07-T071-Q043","XI-U07-T071-Q069","XI-U07-T071-Q070","XI-U07-T072-Q025","XI-U07-T072-Q069","XI-U07-T072-Q078","XI-U07-T073-Q034","XI-U07-T073-Q040","XI-U07-T073-Q058","XI-U07-T073-Q063","XI-U07-T073-Q066","XI-U07-T073-Q068","XI-U07-T073-Q072","XI-U07-T073-Q075"]);
function need(x,m){if(!x)throw Error('V446 Unit7: '+m);}
need(prior?.expected?.[7]===84,'V444 predecessor required');
async function loadBank(unit,basePath){
 if(unit!==7)return prior.loadBank(unit,basePath);
 need(/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid source directory');
 const previous=await prior.loadBank(unit,basePath);need(previous.questions.length===84,'prior inventory changed');
 const res=await fetch(basePath+file,{cache:'no-store'});need(res.ok,'source unavailable');const raw=await res.text();
 const digest=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
 need(digest===sha256,'fingerprint mismatch');const bank=JSON.parse(raw);
 need(bank.grade===11&&bank.unit===7&&bank.questions.length===18&&JSON.stringify(bank.questions.map(q=>q.id))===JSON.stringify(ids),'bank identity mismatch');
 const known=new Set(previous.questions.map(q=>q.id));for(const q of bank.questions){need(!known.has(q.id)&&q.unit===7&&q.grade===11&&q.active===true&&q.publicSelfPractice===true&&q.type==='single_choice'&&q.options.map(o=>o.id).join('')==='ABCD'&&new Set(q.options.map(o=>o.text)).size===4&&q.options.some(o=>o.id===q.correctOptionId)&&q.sloCodes.length===0&&q.cognitiveLevel==='Unspecified'&&q.assessmentClassification==='summative-topic-provisional'&&!q.stimulusSetId&&q.origin==='owner-original-topic-bank'&&['core','enrichment'].includes(q.practiceUseCategory)&&['boardEligible','schoolScoredEligible','studentScoreCloudSave','secureExam','officialItemLevelCertified','independentHumanTeacherCertified'].every(k=>q[k]===false),'unsafe question '+q.id);known.add(q.id);}
 return {...previous,questions:[...previous.questions,...bank.questions],questionCount:102,bankId:bank.bankId,bankVersion:'v446-84-plus18',title:'Physics of Solids — 102 provisional MCQs (14 enrichment)',publicSelfPractice:true,secureExam:false,schoolScoredEligible:false,studentScoreCloudSave:false};
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected:Object.freeze({...prior.expected,7:102}),names:Object.freeze({...prior.names,7:'Physics of Solids — 102 provisional MCQs (14 enrichment)'})});
})(typeof window==='object'?window:globalThis);
