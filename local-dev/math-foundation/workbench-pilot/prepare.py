#!/usr/bin/env python3
"""Draft-only exact predecessor route compiler. Produces no approval or deployment."""
import argparse
import hashlib
import html
import importlib.util
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
PREDECESSOR_INVENTORY = "e2a53c6d9f3743c30ac29acd2eb65681addef0c465f2648f0d2e24841e343b32"
PREDECESSOR_SOURCE = "6eead64982e488863115c6a759fd3fe40051b2c0"
ROOTS = {
    "portal/unit-07-lab-stress-energy.html": ("Elastic energy in a stretched rod", "unit-07-numerical-laboratory.html"),
    "portal/unit-07-lab-two-wires.html": ("Two wires carrying different loads", "unit-07-numerical-laboratory.html"),
    "portal/unit-09-lab-beats-and-analyzer.html": ("Beat count and ideal analyzer", "unit-09-numerical-laboratory.html"),
}
IDS = {
    "lab-phys11-u07-stress-energy": "portal/unit-07-lab-stress-energy.html",
    "lab-phys11-u07-two-wires": "portal/unit-07-lab-two-wires.html",
    "lab-phys11-u09-original-beat-window": "portal/unit-09-lab-beats-and-analyzer.html#beats",
    "lab-phys11-u09-original-ideal-analyzer": "portal/unit-09-lab-beats-and-analyzer.html#analyzer",
}
RUNTIME = "numerical-laboratory/interface/approved-activities.js"
PREFIX = "globalThis.PSNApprovedActivities = "

def digest(raw):
    return hashlib.sha256(raw).hexdigest()

def compose(data, scope="workbench-only"):
    if scope not in {"workbench-only", "r1-and-workbench"}:
        raise ValueError("Unknown exact pilot scope")
    r1 = {}
    if scope == "r1-and-workbench":
        spec = importlib.util.spec_from_file_location("reviewed_presentation_r1", HERE/"presentation_r1.py")
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        r1 = module.apply_presentation_corrections(data)
        if len(r1) != 11 or not set(r1) <= set(data) or RUNTIME in r1:
            raise ValueError("R1 may only replace its 11 reviewed existing presentation paths")
    classic_sources = {**data, **r1}
    rows, _ = json.JSONDecoder().raw_decode(data[RUNTIME].decode().removeprefix(PREFIX))
    by_id = {row["id"]: row for row in rows}
    if len(rows) != len(by_id) or len(by_id) != 112:
        raise ValueError("Wrong signed runtime")
    if any(by_id[i].get("route") != route or by_id[i]["source"]["strictSummativeEligible"]
           for i, route in IDS.items()):
        raise ValueError("Wrong activity identity, route or assessment scope")
    shell = (HERE / "shell.template").read_text()
    generated = dict(r1)
    for p, (title, desk) in ROOTS.items():
        # The direct canonical document does not redirect. Its classic sibling
        # uses the signed predecessor, or the separately pin-checked R1 result.
        classic = p.removesuffix(".html") + "-classic.html"
        generated[classic] = classic_sources[p]
        generated[p] = (shell.replace("{{title}}", html.escape(title))
                             .replace("{{classic}}", "./" + Path(classic).name)
                             .replace("{{desk}}", "./" + desk)).encode()
    generated["portal/lab-workbench.js"] = (HERE / "workbench.js").read_bytes()
    generated["portal/lab-workbench.css"] = (HERE / "workbench.css").read_bytes()
    waves = data["portal/unit-09-lab-beats-and-analyzer.html"].decode()
    start = waves.index("const bounded=")
    end = waves.index("const $=id")
    section = waves[start:end].replace("export const ", "const ").replace("export function ", "function ")
    generated["portal/lab-workbench-waves.js"] = section.encode()
    additions = set(generated) - set(data)
    if len(additions) != 6 or (set(generated) & set(data)) != set(ROOTS) | set(r1):
        raise ValueError("Pilot scope escaped the three canonical route replacements")
    if any(name in data for name in generated if name.endswith("-classic.html")):
        raise ValueError("Classic alias collides with a signed public path")
    return generated, additions

def prepare(parent, output, scope="workbench-only"):
    parent, output = parent.resolve(), output.resolve()
    if output.exists() or output.is_relative_to(parent) or output.is_relative_to(HERE.parents[2]):
        raise ValueError("Use a new private output outside the predecessor and Git checkout")
    site = parent / "site"
    raw = (parent / "inventory.json").read_bytes()
    if digest(raw) != PREDECESSOR_INVENTORY:
        raise ValueError("Expected the exact independently verified Unit 10 predecessor")
    inventory = json.loads(raw)
    expected = inventory["files"]
    if inventory["commit"] != PREDECESSOR_SOURCE or len(expected) != 452:
        raise ValueError("Wrong predecessor source or scope")
    data = {}
    for p, pin in expected.items():
        f = site / p
        if not f.is_file() or f.is_symlink():
            raise ValueError("Expected a regular signed predecessor file: " + p)
        b = f.read_bytes()
        if digest(b) != pin:
            raise ValueError("Signed predecessor byte mismatch: " + p)
        data[p] = b
    if {f.relative_to(site).as_posix() for f in site.rglob("*") if f.is_file()} != set(data):
        raise ValueError("Predecessor contains unexpected filesystem paths")
    generated, additions = compose(data, scope)
    output.mkdir()
    for name, payload in {**data, **generated}.items():
        f = output / "site" / name
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(payload)
    manifest = {
        "schema": "psn-pilot-route-preparation-v1",
        "verification_only": True,
        "review_scope": scope,
        "baseline_signed_inventory_sha256": PREDECESSOR_INVENTORY,
        "baseline_source": PREDECESSOR_SOURCE,
        "runtime_sha256": digest(data[RUNTIME]),
        "runtime_records": 112,
        "canonical_replacements": {p: digest(generated[p]) for p in sorted(ROOTS)},
        "all_replacements": {p:digest(generated[p]) for p in sorted(set(generated) - additions)},
        "additions": {p: digest(generated[p]) for p in sorted(additions)},
        "original_calculators": {
            p: digest(data[p]) for p in (
                "portal/unit-07-lab-models.js", "portal/unit-07-lab-archive-adapters.js",
                "portal/unit-09-lab-beats-and-analyzer.html")},
        "total_files": len(expected) + len(additions),
    }
    (output / "PREPARATION.json").write_text(json.dumps(manifest, sort_keys=True, indent=2) + "\n")
    return manifest

if __name__ == "__main__":
    q = argparse.ArgumentParser(description=__doc__)
    q.add_argument("verified_predecessor", type=Path)
    q.add_argument("private_output", type=Path)
    q.add_argument("--scope", choices=("workbench-only","r1-and-workbench"), default="workbench-only")
    args = q.parse_args()
    print(json.dumps(prepare(args.verified_predecessor, args.private_output, args.scope), sort_keys=True))
