import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
const root=path.resolve(process.env.PSN_FOUNDATION_SITE||new URL('..',import.meta.url).pathname);
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const catalog=JSON.parse(read('portal/learning-catalog.json'));
const {SECTIONS,resourcesBySlot}=await import(pathToFileURL(path.join(root,'portal/grade-unit-framework.mjs')));
let checks=0;
assert.deepEqual(SECTIONS.map(x=>x[0]),['learn','solve','explore','practise','revise']);checks++;
assert.equal(new Set(SECTIONS.flatMap(x=>x[2].map(y=>y[0]))).size,32);checks++;
const counts={9:[1,9,9],10:[10,21,12],11:[1,14,14],12:[15,26,12]};
const allIds=new Set();let mappedLinks=0,protectedLinks=0;
for(const grade of catalog.grades){
 const [first,last,count]=counts[grade.grade];
 assert.equal(grade.units.length,count);assert.equal(grade.units[0].unit,first);assert.equal(grade.units.at(-1).unit,last);checks+=3;
 for(const unit of grade.units){
  assert.ok(!allIds.has(unit.gradeUnitId));allIds.add(unit.gradeUnitId);
  const slots=resourcesBySlot(catalog,grade,unit,'https://example.invalid/portal/');
  assert.equal(Object.keys(slots).length,32);checks+=2;
  if(grade.grade!==11){assert.ok(Object.values(slots).every(x=>x.length===0));checks++;continue;}
  for(const rows of Object.values(slots))for(const entry of rows){
   const u=new URL(entry.href);const p=u.pathname.slice(1);const f=path.join(root,p);
   assert.equal(u.origin,'https://example.invalid');
   assert.ok(fs.existsSync(f)||fs.existsSync(path.join(f,'index.html')),entry.href+' unavailable in signed live projection');checks+=2;mappedLinks++;
   if(entry.access==='enrolled-protected')protectedLinks++;
  }
 }
}
assert.equal(allIds.size,47);checks++;
assert.equal(catalog.grades.find(g=>g.grade===11).units.reduce((n,u)=>n+(u.questionBankCount||u.partialTestBuilderMcqCount||0),0),3206);checks++;
for(const g of [9,10,12])assert.ok(catalog.grades.find(x=>x.grade===g).units.every(u=>u.questionBankCount===0&&u.resourceIds.length===0));checks+=3;
const badGrade=catalog.grades.find(g=>g.grade===9),old=catalog.grades.find(g=>g.grade===11);
assert.throws(()=>resourcesBySlot(catalog,badGrade,old.units[0],'https://example.invalid/portal/'));checks++;
const fixture=structuredClone(catalog);const newGrade=fixture.grades.find(g=>g.grade===9),u=newGrade.units[0];u.resourceIds=['other-grade','held','malformed','published'];
fixture.resources.push({id:'other-grade',grade:11,unit:1,title:'Cross-grade',publicationStatus:'published',access:'public-link',href:'./unit-01.html',slots:['concepts']},{id:'held',grade:9,unit:1,title:'Held',publicationStatus:'held',access:'public-link',href:'./unit-01.html',slots:['concepts']},{id:'malformed',grade:9,unit:1,title:'Malformed',publicationStatus:'published',access:'public-link',href:'javascript:alert(1)',slots:['concepts']},{id:'published',grade:9,unit:1,title:'Verified appropriate resource',publicationStatus:'published',access:'public-link',href:'./future-approved-fixture.html',slots:['concepts']});
assert.deepEqual(resourcesBySlot(fixture,newGrade,u,'https://example.invalid/portal/').concepts.map(r=>r.id),['published']);checks++;
const auth=read('portal/academic-enrollment.js'),app=read('portal/app.js'),markup=read('portal/index.html'),nav=read('shared/navigation.js');
assert.match(auth,/PHYSICS_GRADES=Object.freeze\(\[9,10,11,12\]\)/);assert.match(auth,/getDocFromServer\(doc\(db,COLLECTION,user.uid\)\)/);assert.match(auth,/grade:selected/);assert.match(app,/currentClaims.admin===true/);assert.match(app,/if\(await readEnrollment\(db,user\)\)throw/);assert.match(app,/delete document.body.dataset.psnEnrolledGrade/);assert.match(markup,/id="enrolled-learner-content" hidden/);assert.match(markup,/id="grade-unit-framework"[^>]*hidden/);assert.match(nav,/currentGrade\(\)!==expectedGrade/);checks+=9;
console.log(JSON.stringify({status:'PASS',checks,units:allIds.size,slotsPerUnit:32,slotInstances:allIds.size*32,mappedLinkInstances:mappedLinks,protectedLinkInstances:protectedLinks,scope:'catalogue/route/schema/static client contract only; no real Firebase or browser claims'}));
