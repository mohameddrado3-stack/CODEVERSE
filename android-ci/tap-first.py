#!/usr/bin/env python3
"""Print the point to tap on the first control inside the page, below the header.

    tap-first.py ui.xml [--min-y 80] [--bottom 100]

The app's own chrome reports real bounds in the accessibility tree, and so does whatever the page is
showing; the bottom tab bar does not, which is why it is tapped by position instead. This picks the
topmost clickable control in the band between the header and the tab bar, which on a list page is the
first card and on a lesson page is the first action.

Prints "x y", or exits 1 when the page shows no control at all.
"""
import re
import sys
import xml.etree.ElementTree as ET

BOUNDS = re.compile(r"\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]")


def bounds(node):
    match = BOUNDS.match(node.get("bounds") or "")
    if not match:
        return None
    x1, y1, x2, y2 = (int(value) for value in match.groups())
    if x2 - x1 < 8 or y2 - y1 < 8:
        return None
    return x1, y1, x2, y2


def main() -> int:
    path = sys.argv[1]
    min_y = int(sys.argv[sys.argv.index("--min-y") + 1]) if "--min-y" in sys.argv else 80
    bottom = int(sys.argv[sys.argv.index("--bottom") + 1]) if "--bottom" in sys.argv else 100

    root = ET.parse(path).getroot()
    height = 640
    match = BOUNDS.match(root.get("bounds") or "")
    if match:
        height = int(match.group(4)) or height
    limit = height - bottom

    candidates = []
    for node in root.iter("node"):
        if node.get("clickable") != "true":
            continue
        box = bounds(node)
        if not box:
            continue
        x1, y1, x2, y2 = box
        if y1 < min_y or y2 > limit:
            continue
        label = ((node.get("text") or "") + (node.get("content-desc") or "")).strip()
        if label in ("فتح القائمة", "تفعيل الوضع الفاتح", "تفعيل الوضع الداكن", "الملف الشخصي", "إغلاق القائمة"):
            continue
        candidates.append((y1, x1, (x1 + x2) // 2, (y1 + y2) // 2, label))
    if not candidates:
        print("no control in the page", file=sys.stderr)
        return 1
    candidates.sort()
    _, _, cx, cy, label = candidates[0]
    print("tapping %r" % label, file=sys.stderr)
    print("%d %d" % (cx, cy))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
