#!/usr/bin/env node
'use strict';
// Offline private PDF byte preflight. No original page recognition, SLO decision or teacher authorization.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const ROOT=path.resolve(__dirname,'..');
const SOURCE=path.join(ROOT,'quality/unit08/unit08-v224-original-textbook-source-slo-inventory-no-keys.json'),CONTRACT=path.join(ROOT,'quality/unit08/unit08-v301-offline-source-pdf-preflight-no-approvals.json'),LIMIT=512*1024*1024;
function anchors(){
 const f=JSON.parse(fs.readFileSync(SOURCE,'utf8')),c=JSON.parse(fs.readFileSync(CONTRACT,'utf8'));
 if(f.version!=='V224'||c.version!=='V301')throw Error('Public source contract invalid');
 const hash=f.originalTextbook.sha256;
 if(!/^[a-f0-9]{64}$/.test(hash)||hash!==c.sourceDocuments[0].trustAnchorSha256||
 c.sourceDocuments[1].trustAnchorSha256!==null)throw Error('PDF source trust anchors changed');
 return {book:hash,framework:null};
}
function outside(filename){
 if(typeof filename!=='string'||!path.isAbsolute(filename))throw Error('Absolute private file path required outside repository');
 let resolved;try{resolved=fs.realpathSync(path.resolve(filename))}catch{throw Error('Private PDF missing or unreadable')}
 const rel=path.relative(ROOT,resolved);
 if(rel===''||(!rel.startsWith('..'+path.sep)&&rel!=='..'&&!path.isAbsolute(rel)))throw Error('Private PDF inside GitHub repo rejected');
 const st=fs.statSync(resolved);
 if(!st.isFile()||st.size<20||st.size>LIMIT)throw Error('Private PDF must be a regular file of permitted size');
 return resolved;
}
function pdfFacts(filename){
 const filenameSafe=outside(filename),fd=fs.openSync(filenameSafe,'r');
 try{
  const n=fs.fstatSync(fd).size,h=crypto.createHash('sha256'),buffer=Buffer.allocUnsafe(1024*1024),
   begin=Buffer.alloc(Math.min(n,1024)),end=Buffer.alloc(Math.min(n,4096));
  fs.readSync(fd,begin,0,begin.length,0);fs.readSync(fd,end,0,end.length,n-end.length);
  for(let p=0;p<n;){
   const k=fs.readSync(fd,buffer,0,Math.min(n-p,buffer.length),p);
   if(k<=0)throw Error('Truncated private PDF');
   h.update(buffer.subarray(0,k));p+=k;
  }
  return {sha256:h.digest('hex'),bytes:n,header:begin.toString('latin1').includes('%PDF-'),
   trailer:end.toString('latin1').includes('%%EOF')};
 }finally{fs.closeSync(fd);}
}
function hex(h){
 if(typeof h!=='string'||!/^[0-9a-fA-F]{64}$/.test(h))throw Error('Expected trusted framework SHA must be 64 hex digits');
 return h.toLowerCase();
}
function compareSha(actual,expected){
 if(!/^[0-9a-f]{64}$/.test(actual)||!/^[0-9a-f]{64}$/.test(expected))return false;
 return crypto.timingSafeEqual(Buffer.from(actual,'hex'),Buffer.from(expected,'hex'));
}
function compare(pdf,expected){
 return {pdfMarkersOk:pdf.header&&pdf.trailer,
  hashMatches:expected===null?null:compareSha(pdf.sha256,expected),bytes:pdf.bytes};
}
function verify(book,framework,expectedFramework){
 const a=anchors(),b=compare(pdfFacts(book),a.book),f=compare(pdfFacts(framework),expectedFramework===null?null:hex(expectedFramework));
 if(!b.pdfMarkersOk||!b.hashMatches)throw Error('NBF book failed anchored digest or shallow PDF markers; not authenticated');
 if(!f.pdfMarkersOk)throw Error('Candidate FBISE file failed shallow PDF markers');
 if(f.hashMatches===false)throw Error('Candidate FBISE file differs from caller-supplied expected SHA');
 return {book:'KNOWN_NBF_V224_SHA256_BYTE_MATCH',framework:expectedFramework===null?'PDF_STRUCTURE_ONLY_UNANCHORED_OFFICIAL_IDENTITY':'MATCH_TO_CALLER_SUPPLIED_SHA_NOT_INDEPENDENT_OFFICIAL_AUTHENTICATION',
  actualSourcePageInspection:false,fullOfficialSloInspection:false,anyScoredRelease:false};
}
function main(args){
 if(args.length===1&&args[0]==='--self-test'){
  const a=anchors();assert.equal(a.framework,null);assert.equal(compareSha(a.book,a.book),true);
  console.log('V301 PASS: anchored original NBF digest, no stored trusted FBISE digest, zero human academic approval.');return;
 }
 if(args.length===2&&args[0]==='--fingerprint-framework'){
  anchors();const f=pdfFacts(args[1]);
  if(!f.header||!f.trailer)throw Error('Candidate file fails PDF markers');
  console.log('LOCAL CANDIDATE FBISE SHA256 — NOT OFFICIAL AUTHENTICATION');
  console.log(f.sha256);
  console.log('Compare against an INDEPENDENTLY VERIFIED official source; no scored approval.');return;
 }
 if(args.length>=5&&args[0]==='--verify'){
  if(args[1]!=='--book'||args[3]!=='--framework')throw Error('Required --book FILE --framework FILE');
  let expected=null;
  if(args.length===7){if(args[5]!=='--framework-sha256')throw Error('Unsupported option');expected=hex(args[6]);}
  else if(args.length!==5)throw Error('Invalid number of preflight options');
  const result=verify(args[2],args[4],expected);
  console.log('V301 LOCAL PDF SOURCE PREFLIGHT — NEVER TEACHER APPROVAL');
  console.log('NBF: '+result.book);
  console.log('FBISE: '+result.framework);
  console.log('No original page text, actual official SLO wording, teacher signature, keys or owner releases checked; all 64 items UNSCORED.');return;
 }
 if(args.length===1&&args[0]==='--help'){
  console.log('--verify --book ABSOLUTE_OUTSIDE_REPO_NBF_PDF --framework ABSOLUTE_OUTSIDE_REPO_FBISE_PDF [--framework-sha256 INDEPENDENTLY_TRUSTED_HEX64]');
  console.log('--fingerprint-framework ABSOLUTE_OUTSIDE_REPO_FBISE_PDF | --self-test');return;
 }
 throw Error('Unsupported command; no scored answer, publishing, or approval option');
}
if(require.main===module){try{main(process.argv.slice(2))}catch(e){console.error('V301 SAFE FAILURE: '+e.message);process.exitCode=2;}}
module.exports={anchors,outside,pdfFacts,hex,compareSha,compare,verify};
