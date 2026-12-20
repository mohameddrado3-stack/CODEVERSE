#!/usr/bin/env python3
"""Verify that all 95 ministry-book pages and their searchable text are inside the APK."""

import json
import struct
import sys
import zipfile

EXPECTED_PAGES = 95
MIN_IMAGE_BYTES = 8_000
EXPECTED_HEIGHT = 2339
EXPECTED_WIDTHS = {1653, 1654}


def fail(message):
    print("BOOK APK CHECK FAILED: " + message, file=sys.stderr)
    raise SystemExit(1)


def image_dimensions(data, page):
    if len(data) < MIN_IMAGE_BYTES:
        fail(f"page {page} image is unexpectedly small ({len(data)} bytes)")
    if data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        fail(f"page {page} is not a RIFF/WebP image")
    if data[12:16] != b"VP8 " or data[23:26] != b"\x9d\x01\x2a":
        fail(f"page {page} is not a supported VP8 key-frame image")
    width, height = struct.unpack("<HH", data[26:30])
    return width & 0x3FFF, height & 0x3FFF


def main():
    if len(sys.argv) != 2:
        fail("usage: verify-book-assets.py <release.apk>")

    apk_path = sys.argv[1]
    with zipfile.ZipFile(apk_path) as archive:
        names = set(archive.namelist())
        text_path = "assets/public/book-text.json"
        if text_path not in names:
            fail("book-text.json is missing from the APK")
        try:
            pages = json.loads(archive.read(text_path).decode("utf-8"))
        except Exception as error:
            fail("book-text.json cannot be parsed: " + str(error))

        if not isinstance(pages, list) or len(pages) != EXPECTED_PAGES:
            fail(f"expected {EXPECTED_PAGES} text pages, found {len(pages) if isinstance(pages, list) else 'invalid data'}")

        by_number = {}
        for item in pages:
            if not isinstance(item, dict) or not isinstance(item.get("page"), int) or not isinstance(item.get("text"), str):
                fail("book-text.json contains an invalid page record")
            number = item["page"]
            if number in by_number:
                fail(f"duplicate text page {number}")
            if not item["text"].strip():
                fail(f"page {number} has no searchable text")
            by_number[number] = item["text"]

        total_image_bytes = 0
        for page in range(1, EXPECTED_PAGES + 1):
            if page not in by_number:
                fail(f"searchable text for page {page} is missing")
            path = f"assets/public/book-pages/p-{page:02d}.webp"
            if path not in names:
                fail(f"page image {path} is missing from the APK")
            data = archive.read(path)
            width, height = image_dimensions(data, page)
            if width not in EXPECTED_WIDTHS or height != EXPECTED_HEIGHT:
                fail(f"page {page} has unexpected dimensions {width}x{height}")
            total_image_bytes += len(data)

        bad_entry = archive.testzip()
        if bad_entry:
            fail("ZIP integrity check failed at " + bad_entry)

    print(
        f"book APK check: PASS — {EXPECTED_PAGES} WebP pages, "
        f"{EXPECTED_PAGES} searchable text pages, {total_image_bytes / 1024 / 1024:.2f} MB."
    )


if __name__ == "__main__":
    main()
