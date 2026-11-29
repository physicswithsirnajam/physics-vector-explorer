#!/usr/bin/env node
'use strict';
/**
 * V316: validate a PRIVATE V315 owner teacher-decision packet offline.
 * Usage: node scripts/validate_grade11_unit7_v316_teacher_packet.cjs /path/to/reviewed.json
 *
 * No keys, stems, options, explanations or comments are printed or committed.
 * Valid decision values NEVER cause an automatic student release or official certification.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const source=JSON.parse(fs.readFileSync(path.join(ROOT,'quality/unit07/unit07-v314-next12-keyless-review-index.json'),'utf8'));
const audit=JSON.parse(fs.readFileSync(path.join(ROOT,'quality/unit07/unit07-v315-next12-keyless-science-audit.json'),'utf8'));
const ALLOWED=new Set(['PENDING','KEEP_UNCHANGED','HOLD_FOR_REVISION','KEEP_AS_ENRICHMENT','APPROVE_DERIVED_REWORDING','OTHER']);
const expectedById=new Map(source.items.map(x=>[x.id,x]));
function validate(data){
 assert.ok(data&&typeof data==='object'&&!Array.isArray(data),'Expected JSON object');
 assert.equal(data.schemaVersion,1);
 assert.equal(data.packetId,'PSN-U07-V315-PRIVATE-TEACHER-SCIENCE-DECISIONS');
 assert.equal(data.doNotUploadToPublicGitHub,true);
 assert.equal(data.privateOnlyKeysAndExplanationsPresent,true);
 assert.equal(data.existingPublicUnit7Count,42);
 assert.equal(data.existingAllUnitsTotal,2292);
 assert.deepEqual(data.originalSourceSha256,Object.fromEntries(Object.entries(source.originalWordFiles).map(([k,v])=>[k,v.sha256])));
 assert.ok(Array.isArray(data.items)&&data.items.length===12);
 const seen=new Set();
 let pending=0,decided=0,commentsMissing=0;
 for(const item of data.items){
  assert.ok(item&&typeof item==='object'&&!seen.has(item.id)&&expectedById.has(item.id),'Duplicate or unexpected item ID');
  seen.add(item.id);
  const orig=expectedById.get(item.id);
  assert.equal(item.topic,orig.topic);
  assert.equal(item.originalNumber,orig.originalSourceNumber);
  assert.ok(typeof item.originalQuestion==='string'&&item.originalQuestion.trim(),'Original question text required');
  assert.ok(item.originalOptions&&typeof item.originalOptions==='object'&&!Array.isArray(item.originalOptions));
  assert.deepEqual(Object.keys(item.originalOptions).sort(),['A','B','C','D']);
  for(const k of ['A','B','C','D']) assert.ok(typeof item.originalOptions[k]==='string'&&item.originalOptions[k].trim());
  assert.ok(['A','B','C','D'].includes(item.originalSourceKey));
  assert.ok(typeof item.originalSourceExplanation==='string'&&item.originalSourceExplanation.trim());
  assert.ok(typeof item.teacherComment==='string');
  assert.ok(ALLOWED.has(item.teacherDecision));
  const issues=audit.questions.find(x=>x.id===item.id);
  assert.ok(issues&&Array.isArray(item.findings));
  if(item.teacherDecision==='PENDING') pending++;
  else{
    decided++;
    if(item.teacherDecision==='OTHER'&&!item.teacherComment.trim())commentsMissing++;
    if(item.teacherDecision==='APPROVE_DERIVED_REWORDING'&&!item.teacherComment.trim())commentsMissing++;
  }
 }
 assert.equal(seen.size,12);
 const q29=data.items.find(x=>x.id==='XI-U07-T073-Q029');
 const compulsoryResolved=!!q29 && ['HOLD_FOR_REVISION','APPROVE_DERIVED_REWORDING'].includes(q29.teacherDecision) && !!q29.teacherComment.trim();
 const unsafeQ29=!!q29&&['KEEP_UNCHANGED','KEEP_AS_ENRICHMENT','OTHER'].includes(q29.teacherDecision);
 const eligibleForFutureReview=pending===0&&commentsMissing===0&&compulsoryResolved&&!unsafeQ29;
 return {reviewed:decided,pending,missingRequiredComments:commentsMissing,compulsoryIssueResolved:compulsoryResolved,unsafeQ29Selection:unsafeQ29,eligibleForFutureReview,
   studentReleaseAuthorized:false,schoolScoredAuthorized:false,officialItemSloCertified:false};
}
function main(){
 const arg=process.argv[2];
 if(!arg){
  console.log('Offline V316 validator. Usage: node scripts/validate_grade11_unit7_v316_teacher_packet.cjs <private-reviewed-json>');
  return;
 }
 const p=path.resolve(arg);
 const stat=fs.statSync(p);
 assert.ok(stat.size<1024*1024,'Private packet exceeds 1MB');
 const data=JSON.parse(fs.readFileSync(p,'utf8'));
 const result=validate(data);
 // Only counts and statuses are printed. Never keys, stems, options or comments.
 console.log(JSON.stringify(result,null,2));
 if(!result.eligibleForFutureReview){
  console.error('NOT READY for further owner/academic release review. Public student questions remain 42.');
  process.exitCode=2;
 }else{
  console.log('Ready for private follow-up review ONLY; still NOT approved for student release.');
 }
}
if(require.main===module){
 try{main()}catch(e){console.error('V316 invalid private packet: '+e.message);process.exitCode=1;}
}
module.exports={validate};
