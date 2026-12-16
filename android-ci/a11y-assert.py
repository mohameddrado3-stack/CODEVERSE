#!/usr/bin/env python3
"""Accessibility assertions on the Android UI tree.

The emulator matrix is the only place the real app runs on a real Android surface, so it is where
the things a screen reader depends on can be checked as facts rather than as intentions: every
tappable node has a name, the tab bar's tabs are named, and the RTL order is the one Arabic readers
expect (the first tab is the rightmost).

Usage: a11y-assert.py <ui-dump.xml> <package>
Exits non-zero with one line per failure.
"""

import re
import sys
import xml.etree.ElementTree as ET

TAB_LABELS = ["الرئيسية", "البكالوريا", "المحرر", "المساعد"]


def fail(message: str) -> None:
    print("A11Y FAIL: " + message, file=sys.stderr)
    global failures
    failures += 1


failures = 0


def main() -> int:
    if len(sys.argv) < 3:
        print("usage: a11y-assert.py <ui-dump.xml> <package>", file=sys.stderr)
        return 2
    path, package = sys.argv[1], sys.argv[2]
    try:
        tree = ET.parse(path)
    except ET.ParseError as error:
        print("A11Y FAIL: could not parse the UI dump: %s" % error, file=sys.stderr)
        return 1

    nodes = list(tree.iter("node"))
    if not nodes:
        fail("the UI dump has no nodes at all")
        return 1

    unnamed = []
    for node in nodes:
        if node.get("clickable") != "true":
            continue
        text = (node.get("text") or "").strip()
        desc = (node.get("content-desc") or "").strip()
        if text or desc:
            continue
        # A container that happens to be clickable is not a control; only nodes with a class that
        # renders something (buttons, images) must carry a name.
        klass = node.get("class") or ""
        if "Button" in klass or "ImageButton" in klass or "ImageView" in klass:
            bounds = node.get("bounds") or ""
            unnamed.append("%s %s" % (klass, bounds))
    if unnamed:
        fail("tappable controls with no text and no content description: " + "; ".join(unnamed[:5]))

    def centre_x(node):
        match = re.match(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", node.get("bounds") or "")
        if not match:
            return None
        return (int(match.group(1)) + int(match.group(3))) // 2

    tabs = []
    for node in nodes:
        label = ((node.get("text") or "") + " " + (node.get("content-desc") or "")).strip()
        for name in TAB_LABELS:
            if label.startswith(name):
                x = centre_x(node)
                if x is not None:
                    tabs.append((name, x))
                break
    if len(tabs) < 2:
        fail("the tab bar is not exposed to the accessibility tree (found %d named tabs)" % len(tabs))
    else:
        # Arabic reads right to left: the first tab has to sit to the right of the next one.
        ordered = [name for name, _ in tabs]
        xs = [x for _, x in tabs]
        if xs != sorted(xs, reverse=True):
            fail("tab order in the tree is not right-to-left: %s at %s" % (ordered, xs))
        else:
            print("a11y: tab bar names and RTL order OK: %s" % ", ".join(ordered))

    if failures == 0:
        print("a11y: no unnamed tappable controls, tab bar exposed, RTL order kept")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
