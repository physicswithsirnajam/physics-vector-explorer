#!/usr/bin/env node
'use strict';
// Generate an OFFLINE reviewable HTML quiz outside the published repository.
// The 30 source-matched MCQs remain inactive, provisional, and unapproved.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..');
const BANK_PATH = path.join(ROOT, 'question-bank/grade-11/unit-07-v303-first30-staged-review.json');
const AUDIT_PATH = path.join(ROOT, 'quality/unit07/unit07-v303-first30-original-mcq-provenance-and-science-holds.json');
const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
function validate(bank, audit) {
  assert.equal(bank.unit, 7);
  assert.equal(bank.status, 'STAGED-NOT-PUBLISHED');
  assert.equal(bank.publicSelfPractice, false);
  assert.equal(bank.ownerPublicSelfPracticePermission, false);
  assert.equal(bank.questionBankUnit7CentralAdapterConnected, false);
  assert.equal(bank.studentAvailableMcqCount, 0);
  assert.equal(bank.studentScoredReleaseCount, 0);
  assert.equal(bank.questions.length, 30);
  assert.equal(new Set(bank.questions.map(q => q.id)).size, 30);
  assert.equal(audit.baseline.ownerStudentSelfPracticeReleased, 0);
  assert.equal(audit.baseline.ownerSchoolScoredReleased, 0);
  assert.equal(audit.protected.noUnapprovedStudentTestBuilderBankImport, true);
  for (const topic of ['7.1', '7.2', '7.3']) {
    assert.equal(bank.questions.filter(q => q.topic.startsWith(topic)).length, 10);
  }
  for (const q of bank.questions) {
    assert.equal(q.active, false);
    assert.equal(q.boardEligible, false);
    assert.equal(q.schoolScoredEligible, false);
    assert.deepEqual(q.sloCodes, []);
    assert.equal(q.cognitiveLevel, 'Unspecified');
    assert.deepEqual(q.options.map(o => o.id), ['A','B','C','D']);
    assert.ok(q.options.some(o => o.id === q.correctOptionId));
    assert.ok(q.explanation && q.explanation.length > 15);
    assert.equal(q.source.officialItemLevelCertified, false);
  }
}
function render(bank, audit) {
  validate(bank, audit);
  const topics = ['7.1','7.2','7.3'].map(prefix => bank.questions.filter(q => q.topic.startsWith(prefix)));
  const interleaved = Array.from({length: 10}, (_, i) => topics.map(group => group[i])).flat();
  const cards = interleaved.map((q, i) => {
    const prefix = q.topic.slice(0,3);
    const options = q.options.map(o => '<label class="option"><input type="radio" name="answer-' + i + '" value="' + escapeHtml(o.id) + '"><span><b>' + escapeHtml(o.id) + '.</b> ' + escapeHtml(o.text) + '</span></label>').join('');
    return '<article class="mcq" data-question-id="' + escapeHtml(q.id) + '" data-topic="' + prefix + '" data-answer="' + escapeHtml(q.correctOptionId) + '">' +
      '<div class="meta">Topic ' + escapeHtml(prefix) + ' · Original question ' + escapeHtml(q.sourceQuestionNumber) + ' · ' + escapeHtml(q.id) + '</div>' +
      '<h2>Question ' + (i+1) + '. ' + escapeHtml(q.stem) + '</h2>' +
      '<fieldset><legend class="visually-hidden">Select one answer</legend>' + options + '</fieldset>' +
      '<button type="button" class="check">Check source answer</button>' +
      '<p class="feedback" role="status" aria-live="polite"></p>' +
      '<p class="key" hidden><strong>Original source key: ' + escapeHtml(q.correctOptionId) + '</strong> · ' + escapeHtml(q.explanation) + '</p></article>';
  }).join('\n');
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>Unit 7 · Local Teacher MCQ Preview (30) · Physics with Sir Najam</title>' +
    '<style>' +
    '*,*::before,*::after{box-sizing:border-box}body{margin:0;background:#f5f7fa;color:#16253a;font:16px/1.55 system-ui,Segoe UI,Arial,sans-serif}' +
    'header{background:#102541;color:#fff;padding:24px max(20px,calc((100vw - 1000px)/2))}header h1{font-size:clamp(1.4rem,3vw,2rem);margin:.1em 0}header p{margin:0;color:#d3e0ee}' +
    'main{max-width:1040px;margin:auto;padding:20px}.warning{border-left:5px solid #b45b0b;background:#fff7e6;padding:12px 16px;font-weight:650;border-radius:6px}' +
    '.controls{display:flex;gap:12px;flex-wrap:wrap;align-items:end;background:#fff;padding:16px;border:1px solid #dce3ed;border-radius:12px;margin:20px 0}' +
    '.controls label{display:flex;flex-direction:column;gap:5px;font-weight:600}select,button{font:inherit;min-height:42px;padding:7px 12px;border-radius:7px}' +
    'select{min-width:160px;border:1px solid #8394aa;background:#fff}button{background:#183e71;color:#fff;border:0;cursor:pointer;font-weight:650}button:hover,button:focus-visible{background:#0c2e56}' +
    '.mcq{background:#fff;border:1px solid #dce3ed;border-radius:12px;padding:18px 20px;margin:16px 0;break-inside:avoid}' +
    '.meta{font-size:.86rem;font-weight:650;color:#49637f}.mcq h2{font-size:1.15rem;margin:9px 0 13px;line-height:1.45}' +
    'fieldset{border:0;padding:0;margin:0 0 14px}.option{display:flex;gap:12px;align-items:start;padding:9px 10px;border:1px solid #e0e6ef;border-radius:8px;margin:7px 0;cursor:pointer}' +
    '.option:has(input:checked){background:#eaf3ff;border-color:#3467ae}.option input{margin-top:6px;flex:none;accent-color:#173f76}' +
    '.feedback{font-weight:650;margin:8px 0 0}.key{background:#e9f4eb;padding:10px;border-radius:7px;margin:9px 0 0}' +
    '[hidden]{display:none!important}.visually-hidden{position:absolute!important;height:1px;width:1px;overflow:hidden;clip:rect(1px,1px,1px,1px);white-space:nowrap}' +
    'footer{max-width:1040px;margin:0 auto 25px;padding:0 20px;color:#445a70}@media print{header{background:#fff;color:#000;padding:0}.controls,.warning,button,.feedback,footer{display:none!important}.mcq{border:1px solid #999}}' +
    '</style></head><body>' +
    '<header><h1>Physics with Sir Najam · Unit 7</h1><p>30 source-matched MCQs · working local teacher preview</p></header>' +
    '<main><div class="warning">REVIEW ONLY · NOT PUBLISHED FOR STUDENTS · The source keys and individual SLO/cognitive classifications are not independently teacher-certified. Not an FBISE assessment or school-graded test. No results are saved.</div>' +
    '<div class="controls"><label for="topic">Topic<select id="topic"><option value="all">All three topics</option><option value="7.1">7.1 Classification of Solids</option><option value="7.2">7.2 Deformation in Solids</option><option value="7.3">7.3 Elastic Potential Energy</option></select></label>' +
    '<label for="limit">Questions to display<select id="limit"><option>4</option><option selected>10</option><option>20</option><option>30</option></select></label>' +
    '<p><strong><span id="shown">30</span> questions shown</strong><br><small>Preview only · all 30 are included offline</small></p></div>' + cards + '</main>' +
    '<footer>Original author keys shown only after checking an answer. This local preview never sends data, saves results, or changes the live Test Builder.</footer>' +
    '<script>(function(){"use strict";const cards=[...document.querySelectorAll(".mcq")];' +
    'const topic=document.getElementById("topic"),limit=document.getElementById("limit"),shown=document.getElementById("shown");' +
    'function refresh(){let n=0;for(const card of cards){const matches=topic.value==="all"||card.dataset.topic===topic.value;' +
    'const visible=matches&&n<Number(limit.value);card.hidden=!visible;if(visible)n++}shown.textContent=String(n)}' +
    'topic.addEventListener("change",refresh);limit.addEventListener("change",refresh);' +
    'document.addEventListener("click",event=>{const button=event.target.closest("button.check");if(!button)return;' +
    'const card=button.closest(".mcq"),chosen=card.querySelector("input[type=radio]:checked"),feedback=card.querySelector(".feedback");' +
    'if(!chosen){feedback.textContent="Please select one answer first.";return}' +
    'feedback.textContent=chosen.value===card.dataset.answer?"Matches the original source key (provisional).":"Does not match the original source key (provisional).";' +
    'card.querySelector(".key").hidden=false});refresh()})();</script></body></html>\n';
}
function main(args) {
  if (args.length !== 2 || args[0] !== '--output') throw new Error('Usage: node scripts/grade11_unit07_v304_local_teacher_preview.cjs --output /ABSOLUTE/OUTSIDE/REPOSITORY/preview.html');
  const target = args[1];
  if (!path.isAbsolute(target)) throw new Error('Output must be an absolute path.');
  const directory = fs.realpathSync(path.dirname(target));
  if (directory === ROOT || directory.startsWith(ROOT + path.sep)) throw new Error('Never write teacher-preview HTML inside repository / deployed site.');
  if (fs.existsSync(target)) throw new Error('Output already exists: choose a fresh path.');
  const bank = JSON.parse(fs.readFileSync(BANK_PATH, 'utf8'));
  const audit = JSON.parse(fs.readFileSync(AUDIT_PATH, 'utf8'));
  const html = render(bank, audit);
  fs.writeFileSync(target, html, {flag:'wx', mode:0o600});
  process.stdout.write('Created offline teacher preview: ' + target + '\n');
}
if (require.main === module) {try {main(process.argv.slice(2))} catch (error) {console.error('V304 HOLD: ' + error.message);process.exitCode=1}}
module.exports = {render, validate};
