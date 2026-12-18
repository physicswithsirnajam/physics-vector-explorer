"""Synthetic student-form asset preparation. Uses already-public baseline only."""
import argparse
from io import BytesIO
import json
from pathlib import Path
import subprocess
import tarfile
import zipfile

from render_unit6_assets import REPLACEMENTS, ADDITIONS, F, render_six
from compose_unit6_inner import RUNTIME
from test_unit6_variant_values import VARIANTS

def main(stage, mechanism, at):
    root = at.resolve()
    with zipfile.ZipFile(stage) as archive, tarfile.open(fileobj=BytesIO(archive.read("artifact.tar"))) as tar:
        wanted = set(REPLACEMENTS) | {RUNTIME}
        original = {name: tar.extractfile("./"+name).read() for name in wanted}
    public = original.pop(RUNTIME)
    renderer = mechanism.read_bytes()
    water = {"density":997.7,"roomAbsolute":102,"vaporAbsolute":2.12,"temperatureC":19}
    candidate = render_six(original, renderer, water,variant_defaults=VARIANTS,source_tree=mechanism.parents[3])
    assert candidate == render_six(original, renderer, water,variant_defaults=VARIANTS,source_tree=mechanism.parents[3])
    assert set(candidate) == set(REPLACEMENTS) | ADDITIONS and len(candidate) == 6
    assert all(b"Fictional renderer" not in raw and b"PSNU6IsolatedPreview" not in raw
               and b"unit-06-private-review" not in raw for raw in candidate.values())
    desk = candidate["portal/unit-06-numerical-laboratory.html"]
    assert desk.count(b"?unit=6#lab-phys11-u06-") == 7
    assert b"Supplementary ungraded practice" in desk and b"data-unit6-variants" in desk
    assert candidate[F+"index.html"].index(b"unit6-models.js") < candidate[F+"index.html"].index(b"../math.js")
    assert b'<a href="unit-06-numerical-laboratory.html"' in candidate["portal/unit-06-learning-desk-v95a.html"]
    for source, model, conditions in [
        ({**original,F+"index.html":b"stale"},renderer,water),
        ({**original,F+"unit6-models.js":b"collision"},renderer,water),
        (original,renderer+b"changed",water),
        (original,renderer,{}),
        (original,renderer,{**water,"vaporAbsolute":float("inf")}),
    ]:
        try:
            render_six(source,model,conditions)
        except ValueError:
            continue
        raise AssertionError("Unexpected acceptance")
    for name, raw in candidate.items():
        if name.endswith(".js"):
            subprocess.run(["node","--check"],input=raw,check=True)
    (root/"retained-public.js").write_bytes(public)
    (root/"published-parent.json").write_text(json.dumps({n:b.hex() for n,b in original.items()}))
    (root/"candidate-assets.json").write_text(json.dumps({n:b.hex() for n,b in candidate.items()}))
    print("PASS exact six renderer assets, deterministic templates, seven desk links, JS parse and five exclusions.")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("stage",type=Path)
    p.add_argument("mechanism",type=Path)
    p.add_argument("workspace",type=Path)
    arg = p.parse_args()
    main(arg.stage,arg.mechanism,arg.workspace)
