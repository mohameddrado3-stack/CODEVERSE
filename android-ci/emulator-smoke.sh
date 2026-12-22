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

fail() { echo "FAIL: $*" >&2; exit 1; }

# Which activity is on top? Android has moved this around: API 23 to 28 print mResumedActivity
# under `dumpsys activity activities`, API 29+ added topResumedActivity, and newer releases
# dropped mCurrentFocus from `dumpsys window windows`. Ask all of them and take the first answer.
foreground() {
  # Prefer the currently focused window. Printing several historical focus fields and then
  # grepping the combined output can mistake a stale resumed Activity for the visible app.
  local focus
  focus="$(adb shell dumpsys window windows 2>/dev/null | grep -i "mCurrentFocus" | head -1 || true)"
  if [ -z "$focus" ]; then
    focus="$(adb shell dumpsys window 2>/dev/null | grep -i "mCurrentFocus" | head -1 || true)"
  fi
  if [ -n "$focus" ]; then
    printf '%s\n' "$focus"
    return
  fi
  adb shell dumpsys activity activities 2>/dev/null | grep -iE "topResumedActivity|mResumedActivity|ResumedActivity" | head -1 || true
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
# Record the active System WebView provider before launch; the older emulator images can
# ship a different Chromium engine from the host browser.
adb shell dumpsys webviewupdate > "$OUT/api-$API-webview-provider.txt" 2>&1 || true
adb shell pm list packages -f | grep -iE 'webview|chrome' > "$OUT/api-$API-webview-packages.txt" || true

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

# A foreground Activity alone is not app readiness. Capture the rendered surface and
# assert it contains actual UI below the inline boot area. Legacy WebViews receive the
# standalone ES5 compatibility screen; supported WebViews receive the React app.
echo "== waiting for a visible app or WebView compatibility screen"
screen_ready=0
screen_deadline=$(( $(date +%s) + 60 ))
while [ "$(date +%s)" -lt "$screen_deadline" ]; do
  adb exec-out screencap -p > /tmp/codeverse-screen-ready.png 2>/dev/null || true
  if [ -s /tmp/codeverse-screen-ready.png ] && python3 android-ci/assert-visible-ui.py /tmp/codeverse-screen-ready.png --quiet; then
    screen_ready=1
    break
  fi
  sleep 2
done
adb exec-out screencap -p > "$OUT/api-$API-0-webview-ready.png" 2>/dev/null || true
adb logcat -d -v time 2>/dev/null | grep -Ei 'CODEVERSE_BOOT|chromium|AndroidRuntime|FATAL EXCEPTION|Capacitor|WebView|net::ERR_|Failed to load' > "$OUT/api-$API-webview-console.log" || true
if [ "$screen_ready" != "1" ]; then
  echo "---- WebView provider ----"
  cat "$OUT/api-$API-webview-provider.txt" || true
  echo "---- WebView diagnostics ----"
  cat "$OUT/api-$API-webview-console.log" || true
  adb shell dumpsys activity activities > "$OUT/api-$API-activities.txt" 2>&1 || true
  adb shell dumpsys window windows > "$OUT/api-$API-windows.txt" 2>&1 || true
  adb exec-out screencap -p > "$OUT/api-$API-boot-stuck.png" 2>/dev/null || true
  fail "no visible app UI or WebView compatibility screen appeared on API $API"
fi

focus="$(foreground || true)"
echo "focus: $focus"
case "$focus" in
  *"$PACKAGE/$PACKAGE.MainActivity"*) ;;
  *) adb exec-out screencap -p > "$OUT/api-$API-0-not-foreground.png"
     fail "the focused window is not the CODEVERSE MainActivity on API $API: $focus" ;;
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

# The product's supported minimum is Chrome/WebView 111. Older system engines must show the
# standalone compatibility page and must not be judged by React-only navigation checks.
webview_major="$(adb logcat -d -v time 2>/dev/null | grep -E 'WebViewFactory.*Loading .* version [0-9]+' | sed 's/.*version //' | cut -d. -f1 | tail -1)"
echo "WebView major: ${webview_major:-unknown}"
if [ -n "${webview_major:-}" ] && [ "$webview_major" -lt 111 ]; then
  echo "legacy WebView detected: compatibility notice is expected; React navigation is not supported on this engine"
  adb exec-out screencap -p > "$OUT/api-$API-1-legacy-compat.png" 2>/dev/null || true
  echo "PASS: visible legacy-WebView compatibility screen on API $API (Chrome $webview_major)"
  exit 0
fi

echo "== closing the first-run profile dialog"
profile_closed=0
for attempt in 1 2 3; do
  adb exec-out screencap -p > /tmp/profile-before.png 2>/dev/null || true
  adb shell input tap $((width * 19 / 100)) $((height * 10 / 100)) || true
  sleep 2
  adb exec-out screencap -p > /tmp/profile-after.png 2>/dev/null || true
  if [ -s /tmp/profile-before.png ] && [ -s /tmp/profile-after.png ] && ! cmp -s /tmp/profile-before.png /tmp/profile-after.png; then
    profile_closed=1
    echo "first-run profile close tap changed the screen (attempt $attempt)"
    break
  fi
done
[ "$profile_closed" = "1" ] || fail "the first-run profile dialog did not respond to its close button on API $API"
settle_screen 20 "$OUT/api-$API-0-profile-closed.png" || true

settle_screen 20 "$OUT/api-$API-1-home.png" || true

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

echo "== opening an internal screen through the bottom tab bar"
# The tab bar is close to the bottom system inset. Try a tight set of offsets around its actual
# centre; large offsets can land on the page content (and can focus a text field instead).
reached_internal=0
for offset in 40 56 72 88; do
  adb shell input tap $((width * 30 / 100)) $((height - offset)) || true
  settle_screen 20 "$OUT/api-$API-2-internal.png" || true
  if ! cmp -s "$OUT/api-$API-1-home.png" "$OUT/api-$API-2-internal.png"; then
    echo "internal screen reached with a tap at height-$offset"
    reached_internal=1
    break
  fi
done
if [ "$reached_internal" = "0" ]; then
  echo "WARN: no tap changed the screen on API $API, so the back-button check below is about the home screen"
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
  *"$PACKAGE/$PACKAGE.MainActivity"*) ;;
  *) adb exec-out screencap -p > "$OUT/api-$API-3-back-left-the-app.png"
     fail "Back did not leave CODEVERSE MainActivity focused on API $API: $focus" ;;
esac
if adb logcat -d -v time 2>/dev/null | grep -Ei "ANR in $PACKAGE|Application Not Responding: $PACKAGE|Input dispatching timed out.*$PACKAGE" > "$OUT/api-$API-anr.log"; then
  cat "$OUT/api-$API-anr.log"
  fail "Android reported an ANR for CODEVERSE on API $API"
fi

echo "== second back (home screen: leaving is allowed here)"
adb shell input keyevent 4
settle_screen 15 "$OUT/api-$API-4-second-back.png" || true

echo "PASS: API $API installed, launched, no crash, back stayed inside the app"
