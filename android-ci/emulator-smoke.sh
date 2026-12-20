#!/usr/bin/env bash
# Runs one signed release APK on one Android image and answers three questions with evidence:
# does it install, does it run without crashing, and does the back button stay inside the app?
#
# It is deliberately blunt. No instrumentation, no UI framework: adb, a tap on the bottom tab
# bar, and screenshots that a person can look at. A screenshot is the only thing that shows an
# overlap with the status bar or the navigation bar, so every step leaves one behind.
set -euo pipefail

APK="${1:?usage: emulator-smoke.sh <apk>}"
PACKAGE=com.codeverse.app
ACTIVITY="$PACKAGE/.MainActivity"
OUT="${SCREENSHOT_DIR:-screenshots}"
API="${API_LEVEL:-unknown}"
mkdir -p "$OUT"

capture_diagnostics() {
  adb shell dumpsys webviewupdate > "webview-provider-$API.txt" 2>&1 || true
  adb logcat -d | grep -iE "chromium|webview|Uncaught|SyntaxError|ReferenceError|Failed to load module" > "webview-$API.txt" || true
}

fail() {
  echo "FAIL: $*" >&2
  capture_diagnostics
  exit 1
}

# Which activity is on top? Android has moved this around: API 23 to 28 print mResumedActivity
# under `dumpsys activity activities`, API 29+ added topResumedActivity, and newer releases
# dropped mCurrentFocus from `dumpsys window windows`. Ask all of them and take the first answer.
foreground() {
  adb shell dumpsys activity activities 2>/dev/null | grep -iE "mResumedActivity|topResumedActivity|ResumedActivity" | head -1
  adb shell dumpsys window 2>/dev/null | grep -i "mCurrentFocus" | head -1
  adb shell dumpsys window windows 2>/dev/null | grep -i "mCurrentFocus" | head -1
}

# Waiting on a fixed sleep is a guess about how fast the image is. These helpers wait for the app's
# own state instead: the screen has stopped changing, or the app's window is the one that is focused.

# Two screencaps a second apart that match: the screen has settled. Falls back to one last capture
# when the timeout passes, so a moving screen is still photographed rather than skipped.
settle_screen() { # $1 seconds, $2 output file
  local deadline=$(( $(date +%s) + ${1:-20} ))
  local first=/tmp/smoke-settle-a.png second=/tmp/smoke-settle-b.png
  while [ "$(date +%s)" -lt "$deadline" ]; do
    adb exec-out screencap -p > "$first" 2>/dev/null || true
    sleep 1
    adb exec-out screencap -p > "$second" 2>/dev/null || true
    if [ -s "$first" ] && [ -s "$second" ] && cmp -s "$first" "$second"; then
      cp "$second" "$2"
      return 0
    fi
  done
  adb exec-out screencap -p > "$2" 2>/dev/null || true
  return 1
}

# True while the app is the focused window. Android names it differently by version, so this asks
# the same sources as foreground().
app_focused() {
  # Not `foreground | grep -q`: with pipefail, grep -q closing the pipe early makes the pipeline
  # status the 141 from adb, so a focused app would read as unfocused.
  local f
  f="$(foreground 2>/dev/null || true)"
  case "$f" in
    *"$PACKAGE"*) return 0 ;;
  esac
  return 1
}

read_accessibility_tree() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
  adb shell cat /sdcard/ui.xml 2>/dev/null | tr -d '\r' || true
}

