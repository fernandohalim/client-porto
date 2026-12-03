// From Piggy Wallet's lib/types.ts: the parts its sums need.

export interface Expense {
  amount: number; // integer IDR
  occurredAt: number; // epoch ms
}

export interface FoodBudget {
  splitMode: "even" | "split";
  weekdayAmount: number;
  weekendAmount: number;
}

export type FoodReset = "daily" | "weekly" | "cycle";

export type CompareMode = "month" | "period" | "rolling";
