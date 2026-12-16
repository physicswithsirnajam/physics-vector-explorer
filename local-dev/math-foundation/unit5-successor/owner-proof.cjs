'use strict';
const assert = require('node:assert/strict');
const {createPublicKey,verify} = require('node:crypto');
const {recordSha256}=require('../interface/release-overlay.cjs');

// A verifier primitive: an authenticated owner identity must come from outside the packet.
// The production reader has no owner-only identity binding at present.
function verifyExactDecision(expected,proof,ownerPublicKey) {
  assert.ok(ownerPublicKey,'Independently authenticated exact-owner identity is required.');
  assert.deepEqual(Object.keys(proof || {}).sort(),['signature','statement']);
  assert.equal(expected.schema,'psn-owner-exact-release-decision-v1');
  assert.equal(expected.decision,'approve_exact_release');
  assert.deepEqual(proof.statement,expected,'Owner decision must bind the complete expected release.');
  const raw=Buffer.from(proof.signature,'base64');
  assert.ok(raw.length===64 && raw.toString('base64')===proof.signature,'Malformed decision signature.');
  const key=createPublicKey(ownerPublicKey);
  assert.equal(key.asymmetricKeyType,'ed25519');
  const bytes=Buffer.from('PSN:exact-owner-decision:v1\n'+recordSha256(expected)+'\n','utf8');
  assert.ok(verify(null,bytes,key,raw),'Exact owner decision signature failed.');
}

// No packet fields, test options, environment variables or CLI flags supply production trust.
function requireProductionOwnerProof(proof,releaseSource) {
  assert.ok(proof?.statement,'Unit 5 successor requires an independently authenticated exact-owner decision.');
  assert.equal(proof.statement.releaseSource,releaseSource,'Owner decision source differs.');
  assert.equal(proof.statement.repository,'physicswithsirnajam/physics-vector-explorer');
  assert.equal(proof.statement.decision,'approve_exact_release');
  // The transport policy identifies a release signer, which may be a delegate.
  // No separately approved sole-owner public identity is installed by this change.
  const authenticatedOwnerPublicKey=null;
  verifyExactDecision(proof.statement,proof,authenticatedOwnerPublicKey);
}
module.exports={verifyExactDecision,requireProductionOwnerProof};
