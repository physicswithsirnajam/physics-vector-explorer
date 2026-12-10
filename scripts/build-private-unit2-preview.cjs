'use strict';

/* Run against a private copy of a verified Unit 1 site, outside the checkout. */
const fs = require('node:fs');
const path = require('node:path');
const {assembleOverlay, readApprovedProjection, readPrivateReview} =
  require('../local-dev/math-foundation/interface/release-overlay.cjs');

const [draft, draftDigest, approved, revision, approvedDigest, baseline, destination, additionalDraft, additionalDigest] = process.argv.slice(2);
if (!destination) throw Error('Supply the draft and its SHA-256, the approved Unit 1 envelope, its revision and SHA-256, the existing staged site and a new private destination.');
const root = path.resolve(__dirname, '..');
const output = path.join(fs.realpathSync(path.dirname(destination)), path.basename(destination));
const relative = path.relative(root, output);
if (!relative || (!relative.startsWith('..' + path.sep) && relative !== '..')) {
  throw Error('The private preview must stay outside the source checkout.');
}
const review = readPrivateReview(fs.readFileSync(draft), draftDigest);
const expansion = [review];
if (additionalDraft) expansion.push(readPrivateReview(fs.readFileSync(additionalDraft), additionalDigest));
if (new Set(expansion.map(entry => entry.unit.number)).size !== expansion.length) throw Error('Duplicate review unit.');
const unit1 = readApprovedProjection(fs.readFileSync(approved), revision, approvedDigest);
if (unit1.length !== 15) throw Error('The verified Unit 1 baseline must contain all 15 activities.');
if (fs.readdirSync(baseline,{recursive:true,withFileTypes:true}).some(entry => entry.isSymbolicLink())) {
  throw Error('The verified baseline must contain only regular files and directories.');
}
const overlay = assembleOverlay(unit1, name => fs.readFileSync(path.join(root, name),'utf8'), expansion, {
  privateReview:true,
  reviewBase:name => fs.readFileSync(path.join(baseline, name),'utf8')
});
process.umask(0o077);
fs.mkdirSync(output, {mode:0o700});
fs.cpSync(baseline, output, {recursive:true, verbatimSymlinks:true});
for (const [name, contents] of overlay) {
  const file = path.join(output,name);
  fs.mkdirSync(path.dirname(file),{recursive:true});
  const parent = fs.realpathSync(path.dirname(file));
  if ((parent !== output && !parent.startsWith(output + path.sep)) ||
      (fs.existsSync(file) && !fs.lstatSync(file).isFile())) throw Error('Unexpected preview destination.');
  fs.writeFileSync(file,contents);
}
console.log('Private preview prepared for loopback only. Held records:', expansion.map(entry => entry.records.length).join(' + '));
