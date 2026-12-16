'use strict';
// Pure deterministic composition; authorized release callers enforce the owner-proof and signing gates.
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const fs=require('node:fs');
const path=require('node:path');
const {binding,selected}=require('./profile.cjs');
const {replaceOnce}=require('../interface/unit1-stage.cjs');
const {attachAdapters}=require('../unit5-review/methods/selection.cjs');
const methods=path.join(__dirname,'../unit5-review/methods');
const prefix='numerical-laboratory/interface/';

function runtimeAssets(read) {
  const scopedIds=selected().map(({projection})=>projection.source.id);
  const catalog=replaceOnce(read('interface/catalogue.js'),
    '/^phys11-u05-original-alt0[12]$/.test(sourceId)',
    '(/^phys11-u05-original-alt0[12]$/.test(sourceId) || '+JSON.stringify(scopedIds)+'.includes(sourceId))');
  const ui=replaceOnce(replaceOnce(read('interface/interface.js'),
    "'assessment-line': originalPractice ?", "'assessment-line': originalPractice && item.practiceScope && !item.source.slo.length ? 'Ungraded Learn and Explore · ' + item.source.assessment : originalPractice ?"),
    ": 'SLO unassigned')",": item.practiceScope ? 'No direct FBISE outcome' : 'SLO unassigned')");
  return new Map([
    [prefix+'catalogue.js',catalog],[prefix+'interface.js',ui],
    ['numerical-laboratory/motion-formulas.js',read('motion-formulas.js')+'\n'+fs.readFileSync(path.join(methods,'models.js'),'utf8')],
    ['numerical-laboratory/motion-review.js',attachAdapters(read('motion-review.js'))],
    [prefix+'interface.css',read('interface/interface.css')+'\n'+fs.readFileSync(path.join(methods,'graphs.css'),'utf8')]
  ]);
}

function deskNavigation(desk,selection) {
  const begin='<nav aria-label="Unit 5 Laboratory activities"><ul>';
  const end='</ul></nav>';
  const start=desk.indexOf(begin);
  assert.ok(start>=0 && start===desk.lastIndexOf(begin),'Expected exact Unit 5 navigation.');
  const stop=desk.indexOf(end,start);
  assert.ok(stop>=0);
  const existing=desk.slice(start,stop);
  for(const id of ['01','02']) assert.ok(existing.includes('#lab-phys11-u05-original-alt'+id+'"'));
  const links=rows=>rows.map(({id,runtime})=>'<li><a href="../'+prefix+'?unit=5#'+id+'">'+
    runtime.title.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')+'</a></li>').join('');
  const core=selection.filter(r=>r.scope!=='supplementary-teaching');
  const supplementary=selection.filter(r=>r.scope==='supplementary-teaching');
  return desk.slice(0,stop)+links(core)+end+
    '<nav aria-label="Supplementary Unit 5 practice"><h3>Supplementary teaching · ungraded</h3><ul>'+
    links(supplementary)+end+desk.slice(stop+end.length);
}

function composeOffline(legacyFiles,revision,projections) {
  const get=name=>{
    const data=legacyFiles.get(name);
    assert.ok(data!==undefined,'Missing staged asset '+name);
    return data.toString();
  };
  const catalogPath=prefix+'approved-activities.js';
  const js=get(catalogPath);
  const match=/^globalThis\.PSNApprovedActivities = (\[.*\]);globalThis\.PSNAcademicOnly = true;globalThis\.PSNStudentRelease = true;/s.exec(js);
  assert.ok(match,'Expected staged 71 release catalogue.');
  const retained=JSON.parse(match[1]);
  const decision=binding(revision,retained,projections);
  const selection=selected();
  const additions=selection.map(r=>r.runtime);
  const files=new Map(legacyFiles);
  files.set(catalogPath,replaceOnce(js,match[1],JSON.stringify([...retained,...additions])));
  const assets=runtimeAssets(name=>get('numerical-laboratory/'+name));
  for(const [name,body] of assets) files.set(name,body);
  const desk='portal/unit-05.html';
  files.set(desk,deskNavigation(get(desk),selection));
  assert.deepEqual([...files.keys()],[...legacyFiles.keys()],'Successor must preserve the staged inventory paths.');
  const changedFiles=[catalogPath,desk,...assets.keys()].sort();
  decision.runtimeFiles=changedFiles.map(name=>[name,createHash('sha256').update(files.get(name)).digest('hex')]);
  return {files,decision};
}
module.exports={composeOffline,runtimeAssets,deskNavigation};
