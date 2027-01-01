"""Exact Run 20 coherent five-path workspace presentation profile, review-only."""
import re
import json
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory

from a05a06_projector_successor_stage import (
    CONTENT_REPO, CONTENT_REPO_ID, RUNTIME, RUNTIME_PIN, sha, dump, need, exact, b64,
)
from h04_discovery_successor_stage import CHANGES as H04_CHANGES, OMITTED
from r6_workspace_run18_stage import CHANGES as R6_CHANGES
from unit1_q195_run19_stage import CHANGES as Q195_CHANGES, verify_current_raw_selection as verify_q195_raw

SCHEMA = 'psn-lab-coherent-workspace-run20-retained-v1'
PARENT = 'fd6c0d4eda9afa2a1fb109e9c0987b9dc19df391'
PARENT_CONTENT = '6860a81befd4080da271fbbcb0ee9b7cda9a3991'
PARENT_MANIFEST = '1aedab85cf74fafc7900cd995f3e598321baa590e3571f8d931dd03bb912f70d'
INVENTORY = '3abd28d5fb4d440c2a6a70dae5a8584e0a15891650c953d0f0edc505f81bce5e'
ARCHIVE = '5c99d1f6a972b28bba991879cf962e5b5fb5f582d23b43b432a83405478febc4'
PARENT_MAP = '459e0fe809f1c5a1684da961f52c674d161d21ccf619435ea2127b3dae15f691'
CANDIDATE = '6e8083fae8bd221b7be5b9ef9e44f8283adc2a0deb9895045a790e4c970b8e01'
OUTPUT_MAP = 'e1f06ca2a297343d56ead548a7e0e90b30c98090329dd11d675c011070ed1941'
RAW_CURRENT_MAP = '8d197898ae11aa4e8bd4003ffc1920ddd3dcf80a52208e03a67d7b4b625040fc'
RAW_PROJECTED_MAP = 'bfad372e61ab5c2cee61ac754d64c8020e4243839bd0ae7211058544555ce942'
SOURCE_BLOBS = {'shared/navigation.js': ('918ecbe9610241463c09eab3fa9019e638c71e29', '680259fccae71a8694e1ffb69f4001c4b5031923'), 'shared/navigation.css': ('e3ed92c7f0c1c17622fb70f0a00409e5b01027b3', 'd11ca926105f5de8fa6039e8c430547a602423ec'), 'portal/learning-hub.js': ('95d22c858a74e2c595400539db6a8d29eae96a86', '0c65419749b75f05760461e4ca9ccd2d6c5711f1'), 'build-your-physics-test.html': ('f1df74dc63867dfad8e36533fff1d3cb752dbfea', 'cfc2515f57daf3fd63f7a33fb41333e98885c857'), 'practice-engine/index.html': ('fbd33d1edec84e95e8c113b460ba9f80da0bbdc8', 'd5f4cd6b1301733a2c13705990493b4520db19eb')}
SOURCE_BYTES = {'shared/navigation.js': '13e380be94f078cb75a7a487cec4a8cd4dd28ec71f33dcc9b71310b2a2f9a781', 'shared/navigation.css': 'cdcde74fda4712c0217172f2d56a5711e5d324861bf9b65da2d4d24ff6448039', 'portal/learning-hub.js': '0bc5c16419942c26cd85d755d0b74ca40b979aa55d38db96233e884afb388bbd', 'build-your-physics-test.html': '9fa96bb114e7bc2fa8ed8f1b6bc63729013cb99a803ca5fbf914db5b40605da5', 'practice-engine/index.html': '8ffdf8a16f4e389f29b791cebc7b447794a3b7f8188611a98856a3593a6c0e5e'}
OLD_BYTES = {'shared/navigation.js': '92d1f3ee11a572f940e0c7c0e88e49fc17d947da1fd330304d6006633caca4fe', 'shared/navigation.css': '56531371bdf2bb6c5aa92af9968d71404a78b39ffaf493d43d15c0142e5c8650', 'portal/learning-hub.js': '54ec4afd39260ca8a451da87a8f064b4c2f6d1b4af6c44223c440cfb48617670', 'build-your-physics-test.html': '325e2c3e4e85d78085430276f7f341e796d4155c1179ad9e2b96c5f5d19dcb16', 'practice-engine/index.html': '544072837a24ab79bd85a04208955e530a7b503cb17bf778fe5d3d93f5c161a7'}
CHANGES = {'shared/navigation.js': '13e380be94f078cb75a7a487cec4a8cd4dd28ec71f33dcc9b71310b2a2f9a781', 'shared/navigation.css': 'cdcde74fda4712c0217172f2d56a5711e5d324861bf9b65da2d4d24ff6448039', 'portal/learning-hub.js': '0bc5c16419942c26cd85d755d0b74ca40b979aa55d38db96233e884afb388bbd', 'build-your-physics-test.html': '217bdc8f12c2dbc58233a0980007a63244eba56243c4517891b75067674231ad', 'practice-engine/index.html': 'e040143371f59bd638bad4bcb63a46eaac1e0b0908f014f1f09c5a0b6679ab3c'}
HTML_DELTA = json.loads('{"build-your-physics-test.html":[[131,131,[],["\\n","    /* Compact R6 Builder context: presentation only. */\\n","    .psn-builder-eligibility { margin:0 0 .7rem; padding:.65rem .8rem; border:1px solid #f2d8a2; border-radius:.75rem; background:#fff7e8; color:#63451e; font-size:.875rem; line-height:1.45; }\\n","    .psn-builder-support { margin:0 0 1rem; border:1px solid var(--border); border-radius:.75rem; padding-inline:.8rem; background:#fff; color:#18364f; }\\n","    .psn-builder-support > summary { cursor:pointer; font-weight:750; padding-block:.75rem; min-height:44px; }\\n","    .psn-builder-support > summary:focus-visible { outline:3px solid #49b3d1; outline-offset:3px; }\\n","    .psn-builder-support .notice { margin:.7rem 0; }\\n","    .psn-builder-support > p { margin-block:.6rem; color:var(--muted); font-size:.875rem; }\\n","    .psn-builder-eligibility a { color:#075f79; font-weight:750; display:inline; }\\n","    .psn-builder-help { margin-top:.6rem; color:var(--muted); font-size:.875rem; }\\n","    .psn-builder-help summary { min-height:44px; display:list-item; cursor:pointer; padding-block:.55rem; font-weight:700; color:#34516d; }\\n","    .psn-builder-help summary:focus-visible { outline:3px solid #49b3d1; outline-offset:3px; }\\n","    @media screen {\\n","      #psn-global-nav:not([hidden]) ~ .psn-builder-context-header .brand { display:none; }\\n","      .psn-builder-context-header .topbar-inner { padding-block:.5rem; }\\n","      .psn-builder-context-header ~ .wrap .hero { padding-block:1rem .6rem; }\\n","      .psn-builder-context-header ~ .wrap .hero h1 { margin-block:.25rem; }\\n","      #builderForm .unit-option { font-size:.875rem; min-height:44px; }\\n","      #builderForm .unit-option:focus-within { outline:2px solid #0e7490; outline-offset:-2px; }\\n","      #builderForm .unit-status { font-size:.75rem; }\\n","      #builderForm .unit-toolbar .text-button { min-height:44px; font-size:.825rem; }\\n","    }\\n","    @media screen and (max-width:600px) {\\n","      .psn-builder-context-header ~ .wrap .hero h1 { font-size:1.65rem; }\\n","      #builderForm .panel-heading { margin-bottom:.65rem; }\\n","      #builderForm .units { max-height:19rem; scroll-padding:8px; }\\n","      #builderForm .unit-option input { width:18px; height:18px; }\\n","      #builderForm select#scope { min-width:0; font-size:.875rem; padding-inline:.55rem; min-height:44px; }\\n","    }\\n"]],[135,136,["  <header class=\\"topbar\\">\\n"],["  <header class=\\"topbar psn-builder-context-header\\">\\n"]],[143,144,["      <div class=\\"eyebrow\\">Learn • Practise • Assess • Improve</div>\\n"],["      <div class=\\"eyebrow\\">Grade XI · Self-practice</div>\\n"]],[145,145,[],["      <p>Pick one or more units. In grouped practice, questions from a scenario stay together.</p>\\n","    </section>\\n","    <p class=\\"psn-builder-eligibility\\"><strong>Practice scope:</strong> Unit 6 is partial; Units 7–10 are ungraded Learn &amp; Practise only. Each selected unit must contribute eligible questions. <a href=\\"#unit7-8-study-access\\">Study links and detailed counts ↓</a></p>\\n","    <details class=\\"psn-builder-support\\"><summary>Bank coverage, Student Guide and FBISE blueprint</summary>\\n"]],[149,150,["    </section>\\n"],[]],[151,168,["    <section class=\\"panel\\" id=\\"unit7-8-study-access\\" aria-labelledby=\\"unit7-8-study-title\\" style=\\"margin-bottom:22px\\">\\n","      <div class=\\"panel-heading\\"><div class=\\"step\\">↗</div><div>\\n","        <h2 id=\\"unit7-8-study-title\\">Units 7 and 8 · Lessons and provisional MCQ Test Builder practice</h2>\\n","        <p>Public lessons and simulations remain available for Units 7 and 8. Unit 7 also offers 102 source-matched provisional MCQs (84 preserved + 18 V446 reviewed originals) in ungraded Learn &amp; Practise; Unit 8 now offers 465 independently authored provisional browser MCQs, including 184 original situation-based questions.</p>\\n","      </div></div>\\n","      <div class=\\"study-links-v236\\">\\n","        <article><h3>Unit 7 · Physics of Solids</h3><p>Three topic lessons (7.1–7.3), two simulations, and 102 provisional MCQs in the Test Builder (14 total enrichment items). Individual official FBISE question-level SLO certification and school-scored approval remain pending.</p>\\n","          <a href=\\"portal/exam-quick-access.html#unit7-unscored-study-preview\\">Browse Unit 7 lessons</a>\\n","          <a href=\\"portal/simulations.html?unit=7\\">Explore simulations</a> <a href=\\"portal/grade11-unit7-fbise-framework-guide-v312.html\\">Official SLO framework &amp; practice classification</a></article>\\n","        <article><h3>Unit 8 · Heat and Thermodynamics</h3><p>Ten unscored lessons (8.1–8.10), four simulations and 465 independently authored provisional ungraded MCQs including 184 scenario questions. Original NBF end exercises and graded tests remain held.</p>\\n","          <a href=\\"portal/exam-quick-access.html#unit8-unscored-study-preview\\">Browse Unit 8 lessons</a>\\n","          <a href=\\"portal/simulations.html?unit=8\\">Explore simulations</a> <a href=\\"build-your-physics-test.html?unit=8\\">Build an ungraded Unit 8 MCQ test</a></article>\\n","        <article><h3>Unit 9 · Waves · Bank growing</h3><p>311 original provisional ungraded MCQs, including twenty-seven complete four-question scenario groups. The 202 original guidebook source positions remain held for academic review.</p><a href=\\"portal/unit-09-learning-desk-v387.html\\">Waves Learning Desk</a> <a href=\\"build-your-physics-test.html?unit=9\\">Unit 9 MCQ practice</a> <a href=\\"build-your-physics-test.html?units=6,8,9\\">Mix Units 6 + 8 + 9</a></article>\\n","        <article><h3>Unit 10 · Electrostatics · Early access</h3><p>Topics 10.1–10.4 and Faraday cage: 78 original provisional ungraded MCQs (50 straight and seven intact four-question scenarios). Topic 10.5 ferrofluid is formative and excluded from this test bank; coverage follow-ups remain.</p><a href=\\"build-your-physics-test.html?unit=10\\">Unit 10 MCQ practice</a> <a href=\\"build-your-physics-test.html?units=9,10\\">Mix Units 9 + 10</a> <a href=\\"portal/simulations.html?unit=10\\">Explore Electrostatics simulations</a> <a href=\\"portal/unit-10-ferrofluid-v441.html\\">Ferrofluid · 10 separate formative study MCQs (not exam practice)</a></article>\\n","      </div>\\n","      <p class=\\"help\\" id=\\"unit7-8-bank-hold\\">Existing Units 1–8 offer 2,817 provisional MCQs. Unit 9 adds 311 and Unit 10 adds 78 original MCQs for a total of <strong>3,206 live questions</strong>. Earlier bank breakdown: 2,250 in Units 1–6, 102 in Unit 7 and 465 in Unit 8 (including 184 original grouped scenario questions). Unit 7 is ungraded browser self-practice only (All outcomes, no specific SLO, Unclassified). Unit 8 now offers 465 original provisional questions in Build Your Test (60 preserved + 405 reconciled Topics 8.1–8.10 originals); its 50 original NBF end exercises and 14 separate alternatives remain held.</p>\\n","    </section>\\n"],["    </details>\\n"]],[179,179,[],["            <p class=\\"help\\">Choose any combination of Units 1–10. Balanced selection includes every selected unit when enough eligible questions are available.</p>\\n","            <details class=\\"psn-builder-help\\"><summary>Unit coverage and selection advice</summary>\\n"]],[180,180,[],["            </details>\\n"]],[233,233,[],["    <section class=\\"panel\\" id=\\"unit7-8-study-access\\" aria-labelledby=\\"unit7-8-study-title\\" style=\\"margin-top:22px\\">\\n","      <div class=\\"panel-heading\\"><div class=\\"step\\">↗</div><div>\\n","        <h2 id=\\"unit7-8-study-title\\">Units 7 and 8 · Lessons and provisional MCQ Test Builder practice</h2>\\n","        <p>Public lessons and simulations remain available for Units 7 and 8. Unit 7 also offers 102 source-matched provisional MCQs (84 preserved + 18 V446 reviewed originals) in ungraded Learn &amp; Practise; Unit 8 now offers 465 independently authored provisional browser MCQs, including 184 original situation-based questions.</p>\\n","      </div></div>\\n","      <div class=\\"study-links-v236\\">\\n","        <article><h3>Unit 7 · Physics of Solids</h3><p>Three topic lessons (7.1–7.3), two simulations, and 102 provisional MCQs in the Test Builder (14 total enrichment items). Individual official FBISE question-level SLO certification and school-scored approval remain pending.</p>\\n","          <a href=\\"portal/exam-quick-access.html#unit7-unscored-study-preview\\">Browse Unit 7 lessons</a>\\n","          <a href=\\"portal/simulations.html?unit=7\\">Explore simulations</a> <a href=\\"portal/grade11-unit7-fbise-framework-guide-v312.html\\">Official SLO framework &amp; practice classification</a></article>\\n","        <article><h3>Unit 8 · Heat and Thermodynamics</h3><p>Ten unscored lessons (8.1–8.10), four simulations and 465 independently authored provisional ungraded MCQs including 184 scenario questions. Original NBF end exercises and graded tests remain held.</p>\\n","          <a href=\\"portal/exam-quick-access.html#unit8-unscored-study-preview\\">Browse Unit 8 lessons</a>\\n","          <a href=\\"portal/simulations.html?unit=8\\">Explore simulations</a> <a href=\\"build-your-physics-test.html?unit=8\\">Build an ungraded Unit 8 MCQ test</a></article>\\n","        <article><h3>Unit 9 · Waves · Bank growing</h3><p>311 original provisional ungraded MCQs, including twenty-seven complete four-question scenario groups. The 202 original guidebook source positions remain held for academic review.</p><a href=\\"portal/unit-09-learning-desk-v387.html\\">Waves Learning Desk</a> <a href=\\"build-your-physics-test.html?unit=9\\">Unit 9 MCQ practice</a> <a href=\\"build-your-physics-test.html?units=6,8,9\\">Mix Units 6 + 8 + 9</a></article>\\n","        <article><h3>Unit 10 · Electrostatics · Early access</h3><p>Topics 10.1–10.4 and Faraday cage: 78 original provisional ungraded MCQs (50 straight and seven intact four-question scenarios). Topic 10.5 ferrofluid is formative and excluded from this test bank; coverage follow-ups remain.</p><a href=\\"build-your-physics-test.html?unit=10\\">Unit 10 MCQ practice</a> <a href=\\"build-your-physics-test.html?units=9,10\\">Mix Units 9 + 10</a> <a href=\\"portal/simulations.html?unit=10\\">Explore Electrostatics simulations</a> <a href=\\"portal/unit-10-ferrofluid-v441.html\\">Ferrofluid · 10 separate formative study MCQs (not exam practice)</a></article>\\n","      </div>\\n","      <p class=\\"help\\" id=\\"unit7-8-bank-hold\\">Existing Units 1–8 offer 2,817 provisional MCQs. Unit 9 adds 311 and Unit 10 adds 78 original MCQs for a total of <strong>3,206 live questions</strong>. Earlier bank breakdown: 2,250 in Units 1–6, 102 in Unit 7 and 465 in Unit 8 (including 184 original grouped scenario questions). Unit 7 is ungraded browser self-practice only (All outcomes, no specific SLO, Unclassified). Unit 8 now offers 465 original provisional questions in Build Your Test (60 preserved + 405 reconciled Topics 8.1–8.10 originals); its 50 original NBF end exercises and 14 separate alternatives remain held.</p>\\n","    </section>\\n"]]],"practice-engine/index.html":[[25,25,[],["\\n","/* Compact R6 Practice context: keep the original pilotNotice element for guard-owned text updates. */\\n","#pilotNotice > .psn-practice-short { margin:0; font-weight:700; }\\n","#pilotNotice > details > summary { cursor:pointer; color:#6f531f; font-weight:700; min-height:44px; padding-block:.65rem; }\\n","#pilotNotice > details > summary:focus-visible { outline:3px solid #3aaad0; outline-offset:3px; }\\n","#pilotNotice > details > p { margin:.2rem 0 .25rem; }\\n","@media screen {\\n","  #psn-global-nav:not([hidden]) ~ .psn-practice-context-header .brand { display:none; }\\n","  .psn-practice-context-header .top-inner { padding-block:.35rem; justify-content:flex-start; gap:.5rem 1rem; }\\n","  .psn-practice-context-header .top-inner > a { min-height:44px; display:flex; align-items:center; margin:0!important; }\\n","  .psn-practice-context-header ~ .wrap { margin-top:1rem; }\\n","}\\n","@media screen and (max-width:590px) {\\n","  .psn-practice-context-header .top-inner > a { font-size:.875rem; }\\n","  .psn-practice-context-header ~ .wrap h1 { margin-block:.25rem .6rem; }\\n","}\\n","\\n"]],[32,33,["<header class=\\"top\\"><div class=\\"top-inner\\"><div class=\\"brand\\"><img class=\\"logo\\" src=\\"../portal/assets/physics-with-sir-najam-official-logo.png\\" alt=\\"Physics with Sir Najam official logo\\"><div><strong>Physics with Sir Najam</strong><small>Interactive Physics Practice &amp; Assessment</small></div></div><a href=\\"../build-your-physics-test.html\\">← Back to Test Builder</a> <a href=\\"../portal/\\" style=\\"margin-left:12px\\">My Dashboard ↗</a></div></header>\\n"],["<header class=\\"top psn-practice-context-header\\"><div class=\\"top-inner\\"><div class=\\"brand\\"><img class=\\"logo\\" src=\\"../portal/assets/physics-with-sir-najam-official-logo.png\\" alt=\\"Physics with Sir Najam official logo\\"><div><strong>Physics with Sir Najam</strong><small>Interactive Physics Practice &amp; Assessment</small></div></div><a href=\\"../build-your-physics-test.html\\">← Back to Test Builder</a> <a href=\\"../portal/\\" style=\\"margin-left:12px\\">My Dashboard ↗</a></div></header>\\n"]],[36,37,["<div class=\\"notice\\" id=\\"pilotNotice\\"><strong>Practice pilot:</strong> Select Units 1–5, partial Unit 6 Topics 6.1–6.7, 102 provisional Unit 7 questions, 465 independent Unit 8 questions, 311 independent original Waves Unit 9 questions (108 questions in twenty-seven linked scenarios), and/or 78 independent original Electrostatics Unit 10 questions (Topics 10.1–10.4 and Faraday cage; twenty-eight questions in seven linked scenarios) through the Test Builder. Units 7–10 are available only in ungraded Learn &amp; Practise with All outcomes, Unclassified cognitive level, and no specific SLO filter. Each selected unit contributes original public source MCQs and complete scenario context. Use the Test Builder to choose ordinary randomized questions, intact mixed sets, or scenario-only practice. The banks are still undergoing independent scientific and SLO review and are <strong>not</strong> certified FBISE mock examinations. Units 7–10 have no independently certified individual SLOs or cognitive levels; its provisional source keys provide immediate learning feedback only. Cloud saving is currently available only for a single Unit 1 or 2 test; any session containing Units 7–10 stays browser-only and cannot be uploaded to My Physics Progress. It may be printed locally. Scores are calculated in your browser, not by a trusted examination server.</div>\\n"],["<div class=\\"notice\\" id=\\"pilotNotice\\"><p class=\\"psn-practice-short\\">Ungraded self-practice. Mixed-unit practice is not saved to your account.</p><details><summary>Practice eligibility, feedback and saving</summary><p><strong>Practice pilot:</strong> Select Units 1–5, partial Unit 6 Topics 6.1–6.7, 102 provisional Unit 7 questions, 465 independent Unit 8 questions, 311 independent original Waves Unit 9 questions (108 questions in twenty-seven linked scenarios), and/or 78 independent original Electrostatics Unit 10 questions (Topics 10.1–10.4 and Faraday cage; twenty-eight questions in seven linked scenarios) through the Test Builder. Units 7–10 are available only in ungraded Learn &amp; Practise with All outcomes, Unclassified cognitive level, and no specific SLO filter. Each selected unit contributes original public source MCQs and complete scenario context. Use the Test Builder to choose ordinary randomized questions, intact mixed sets, or scenario-only practice. The banks are still undergoing independent scientific and SLO review and are <strong>not</strong> certified FBISE mock examinations. Units 7–10 have no independently certified individual SLOs or cognitive levels; its provisional source keys provide immediate learning feedback only. Cloud saving is currently available only for a single Unit 1 or 2 test; any session containing Units 7–10 stays browser-only and cannot be uploaded to My Physics Progress. It may be printed locally. Scores are calculated in your browser, not by a trusted examination server.</p></details></div>\\n"]]]}')

