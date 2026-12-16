'use strict';
// Build a protected expansion only after an independently pinned owner signs it.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const {readApprovedProjection,readApprovedExpansion}=require('../interface/release-overlay.cjs');
const {selected}=require('./profile.cjs');
const {filesFrom,exactCheckout}=require('./rehearse.cjs');
const {composeOffline}=require('./render.cjs');

const [legacySite,unit1,priorExpansion,signature,output]=process.argv.slice(2);
assert.equal(process.argv.length,7,'Usage: node prepare.cjs LEGACY_SITE REBOUND_UNIT1 REBOUND_EXPANSION OWNER_SIG OUTPUT_EXPANSION');
const {revision,root}=exactCheckout();
function external(value,future=false){
  const full=future?path.join(fs.realpathSync(path.dirname(value)),path.basename(value)):fs.realpathSync(value);
  const relative=path.relative(root,full);
  assert.ok(relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative),'Use inputs and output outside the checkout.');
  return full;
}
function regular(value,min,max){
  const full=external(value),st=fs.lstatSync(full);
  assert.ok(st.isFile()&&st.size>=min&&st.size<=max,'Malformed or oversized private input.');
  return fs.readFileSync(full);
}
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const unit1Bytes=regular(unit1,1,192000);
const baseProjectionSha256=hash(unit1Bytes);
assert.equal(readApprovedProjection(unit1Bytes,revision,baseProjectionSha256).length,15);
const previousBytes=regular(priorExpansion,1,4*1024*1024);
const previous=JSON.parse(previousBytes);
assert.equal(previous.schema,'psn-lab-expansion-v1');
assert.deepEqual(readApprovedExpansion(previousBytes,revision,hash(previousBytes),baseProjectionSha256).map(x=>x.unit.number),[2,3,4,5]);
const additions=selected().map(x=>x.projection);
const {decision:statement}=composeOffline(filesFrom(external(legacySite)),revision,additions);
const sig=regular(signature,64,64);
const bytes=Buffer.from(JSON.stringify({schema:'psn-lab-expansion-unit5-81-v1',revision,baseProjectionSha256,
  units:previous.units,additions,ownerProof:{statement,signature:sig.toString('base64')}})+'\n');
assert.ok(bytes.length<=4*1024*1024);
const digest=hash(bytes);
readApprovedExpansion(bytes,revision,digest,baseProjectionSha256);
fs.writeFileSync(external(output,true),bytes,{flag:'wx',mode:0o600});
console.log('Successor expansion SHA-256: '+digest);
