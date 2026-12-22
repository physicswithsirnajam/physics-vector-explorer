'use strict';
/* Private loopback data, generated from the immutable public baseline, not a grant. */
(() => {
 const units=globalThis.PsnV1LabIndex;
 if (!Array.isArray(units)) return;
 const el=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text??''});
 const anchor=(text,href)=>Object.assign(el('a',text),{href});
 function show(){
  if (document.querySelector('#fixture-workspace').hidden) return;
  const [page,context]=location.hash.slice(1).split('/');
  if(!['hub','labs','desk','dashboard'].includes(page))return;
  const sector=el('section');sector.className='card';sector.id='v1-all-lab-catalogue';
  sector.setAttribute('aria-labelledby','v1-all-lab-title');
  const heading=el('h2',page==='labs'?'Find an activity in Units 1–10':'Numerical Laboratory by unit');
  heading.id='v1-all-lab-title';
  const info=el('p',page==='labs'?'Search published Grade XI activities by title, topic or ID. Private workbench changes apply only to reviewed routes. Use your browser’s Back button to return here.':'Find the published Grade XI Laboratory for your unit. Use your browser’s Back button to return to this private workspace.');
  sector.append(heading,info);
  if(page!=='labs') {
   const list=el('ul');
   for(const u of units){const row=el('li');row.append(anchor('Unit '+u.n+' · '+u.title,u.href));list.append(row);}
   sector.append(list);
  } else {
   const chosen=el('select');chosen.id='v1-all-lab-unit';
   chosen.append(new Option('All published units','all'),...units.map(u=>new Option('Unit '+u.n+' · '+u.title,String(u.n))));
   chosen.value=context==='waves'?'9':context==='energy'?'5':'all';
   const unitLabel=el('label','Laboratory unit');unitLabel.htmlFor=chosen.id;
   const query=el('input');query.type='search';query.id='v1-all-lab-search';
   const searchLabel=el('label','Search all published activities');searchLabel.htmlFor=query.id;
   const count=el('p');count.setAttribute('role','status');
   const output=el('div');
   sector.append(unitLabel,chosen,searchLabel,query,count,output);
   const filter=()=>{
    const tokens=query.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let matches=0;
    const groups=[];
    for(const u of units){
     if(chosen.value!=='all'&&String(u.n)!==chosen.value)continue;
     const rows=u.items.filter(r=>tokens.every(t=>(r.title+' '+r.topic+' '+r.id).toLowerCase().includes(t)));
     if(!rows.length)continue;
     matches+=rows.length;
     const group=el('section'), h=el('h3'), list=el('ul');
     h.append(anchor('Unit '+u.n+' · '+u.title,u.href));
     for(const r of rows){
      const row=el('li');row.append(anchor(r.title,r.href));
      if(r.supplementary)row.append(el('small',' · Supplementary'));
      row.dataset.v1PublishedActivity=r.id;list.append(row);
     }
     group.append(h,list);groups.push(group);
    }
    output.replaceChildren(...groups);
    count.textContent=matches+' '+(matches===1?'activity':'activities');
   };
   query.addEventListener('input',filter);chosen.addEventListener('change',filter);filter();
  }
  const main=document.querySelector('main');
  if(!document.querySelector('#v1-all-lab-catalogue')) {
   if(page==='labs') main.insertBefore(sector,main.querySelector('section.card'));
   else main.append(sector);
  }
 }
 document.addEventListener('psn:journey-render',show);
 show();
})();
