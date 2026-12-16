'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash,createPublicKey,verify}=require('node:crypto');
const {recordSha256}=require('../interface/release-overlay.cjs');

// The stager extracts only the Laboratory source subtree. CI checks this
// canonical public-key fingerprint against the protected transport PEM.
const TRANSPORT_ED25519_SPKI_SHA256='80ec9de6eb265fea0be963af7850842c94b9a03ba754120d56ec4649605c4ac0';
const ownerKeyPath=path.join(__dirname,'owner-approval-trusted.pem');

function spkiSha256(pem) {
  const text=Buffer.isBuffer(pem)?pem.toString('ascii'):pem;
  assert.ok(typeof text==='string'&&/^-----BEGIN PUBLIC KEY-----\r?\n[A-Za-z0-9+/=]+\r?\n-----END PUBLIC KEY-----\r?\n?$/.test(text),
    'Expected a single Ed25519 public-only PEM block.');
  const key=createPublicKey(text);
  assert.equal(key.asymmetricKeyType,'ed25519');
  return createHash('sha256').update(key.export({type:'spki',format:'der'})).digest('hex');
}
function assertIndependentKey(pem) {
  assert.notEqual(spkiSha256(pem),TRANSPORT_ED25519_SPKI_SHA256,'Exact owner approval cannot reuse the offline transport key.');
}
function decisionBytes(statement) {
  return Buffer.from('PSN:exact-owner-decision:v1\n'+recordSha256(statement)+'\n','ascii');
}
function verifyExactDecision(expected,proof,ownerPublicKey) {
  assert.ok(ownerPublicKey,'Independently authenticated exact-owner identity is required.');
  assert.deepEqual(Object.keys(proof || {}).sort(),['signature','statement']);
  assert.equal(expected.schema,'psn-owner-exact-release-decision-v1');
  assert.equal(expected.decision,'approve_exact_release');
  assert.deepEqual(proof.statement,expected,'Owner decision must bind the complete expected release.');
  assert.equal(typeof proof.signature,'string');
  const raw=Buffer.from(proof.signature,'base64');
  assert.ok(raw.length===64&&raw.toString('base64')===proof.signature,'Malformed decision signature.');
  assertIndependentKey(ownerPublicKey);
  assert.ok(verify(null,decisionBytes(expected),createPublicKey(ownerPublicKey),raw),'Exact owner decision signature failed.');
}
function requireProductionOwnerProof(proof,releaseSource) {
  assert.ok(proof?.statement,'Unit 5 successor requires an independently authenticated exact-owner decision.');
  assert.equal(proof.statement.releaseSource,releaseSource,'Owner decision source differs.');
  assert.equal(proof.statement.repository,'physicswithsirnajam/physics-vector-explorer');
  assert.equal(proof.statement.decision,'approve_exact_release');
  // No packet-supplied, environment, or CLI override to the reviewed source key.
  const info=fs.lstatSync(ownerKeyPath,{throwIfNoEntry:false});
  assert.ok(info?.isFile()&&info.size>0&&info.size<=1024,'Independently authenticated exact-owner identity is required.');
  verifyExactDecision(proof.statement,proof,fs.readFileSync(ownerKeyPath));
}
module.exports={verifyExactDecision,requireProductionOwnerProof,decisionBytes,spkiSha256,assertIndependentKey,TRANSPORT_ED25519_SPKI_SHA256};