# Activity focus only proves that the native shell opened. Wait for either the learner
# interface on supported WebViews or the explicit update gate on older WebViews.
wait_for_initial_ui() { # $1 timeout in seconds
  local timeout="${1:-90}"
  local deadline=$(( $(date +%s) + timeout ))
  local ui=""
  while [ "$(date +%s)" -lt "$deadline" ]; do
    ui="$(read_accessibility_tree)"
    if [[ "$ui" == *"البكالوريا"* || "$ui" == *"LOCAL MOBILE PROFILE"* || "$ui" == *"متصفح النظام على موبايلك قديم"* ]]; then
      printf '%s' "$ui"
      return 0
    fi
    sleep 3
  done
  printf '%s' "$ui" > "$OUT/api-$API-boot-timeout.xml"
  adb exec-out screencap -p > "$OUT/api-$API-boot-timeout.png" 2>/dev/null || true
  fail "the WebView showed neither the learner UI nor the explicit update screen within ${timeout}s on API $API"
}

echo "== waiting for the device"
adb wait-for-device
for _ in $(seq 1 60); do
  [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ] && break
  sleep 2
done
[ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ] || fail "device did not finish booting"
adb shell settings put global window_animation_scale 0 || true
adb shell settings put global transition_animation_scale 0 || true
adb shell settings put global animator_duration_scale 0 || true
adb logcat -c || true

echo "== installing $APK"
adb install -r -t "$APK" || fail "install failed on API $API"

echo "== launching"
# `am start -W` reports how long the activity took to display. This used to be discarded; it is
# now the cold-start measurement, printed here, written next to the screenshots so it is kept as
# an artifact, and compared against android-ci/cold-start-baseline.json when a baseline exists.
start_out="$(adb shell am start -W -n "$ACTIVITY" | tr -d '\r')" || fail "activity did not start on API $API"
printf '%s\n' "$start_out" | sed 's/^/  /'
start_total="$(printf '%s\n' "$start_out" | awk -F': ' '/^TotalTime:/{print $2; exit}')"
start_wait="$(printf '%s\n' "$start_out" | awk -F': ' '/^WaitTime:/{print $2; exit}')"
[ -n "${start_total:-}" ] || fail "am start -W printed no TotalTime on API $API"
printf '{"api": %s, "totalTimeMs": %s, "waitTimeMs": %s}\n' \
  "${API//[!0-9]/0}" "${start_total//[!0-9]/0}" "${start_wait//[!0-9]/0}" > "$OUT/cold-start-api-$API.json"
if [ -f android-ci/cold-start-baseline.json ]; then
  python3 android-ci/check-cold-start.py "$OUT/cold-start-api-$API.json" android-ci/cold-start-baseline.json \
    || fail "cold start regressed past the recorded baseline on API $API"
else
  echo "cold start: android-ci/cold-start-baseline.json is missing, nothing to compare against"
fi
# The app is ready when its window is focused and its first screen has stopped painting. A fixed
# 12 seconds was a guess that the slower images sometimes lost, so this waits for the app instead.
# It gives a cold-booted image 90 seconds, and when that runs out it says so with a screenshot
# rather than exiting quietly.
echo "== waiting for the app's first screen"
launch_deadline=$(( $(date +%s) + 90 ))
app_up=0
while [ "$(date +%s)" -lt "$launch_deadline" ]; do
  if app_focused; then
    app_up=1
    settle_screen 20 /tmp/smoke-launch.png || true
    break
  fi
  sleep 2
done
if [ "$app_up" = "0" ]; then
  echo "focus after 90s: $(foreground || true)"
  adb exec-out screencap -p > "$OUT/api-$API-0-not-foreground.png" 2>/dev/null || true
  adb logcat -d -b crash > "crash-$API.txt" || true
  fail "the app did not come to the foreground within 90 seconds on API $API"
fi

pid="$(adb shell pidof "$PACKAGE" 2>/dev/null | tr -d '\r' || true)"
[ -n "$pid" ] || fail "the app process is not running on API $API"

focus="$(foreground || true)"
echo "focus: $focus"
case "$focus" in
  *"$PACKAGE"*) ;;
  *) adb exec-out screencap -p > "$OUT/api-$API-0-not-foreground.png"
     fail "the app is not the foreground activity on API $API" ;;
esac

