#!/usr/bin/env bash
# Walks the installed app and photographs each screen in both themes.
#
# The point is a picture of what actually installs, so it runs against the signed release APK on a
# real Android image, not the web build. Navigation is done the way a person does it: find the
# control by its label in the accessibility tree, tap its centre. When a label is not there the
# step says so and photographs whatever is on screen instead, because a missing picture is worse
# than a picture of the wrong screen with a note next to it.
set -euo pipefail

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
}

tap_text() { # target [extra args to tap-target.py]
  local target="$1"; shift || true
  dump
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

tab() { tap_text "$1" --below 0.86 && sleep 1; }

shot() { adb exec-out screencap -p > "$OUT/$1.png" 2>/dev/null || true; note "shot: $1.png"; }

step() { # name, then the navigation to perform
  local name="$1"; shift
  if "$@"; then
    sleep 1
    shot "$name"
  else
    note "   could not reach $name; photographing what is on screen"
    shot "$name-unreached"
  fi
}

echo "== install"
adb wait-for-device
for _ in $(seq 1 60); do
  [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = "1" ] && break
  sleep 2
done
adb shell settings put global window_animation_scale 0 || true
adb shell settings put global transition_animation_scale 0 || true
adb shell settings put global animator_duration_scale 0 || true
adb install -r -t "$APK" >/dev/null || { note "FAIL: install"; exit 1; }
adb shell am start -W -n "$ACTIVITY" >/dev/null || { note "FAIL: launch"; exit 1; }
sleep 12

# The first launch asks for the local profile. It is closed from the dialog's own dismiss area.
dump
if grep -q "LOCAL MOBILE PROFILE" /tmp/tour.xml; then
  size="$(adb shell wm size | tr -d '\r' | awk '{print $NF}')"
  adb shell input tap $(( ${size%x*} * 14 / 100 )) $(( ${size#*x} * 11 / 100 )) || true
  sleep 2
fi

tour() {
  local theme="$1"
  note "== $theme"

  tab "الرئيسية"
  shot "$theme-home"

  step "$theme-academy" tap_any "أكاديمية البرمجة"
  step "$theme-course" tap_any "ابدأ المسار" "ابدأ التعلم" "افتح المسار" "ابدأ الآن" "ابدأ"
  step "$theme-lesson" tap_any "الدرس الأول" "ابدأ الدرس" "افتح الدرس" "درس"

  tab "البكالوريا"
  step "$theme-exam" tap_any "الامتحانات" "الاختبارات" "امتحان"
  tab "البكالوريا"
  step "$theme-book" tap_any "كتاب الوزارة" "افتح الكتاب" "الكتاب"

  tab "المزيد"
  step "$theme-progress" tap_any "دراستي" "تقدمي"

  tab "المساعد"
  shot "$theme-assistant"

  tab "المحرر"
  shot "$theme-studio"
}

tour dark
if tap_text "تفعيل الوضع الفاتح" --desc; then
  note "theme switched to light"
  sleep 2
else
  note "WARN: the theme button was not found, the light set will repeat the dark one"
fi
tour light

note "== done"
ls -1 "$OUT" | tee -a "$LOG"
