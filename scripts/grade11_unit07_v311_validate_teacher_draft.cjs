#!/usr/bin/env node
'use strict';
// V311: validate a HUMAN-ENTERED V310 LOCAL DRAFT without publishing, certifying,
// or uploading anything. Tests synthesize fixtures only in OS temp directories.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const STAGE='question-bank/grade-11/unit-07-v308-next12-staged-review.json';
const QC='quality/unit07/unit07-v309-next12-science-teacher-decision-register.json';
const load=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const source=load(STAGE),prior=load(QC);
const TOP_FIELDS=new Set(['packetVersion','status','sourceStagedBank','sourceReviewRegister',
 'reviewerName','reviewerDate','reviewedCount','total',
 'independentScienceSignoffVerified','officialFbiseSloCertificationVerified',
 'newStudentReleaseAuthorized','schoolScoredReleaseAuthorized','rows']);
const ROW_FIELDS=new Set(['id','sourceRowFingerprint','scienceDecision','scopeRecommendation',
 'cognitiveLevelProposal','sloProposal','teacherNote']);
const SCIENCE=new Set(['','source-key-supported','needs-correction','hold']);
const SCOPE=new Set(['','core','enrichment','defer']);
const COGNITIVE=new Set(['','Knowledge','Understanding','Application']);
const shaPattern=/^[a-f0-9]{64}$/;
const isString=(v,max)=>typeof v==='string'&&v.length<=max;
function cleanDate(value){
 if(value==='')return true;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const [year,month,day]=value.split('-').map(Number);
 if(year<2020||year>2100)return false;
 const date=new Date(Date.UTC(year,month-1,day));
 return date.getUTCFullYear()===year&&date.getUTCMonth()+1===month&&date.getUTCDate()===day;
}
function outsideRepo(file,needsExist){
 assert.ok(path.isAbsolute(file),'Paths must be absolute');
 const realParent=fs.realpathSync(path.dirname(file));
 assert.ok(realParent!==ROOT&&!realParent.startsWith(ROOT+path.sep),'Private teacher decisions and reports must never be stored in the public website repository');
 if(needsExist){
  const real=fs.realpathSync(file);
  assert.ok(real!==ROOT&&!real.startsWith(ROOT+path.sep),'Input must not be inside the deployable repository');
  assert.ok(fs.statSync(real).isFile(),'Draft input must be an ordinary JSON file');
 }
}
function validateDraft(draft,stage=source,review=prior){
 const errors=[],issues=[],countIssues={},bySource=new Map(stage.questions.map(q=>[q.id,q])),byReview=new Map(review.entries.map(e=>[e.id,e]));
 function invalid(code){errors.push(code)}
 function issue(id,code){issues.push({id,code});countIssues[code]=(countIssues[code]||0)+1}
 assert.equal(stage.status,'STAGED-NOT-PUBLISHED');
 assert.equal(stage.questions.length,12);
 assert.equal(bySource.size,12);
 assert.equal(review.approvedSourceKeysCount,0);
 assert.equal(review.independentlyTeacherCertifiedSloCount,0);
 if(!draft||typeof draft!=='object'||Array.isArray(draft))throw new Error('Draft JSON must be a single object');
 for(const k of Object.keys(draft))if(!TOP_FIELDS.has(k))invalid('UNRECOGNIZED_TOP_LEVEL_FIELD');
 if(draft.packetVersion!=='V310')invalid('WRONG_PACKET_VERSION');
 if(draft.status!=='DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL')invalid('ATTEMPT_TO_CLAIM_SIGNOFF');
 if(draft.sourceStagedBank!=='unit-07-v308-next12-staged-review.json')invalid('WRONG_SOURCE_BANK');
 if(draft.sourceReviewRegister!=='unit07-v309-next12-science-teacher-decision-register.json')invalid('WRONG_SOURCE_QC');
 for(const flag of ['independentScienceSignoffVerified','officialFbiseSloCertificationVerified','newStudentReleaseAuthorized','schoolScoredReleaseAuthorized'])
  if(draft[flag]!==false)invalid('FORBIDDEN_APPROVAL_OR_RELEASE_CLAIM');
 if(draft.total!==12)invalid('TOTAL_MUST_BE_12');
 if(!isString(draft.reviewerName,160))invalid('INVALID_REVIEWER_NAME');
 if(!isString(draft.reviewerDate,10)||!cleanDate(draft.reviewerDate))invalid('INVALID_REVIEWER_DATE');
 if(!Array.isArray(draft.rows)||draft.rows.length!==12)invalid('EXPECTED_EXACTLY_12_ROWS');
 const byId=new Map();
 if(Array.isArray(draft.rows)){
  for(let i=0;i<draft.rows.length;i++){
   const row=draft.rows[i];
   if(!row||typeof row!=='object'||Array.isArray(row)){invalid('INVALID_ROW_OBJECT');continue}
   for(const k of Object.keys(row))if(!ROW_FIELDS.has(k))invalid('UNRECOGNIZED_ROW_FIELD');
   if(!isString(row.id,100)||!bySource.has(row.id)){invalid('UNKNOWN_SOURCE_ID');continue}
   if(byId.has(row.id)){invalid('DUPLICATE_SOURCE_ID');continue}
   byId.set(row.id,row);
   const original=bySource.get(row.id),qc=byReview.get(row.id);
   if(!qc||!shaPattern.test(row.sourceRowFingerprint||'')||
      row.sourceRowFingerprint!==original.source.originalQcRowSha256||
      row.sourceRowFingerprint!==qc.sourceQuestionSha256)invalid('SOURCE_FINGERPRINT_MISMATCH');
   for(const field of ['scienceDecision','scopeRecommendation','cognitiveLevelProposal','sloProposal','teacherNote'])
    if(!isString(row[field],field==='teacherNote'?5000:field==='sloProposal'?160:60))invalid('INVALID_OR_OVERSIZED_REVIEW_FIELD');
   if(!SCIENCE.has(row.scienceDecision))invalid('INVALID_SCIENCE_DECISION');
   if(!SCOPE.has(row.scopeRecommendation))invalid('INVALID_SCOPE_RECOMMENDATION');
   if(!COGNITIVE.has(row.cognitiveLevelProposal))invalid('INVALID_COGNITIVE_PROPOSAL');
  }
 }
 for(const id of bySource.keys())if(!byId.has(id))invalid('MISSING_SOURCE_ITEM');
 const decided=Array.from(byId.values()).filter(r=>SCIENCE.has(r.scienceDecision)&&SCOPE.has(r.scopeRecommendation)&&r.scienceDecision&&r.scopeRecommendation).length;
 if(draft.reviewedCount!==decided)invalid('REVIEWED_COUNT_MISMATCH');
 let ready=0,requiresCorrection=0,held=0,missing=0,figureCautionsOutstanding=0;
 for(const q of stage.questions){
  const row=byId.get(q.id);if(!row)continue;
  const sci=row.scienceDecision,scope=row.scopeRecommendation;
  if(!sci||!scope){issue(q.id,'UNREVIEWED_SCIENCE_OR_SCOPE');missing++;continue}
  if(sci==='needs-correction'){issue(q.id,'CORRECTION_REQUIRED');requiresCorrection++}
  if(sci==='hold'||scope==='defer'){issue(q.id,'HOLD_OR_DEFER');held++}
  if((sci==='needs-correction'||sci==='hold'||scope==='defer')&&!(typeof row.teacherNote==='string'&&row.teacherNote.trim()))
   issue(q.id,'REASON_NOTE_REQUIRED');
  if(q.id==='XI-U07-T073-Q026'||q.id==='XI-U07-T073-Q027'){
   if(!(typeof row.teacherNote==='string'&&row.teacherNote.trim())){issue(q.id,'NBF_FIGURE_714_CAUTION_ACKNOWLEDGEMENT_NEEDED');figureCautionsOutstanding++}
  }
  if(sci==='source-key-supported'&&['core','enrichment'].includes(scope)&&
    (q.id!=='XI-U07-T073-Q026'&&q.id!=='XI-U07-T073-Q027'||(typeof row.teacherNote==='string'&&row.teacherNote.trim())))ready++;
 }
 const missingReviewerIdentity=typeof draft.reviewerName!=='string'||!draft.reviewerName.trim();
 const missingReviewDate=typeof draft.reviewerDate!=='string'||!draft.reviewerDate;
 const counts={totalSourceItems:12,completeDecisions:decided,readyForHumanVerification:ready,
  missingScienceOrScope:missing,correctionRequests:requiresCorrection,holdOrDefer:held,
  figureCautionsNeedingTeacherNote:figureCautionsOutstanding,
  reviewerIdentityMissing:missingReviewerIdentity,reviewDateMissing:missingReviewDate};
 const valid=errors.length===0;
 const reviewReady=valid&&!missingReviewerIdentity&&!missingReviewDate&&ready===12&&missing===0&&requiresCorrection===0&&held===0&&figureCautionsOutstanding===0;
 const report={
  schemaVersion:1,kind:'V311-LOCAL-DRAFT-STRUCTURE-AUDIT',
  inputStatus:'DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL',
  structuralValidity:valid?'VALID':'INVALID',
  readiness:reviewReady?'READY_FOR_INDEPENDENT_HUMAN_VERIFICATION_NOT_APPROVED':'NOT_READY_FOR_INDEPENDENT_HUMAN_VERIFICATION',
  sourceStage:STAGE,sourceReviewRegister:QC,
  counts,structuralErrorCodes:[...new Set(errors)].sort(),itemIssues:issues,
  independentTeacherScienceSignoffVerified:false,
  officialFbiseSloCognitiveCertificationVerified:false,
  ownerNewStudentReleaseAuthorized:false,schoolScoredReleaseAuthorized:false,
  studentBankMcqsBefore:2280,studentBankMcqsAfter:2280,unit7StudentMcqs:30,unit8StudentMcqs:0,
  decisionAuthority:'Only a separate teacher evidence review and scope-specific owner authorization can change release state'
 };
 return report;
}
function main(args){
 assert.ok(args.length===4&&args[0]==='--input'&&args[2]==='--output','Usage: node scripts/grade11_unit07_v311_validate_teacher_draft.cjs --input /private/teacher-draft.json --output /private/report.json');
 const input=args[1],output=args[3];outsideRepo(input,true);outsideRepo(output,false);
 assert.ok(path.extname(input).toLowerCase()==='.json'&&path.extname(output).toLowerCase()==='.json');
 assert.ok(fs.statSync(input).size<=256*1024,'Teacher draft JSON exceeds 256 KiB');
 assert.ok(!fs.existsSync(output),'Never silently overwrite a previous teacher audit report');
 const draft=JSON.parse(fs.readFileSync(input,'utf8')),report=validateDraft(draft);
 fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n',{flag:'wx',mode:0o600});
 console.log('V311 audit: '+report.structuralValidity+'; '+report.readiness+'; '+report.counts.completeDecisions+'/12 complete, '+report.counts.readyForHumanVerification+' suitable for independent verification. Never an academic approval or release.');
 if(report.structuralValidity!=='VALID')process.exitCode=2;
}
if(require.main===module)try{main(process.argv.slice(2))}catch(e){console.error('V311 draft validation HOLD: '+e.message);process.exitCode=2}
module.exports={validateDraft,cleanDate,outsideRepo,main};
