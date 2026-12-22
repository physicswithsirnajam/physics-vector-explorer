"""Check layout signals in generated A4 PDFs; never substitutes for visual review."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path


def command(*args):
    return subprocess.check_output(args, text=True)


def audit(path):
    info = command('pdfinfo', str(path))
    pages = int(re.search(r'^Pages:\s+(\d+)\s*$', info, re.M)[1])
    size = re.search(r'^Page size:\s+([0-9.]+) x ([0-9.]+) pts', info, re.M)
    issues = []
    if not size or any(abs(float(got) - want) > 2
                       for got, want in zip(size.groups(), (595.28, 841.89))):
        issues.append('not portrait A4')
    contents = []
    for index in range(1, pages + 1):
        page = command('pdftotext', '-f', str(index), '-l', str(index), str(path), '-')
        lines = [' '.join(line.split()) for line in page.splitlines()]
        lines = [line for line in lines if line and line.casefold() != 'physics with sir najam']
        # A page with only a heading (e.g. “Assumptions and limits”) cannot pass.
        if len(lines) < 2:
            issues.append(f'page {index}: empty or heading-only text')
        contents.append({'page': index, 'nonempty_text_lines': len(lines)})
    return {'file': path.name, 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
            'pages': pages, 'text_checks': contents, 'issues': issues}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pdf', type=Path, nargs='+')
    parser.add_argument('--one-page', action='append', default=[], metavar='BASENAME',
                        help='expect one page for this named specimen after visual review')
    args = parser.parse_args()
    result = [audit(p) for p in args.pdf]
    names = [r['file'] for r in result]
    if len(names) != len(set(names)) or set(args.one_page) - set(names):
        parser.error('expected unique PDF basenames and all --one-page specimens')
    for record in result:
        if record['file'] in args.one_page and record['pages'] != 1:
            record['issues'].append('reviewed one-page layout regressed')
    print(json.dumps({'scope': 'A4/page/text signals only; visual review mandatory',
                      'specimens': result}, indent=2))
    raise SystemExit(any(r['issues'] for r in result))
