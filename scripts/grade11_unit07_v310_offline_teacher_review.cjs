#!/usr/bin/env node
'use strict';
// V310: teacher-only, offline, original-source preview. No academic approval or student release.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..');
const SOURCE='question-bank/grade-11/unit-07-v308-next12-staged-review.json';
const REGISTER='quality/unit07/unit07-v309-next12-science-teacher-decision-register.json';
const load=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8'));
const esc=x=>String(x).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function validate(bank,qc,manifest,catalog){
 assert.equal(bank.status,'STAGED-NOT-PUBLISHED');
 assert.equal(bank.publicSelfPractice,false);
 assert.equal(bank.ownerPublicSelfPracticePermission,false);
 assert.equal(bank.studentAvailableMcqCount,0);
 assert.equal(bank.questions.length,12);
 assert.deepEqual(bank.stagedTopicCounts,{'7.1':4,'7.2':4,'7.3':4});
 assert.equal(qc.source,SOURCE);
 assert.equal(qc.entries.length,12);
 assert.equal(qc.approvedSourceKeysCount,0);
 assert.equal(qc.independentlyTeacherCertifiedSloCount,0);
 assert.equal(qc.releaseState,'NO_NEW_STUDENT_PRACTICE_OR_SCORED_RELEASE');
 assert.equal(qc.studentCountAfter,2280);
 const prior=new Set(load('question-bank/grade-11/unit-07-v303-first30-staged-review.json').questions.map(q=>q.id));
 const map=new Map(qc.entries.map(e=>[e.id,e]));assert.equal(map.size,12);
 let optional=0,warning=0;
 for(const q of bank.questions){
  const e=map.get(q.id);assert.ok(e,'Missing preliminary QC entry '+q.id);
  assert.ok(!prior.has(q.id),'Duplicate of original first30');
  assert.equal(e.sourceQuestionSha256,q.source.originalQcRowSha256);
  assert.equal(e.sourceTopic,q.topic);
  assert.equal(e.sourceNumber,q.sourceQuestionNumber);
  assert.equal(e.teacherScienceSignoff,'PENDING');
  assert.equal(e.teacherFBISESloAndCognitiveSignoff,'PENDING');
  assert.equal(e.practiceStudentRelease,'NOT_AUTHORIZED');
  assert.equal(e.schoolScoredRelease,'HOLD');
  assert.equal(e.teacherDecision,null);
  assert.equal(e.teacherApprovalEvidence,null);
  assert.equal(q.active,false);
  assert.equal(q.boardEligible,false);
  assert.equal(q.schoolScoredEligible,false);
  assert.equal(q.studentScoreCloudSave,false);
  assert.deepEqual(q.sloCodes,[]);
  assert.equal(q.cognitiveLevel,'Unspecified');
  assert.deepEqual(q.options.map(o=>o.id),['A','B','C','D']);
  assert.ok(q.options.some(o=>o.id===q.correctOptionId));
  assert.equal(q.source.originalQcRowSha256.length,64);
  assert.equal(q.source.teacherScienceSignoff,'PENDING');
  assert.equal(q.source.teacherCognitiveSignoff,'PENDING');
  if(e.review.change==='OPTIONAL')optional++;
  if(e.compulsoryTeachingCaution)warning++;
 }
 assert.equal(optional,8);assert.equal(warning,2);
 const g=manifest.grades.find(g=>g.grade===11);
 assert.equal(g.coreReleasedBankMcqCount,2250);
 assert.equal(g.totalPublicBrowserPracticeMcqCount,2280);
 assert.equal(g.provisionalBrowserPracticeAdditions[0].liveMcqCount,30);
 const u=catalog.grades.find(g=>g.grade===11).units;
 assert.equal(u.find(x=>x.unit===7).partialTestBuilderMcqCount,30);
 assert.equal(u.find(x=>x.unit===8).questionBankCount,0);
}
function render(bank,qc){
 const map=new Map(qc.entries.map(e=>[e.id,e]));
 const cards=bank.questions.map((q,i)=>{
  const e=map.get(q.id);
  const options=q.options.map(o=>'<div class="source-option"><strong>'+esc(o.id)+'.</strong> '+esc(o.text)+'</div>').join('');
  const note=e.review.change==='OPTIONAL'?'Optional refinement':'No optional amendment';
  const warn=e.compulsoryTeachingCaution?'<p class="figure-warning">TEACHER FIGURE CAUTION: NBF Fig. 7.14 uses inconsistent force–extension axes. Work is the area under F plotted against extension x, with F vertical; ½Fx applies only for proportional loading.</p>':'';
  return '<article class="question" data-qid="'+esc(q.id)+'" data-topic="'+esc(q.topic)+'" data-source-hash="'+esc(q.source.originalQcRowSha256)+'">'+
  '<p class="meta">Question '+(i+1)+'/12 · Topic '+esc(q.topic)+' · Original Q'+esc(q.sourceQuestionNumber)+' · '+esc(q.id)+'</p>'+
  '<h3>'+esc(q.stem)+'</h3><div class="choices">'+options+'</div>'+
  '<button type="button" class="reveal">Show original source answer and explanation</button>'+
  '<p class="answer-key" hidden><strong>Original author key '+esc(q.correctOptionId)+'</strong> · '+esc(q.explanation)+'</p>'+
  '<p class="review-note"><strong>'+note+':</strong> '+esc(e.review.action)+'</p>'+warn+
  '<p class="meta">NBF printed pages '+esc(q.source.nbfPrintedPages.join(', '))+
  ' · Original QC fingerprint '+esc(q.source.originalQcRowSha256.slice(0,16))+'…</p>'+
  '<p class="meta">Proposed cognitive classification: '+esc(e.review.cognitiveCandidate)+' (not certified)</p>'+
  '<div class="fields"><label>Teacher science/key decision<select data-field="science"><option value="">Not reviewed</option><option value="source-key-supported">Source key supported</option><option value="needs-correction">Needs correction</option><option value="hold">Hold for further evidence</option></select></label>'+
  '<label>Scope recommendation<select data-field="scope"><option value="">Not reviewed</option><option value="core">Core textbook practice</option><option value="enrichment">Enrichment only</option><option value="defer">Defer / out of scope</option></select></label>'+
  '<label>Cognitive level proposal (not certified)<select data-field="cognitive"><option value="">Not reviewed</option><option value="Knowledge">Knowledge</option><option value="Understanding">Understanding</option><option value="Application">Application</option></select></label>'+
  '<label>Suggested SLO — independently verify<input data-field="slo" placeholder="Blank until checked against the FBISE framework"></label>'+
  '<label class="wide">Teacher evidence, corrections or notes<textarea data-field="notes" rows="3"></textarea></label></div></article>';
 }).join('\n');
 const css=`
*{box-sizing:border-box}body{margin:0;background:#f3f6fb;color:#12243a;font:16px/1.5 system-ui,"Segoe UI",sans-serif}
header{background:#132b4b;color:white;padding:20px max(18px,calc((100vw - 1080px)/2))}
h1{font-size:clamp(1.5rem,3vw,2rem);margin:0}h3{font-size:1.1rem}
main{max-width:1080px;margin:auto;padding:16px 18px 64px}
.notice{border-left:5px solid #af6118;padding:14px;background:#fff0d6;font-weight:650}
.panel,.question{background:white;border:1px solid #d8e1ed;border-radius:10px;margin:17px 0;padding:16px}
.meta{font-size:.83rem;color:#53657b}.choices{display:grid;gap:7px;margin:12px 0}
.source-option{padding:8px;border:1px solid #d8e1e9;border-radius:6px}
button,select,input,textarea{font:inherit}button{cursor:pointer;background:#194377;color:#fff;border:0;border-radius:7px;padding:10px 13px;margin:5px 0}
select,input,textarea{background:white;border:1px solid #8a99ac;border-radius:6px;padding:8px;width:100%;color:#172c42}
label{display:block;font-size:.9rem;font-weight:600}label :is(select,input,textarea){margin-top:5px}
.fields{border-top:1px solid #d8e1ed;padding-top:12px;display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:13px}
.fields .wide{grid-column:1/-1}.answer-key{padding:12px;background:#e8f5eb;border-left:4px solid #37815a}
.review-note{background:#ebf2f9;padding:10px}.figure-warning{background:#fff0d6;border-left:4px solid #ae5813;padding:10px}
.toolbar{display:flex;flex-wrap:wrap;gap:14px}.toolbar label{max-width:310px}
#progress{font-weight:700}.muted{font-size:.86rem;color:#4f6078}
@media(max-width:550px){main{padding:10px}.panel,.question{padding:12px}.fields{grid-template-columns:1fr}}
@media print{body{background:#fff;color:#000}header{background:white;color:#000;padding:0 12px}main{padding:4px 12px}
.question{break-inside:avoid;border:1px solid #777}button,#filter{display:none!important}.notice{border:1px solid #555}select,input,textarea{border:1px solid #777}}
`;
 const client=`
(()=>{
"use strict";
const cards=[...document.querySelectorAll(".question")];
const filter=document.getElementById("filter"),progress=document.getElementById("progress");
function refresh(){
 let shown=0,decided=0;
 for(const c of cards){
  c.hidden=filter.value!=="all"&&c.dataset.topic!==filter.value;
  if(!c.hidden)shown++;
  if(c.querySelector('[data-field="science"]').value&&c.querySelector('[data-field="scope"]').value)decided++;
 }
 progress.textContent="Showing "+shown+" of 12 · "+decided+" with preliminary science and scope decisions (not approvals)";
}
filter.addEventListener("change",refresh);
cards.forEach(c=>{
 c.querySelector(".reveal").addEventListener("click",()=>{
  const key=c.querySelector(".answer-key");key.hidden=!key.hidden;
  c.querySelector(".reveal").textContent=key.hidden?"Show original source answer and explanation":"Hide original source answer and explanation";
 });
 c.querySelectorAll("select,input,textarea").forEach(el=>el.addEventListener("change",refresh));
});
document.getElementById("export").addEventListener("click",()=>{
 const rows=cards.map(c=>{
  const f=name=>c.querySelector('[data-field="'+name+'"]').value.trim();
  return {id:c.dataset.qid,sourceRowFingerprint:c.dataset.sourceHash,
   scienceDecision:f("science"),scopeRecommendation:f("scope"),cognitiveLevelProposal:f("cognitive"),
   sloProposal:f("slo"),teacherNote:f("notes")};
 });
 const count=rows.filter(x=>x.scienceDecision&&x.scopeRecommendation).length;
 const payload={
  packetVersion:"V310",status:"DRAFT_REVIEW_INPUT_ONLY_NOT_APPROVAL",
  sourceStagedBank:"unit-07-v308-next12-staged-review.json",
  sourceReviewRegister:"unit07-v309-next12-science-teacher-decision-register.json",
  reviewerName:document.getElementById("reviewer").value.trim(),
  reviewerDate:document.getElementById("review-date").value,
  reviewedCount:count,total:12,independentScienceSignoffVerified:false,
  officialFbiseSloCertificationVerified:false,newStudentReleaseAuthorized:false,
  schoolScoredReleaseAuthorized:false,rows
 };
 const blob=new Blob([JSON.stringify(payload,null,2)+"\\n"],{type:"application/json"});
 const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="unit07-v310-teacher-draft-decisions.json";
 document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),0);
 document.getElementById("export-msg").textContent="Local draft exported. No portal submission, teacher signoff verification, Firebase write or student release occurred.";
});
refresh();
})();`;
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
 '<title>V310 Unit 7 next12 offline teacher review</title><style>'+css+'</style></head><body>'+
 '<header><h1>Physics with Sir Najam · Offline Teacher Review</h1><p>V310 · 12 source-authored Unit 7 MCQs · Topics 7.1–7.3</p></header>'+
 '<main><p class="notice">TEACHER REVIEW ONLY — NOT STUDENT PRACTICE, NOT A SCHOOL-SCORED EXAM, NOT OFFICIAL FBISE ITEM-LEVEL APPROVAL. Original source keys are provisional. All 12 new questions remain unpublished.</p>'+
 '<section class="panel"><h2>Review controls</h2><p>Confirm each item against its original Word source, textbook and official framework. Exported decisions are local <strong>drafts for manual review only</strong>. Export does not approve or publish any question.</p>'+
 '<div class="toolbar"><label>Reviewer name<input id="reviewer" placeholder="Optional for draft"></label>'+
 '<label>Review date<input type="date" id="review-date"></label>'+
 '<label>Topic filter<select id="filter"><option value="all">All topics</option><option value="7.1">Topic 7.1 (4)</option><option value="7.2">Topic 7.2 (4)</option><option value="7.3">Topic 7.3 (4)</option></select></label></div>'+
 '<p id="progress" aria-live="polite"></p><button id="export" type="button">Export local draft decisions (JSON)</button><p id="export-msg" class="muted" aria-live="polite"></p></section>'+
 cards+'<footer class="muted">V310: original keys/explanations remain source-attributed, independent teacher approval pending. Student bank: 2,280, including only the earlier 30 Unit 7 MCQs. No Firebase or account connection.</footer>'+
 '</main><script>'+client+'</script></body></html>\n';
}
function main(args){
 assert.equal(args.length,2,'Usage: node scripts/grade11_unit07_v310_offline_teacher_review.cjs --output /absolute/path/outside/checkout/review.html');
 assert.equal(args[0],'--output');
 const dest=args[1];assert.ok(path.isAbsolute(dest));
 const parent=fs.realpathSync(path.dirname(dest));
 assert.ok(parent!==ROOT&&!parent.startsWith(ROOT+path.sep),'Do not write preview inside deployable repository');
 assert.ok(!fs.existsSync(dest),'Refuse overwrite of review document');
 const bank=load(SOURCE),qc=load(REGISTER);
 validate(bank,qc,load('question-bank/manifest.json'),load('portal/learning-catalog.json'));
 fs.writeFileSync(dest,render(bank,qc),{flag:'wx',mode:0o600});
 console.log('V310 generated PRIVATE, offline 12-question teacher draft review. No student publication, no automatic teacher approval.');
}
if(require.main===module)try{main(process.argv.slice(2))}catch(e){console.error('V310 HOLD: '+e.stack);process.exitCode=1}
module.exports={validate,render,main,esc,SOURCE,REGISTER};
