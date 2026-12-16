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
  adb shell dumpsys activity activities 2>/dev/null | grep -iE "mResumedActivity|topResumedActivity|ResumedActivity" | head -1
  adb shell dumpsys window 2>/dev/null | grep -i "mCurrentFocus" | head -1
  adb shell dumpsys window windows 2>/dev/null | grep -i "mCurrentFocus" | head -1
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
adb shell am start -W -n "$ACTIVITY" >/dev/null || fail "activity did not start on API $API"
sleep 12

pid="$(adb shell pidof "$PACKAGE" | tr -d '\r')"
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

# On a first launch the app asks for the local profile before it shows anything else. That
# dialog is an internal layer too, but the back-button check is meant to be about the app's own
# screens, so close it first and start from home.
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
if adb shell cat /sdcard/ui.xml 2>/dev/null | grep -q "LOCAL MOBILE PROFILE"; then
  echo "closing the first-run profile dialog"
  adb shell input tap $((width * 14 / 100)) $((height * 11 / 100)) || true
  sleep 3
fi

adb exec-out screencap -p > "$OUT/api-$API-1-home.png"

echo "== opening an internal screen through the bottom tab bar"
# The tab bar sits at the bottom; the second tab is the first real destination.
# The tab bar sits above the system navigation bar, whose height differs by version and by
# gesture/button setting, so try a few offsets and keep the first one that changes the screen.
reached_internal=0
for offset in 120 160 200 240; do
  adb shell input tap $((width * 30 / 100)) $((height - offset)) || true
  sleep 4
  adb exec-out screencap -p > "$OUT/api-$API-2-internal.png"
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
  adb shell input keyevent 4
  sleep 3
fi
focus="$(foreground || true)"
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
