"""Synthetic compositor fixture; runs in the isolated no-publisher tree."""
import argparse
import base64
from dataclasses import replace
from io import BytesIO
import json
from pathlib import Path
import tarfile
import zipfile

from compose_unit6_inner import (
    ADDITIONS, REPLACEMENTS, RUNTIME, SCHEMA,
    ProtectedExpectations, compose_unit6_inner, digest,
)


def wire(obj):
    return json.dumps(obj,separators=(",",":")).encode() + b"\n"


def b64(raw):
    return base64.b64encode(raw).decode("ascii")


def setup(stage_zip, workspace):
    with zipfile.ZipFile(stage_zip) as archive, tarfile.open(fileobj=BytesIO(archive.read("artifact.tar"))) as tar:
        kept = {name:tar.extractfile("./"+name).read() for name in [*REPLACEMENTS,RUNTIME]}
    (workspace/"retained-public.js").write_bytes(kept.pop(RUNTIME))
    (workspace/"published-parent.json").write_bytes(wire({p:v.hex() for p,v in kept.items()}))
    index="numerical-laboratory/interface/index.html"
    desk="portal/unit-06-learning-desk-v95a.html"
    staged = {**kept,
      index:kept[index].replace(b'<script src="catalogue.js"',b'<script src="unit6-models.js" defer></script>\n<script src="catalogue.js"',1),
      desk:kept[desk].replace(b'</body>', b'<a href="unit-06-numerical-laboratory.html">Fictional lab</a></body>',1),
      "numerical-laboratory/interface/unit6-models.js":b'/* Fictional only. No publication. */\n',
      "portal/unit-06-numerical-laboratory.html":b'<!doctype html><title>Disposable Unit 6 Learn/Explore fixture</title>',
    }
    assert staged[index]!=kept[index] and staged[desk]!=kept[desk]
    (workspace/"candidate-assets.json").write_bytes(wire({p:v.hex() for p,v in staged.items()}))


