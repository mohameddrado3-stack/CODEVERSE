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

# The bottom tab bar is not in the accessibility tree at all - fixed-position WebView content is not
# walked - so it is tapped by position: five equal columns, right to left, with the first tab at the
# right edge because the app is Arabic. A tap that changes nothing is retried at a few heights,
# because the system navigation bar differs by image.
# The bottom tab bar is in the tree when it is in the tree at all: its items carry real bounds on some
# screens and none on others, so it is tried by name first and by position after that.
tab() { # index 0..4, 0 = home at the right edge
  local index="$1" label="$2" x offset before after
  if tap_text "$label" --below 0.86; then
    note "   tab tapped by name: $label"
    sleep 1
    return 0
  fi
  x=$(( width * (9 - 2 * index) / 10 ))
  before="$(adb exec-out screencap -p 2>/dev/null | sha1sum | cut -d' ' -f1)"
  for offset in 40 56 72 88; do
    adb shell input tap "$x" $(( height - offset )) >/dev/null 2>&1 || true
    sleep 2
    after="$(adb exec-out screencap -p 2>/dev/null | sha1sum | cut -d' ' -f1)"
    if [ "$after" != "$before" ]; then
      note "   tab $index tapped at height-$offset"
      sleep 1
      return 0
    fi
  done
  note "   tab $index did not change the screen"
  return 0
}

# Every section is one tap away in the menu the header opens, and the menu lists it by its own name.
section() {
  if tap_text "فتح القائمة"; then sleep 1; else note "   menu button not found"; return 1; fi
  if tap_text "$1"; then note "   opened: $1"; sleep 2; return 0; fi
  note "   section not in the menu: $1"
  adb shell input keyevent 4 >/dev/null 2>&1 || true
  sleep 1
  return 1
}

# Deeper screens: the first control the page shows, which is the first card on a list.
tap_first() {
  dump || return 1
  local xy
  xy="$(python3 android-ci/tap-first.py /tmp/tour.xml 2>>"$LOG")" || return 1
  # shellcheck disable=SC2086
  adb shell input tap $xy >/dev/null 2>&1 || true
  sleep 2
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
    dump || true
    cp /tmp/tour.xml "$OUT/dump-$name.xml" 2>/dev/null || true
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

# The first launch asks for the local profile, and it can arrive well after the first screen has
# painted. It covers everything, so it is polled for up to half a minute: every time it shows, its
# own close button is tapped, and the dialog is only considered gone once a fresh dump says so.
dialog_open() {
  dump || return 1
  grep -q "جهّز ملفك الشخصي" /tmp/tour.xml 2>/dev/null
}
# It arrives after the app has read its storage, so the first check is never trusted on its own: the
# whole window is polled, and the dialog is closed every time it shows up inside it.
sleep 6
dialog_deadline=$(( $(date +%s) + 36 ))
seen_dialog=0
while [ "$(date +%s)" -lt "$dialog_deadline" ]; do
  if dialog_open; then
    seen_dialog=1
    note "the first-run profile dialog is up; closing it"
    if ! tap_text "إغلاق"; then
      adb shell input tap $(( width * 14 / 100 )) $(( height * 11 / 100 )) || true
      sleep 2
    fi
    sleep 3
    if dialog_open; then
      note "   still up; trying the back button"
      adb shell input keyevent 4 >/dev/null 2>&1 || true
      sleep 2
    fi
  else
    sleep 2
  fi
done
if [ "$seen_dialog" = "0" ]; then note "no first-run dialog appeared in 36 seconds"; fi
if dialog_open; then
  note "WARN: the profile dialog is still up, the tour will photograph it"
else
  note "the app is on its own screens"
fi

open_book() {
  section "منهج البكالوريا" || return 1
  tap_any "كتاب الوزارة" "افتح الكتاب" "الكتاب"
}

tour() {
  local theme="$1"
  note "== $theme"

  tab 0 "الرئيسية"
  settle
  shot "$theme-home"

  step "$theme-academy" section "أكاديمية البرمجة"
  step "$theme-course" tap_first
  step "$theme-lesson" tap_first

  step "$theme-baccalaureate" section "منهج البكالوريا"
  step "$theme-exam" tap_first

  step "$theme-book" open_book

  step "$theme-progress" section "دراستي"

  tab 3 "المساعد"
  settle
  shot "$theme-assistant"

  tab 2 "المحرر"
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
