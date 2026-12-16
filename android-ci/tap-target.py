#!/usr/bin/env python3
"""Find a control in a uiautomator dump and print the point to tap.

    tap-target.py ui.xml "الرئيسية" [--desc] [--contains] [--below 0.2] [--above 0.9]

Prints "x y" and exits 0 when it finds one, exits 1 when it does not. Matching is exact on text or
content-desc by default, because a substring match on Arabic picks the wrong card more often than
not; --contains is there for labels that carry a number after them.
"""
import re
import sys
import xml.etree.ElementTree as ET

BOUNDS = re.compile(r"\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]")


def centre(node, width, height):
    match = BOUNDS.match(node.get("bounds") or "")
    if not match:
        return None
    x1, y1, x2, y2 = (int(value) for value in match.groups())
    if x2 <= x1 or y2 <= y1:
        return None
    cx, cy = (x1 + x2) // 2, (y1 + y2) // 2
    return cx, cy, cx / width, cy / height


def main() -> int:
    path, target = sys.argv[1], sys.argv[2]
    desc = "--desc" in sys.argv
    contains = "--contains" in sys.argv
    low = high = None
    if "--below" in sys.argv:
        low = float(sys.argv[sys.argv.index("--below") + 1])
    if "--above" in sys.argv:
        high = float(sys.argv[sys.argv.index("--above") + 1])

    tree = ET.parse(path)
    root = tree.getroot()
    size = (root.get("bounds") or "")
    screen_w, screen_h = 1080, 2400
    match = BOUNDS.match(size)
    if match:
        screen_w = int(match.group(3)) or screen_w
        screen_h = int(match.group(4)) or screen_h

    best = None
    for node in root.iter("node"):
        label = (node.get("content-desc") if desc else node.get("text")) or ""
        label = label.strip()
        if not label:
            continue
        hit = (target in label) if contains else (label == target)
        if not hit:
            continue
        spot = centre(node, screen_w, screen_h)
        if not spot:
            continue
        cx, cy, rx, ry = spot
        if low is not None and ry < low:
            continue
        if high is not None and ry > high:
            continue
        # Prefer the smallest matching box: a label is often repeated on a wrapper and on the
        # control itself, and the wrapper's centre can land between two controls.
        area = (cx, cy)
        if best is None or node_area(node) < best[0]:
            best = (node_area(node), area)
    if best is None:
        print("not found: %s" % target, file=sys.stderr)
        return 1
    print("%d %d" % best[1])
    return 0


def node_area(node):
    match = BOUNDS.match(node.get("bounds") or "")
    if not match:
        return 10 ** 12
    x1, y1, x2, y2 = (int(value) for value in match.groups())
    return max(0, x2 - x1) * max(0, y2 - y1)


if __name__ == "__main__":
    raise SystemExit(main())
