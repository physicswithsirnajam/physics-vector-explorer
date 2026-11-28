#!/usr/bin/env python3
"""V258 teacher-only raster comparisons; does not approve student-scored SVG use.

Requires CairoSVG (installed only by the V258 GitHub Action).
Outputs an offline review bundle with original unchanged SVGs, an accessible
horizontal-pan HTML viewer and four full-figure shrink comparisons per image.
"""
from __future__ import annotations

import json
import shutil
import struct
from pathlib import Path

from cairosvg import svg2png

ROOT = Path(__file__).resolve().parents[1]
REPORT = ROOT / "quality/unit08/unit08-v258-pv-diagram-geometry-accessibility-review.json"
SOURCE_HTML = ROOT / "quality/unit08/unit08-v258-pv-diagram-teacher-preview.html.template"
OUTPUT = ROOT / "quality/unit08/generated-v258-visuals"


def dimensions(path: Path) -> tuple[int, int]:
    data = path.read_bytes()[:24]
    if not data.startswith(b"\x89PNG\r\n\x1a\n") or data[12:16] != b"IHDR":
        raise ValueError(f"Not a PNG: {path}")
    return struct.unpack(">II", data[16:24])


def build() -> None:
    report = json.loads(REPORT.read_text(encoding="utf-8"))
    assert report["version"] == "V258"
    assert len(report["findings"]) == 2

    OUTPUT.mkdir(parents=True, exist_ok=True)
    figure_dir = OUTPUT / "figures"
    raster_dir = OUTPUT / "raster"
    figure_dir.mkdir(exist_ok=True)
    raster_dir.mkdir(exist_ok=True)
    shutil.copyfile(SOURCE_HTML, OUTPUT / "index.html")

    manifest = {
        "purpose": "Teacher review raster comparisons; NOT student publication or human visual certification",
        "version": "V258",
        "viewportWidthsCssPixels": [360, 390, 960, 1280],
        "reviewerInstruction": "At 360/390, the full resized raster makes labels too small. Instead open index.html and horizontally pan the original 960-pixel SVG with a full-size text table.",
        "generated": [],
    }

    for item in report["findings"]:
        source = ROOT / item["figurePath"]
        if not source.exists():
            raise FileNotFoundError(source)
        shutil.copyfile(source, figure_dir / source.name)
        w_native = item["intendedViewBox"][2]
        h_native = item["intendedViewBox"][3]
        if w_native != 960:
            raise ValueError("Unexpected native SVG width")
        for width in manifest["viewportWidthsCssPixels"]:
            name = f"{item['sourceReviewId'].replace(':', '-')}-full-scaled-{width}px.png"
            outfile = raster_dir / name
            svg2png(url=str(source), write_to=str(outfile), output_width=width)
            pngw, pngh = dimensions(outfile)
            if pngw != width or abs(pngh - h_native * width / w_native) > 1.1:
                raise ValueError(f"Unexpected rendered pixels {pngw}×{pngh} for {source.name}")
            if outfile.stat().st_size < 4000:
                raise ValueError(f"Rendered preview unexpectedly small: {outfile.name}")
            manifest["generated"].append(
                {
                    "sourceReviewId": item["sourceReviewId"],
                    "relativePath": f"raster/{name}",
                    "widthPixels": pngw,
                    "heightPixels": pngh,
                    "mode": "whole-image downscale for comparison (NOT the recommended mobile viewer)",
                }
            )
    assert len(manifest["generated"]) == 8
    (OUTPUT / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("V258 raster evidence generated: 8 PNG comparisons + full-width accessible teacher-only HTML with both original SVGs.")


if __name__ == "__main__":
    build()
