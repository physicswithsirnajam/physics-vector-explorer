'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ROOT=path.resolve(__dirname,'../..');
const read=p=>JSON.parse(fs.readFileSync(path.join(ROOT,p),'utf8')),grade=read('question-bank/manifest.json').grades.find(g=>g.grade===11),overlay=grade.liveEarlyAccessOverlays.find(u=>u.unit===9);
const files=[overlay.sourceBank,...(overlay.additionalSourceBanks||[overlay.additionalSourceBank].filter(Boolean))].map(p=>'question-bank/'+p);
const qs=files.flatMap(p=>read(p).questions),count=qs.length,gradeTotal=grade.currentLiveBrowserPracticeMcqCount,total=require('./unit8-live-inventory.cjs').subtotal+count,groups=new Set(qs.filter(q=>q.stimulusSetId).map(q=>q.stimulusSetId)).size,scenarioCount=qs.filter(q=>q.stimulusSetId).length,mixed689=560+require('./unit8-live-inventory.cjs').count+count;
A.equal(new Set(qs.map(q=>q.id)).size,count);A.equal(count,overlay.liveMcqCount);A.equal(groups,overlay.completeFourQuestionScenarios);A.equal(scenarioCount,groups*4);A.equal(gradeTotal,total+(grade.liveEarlyAccessOverlays||[]).filter(x=>x.unit>9).reduce((n,x)=>n+x.liveMcqCount,0));A.equal(overlay.standaloneCount,count-scenarioCount);
module.exports={files,qs,count,total,gradeTotal,groups,scenarioCount,mixed689};
