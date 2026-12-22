"""Check the V1 navigation bridge against the exact public Run 14 archive.

This is static route and record reconciliation, not a browser, provider, or
release-authorization test. The browser suite independently exercises links.
"""
import argparse
import importlib.util
import json
from pathlib import Path
from urllib.parse import urljoin, urlsplit


def load_module():
    source = Path(__file__).resolve().parents[1] / 'student-journey/serve-cohort.py'
    spec = importlib.util.spec_from_file_location('psn_review_server', source)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def portal_href(raw):
    return urljoin('/portal/', raw)


def asset(href):
    uri = urlsplit(href)
    assert not (uri.scheme or uri.netloc) and uri.path.startswith('/')
    return uri.path + ('index.html' if uri.path.endswith('/') else '')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('archive', type=Path)
    args = parser.parse_args()
    module = load_module()
    exact = module.load(args.archive)
    raw = json.loads(exact['/portal/learning-catalog.json'])
    source = {r['id']: r for r in raw['resources']}
    grade, = [g for g in raw['grades'] if g['grade'] == 11]
    index, _ = json.JSONDecoder().raw_decode(module.catalogue_script(exact).decode().split('=', 1)[1])
    assert [x['n'] for x in index] == list(range(1, 11))
    base, _ = json.JSONDecoder().raw_decode(
        exact['/numerical-laboratory/interface/approved-activities.js'].decode().split(' = ', 1)[1])
    base = {r['id']: r.get('route') or f'numerical-laboratory/interface/#{r["id"]}' for r in base}
    projected = [x for row in index for x in row['items']]
    assert len(projected) == len(base) == 112
    assert {x['id']:x['href'] for x in projected} == {k:urljoin('/', v) for k,v in base.items()}
    assert all(asset(x['href']) in exact for x in projected)
    manifest = json.loads(exact['/question-bank/manifest.json'])
    assert [v['currentLiveBrowserPracticeMcqCount'] for v in manifest['grades']
            if v['grade'] == 11] == [3206]
    deny = {portal_href(r['href']) for r in source.values()
            if r['access'] != 'public-link' and not r['href'].startswith('#')}
    results = []
    for u, row in zip(grade['units'], index):
        n = row['n']
        assert u['unit'] == n
        nav = [r['href'] for r in row['resources']]
        assert len(nav) == len(set(nav))
        assert set(nav).isdisjoint(deny)
        assert all(asset(h) in exact for h in nav)
        required = {portal_href(u[k]) for k in ['landingHref', 'partialTestBuilderHref'] if u.get(k)}
        required.add(portal_href(source[f'numerical-lab-unit{n}']['href']))
        assert required <= set(nav), (n, sorted(required - set(nav)))
        declarative = set(required)
        for k in ['practiceHref', 'simulationHref', 'learningPreviewHref', 'originalReferenceHref']:
            raw_href = u.get(k)
            if raw_href and (k != 'simulationHref' or u.get('simulationCount', 0) > 0) and (k != 'originalReferenceHref' or u.get('legacyVideoPageCount', 0) > 0):
                declarative.add(portal_href(raw_href))
        for r in u.get('previewResources', []):
            if r.get('access') == 'public-link':
                declarative.add(portal_href(r['href']))
        for r in u.get('additionalLearningPreviews', []):
            if r.get('access') == 'public-unscored-study-teacher-review':
                declarative.add(portal_href(r['href']))
        missing = sorted(h for h in declarative - set(nav) if asset(h) in exact)
        results.append({'unit': n, 'menu_destinations': len(nav), 'activities': len(row['items']),
                        'present_but_indirect_declarative_routes': missing})
    print(json.dumps({'scope': 'Run14 static inventory only; no hosted auth or review approval',
                      'files': len(exact), 'activities': len(base), 'provisional_mcqs': 3206,
                      'units': results}, indent=2))


if __name__ == '__main__':
    main()
