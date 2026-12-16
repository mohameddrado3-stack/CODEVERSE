#!/usr/bin/env python3
"""Accessibility assertions on the Android UI tree.

The emulator matrix is the only place the real app runs on a real Android surface, so it asserts what
that surface can actually show: no tappable control without a name, and the app's own WebView present
in the tree.

WebView content is deliberately not walked here. Android exposes a WebView's DOM to uiautomator only
once a screen reader has asked for it, so the tab bar's names and the right-to-left order are asserted
in the browser check (`scripts/verify-a11y.mjs`), where the DOM is the real thing being tested. Saying
so matters: an assertion that silently passes because the tree was empty would be worse than none.

Usage: a11y-assert.py <ui-dump.xml> <package>
Exits non-zero with one line per failure.
"""

import re
import sys
import xml.etree.ElementTree as ET

failures = 0


def fail(message: str) -> None:
    global failures
    failures += 1
    print("A11Y FAIL: " + message, file=sys.stderr)


def centre_x(node):
    match = re.match(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", node.get("bounds") or "")
    if not match:
        return None
    return (int(match.group(1)) + int(match.group(3))) // 2


def main() -> int:
    if len(sys.argv) < 3:
        print("usage: a11y-assert.py <ui-dump.xml> <package>", file=sys.stderr)
        return 2
    path, package = sys.argv[1], sys.argv[2]
    try:
        tree = ET.parse(path)
    except ET.ParseError as error:
        fail("could not parse the UI dump: %s" % error)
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
        klass = node.get("class") or ""
        if "Button" in klass or "ImageButton" in klass or "ImageView" in klass:
            unnamed.append("%s %s" % (klass, node.get("bounds") or ""))
    if unnamed:
        fail("tappable controls with no text and no content description: " + "; ".join(unnamed[:5]))

    webviews = [node for node in nodes if "WebView" in (node.get("class") or "") or (node.get("package") or "") == package]
    if not webviews:
        fail("the app's own view is not in the accessibility tree at all")
    else:
        named = [node for node in webviews if (node.get("content-desc") or node.get("text") or "").strip()]
        print("a11y: %d app node(s) in the tree, %d with a name" % (len(webviews), len(named)))

    # The tab bar's order is asserted in the browser check; note here whether this dump could even
    # show it, so the evidence file explains itself.
    labels = [(node.get("text") or node.get("content-desc") or "").strip() for node in nodes]
    tab_names = [label for label in labels if label in ("الرئيسية", "البكالوريا", "المحرر", "المساعد")]
    if tab_names:
        xs = [centre_x(node) for node in nodes
              if (node.get("text") or node.get("content-desc") or "").strip() in ("الرئيسية", "البكالوريا", "المحرر", "المساعد")]
        if xs == sorted(xs, reverse=True):
            print("a11y: tab bar exposed and right-to-left: %s" % ", ".join(tab_names))
        else:
            fail("tab order in the tree is not right-to-left: %s at %s" % (tab_names, xs))
    else:
        print("a11y: WebView content is not walked by uiautomator here (expected without a screen reader); "
              "tab names and RTL order are asserted in scripts/verify-a11y.mjs")

    if failures == 0:
        print("a11y: no unnamed tappable controls and the app's view is in the tree")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
