'use strict';
// Independent source-derived inventory; do not derive expectations from the manifest under test.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const files=['unit-07-v303-first30-staged-review.json','unit-07-v308-next12-staged-review.json','unit-07-v318-next12-original-source-staged.json','unit-07-v444-30-recovered-original-provisional-ungraded.json'];
const qs=files.flatMap(f=>JSON.parse(fs.readFileSync(path.join(root,'question-bank/grade-11',f),'utf8')).questions);
A.equal(new Set(qs.map(q=>q.id)).size,qs.length);
A.ok(qs.every(q=>q.unit===7&&q.grade===11&&q.options.length===4));
A.ok(qs.length<=240);
module.exports=Object.freeze({count:qs.length,held:240-qs.length});
