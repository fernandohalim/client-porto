// Piggy Wallet's own lib/compare.ts, unchanged.

import { currentCycle } from "./budget";
import type { CompareMode } from "./types";

export const DAY = 86_400_000;
const WINDOW = 30 * DAY; // rolling-mode window length
export const TREND_UNITS = 12;

const addMonths = (ms: number, n: number) => {
  const d = new Date(ms);
  d.setMonth(d.getMonth() + n);
  return d.getTime();
};

// Start of the current (offset 0) comparison unit for month/period modes.
function unitAnchor(mode: CompareMode, cycleStartDay: number, now: number): number {
  if (mode === "period") return currentCycle(cycleStartDay, now).start;
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), 1).getTime();
}

export interface CompareWindows {
  curStart: number;
  curEnd: number; // exclusive full end of the selected unit
  curCompareEnd: number; // truncation point within the unit = min(now, curEnd)
  prevStart: number;
  prevEnd: number; // exclusive full end of the previous unit
  prevCompareEnd: number; // previous unit truncated to the same elapsed span
  partial: boolean; // selected unit not fully elapsed yet
  elapsedDays: number; // days counted on each side (for UI hints)
}

// Given a mode + backdate offset, return the two windows to compare. Both sides
// are matched to the same elapsed span ("pace") so a partial current unit is
// compared against the same slice of the previous one.
export function compareWindows(
  mode: CompareMode,
  offset: number,
  cycleStartDay: number,
  now: number,
): CompareWindows {
  if (mode === "rolling") {
    const curEnd = now - offset * WINDOW;
    const curStart = curEnd - WINDOW;
    const prevEnd = curStart;
    const prevStart = prevEnd - WINDOW;
    return {
      curStart,
      curEnd,
      curCompareEnd: curEnd,
      prevStart,
      prevEnd,
      prevCompareEnd: prevEnd,
      partial: false,
      elapsedDays: 30,
    };
  }

  const anchor = unitAnchor(mode, cycleStartDay, now);
  const curStart = addMonths(anchor, -offset);
  const curEnd = addMonths(anchor, -offset + 1);
  const prevStart = addMonths(anchor, -offset - 1);
  const prevEnd = curStart;
  const curCompareEnd = Math.min(now, curEnd);
  const elapsed = curCompareEnd - curStart;
  const prevCompareEnd = Math.min(prevStart + elapsed, prevEnd);
  return {
    curStart,
    curEnd,
    curCompareEnd,
    prevStart,
    prevEnd,
    prevCompareEnd,
    partial: curCompareEnd < curEnd,
    elapsedDays: Math.max(1, Math.ceil(elapsed / DAY)),
  };
}

export interface TrendUnit {
  start: number;
  end: number; // exclusive
}

// 12 contiguous buckets, oldest first, newest last. Months/cycles for
// month/period modes; weeks for rolling mode.
export function trendUnits(mode: CompareMode, cycleStartDay: number, now: number): TrendUnit[] {
  const units: TrendUnit[] = [];
  if (mode === "rolling") {
    for (let i = TREND_UNITS - 1; i >= 0; i--) {
      const end = now - i * 7 * DAY;
      units.push({ start: end - 7 * DAY, end });
    }
    return units;
  }
  const anchor = unitAnchor(mode, cycleStartDay, now);
  for (let i = TREND_UNITS - 1; i >= 0; i--) {
    units.push({ start: addMonths(anchor, -i), end: addMonths(anchor, -i + 1) });
  }
  return units;
}

