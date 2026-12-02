#!/usr/bin/env node
'use strict';
/* V388 — Regression for a real learner's Unit 2 MCQ119 report.
 * The historical V207 source-edit PR was closed unmerged. The current browser
 * adapter supplies Q116's original vector data at presentation time instead.
 * Keep original source identity, pinned SHA, shuffled options, reporting context,
 * and Grade XI Unit9 early access independent and intact.
 * This is student self-practice QA, not certified examination approval.
 */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const load=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
(async()=>{
 const raw=fs.readFileSync(path.join(root,'question-bank/grade-11/unit-02.json'));
 const bank=JSON.parse(raw);
 const manifest=load('question-bank/manifest.json').grades.find(g=>g.grade===11);
 const m=manifest.units.find(u=>u.unit===2);
 assert.ok(m,'Unit 2 must remain in manifest');
 assert.equal(bank.bankId,'PSN-XI-UNIT-02');
 assert.equal(bank.bankVersion,m.bankVersion);
 assert.equal(crypto.createHash('sha256').update(raw).digest('hex'),m.sha256,
   'Do not edit the pinned original Unit2 bank without an explicit source release');
 assert.equal(bank.questions.length,206);
 assert.equal(m.liveMcqCount,206);
 const find=n=>bank.questions.find(q=>q.sourceQuestionNumber===n &&
   q.source?.section==='ADDITIONAL SLO-BASED MCQ BANK');
 const q116=find(116),q119=find(119);
 assert.ok(q116&&q119,'Source Q116 and Q119 must exist');
 assert.equal(q116.id,'XI-U02-MCQ-0116');
 assert.equal(q119.id,'XI-U02-MCQ-0119');
 assert.ok(q116.stem.includes('5î + ĵ')&&q116.stem.includes('2î + 4ĵ'),
   'Q116 original vector values require independent scientific review if changed');
 assert.equal(q119.stem,'The scalar projection of A on B for Q116 is:');
 assert.equal(q119.correctOptionId,'A');
 assert.equal(q119.options.map(o=>o.text).join('|'),'14/√20|14/√26|14/20|14/26');
 assert.equal(q119.explanation,'Projection of A on B is 14/|B| = 14/√20.');
 assert.equal(q119.boardEligible,false);
 const dot=5*2+1*4,mag=Math.hypot(2,4);
 assert.equal(dot,14);assert.equal(mag,Math.sqrt(20));
 assert.ok(Math.abs(dot/mag-14/Math.sqrt(20))<1e-12);
 const sourceCompanions=bank.questions.filter(q=>q.contextSourceQuestionNumber!==undefined);
 assert.equal(sourceCompanions.map(q=>q.sourceQuestionNumber).sort((a,b)=>a-b).join(','),
   '4,13,15,153','Original source companion count stays pinned');
 const adapter=read('shared/practice-bank-adapter-v55.js');
 const ctx={fetch:async url=>{
   assert.equal(url,'question-bank/grade-11/unit-02.json','Unit2 must use original source');
   return {ok:true,json:async()=>bank};
 }};
 vm.runInNewContext(adapter,ctx,{filename:'shared/practice-bank-adapter-v55.js',timeout:12000});
 assert.equal(typeof ctx.PSNPracticeBankV55?.loadBank,'function');
 const loaded=await ctx.PSNPracticeBankV55.loadBank(2,'question-bank/grade-11/');
 assert.equal(loaded.questions.length,206);
 const live=loaded.questions.find(q=>q.id===q119.id);
 assert.ok(live,'Q119 must be present in the actual browser adapter output');
 assert.equal(live.contextSourceQuestionNumber,116);
 assert.equal(live.presentationContextRevision,'v207-unit2-q119-standalone');
 for(const phrase of ['A = (5, 1)','B = (2, 4)']){
   assert.ok(live.stimulusText?.includes(phrase),'Student must see '+phrase);
   assert.ok(live.stimulusHtml?.includes(phrase),'HTML must show '+phrase);
 }
 assert.ok(live.stimulusHtml.startsWith('<p>')&&live.stimulusHtml.endsWith('</p>'));
 assert.equal(live.stem,q119.stem);
 assert.equal(live.correctOptionId,q119.correctOptionId);
 assert.equal(live.options.map(x=>x.text).join('|'),q119.options.map(x=>x.text).join('|'));
 assert.equal(live.explanation,q119.explanation);
 assert.equal(live.boardEligible,false);
 // A learner reported seeing the correct original source option A at display
 // position C. Shuffling changes the DISPLAY letter, not source option ID.
 const displayed=[live.options[3],live.options[1],live.options[0],live.options[2]];
 assert.equal(displayed[2].id,live.correctOptionId);
 assert.equal(displayed[2].text,'14/√20');
 const liveCompanions=loaded.questions.filter(q=>q.contextSourceQuestionNumber!==undefined);
 assert.equal(liveCompanions.map(q=>q.sourceQuestionNumber).sort((a,b)=>a-b).join(','),
   '4,13,15,119,153','Exactly one presentation-only companion was added');
 // Ensure every other question retains original stem, option labels and answer.
 const originals=new Map(bank.questions.map(q=>[q.id,q]));
 for(const q of loaded.questions){
   const original=originals.get(q.id);
   assert.ok(original);
   assert.equal(q.stem,original.stem,'Original question stem changed: '+q.id);
   assert.equal(q.correctOptionId,original.correctOptionId,'Original answer changed: '+q.id);
   assert.equal(q.options.map(x=>x.id+':'+x.text).join('|'),
     original.options.map(x=>x.id+':'+x.text).join('|'),
     'Original options changed: '+q.id);
 }
 const grouped=new Map();
 for(const q of loaded.questions)if(q.stimulusSetId){
   if(!grouped.has(q.stimulusSetId))grouped.set(q.stimulusSetId,[]);
   grouped.get(q.stimulusSetId).push(q);
 }
 assert.equal(grouped.size,15);
 for(const entries of grouped.values())assert.equal(entries.length,4);
 const engine=read('practice-engine/index.html');
 assert.ok(engine.includes("setRich(sp,q.stimulusHtml,q.stimulusText||'')"),
   'Live quiz must show contextual vectors');
 assert.ok(engine.includes("'Shared scenario or extra context: '+(q.stimulusText||'(none shown)')"),
   'Copied/downloaded learner MCQ report must carry the actual vector context');
 assert.ok(engine.includes("setRich(st,q.stimulusHtml,q.stimulusText||'')"),
   'Completed-test review must also show contextual vectors');
 const unit9=manifest.liveEarlyAccessOverlays?.find(u=>u.unit===9);
 assert.ok(unit9?.liveMcqCount>=24,'Existing Unit9 early access must survive V388');
 assert.equal(unit9.schoolScoredEligible,false);
 assert.equal(unit9.cloudResultSaving,false);
 assert.equal(manifest.currentLiveBrowserPracticeMcqCount,
   manifest.coreReleasedBankMcqCount+
   manifest.provisionalBrowserPracticeAdditions.reduce((n,u)=>n+u.liveMcqCount,0)+
   manifest.liveEarlyAccessOverlays.reduce((n,u)=>n+u.liveMcqCount,0));
 console.log('V388 PASS — Student Q119 retains Q116 vectors in browser and learner reports; 206 source questions, keys, pinned SHA and 15 intact scenarios unchanged; Unit9 stays live and ungraded.');
})().catch(e=>{console.error(e);process.exitCode=1;});
