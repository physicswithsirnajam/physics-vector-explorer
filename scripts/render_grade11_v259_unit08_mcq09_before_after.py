#!/usr/bin/env python3
"""V259 teacher-only before/after MCQ 9 axis-origin comparison artifact.

Renders unchanged V252 and independently proposed V259 960x560 SVGs at
360/390/960/1280 widths; no student-facing or teacher-approved output.
"""
from __future__ import annotations

import json
import shutil
import struct
from pathlib import Path

from cairosvg import svg2png

ROOT = Path(__file__).resolve().parents[1]
REVIEW = ROOT / "quality/unit08/unit08-v259-mcq09-proposed-axis-zero-correction-review.json"
TEMPLATE = ROOT / "quality/unit08/unit08-v259-mcq09-before-after-teacher-preview.html.template"
OUTPUT = ROOT / "quality/unit08/generated-v259-axis-review"


def png_dimensions(data: bytes) -> tuple[int, int]:
    if not data.startswith(b"\x89PNG\r\n\x1a\n") or data[12:16] != b"IHDR":
        raise ValueError("Invalid PNG header")
    return struct.unpack(">II", data[16:24])


def main() -> None:
    source = json.loads(REVIEW.read_text(encoding="utf-8"))
    assert source["version"] == "V259"
    assert source["decisions"]["ownerScoredRelease"] == "HOLD"
    assert source["scope"]["originalSVGUnmodified"] is True

    figure_dir = OUTPUT / "figures"
    raster_dir = OUTPUT / "raster"
    figure_dir.mkdir(parents=True, exist_ok=True)
    raster_dir.mkdir(parents=True, exist_ok=True)

    shutil.copyfile(TEMPLATE, OUTPUT / "index.html")
    variants = {
        "original-v252": source["basis"]["sourceDiagram"],
        "proposed-v259": source["basis"]["newCorrectedVariant"],
    }
    manifest = {
        "version": "V259",
        "purpose": "Offline teacher comparison only; not a released student question or human approval",
        "sourcePaths": variants,
        "viewportWidths": [360, 390, 960, 1280],
        "originalSourceRetained": True,
        "teacherGraphicApproval": "PENDING",
        "teacherKeyApproval": "PENDING",
        "ownerStudentRelease": "HOLD",
        "images": [],
    }

    for kind, relative in variants.items():
        svg = ROOT / relative
        if not svg.is_file():
            raise FileNotFoundError(str(svg))
        shutil.copyfile(svg, figure_dir / svg.name)
        for requested_width in manifest["viewportWidths"]:
            dest = raster_dir / f"{kind}-full-scaled-{requested_width}px.png"
            svg2png(url=str(svg), write_to=str(dest), output_width=requested_width)
            data = dest.read_bytes()
            actual_w, actual_h = png_dimensions(data)
            expected_h = round(560 * requested_width / 960)
            if actual_w != requested_width or abs(actual_h - expected_h) > 1:
                raise ValueError(f"Unexpected raster size {dest}: {actual_w}x{actual_h}")
            if len(data) <= 4000:
                raise ValueError(f"Too little raster evidence in {dest}")
            manifest["images"].append(
                {
                    "variant": kind,
                    "file": f"raster/{dest.name}",
                    "widthPx": actual_w,
                    "heightPx": actual_h,
                    "downscaledOnNarrowViewport": requested_width < 960,
                }
            )

    if len(manifest["images"]) != 8:
        raise AssertionError("Expected exactly 8 raster comparison images")
    (OUTPUT / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print("V259 PASS: eight before/after PNGs, two separate original/proposed SVGs, and private offline index.html generated")


if __name__ == "__main__":
    main()