def verify_current_raw_selection(included):
    need(isinstance(included, dict) and len(included) == 403 and sha(dump(included)) == RAW_CURRENT_MAP,
         "Wrong exact workspace selected source map")
    before = dict(included)
    for path, (old, new) in SOURCE_BLOBS.items():
        need(included.get(path) == new, "Wrong exact reviewed source blob: " + path)
        before[path] = old
    _, omitted = verify_q195_raw(before)
    need(omitted == set(OMITTED) and len(omitted) == 7, "Wrong dormant source exclusions")
    projected = {path: blob for path, blob in included.items() if path not in omitted}
    need(len(projected) == 396 and sha(dump(projected)) == RAW_PROJECTED_MAP, "Wrong filtered source map")
    return projected, omitted

def verify_projected_raw_selection(included):
    need(not set(OMITTED) & included.keys(), "Dormant source escaped workspace profile exclusion")
    selected, _ = verify_current_raw_selection({**included, **OMITTED})
    need(selected == included, "Wrong exact filtered workspace source map")

def expected_map(old):
    need(isinstance(old, dict) and len(old) == 460 and sha(dump(old)) == PARENT_MAP
         and old.get(RUNTIME) == RUNTIME_PIN
         and all(old.get(path) == pin for path, pin in {**H04_CHANGES, **R6_CHANGES, **Q195_CHANGES, **OLD_BYTES}.items()),
         "Wrong exact Run20 predecessor map")
    output = {**old, **CHANGES}
    need(len(output) == 460 and sha(dump(output)) == OUTPUT_MAP
         and set(p for p in old if old[p] != output[p]) == set(CHANGES), "Wrong five-path workspace output map")
    return output

