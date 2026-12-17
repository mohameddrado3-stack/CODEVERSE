#!/usr/bin/env python3
"""Assertions about a screenshot, so the tour cannot hand back the same frame twice.

Two checks, both on the pixels:

  theme <png> light|dark   mean luminance of the frame is in the band for that theme
  changed <before> <after> <min-percent>   at least that share of pixels differ

Exit 0 when the assertion holds, 1 when it does not, 2 on bad usage. The tour calls these after
every step and fails loudly instead of saving a picture of the wrong screen under the right name.
"""

import sys

try:
    from PIL import Image
except ImportError:  # pragma: no cover - the workflow installs pillow
    print("shot-assert: pillow is not installed", file=sys.stderr)
    sys.exit(2)

# A 320x640 dark screen sits around 20-40 mean luminance, a light one above 150. The band is wide
# because a mostly-white lesson page and a mostly-dark home screen are both legitimate frames.
THEME_BANDS = {"dark": (0, 90), "light": (140, 255)}


def mean_luminance(path):
    image = Image.open(path).convert("L").resize((32, 32))
    pixels = list(image.getdata())
    return sum(pixels) / len(pixels)


def changed_percent(before, after, pixel_threshold=36):
    a = list(Image.open(before).convert("RGB").resize((80, 160)).getdata())
    b = list(Image.open(after).convert("RGB").resize((80, 160)).getdata())
    differing = sum(
        1 for left, right in zip(a, b)
        if abs(left[0] - right[0]) + abs(left[1] - right[1]) + abs(left[2] - right[2]) > pixel_threshold * 3
    )
    return 100.0 * differing / max(1, len(a))


def main(argv):
    if len(argv) >= 4 and argv[1] == "theme":
        expected = argv[3]
        if expected not in THEME_BANDS:
            print("shot-assert: theme must be light or dark", file=sys.stderr)
            return 2
        low, high = THEME_BANDS[expected]
        value = mean_luminance(argv[2])
        ok = low <= value <= high
        print("theme %s: mean luminance %.0f, expected %d-%d -> %s" % (expected, value, low, high, "ok" if ok else "WRONG THEME"))
        return 0 if ok else 1

    if len(argv) >= 5 and argv[1] == "changed":
        minimum = float(argv[4])
        percent = changed_percent(argv[2], argv[3])
        ok = percent >= minimum
        print("changed: %.1f%% of pixels differ (needs %.1f%%) -> %s" % (percent, minimum, "ok" if ok else "SAME SCREEN"))
        return 0 if ok else 1

    print("usage: shot-assert.py theme <png> light|dark | changed <before> <after> <min-percent>", file=sys.stderr)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv))
