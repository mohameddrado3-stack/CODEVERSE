#!/usr/bin/env python3
"""Regression tests for Android accessibility-tree assertions."""

import subprocess
import sys
import tempfile
from pathlib import Path

ASSERTION = Path(__file__).with_name("a11y-assert.py")

def dump(labels):
    # Labels intentionally have different vertical positions, as happens when Arabic
    # text wraps at a small screen width. Their horizontal order is still correct RTL.
    nodes = [
        '<node class="android.webkit.WebView" package="com.codeverse.app" bounds="[0,0][320,640]" />'
    ]
    positions = {
        "الرئيسية": (243, 303),
        "البكالوريا": (187, 247),
        "المحرر": (130, 190),
        "المساعد": (73, 133),
    }
    for label, bottom in labels:
        left, right = positions[label]
        top = bottom - 24
        nodes.append(
            '<node class="android.widget.TextView" package="com.codeverse.app" '
            'text="%s" bounds="[%d,%d][%d,%d]" />'
            % (label, left, top, right, bottom)
        )
    return '<hierarchy>' + ''.join(nodes) + '</hierarchy>'

def run(xml):
    with tempfile.NamedTemporaryFile("w", encoding="utf-8", suffix=".xml") as handle:
        handle.write(xml)
        handle.flush()
        return subprocess.run(
            [sys.executable, str(ASSERTION), handle.name, "com.codeverse.app"],
            text=True, capture_output=True, check=False,
        )

def main():
    # This order deliberately differs from the labels' bottom-Y order.
    valid = run(dump([
        ("المحرر", 630),
        ("الرئيسية", 620),
        ("البكالوريا", 610),
        ("المساعد", 600),
    ]))
    if valid.returncode != 0 or "tab bar exposed and right-to-left" not in valid.stdout:
        print(valid.stdout, valid.stderr, file=sys.stderr)
        raise SystemExit("wrapped Arabic labels should pass when their X order is RTL")

    # Reversing the physical positions must fail even when vertical positions look correct.
    invalid_nodes = [
        '<node class="android.webkit.WebView" package="com.codeverse.app" bounds="[0,0][320,640]" />',
        '<node class="android.widget.TextView" package="com.codeverse.app" text="الرئيسية" bounds="[73,500][133,524]" />',
        '<node class="android.widget.TextView" package="com.codeverse.app" text="البكالوريا" bounds="[130,500][190,524]" />',
        '<node class="android.widget.TextView" package="com.codeverse.app" text="المحرر" bounds="[187,500][247,524]" />',
        '<node class="android.widget.TextView" package="com.codeverse.app" text="المساعد" bounds="[243,500][303,524]" />',
    ]
    invalid = run('<hierarchy>' + ''.join(invalid_nodes) + '</hierarchy>')
    if invalid.returncode == 0 or "tab order is not right-to-left" not in invalid.stderr:
        print(invalid.stdout, invalid.stderr, file=sys.stderr)
        raise SystemExit("a physically reversed tab bar must fail")

    print("a11y regression tests: passed (wrapped RTL labels pass; reversed layout fails)")

if __name__ == "__main__":
    main()
