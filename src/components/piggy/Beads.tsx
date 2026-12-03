"use client";

import { type CSSProperties, useState } from "react";
import { NOW, PAYDAY, PIGGY, SPENDING } from "@/content/piggy";
import Line from "../Line";
import { compareWindows, DAY } from "./core/compare";
import { dayKey } from "./core/date";
import { formatIDR } from "./core/format";
import type { CompareMode } from "./core/types";

const PER_DAY = new Map(SPENDING.map((e) => [dayKey(e.occurredAt), e.amount]));
const BIGGEST = Math.max(...SPENDING.map((e) => e.amount));
// the longest a month can be, so a bead stands above the same bead of the month before
const LENGTH = 31;

const date = (ms: number) =>
  new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "long" });

const total = (from: number, to: number) =>
  SPENDING.filter((e) => e.occurredAt >= from && e.occurredAt <= to).reduce(
    (sum, e) => sum + e.amount,
    0,
  );

// the days of one window, and which of them are counted
function row(start: number, end: number, until: number) {
  const days = [];
  for (let at = start + DAY / 2; at < end && days.length < LENGTH; at += DAY) {
    days.push({ amount: at <= NOW ? (PER_DAY.get(dayKey(at)) ?? 0) : null, counted: at <= until });
  }
  return { days, from: date(start + DAY / 2), to: date(until - 1), total: total(start, until) };
}

// Two stretches of days laid next to each other, as Piggy compares them.
export default function Beads() {
  const [mode, setMode] = useState<CompareMode>("month");
  const w = compareWindows(mode, 0, PAYDAY, NOW);
  const before = row(w.prevStart, w.prevEnd, w.prevCompareEnd);
  const now = row(w.curStart, w.curEnd, w.curCompareEnd);
  const change = Math.round(((now.total - before.total) / before.total) * 100);

  return (
    <div className="piggy-same">
      <div className="piggy-rows">
        {[before, now].map((r, i) => (
          <div key={i} className="piggy-row" data-now={i === 1 || undefined}>
            <p>
              <span className="serif">
                {r.from} to {r.to}
              </span>
              <span>{formatIDR(r.total)}</span>
            </p>
            <div className="piggy-beads" aria-hidden>
              {Array.from({ length: LENGTH }, (_, n) => {
                const day = r.days[n];
                return (
                  <i
                    key={n}
                    data-none={!day || undefined}
                    data-counted={day?.counted || undefined}
                    data-ahead={day?.amount === null || undefined}
                    style={
                      { "--size": day ? Math.sqrt((day.amount ?? 0) / BIGGEST) : 0 } as CSSProperties
                    }
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="piggy-verdict">
        <p aria-live="polite">
          {Math.abs(change)}% <span className="serif">{change > 0 ? "more" : "less"}</span>
        </p>
        <ul>
          {PIGGY.same.modes.map((m) => (
            <li key={m.mode}>
              <button type="button" aria-pressed={mode === m.mode} onClick={() => setMode(m.mode)}>
                <Line>{m.name}</Line>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
