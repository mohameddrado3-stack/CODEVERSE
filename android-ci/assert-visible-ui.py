#!/usr/bin/env python3
"""Fail when an Android screenshot still contains only the inline CODEVERSE boot screen."""

import argparse
import sys
from PIL import Image


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("image")
    parser.add_argument("--quiet", action="store_true")
    args = parser.parse_args()

    try:
        image = Image.open(args.image).convert("RGB")
    except Exception as exc:
        print("SCREEN ASSERTION ERROR: could not read screenshot:", exc, file=sys.stderr)
        return 2

    width, height = image.size
    if width < 100 or height < 200:
        print(f"SCREEN ASSERTION ERROR: unexpected screenshot size {width}x{height}", file=sys.stderr)
        return 2

    # Ignore the status bar and the small animated boot logo/progress area. A real page or
    # the old-WebView compatibility card has readable content across the lower 75% of screen.
    crop = image.crop((0, int(height * 0.25), width, int(height * 0.96)))
    visible_pixels = sum(1 for red, green, blue in crop.getdata() if max(red, green, blue) >= 90)

    # The inline boot screen is intentionally almost black below its top-centre logo; the
    # known stuck-screen captures have zero qualifying pixels in this crop. Actual app pages,
    # including the first-run profile dialog, and the compatibility card are comfortably above
    # this threshold.
    if visible_pixels < 1000:
        print(
            f"SCREEN ASSERTION FAILED: only {visible_pixels} visible-content pixels "
            f"in the lower app area ({width}x{height}); still on the boot screen."
        )
        return 1

    if not args.quiet:
        print(f"Visible app surface detected: {visible_pixels} pixels in {width}x{height} screenshot.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
