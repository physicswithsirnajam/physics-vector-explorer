const {chromium}=require('playwright'),assert=require('node:assert/strict');
const host=new URL(process.env.PSN_V1_ORIGIN).origin; assert.equal(new URL(host).hostname,'127.0.0.1');
const slope=(m,h,g,t)=>{const s=Math.sin(t*Math.PI/180),d=h/s,F=m*g*s;return[F*d,F*d/1000,F,d];};
const strip=(m,u,F)=>{const K=m*u*u/2;return[K/F,K,-K];};
const catchNet=(m,u,s)=>{const K=m*u*u/2;return[K,-K,-K/s];};
const cases=[
 ['01',slope(3.2,.85,9.81,37),[{angle:5,h:3},slope(3.2,3,9.81,5)],[{angle:90,h:0},slope(3.2,0,9.81,90)],'angle','0'],
 ['02',strip(1.8,2.6,2.4),[{mass:.2,speed:8,force:.3},strip(.2,8,.3)],[{speed:0},strip(.2,0,.3)],'force','0'],
 ['11',catchNet(.8,5,.25),[{mass:4,speed:10,distance:.05},catchNet(4,10,.05)],[{mass:.2,speed:1,distance:2},catchNet(.2,1,2)],'distance','0']
];
(async()=>{const b=await chromium.launch({executablePath:process.env.PSN_CHROMIUM,args:['--no-sandbox']});try{for(const width of [320,1280])for(const [id,learn,first,second,invalidKey,invalidVal]of cases){
const p=await b.newPage({viewport:{width,height:720}}),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.route('**/*',r=>new URL(r.request().url()).origin===host?r.continue():r.abort());await p.goto(host+'/numerical-laboratory/interface/?unit=5#lab-phys11-u05-original-alt'+id);
await p.locator('#rows tr').first().waitFor({state:'attached'});
const eq=async wanted=>{const values=await p.locator('#rows tr').evaluateAll(es=>es.map(e=>parseFloat(e.children[1].textContent.replace('−','-'))));assert.equal(values.length,wanted.length);values.forEach((x,i)=>assert.ok(Math.abs(x-wanted[i])<.00061,JSON.stringify({x,wanted,i,id})));return values;};
const values=await eq(learn), changed=[];
await p.getByRole('button',{name:'Explore',exact:true}).press('Enter');
for(const [fields,want]of [first,second]){
for(const [key,v]of Object.entries(fields)){const el=p.locator('#'+key);assert.ok(await el.evaluate(e=>e.labels.length>0));await el.fill(String(v));}
changed.push(await eq(want));
assert.ok(await p.locator('#chart-summary').textContent());
}
assert.match(await p.getByRole('link',{name:'Return to Unit Learning Desk'}).getAttribute('href'),/unit-05\.html/);
assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));const h=p.getByRole('button',{name:/Reveal next hint/});await h.press('Enter');assert.ok(await p.locator('#hints li').count());
if(width===1280){const bt=p.locator('#presentation');await bt.press('Enter');const fit=await p.evaluate(()=>Object.fromEntries(['symbol','result','inputs','physical-setup','graph'].map(k=>{const r=document.getElementById(k).getBoundingClientRect();return[k,r.bottom];})));assert.ok(Object.values(fit).every(x=>x>0&&x<=720),JSON.stringify({id,fit}));await p.keyboard.press('Escape');assert.ok(await bt.evaluate(e=>e===document.activeElement));}
await p.locator('#'+invalidKey).fill(invalidVal);assert.ok(await p.locator('#print').isDisabled());assert.ok(await p.locator('#graph').isHidden());assert.deepEqual(errors,[]);
console.log(JSON.stringify({id,width,values,changed,labelsHintsKeyboard:true,invalidPrintGraphGuard:true}));await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
