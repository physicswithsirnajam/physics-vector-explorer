// Public description only. This module grants no permissions and makes no claims about approved assessment or syllabus coverage.
const whole=n=>Number.isSafeInteger(n)&&n>=0;
export const countLabel=n=>new Intl.NumberFormat('en').format(n);
export function practiceCount(u){
  if(!u||!whole(u.questionBankCount))return 0;
  if(u.status==='available'&&u.questionBankCount>0)return u.questionBankCount;
  return u.practicePreviewStatus==='public-provisional'&&whole(u.partialTestBuilderMcqCount)
    ?u.partialTestBuilderMcqCount:0;
}
export function describeGradePractice(catalogue, gradeNumber=11){
  if(catalogue?.schemaVersion!==1||!Array.isArray(catalogue.grades))throw Error('Invalid learning catalogue');
  const grade=catalogue.grades.find(x=>x?.grade===gradeNumber);
  if(!Array.isArray(grade?.units)||!grade.units.length)throw Error('Grade unavailable');
  const seen=new Set();
  const units=grade.units.map(u=>{
    if(!u||!whole(u.unit)||u.unit<1||seen.has(u.unit)||typeof u.title!=='string'||!u.title.trim()||!whole(u.questionBankCount)||
       (u.practicePreviewStatus==='public-provisional'&&!whole(u.partialTestBuilderMcqCount)))throw Error('Invalid practice record');
    seen.add(u.unit);return {unit:u.unit,title:u.title,count:practiceCount(u),landingHref:u.landingHref};
  }).filter(u=>u.count>0).sort((a,b)=>a.unit-b.unit);
  const labels=[];let start,end;
  for(const {unit} of units){
    if(end!==undefined&&unit!==end+1){labels.push(start===end?String(start):start+'–'+end);start=end=undefined;}
    if(start===undefined)start=unit;
    end=unit;
  }
  if(start!==undefined)labels.push(start===end?String(start):start+'–'+end);
  const unitsText=(units.length===1?'Unit ':'Units ')+labels.join(', ');
  const total=units.reduce((n,u)=>n+u.count,0);
  if(!whole(total))throw Error('Invalid practice total');
  return {units,unitCount:units.length,gradeUnits:grade.units.length,unitsText:units.length?unitsText:'No practice units listed',total,
    plain:units.length?unitsText+' · '+countLabel(total)+' provisional MCQs':'No Grade XI MCQ practice is listed'};
}
export function safeGuideDesk(raw, catalogueURL){
  if(typeof raw!=='string'||!/^\.\/unit-\d{2}(?:-[a-z0-9-]+)?\.html$/.test(raw))return null;
  return new URL(raw,catalogueURL).href;
}
export function updateGuide(catalogue,catalogueURL,root=document){
  const s=describeGradePractice(catalogue);
  const set=(id,label)=>{const node=root.getElementById(id);if(node)node.textContent=label;};
  set('practice-unit-count',s.unitCount+' of '+s.gradeUnits);
  set('question-total',countLabel(s.total));
  set('practice-unit-list',s.unitsText);
  set('guide-availability',s.plain+'. Numerical Laboratory coverage is listed separately.');
  const doc=root.ownerDocument||root;
  const grid=root.querySelector('[data-guide-units]');
  if(!grid)return s;
  const rows=s.units.map(u=>{
    const existing=grid.querySelector('[data-unit="'+u.unit+'"]');
    const card=existing||doc.createElement('article');card.className='unit';card.dataset.unit=String(u.unit);
    if(!existing){
      const title=doc.createElement('h3');const count=doc.createElement('span');count.className='count';
      const note=doc.createElement('p');note.textContent='Browse available study resources or choose this unit for provisional self-practice.';
      const links=doc.createElement('div');links.className='links';
      const desk=safeGuideDesk(u.landingHref,catalogueURL);
      if(desk){const a=doc.createElement('a');a.href=desk;a.textContent='Open Learning Desk';links.append(a);}
      const practice=doc.createElement('a');practice.href='build-your-physics-test.html?unit='+u.unit;practice.textContent='Practise Unit '+u.unit;links.append(practice);
      card.append(title,count,note,links);
    }
    card.querySelector('h3').textContent='Unit '+u.unit+' — '+u.title;
    card.querySelector('.count').textContent=countLabel(u.count)+' provisional MCQs';
    return card;
  });
  grid.replaceChildren(...rows);
  return s;
}
