"""Synthetic Unit 9 contract; uses no protected materials, signatures, or deployments."""
import json
from pathlib import Path
import unittest

import unit9_stage as u
import lab_discovery as nav


def discovery_fixture():
    links=[dict(id=f"numerical-lab-unit{n}",href="../numerical-laboratory/interface/"+(f"?unit={n}" if n>1 else ""),
          title=f"Unit {n} Numerical Laboratory",public=True,external=False,access="public-link",
          category="EXPLORE",kind="numerical-laboratory") for n in range(1,6)]
    catalogue={"schemaVersion":1,"grades":[{"grade":11,
        "units":[{"unit":n,"landingHref":"./"+p.removeprefix("portal/"),
                  "resourceIds":[f"numerical-lab-unit{n}"] if n<=5 else []}
                 for n,p in u.LAB_DESKS.items()]}],"resources":links}
    public='<p class="privacy-inline-note"><a data-unit1-lab href="../numerical-laboratory/interface/">Unit 1 Numerical Laboratory</a> · Public Learn and Explore activities</p>'
    dashboard=''.join(f'<p class="hub-explanation" data-workspace-panel="overview"><a data-lab-unit="{i}" href="../numerical-laboratory/interface/?unit={i}">Unit {i} Numerical Laboratory</a></p>' for i in range(2,6))
    sim=''.join(f'<p><a data-lab-unit="{i}" href="../numerical-laboratory/interface/?unit={i}">Unit {i} Numerical Laboratory</a> · Interactive worked numericals</p>' for i in range(2,6))
    return {nav.CATALOGUE:json.dumps(catalogue).encode(),
            nav.DASHBOARD:(public+dashboard).encode(),
            nav.SIMULATION:('<h1>Interactive Physics Simulations</h1>'+sim).encode(),
            nav.EXAM:('<option value="labs">Simulations</option>'+''.join(
                f'<details class="unit" data-unit="{i}"><div class="unit-body">'+(
                    '<ul><li><a '+('data-unit1-lab' if i==1 else f'data-lab-unit="{i}"')+
                    ' href="../numerical-laboratory/interface/">Lab</a></li></ul>' if i<=5 else ''
                )+'</div></details>' for i in range(1,11))).encode(),
            nav.GUIDE:(''.join(f'<article class="unit" data-unit="{i}">Unit {i}</article>' for i in range(1,9))+
                       '<section class="section" aria-labelledby="common-title">FAQ</section>').encode(),
            nav.UNIT7_HUB:b"<main>Hub</main>",
            nav.UNIT8_HUB:b'<a href="../numerical-laboratory/interface/?unit=8">All Numerical Laboratory activities</a>',
            **{name:b'<h1>Source finder</h1><ol id="results"></ol>' for name in nav.FINDERS}}