def transform_html(path, data):
    need(path in HTML_DELTA and sha(data) == OLD_BYTES[path], "Wrong authenticated parent HTML")
    lines = data.decode("utf-8").splitlines(True)
    for start,end,before,after in reversed(HTML_DELTA[path]):
        need(lines[start:end] == before, "Wrong exact presentation anchor")
        lines[start:end] = after
    result = "".join(lines).encode("utf-8")
    need(sha(result) == CHANGES[path], "Wrong reviewed composed HTML")
    return result

def derive(site, final_paths, old, retained):
    expected = expected_map(old)
    raw = set(final_paths)
    need(len(raw) == 398 and raw <= set(old) and set(CHANGES) <= raw, "Wrong exact raw paths")
    for path,pin in SOURCE_BYTES.items():
        need(sha((site / path).read_bytes()) == pin, "Wrong reviewed raw source bytes: " + path)
    # Preserve Q195 as ordinary Git-selected bank and both dormant HTML boundaries.
    for p,pin in Q195_CHANGES.items():
        need(sha((site / p).read_bytes()) == pin, "Wrong retained Q195 bank bytes")
    source_changes = set(CHANGES) - set(HTML_DELTA)
    wanted = {p: pin for p, pin in old.items() if p not in source_changes
              and (p in HTML_DELTA or p not in raw or sha((site / p).read_bytes()) != pin)}
    need(set(HTML_DELTA) <= wanted.keys() and RUNTIME in wanted, "Missing authenticated parent HTML or registry")
    need(not set(Q195_CHANGES) & wanted.keys(), "Q195 bank may not be overridden")
    exact(retained, wanted)
    output = {}
    for path,pin in wanted.items():
        value = b64(retained[path], 1024 * 1024)
        need(sha(value) == pin, "Wrong authenticated retained Run20 bytes: " + path)
        output[path] = transform_html(path,value) if path in HTML_DELTA else value
    need({p: sha(output[p]) if p in output else sha((site / p).read_bytes()) for p in expected} == expected,
         "Output escaped exact workspace map")
    return output, set(expected) - raw

