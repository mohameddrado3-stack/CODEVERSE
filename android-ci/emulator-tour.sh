#!/usr/bin/env bash
# Walks the installed app and photographs each screen in both themes.
#
# The point is a picture of what actually installs, so it runs against the signed release APK on a
# real Android image, not the web build. Navigation is done the way a person does it: find the
# control by its label in the accessibility tree, tap its centre. When a label is not there the
# step says so and photographs whatever is on screen instead, because a missing picture is worse
# than a picture of the wrong screen with a note next to it. Nothing in here exits on a miss: the
# run is meant to survive a label that moved and still bring back everything else.
set -uo pipefail

APK="${1:?usage: emulator-tour.sh <apk>}"
PACKAGE=com.codeverse.app
ACTIVITY="$PACKAGE/.MainActivity"
OUT="${SHOT_DIR:-shots}"
API="${API_LEVEL:-unknown}"
LOG="$OUT/tour-log.txt"
mkdir -p "$OUT"
: > "$LOG"

note() { echo "$*" | tee -a "$LOG"; }

dump() {
  adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 || true
  adb shell cat /sdcard/ui.xml > /tmp/tour.xml 2>/dev/null || true
  [ -s /tmp/tour.xml ] && grep -q "<hierarchy" /tmp/tour.xml
}

tap_text() { # target [extra args to tap-target.py]
  local target="$1"; shift || true
  dump || return 1
  local xy
  xy="$(python3 android-ci/tap-target.py /tmp/tour.xml "$target" "$@" 2>/dev/null)" || return 1
  # shellcheck disable=SC2086
  adb shell input tap $xy >/dev/null 2>&1 || true
  sleep 2
  return 0
}

tap_any() { # several candidate labels, first one found wins
  local label
  for label in "$@"; do
    if tap_text "$label" --below 0.86; then note "   tapped: $label"; return 0; fi
  done
  return 1
}

tab() {
  if tap_text "$1" --below 0.86; then sleep 1; else note "   tab not found: $1"; fi
  return 0
}

shot() { adb exec-out screencap -p > "$OUT/$1.png" 2>/dev/null || true; note "shot: $1.png"; }

settle() { # two identical captures a second apart, or give up and keep the last one
  local deadline=$(( $(date +%s) + 15 )) a=/tmp/tour-a.png b=/tmp/tour-b.png
  while [ "$(date +%s)" -lt "$deadline" ]; do
    adb exec-out screencap -p > "$a" 2>/dev/null || true
    sleep 1
    adb exec-out screencap -p > "$b" 2>/dev/null || true
    if [ -s "$a" ] && [ -s "$b" ] && cmp -s "$a" "$b"; then return 0; fi
  done
  return 0
}

app_focused() {
  local f
  f="$( { adb shell dumpsys activity activities 2>/dev/null | grep -iE "mResumedActivity|topResumedActivity" | head -1
         adb shell dumpsys window 2>/dev/null | grep -i "mCurrentFocus" | head -1; } || true )"
  case "$f" in *"$PACKAGE"*) return 0 ;; esac
  return 1
}

step() { # name, then the navigation to perform
  local name="$1"; shift
  if "$@"; then
    settle
    shot "$name"
  else
    note "   could not reach $name; photographing what is on screen"
    cp /tmp/tour.xml "$OUT/dump-$name.xml" 2>/dev/null || true
    settle
    shot "$name-unreached"
  fi
}

echo "== waiting for the device"
adb wait-for-device
for _ in $(seq 1 60); do
  [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ] && break
  sleep 2
done
adb shell settings put global window_animation_scale 0 || true
adb shell settings put global transition_animation_scale 0 || true
adb shell settings put global animator_duration_scale 0 || true

echo "== installing"
if ! adb install -r -t "$APK" >/dev/null; then note "FAIL: install"; exit 1; fi
adb shell am start -W -n "$ACTIVITY" >/dev/null || { note "FAIL: launch"; exit 1; }

echo "== waiting for the app to take the screen"
deadline=$(( $(date +%s) + 90 ))
while [ "$(date +%s)" -lt "$deadline" ]; do
  if app_focused; then note "app is focused"; break; fi
  sleep 2
done
sleep 8

size="$(adb shell wm size | tr -d '\r' | awk '{print $NF}')"
width="${size%x*}"; height="${size#*x}"
note "screen: ${width}x${height}"

# The first launch asks for the local profile before it shows anything else.
dump || true
if grep -q "LOCAL MOBILE PROFILE" /tmp/tour.xml 2>/dev/null; then
  note "closing the first-run profile dialog"
  adb shell input tap $(( width * 14 / 100 )) $(( height * 11 / 100 )) || true
  sleep 3
fi

tour() {
  local theme="$1"
  note "== $theme"

  tab "الرئيسية"
  settle
  shot "$theme-home"

  step "$theme-academy" tap_any "أكاديمية البرمجة"
  step "$theme-course" tap_any "ابدأ المسار" "ابدأ التعلم" "افتح المسار" "ابدأ الآن" "ابدأ"
  step "$theme-lesson" tap_any "الدرس الأول" "ابدأ الدرس" "افتح الدرس"

  tab "البكالوريا"
  step "$theme-exam" tap_any "الامتحانات" "الاختبارات" "امتحان"
  tab "البكالوريا"
  step "$theme-book" tap_any "كتاب الوزارة" "افتح الكتاب" "الكتاب"

  tab "المزيد"
  step "$theme-progress" tap_any "دراستي" "تقدمي"

  tab "المساعد"
  settle
  shot "$theme-assistant"

  tab "المحرر"
  settle
  shot "$theme-studio"
}

tour dark
if tap_text "تفعيل الوضع الفاتح" --desc; then
  note "theme switched to light"
  sleep 3
else
  note "WARN: the theme button was not found, the light set may repeat the dark one"
fi
tour light

note "== done"
ls -1 "$OUT" | tee -a "$LOG"
exit 0