class Unit9StageTests(unittest.TestCase):
    def setUp(self):
        self.rows = [{"id": f"retained-{i}", "payload": {"val": i, "unit": "µ"}} for i in range(102)]
        self.cards = [
            dict(id=activity_id, title=activity_id, href=href, classification="core",
                 review_id=activity_id, assessment=False)
            for activity_id, href in u.EXPECTED
        ]
        self.runtime = (u.PREFIX + json.dumps(self.rows, ensure_ascii=False, indent=1)
                        + u.OLD_SUFFIX + '[{"number":8}];').encode()
        self.landing = b'<main>Original desk</main>'
        self.retained = {
            u.RUNTIME: self.runtime, u.CAT: b'''
const LabCatalogue = (() => {
      const eight = item.unit;
      const sourceOK = item.unit;
          (!eight && !seven && !extension(item.model))
      if (!eight && !seven) calculate(item, original, original);
''', u.INTERFACE: b'''
function selectActivity(item, focus = false) {
  if (printState) return;
  originalSelect();
}
    const li = document.createElement('li');
    if (item.model === 'unit8-route') originalCard();
''',
            "portal/retained.html": b"do not change",
        }
        self.assets = {p: p.encode() for p in u.ALLOWED_ROUTES}
        self.discovery = discovery_fixture()
        self.public = {**self.discovery, **{p:b"" for p in u.LAB_DESKS.values()},
                       "numerical-laboratory/interface/index.html":b"",
                       "portal/unit-06-numerical-laboratory.html":b""}
        self.anchors = {
            "cards": self.cards, "reviewSelectionSha256": u.REVIEW_SELECTION,
            "retainedInventorySha256": "1" * 64, "retainedFiles": {p:u.sha(v) for p,v in self.public.items()} | {u.LANDING: u.sha(self.landing)},
        }

    def derive(self, **kw):
        return u.derive_overlay(**{
            "a": self.anchors, "retained": self.retained, "assets": self.assets, "landing": self.landing,
            "discovery_inputs":self.discovery, "release_source": "b" * 40, "unit1_pin": "c" * 64, **kw,
        })

    def test_exact_102_prefix_and_six_ungraded_additions(self):
        payload, old, new = u.render_records(self.runtime, self.cards)
        self.assertEqual(old, self.rows)
        self.assertTrue(payload.startswith(self.runtime.split(u.OLD_SUFFIX.encode())[0][:-1] + b","))
        self.assertEqual(u.list_records(payload), self.rows + new)
        self.assertEqual(len(old) + len(new), 108)
        self.assertEqual([x["source"]["alignment"] for x in new], ["independent"] * 6)
        self.assertTrue(all(x["source"]["slo"] == [] and x["source"]["strictSummativeEligible"] is False
                            and x["modes"] == ["learn", "explore"] for x in new))
        self.assertEqual([x["route"] for x in new], [x["href"] for x in self.cards])

    def test_overlay_and_statement_exact_scope(self):
        out, statement = self.derive()
        self.assertEqual(set(out), set(self.retained) | u.ALLOWED_ROUTES | {u.LANDING} | nav.INPUT_PATHS)
        self.assertEqual(out["portal/retained.html"], self.retained["portal/retained.html"])
        self.assertIn(b"originalCard", out[u.INTERFACE])
        self.assertIn(b"originalSelect", out[u.INTERFACE])
        self.assertIn(b"Ungraded Learn and Explore", out[u.LANDING])
        self.assertEqual(statement["parentReleaseSource"], u.BASE)
        self.assertEqual(statement["reviewSelectionSha256"], u.REVIEW_SELECTION)
        self.assertEqual(statement["textbookDerivedMaterial"], "excluded_and_held")
        self.assertEqual(statement["assetSha256"], {p: u.sha(out[p]) for p in u.TOUCHED | u.ALLOWED_ROUTES})
        self.assertEqual(statement["orderedRuntime"][:102], [[r["id"], u.sha(u.dump(r))] for r in self.rows])
        self.assertEqual(len(statement["orderedRuntime"]), 108)

    def test_shared_catalogue_and_marked_surfaces_can_regenerate(self):
        out, _ = self.derive()
        published=set(self.public)|set(self.assets)
        updated={p:out[p] for p in nav.INPUT_PATHS}
        repeated=nav.derive_discovery(updated,verified_destinations=u.VERIFIED_LAB_DESTINATIONS,
            final_paths=published,desk_pages=u.LAB_DESKS,discovery_units=u.LAB_DESKS.keys(),historical_public_entry=True)
        self.assertEqual(updated,repeated)
        for name in nav.FINDERS:
            self.assertIn(b'<ol id="results"></ol>',out[name])
            for unit in range(1,10):
                self.assertIn(f'data-psn-lab-unit="{unit}"'.encode(),out[name])
        self.assertNotIn(b'data-psn-lab-unit="10"',out[nav.DASHBOARD])
        self.assertIn(b'unit-07-learning-desk-v320.html',out[nav.UNIT7_HUB])
        self.assertNotIn(b'interface/?unit=8',out[nav.UNIT8_HUB])
        with self.assertRaisesRegex(ValueError,"do not match the signed predecessor"):
            self.derive(discovery_inputs={**self.discovery,nav.GUIDE:b"replaced"})

    def test_registered_discovery_fails_on_wrong_or_unpublished_targets(self):
        published=set(self.public)|set(self.assets)
        for bad in ("./not-live.html","https://other.invalid/path","./unit-07-numerical-laboratory.html",
                    "../numerical-laboratory/interface/?unit=2"):
            with self.subTest(bad=bad),self.assertRaises(ValueError):
                nav.build_catalogue(self.discovery[nav.CATALOGUE],verified_destinations={6:bad},final_paths=published)

    def test_next_registered_unit_propagates_without_separate_page_links(self):
        previous={p:self.derive()[0][p] for p in nav.INPUT_PATHS}
        cat=json.loads(previous[nav.CATALOGUE])
        cat["grades"][0]["units"].append(dict(unit=10,landingHref="./unit-10.html",resourceIds=[]))
        previous[nav.CATALOGUE]=json.dumps(cat).encode()
        nextdesk={**u.LAB_DESKS,10:"portal/unit-10.html"}
        nextpaths=set(self.public)|set(self.assets)|{"portal/unit-10.html","portal/unit-10-numerical-laboratory.html"}
        out=nav.derive_discovery(previous,verified_destinations={10:"./unit-10-numerical-laboratory.html"},
             final_paths=nextpaths,desk_pages=nextdesk,discovery_units=nextdesk)
        self.assertNotIn(b"public-dashboard",out[nav.DASHBOARD])
        for p in (nav.DASHBOARD,nav.SIMULATION,nav.GUIDE,nav.EXAM,*nav.FINDERS):
            self.assertIn(b'data-psn-lab-unit="10"',out[p])

    def test_reject_wrong_predecessor_or_patch_target(self):
        for raw in (b"", self.runtime + b"other", self.runtime.replace(b"retained-101", b"retained-0")):
            with self.subTest(raw=len(raw)), self.assertRaises(ValueError):
                u.render_records(raw, self.cards)
        with self.assertRaisesRegex(ValueError, "verified live predecessor"):
            self.derive(landing=b"changed")
        with self.assertRaisesRegex(ValueError, "Source patch target differs"):
            self.derive(retained={**self.retained, u.CAT: b"changed"})
        with self.assertRaisesRegex(ValueError, "exact successor revision"):
            self.derive(release_source=u.BASE)

    def test_reject_extra_or_changed_asset_bytes(self):
        pins = {p: u.sha(b) for p, b in self.assets.items()}
        encoded = {p: u.enc(b) for p, b in self.assets.items()}
        self.assertEqual(u.digest_map(encoded, pins), self.assets)
        p = next(iter(encoded))
        for invalid in ({**encoded, p: u.enc(b"changed")}, {**encoded, "extra.html": u.enc(b"opaque")},
                        {k: v for k, v in encoded.items() if k != p}):
            with self.subTest(names=sorted(invalid)), self.assertRaises(ValueError):
                u.digest_map(invalid, pins)

    def test_missing_dummy_or_stale_approval_is_not_production_authority(self):
        repo = Path(__file__).resolve().parents[3]
        _, statement = self.derive()
        for proof in (None, {"statement": statement, "signature": {}},
                      {"statement": {**statement, "releaseSource": "d" * 40}, "signature": {}}):
            with self.subTest(proof=proof is not None), self.assertRaisesRegex(ValueError, "existing independent key"):
                u.verify_owner(repo, statement, proof)


    def test_student_presentation_does_not_modify_embedded_model_or_css(self):
        from prepare_unit9_review import student_view
        source = b'<title>Unit 9 private review \xc2\xb7 Fixed string length</title><style>h1{color:blue}</style><h1>Unchanged lesson</h1><script>const force=9;</script>'
        out=student_view("string-and-timing.html",source)
        self.assertIn(b'<script>const force=9;</script>',out)
        self.assertIn(b'<style>h1{color:blue}</style>',out)
        self.assertIn(b'<h1>Unchanged lesson</h1>',out)
        self.assertIn(b'href="unit-09-numerical-laboratory.html"',out)
        with self.assertRaises(ValueError):
            student_view("string-and-timing.html",source.replace(b"<h1>",b"<h2>"))


if __name__ == "__main__":
    unittest.main()
