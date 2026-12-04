#!/usr/bin/env node
'use strict';
const u8Live=require('./lib/unit8-live-inventory.cjs');
/* V338: retain immutable source indexes and ungraded academic holds, add real Unit 7–8 discovery. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const json=p=>JSON.parse(read(p));
const finders=[
 ['portal/textbook-resource-finder.html','numericals','verified-textbook-index-v103.json',28],
 ['portal/descriptive-answer-finder.html','descriptive','verified-descriptive-index-v104.json',64],
 ['portal/slo-study-finder.html','slo','verified-slo-study-index-v106.json',48]
];
const common=read('portal/unit78-finder-v338.js'),css=read('portal/unit78-finder-v338.css');
assert.ok(fs.existsSync(path.join(root,'.nojekyll')),'GitHub Pages static publishing must bypass Jekyll: otherwise Unit8 teacher-review Markdown containing TeX braces fails the Pages build');
assert.equal(fs.readFileSync(path.join(root,'.nojekyll'),'utf8'),'','The .nojekyll marker should be an empty file at publishing root');
assert.ok(common.includes('unit78-discovery')&&common.includes('datasets')&&common.includes('sourceNotice'));
assert.match(common,/NOT a verified original textbook end-exercise answer/);
assert.ok(!/localStorage|sessionStorage|indexedDB|initializeApp|firebaseConfig|uploadResult|sendBeacon|innerHTML\s*=/.test(common));
assert.ok(css.includes('@media(max-width:420px)')&&css.includes('focus-visible'));
for(const [file,kind,index,count] of finders){
 const src=read(file);
 assert.ok(src.includes('data-psn-finder-scope="'+kind+'"'),file+' scope');
 assert.ok(src.includes('<option value="7">Unit 7')&&src.includes('<option value="8">Unit 8'),file+' missing Unit 7/8');
 assert.ok(src.includes('All Units 1–8 (source links and topic previews)'),file+' stale dropdown');
 assert.ok(src.includes('./unit78-finder-v338.js?v=338')&&src.includes('./unit78-finder-v338.css?v=338'));
 assert.ok(src.includes(index),'Previous independently indexed sources lost');
 assert.ok(!/firebaseConfig|initializeApp|FIREBASE_APPCHECK_DEBUG_TOKEN|sendReport/.test(src));
}
assert.equal(json('portal/verified-textbook-index-v103.json').entries.length,28);
assert.equal(json('portal/verified-descriptive-index-v104.json').records.length,64);
assert.equal(json('portal/verified-slo-study-index-v106.json').entries.length,48);
const links=[
 ['portal/unit-07-learning-desk-v320.html','guided-practice'],
 ['portal/unit-07-topic72-deformation-v162.html','calculator'],
 ['portal/unit-08-learning-desk-v320.html','worked-example-finder'],
 ['portal/unit-08-topic81-thermal-equilibrium-v225.html','example81'],
 ['portal/unit-08-topic82-kinetic-gases-work-v226.html','example82'],
 ['portal/unit-08-topic84-first-law-v228.html','example83'],
 ['portal/unit-08-topic88-carnot-engine-v232.html','example84'],
 ['portal/unit-08-topic89-refrigerator-v233.html','example85'],
 ['portal/unit-08-topic810-entropy-v234.html','example86']
];
for(const [page,id] of links){
 const text=read(page);
 assert.ok(new RegExp('id=["\\x27]'+id+'["\\x27]').test(text),'Proposed source link does not exist: '+page+'#'+id);
}
for(const page of ['portal/unit-07-learning-intro-v145.html','portal/unit-07-topic73-elastic-energy-v163.html','portal/unit-08-topic83-gas-laws-v227.html','portal/unit-08-topic85-heat-engine-v229.html','portal/unit-08-topic86-reversible-processes-v230.html','portal/unit-08-topic87-second-law-v231.html','portal/unit-08-learning-desk-v320.html','portal/textbook-exercise-status-v216.html'])assert.ok(fs.existsSync(path.join(root,page)));
const dashboard=read('portal/index.html'),hub=read('portal/learning-hub.js');
assert.ok(dashboard.includes('Explore Units 1–9 (Units 7–9 provisional, ungraded)'),'Units7–9 are discoverable as ungraded practice');
assert.ok(dashboard.includes('Browse all units with study or practice resources'));
assert.ok(dashboard.includes('./release-check-v338.html'));
assert.ok(hub.includes('Unit 7 has 54 provisional ungraded MCQs')&&hub.includes('Unit 8 has '+u8Live.count+' independently authored provisional ungraded MCQs')&&hub.includes('Unit 9 Waves has '+require('./lib/grade11-live-inventory.cjs').counts.get(9)+' original ungraded MCQs'),'Unit7/8 existing banks and Unit9 new bank independently described');
assert.ok(hub.includes('Number(u.partialTestBuilderMcqCount)>0'),'Public provisional resource access gate preserved');
assert.equal(json('question-bank/manifest.json').grades.find(g=>g.grade===11).totalPublicBrowserPracticeMcqCount,u8Live.subtotal);
const grade=json('portal/learning-catalog.json').grades.find(g=>g.grade===11);
const u7=grade.units.find(u=>u.unit===7),u8=grade.units.find(u=>u.unit===8);
assert.equal(u7.partialTestBuilderMcqCount,54);assert.equal(u8.partialTestBuilderMcqCount,u8Live.count);
for(const u of [u7,u8]){
 assert.equal(u.questionBankCount,0);assert.equal(u.assessmentStatus,'not-published');assert.equal(u.cloudResultSaving,false);assert.equal(u.examReady,false);
}
const hold50=read('quality/unit08/unit08-v290-fifty-original-teacher-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
const hold14=read('quality/unit08/unit08-v290-fourteen-independent-candidate-signoff-gap-tracker.csv').trimEnd().split(/\r?\n/);
assert.equal(hold50.length,51);assert.equal(hold14.length,15);
assert.ok(hold50.slice(1).every(x=>x.endsWith(',HOLD')));assert.ok(hold14.slice(1).every(x=>x.includes(',NO,NO,HOLD,')));
const version=read('portal/release-check-v338.html');
assert.match(version,/V338 source-linked Units 7–8 navigation/);
for (const marker of ['V339 · Mix Units 7 + 8 button','V339 · Grouped scenarios preserve mixed-unit allocation','V339 · Unit 7/8 results cannot upload grades','?units=7%2C8','V342 · New 60-MCQ adapter released','Current · Manifest '+u8Live.pretty+' and Set4 source']) assert.ok(version.includes(marker),'V340 release checker missing: '+marker);
assert.match(version,/<img\s+src="\.\/assets\/physics-with-sir-najam-official-logo\.png"[^>]+alt="[^"]+"/,'V338 must retain the exact official image branding with meaningful alt text');
assert.equal((version.match(/sitewide-science-print-v112\.js\?v=112/g)||[]).length,1,'V338 public checker must load the official science/print-watermark layer exactly once');
assert.doesNotMatch(version,/shared\/navigation\.js/,'V338 release checker uses a direct science/print loader rather than two competing loaders');
assert.ok(version.includes('cache:\\x27no-store\\x27')||version.includes("cache:'no-store'"));
assert.ok(version.includes('credentials:\\x27omit\\x27')||version.includes("credentials:'omit'"));
assert.ok(!/localStorage|sessionStorage|indexedDB|sendBeacon|uploadResult|postMessage/.test(version));
assert.ok(version.includes('Latest source detected')&&version.includes('Older source detected'));
assert.ok(read('build-your-physics-test.html').includes('const n=i+1,live=n<=9'));
assert.ok(read('portal/exam-quick-access.html').includes('<option value="8">Unit 8 — Heat and Thermodynamics (ungraded practice)'));
console.log('V338 STATIC PASS: Units7/8 accessible from three source finders and dashboard with real source anchors; immutable original 28/64/48 indexes, 48 Unit8 and 2352 total; no new school scoring, SLO certification, storage or original exercise release.');
