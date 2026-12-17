#!/usr/bin/env python3
"""Fails when two frames in a screenshot set show the same screen.

A hash comparison is not enough: two pictures of the same screen a few pixels apart (a scroll
offset, a clock in the status bar) have different bytes and pass it. This compares every frame with
every other one on the pixels and reports any pair that is closer than the threshold.

Usage: compare-frames.py <directory> [min-percent-difference]
Exit 0 when every pair is distinct, 1 when a pair is too similar.
"""

import glob
import itertools
import os
import sys

from PIL import Image

THRESHOLD = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0


def signature(path):
    return list(Image.open(path).convert("RGB").resize((80, 160)).getdata())


def difference(a, b):
    differing = sum(
        1 for left, right in zip(a, b)
        if abs(left[0] - right[0]) + abs(left[1] - right[1]) + abs(left[2] - right[2]) > 36 * 3
    )
    return 100.0 * differing / max(1, len(a))


def main():
    directory = sys.argv[1] if len(sys.argv) > 1 else "."
    files = sorted(glob.glob(os.path.join(directory, "*.png")))
    signatures = {path: signature(path) for path in files}
    failures = 0
    for left, right in itertools.combinations(files, 2):
        percent = difference(signatures[left], signatures[right])
        if percent < THRESHOLD:
            failures += 1
            print("SAME SCREEN: %s and %s differ by only %.1f%% (threshold %.1f%%)"
                  % (os.path.basename(left), os.path.basename(right), percent, THRESHOLD))
    if failures:
        print("FAIL: %d pair(s) show the same screen" % failures)
        return 1
    print("all %d frames are distinct (every pair differs by at least %.1f%%)" % (len(files), THRESHOLD))
    return 0


if __name__ == "__main__":
    sys.exit(main())