def test(workspace,stage_zip=None):
    proof = workspace/"fixture.json"
    request = json.loads((workspace/"request.json").read_bytes())
    kept = {n:bytes.fromhex(b) for n,b in json.loads((workspace/"published-parent.json").read_bytes()).items()}
    generated = {n:bytes.fromhex(b) for n,b in request["generated"].items()}
    staged_six = {n:b for n,b in generated.items() if n!=RUNTIME}
    parent = (workspace/"retained-public.js").read_bytes()
    # Synthetic facts are independently assigned by the test, not inferred from the candidate packet.
    expected_ids = ["pr01-v2","pr02-v2","pr03-d1","pr04-d1","pr05-d1","pr06-d1","pr07-d1"]
    evidence = {"lab-phys11-u06-"+short:("a"*64,"b"*64) for short in expected_ids}
    synthetic_unit1=wire({"revision":"e"*40,"synthetic":"unit1.json"})
    anchor = ProtectedExpectations("e"*40,"f"*40,digest(synthetic_unit1),evidence,
                                   {n:digest(b) for n,b in staged_six.items()})
    outer = {"schema":SCHEMA,"revision":anchor.release_source,"baseProjectionSha256":anchor.unit1_projection_sha256,
             "retainedRuntimeBase64":b64(parent),"successorBase64":b64(proof.read_bytes())}
    path = workspace/"expansion.json"
    args = dict(source_tree=Path(__file__).resolve().parents[3],expectations=anchor,
                expansion_path=path,published_parent=kept,staged_six=staged_six)

    def run(packet=outer, **changes):
        raw = wire(packet)
        path.write_bytes(raw)
        return compose_unit6_inner(**{**args,"transport_pin":digest(raw),**changes})

    output, receipt = run()
    assert output == generated and len(receipt["selectedIds"]) == 7
    assert set(output) == REPLACEMENTS.keys() | ADDITIONS | {RUNTIME}
    assert receipt["laboratoryExpansionSha256"] == digest(path.read_bytes())
    cases = [
        (outer, {"expectations":None}),
        (outer, {"expectations":replace(anchor,independent_evidence={})}),
        (outer, {"expectations":replace(anchor,independent_evidence={**evidence,next(iter(evidence)):("a"*64,"0"*64)})}),
        (outer, {"expectations":replace(anchor,review_source="7"*40)}),
        ({**outer,"schema":"psn-lab-expansion-unit5-81-v1"}, {}),
        ({**outer,"revision":"7"*40}, {}),
        ({**outer,"baseProjectionSha256":"8"*64}, {}),
        ({**outer,"retainedRuntimeBase64":b64(parent+b"!")}, {}),
        ({**outer,"successorBase64":b64((workspace/"unsigned.json").read_bytes())}, {}),
        (outer, {"published_parent":{**kept,"portal/unit-06-numerical-laboratory.html":b"collision"}}),
        (outer, {"published_parent":{**kept,"portal/unit-06-learning-desk-v95a.html":b"changed"}}),
        (outer, {"staged_six":{**staged_six,"portal/unit-06-private-review.html":b"denied"}}),
        (outer, {"staged_six":{**staged_six,"portal/unit-06-learning-desk-v95a.html":b"changed"}}),
        (outer, {"transport_pin":"f"*64}),
    ]
    for packet,change in cases:
        try:
            run(packet,**change)
        except ValueError:
            continue
        raise AssertionError("Synthetic negative unexpectedly admitted")
    if stage_zip is not None:
        from test_unit6_variant_values import VARIANTS
        from retained_unit6_parent import (INVENTORY, PORTAL_UNIT6, SOURCE, WRAPPER,
                                          compose_with_retained_parent)
        from test_retained_unit6_parent import ZIP
        stage_bytes=stage_zip.read_bytes()
        assert digest(stage_bytes)==ZIP
        with zipfile.ZipFile(BytesIO(stage_bytes)) as archive:
            inv=archive.read("inventory.json")
            assert digest(inv)==INVENTORY
            obj=json.loads(inv)
            assert obj["commit"]==SOURCE
            prior=json.loads(Path(__file__).with_name("UNIT6_RETAINED_PUBLIC_OVERLAY_PINS.json").read_bytes())["files"]
            with tarfile.open(fileobj=BytesIO(archive.read("artifact.tar"))) as tar:
                retained={p:tar.extractfile("./"+p).read() for p in prior}
                portal=tar.extractfile("./"+PORTAL_UNIT6).read()
        assert prior=={p:digest(b) for p,b in retained.items()}
        capsule=wire({"schema":"psn-lab-retained-public-overlay-v1","publishedRevision":SOURCE,
                      "files":{p:b64(b) for p,b in retained.items()}})
        packet=wire({"schema":WRAPPER,"revision":anchor.release_source,
                     "retainedPublicBase64":b64(capsule),"successorInnerBase64":b64(wire(outer)),"methodDefaults":VARIANTS})
        args=dict(source_tree=Path(__file__).resolve().parents[3], packet=packet, transport_pin=digest(packet),
                  expectations=anchor,portal_unit6=portal,staged_six=staged_six)
        whole, whole_receipt=compose_with_retained_parent(**args)
        assert whole=={**retained,**generated} and len(whole)==42
        assert whole_receipt["laboratoryExpansionSha256"]==digest(packet)
        for changed in ({"expectations":None},{"portal_unit6":b"unknown"},{"transport_pin":"0"*64}):
            try:
                compose_with_retained_parent(**{**args,**changed})
            except ValueError:
                continue
            raise AssertionError("Whole overlay accepted unsupported trust inputs")
        (workspace/"whole-expansion-fixture.json").write_bytes(packet)
        print(f"PASS all 42 scoped Lab overlay paths; {len(packet):,} byte frozen-parent + signed fictional successor fits the single expansion input.")
    assert not (workspace/"artifact.tar").exists()
    print("PASS versioned inner compositor: exact frozen 81 + 7 fictional rows; seven actual staged bytes prepack-verified, 14 refusal cases, no output promotion.")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("workspace",type=Path)
    cli.add_argument("--prepare-from-stage",type=Path)
    cli.add_argument("--whole-with-parent",type=Path)
    args = cli.parse_args()
    if args.prepare_from_stage:
        setup(args.prepare_from_stage,args.workspace)
    else:
        test(args.workspace,args.whole_with_parent)
