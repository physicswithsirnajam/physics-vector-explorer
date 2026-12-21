"""Inventory declared public links and shared navigation coverage on the private preview."""
import argparse
from collections import Counter
from html.parser import HTMLParser
import json
from pathlib import Path
import runpy
from urllib.parse import urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.scripts=[]
        self.feed(html.decode('utf-8'))

    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag=='script' and 'navigation.js' in a.get('src',''):
            self.scripts.append(a)


def report(archive):
    scope=runpy.run_path(str(Path(__file__).with_name('serve-cohort.py')))
    signed=scope['load'](archive)
    preview=signed.copy()
    scope['mount_reviewed_cohorts'](preview)
    catalogue=json.loads(signed['/portal/learning-catalog.json'])
    index=json.loads(scope['catalogue_script'](signed).decode().split('=',1)[1].split(';\n',1)[0])
    grouped={}
    def record(raw, category, base='/'):
        target=urlsplit(urljoin(base,raw))
        if target.scheme or target.netloc:
            return
        path=target.path
        physical=path+'index.html' if path.endswith('/') else path
        if not physical.endswith('.html'):
            return
        grouped.setdefault(physical,set()).add(category)
    for u in index:
        for x in u['items']:
            record(x['href'],'activity')
        for x in u['resources']:
            record(x['href'],'unit_discovery')
    for s in json.loads(signed['/portal/simulation-catalog.json'])['simulations']:
        if s['access']=='public':
            record(s['file'],'catalogued_simulation')
    for s in catalogue['resources']:
        if s.get('public') is True and s.get('access')=='public-link' and not s.get('external'):
            record(s['href'],'catalogued_public_resource','/portal/')
    for p in ('/portal/slo-study-finder.html','/portal/textbook-resource-finder.html','/student-guide.html',
              '/portal/descriptive-answer-finder.html','/portal/legacy-hssc-resources.html'):
        record(p,'finder_or_reference')
    rows=[]
    for path,cats in sorted(grouped.items()):
        if path=='/portal/index.html':
            state='account_entry_excluded_intentionally'
        elif path not in signed:
            state='declared_not_in_pinned_public_archive'
        else:
            scripts=Page(preview[path]).scripts
            if len(scripts)>1:
                raise ValueError('Multiple navigation loaders on '+path)
            tags=scripts[0] if scripts else {}
            state=('compact_private_or_retained' if 'data-psn-study-navigation' in tags
                 else 'legacy_loader_needs_review' if scripts else 'no_shared_loader_needs_review')
        rows.append(dict(path=path,categories=sorted(cats),status=state))
    return {'scope':'Exact Run14 standalone route inventory; classifications are static, not physical, enrollment or browser acceptance',
            'routes':len(rows),'inventory':dict(Counter(row['status'] for row in rows)),
            'category_inventory':{cat:dict(Counter(x['status'] for x in rows if cat in x['categories']))
                 for cat in sorted(set().union(*grouped.values()))},'details':rows}


if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('run14_archive',type=Path)
    print(json.dumps(report(p.parse_args().run14_archive),indent=2))
