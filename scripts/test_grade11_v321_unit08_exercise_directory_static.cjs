#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V321: Public-only Unit8 original exercise HOLD vs authored worked examples.
 * No source question stems, private answer keys or student results in this audit. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const directory=read('portal/textbook-exercise-status-v216.html');
const lessonDesk=read('portal/unit-08-learning-desk-v320.html');
const quick=read('portal/exam-quick-access.html');
const navigation=read('shared/navigation.js');
const manifest=json('question-bank/manifest.json');
const catalogue=json('portal/learning-catalog.json');
const unit8=catalogue.grades.find(x=>x.grade===11).units.find(x=>x.unit===8);
const unit7=catalogue.grades.find(x=>x.grade===11).units.find(x=>x.unit===7);
const gb=manifest.grades.find(x=>x.grade===11);
assert.equal(gb.totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
assert.equal(unit7.partialTestBuilderMcqCount,require('./lib/unit7-live-inventory.cjs').count);
assert.equal(unit8.questionBankCount,0);
assert.equal(unit8.assessmentStatus,'not-published');
assert.notEqual(unit8.examReady,true,'No school-scored Unit8 exam may be enabled');
assert.equal(unit8.simulationCount,4);
assert.equal(unit8.partialTestBuilderMcqCount,u8Live.count); // independent ungraded practice; original NBF exercises remain held
const originalRows=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const independentRows=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(originalRows.length,51,'Source review should contain 50 original NBF items plus header');
assert.equal(independentRows.length,15,'14 independent alternatives, not source-original replacements');
assert.ok(originalRows.slice(1).every(x=>x.endsWith(',HOLD')),'Original teacher/owner review decisions remain held');
assert.ok(independentRows.slice(1).every(x=>x.includes(',NO,NO,HOLD,')),'No independently authored alternative can masquerade as approved practice');
assert.ok(directory.includes('id="unit-8" data-unit="8"'));
assert.match(directory,/<option value="all">All units 1–8<\/option>/);
assert.match(directory,/<option value="8">Unit 8 — Heat and Thermodynamics<\/option>/);
assert.ok(directory.includes('sections.length!==8')&&directory.includes("const value=/^[1-8]$/"));
assert.equal((directory.match(/class="unit-panel"/g)||[]).length,8);
for(const kind of ['worked','assignments','end-mcq','end-short','end-extended','end-numericals','descriptive-practice','mcq-practice']){
 const all=new RegExp('data-kind="'+kind+'"','g');
 assert.equal((directory.match(all)||[]).length,8,'Original exercise directory should display '+kind+' for 8 units');
}
for(const kind of ['end-mcq','end-short','end-extended','end-numericals']){
 assert.equal((directory.match(new RegExp('data-kind="'+kind+'" data-state="pending"','g'))||[]).length,8);
}
const unit8Markup=directory.slice(directory.indexOf('id="unit-8"'),directory.indexOf('<p class="note-footer">'));
assert.equal((unit8Markup.match(/class="resource-row"/g)||[]).length,9);
for(const kind of ['end-mcq','end-short','end-extended','end-numericals','mcq-practice']){
 assert.ok(unit8Markup.includes('data-kind="'+kind+'" data-state="pending"'),kind+' must remain held');
}
for(const value of ['18 original textbook MCQs','13 original short-response','10 original comprehensive','Nine textbook numericals','50 inventoried original questions','14 independently authored review alternatives','zero signed official question-level or scored-release approvals']){
 assert.ok(unit8Markup.includes(value),'Original source register or unsigned status changed: '+value);
}
const examples=[
 ['81','unit-08-topic81-thermal-equilibrium-v225.html'],
 ['82','unit-08-topic82-kinetic-gases-work-v226.html'],
 ['83','unit-08-topic84-first-law-v228.html'],
 ['84','unit-08-topic88-carnot-engine-v232.html'],
 ['85','unit-08-topic89-refrigerator-v233.html'],
 ['86','unit-08-topic810-entropy-v234.html']
];
for(const [n,file] of examples){
 const content=read('portal/'+file);
 for(const type of ['example','assignment']){
  assert.ok(unit8Markup.includes('href="./'+file+'#'+type+n+'"'),'Missing '+type+' '+n+' route in Unit8 directory');
  assert.ok(content.includes('id="'+type+n+'"'),'Broken '+type+' '+n+' anchor in original lesson');
 }
}
assert.equal((unit8Markup.match(/href="\.\/unit-08-topic8[^"]+#example8\d+"/g)||[]).length,6);
assert.equal((unit8Markup.match(/href="\.\/unit-08-topic8[^"]+#assignment8\d+"/g)||[]).length,6);
assert.ok(!unit8Markup.includes('build-your-physics-test.html?unit=8'));
assert.match(lessonDesk,/href="\.\/textbook-exercise-status-v216\.html\?unit=8#unit-8"/);
assert.match(quick,/href="\.\/textbook-exercise-status-v216\.html\?unit=8#unit-8"/);
assert.ok(navigation.includes('if(unit.unit>=1 && unit.unit<=8)'));
assert.ok(navigation.includes("href:'./textbook-exercise-status-v216.html?unit='+unit.unit+'#unit-'+unit.unit"));
assert.equal((directory.match(/<script src="\.\.\/shared\/navigation\.js\?v=68" defer><\/script>/g)||[]).length,1);
for(const forbidden of [/initializeAppCheck/,/getFirestore/,/localStorage/,/sessionStorage/,/firebaseAuth/]){
 assert.doesNotMatch(unit8Markup,forbidden,'No private data collection in public exercise status');
}
console.log('V321 PASS: 8 source-status panels, 6+6 actual Unit8 worked links, 50 publisher originals and 14 authored candidates remain held; Unit7 54/overall 2304; Unit8 zero scored or test-bank MCQs.');
