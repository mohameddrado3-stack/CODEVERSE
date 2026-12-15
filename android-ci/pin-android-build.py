#!/usr/bin/env python3
"""Pin the debug signing key and the build number on the Android project Capacitor generates.

`npx cap add android` writes a fresh android/ project with versionCode 1, versionName "1.0"
and no signingConfigs, so Android Gradle falls back to a debug keystore created new on every
runner. Two builds then carry different signing certificates and the second refuses to install
over the first. This script copies the committed debug keystore into the app module, signs the
debug build with it, and takes versionCode and versionName from the CI run number.
"""

import os
import pathlib
import re
import shutil
import sys

run = os.environ.get("RUN_NUMBER", "").strip()
if not run.isdigit():
    sys.exit("RUN_NUMBER must be a whole number (github.run_number), got %r" % run)

store_pass = os.environ.get("ANDROID_STORE_PASS", "").strip()
key_alias = os.environ.get("ANDROID_KEY_ALIAS", "").strip()
key_pass = os.environ.get("ANDROID_KEY_PASS", "").strip()
missing = [name for name, value in (("ANDROID_STORE_PASS", store_pass), ("ANDROID_KEY_ALIAS", key_alias), ("ANDROID_KEY_PASS", key_pass)) if not value]
if missing:
    sys.exit("missing repository secret(s): " + ", ".join(missing))

root = pathlib.Path(__file__).resolve().parent.parent
gradle = root / "android" / "app" / "build.gradle"
keystore = root / "android-ci" / "debug.keystore"

if not gradle.exists():
    sys.exit("android/app/build.gradle not found; run `npx cap add android` first")
if not keystore.exists():
    sys.exit("android-ci/debug.keystore is missing")

shutil.copyfile(keystore, root / "android" / "app" / "debug.keystore")
source = gradle.read_text(encoding="utf-8")

source, code_hits = re.subn(r"versionCode\s+\d+", "versionCode %s" % run, source, count=1)
source, name_hits = re.subn(r'versionName\s+"[^"]*"', 'versionName "0.1.%s"' % run, source, count=1)
if code_hits != 1 or name_hits != 1:
    sys.exit("could not find versionCode and versionName in android/app/build.gradle")

signing = """
    signingConfigs {
        debug {
            storeFile file("debug.keystore")
            storeType "PKCS12"
            storePassword "%s"
            keyAlias "%s"
            keyPassword "%s"
        }
    }
""" % (store_pass, key_alias, key_pass)
if "signingConfigs" not in source:
    source = source.replace("android {", "android {" + signing, 1)

if "signingConfig signingConfigs.debug" not in source:
    source = source.replace(
        "buildTypes {",
        "buildTypes {\n        debug {\n            signingConfig signingConfigs.debug\n        }",
        1,
    )

gradle.write_text(source, encoding="utf-8")

for line in source.splitlines():
    if any(token in line for token in ("versionCode", "versionName", "signingConfig", "storeFile", "keyAlias")):
        print(line.strip())
print("signed with android-ci/debug.keystore, versionCode %s, versionName 0.1.%s" % (run, run))