def authenticate_parent(repo, source, parent):
    exact(parent, {"inventory", "manifest", "signature", "contentCommit"})
    raw = b64(parent["inventory"], 512 * 1024)
    need(sha(raw) == INVENTORY, "Wrong independently verified Run20 inventory")
    from compose import decode
    from content_repository import validate_policy, verified_manifest
    from signin_successor_stage import read_at
    inv = decode(raw)
    need(inv["commit"] == PARENT and inv["archive"]["sha256"] == ARCHIVE,
         "Wrong exact Run20 source archive")
    expected_map(inv["files"])
    manifest = b64(parent["manifest"], 4096)
    signature = b64(parent["signature"], 64)
    need(parent["contentCommit"] == PARENT_CONTENT and sha(manifest) == PARENT_MANIFEST,
         "Wrong retained Run20 transport")
    key = read_at(repo, source, "cumulative-trusted.pem")
    policy = read_at(repo, source, "cumulative-policy.json")
    with TemporaryDirectory() as td:
        work = Path(td)
        pub = work / "trusted.pem"; policy_path = work / "policy.json"
        pub.write_bytes(key); policy_path.write_bytes(policy)
        revoked = validate_policy(policy_path, CONTENT_REPO, CONTENT_REPO_ID, PARENT_CONTENT, pub)
        need(PARENT_MANIFEST not in revoked, "Historical Run20 transport manifest revoked")
        m = verified_manifest(lambda n, _: {"release.json":manifest, "release.sig":signature}[n],
                              work, pub, PARENT)
    need(m["inventory_sha256"] == INVENTORY and m["inputs"] == {
        "unit1.json":inv["content_pins"]["unit1_projection_sha256"],
        "unit5.json":inv["content_pins"]["unit5_feedback_sha256"],
        "expansion.json":inv["content_pins"]["laboratory_expansion_sha256"]},
        "Run20 manifest does not bind inputs and inventory")
    return inv["files"], sha(manifest)

