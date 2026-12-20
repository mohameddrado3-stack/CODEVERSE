#!/usr/bin/env python3
"""Pin the CI keystore and the build number on the committed Android project.

The Android project is in version control now, so this script no longer generates signing
configuration: `android/app/build.gradle` already has a release signingConfig that reads the
keystore path and passwords from the environment. What is left is the two things that must
change on every build and must never be committed:

1. The keystore itself, decoded from the ANDROID_KEYSTORE_B64 secret into
   android/app/release.keystore. It is the same certificate the installed build was signed with
   (SHA256 76:A0:8A:72:...:34:95), which is what lets the new APK install over it.
2. versionCode from the CI run number, and versionName as semver, so no two builds collide.
"""

import os
import pathlib
import re
import shutil
import sys

run = os.environ.get("RUN_NUMBER", "").strip()
if not run.isdigit():
    sys.exit("RUN_NUMBER must be a whole number (github.run_number), got %r" % run)

# The app's semver comes from package.json; the build number is the patch position, so
# versionName reads 0.1.<run> and versionCode is the same number. Both increase monotonically.
root = pathlib.Path(__file__).resolve().parent.parent
gradle = root / "android" / "app" / "build.gradle"
keystore = root / "android-ci" / "release.keystore"

if not gradle.exists():
    sys.exit("android/app/build.gradle is missing; the Android project must be committed")

if not keystore.exists():
    sys.exit("android-ci/release.keystore is missing; decode ANDROID_KEYSTORE_B64 first")

shutil.copyfile(keystore, root / "android" / "app" / "release.keystore")
source = gradle.read_text(encoding="utf-8")

# The major.minor comes from package.json, the CI run number is the patch position. The
# docstring above always said this; the code hardcoded 0.1 and drifted from it.
import json

app_version = json.loads((root / "package.json").read_text(encoding="utf-8")).get("version", "0.1.0")
major_minor = ".".join(app_version.split(".")[:2]) or "0.1"
release_name = "%s.%s" % (major_minor, run)

source, code_hits = re.subn(r"versionCode\s+\d+", "versionCode %s" % run, source, count=1)
source, name_hits = re.subn(r'versionName\s+"[^"]*"', 'versionName "%s"' % release_name, source, count=1)
if code_hits != 1 or name_hits != 1:
    sys.exit("could not find versionCode and versionName in android/app/build.gradle")

gradle.write_text(source, encoding="utf-8")

for line in source.splitlines():
    if any(token in line for token in ("versionCode", "versionName", "signingConfig", "storeFile", "keyAlias")):
        print(line.strip())
print("keystore copied, versionCode %s, versionName %s" % (run, release_name))
