#!/usr/bin/env node
'use strict';
// V392: Prepare ONE offline independent-human teacher packet for all 16 original
// V389 Unit9 held MCQs. Export and validation never grant academic approval.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os');
const ROOT=path.resolve(__dirname,'..');
const SOURCE='quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json';
const EDITS='quality/master-progress/v390-u9-v389-candidate-science-review-proposals.json';
const MATRIX='quality/master-progress/v390-u9-v389-16-question-science-review-decision-matrix.json';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const source=read(SOURCE),edits=read(EDITS),matrix=read(MATRIX);
const bank=JSON.parse(source),proposals=JSON.parse(edits),qc=JSON.parse(matrix);
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const editById=new Map(proposals.proposedRevisions.map(p=>[p.questionId,p]));
const reviewById=new Map(qc.questionReviews.map(q=>[q.questionId,q]));
const idSet=new Set(bank.questions.map(q=>q.id));
const labels=['APPROVE_ORIGINAL','APPROVE_PROPOSED','REVISE_AGAIN','HOLD'];
const HEADER=['questionId','sourceRowSha256','qcClass','reviewDecision','allFourOptionsChecked',
 'officialScopeAndCognitiveChecked','sourceEvidence','correctionOrReviewerNote'];
const hash=q=>sha(JSON.stringify({id:q.id,original:q,proposal:editById.get(q.id)||null}));
function invariant(){
 A.equal(bank.questions.length,16);A.equal(bank.questionCount,16);A.equal(bank.studentBankImportAllowed,false);
 A.equal(bank.schoolScoredEligible,false);A.equal(bank.studentScoreCloudSave,false);
 A.equal(qc.humanQualifiedReviewComplete,false);A.equal(qc.automaticStudentReleaseAllowed,false);
 A.equal(qc.questionReviews.length,16);A.equal(editById.size,11);
 A.equal(new Set(bank.questions.map(q=>q.id)).size,16);
 A.deepEqual(proposals.compulsoryRevisionQuestionNumbers,[32,39]);
 A.deepEqual(proposals.optionalRevisionQuestionNumbers,[25,27,28,29,30,31,36,37,38]);
 A.deepEqual(proposals.originalsRetainedWithoutProposedChange,[26,33,34,35,40]);
 for(const q of bank.questions){
  const r=reviewById.get(q.id),p=editById.get(q.id);
  A.ok(r);A.equal(r.teacherReviewDecision,'PENDING');
  A.equal(q.active,false);A.equal(q.publicSelfPractice,false);
  A.equal(q.independentHumanTeacherCertified,false);
  A.equal(q.options.map(o=>o.id).join(''),'ABCD');
  A.equal(q.fourOptionScientificRationales.length,4);
  A.equal(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).length,1);
  A.ok(q.options.some(o=>o.id===q.correctOptionId));
  A.equal(q.correctOptionId,r.originalKey);
  if(r.qcClassification==='retain')A.equal(p,undefined);
  else A.ok(p);
 }
 const g=JSON.parse(read('question-bank/manifest.json')).grades.find(x=>x.grade===11);
 A.ok(g.currentLiveBrowserPracticeMcqCount>=2388);
 A.ok(g.liveEarlyAccessOverlays.find(x=>x.unit===9).liveMcqCount>=24);
}
function srcList(arr,rat,correct){
 const by=new Map(rat.map(x=>[x.optionId||x.id,x.rationale]));
 return arr.map(o=>'  '+o.id+'. '+o.text+(o.id===correct?'  [provisional key]':'')+'\n     Reason: '+by.get(o.id)).join('\n');
}
function packet(){
 const lines=[
 '# Grade XI Unit 9 Waves — ONE-BATCH independent teacher review packet',
 '',
 '**V392; 16 original V389 teacher-held candidate MCQs, with V390 review proposals.**',
 '',
 'NO academic human certification has been recorded. Proposed keys are NOT official publisher keys.',
 'This packet is prepared by AI from existing source-controlled records; an identifiable qualified Physics teacher must review it independently.',
 'No questions are published by preparing or returning this packet. The live Unit9 bank remains 24 original provisional ungraded MCQs.',
 '',
 '## Instructions to independent reviewer',
 '',
 '1. Verify source scope against actual NBF Physics XI Unit9, FBISE HSSC-I Physics Assessment Framework, and applicable cognitive levels.',
 '2. Examine ALL FOUR options, unique correct answer, mathematical/physical meaning, and every rationale for each of the 16 questions.',
 '3. Where a V390 proposal exists, compare it to the V389 original; decide APPROVE_ORIGINAL, APPROVE_PROPOSED, REVISE_AGAIN or HOLD in the accompanying single CSV file.',
 '4. Set allFourOptionsChecked and officialScopeAndCognitiveChecked to YES only after your own checks, and cite textbook page / SLO in sourceEvidence.',
 '5. Q32 has a compulsory nonzero-frequency-difference fix. Q39 has a compulsory near-duplicate fix, but the proposed Rayleigh/90-degree alternative requires specific NBF/FBISE in-scope confirmation.',
 '6. For REVISE_AGAIN or HOLD, give a reason and replacement wording or evidence request. Do not choose APPROVE_ORIGINAL for Q32/Q39 without resolving the compulsory defects.',
 '7. Return ONE edited CSV and a separately authenticated private teacher attestation (identity, academic qualification, date and explicit confirmation of independent review).',
 '8. The CSV alone is an UNVERIFIED REVIEW DRAFT. Private teacher verification and later owner-approved release are separate steps. NEVER upload private teacher identity evidence to public GitHub.',
 '',
 '## Source fingerprint (for audit of stale packets)',
 '',
 '- V389 original bank SHA-256: '+sha(source),
 '- V390 proposal register SHA-256: '+sha(edits),
 '- V390 teacher matrix SHA-256: '+sha(matrix),
 '',
 '## Review items',
 ''
 ];
 for(const q of bank.questions){
  const r=reviewById.get(q.id),p=editById.get(q.id);
  lines.push('### Q'+q.sourceQuestionNumber+' — '+q.id+' ('+r.qcClassification.toUpperCase()+')','',
    '**NBF topic:** '+q.topic+' | **Provisional FBISE SLO:** '+q.topicSloCodes[0]+
    ' | **Suggested cognitive demand:** '+r.suggestedDemandLabelForTeacherReviewOnly+' (NOT certified)',
    '**Source row fingerprint:** '+hash(q),
    '**AI QC concern:** '+r.scientificTeachingCheck,'',
    '**Original held V389 question:** '+q.stem,'',
    srcList(q.options,q.fourOptionScientificRationales,q.correctOptionId),'',
    '**Original explanation:** '+q.explanation,'');
  if(p){
   lines.push('**V390 proposed change ('+p.priority+'):** '+p.proposedStem,'',
     srcList(p.proposedOptions,p.proposedOptions,p.proposedKey),'',
     '**Proposed change reason:** '+p.reason,'');
  }else lines.push('**V390 disposition:** Retain original (there is no proposed replacement).','');
  if(q.sourceQuestionNumber===32)
   lines.push('**COMPULSORY GATE:** Beat frequency difference must remain positive; at equal frequencies no periodic beat maxima are defined.','');
  if(q.sourceQuestionNumber===39)
   lines.push('**COMPULSORY GATE:** Original near-duplicates Q37. Before accepting Rayleigh/90-degree revised question, confirm exact required NBF/FBISE knowledge; otherwise request a new strictly in-scope original alternative.','');
  lines.push('---','');
 }
 return lines.join('\n')+'\n';
}
const csvCell=x=>'"'+String(x??'').replace(/"/g,'""')+'"';
const csvRow=a=>a.map(csvCell).join(',');
function template(){
 const rows=[HEADER];
 for(const q of bank.questions){
  const r=reviewById.get(q.id);
  rows.push([q.id,hash(q),r.qcClassification,'','','','','']);
 }
 return rows.map(csvRow).join('\r\n')+'\r\n';
}
function parseCSV(s){
 const rows=[],row=[];let field='',quoted=false;
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(quoted){
   if(c==='"'&&s[i+1]==='"'){field+='"';i++}
   else if(c==='"')quoted=false;
   else field+=c;
  }else if(c==='"'&&field==='')quoted=true;
  else if(c===','){row.push(field);field=''}
  else if(c==='\n'){row.push(field.replace(/\r$/,''));rows.push(row.splice(0));field=''}
  else field+=c;
 }
 if(quoted)throw Error('Unterminated quoted CSV cell');
 if(field.length||row.length){row.push(field);rows.push(row)}
 return rows;
}
function validate(s){
 const lines=parseCSV(s),errors=[],issues=[];
 if(JSON.stringify(lines[0])!==JSON.stringify(HEADER))errors.push('INVALID_HEADERS');
 if(lines.length!==17)errors.push('EXPECTED_16_ROWS');
 const seen=new Set();let completed=0;
 for(let i=1;i<lines.length;i++){
  const row=lines[i];
  if(row.length!==HEADER.length){errors.push('BAD_COLUMN_COUNT_'+i);continue}
  const [id,fingerprint,klass,decision,science,scope,evidence,note]=row;
  const q=bank.questions.find(q=>q.id===id);
  if(!q||seen.has(id)){errors.push('UNKNOWN_OR_DUPLICATE_ID_'+i);continue}
  seen.add(id);
  if(fingerprint!==hash(q)){errors.push('SOURCE_ROW_HASH_MISMATCH_'+id);continue}
  if(klass!==reviewById.get(id).qcClassification){errors.push('WRONG_QC_CLASS_'+id);continue}
  if(!['',...labels].includes(decision))errors.push('UNKNOWN_DECISION_'+id);
  if(!['','YES','NO'].includes(science)||!['','YES','NO'].includes(scope))errors.push('CHECK_FIELDS_REQUIRE_YES_OR_NO_'+id);
  if(evidence.length>500||note.length>3000)errors.push('OVERSIZED_TEXT_'+id);
  if(decision==='APPROVE_PROPOSED'&&!editById.has(id))issues.push(id+':NO_PROPOSED_VARIANT');
  if([32,39].includes(q.sourceQuestionNumber)&&decision==='APPROVE_ORIGINAL')issues.push(id+':COMPULSORY_CHANGE_NOT_RESOLVED');
  if(q.sourceQuestionNumber===39&&decision==='APPROVE_PROPOSED'&&!evidence.trim())issues.push(id+':Q39_SCOPE_EVIDENCE_MISSING');
  if(['REVISE_AGAIN','HOLD'].includes(decision)&&!note.trim())issues.push(id+':REASON_NOTE_REQUIRED');
  if(decision&&science==='YES'&&scope==='YES'&&evidence.trim())completed++;
  else issues.push(id+':REVIEW_INCOMPLETE');
 }
 if(seen.size!==16)errors.push('MISSING_SOURCE_IDS');
 return {type:'UNVERIFIED_UNIT9_TEACHER_BATCH_DRAFT_AUDIT',structuralValidity:errors.length===0?'VALID':'INVALID',
  completedIndependentReviewEntries:completed,expected:16,issues,errors,
  readyForPrivateIdentityAndQualificationVerification:errors.length===0&&issues.length===0&&completed===16,
  verifiedIndependentHumanTeacherSignoff:false,studentPublishAuthorized:false,schoolScoreAuthorized:false,
  studentCloudScoreAuthorized:false,mcqCountChange:0,
  note:'A complete spreadsheet is NOT signed human approval. Verify teacher identity, qualification and attestation through a trusted private channel, then separately authorize release.'};
}
function outsideRepo(dest,existing){
 A.ok(path.isAbsolute(dest),'Use absolute path outside repository');
 const realParent=fs.realpathSync(path.dirname(dest));
 A.ok(realParent!==ROOT&&!realParent.startsWith(ROOT+path.sep),'Do not place offline teacher package or reviewer decisions in public repo');
 if(existing){A.ok(fs.statSync(dest).isFile());A.ok(fs.statSync(dest).size<300000)}
}
function test(){
 invariant();
 A.equal(bank.questions.length,16);
 A.equal((packet().match(/^### Q/gm)||[]).length,16);
 A.ok(packet().includes('Rayleigh'));
 const s=template(),r=validate(s);
 A.equal(r.structuralValidity,'VALID');A.equal(r.completedIndependentReviewEntries,0);
 A.equal(r.verifiedIndependentHumanTeacherSignoff,false);
 const forged=s.replace('XI-U09-V389-25','XI-U09-V389-999');
 A.equal(validate(forged).structuralValidity,'INVALID');
 const lines=parseCSV(s);
 for(let i=1;i<lines.length;i++){
  lines[i][3]='APPROVE_ORIGINAL';lines[i][4]='YES';lines[i][5]='YES';lines[i][6]='NBF textbook and official FBISE framework independently checked';
 }
 const candidate=lines.map(csvRow).join('\n'),report=validate(candidate);
 A.equal(report.readyForPrivateIdentityAndQualificationVerification,false);
 A.ok(report.issues.some(x=>x.includes('COMPULSORY_CHANGE_NOT_RESOLVED')));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'u9-v392-'));
 try{const p=path.join(tmp,'review.md');outsideRepo(p,false);fs.writeFileSync(p,packet(),{flag:'wx'});A.ok(fs.statSync(p).size>10000)}
 finally{fs.rmSync(tmp,{recursive:true,force:true})}
 console.log('V392 PASS: 16 source-locked original/proposed MCQs, one blank decision CSV, strict read-only draft validation, Q32/Q39 safeguards, zero academic approvals or student releases.');
}
function main(args){
 invariant();
 if(args.length===1&&args[0]==='test'){test();return}
 if(args.length===3&&args[0]==='generate'&&args[1]==='--out'){
  const dest=args[2];outsideRepo(dest,false);A.ok(!fs.existsSync(dest));
  fs.mkdirSync(dest,{recursive:true}); // path is output directory; checked again below
  const m=path.join(dest,'Unit9_Waves_16_MCQs_Teacher_Review_Packet.md');
  const c=path.join(dest,'Unit9_Waves_16_MCQs_Blank_Teacher_Decisions.csv');
  fs.writeFileSync(m,packet(),{flag:'wx',mode:0o600});
  fs.writeFileSync(c,template(),{flag:'wx',mode:0o600});
  console.log('Generated private/offline Unit9 review packet + one CSV decision sheet; no signoff recorded.');
  return;
 }
 if(args.length===3&&args[0]==='validate'&&args[1]==='--input'){
  outsideRepo(args[2],true);
  const report=validate(fs.readFileSync(args[2],'utf8'));
  console.log(JSON.stringify(report,null,2));
  if(report.structuralValidity!=='VALID')process.exitCode=2;
  return;
 }
 throw Error('Usage: node scripts/grade11_unit09_v392_teacher_batch.cjs test | generate --out /ABSOLUTE/new-private-directory | validate --input /ABSOLUTE/edited.csv');
}
try{main(process.argv.slice(2))}catch(e){console.error('V392:',e.message);process.exitCode=1}
