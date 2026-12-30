const RESOURCE='unit09-10-approved-eight';
const COUNTS=Object.freeze({9:2,10:6});
export const requested=search=>new URLSearchParams(search).has('protected');
export function route(search,engine=false){
 const p=new URLSearchParams(search), allowed=new Set(['protected','units',...(engine?['count']:[])]);
 if([...p.keys()].some(k=>!allowed.has(k))||p.getAll('protected').length!==1||p.get('protected')!==RESOURCE||p.getAll('units').length!==1) return null;
 const raw=p.get('units');if(!['9','10','9,10','10,9'].includes(raw))return null;
 const units=raw.split(',').map(Number).sort((a,b)=>a-b), max=units.reduce((n,u)=>n+COUNTS[u],0);
 let count=max;
 if(engine){if(p.getAll('count').length!==1||!/^[1-8]$/.test(p.get('count')))return null;count=Number(p.get('count'));if(count<units.length||count>max)return null;}
 return {units,max,count};
}
export function link(units,count){
 const p=new URLSearchParams({protected:RESOURCE,units:units.slice().sort((a,b)=>a-b).join(',')});
 if(count!==undefined)p.set('count',String(count));return '?'+p.toString();
}
export function allocation(questions,units,count,planner){return planner.plan(questions,questions,units,'grouped',count);}
