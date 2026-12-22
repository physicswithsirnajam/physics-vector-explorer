import collections as c
from pathlib import Path
import hashlib as h, json, re, unicodedata as ud, difflib, sys
root=Path(sys.argv[1]); w=root.parent/'audits'; base=root.parents[1]
sha=lambda p:h.sha256(p.read_bytes()).hexdigest()
def find(name,pin):
 p,=base.glob('library-read-*/'+name)
 assert sha(p)==pin, (p,sha(p))
 return p
v447=find('V447_Unit7_Original_Scenario_Draft.json','e2bfe6273ce15d310f18a3b65e2ef98914e9b1826cabe49e40b75f0b7a8f9b82')
ledger=json.loads((root/'quality/master-progress/v447-u7-shared-scenario-draft-and-hold-ledger.json').read_text())
v445=json.loads((root/'quality/master-progress/v445-u7-remaining156-source-dispositions.json').read_text())['privatePacket']
r445=find(v445['keylessFullDispositionFilename'],v445['keylessFullDispositionSha256'])
p445=find(v445['filename'],v445['sha256'])
guide=find('unit 7 (Guide Book) physics 11.pdf','b22c2cd425a9d08aac9d2ee59e92e33dada7d77f8700d08912d1dd237c16dc2a')
framework=find('11_Physics_HSSC_I_model_paper_50_percent(20261129-091605).pdf','b32750bffe85fb1515ab88c97def4bea78a3a5993294bb20c47d266521c05950')
manifest=json.loads(r445.read_text())['source_manifests']
originals={}
for topic, pin in manifest.items():
 p=find(pin['name'],pin['sha256'])
 items=json.loads(p.read_text())['items']
 assert len(items)==80 and {x['topic'] for x in items}=={topic}
 for x in items:
  assert x['id'] not in originals
  originals[x['id']]=x
retained={x['id']:x for x in ledger['retainedIdentities']}
assert len(retained)==138 and retained.keys()<=originals.keys()
live=set(originals)-retained.keys()
paths=['v306-public-practice-release','v312-additional12-browser-practice-release','v318-additional12-provisional-browser-release','v444-30-recovered-original-provisional-ungraded','v446-18-reviewed-original-provisional-ungraded']
runtime=set()
for suffix in paths:
 p=root.parent/'run14/public-root/question-bank/grade-11'/f'unit-07-{suffix}.json'
 raw=json.loads(p.read_text())
 for id in raw.get('sourceIds') or [x.get('id') for x in raw['questions']]:
  assert id not in runtime
  runtime.add(id)
assert live==runtime, [len(live),len(runtime),list(live-runtime)[:8],list(runtime-live)[:8]]
def tokens(s):
 return re.findall(r'[a-z0-9]+',ud.normalize('NFKD',s.casefold()))
def strip(s):
 return ' '.join(tokens(s))
def shingles(s,n=5):
 t=tokens(s)
 return {' '.join(t[i:i+n]) for i in range(len(t)-n+1)}
