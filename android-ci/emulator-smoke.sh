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
adb shell am start -W -n "$ACTIVITY" >/dev/null || fail "activity did not start on API $API"
sleep 12

pid="$(adb shell pidof "$PACKAGE" | tr -d '\r')"
[ -n "$pid" ] || fail "the app process is not running on API $API"

focus="$(adb shell dumpsys window windows 2>/dev/null | grep -i mCurrentFocus || true)"
echo "focus: $focus"
case "$focus" in
  *"$PACKAGE"*) ;;
  *) fail "the app is not the focused window on API $API" ;;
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

adb exec-out screencap -p > "$OUT/api-$API-1-home.png"

echo "== opening an internal screen through the bottom tab bar"
size="$(adb shell wm size | tr -d '\r' | awk -F' ' '{print $NF}')"
width="${size%x*}"; height="${size#*x}"
echo "screen: ${width}x${height}"
# The tab bar sits at the bottom; the second tab is the first real destination.
adb shell input tap $((width * 30 / 100)) $((height - 60)) || true
sleep 5
adb exec-out screencap -p > "$OUT/api-$API-2-internal.png"
if cmp -s "$OUT/api-$API-1-home.png" "$OUT/api-$API-2-internal.png"; then
  echo "WARN: the tap did not change the screen on API $API (the back-button check below is then about the home screen)"
fi

echo "== back button"
adb shell input keyevent 4
sleep 3
focus="$(adb shell dumpsys window windows 2>/dev/null | grep -i mCurrentFocus || true)"
echo "focus after back: $focus"
case "$focus" in
  *"$PACKAGE"*) ;;
  *) adb exec-out screencap -p > "$OUT/api-$API-3-back-left-the-app.png"
     fail "the back button left the app from an internal screen on API $API" ;;
esac
adb exec-out screencap -p > "$OUT/api-$API-3-back.png"

echo "== second back (home screen: leaving is allowed here)"
adb shell input keyevent 4
sleep 2
adb exec-out screencap -p > "$OUT/api-$API-4-second-back.png"

echo "PASS: API $API installed, launched, no crash, back stayed inside the app"
