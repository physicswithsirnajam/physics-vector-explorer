#!/usr/bin/env bash
set -euo pipefail
standalone="$(cd -- "$(dirname -- "$0")/.." && pwd)"
main="$(cd -- "${1:?exact main checkout required}" && pwd)"
parent="$(realpath -- "${2:?authenticated public approved-activities.js required}")"
[[ "$(git -C "$main" rev-parse HEAD)" == 9c71a7eed75f58af03a404a249e719e9b49582b3 ]]
tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT
chmod 700 "$tmp"
mkdir -p "$tmp/docs/numerical-laboratory/pages-deployment" "$tmp/local-dev/math-foundation/unit6-successor"
for f in unit6_candidate.py test_unit6_candidate.py test_unit6_protected_fixture.py compose_unit6_inner.py test_compose_unit6_inner.py; do
  cp -- "$standalone/docs/numerical-laboratory/pages-deployment/$f" "$tmp/docs/numerical-laboratory/pages-deployment/"
done
cp -- "$standalone/local-dev/math-foundation/unit6-successor/"*.cjs "$tmp/local-dev/math-foundation/unit6-successor/"
mkdir -m 700 -- "$tmp/local-dev/math-foundation/unit5-successor" "$tmp/fixture"
ln -s -- "$main/local-dev/math-foundation/interface" "$tmp/local-dev/math-foundation/"
cp -- "$main/local-dev/math-foundation/unit5-successor/owner-proof.cjs" "$tmp/local-dev/math-foundation/unit5-successor/"
export PYTHONPATH="$main/docs/numerical-laboratory/pages-deployment"
tests="$tmp/docs/numerical-laboratory/pages-deployment"
extras=()
if [[ -n "${3:-}" ]]; then
  stage="$(realpath -- "$3")"
  python3 -B "$tests/test_compose_unit6_inner.py" "$tmp/fixture" --prepare-from-stage "$stage"
  cmp -- "$parent" "$tmp/fixture/retained-public.js"
  extras=("$tmp/fixture/candidate-assets.json")
fi
node "$tmp/local-dev/math-foundation/unit6-successor/test-verify.cjs" "$parent" "$tmp/fixture" "${extras[@]}"
python3 -B "$tests/test_unit6_candidate.py"
python3 -B "$tests/test_unit6_protected_fixture.py" "$tmp/fixture" "$parent"
if [[ -n "${3:-}" ]]; then
  python3 -B "$tests/test_compose_unit6_inner.py" "$tmp/fixture"
fi
