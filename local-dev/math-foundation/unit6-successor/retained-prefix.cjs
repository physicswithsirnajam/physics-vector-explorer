'use strict';
// Starting guard only: intentionally not wired to a stager, reader or workflow.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const APPROVED_81_ASSET_SHA256 = 'e8d4760f2bd31c5f9362760738c02a15489c10eb9f743c1066f69dd54112f13c';

const ASSIGN = 'globalThis.PSNApprovedActivities = ';
const PUBLIC_FLAGS = ';globalThis.PSNAcademicOnly = true;globalThis.PSNStudentRelease = true;';
const RETAINED_DESKS = [1,2,3,4,5].map(number => ({number,label:'Unit '+number,desk:'unit-0'+number+'.html'}));
function publicSuffix(successor) {
  const desks = successor ? [...RETAINED_DESKS,{number:6,label:'Unit 6',desk:'unit-06-numerical-laboratory.html'}] : RETAINED_DESKS;
  return PUBLIC_FLAGS+'globalThis.PSNLabUnits = '+JSON.stringify(desks)+';';
}
function readApprovedRuntime(raw, successor) {
  assert.ok(Buffer.isBuffer(raw));
  const text = raw.toString('utf8');
  assert.ok(Buffer.from(text,'utf8').equals(raw),'Approved runtime is not exact UTF-8');
  const suffix = publicSuffix(successor);
  assert.ok(text.startsWith(ASSIGN) && text.endsWith(suffix),'Unexpected approved runtime assignment, public flags or desk list');
  const json = text.slice(ASSIGN.length,-suffix.length);
  const records = JSON.parse(json);
  assert.ok(Array.isArray(records) && JSON.stringify(records)===json,'Expected one exact canonical runtime array');
  return records;
}

function verifyPrefix(retainedAsset, candidateRuntime, expectedDigest, count) {
  assert.ok(Buffer.isBuffer(retainedAsset));
  assert.equal(createHash('sha256').update(retainedAsset).digest('hex'), expectedDigest,
    'Retained asset must match the original verified bytes');
  const retained = readApprovedRuntime(retainedAsset, false);
  assert.ok(Array.isArray(retained) && retained.length === count && Array.isArray(candidateRuntime)
    && candidateRuntime.length > count, 'Expected the exact retained count and at least one new record');
  assert.deepEqual(candidateRuntime.slice(0,count),retained,'Retained runtime content or order changed');
  const ids = new Set();
  for (const record of candidateRuntime) {
    assert.ok(typeof record?.id==='string' && record.id.length && !ids.has(record.id),'Missing or duplicate runtime ID');
    ids.add(record.id);
  }
}

function requireExactApproved81Prefix(retainedAsset, candidateRuntime) {
  verifyPrefix(retainedAsset,candidateRuntime,APPROVED_81_ASSET_SHA256,81);
}
module.exports = {requireExactApproved81Prefix, verifyPrefix, readApprovedRuntime, publicSuffix};
