"""Verify the already-public legacy Lab overlay, independently of successor claims.

Detached fixture/prepack helper. These prior public bytes have no new authority:
nothing refreshes an old approval or is registered in the Pages publisher.
"""
import hashlib
from pathlib import Path
import subprocess

from compose import CUMULATIVE_EXPANSION_LIMIT, RESTRICTED, decode
from compose_unit6_inner import PARENT_SHA, REPLACEMENTS, RUNTIME, ProtectedExpectations, clean_b64, compose_unit6_inner_bytes, digest, exact
from unit6_candidate import pinned_file

SOURCE = "9c71a7eed75f58af03a404a249e719e9b49582b3"
INVENTORY = "a7446a98dc865f49255abb5c7b11cc7e8aeb1f2ec9c65813e1642a697b9dcad8"
PIN_SET = "dd06e5d2c3377a3aa14cf1237eb960ba54d5a4ea6c5fda5f8844913abd97974a"


def _reviewed_pins():
    pins_path = Path(__file__).with_name("UNIT6_RETAINED_PUBLIC_OVERLAY_PINS.json")
    pins = decode(pinned_file(pins_path, PIN_SET, 16384))
    exact(pins, {"schema", "publishedRevision", "publishedInventorySha256", "files","reviewedRawGitBlobs"})
    if (pins["schema"] != "psn-unit6-retained-public-overlay-pins-v1"
        or pins["publishedRevision"] != SOURCE or pins["publishedInventorySha256"] != INVENTORY
        or not isinstance(pins["files"],dict) or len(pins["files"])!=39
        or RUNTIME not in pins["files"] or pins["files"][RUNTIME]!=PARENT_SHA
        or RESTRICTED & pins["files"].keys()
        or not isinstance(pins["reviewedRawGitBlobs"],dict) or len(pins["reviewedRawGitBlobs"])!=19
        or not pins["reviewedRawGitBlobs"].keys()<=pins["files"].keys()):
        raise ValueError("Unknown or restricted retained public overlay authority")
    return pins


def require_unchanged_legacy_source(repo, commit):
    """An old overlay must not silently erase a newer edit in its source page."""
    expected=_reviewed_pins()["reviewedRawGitBlobs"]
    result=subprocess.run(["git","-C",str(repo),"ls-tree","--full-tree","-rz",commit,"--",*sorted(expected)],
                          capture_output=True,check=False,timeout=10)
    if result.returncode or not result.stdout:
        raise ValueError("Cannot verify source pages overlapped by the retained Laboratory")
    actual={}
    for row in result.stdout.rstrip(b"\0").split(b"\0"):
        meta,path=row.decode("utf-8").split("\t",1)
        mode,kind,blob=meta.split()
        if kind!="blob" or mode!="100644" or path in actual:
            raise ValueError("Retained Laboratory source path is not an exact reviewed Git blob")
        actual[path]=blob
    if actual!=expected:
        raise ValueError("Retained Laboratory overlay would replace newer or missing source bytes")


def retained_public_overlay(raw):
    """Validate all 39 permitted public assets without fetching or writing data."""
    if type(raw) is not bytes or not 0 < len(raw) <= CUMULATIVE_EXPANSION_LIMIT:
        raise ValueError("Retained Lab overlay capsule exceeds existing input bounds")
    pins=_reviewed_pins()
    capsule = decode(raw)
    exact(capsule, {"schema", "publishedRevision", "files"})
    if capsule["schema"] != "psn-lab-retained-public-overlay-v1" or capsule["publishedRevision"] != SOURCE:
        raise ValueError("Wrong retained public baseline release")
    exact(capsule["files"],pins["files"])
    result={}
    for name, expected in pins["files"].items():
        data=clean_b64(capsule["files"][name])
        if hashlib.sha256(data).hexdigest()!=expected:
            raise ValueError("Retained public overlay asset fingerprint differs")
        result[name]=data
    return result


PORTAL_UNIT6 = "portal/unit-06-learning-desk-v95a.html"
WRAPPER = "psn-lab-expansion-unit6-with-retained-v2"


def compose_with_retained_parent(*, source_tree, packet, transport_pin, expectations, portal_unit6, staged_six):
    """Detached rehearsal of a complete Lab overlay, never the publisher.

    The existing outer transport can pin this single expansion input. The old
    approved bytes can never supply fresh authority: the new delta still runs
    the existing owner-key verifier and receives independent expectations.
    This lower helper alone does not approve method defaults; the protected
    stage authenticates them independently before producing the six assets.
    """
    if type(packet) is not bytes or not 0 < len(packet) <= CUMULATIVE_EXPANSION_LIMIT or digest(packet)!=transport_pin:
        raise ValueError("Whole expansion transport pin does not match")
    outer=decode(packet)
    exact(outer, {"schema","revision","retainedPublicBase64","successorInnerBase64","methodDefaults"})
    if (outer["schema"]!=WRAPPER or not isinstance(expectations, ProtectedExpectations)
        or outer["revision"]!=expectations.release_source or type(portal_unit6) is not bytes
        or digest(portal_unit6)!=REPLACEMENTS[PORTAL_UNIT6]):
        raise ValueError("Wrong successor schema or known public Unit 6 portal bytes")
    retained=retained_public_overlay(clean_b64(outer["retainedPublicBase64"]))
    inner=clean_b64(outer["successorInnerBase64"])
    delta,receipt=compose_unit6_inner_bytes(source_tree=source_tree,raw=inner,transport_pin=digest(inner),
        expectations=expectations,published_parent={**retained,PORTAL_UNIT6:portal_unit6},staged_six=staged_six)
    generated={**retained,**delta}
    if len(generated)!=42 or RESTRICTED & generated.keys():
        raise ValueError("Incomplete or restricted output from whole Lab overlay")
    return generated, {**receipt, "laboratoryExpansionSha256":transport_pin}