def owner_statement(source, unit1_pin, manifest_pin, old):
    output = expected_map(old)
    need(isinstance(source, str) and re.fullmatch(r"[0-9a-f]{40}", source)
         and source != PARENT and isinstance(unit1_pin, str)
         and re.fullmatch(r"[0-9a-f]{64}", unit1_pin) and manifest_pin == PARENT_MANIFEST,
         "Wrong exact fresh owner statement inputs")
    return dict(schema="psn-owner-exact-release-decision-v1", decision="approve_exact_release",
        repository="physicswithsirnajam/physics-vector-explorer", profile=SCHEMA, reviewSource=source,
        reviewedPredecessorSource=PARENT, releaseSource=source, parentReleaseSource=PARENT,
        parentInventorySha256=INVENTORY, parentTransportManifestSha256=manifest_pin,
        parentPrivateContentCommit=PARENT_CONTENT, unit1ProjectionSha256=unit1_pin,
        intent="coherent_workspace_navigation_builder_engine_presentation_only",
        approvedChangedAssets=CHANGES, assetSha256=output, expectedPublicArchiveSha256=CANDIDATE)

def approved_overlay(*, repo, source_tree, site, source, packet, transport_pin,
                     staged_unit1, unit1_pin, register, final_paths, included):
    from compose import BANK, FEEDBACK, CUMULATIVE_EXPANSION_LIMIT, decode
    from unit6_stage import list_records
    from signin_shell_gate import verify_html
    need(type(packet) is bytes and 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT
         and sha(packet) == transport_pin, "Wrong signed expansion transport")
    data = decode(packet)
    exact(data, {"schema", "revision", "predecessor", "retained", "proof"})
    need(data["schema"] == SCHEMA and data["revision"] == source and source != PARENT,
         "Wrong exact workspace successor revision")
    verify_projected_raw_selection(included)
    need(set(final_paths) == set(included) | {BANK + name for name in FEEDBACK},
         "Wrong exact selected source and feedback paths")
    old, mp = authenticate_parent(repo, source, data["predecessor"])
    output, additions = derive(site, final_paths, old, data["retained"])
    records = list_records(output[RUNTIME])
    need(sha(output[RUNTIME]) == RUNTIME_PIN and len(records) == len({r["id"] for r in records}) == 112,
         "Wrong retained Laboratory registry")
    shell = output.get("portal/index.html") or (site / "portal/index.html").read_bytes()
    need(sha(shell) == old["portal/index.html"], "Sign-in shell changed"); verify_html(shell)
    script = """const fs=require('node:fs'),[reader,input,rev,pin]=process.argv.slice(1);process.stdout.write(JSON.stringify(require(reader).readApprovedProjection(fs.readFileSync(input),rev,pin)));"""
    projection = subprocess.check_output(["node", "-e", script,
        str(source_tree / "local-dev/math-foundation/interface/release-overlay.cjs"),
        str(staged_unit1), source, unit1_pin], timeout=10)
    need(len(decode(projection)) == 15 and decode(projection) == records[:15],
         "Changed authorized Unit1 projection")
    statement = owner_statement(source, unit1_pin, mp, old)
    code = """const fs=require('node:fs'),a=require(process.argv[1]),x=JSON.parse(fs.readFileSync(0,'utf8'));require('node:assert/strict').deepEqual(x.proof?.statement,x.expected);a.requireProductionOwnerProof(x.proof,x.expected.releaseSource);"""
    verifier = source_tree / "local-dev/math-foundation/unit5-successor/owner-proof.cjs"
    result = subprocess.run(["node", "-e", code, str(verifier)],
        input=dump({"expected":statement,"proof":data["proof"]}), capture_output=True, timeout=20)
    need(result.returncode == 0, "Fresh independent exact owner approval required for workspace successor")
    return output, additions
