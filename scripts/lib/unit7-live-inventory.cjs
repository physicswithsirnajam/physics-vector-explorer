'use strict';
// Independent source-derived inventory; do not derive expectations from the manifest under test.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const files=['unit-07-v303-first30-staged-review.json','unit-07-v308-next12-staged-review.json','unit-07-v318-next12-original-source-staged.json','unit-07-v444-30-recovered-original-provisional-ungraded.json','unit-07-v446-18-reviewed-original-provisional-ungraded.json'];
const qs=files.flatMap(f=>JSON.parse(fs.readFileSync(path.join(root,'question-bank/grade-11',f),'utf8')).questions);
A.equal(new Set(qs.map(q=>q.id)).size,qs.length);
A.ok(qs.every(q=>q.unit===7&&q.grade===11&&q.options.length===4));
A.ok(qs.length<=240);
const receipt=JSON.parse(fs.readFileSync(path.join(root,'question-bank/grade-11/unit-07-v318-additional12-provisional-browser-release.json'),'utf8'));
A.equal(receipt.totalUnit7EnrichmentCount,4);
const reviewed=qs.slice(54);const enrichment=receipt.totalUnit7EnrichmentCount+reviewed.filter(q=>q.practiceUseCategory==='enrichment').length;
const reviewedCount=qs.length-30,reviewedCore=reviewedCount-enrichment;
module.exports=Object.freeze({count:qs.length,held:240-qs.length,enrichment,reviewedCount,reviewedCore,files:Object.freeze(files.slice()),latestRuntimeLoader:'shared/practice-bank-unit7-v446.js'});
