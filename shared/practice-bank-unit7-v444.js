/* V444 additive source-reconciled Unit7 originals. Prior V318 loader is immutable. */
(function(root){
'use strict';
const prior=root.PSNPracticeBankV55;
const file="unit-07-v444-30-recovered-original-provisional-ungraded.json",sha256="b78fa19375fcd89168ac39720cb6b10be9bb1a6cbcef8e66338aad5a84c4cf35",ids=Object.freeze(["XI-U07-T071-Q013","XI-U07-T071-Q014","XI-U07-T071-Q018","XI-U07-T071-Q021","XI-U07-T071-Q038","XI-U07-T071-Q039","XI-U07-T071-Q055","XI-U07-T071-Q078","XI-U07-T072-Q037","XI-U07-T072-Q043","XI-U07-T072-Q044","XI-U07-T072-Q045","XI-U07-T072-Q048","XI-U07-T072-Q049","XI-U07-T072-Q050","XI-U07-T072-Q058","XI-U07-T072-Q059","XI-U07-T072-Q060","XI-U07-T072-Q068","XI-U07-T072-Q073","XI-U07-T073-Q015","XI-U07-T073-Q021","XI-U07-T073-Q037","XI-U07-T073-Q038","XI-U07-T073-Q044","XI-U07-T073-Q051","XI-U07-T073-Q053","XI-U07-T073-Q057","XI-U07-T073-Q074","XI-U07-T073-Q077"]);
function need(x,m){if(!x)throw Error('V444 Unit7: '+m);}
need(prior?.expected?.[7]===54,'V318 predecessor required');
async function loadBank(unit,basePath){
 if(unit!==7)return prior.loadBank(unit,basePath);
 need(/^(?:\.\.\/)?question-bank\/grade-11\/$/.test(basePath),'invalid source directory');
 const previous=await prior.loadBank(unit,basePath);
 need(previous.questions.length===54,'prior inventory changed');
 const res=await fetch(basePath+file,{cache:'no-store'});need(res.ok,'source unavailable');
 const raw=await res.text();
 const digest=Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');
 need(digest===sha256,'fingerprint mismatch');const bank=JSON.parse(raw);
 need(bank.grade===11&&bank.unit===7&&bank.questions.length===30&&JSON.stringify(bank.questions.map(q=>q.id))===JSON.stringify(ids),'bank identity mismatch');
 const known=new Set(previous.questions.map(q=>q.id));
 for(const q of bank.questions){need(!known.has(q.id)&&q.unit===7&&q.grade===11&&q.active===true&&q.publicSelfPractice===true&&q.type==='single_choice'&&q.options.map(o=>o.id).join('')==='ABCD'&&new Set(q.options.map(o=>o.text)).size===4&&q.options.some(o=>o.id===q.correctOptionId)&&q.sloCodes.length===0&&q.cognitiveLevel==='Unspecified'&&q.assessmentClassification==='summative-topic-provisional'&&!q.stimulusSetId&&q.origin==='owner-original-topic-bank'&&['boardEligible','schoolScoredEligible','studentScoreCloudSave','secureExam','officialItemLevelCertified','independentHumanTeacherCertified'].every(k=>q[k]===false),'unsafe question '+q.id);known.add(q.id);}
 return {...previous,questions:[...previous.questions,...bank.questions],bankId:bank.bankId,bankVersion:'v444-54-plus-30',title:'Physics of Solids — 84 provisional MCQs (4 enrichment)',publicSelfPractice:true,secureExam:false,schoolScoredEligible:false,studentScoreCloudSave:false};
}
root.PSNPracticeBankV55=Object.freeze({...prior,loadBank,expected:Object.freeze({...prior.expected,7:84}),names:Object.freeze({...prior.names,7:'Physics of Solids — 84 provisional MCQs (4 enrichment)'})});
})(typeof window==='object'?window:globalThis);
