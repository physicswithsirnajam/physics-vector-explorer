#!/usr/bin/env bash
# Use the hosted runner's installed libraries first. Never skip the actual browser probe.
set -euo pipefail
case "${1:-}" in
  "") pdf_tools=0 ;;
  --pdf-tools) pdf_tools=1 ;;
  *) echo "Usage: $0 [--pdf-tools]" >&2; exit 2 ;;
esac
if (( $# > 1 )); then echo "Unexpected arguments" >&2; exit 2; fi

retry_bounded() {
  local attempts="$1" seconds="$2" n
  shift 2
  for ((n=1; n<=attempts; n++)); do
    if timeout --kill-after=10s "${seconds}s" "$@"; then return 0; fi
    echo "Attempt $n/$attempts failed: $*" >&2
    if (( n < attempts )); then sleep 5; fi
  done
  return 1
}

retry_bounded 2 120 npm install --no-save --no-package-lock --ignore-scripts playwright@1.56.0
retry_bounded 2 120 npx --no-install playwright install chromium

probe_browser() {
  timeout --kill-after=10s 30s node -e '
    const {chromium}=require("playwright");
    (async()=>{const browser=await chromium.launch({headless:true});
      try { const page=await browser.newPage(); await page.setContent("<title>CI browser probe</title>");
        if(await page.title()!=="CI browser probe") throw Error("Chromium probe did not render");
      } finally { await browser.close(); }
    })().catch(e=>{console.error(e);process.exitCode=1});'
}

# A failed real launch is never treated as success. The fallback is bounded.
if ! probe_browser; then
  echo "Browser launch failed; attempting native dependency installation once." >&2
  retry_bounded 1 180 npx --no-install playwright install-deps chromium
  probe_browser
fi

if (( pdf_tools )); then
  if ! command -v pdftotext >/dev/null || ! command -v pdfinfo >/dev/null; then
    retry_bounded 2 90 sudo apt-get -o Acquire::Retries=1 -o Acquire::http::Timeout=15 -o Acquire::https::Timeout=15 update -qq
    retry_bounded 1 120 sudo apt-get -o Acquire::Retries=1 -o Acquire::http::Timeout=15 -o Acquire::https::Timeout=15 install -y -qq poppler-utils
  fi
  command -v pdftotext >/dev/null
  command -v pdfinfo >/dev/null
fi
echo "Pinned Chromium launch verified; required PDF tools verified when requested."
