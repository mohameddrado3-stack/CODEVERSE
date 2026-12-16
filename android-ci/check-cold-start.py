#!/usr/bin/env python3
"""Compare a measured cold start against the recorded baseline.

`am start -W` reports TotalTime (how long the activity took to display) and WaitTime. The number
is noisy on a CI emulator: the same APK can move by hundreds of milliseconds between runs on a
shared runner. So the check fails only on a regression past both a percentage and an absolute
margin, and it prints the numbers either way.

Usage: check-cold-start.py <measured.json> <baseline.json>
Exit 0 when the measurement is within tolerance or no baseline is recorded yet, 1 on regression.
"""

import json
import sys


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: check-cold-start.py <measured.json> <baseline.json>", file=sys.stderr)
        return 2

    with open(sys.argv[1], encoding="utf-8") as handle:
        measured = json.load(handle)
    with open(sys.argv[2], encoding="utf-8") as handle:
        baseline = json.load(handle)

    total = measured.get("totalTimeMs")
    if not isinstance(total, int) or total <= 0:
        print("cold start: the measurement has no usable TotalTime", file=sys.stderr)
        return 1

    # A single number cannot gate four images: API 23 comes up in under a second and API 35 takes
    # three times that. The baseline keeps one entry per API level.
    by_api = baseline.get("byApi") or {}
    base = by_api.get(str(measured.get("api")))
    if base is None:
        base = baseline.get("totalTimeMs")
    tolerance_ms = int(baseline.get("toleranceMs", 3000))
    tolerance_pct = int(baseline.get("tolerancePct", 50))

    print("cold start on API %s: TotalTime %d ms, WaitTime %s ms" % (
        measured.get("api", "?"), total, measured.get("waitTimeMs", "?")))

    if base is None:
        print("cold start: no baseline recorded yet, this run's number is the first measurement")
        return 0

    allowed = max(int(base) + tolerance_ms, int(base * (100 + tolerance_pct) / 100))
    print("cold start: baseline %d ms, allowed up to %d ms (%+d%% or +%d ms, whichever is larger)"
          % (base, allowed, tolerance_pct, tolerance_ms))
    if total > allowed:
        print("cold start: REGRESSION, %d ms is over the %d ms allowance" % (total, allowed), file=sys.stderr)
        return 1
    print("cold start: within the allowance")
    return 0


if __name__ == "__main__":
    sys.exit(main())
