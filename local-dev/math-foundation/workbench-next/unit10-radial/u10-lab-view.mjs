import {LABS,modeCase} from './u10-specs.mjs';
import {workedVoltage} from './u10-worked-voltage.mjs';
import {workedForce} from './u10-worked-forces.mjs';
const $=id=>document.getElementById(id), make=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;}, replace=(node,children)=>node.replaceChildren(...children);
const svgNS='http://www.w3.org/2000/svg', S=(tag,attrs={},label)=>{const e=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(label!==undefined)e.textContent=label;return e;};
const txt=(x,y,t,extra={})=>S('text',{x,y,fill:'#132d42','font-size':12,...extra},t);
const ln=(x,y,X,Y,more={})=>S('line',{x1:x,y1:y,x2:X,y2:Y,stroke:'#45637a','stroke-width':2,...more});
const mark=(x,y,q,r=7)=>S('circle',{cx:x,cy:y,r,fill:q>0?'#9a4226':q<0?'#226292':'#607581',stroke:'#fff','stroke-width':1});
const repr=(v)=>v===0?'0':Math.abs(v)>=10000||Math.abs(v)<.01?v.toExponential(2):Number(v.toPrecision(4)).toString();
const centered={'text-anchor':'middle'};
function arrow(x,y,X,Y,stroke,dash){
 const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy);
 if(len<1)return [];
 const ux=dx/len,uy=dy/len,h=Math.min(8,len/3);
 return [ln(x,y,X,Y,{stroke,'stroke-dasharray':dash||'', 'stroke-width':2}),S('path',{d:'M'+X+' '+Y+' L'+(X-h*ux+h*.55*uy)+' '+(Y-h*uy-h*.55*ux)+' L'+(X-h*ux-h*.55*uy)+' '+(Y-h*uy+h*.55*ux)+' Z',fill:stroke})];
}
function physical(p){
 const s=$('setup'), out=[], mid=210;
 const labels={axis:'Schematic rail with left charge, right charge and a movable probe.',plane:'Schematic planar source and probe positions with force components.',pair:'Schematic two-particle setup with the electric force on each charge.',plates:'Schematic parallel plates and marked initial and final probe heights.'};
 s.setAttribute('aria-label',labels[p.kind]||'Schematic radial model setup.');
 if(p.kind==='axis'){
  const lo=Math.min(0,p.x)-.18*p.gap,hi=Math.max(p.gap,p.x)+.18*p.gap;
  const X=x=>48+(x-lo)/(hi-lo)*324, a=X(0),b=X(p.gap),c=X(p.x);
  out.push(ln(29,90,391,90),mark(a,90,p.left),mark(b,90,p.right),
   txt(a,53,'Left: '+repr(p.left)+' nC',centered),txt(b,114,'Right: '+repr(p.right)+' nC',centered),
   S('circle',{cx:c,cy:90,r:12,fill:'none',stroke:'#142b3d','stroke-width':2,'stroke-dasharray':'4 2'}),
   txt(c,147,'Probe x = '+repr(p.x)+' cm',centered));
  $('setup-note').textContent='The coloured markers are source positions. The hollow marker is the probe. Rightward field is positive. Charge signs are written as well as colour-coded.';
 }else if(p.kind==='plane'){
  const o=10.5,scale=6,X=x=>mid+x*scale,Y=y=>90-y*scale;
  out.push(ln(X(-o),90,X(o),90),ln(mid,Y(-o),mid,Y(o)),txt(281,85,'+x'),txt(215,22,'+y'));
  for(const [i,[name,x,y,q]] of p.rows.entries()){
   out.push(mark(X(x),Y(y),q, i===2?9:7),txt([75,210,345][i],i===1?181:165,name+' '+repr(q)+' nC',centered));
  }
  const x=X(p.rows[2][1]),y=Y(p.rows[2][2]),max=Math.max(1e-30,...p.vectors.map(v=>Math.hypot(...v)));
  const colors=['#9a4226','#226292','#102636'];
  p.vectors.forEach(([a,b],i)=>out.push(...arrow(x,y,x+a/max*51,y-b/max*51,colors[i],i===2?'4 3':null)));
  $('setup-note').textContent='Axes show source and probe positions. Arrows attached to the probe are Force A (rust), Force B (blue), and the dashed resultant. All force arrows use one fitted scale; the current vectors and signs are listed below, not encoded by colour alone.';
 }else if(p.kind==='pair'){
  out.push(ln(102,86,318,86),mark(105,86,p.a,10),mark(315,86,p.b,10),
   txt(105,52,'Left '+repr(p.a)+' e',centered),txt(315,52,'Right '+repr(p.b)+' e',centered),
   txt(mid,122,'Separation '+repr(p.d)+' nm',centered),txt(mid,151,'Interaction: '+p.relation,centered));
  const type=p.relation==='repulsion'?-1:p.relation==='attraction'?1:0;
  out.push(...arrow(105,72,105+type*39,72,'#172b3a'),...arrow(315,72,315-type*39,72,'#172b3a'));
  $('setup-note').textContent='Opposite arrows show the pair of electric forces. The positions are schematic; the annotated centre distance is the model input.';
 }else if(p.kind==='radial'){
  const scale=Math.min(139/Math.max(1,p.r,p.R??0),p.R===null?Infinity:67/p.R),cx=85,cy=95,R=p.R===null?null:p.R*scale;
  out.push(ln(cx,cy,374,cy,{'stroke-dasharray':'4 3'}));
  if(R!==null){
   out.push(S('circle',{cx,cy,r:R,fill:'#d9e9f3',stroke:'#275879','stroke-width':2}));
   if(p.q!==0)for(let i=0;i<12;i++){
    const theta=2*Math.PI*i/12;
    const xx=cx+R*Math.cos(theta),yy=cy+R*Math.sin(theta);
    out.push(S('circle',{cx:xx,cy:yy,r:Math.min(4,Math.max(.75,.18*R)),'data-physical-role':'surface-charge',fill:p.q>0?'#9a4226':'#226292',stroke:'#fff','stroke-width':1}));
   }
   out.push(ln(cx-4,cy,cx+4,cy,{stroke:'#132d42','data-physical-role':'centre-reference'}),ln(cx,cy-4,cx,cy+4,{stroke:'#132d42','data-physical-role':'centre-reference'}));
   out.push(txt(205,30,'Uniform surface charge: '+repr(p.q)+' nC',centered),txt(cx,183,'R = '+repr(p.R)+' cm',centered));
  }else{
   out.push(mark(cx,cy,p.q,7),txt(149,31,'Actual point charge: '+repr(p.q)+' nC',centered));
  }
  out.push(S('circle',{cx:cx+p.r*scale,cy,r:8,fill:'none',stroke:'#132d42','stroke-width':2}));
  out.push(txt(265,159,'Probe r = '+repr(p.r)+' cm',centered));
  s.setAttribute('aria-label',R===null?'Point charge with a radial observation probe.':'Conducting sphere with charge markers on its surface and a centre reference cross. No centre charge marker.');
  $('setup-note').textContent=R===null?'A radial line marks the observation distance from an isolated point charge.':'Excess charge is distributed on the surface. The centre cross marks r = 0, not a charge. Only the exterior field equation can replace this distribution by an equivalent central point charge. Compare the labelled r and R.';

 }else{
  const Y=z=>139-z/p.gap*94;
  out.push(ln(90,45,330,45,{stroke:'#234766','stroke-width':5}),ln(90,139,330,139,{stroke:'#234766','stroke-width':5}),
   txt(mid,32,'Top '+repr(p.hi)+' V',centered),txt(mid,162,'Bottom '+repr(p.lo)+' V',centered),
   mark(160,Y(p.a),0),mark(259,Y(p.b),0),txt(151,Math.max(61,Y(p.a)-7),'1'),txt(252,Math.max(61,Y(p.b)-7),'2'),
   txt(mid,186,'Field '+p.dir,centered));
  if(p.dir!=='zero')out.push(...arrow(210,p.dir==='upward'?118:66,210,p.dir==='upward'?66:118,'#9a4226'));
  $('setup-note').textContent='Plate separation '+repr(p.gap)+' cm. Marker 1 starts at '+repr(p.a)+' cm and marker 2 ends at '+repr(p.b)+' cm above the bottom. Upward is positive.';
 }
 replace(s,out);
}
function plot(p){
 const s=$('graph'), w=420, x1=73,x2=392,y1=26,y2=164;
 const vals=p.bars?p.bars.map(z=>z[1]):[...p.lines.flat().filter(Boolean),...(p.points??[])].map(z=>z[1]);
 const hasNeg=vals.some(v=>v<0), hasPos=vals.some(v=>v>0);
 let low=Math.min(0,...vals),high=Math.max(0,...vals);
 if(low===high){low=-1;high=1;}else{const margin=.06*(high-low);if(hasNeg)low-=margin;if(hasPos)high+=margin;}
 const Y=v=>y1+(high-v)/(high-low)*(y2-y1), zero=Y(0);
 if(p.bars){delete s.dataset.xMin;delete s.dataset.xMax;}else{s.dataset.xMin=p.xMin;s.dataset.xMax=p.xMax;}
 const out=[ln(x1,y1,x1,y2),ln(x1,y2,x2,y2),ln(x1,zero,x2,zero,{stroke:'#254564','stroke-dasharray':'4 3'}),
  txt(3,15,p.yLabel),txt(x1-5,y1+3,repr(high),{'text-anchor':'end'}),txt(x1-5,y2,repr(low),{'text-anchor':'end'})];
 if(zero-y1>16&&y2-zero>16)out.push(txt(x1-5,zero+4,'0',{'text-anchor':'end'}));
 if(p.bars){
  let i=0;for(const [label,val] of p.bars){const start=x1+(i+.2)*(x2-x1)/p.bars.length, y=Y(val);
   if(val!==0)out.push(S('rect',{x:start,y:Math.min(y,zero),width:(x2-x1)/p.bars.length*.58,height:Math.abs(y-zero),fill:i<2?'#9a4226':i<4?'#226292':'#243c52'}));
   else out.push(ln(start,zero,start+25,zero,{stroke:'#324a5b'}));
   out.push(txt(start+14,191,label,centered));i++;
  }
 }else{
  const X=x=>x1+(x-p.xMin)/(p.xMax-p.xMin)*(x2-x1);
  for(const [ind,line] of p.lines.entries()){
   let path='',live=false;for(const xy of line){if(!xy){live=false;continue;}path+=(live?'L':'M')+X(xy[0]).toFixed(2)+' '+Y(xy[1]).toFixed(2)+' ';live=true;}
   if(path)out.push(S('path',{d:path,stroke:ind?'#226292':'#9a4226',fill:'none','stroke-width':2.5}));
  }
  for(const [i,[x,y,label]] of (p.points??[]).entries()){const m=S('circle',{cx:X(x),cy:Y(y),r:i?6:4,fill:i?'none':'#182b3c',stroke:'#182b3c','stroke-width':1.5,'data-probe-value':label||'Probe','data-probe-x':x});m.append(S('title',{},(label||'Probe')+': '+repr(x)+', '+repr(y)));out.push(m);}
  for(const extra of p.extra??[])out.push(ln(X(extra.x),y1,X(extra.x),y2,{stroke:'#806147','stroke-dasharray':'3 3'}),txt(X(extra.x),177,extra.label,centered));
  out.push(txt(x1,191,repr(p.xMin)),txt(x2,191,repr(p.xMax),{'text-anchor':'end'}),txt((x1+x2)/2,216,p.xLabel,centered));
 }
 replace(s,out);s.setAttribute('aria-label',p.bars?p.yLabel+' by named component, with signed zero.':p.yLabel+' versus '+p.xLabel+' with signed zero.');
 $('graph-note').textContent=p.caption;
}
const labId=document.body.dataset.lab, lab=LABS[labId], names=Object.keys(lab.modes), form=$('controls'), inputs=$('inputs'), explored=new Map();
let current, explore=false;
$('activity-title').textContent=lab.title;
for(const [id,data] of Object.entries(lab.modes)){const a=make('a',data.label);a.href='#'+id;a.dataset.mode=id;const li=make('li');li.append(a);$('mode-links').append(li);}
const workedSections=[['given','Given quantities'],['required','Required quantities'],['formula','Formulas'],['conversions','SI conversions'],['substitution','Numerical substitutions'],['intermediate','Intermediate calculations'],['answers','Final answers'],['interpretation','Physical interpretation']];
function renderWorked(base){
 const force=labId==='force'||labId==='uniform';
 const result=force?workedForce(labId,current,base):workedVoltage(labId,current,base);
 const sections=workedSections.map(([id,title])=>{
  if(!Array.isArray(result?.[id])||!result[id].length)throw new TypeError('Incomplete worked solution: '+id);
  const div=make('section'),heading=make('h3',title),list=make(id==='substitution'||id==='intermediate'?'ol':'ul');
  div.dataset.workedSection=id;list.append(...result[id].map(text=>make('li',text)));div.append(heading,list);return div;
 });
 replace($('worked-sections'),sections);$('worked').hidden=false;
}
function update(){
 const {spec,base}=modeCase(labId,current);
 try{
  if(explore&&!form.checkValidity())throw new RangeError('Enter all values within the displayed ranges.');
  const data=explore?Object.fromEntries(spec.fields.map(f=>[f.id,form.elements[f.id].valueAsNumber])):base;
  const r=spec.run(data);
  if(explore&&!['force','uniform','voltage','radial'].includes(labId)){$('worked').hidden=true;}else{renderWorked(data);}
  replace($('steps'),r.steps.map(x=>make('li',x)));
  replace($('data'),r.results.flatMap(([name,val])=>[make('dt',name),make('dd',val)]));
  physical(r.setup);plot(r.plot);
  if(labId==='radial'&&current==='sphere'&&data.q===0){
   $('graph-note').textContent='The neutral sphere has zero field throughout this isolated model; the two one-sided values agree at the surface.';
  }
  $('problem').hidden=true;$('output').hidden=false;
  $('live').textContent=r.results.slice(0,2).map(([label,val])=>label+': '+val).join('. ');
 }catch(e){$('problem').textContent=e instanceof RangeError?e.message:'Unable to evaluate these inputs.';$('problem').hidden=false;$('output').hidden=true;$('worked').hidden=true;$('live').textContent='';if(!(e instanceof RangeError))throw e;}
}
function restoreInputs(){
 const {spec}=modeCase(labId,current), saved=explored.get(current);
 replace(inputs,spec.fields.map(f=>{
  const l=make('label',f.label), i=make('input');i.type='number';i.name=f.id;i.required=true;i.min=f.min;i.max=f.max;i.step='any';i.defaultValue=f.value;i.value=saved?.[f.id]??f.value;
  const note=make('small','Range '+f.min+' to '+f.max);note.id='limit-'+f.id;i.setAttribute('aria-describedby',note.id);
  l.append(i);const item=make('div');item.append(l,note);return item;
 }));
}
function toggle(v){explore=v; form.hidden=!v; $('learn').setAttribute('aria-pressed',String(!v));$('explore').setAttribute('aria-pressed',String(v));update();}
function switchMode(){
 const id=location.hash.slice(1);
 current=Object.hasOwn(lab.modes,id)?id:names[0];
 const {spec}=modeCase(labId,current);
 $('variant-title').textContent=spec.label;$('scenario').textContent=spec.scenario;$('assumptions-text').textContent=spec.assumptions;
 for(const a of $('mode-links').querySelectorAll('a')){if(a.dataset.mode===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');}
 restoreInputs();toggle(false);
}
$('learn').onclick=()=>toggle(false);$('explore').onclick=()=>toggle(true);
$('reset').onclick=()=>{explored.delete(current);restoreInputs();update();inputs.querySelector('input')?.focus();};
form.addEventListener('input',()=>{explored.set(current,Object.fromEntries(new FormData(form)));update();});
form.addEventListener('submit',e=>e.preventDefault());
window.addEventListener('hashchange',switchMode);switchMode();
