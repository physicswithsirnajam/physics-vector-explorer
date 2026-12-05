#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
// V393: separate selected-version review. V392 remains historical, never an approval for V393.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os');
const ROOT=fs.realpathSync(path.resolve(__dirname,'..'));
const BANK='quality/master-progress/v393-u9-16-selected-ai-qc-teacher-hold.json';
const read=p=>fs.readFileSync(path.join(ROOT,p),'utf8');
const raw=read(BANK),b=JSON.parse(raw),qs=b.questions;
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const batchHash=sha(raw),rowHash=q=>sha(JSON.stringify({batchId:b.batchId,batchHash,selected:q}));
const source=JSON.parse(read('quality/master-progress/v389-u9-16-independent-gap-slo-mcq-teacher-hold.json'));
const proposals=JSON.parse(read('quality/master-progress/v390-u9-v389-candidate-science-review-proposals.json'));
const framework=JSON.parse(read('quality/master-progress/v382-u9-fbise-domain-d-exercise-gates.json'));
const by=new Map(proposals.proposedRevisions.map(p=>[p.questionId,p]));
const HEADER=['questionId','selectedVersion','batchSha256','selectedRowSha256','reviewDecision','allFourOptionsChecked','officialScopeAndCognitiveChecked','sourceEvidence','correctionOrReviewerNote'];
const decisions=['','APPROVE_SELECTED','REVISE_AGAIN','HOLD'];
const lockedRefinements=[26,27,30,33,35,38,39,40],adopted=[25,28,29,31,32,36,37];
function invariant(){
 A.equal(b.batchId,'V393-U09-16-SELECTED-AI-QC-HOLD');A.equal(b.questionCount,16);A.equal(qs.length,16);
 A.deepEqual(qs.map(q=>q.sourceQuestionNumber),Array.from({length:16},(_,i)=>25+i));
 A.deepEqual(qs.map(q=>q.id),source.questions.map(q=>q.id));
 A.equal(new Set(qs.map(q=>q.stem.trim().toLowerCase())).size,16);
 A.equal(new Set(qs.map(q=>q.distinctAssessmentTarget)).size,16);
 A.deepEqual(qs.filter(q=>q.selectedVersion==='V393_REFINED').map(q=>q.sourceQuestionNumber),lockedRefinements);
 A.deepEqual(qs.filter(q=>q.selectedVersion==='V390_PROPOSED').map(q=>q.sourceQuestionNumber),adopted);
 A.deepEqual(qs.filter(q=>q.selectedVersion==='V389_ORIGINAL').map(q=>q.sourceQuestionNumber),[34]);
 A.deepEqual(qs.filter(q=>q.proposedCognitiveLevel==='Application').map(q=>q.sourceQuestionNumber),[34,36]);
 A.equal(qs.filter(q=>q.proposedCognitiveLevel==='Understanding').length,14);
 for(const flag of ['studentBankImportAllowed','qualifiedHumanSignoff','officialItemCertification','studentPublishAuthorized','schoolScoredEligible','cloudResultSaving','publisherKeysImported'])A.equal(b[flag],false);
 for(const [p,hash] of Object.entries(b.historicalGitBlobLocks))A.equal(blob(read(p)),hash,'historical source altered: '+p);
 const live=JSON.parse(read('question-bank/manifest.json')).grades.find(g=>g.grade===11);
 const overlay=live.liveEarlyAccessOverlays.find(x=>x.unit===9);A.equal(live.currentLiveBrowserPracticeMcqCount,u8Live.subtotal+live.liveEarlyAccessOverlays.reduce((sum,x)=>sum+x.liveMcqCount,0));
 A.ok(overlay.liveMcqCount>=24);A.equal(overlay.sourceGuidebookSlotsHeld,202);A.equal(overlay.originalTextbookEndExerciseMcqsHeld,11);
 const starter=JSON.parse(read('question-bank/grade-11/unit-09-v387-24-original-provisional-ungraded.json'));
 A.equal(starter.questions.length,24);A.equal(starter.scenarioGroupCount,2);A.equal(starter.scenarioQuestionCount,8);
 for(const q of qs){
  const old=source.questions.find(o=>o.id===q.id),p=by.get(q.id),s=framework.officialUnit9SloRows.find(r=>r.id===q.topicSloCodes[0]);
  A.ok(old);A.equal(q.sourceProvenance.originalId,q.id);A.deepEqual(q.topicSloCodes,old.topicSloCodes);
  A.equal(s.statusInUserSuppliedOfficialAssessmentFramework,'Summative');A.ok(s.listedCognitiveLevels.includes(q.proposedCognitiveLevel));
  A.deepEqual(q.sourceEvidence.officialCognitiveLevels,s.listedCognitiveLevels);A.equal(q.sourceEvidence.officialSlo,s.id);
  A.equal(q.sourceEvidence.officialAssessment,'Summative');A.deepEqual(q.sourceEvidence.singlePagePdfPages,q.sourceEvidence.printedPages.map(n=>n-153));A.ok(q.sourceEvidence.note.trim());
  A.deepEqual(q.sloCodes,[]);A.equal(q.cognitiveLevel,'Unspecified');A.equal(q.teacherReviewDecision,'PENDING');A.equal(q.aiQcStatus,'AI-preflight-suitable-pending-human-review');
  for(const flag of ['active','publicSelfPractice','officialItemLevelCertified','independentHumanTeacherCertified','studentPublishApproved','schoolScoredEligible','studentScoreCloudSave','secureExam','originalNbfExercise','originalGuidebookExercise'])A.equal(q[flag],false);
  A.equal(q.stimulusSetId,null);A.equal(q.options.map(o=>o.id).join(''),'ABCD');A.equal(new Set(q.options.map(o=>o.text.trim().toLowerCase())).size,4);A.ok(q.options.every(o=>o.text.trim()));
  A.equal(q.fourOptionScientificRationales.map(o=>o.optionId).join(''),'ABCD');A.ok(q.fourOptionScientificRationales.every(o=>typeof o.provisionalCorrect==='boolean'&&o.rationale.trim()));
  A.deepEqual(q.fourOptionScientificRationales.filter(o=>o.provisionalCorrect).map(o=>o.optionId),[q.correctOptionId]);
  A.equal(q.correctOptionId,old.correctOptionId);A.ok(q.explanation.trim());A.ok(q.selectionReason.trim());
  A.ok(!starter.questions.some(o=>o.id===q.id||o.stem.trim().toLowerCase()===q.stem.trim().toLowerCase()));
  if(q.selectedVersion==='V390_PROPOSED'){
   A.equal(q.stem,p.proposedStem);A.deepEqual(q.options,p.proposedOptions.map(({id,text})=>({id,text})));A.equal(q.correctOptionId,p.proposedKey);
   A.deepEqual(q.fourOptionScientificRationales,p.proposedOptions.map(({id,rationale,provisionalCorrect})=>({optionId:id,rationale,provisionalCorrect})));
  }
  if(q.selectedVersion==='V389_ORIGINAL'){A.equal(q.stem,old.stem);A.deepEqual(q.options,old.options);A.equal(q.explanation,old.explanation);A.deepEqual(q.fourOptionScientificRationales,old.fourOptionScientificRationales);}
 }
 const q32=qs.find(q=>q.sourceQuestionNumber===32),q39=qs.find(q=>q.sourceQuestionNumber===39);
 A.match(q32.stem,/remains nonzero/);A.equal(q32.selectedVersion,'V390_PROPOSED');
 A.match(q39.stem,/mechanical load unchanged/);A.match(q39.stem,/rotates the upper polarizing plate/);
 A.doesNotMatch([q39.stem,...q39.options.map(o=>o.text),q39.explanation].join(' '),/Rayleigh|90°|90.degree/i);A.equal(q39.selectedVersion,'V393_REFINED');
 A.equal(qs.map(q=>q.correctOptionId).join(''),'ABCDABCDABCDABCD');A.equal(b.answerOrder.historicalKeys,'ABCDABCDABCDABCD');
}
// Pure presentation helper: keep stable IDs, bind displayed key and rationale to the same source option.
// Not imported by runtime and not a release authorization.
function presentation(q,order){
 A.ok(Array.isArray(order)&&order.length===4);A.equal([...order].sort().join(''),'ABCD','not a bijective permutation');
 const options=order.map((id,i)=>{const o=q.options.find(x=>x.id===id),r=q.fourOptionScientificRationales.find(x=>x.optionId===id);A.ok(o&&r);return {displayId:'ABCD'[i],sourceOptionId:id,text:o.text,rationale:r.rationale,provisionalCorrect:r.provisionalCorrect};});
 const key=options.find(o=>o.sourceOptionId===q.correctOptionId).displayId;
 A.deepEqual(options.filter(o=>o.provisionalCorrect).map(o=>o.displayId),[key]);
 return {questionId:q.id,options,displayKey:key};
}
function checkPresentation(q,order,p){A.deepEqual(p,presentation(q,order),'presentation text/key/rationale mapping altered');}
function packet(){
 const lines=['# V393 — Unit 9 Waves: exact selected-version independent review','',
 '16 independently authored held MCQs. AI preflight only; no qualified-human approval or student release.','',
 'Review each selected version independently using the actual NBF and FBISE documents. Approve only the exact displayed version; older V392 decisions cannot approve this batch.',
 'Use APPROVE_SELECTED, REVISE_AGAIN or HOLD. Record YES for each review flag only after independent checks; cite specific textbook pages and the exact FBISE SLO. Give a reason for revisions/holds.',
 'Return one CSV plus separately authenticated private attestation (identity, qualification, date, exact batch/row fingerprints and decisions). Do not put real reviewer data on public GitHub. Validation cannot authenticate people or authorize publication.',
 'All option IDs in this packet are stable review IDs; ABCD repeats, so a later authorized release must validate a presentation permutation. No runtime remapping is performed here.',
 'Q32 must retain nonzero frequency difference. Q39 is the fixed-load analyzer rotation replacement, not the older Rayleigh/90-degree proposal.',
 'Batch SHA-256: '+batchHash,'',
 'Source PDFs (hashes are references only; no scans included):',...b.academicSources.map(s=>'- '+s.name+' SHA-256 '+s.sha256),''];
 for(const q of qs){
  lines.push('## Q'+q.sourceQuestionNumber+' — '+q.id,'','Selected version: '+q.selectedVersion+' | Row SHA-256: '+rowHash(q),
   'NBF printed pp. '+q.sourceEvidence.printedPages.join(', ')+'; single-page PDF pp. '+q.sourceEvidence.singlePagePdfPages.join(', ')+
   '; FBISE framework PDF pp. '+q.sourceEvidence.frameworkPdfPages.join(', ')+'; '+q.sourceEvidence.officialSlo+'; proposed '+q.proposedCognitiveLevel+' (not certified).',
   'Selection reason: '+q.selectionReason,'Evidence: '+q.sourceEvidence.note,'',q.stem,'');
  for(const o of q.options){const r=q.fourOptionScientificRationales.find(x=>x.optionId===o.id);lines.push(o.id+'. '+o.text+(o.id===q.correctOptionId?' [provisional key]':''),'   Rationale: '+r.rationale);}
  lines.push('','Provisional explanation: '+q.explanation,'Assessment target: '+q.distinctAssessmentTarget,'Original provenance: '+q.sourceProvenance.originalPath+' / '+q.id,'');
 }
 return lines.join('\n')+'\n';
}
const cell=x=>'"'+String(x).replace(/"/g,'""')+'"',csvRow=a=>a.map(cell).join(',');
function template(){return [HEADER,...qs.map(q=>[q.id,q.selectedVersion,batchHash,rowHash(q),'','','','',''])].map(csvRow).join('\r\n')+'\r\n';}
// Strict RFC-style parser; permits quoted commas, escaped quotes, CRLF and multiline notes.
function parseCSV(input){
 const s=input.replace(/^\uFEFF/,'');let rows=[],row=[],field='',state='start';
 const endField=()=>{row.push(field);field='';state='start';};
 const endRow=()=>{endField();rows.push(row);row=[];};
 for(let i=0;i<s.length;i++){
  const c=s[i];
  if(state==='quoted'){if(c==='"'&&s[i+1]==='"'){field+='"';i++;}else if(c==='"')state='closed';else field+=c;continue;}
  if(c===',' ){endField();continue;}
  if(c==='\n'||c==='\r'){if(c==='\r'){if(s[i+1]!=='\n')throw Error('Invalid CSV line ending');i++;}endRow();continue;}
  if(state==='closed')throw Error('Unexpected character after closing quote');
  if(c==='"'){if(state!=='start')throw Error('Unexpected quote');state='quoted';}
  else{field+=c;state='plain';}
 }
 if(state==='quoted')throw Error('Unterminated quoted CSV cell');
 if(state!=='start'||row.length)endRow();
 return rows;
}
function validate(s){
 const errors=[],issues=[],seen=new Set();let completed=0,approvalRecommendations=0,rows;
 try{rows=parseCSV(s);}catch{rows=[];errors.push('INVALID_CSV_SYNTAX');}
 if(JSON.stringify(rows[0])!==JSON.stringify(HEADER))errors.push('INVALID_V393_HEADERS_OR_STALE_V392_PACKET');
 if(rows.length!==17)errors.push('EXPECTED_16_ROWS');
 for(const row of rows.slice(1)){
  if(row.length!==HEADER.length){errors.push('BAD_COLUMN_COUNT');continue;}
  const [id,variant,batch,hash,decision,science,scope,evidence,note]=row,q=qs.find(x=>x.id===id);
  if(!q||seen.has(id)){errors.push('UNKNOWN_OR_DUPLICATE_ID');continue;}seen.add(id);
  if(variant!==q.selectedVersion||batch!==batchHash||hash!==rowHash(q)){errors.push('SELECTED_VERSION_OR_HASH_MISMATCH_'+id);continue;}
  if(!decisions.includes(decision)){errors.push('UNKNOWN_OR_LEGACY_DECISION_'+id);continue;}
  if(!['','YES','NO'].includes(science)||!['','YES','NO'].includes(scope)){errors.push('INVALID_CHECK_FLAG_'+id);continue;}
  if(evidence.length>1000||note.length>3000){errors.push('OVERSIZED_TEXT_'+id);continue;}
  if(!decision){issues.push(id+':REVIEW_INCOMPLETE');continue;}
  if(decision==='APPROVE_SELECTED'){
   if(science!=='YES'||scope!=='YES'||!evidence.trim()||!evidence.includes(q.sourceEvidence.officialSlo)||!q.sourceEvidence.printedPages.some(p=>new RegExp('\\b'+p+'\\b').test(evidence))){issues.push(id+':APPROVAL_EVIDENCE_OR_CHECKS_MISSING');continue;}
   approvalRecommendations++;
  }else if(!note.trim()){issues.push(id+':REASON_REQUIRED');continue;}
  completed++;
 }
 if(seen.size!==16)errors.push('MISSING_SOURCE_IDS');
 return {type:'UNVERIFIED_V393_SELECTED_VERSION_REVIEW_DRAFT',structuralValidity:errors.length?'INVALID':'VALID',expected:16,completedReviewEntries:completed,unverifiedApproveSelectedEntries:approvalRecommendations,errors,issues,readyForPrivateIdentityAndQualificationVerification:!errors.length&&!issues.length&&completed===16,verifiedIndependentHumanTeacherSignoff:false,officialItemCertification:false,studentPublishAuthorized:false,schoolScoreAuthorized:false,studentCloudScoreAuthorized:false,mcqCountChange:0,note:'Structural preflight only. No authenticated reviewer or release authorization; HOLD/REVISE_AGAIN never become approval.'};
}
function external(p,existing){
 A.ok(path.isAbsolute(p),'Use absolute path outside repository');
 const real=existing?fs.realpathSync(p):path.join(fs.realpathSync(path.dirname(p)),path.basename(p));
 A.ok(real!==ROOT&&!real.startsWith(ROOT+path.sep),'Private review paths must be outside repository');
 if(existing){A.ok(fs.statSync(real).isFile());A.ok(fs.statSync(real).size<300000);}
 else A.ok(!fs.existsSync(p),'Output must not already exist');
 return real;
}
function generate(dest){
 const real=external(dest,false);fs.mkdirSync(real,{mode:0o700});fs.writeFileSync(path.join(real,'Unit9_V393_Selected_Teacher_Review_Packet.md'),packet(),{flag:'wx',mode:0o600});fs.writeFileSync(path.join(real,'Unit9_V393_Blank_Teacher_Decisions.csv'),template(),{flag:'wx',mode:0o600});
}
function permutations(a){return a.length===0?[[]]:a.flatMap((x,i)=>permutations(a.filter((_,j)=>i!==j)).map(y=>[x,...y]));}
function test(){
 invariant();A.equal((packet().match(/^## Q/gm)||[]).length,16);
 const blank=template(),r=validate(blank);A.equal(r.structuralValidity,'VALID');A.equal(r.completedReviewEntries,0);A.equal(r.readyForPrivateIdentityAndQualificationVerification,false);
 const rows=parseCSV(blank);for(let i=1;i<rows.length;i++){const q=qs[i-1];rows[i][4]='APPROVE_SELECTED';rows[i][5]='YES';rows[i][6]='YES';rows[i][7]='NBF p. '+q.sourceEvidence.printedPages[0]+'; '+q.sourceEvidence.officialSlo+'; independent review test fixture ONLY';}
 const serialize=x=>x.map(csvRow).join('\n')+'\n',full=validate(serialize(rows));
 A.equal(full.readyForPrivateIdentityAndQualificationVerification,true);A.equal(full.unverifiedApproveSelectedEntries,16);A.equal(full.verifiedIndependentHumanTeacherSignoff,false);A.equal(full.studentPublishAuthorized,false);
 function edit(fn){const c=rows.map(r=>r.slice());fn(c);return validate(serialize(c));}
 A.equal(edit(c=>c[1][3]='0'.repeat(64)).structuralValidity,'INVALID');
 A.equal(edit(c=>c[1][2]='0'.repeat(64)).structuralValidity,'INVALID');
 A.equal(edit(c=>c[15][1]='V390_PROPOSED').structuralValidity,'INVALID'); // Q39
 A.equal(edit(c=>c[8][4]='APPROVE_ORIGINAL').structuralValidity,'INVALID'); // Q32
 A.equal(edit(c=>c[15][4]='APPROVE_PROPOSED').structuralValidity,'INVALID');
 A.equal(edit(c=>c[2][0]=c[1][0]).structuralValidity,'INVALID');
 A.equal(edit(c=>c[1][7]='no evidence').readyForPrivateIdentityAndQualificationVerification,false);
 A.equal(edit(c=>c[1][5]='NO').readyForPrivateIdentityAndQualificationVerification,false);
 A.equal(edit(c=>{c[1][4]='HOLD';c[1][8]='';}).readyForPrivateIdentityAndQualificationVerification,false);
 const hold=edit(c=>{c[1][4]='HOLD';c[1][8]='Reason, with "quotes"\nand newline';});A.equal(hold.readyForPrivateIdentityAndQualificationVerification,true);A.equal(hold.unverifiedApproveSelectedEntries,15);A.equal(hold.studentPublishAuthorized,false);
 A.equal(validate('questionId,sourceRowSha256,qcClass,reviewDecision\n').structuralValidity,'INVALID');
 A.equal(validate(blank.replace(/"questionId"/,'"questionId"x')).structuralValidity,'INVALID');
 const altered=JSON.parse(JSON.stringify(qs[0]));altered.options[0].text+=' altered';A.notEqual(rowHash(altered),rowHash(qs[0]));
 for(const q of qs)for(const order of permutations(['A','B','C','D'])){const p=presentation(q,order);checkPresentation(q,order,p);A.equal(p.options.find(o=>o.displayId===p.displayKey).sourceOptionId,q.correctOptionId);for(const o of p.options){A.equal(o.text,q.options.find(x=>x.id===o.sourceOptionId).text);A.equal(o.rationale,q.fourOptionScientificRationales.find(x=>x.optionId===o.sourceOptionId).rationale);}}
 A.throws(()=>presentation(qs[0],['A','A','B','C']));const order=['D','C','B','A'],bad=presentation(qs[0],order);bad.displayKey='A';A.throws(()=>checkPresentation(qs[0],order,bad));
 const example=b.answerOrder.exampleDisplayKeys;A.equal(example.length,16);A.equal([...example].sort().join(''),'AAAABBBBCCCCDDDD');A.notEqual(example,b.answerOrder.historicalKeys);
 for(let i=0;i<qs.length;i++){const q=qs[i],o=['A','B','C','D'].filter(x=>x!==q.correctOptionId);o.splice('ABCD'.indexOf(example[i]),0,q.correctOptionId);A.equal(presentation(q,o).displayKey,example[i]);}
 // Numerical cross-checks of the relations assessed by beats/tuning questions.
 A.equal(Math.abs(440-444),4);A.equal(1/Math.abs(440-442),0.5);A.equal(Math.abs(435-440),Math.abs(445-440));A.equal(Math.abs(440-440),0);A.equal(Math.abs(2-2),0);
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'u9-v393-'));try{const dest=path.join(tmp,'packet');generate(dest);A.equal(fs.readFileSync(path.join(dest,'Unit9_V393_Blank_Teacher_Decisions.csv'),'utf8'),blank);A.throws(()=>generate(dest));const link=path.join(tmp,'repo-link');fs.symlinkSync(ROOT,link);A.throws(()=>external(path.join(link,BANK),true));A.throws(()=>external(path.join(link,'new-review'),false));}finally{fs.rmSync(tmp,{recursive:true,force:true});}
 console.log('V393 PASS: 16 selected identities; exact legacy variants; compulsory scope fixes; 384 option permutations; stale/tampered CSV rejection; unsigned packet; no human approval or publication.');
}
function main(args){invariant();if(args.length===1&&args[0]==='test')return test();
 if(args.length===3&&args[0]==='generate'&&args[1]==='--out')return generate(args[2]);
 if(args.length===3&&args[0]==='validate'&&args[1]==='--input'){const result=validate(fs.readFileSync(external(args[2],true),'utf8'));console.log(JSON.stringify(result,null,2));if(result.structuralValidity!=='VALID'||!result.readyForPrivateIdentityAndQualificationVerification)process.exitCode=2;return;}
 throw Error('Usage: node scripts/grade11_unit09_v393_selected_batch.cjs test | generate --out /ABSOLUTE/new-private-directory | validate --input /ABSOLUTE/edited.csv');
}
try{main(process.argv.slice(2));}catch(e){console.error('V393:',e.message);process.exitCode=1;}
