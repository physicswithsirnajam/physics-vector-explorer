"""Exact, source-only catalogue reconciliation following the protected workbench."""
import re
import subprocess
from collections import Counter
from pathlib import Path
from tempfile import TemporaryDirectory

from unit10_stage import sha

SCOPE = "r1-workbench-and-catalogue"
REVIEWED_HEAD = "de23f0041a2c7adc610629b27022e9ebd55f386e"
CATALOGUE_MERGE = "8ca7717cd826350636386928312bbcd539620d13"
CATALOGUE_PARENTS = (
    "cfd31173f408e22cbc12ab19266615945603101a",
    "907b0783fab13d9d9f0e87cdd0de74f110bb9f49",
)

def verify_catalogue_ancestry(repo, source):
    """Authorized offline prep only. Protected runner does not fetch history."""
    git = ["git","-C",str(repo)]
    try:
        parents = subprocess.check_output(git + ["show","-s","--format=%P",CATALOGUE_MERGE],timeout=15).decode().split()
        subprocess.run(git + ["merge-base","--is-ancestor",CATALOGUE_MERGE,source],
                       check=True,capture_output=True,timeout=15)
    except subprocess.CalledProcessError as e:
        raise ValueError("Verified catalogue merge is absent from candidate ancestry; use complete authorized history") from e
    if tuple(parents) != CATALOGUE_PARENTS:
        raise ValueError("Catalogue merge parents differ from provider-verified merge")

PINS = {'portal/index.html': {'signedBaselineUnchangedInR4Review': '0d139daece08990f1fb22ad0e4fb0b726dbb0f6639b6516fcf831bac165811eb', 'rawHistorical': '5f33898f50a932e5d067ba94831feb50885a589a4eed33658b185f3115485b59', 'rawReviewed': '979330775b69aa3acbb824231db6c2024e579a73242e967594210dcc0d1c2b64', 'hunksConflictCount': 0, 'reviewCompositeSHA256': '104f7a92883c6e6d4ad07d841c986799e7eaa7794293b2af3e20f5bb0c533e58', 'rawAndSignedEqual': False}, 'portal/learning-hub.js': {'signedBaselineUnchangedInR4Review': '9c1516cff8c31317fd55d628eb6399abc39ac90ec873a14410048ea191e08b5f', 'rawHistorical': '9c1516cff8c31317fd55d628eb6399abc39ac90ec873a14410048ea191e08b5f', 'rawReviewed': '54ec4afd39260ca8a451da87a8f064b4c2f6d1b4af6c44223c440cfb48617670', 'hunksConflictCount': 0, 'reviewCompositeSHA256': '54ec4afd39260ca8a451da87a8f064b4c2f6d1b4af6c44223c440cfb48617670', 'rawAndSignedEqual': True}, 'portal/release-check-v338.html': {'signedBaselineUnchangedInR4Review': '1afd4135b25da216863ecaf076f7db59ee262a772f28488ef2466afea891031a', 'rawHistorical': '1afd4135b25da216863ecaf076f7db59ee262a772f28488ef2466afea891031a', 'rawReviewed': '9d756588e8583bf6149ab54fcb1491e692d5ea08857086a2b20ff17deaebd633', 'hunksConflictCount': 0, 'reviewCompositeSHA256': '9d756588e8583bf6149ab54fcb1491e692d5ea08857086a2b20ff17deaebd633', 'rawAndSignedEqual': True}, 'student-guide.html': {'signedBaselineUnchangedInR4Review': 'd0073e8944c3feb828de6afe1474c1b3ae5514701df532173c7f9cc64fc993be', 'rawHistorical': '41a4c5a756f48d36f9a14ea2ef3a28d08bbb78b1643f0381973905c2db58839b', 'rawReviewed': '7b5f382d36c5a2cce171d93ec8d5a8c27180e9ad19a1a3e7a95cf517fe7aa38b', 'hunksConflictCount': 1, 'reviewCompositeSHA256': None, 'rawAndSignedEqual': False}, 'portal/practice-availability.js': {'newOnly': True, 'rawReviewed': '404bbc1373eff6f15c115b151234c49573fb62d75da99b67c678d35ca0517829'}}
OUTPUTS = {'portal/index.html': '104f7a92883c6e6d4ad07d841c986799e7eaa7794293b2af3e20f5bb0c533e58', 'portal/learning-hub.js': '54ec4afd39260ca8a451da87a8f064b4c2f6d1b4af6c44223c440cfb48617670', 'portal/release-check-v338.html': '9d756588e8583bf6149ab54fcb1491e692d5ea08857086a2b20ff17deaebd633', 'student-guide.html': '90f9155cd374e757bc63a14956a83e44ba76d7b2e063c7ed614342926ee55832', 'portal/practice-availability.js': '404bbc1373eff6f15c115b151234c49573fb62d75da99b67c678d35ca0517829'}
NEW = {"portal/practice-availability.js"}
EXISTING = set(PINS) - NEW
HISTORICAL = {p for p in EXISTING if not PINS[p]["rawAndSignedEqual"]}

