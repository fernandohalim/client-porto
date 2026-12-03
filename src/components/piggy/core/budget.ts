// Piggy Wallet's own lib/budget.ts, unchanged.

export function currentCycle(cycleStartDay: number, ref: number) {
  const d = new Date(ref);
  let year = d.getFullYear();
  let month = d.getMonth();
  if (d.getDate() < cycleStartDay) {
    month -= 1;
    if (month < 0) { month = 11; year -= 1; }
  }
  const start = new Date(year, month, cycleStartDay, 0, 0, 0, 0);
  const end = new Date(year, month + 1, cycleStartDay, 0, 0, 0, 0);
  return { start: start.getTime(), end: end.getTime() };
}

// Number of budget cycles that have begun in [checkpoint, now], inclusive of both
// the checkpoint's cycle and the current one. Cycles are monthly, so this is the
// month delta between the two cycle-start dates + 1.
export function cyclesSince(checkpoint: number, now: number, cycleStartDay: number): number {
  const a = new Date(currentCycle(cycleStartDay, checkpoint).start);
  const b = new Date(currentCycle(cycleStartDay, now).start);
  const months = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
  return Math.max(1, months + 1);
}

export interface RolloverResult {
  cycles: number;   // cycles counted since the checkpoint (>= 1)
  granted: number;  // monthlyAmount * cycles — the accumulated pool
  spent: number;    // spent since the checkpoint
  remaining: number; // granted - spent (may be negative)
  thisCycleSpent: number;  // spent within the current cycle only
  carriedBalance: number;  // net rolled in from prior cycles (negative = overspent)
  available: number;       // monthlyAmount + carriedBalance — spendable this cycle
}

// Accumulative budget: unspent allowance rolls forward from the checkpoint.
// "Recompute all" model — the current monthlyAmount is applied to every cycle
// in the window (no per-cycle amount history).
export function computeRollover(
  monthlyAmount: number,
  checkpoint: number,
  cycleStartDay: number,
  expenses: { occurredAt: number; amount: number }[],
  now: number,
): RolloverResult {
  const cycles = cyclesSince(checkpoint, now, cycleStartDay);
  const granted = monthlyAmount * cycles;
  const { start, end } = currentCycle(cycleStartDay, now);
  let spent = 0;
  let thisCycleSpent = 0;
  for (const e of expenses) {
    if (e.occurredAt >= checkpoint && e.occurredAt < end) {
      spent += e.amount;
      if (e.occurredAt >= start) thisCycleSpent += e.amount;
    }
  }
  // Everything granted before this cycle, minus everything spent before it.
  const carriedBalance = monthlyAmount * (cycles - 1) - (spent - thisCycleSpent);
  const available = monthlyAmount + carriedBalance;
  return {
    cycles,
    granted,
    spent,
    remaining: granted - spent,
    thisCycleSpent,
    carriedBalance,
    available,
  };
}

export function cycleLabel(start: number, end: number): string {
  const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const s = new Date(start).toLocaleDateString("en-GB", opts);
  const e = new Date(end - 86_400_000).toLocaleDateString("en-GB", opts); // inclusive last day
  return `${s} – ${e}`;
}
