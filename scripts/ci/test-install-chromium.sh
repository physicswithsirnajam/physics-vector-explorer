#!/usr/bin/env bash
# Test the installer control flow without network, sudo, or a live browser.
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/bin"
export CI_FAKE_LOG="$tmp/log" CI_FAKE_STATE="$tmp/state"
cat > "$tmp/bin/timeout" <<'SH'
#!/usr/bin/env bash
shift 2
exec "$@"
SH
cat > "$tmp/bin/sleep" <<'SH'
#!/usr/bin/env bash
exit 0
SH
cat > "$tmp/bin/npm" <<'SH'
#!/usr/bin/env bash
echo "npm $*" >> "$CI_FAKE_LOG"
exit 0
SH
cat > "$tmp/bin/npx" <<'SH'
#!/usr/bin/env bash
echo "npx $*" >> "$CI_FAKE_LOG"
if [[ "$*" == *"install-deps"* ]]; then
  [[ "${MODE:-}" != nativefail ]]; exit
fi
if [[ "${MODE:-}" == downloadfail ]]; then exit 1; fi
if [[ "${MODE:-}" == retry && ! -e "$CI_FAKE_STATE.download" ]]; then
  touch "$CI_FAKE_STATE.download"; exit 1
fi
exit 0
SH
cat > "$tmp/bin/node" <<'SH'
#!/usr/bin/env bash
echo "node probe" >> "$CI_FAKE_LOG"
case "${MODE:-}" in
  launchfail|nativefail) exit 1 ;;
  fallback) if [[ ! -e "$CI_FAKE_STATE.probe" ]]; then touch "$CI_FAKE_STATE.probe"; exit 1; fi ;;
esac
exit 0
SH
cat > "$tmp/bin/sudo" <<'SH'
#!/usr/bin/env bash
echo "unexpected sudo" >> "$CI_FAKE_LOG"
exit 99
SH
chmod +x "$tmp/bin/"*
export PATH="$tmp/bin:$PATH"
run(){ rm -f "$CI_FAKE_STATE."*; : > "$CI_FAKE_LOG"; MODE="$1" bash "$root/scripts/ci/install-chromium.sh"; }
run ok
grep -q 'playwright@1.56.0' "$CI_FAKE_LOG"
grep -q 'node probe' "$CI_FAKE_LOG"
! grep -q 'install-deps' "$CI_FAKE_LOG"
run retry
[[ "$(grep -c 'playwright install chromium' "$CI_FAKE_LOG")" == 2 ]]
run fallback
[[ "$(grep -c 'node probe' "$CI_FAKE_LOG")" == 2 ]]
[[ "$(grep -c 'install-deps' "$CI_FAKE_LOG")" == 1 ]]
if run downloadfail; then echo "Download failure was swallowed"; exit 1; fi
[[ "$(grep -c 'playwright install chromium' "$CI_FAKE_LOG")" == 2 ]]
! grep -q 'node probe' "$CI_FAKE_LOG"
if run nativefail; then echo "Native failure was swallowed"; exit 1; fi
[[ "$(grep -c 'install-deps' "$CI_FAKE_LOG")" == 1 ]]
if run launchfail; then echo "Final launch failure was swallowed"; exit 1; fi
[[ "$(grep -c 'node probe' "$CI_FAKE_LOG")" == 2 ]]
if bash "$root/scripts/ci/install-chromium.sh" --unknown; then echo "Invalid arguments accepted"; exit 1; fi
echo "PASS: happy path, download retry, fallback and three failure paths."
