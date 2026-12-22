# Standalone Waves worksheets on the common private review server

Use the exact signed Run #14 archive and its existing loopback workbench:
`python local-dev/math-foundation/student-journey/serve-cohort.py /path/to/public-run14.tar --units345-worksheets --unit6-linked-worksheets --unit9-waves-worksheets --port 38766`.
Unit 9 retains its canonical standalone URLs for fixed-string timing,
radial Doppler and the rectangular receiver. Older private shell files for
those exact three paths are still verified if supplied, but not stacked.
The repository binds approved source and candidate hashes; no publication
builder, production site, Firebase account or signing secret is used.

The receiver uses an intentional two-page A4 layout: givens, assumptions and
complete working first; model, square-law curve and current readings second.
The print copy restores the interactive DOM and preserves all guards.
Color and input/result behavior were checked real-size in Chromium. The
Doppler and receiver use underlined gold links on navy (10.08:1); comparable
standalone Unit9 headers were checked at 320 and 1280 px. The modern beats
page has no matching standalone header links and is not reported as a
sampled link contrast result. This is not physical printer or teacher review.

Run this directory's `verify-final.cjs` using existing Chromium via
`PSN_CHROMIUM` and Playwright, from a disposable output directory. It checks
two intentional printed pages with computed content, restored live DOM,
guards and actual header focus/contrast. Generation and distinct reviewer
evidence accompany the checkpoint archive.