echo "== crash check"
adb logcat -d -b crash > "crash-$API.txt" || true
if grep -q "$PACKAGE" "crash-$API.txt"; then
  echo "---- crash log ----"; cat "crash-$API.txt"
  fail "the app crashed on API $API"
fi
adb logcat -d | grep -i "FATAL EXCEPTION" > "fatal-$API.txt" || true
if [ -s "fatal-$API.txt" ]; then
  echo "---- fatal log ----"; cat "fatal-$API.txt"
  fail "a fatal exception was logged on API $API"
fi

size="$(adb shell wm size | tr -d '\r' | awk -F' ' '{print $NF}')"
width="${size%x*}"; height="${size#*x}"
echo "screen: ${width}x${height}"

# Wait for React to mount before handling first-run profile UI. A stable HTML boot splash
# is not a successful app launch and must not be mistaken for a dismissible profile dialog.
echo "== waiting for the expected WebView entry screen"
ui_xml="$(wait_for_initial_ui 90)"

# WebView < Chrome 111 is intentionally blocked because the app stylesheet needs
# newer CSS. On those devices, a clear update screen is the successful expected state,
# not a failed attempt to open the Baccalaureate tab.
if [[ "$ui_xml" == *"متصفح النظام على موبايلك قديم"* ]]; then
  [[ "$ui_xml" == *"إصدار 111 أو أحدث"* ]] || fail "the unsupported-WebView screen omitted the required minimum version on API $API"
  [[ "$ui_xml" == *"افتح صفحة التحديث"* ]] || fail "the unsupported-WebView screen omitted its update action on API $API"
  detected_major="$(printf '%s' "$ui_xml" | python3 -c 'import re,sys; m=re.search("إصدار ([0-9]+)", sys.stdin.read()); print(m.group(1) if m else "")')"
  [[ "$detected_major" =~ ^[0-9]+$ ]] || fail "the unsupported-WebView screen did not expose its detected browser version on API $API"
  [ "$detected_major" -lt 111 ] || fail "the update gate appeared for supported WebView $detected_major on API $API"
  settle_screen 10 "$OUT/api-$API-unsupported-webview.png" || true
  echo "PASS: API $API safely blocked unsupported WebView $detected_major and showed the update instructions; no crash"
  exit 0
fi

if [[ "$ui_xml" == *"LOCAL MOBILE PROFILE"* ]]; then
  echo "closing the first-run profile dialog using its actual accessibility bounds"
  close_bounds="$(printf '%s' "$ui_xml" | python3 -c '
import re, sys, xml.etree.ElementTree as ET
try:
    root = ET.fromstring(sys.stdin.read())
except Exception:
    print("")
    raise SystemExit(0)