def combine(a,b,c):
    with TemporaryDirectory() as s:
        p=Path(s)
        for label, data in dict(prior=a,raw=b,reviewed=c).items():(p/label).write_bytes(data)
        o=subprocess.run(['git','merge-file','--stdout',*(str(p/x) for x in ('prior','raw','reviewed'))],capture_output=True,check=True)
        return o.stdout
card=re.compile(rb'(<article class="unit" data-unit="([1-8])">)(.*?)(</article>)',re.S)
link=re.compile(rb'<a (?:data-psn-lab-unit="[2-8]" |data-unit1-lab )href="[^"<>]+">Unit [1-8] Numerical Laboratory</a>')
def guide_merge(prior,old,reviewed):
    carried={}
    def remove(m):
        u=int(m[2]); src=m[3]; hits=link.findall(src)
        if len(hits)!=1 or u in carried:raise ValueError('Signed Guide card path not uniquely identified')
        token=hits[0]
        if u>1:token=b'<p>'+token+b'</p>'
        if src.count(token)!=1:raise ValueError('Unexpected existing signed Guide link wrapper')
        carried[u]=token
        return m[1]+src.replace(token,b'',1)+m[4]
    normalized=card.sub(remove,prior)
    if set(carried)!=set(range(1,9)):raise ValueError('Missing signed Guide card')
    draft=combine(normalized,old,reviewed)
    done=set()
    def restore(m):
        u=int(m[2]); src=m[3]; token=carried[u]
        if u in done or link.search(src):raise ValueError('Duplicate protected Guide link')
        done.add(u)
        if u==1:
            needle=b'</div>'
            if src.count(needle)!=1:raise ValueError('Unexpected Guide link grouping')
            src=src.replace(needle,token+needle,1)
        else:src+=token
        return m[1]+src+m[4]
    result=card.sub(restore,draft)
    if done!=set(carried):raise ValueError('Reconciliation lost Guide card')
    return result
lab_matches=re.compile(rb'<a\b[^>]*href="([^"]+)"[^>]*>\s*(?:Unit \d+ )?Numerical Laborator(?:y|ies)\s*</a>')

def reconcile(public, current, historical):
    if set(current) != set(PINS) or set(historical) != HISTORICAL:
        raise ValueError("Combined catalogue input scope differs")
    changes = {}
    for path,pin in PINS.items():
        reviewed = current[path]
        if sha(reviewed) != pin["rawReviewed"]:
            raise ValueError("Exact reviewed Git bytes differ: "+path)
        if path in NEW:
            if path in public:
                raise ValueError("New catalogue file already exists in signed predecessor")
            result = reviewed
        else:
            signed = public[path]
            if sha(signed) != pin["signedBaselineUnchangedInR4Review"]:
                raise ValueError("Signed catalogue predecessor differs: "+path)
            old = historical.get(path,signed)
            if sha(old) != pin["rawHistorical"]:
                raise ValueError("Historical raw catalogue differs: "+path)
            if path == "student-guide.html":
                result = guide_merge(signed,old,reviewed)
            elif old == signed:
                result = reviewed
            else:
                result = combine(signed,old,reviewed)
            if Counter(lab_matches.findall(signed)) != Counter(lab_matches.findall(result)):
                raise ValueError("Signed discovery link scope changed: "+path)
        if sha(result) != OUTPUTS[path] or b"<<<<<<<" in result:
            raise ValueError("Reconciled catalogue differs from verified 459-file rehearsal: "+path)
        changes[path] = result
    return changes
