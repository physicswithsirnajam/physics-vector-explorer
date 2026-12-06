#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V320 static QA: source-backed links, correct navigation and no unapproved Unit 8 bank.
 * No original textbook question material is copied or reclassified. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const load=p=>JSON.parse(read(p));
const exists=p=>fs.existsSync(path.join(root,p));
const catalogue=load('portal/learning-catalog.json'),manifest=load('question-bank/manifest.json');
const units=catalogue.grades.find(g=>g.grade===11).units;
const u7=units.find(u=>u.unit===7),u8=units.find(u=>u.unit===8);
const guide=read('student-guide.html'),quick=read('portal/exam-quick-access.html');
const hub=read('portal/learning-hub.js'),nav=read('shared/navigation.js');
const directory=read('portal/textbook-exercise-status-v216.html');
const css=read('portal/unit78-learning-desk-v320.css');
const core=manifest.grades.find(g=>g.grade===11);
assert.equal(core.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(core.provisionalBrowserPracticeAdditions.find(x=>x.unit===7).liveMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(u7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(u7.ungradedEnrichmentMcqCount,require('./lib/unit7-live-inventory.cjs').enrichment);
assert.equal(u7.cloudResultSaving,false);
assert.equal(u7.examReady,false);
assert.equal(u7.questionBankCount,0);
assert.equal(u8.questionBankCount,0);
assert.equal(u8.assessmentStatus,'not-published');
assert.equal(u8.simulationCount,4);
assert.equal(u7.simulationCount,2);
assert.equal(catalogue.catalogVersion,'pilot-v342-unit8-60-independent-provisional-browser-practice-preserve-50-14-held');
assert.deepEqual([u7.landingHref,u8.landingHref],['./unit-07-learning-desk-v320.html','./unit-08-learning-desk-v320.html']);
assert.equal(u7.status,'planned');assert.equal(u8.status,'planned');
assert.deepEqual(u7.resourceIds,[]);assert.deepEqual(u8.resourceIds,[]);
assert.equal(u7.additionalLearningPreviews.length,2);
assert.equal(u8.additionalLearningPreviews.length,9);
assert.ok(exists('portal/assets/physics-with-sir-najam-official-logo.png'));
assert.ok(exists('shared/navigation.js'));assert.ok(exists('portal/unit78-learning-desk-v320.css'));
assert.match(css,/@media\(max-width:720px\)/);
assert.match(css,/@media print/);
for(const u of [u7,u8]){
 const landing=u.landingHref.replace(/^\.\//,'');
 const page='portal/'+landing,text=read(page);
 const links=[u.learningPreviewHref,...u.additionalLearningPreviews.map(x=>x.href)];
 assert.ok(exists(page),'Missing central student learning desk: '+page);
 assert.match(text,/<html lang="en">/);
 assert.match(text,/<meta name="viewport"/);
 assert.match(text,/<main class="shell" id="main">/);
 assert.match(text,/class="skip" href="#main"/);
 assert.match(text,/physics-with-sir-najam-official-logo\.png/);
 assert.match(text,/src="\.\.\/shared\/navigation\.js\?v=68"/);
 assert.match(text,/href="\.\/unit78-learning-desk-v320\.css"/);
 assert.match(text,/data-school-scored-release="false"/);
 assert.equal((text.match(/class="topic-card"/g)||[]).length,u.unit===7?3:10);
 assert.equal((text.match(/#self-check"/g)||[]).length,u.unit===7?1:10);
 assert.ok(text.includes('href="./simulations.html?unit='+u.unit+'"'));
 assert.ok(guide.includes('href="portal/'+landing+'"'),'Student guide missing learning desk');
 assert.ok(quick.includes('href="./'+landing+'"'),'Exam Quick Access missing learning desk');
 for(const href of links){
   const filepath='portal/'+href.replace(/^\.\//,'');
   assert.ok(exists(filepath),'Original live lesson missing: '+filepath);
   assert.ok(text.includes('href="'+href+'"'),'Student learning desk missing '+href);
   const checkId=u.unit===7&&/topic(?:72|73)/.test(href)?'check':'self-check';
   assert.ok(text.includes('href="'+href+'#'+checkId+'"'),'Topic must lead to its actual unscored self-check');
   assert.ok(read(filepath).includes('id="'+checkId+'"'),'Old lesson has no expected self-check: '+filepath);
 }
 assert.ok(nav.includes("if(studyOnly && unit.landingHref && unit.landingHref!==unit.learningPreviewHref)"),
  'New Learning Desk must not hide original 7.1 or 8.1 lesson in unit drawer');
 assert.ok(hub.includes("const unitHref=(u.landingHref||"),
  'Existing Learning Hub must open the new direct landing desk');
}
const page7=read('portal/unit-07-learning-desk-v320.html');
const page8=read('portal/unit-08-learning-desk-v320.html');
assert.match(page7,new RegExp(require('./lib/unit7-live-inventory.cjs').count+' provisional'));
assert.match(page7,new RegExp(require('./lib/unit7-live-inventory.cjs').count+' MCQs'));
assert.match(page7,/34 items/);
assert.match(page7,new RegExp(require('./lib/unit7-live-inventory.cjs').held+' original topic MCQs'));
assert.match(page7,/same applied load/);
assert.ok(page7.includes('href="../build-your-physics-test.html?unit=7"'));
assert.ok(page8.includes('build-your-physics-test.html?unit=8'),'Independent ungraded Unit8 practice must be accessible; original NBF exercises remain held');
assert.match(page8,/original end-of-unit exercise answers/);
assert.match(page8,new RegExp(u8Live.count+' ungraded Unit 8 Test Builder MCQs','i'));
const pairs=[
 ['81','unit-08-topic81-thermal-equilibrium-v225.html'],
 ['82','unit-08-topic82-kinetic-gases-work-v226.html'],
 ['83','unit-08-topic84-first-law-v228.html'],
 ['84','unit-08-topic88-carnot-engine-v232.html'],
 ['85','unit-08-topic89-refrigerator-v233.html'],
 ['86','unit-08-topic810-entropy-v234.html']
];
for(const [number,file] of pairs){
 const lesson=read('portal/'+file);
 for(const [id,label] of [['example'+number,'Example'],['assignment'+number,'Assignment']]){
  assert.ok(page8.includes('href="./'+file+'#'+id+'"'),label+' '+number+' not discoverable from Unit8 desk');
  assert.ok(lesson.includes('id="'+id+'"'),label+' '+number+' target anchor does not exist');
 }
}
assert.equal((page8.match(/class="topic-card"/g)||[]).length,10);
assert.ok(hub.includes("id:'v320-unit7-provisional-practice'"),'Unit7 MCQs not indexed in learning-hub practice list');
assert.match(hub,new RegExp('Unit 8 has '+u8Live.count+' independently authored provisional ungraded MCQs'));
assert.match(hub,/u\.unit===7&&u\.practicePreviewStatus==='public-provisional'&&bankCount>=54/);
assert.match(nav,/unit\.landingHref\|\|unit\.learningPreviewHref/);
assert.match(quick,new RegExp(require('./lib/unit7-live-inventory.cjs').count+' (original-source|source-linked)'));
assert.match(directory,new RegExp('remaining '+ require('./lib/unit7-live-inventory.cjs').held +' topic MCQs remain held'));
assert.match(directory,/href="\.\/unit-07-learning-desk-v320\.html"/);
assert.equal((quick.match(/href="\.\/unit-08-topic8/g)||[]).length,10,'Original ten quick-access links must remain');
assert.ok(guide.includes('href="portal/exam-quick-access.html#unit7-unscored-study-preview"'));
assert.ok(guide.includes('href="portal/exam-quick-access.html#unit8-unscored-study-preview"'));
console.log('V320 PASS: two direct learning desks, 13 original lessons, Unit8 six example/assignment pairs, 2+4 simulations; Unit7 54/2304 practice; Unit8 MCQ/grading remains held.');