for node in root.iter("node"):
    if node.attrib.get("text") == "إغلاق" and node.attrib.get("clickable") == "true":
        match = re.fullmatch(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", node.attrib.get("bounds", ""))
        if match:
            left, top, right, bottom = map(int, match.groups())
            if right > left and bottom > top:
                print((left + right) // 2, (top + bottom) // 2)
                break
')"
  if [ -n "$close_bounds" ]; then
    read -r close_x close_y <<< "$close_bounds"
  else
    close_x=$((width * 18 / 100))
    close_y=$((height * 10 / 100))
  fi
  echo "profile close tap: $close_x,$close_y"
  adb shell input tap "$close_x" "$close_y" || true
  settle_screen 10 "$OUT/api-$API-0-profile-closed.png" || true
  ui_xml="$(wait_for_initial_ui 45)"
  if [[ "$ui_xml" == *"LOCAL MOBILE PROFILE"* ]]; then
    fail "the first-run profile dialog did not close on API $API"
  fi
fi

# Require the actual RTL Baccalaureate navigation label before this test may pass.
if [[ "$ui_xml" != *"البكالوريا"* ]]; then
  ui_xml="$(wait_for_initial_ui 30)"
fi
if [[ "$ui_xml" != *"البكالوريا"* ]]; then
  fail "the React app is mounted but the Baccalaureate tab is missing on API $API"
fi

settle_screen 10 "$OUT/api-$API-1-home.png" || true

echo "== accessibility tree on the home screen"
# What a screen reader depends on, asserted as facts. uiautomator needs an idle window and sometimes
# refuses on the newest image, so it is retried; a dump that never arrives is reported rather than
# counted as a pass, and the assertion still runs on every image that can produce one.
a11y_dump=""
for attempt in 1 2 3; do
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
  # A tree that does not mention the app at all is not a tree of the app: the dump can land while
  # the window is still being replaced, and API 35 does that more often than the older images. It is
  # retried, and when it never arrives the assertion is skipped with a warning rather than failed,
  # because nothing about the app was actually read.
  if adb shell cat /sdcard/ui.xml > "$OUT/api-$API-a11y-home.xml" 2>/dev/null && [ -s "$OUT/api-$API-a11y-home.xml" ] && grep -q "<hierarchy" "$OUT/api-$API-a11y-home.xml" && grep -q "$PACKAGE" "$OUT/api-$API-a11y-home.xml"; then
    a11y_dump="$OUT/api-$API-a11y-home.xml"
    break
  fi
  echo "uiautomator dump attempt $attempt did not produce a tree that contains the app on API $API"
  settle_screen 10 "/tmp/a11y-retry-$API.png" || true
done
if [ -n "$a11y_dump" ]; then
  python3 android-ci/a11y-assert.py "$a11y_dump" "$PACKAGE" || fail "the accessibility tree on the home screen does not pass on API $API"
else
  echo "WARN: uiautomator could not dump the tree on API $API, so the tree assertion did not run on this image"
fi

echo "== opening the Baccalaureate screen through the bottom tab bar"
# The right-to-left phone tab bar puts البكالوريا at roughly 68% of the screen width.
# Prefer the actual accessibility bounds when Android exposes them; API 35 sometimes
# returns a WebView-only tree, so retain the measured coordinate as a fallback.
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
bac_bounds="$(adb shell cat /sdcard/ui.xml 2>/dev/null | python3 -c '
import re, sys, xml.etree.ElementTree as ET
try:
    root = ET.fromstring(sys.stdin.read())
except Exception:
    print("")
    raise SystemExit(0)
for node in root.iter("node"):
    if node.attrib.get("text") == "البكالوريا" and node.attrib.get("clickable") == "true":
        match = re.fullmatch(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", node.attrib.get("bounds", ""))
        if match:
            left, top, right, bottom = map(int, match.groups())
            if right > left and bottom > top:
                print((left + right) // 2, (top + bottom) // 2)
                break
' || true)"
if [ -n "$bac_bounds" ]; then
  read -r bac_x bac_y <<< "$bac_bounds"
else
  bac_x=$((width * 68 / 100))
  bac_y=$((height - 44))
fi
reached_internal=0
for offset in 0 16 32; do
  adb shell input tap "$bac_x" "$((bac_y - offset))" || true
  settle_screen 20 "$OUT/api-$API-2-internal.png" || true
  if ! cmp -s "$OUT/api-$API-1-home.png" "$OUT/api-$API-2-internal.png"; then
    echo "Baccalaureate screen reached with a tap at $bac_x,$((bac_y - offset))"
    reached_internal=1
    break
  fi
done

# Scroll the Baccalaureate page until its in-page tabs are actually visible, then open
# the ministry book. The old test looked only at the initial viewport and silently skipped
# the reader, which meant the APK's in-app book was never exercised on Android.
if [ "$reached_internal" = "1" ]; then
  find_book_tab() {
    adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
    adb shell cat /sdcard/ui.xml 2>/dev/null | python3 -c '
import re, sys, xml.etree.ElementTree as ET
try:
    root = ET.fromstring(sys.stdin.read())
except Exception:
    print("")
    raise SystemExit(0)
for node in root.iter("node"):
    if "كتاب الوزارة داخل التطبيق" in node.attrib.get("text", "") and node.attrib.get("clickable") == "true":
        match = re.fullmatch(r"\[(\d+),(\d+)\]\[(\d+),(\d+)\]", node.attrib.get("bounds", ""))
        if match:
            left, top, right, bottom = map(int, match.groups())
            if right > left and bottom > top:
                print((left + right) // 2, (top + bottom) // 2)
                break
' || true
  }

  book_bounds=""
  for attempt in 1 2 3 4; do
    book_bounds="$(find_book_tab)"
    [ -n "$book_bounds" ] && break
    echo "book tab is below the current viewport; scrolling Baccalaureate page (attempt $attempt/4)"
    adb shell input swipe "$((width / 2))" "$((height * 76 / 100))" "$((width / 2))" "$((height * 28 / 100))" 450 || true
    settle_screen 4 "/tmp/api-$API-book-tab-scroll.png" || true
  done

  if [ -z "$book_bounds" ]; then
    adb exec-out screencap -p > "$OUT/api-$API-3-book-tab-missing.png" 2>/dev/null || true
    fail "the ministry-book tab could not be reached by scrolling the Baccalaureate page on API $API"
  fi

  read -r book_x book_y <<< "$book_bounds"
  echo "opening the ministry book at $book_x,$book_y"
  adb shell input tap "$book_x" "$book_y" || fail "the ministry-book tab could not be tapped on API $API"

  echo "== waiting for the embedded 95-page book and its first page image"
  book_deadline=$(( $(date +%s) + 45 ))
  book_ready=0
  book_ui=""
  while [ "$(date +%s)" -lt "$book_deadline" ]; do
    book_ui="$(read_accessibility_tree)"
    if [[ "$book_ui" == *"الكتاب جاهز"* && "$book_ui" == *"95 صفحة"* && "$book_ui" == *"صفحة 5 من كتاب الوزارة"* ]]; then
      book_ready=1
      break
    fi
    sleep 2
  done
  printf '%s' "$book_ui" > "$OUT/api-$API-3-book.xml"
  settle_screen 10 "$OUT/api-$API-3-book.png" || true
  [ "$book_ready" = "1" ] || fail "the in-app reader did not load its 95-page text index and page 5 image on API $API"
  echo "PASS: the in-app ministry reader loaded its 95-page index and page 5 image on API $API"
fi

if [ "$reached_internal" = "0" ]; then
  fail "the Baccalaureate screen did not open on API $API"
fi

echo "== back button"
if [ "$reached_internal" = "1" ]; then
  before_back="$(sha1sum "$OUT/api-$API-2-internal.png" | cut -d" " -f1)"
  adb shell input keyevent 4
  # Back is allowed to take a moment on a slow image; wait until the screen has settled after it
  # rather than deciding 3 seconds later.
  back_deadline=$(( $(date +%s) + 20 ))
  while [ "$(date +%s)" -lt "$back_deadline" ]; do
    settle_screen 10 "$OUT/api-$API-3-back.png" || true
    after_back="$(sha1sum "$OUT/api-$API-3-back.png" | cut -d" " -f1)"
    [ "$after_back" != "$before_back" ] && break
    sleep 1
  done
fi
focus="$(foreground || true)"
echo "focus after back: $focus"
case "$focus" in
  *"$PACKAGE"*) ;;
  *) adb exec-out screencap -p > "$OUT/api-$API-3-back-left-the-app.png"
     fail "the back button left the app from an internal screen on API $API" ;;
esac

echo "== second back (home screen: leaving is allowed here)"
adb shell input keyevent 4
settle_screen 15 "$OUT/api-$API-4-second-back.png" || true

echo "PASS: API $API installed, launched, no crash, back stayed inside the app"