spreads=sorted((w/'phase-guide').glob('spread-*.txt'));assert len(spreads)==19
texts={p.stem:p.read_text(errors='replace') for p in spreads}
assert all(len(tokens(t))>200 for t in texts.values())
data=json.loads(v447.read_text())
manual={
1:('related_variant','B-22 direct narrow','U','Order within grains already tested. Same stimulus cues Q003.',[2,3,4,16]),
2:('related_variant','B-22 direct narrow','U','Different response on named axes supports measured anisotropy only; no general claim.',[2,4,14]),
3:('practice_transfer_only','B-22 direct narrow','U','Counterexample reasoning is useful; Q001 helps classify Q. Equal readings do not prove isotropy.',[2,4,16]),
4:('related_variant','B-22 direct narrow','U','Local order can coexist with no long-range periodicity. Scope not all polymers or glass physics.',[2,3,4,16]),
5:('related_variant','B-24 direct','A','Independent answer from shared givens; simple tensile force/area and unit handling.',[5,6,7,17]),
6:('related_variant','B-24 direct','A','Independent answer from shared givens; use delta L/L0 and dimensionless strain.',[5,6,7,16,17]),
7:('practice_transfer_only','B-24 direct','A','Use equal stress directly and inverse strain ratio; Q005 and Q006 cue operands but are not prerequisites.',[5,6,7,16,17]),
8:('practice_transfer_only','B-25 partial','U','Same-wire repeated readings under fixed conditions are one experiment step, not a full modulus procedure.',[8,9,10,17]),
9:('supporting_no_direct_code','B-28 contextual only','A','Finding k as the initial slope does not determine stored energy or Young modulus.',[11,12,13,17]),
10:('related_variant','B-27 direct','A','Triangular area up to the proportional endpoint; 1/2 Fx is valid only for this linear segment.',[11,12,13,17]),
11:('practice_transfer_only','B-27 direct','A','Trapezoid-only calculation not the final triangle from origin. Supports piecewise graph interpretation.',[11,12,13,17]),
12:('practice_transfer_only','B-27 qualified; B-28 not direct','A','Sum under same ideal load/unload path. Isolated proportionality formula does not extend to nonlinear segment; Q010 and Q011 give the component areas.',[11,12,13,17,18,19]),
}
audit=[]
for i,q in enumerate(data['questions'],1):
 st=q['stem']; group=q['stimulusText']; st0=strip(st)
 exact=[k for k,o in originals.items() if strip(o['question'])==st0]
 ranked=sorted(((difflib.SequenceMatcher(a=tokens(st),b=tokens(o['question']),autojunk=False).ratio(),k)
               for k,o in originals.items() if o['topic']==str(q['topic'])),reverse=True)[:3]
 sg=shingles(st)|shingles(group)
 overlap={k:len(sg & shingles(v)) for k,v in texts.items()}
 verdict,scope,cog,note,pages=manual[i]
 audit.append({'id':q['id'],'topic':q['topic'],'scope':scope,'cognitive':cog,'credit':verdict,
  'review':note,'exact_original_stem_matches':exact,
  'most_similar_original_stems':[{'id':k,'score':round(n,3),'retained':k in retained} for n,k in ranked],
  'guide_spreads_reviewed':pages,'ocr_five_word_matches':{k:n for k,n in overlap.items() if n}})
 q['targetCreditRecommendation']='Private practice only: '+verdict+'; no new distinct-demand credit.'
 q['source']['guidebookExactComparison']='Exact scan retrieved; OCR of 19/19 spreads plus concept review. Relevant scope and limitations in private QC register.'
 q['source']['frameworkCandidateSlo']=q['source']['frameworkCandidateSlo'] if i!=9 else None
 if i==9:
  q['sloCodes']=[]
  q['assessmentClassification']='supporting-practice-private-draft'
 if i in (8,12):
  q['assessmentClassification']='qualified-practice-private-draft'
 q['source']['mappingQualification']=scope
 q['source']['assessmentQualityNote']=note
 q['source']['scenarioIndependence']='Uses the shared givens; does not require an earlier answer. Keep feedback at group end if ever reviewed for assessment; cross-item cues reported separately.'
data['bankId']+='-R1-private'
data['sourceReview']['guidebookExactScanReopened']=True
data['sourceReview']['framework']='Exact owner-supplied HSSC-I framework pp.4–5 verified. Mapping qualifications in source records; no certification.'
data['sourceReview']['duplicateReview']='All 240 original stems and V445 retained ID partition checked. OCR and conceptual comparison to 19 publisher spreads; OCR is not rights or paraphrase clearance. No credit or count change.'
receipt={'baseline':'01cd8594d712e65b010a24f0bd41a4506e740761','scope':'private, no publication or credit',
 'guidesha256':sha(guide),'frameworksha256':sha(framework),'ledger_input_sha256':sha(r445),'candidate_review_input_sha256':sha(p445),'v447sha256':sha(v447),
 'manifest_sha256':{t:x['sha256'] for t,x in manifest.items()},'live_verified':len(live),'retained_verified':len(retained),'prior_exact_originals':len(originals),'guide_ocr_spreads':len(spreads),
 'near_match_limit':'Token and n-gram ranking are screening, not semantic equivalence or proof of rights.',
 'board_or_school_certified':False,'credit_added':0,'runtime_added':0,'items':audit}
(w/'V447_R1_Private_Scenario_Review.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
(w/'V447_R1_Keyless_QC.json').write_text(json.dumps(receipt,indent=2,ensure_ascii=False)+'\n')
print(json.dumps({k:receipt[k] for k in ('live_verified','retained_verified','prior_exact_originals','guide_ocr_spreads','credit_added','runtime_added')},indent=2))
print('exact stem matches:',sum(bool(a['exact_original_stem_matches']) for a in audit))
