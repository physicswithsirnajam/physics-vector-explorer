#!/usr/bin/env node
'use strict';
// V300 offline-only. Presence of a private evidence reference DOES NOT establish teacher approval.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const PUB='quality/unit08/unit08-v299-all64-original-candidate-human-evidence-dispatch-no-keys.json';
const CON='quality/unit08/unit08-v300-private-receipt-offline-contract-no-approval.json';
const SCHEMA='psn-grade11-unit08-v300-private-local-not-approved';
const PROOF=["exact_full_original_or_authored_question","full_actual_fbise_theory_slo_cognitive","qualified_teacher_science_check","second_independent_physics_reviewer","signed_original_exclusion_or_authored_solution","separate_owner_release_ruling"];
const ROOT_KEYS=['schema','version','originalSourceSha256','sharedBundles','items'];
const CASE_KEYS=['itemId','lane','linkedSourceId','sourceDisposition','proofRefs'];
const BUNDLE_KEYS=['bundleId','privateRef'];
function publicData(){
 const d=JSON.parse(fs.readFileSync(path.join(ROOT,PUB),'utf8'));
 const c=JSON.parse(fs.readFileSync(path.join(ROOT,CON),'utf8'));
 if(d.version!=='V299'||c.version!=='V300'||d.dispatchOrder.length!==64||c.source.sha256!==d.provenance.originalNbfSha256)throw Error('Invalid trusted public dispatch/contract');
 return {d,c};
}
function requireKeys(value,names){
 if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).length!==names.length||
 names.some(k=>!Object.prototype.hasOwnProperty.call(value,k)))throw Error('Receipt fields invalid, no answer-key/approval/status injection allowed');
}
function blank(d,c){
 return {schema:SCHEMA,version:'V300',originalSourceSha256:c.source.sha256,
 sharedBundles:c.protocol.bundleIds.map(bundleId=>({bundleId,privateRef:null})),
 items:d.dispatchOrder.map(item=>({itemId:item.id,lane:item.lane,linkedSourceId:item.linkedOriginalId||item.id,
 sourceDisposition:null,proofRefs:Object.fromEntries(PROOF.map(k=>[k,null]))}))};
}
function validRef(value){return value===null||(typeof value==='string'&&value.length>=6&&value.length<=500&&!/[\x00-\x1f]/.test(value));}
function audit(content,d,c){
 requireKeys(content,ROOT_KEYS);
 if(content.schema!==SCHEMA||content.version!=='V300'||content.originalSourceSha256!==c.source.sha256)throw Error('Receipt format/source textbook SHA mismatch');
 if(!Array.isArray(content.sharedBundles)||content.sharedBundles.length!==4)throw Error('Expected four source/framework/reviewer/owner bundles');
 let shared=0;
 for(let k=0;k<4;k++){const b=content.sharedBundles[k];requireKeys(b,BUNDLE_KEYS);
 if(b.bundleId!==c.protocol.bundleIds[k]||!validRef(b.privateRef))throw Error('Invalid shared-bundle identity/ref');
 if(b.privateRef!==null)shared++;}
 if(!Array.isArray(content.items)||content.items.length!==64)throw Error('Expected all 64 item records');
 let filled=0,complete=0,some=0,nonScoredDispositions=0;
 const tiers={};
 for(let k=0;k<64;k++){const item=content.items[k],model=d.dispatchOrder[k];requireKeys(item,CASE_KEYS);
 if(item.itemId!==model.id||item.lane!==model.lane||item.linkedSourceId!==(model.linkedOriginalId||model.id))throw Error('Invalid item ID, order, or source/candidate linkage');
 if(!c.protocol.allowedOriginalDispositions.includes(item.sourceDisposition))throw Error('No scoring-authorizing source disposition is supported');
 if(model.lane!=='PUBLISHER-ORIGINAL'&&item.sourceDisposition!==null)throw Error('An authored candidate cannot issue original publisher source disposition');
 if(item.sourceDisposition!==null)nonScoredDispositions++;
 requireKeys(item.proofRefs,PROOF);
 const n=PROOF.filter(p=>{if(!validRef(item.proofRefs[p]))throw Error('Invalid private proof-reference structure');return item.proofRefs[p]!==null}).length;
 filled+=n;if(n)some++;if(n===6)complete++;
 tiers[model.reviewTier]=(tiers[model.reviewTier]||0)+1;
 }
 for(const [tier,expected] of [['A1',10],['B',14],['C',21],['D',11],['E',8]])if(tiers[tier]!==expected)throw Error('Public teacher dispatch tier counts incorrect');
 return {cases:64,originals:50,alternatives:14,sharedPresent:shared,proofPresent:filled,itemsWithSome:some,itemsWithSix:complete,sourceDiscussionExclusionRetain:nonScoredDispositions,
 independentHumanAuthenticityCertified:false,allOwnerScoredReleasePermissions:0,all64RemainUnscored:true};
}
function privatePath(raw,isRead){
 if(typeof raw!=='string'||!path.isAbsolute(raw))throw Error('An absolute PRIVATE outside-repository file path is required');
 const selected=path.resolve(raw);
 let resolved;
 try{resolved=isRead?fs.realpathSync(selected):path.join(fs.realpathSync(path.dirname(selected)),path.basename(selected))}
 catch{throw Error('Private local file or parent folder does not exist');}
 const rel=path.relative(ROOT,resolved);
 if(rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)))throw Error('Private teacher receipts inside the GitHub repository are forbidden');
 if(isRead&&!fs.statSync(resolved).isFile())throw Error('Private file path is not a regular file');
 return resolved;
}
function run(args){
 const data=publicData();
 if(args.length===1&&args[0]==='--self-test'){
 const result=audit(blank(data.d,data.c),data.d,data.c);
 assert.equal(result.proofPresent,0);assert.equal(result.allOwnerScoredReleasePermissions,0);
 console.log('V300 PASS: 64 offline blank teacher records, four bundles, 384 proof slots, zero qualified approvals or scoring.');return;
 }
 if(args.length===2&&args[0]==='--init'){
 const p=privatePath(args[1],false);
 fs.writeFileSync(p,JSON.stringify(blank(data.d,data.c),null,2)+'\n',{flag:'wx',mode:0o600,encoding:'utf8'});
 try{fs.chmodSync(p,0o600)}catch{} 
 console.log('Blank private 64-item receipt created outside repository. No teacher approval or scored release.');return;
 }
 if(args.length===2&&args[0]==='--audit'){
 const p=privatePath(args[1],true);if(fs.statSync(p).size>4*1024*1024)throw Error('Private metadata exceeds size limit');
 let content;try{content=JSON.parse(fs.readFileSync(p,'utf8'))}catch{throw Error('Invalid local private receipt JSON')}
 const r=audit(content,data.d,data.c);
 console.log('V300 OFFLINE RECEIPT FIELD COUNTS ONLY - NOT AUTHENTIC HUMAN APPROVAL');
 console.log('64 items (50 originals, 14 independently authored candidates).');
 console.log('Shared refs present '+r.sharedPresent+'/4; individual proof fields '+r.proofPresent+'/384.');
 console.log('Items with any refs '+r.itemsWithSome+'; with all six '+r.itemsWithSix+'.');
 console.log('Non-scored source dispositions recorded '+r.sourceDiscussionExclusionRetain+'.');
 console.log('All 64 items remain UNSCORED; no automatic FBISE/physics approval or owner release.');return;
 }
 if(args.length===1&&args[0]==='--help'){console.log('V300: --init ABSOLUTE_PRIVATE_PATH.teacher-private.json | --audit ABSOLUTE_PRIVATE_PATH.teacher-private.json | --self-test');return;}
 throw Error('Unsupported operation. No publish, key approval, or student-scoring command exists');
}
if(require.main===module){try{run(process.argv.slice(2))}catch(err){console.error('V300 SAFE FAILURE: '+err.message);process.exitCode=2;}}
module.exports={publicData,blank,audit,privatePath,PROOF};
