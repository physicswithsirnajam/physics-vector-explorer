#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const ROOT=path.resolve(__dirname,'..'),read=p=>fs.readFileSync(path.join(ROOT,p),'utf8'),json=p=>JSON.parse(read(p));
const c=json('portal/learning-catalog.json'),m=json('question-bank/manifest.json'),h=read('portal/learning-hub.js'),n=read('shared/navigation.js'),builder=read('build-your-physics-test.html');
const g=c.grades.find(x=>x.grade===11);
assert.equal(c.resources.length,59);assert.equal(m.grades.find(x=>x.grade===11).units.reduce((s,u)=>s+u.liveMcqCount,0),2250);
for(const k of [7,8]){
 const u=g.units.find(x=>x.unit===k);assert.equal(u.status,'planned');assert.equal(u.assessmentStatus,'not-published');assert.equal(u.questionBankCount,0);
 assert.deepEqual(u.resourceIds,[]);
 assert.equal(u.additionalLearningPreviews.length,k===7?2:9);assert.equal(u.simulationCount,k===7?2:4);
 for(const href of [u.learningPreviewHref,...u.additionalLearningPreviews.map(x=>x.href)]){
   assert.ok(href.startsWith('./unit-0'+k+'-'),href);
   assert.ok(fs.existsSync(path.join(ROOT,'portal',href)),href);
 }
}
for(const s of ['function isPublicStudyOnly(u)','function studyOnlyTopicLinks(u)','...visibleUnits.filter(isPublicStudyOnly).flatMap(studyOnlyTopicLinks)','...published,...previews,...studyOnly','Test Builder MCQs not released'])assert.ok(h.includes(s),'Missing hub behavior '+s);
for(const s of ['function isPublicStudyOnly(u)','if(unit.unit<=6)add(','if(studyOnly)for(const t of unit.additionalLearningPreviews)','!isPublicStudyOnly(u)','Unit 7 and 8 topic lessons are navigable now'])assert.ok(n.includes(s),'Missing drawer '+s);
assert.ok(builder.includes('const liveBanks=Object.fromEntries([1,2,3,4,5,6]'));
const pub=g.units.filter(u=>u.status==='available'),preview=g.units.filter(u=>u.status!=='available'&&u.practicePreviewStatus==='public-provisional'&&Number(u.partialTestBuilderMcqCount)>0&&Array.isArray(u.previewResources)&&u.previewResources.length>0);
assert.deepEqual([pub.length,preview.length],[5,1]);
assert.equal(g.units.filter(u=>u.unit>8).every(u=>u.status==='planned'),true);
const doc=read('quality/unit07/unit07-v302-guidebook-source-science-crosscheck-and-student-nav.md');for(const phrase of ['7.1','7.2','7.3','7.4','7.5','60.75 J','2.695×10^-4','2.55×10³','2,250','59'])assert.ok(doc.includes(phrase),'Guidebook audit note missing '+phrase);
console.log('V302 PASS: 3 Unit7 and 10 Unit8 already-existing public lessons discoverable, 2/4 simulations and 2250 existing builder MCQs untouched; guidebook five numerical crosschecks teacher-held.');
