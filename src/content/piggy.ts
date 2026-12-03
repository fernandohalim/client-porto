// ─────────────────────────────────────────────────────────────────────────────
// The Piggy Wallet case study (app/work/piggy-wallet): its words, and the made-up spending
// its scenes run on. The sums come from Piggy's own files in components/piggy/core.
// ─────────────────────────────────────────────────────────────────────────────

import type { CompareMode, Expense, FoodReset } from "@/components/piggy/core/types";

export const PIGGY = {
  title: "Piggy Wallet",
  credit: "Expense tracker",
  description:
    "How I designed and built Piggy Wallet, an expense tracker that works without a connection and carries unspent lunch money over to tomorrow.",
  live: "https://piggy-wallet-expense-tracker.vercel.app",
  source: "https://github.com/fernandohalim/piggy-wallet",
  changelog: "https://piggy-wallet-expense-tracker.vercel.app/changelog",

  lede:
    "Piggy Wallet keeps track of what you spend, and tells you what’s left for food today. Spend less than that, and the rest is there tomorrow.",
  body:
    "It’s free and runs in the browser, on a phone or a computer. You sign in with an email address or Google, and can add it to your home screen like any other app. Amounts are in rupiah.",

  facts: [
    { label: "Started", value: "June 2026" },
    { label: "Now at", value: "Version 2.2" },
  ],

  coins: {
    heading: "What’s left for lunch",
    body: "One coin is Rp 10.000. Every weekday brings five of them and every weekend day eight. Eat some, and see what it does to the days after.",
    left: "left for today",
    over: "over, today",
    rest: "Coins you don’t eat",
    resets: [
      { mode: "daily", name: "are gone tomorrow" },
      { mode: "weekly", name: "last until Monday" },
      { mode: "cycle", name: "last until payday" },
    ] as { mode: FoodReset; name: string }[],
    today: "Today",
    payday: "Payday",
  },

  tunnel: {
    heading: "Saving doesn’t wait for a signal",
    body: "I made Piggy write everything down on your phone first. A list remembers what still has to be sent, and goes out by itself when the signal is back.",
    phone: "On your phone",
    cloud: "In the cloud",
    inside: "No signal",
    back: "both, right away",
  },

  keypad: {
    key: "000",
    heading: "has its own key",
    body: "Prices here end in it, so I put it next to the 0. An expense needs an amount and a category, and nothing else. The date is already today.",
    src: "/work/piggy-wallet/keypad.webp",
    alt: "Adding an expense in Piggy Wallet: Rp 28.000 in large figures, Food & Drinks, a note that says iced coffee, and a keypad with a 000 key next to a tall Save button.",
  },

  hard: {
    heading: "The hard part",
    title: "Rent, paid twice",
    body: "Rent adds itself every month. But when a phone and a laptop both open on the first, before they’ve heard from each other, both of them add it. Each entry got a random name, so to the cloud they were two different rents.",
    ways: ["Random names", "Named after the rent"],
    after:
      "Now I make the name from the rule and the day. Both devices arrive at the same one, so the second rent lands on top of the first. I also have Piggy listen to the cloud before it adds anything, for up to eight seconds, and never charge a rule twice in one month.",
    devices: ["Your phone", "Your laptop"],
    result: "Rent in July",
  },

  same: {
    heading: "Day for day",
    body: "On the 23rd, this month has had 23 days, so Piggy puts it next to the first 23 of the last one. Each bead is a day, and its size is what it cost.",
    note: "My first version of this could say you were up 20615%, because there was almost nothing in the month before. Past 500%, it now gives you the plain amount.",
    modes: [
      { mode: "month", name: "By month" },
      { mode: "period", name: "By payday" },
      { mode: "rolling", name: "Last 30 days" },
    ] as { mode: CompareMode; name: string }[],
  },

  made: [
    { job: "Interface", with: "Next.js, React" },
    { job: "Styling", with: "Tailwind" },
    { job: "Data", with: "IndexedDB, Firebase" },
    { job: "Working offline", with: "Serwist" },
    { job: "Charts", with: "Recharts" },
  ],

  end: ["Enough left", "for lunch."],
};

export const PAYDAY = 25;
const noon = (month: number, day: number) => new Date(2026, month - 1, day, 12).getTime();

/* ── a week of lunches ──────────────────────────────────────────────────── */

export const COIN = 10000;

export const FOOD = {
  splitMode: "split" as const,
  weekdayAmount: 5 * COIN,
  weekendAmount: 8 * COIN,
};

// payday fell on a Thursday, so the week has both a payday and a Monday in it
export const WEEK = [
  { name: "Thursday", at: noon(6, 25), spent: 3 },
  { name: "Friday", at: noon(6, 26), spent: 2 },
  { name: "Saturday", at: noon(6, 27), spent: 10 },
  { name: "Sunday", at: noon(6, 28), spent: 4 },
  { name: "Monday", at: noon(6, 29), spent: 3 },
  { name: "Tuesday", at: noon(6, 30), spent: 2 },
  { name: "Wednesday", at: noon(7, 1), spent: 2 },
];

/* ── a morning underground ──────────────────────────────────────────────── */

const clock = (hours: number, minutes: number) => hours * 60 + minutes;

export const RIDE = {
  from: clock(7, 10),
  to: clock(9, 30),
  in: clock(7, 55),
  out: clock(8, 52),
  spent: [
    { at: clock(7, 40), name: "Coffee", note: "Rp 28.000" },
    { at: clock(8, 12), name: "Train card", note: "Rp 50.000" },
    { at: clock(8, 32), name: "Breakfast", note: "corrected twice, sent once" },
    { at: clock(9, 10), name: "Water", note: "Rp 6.000" },
  ],
};

/* ── the first of July, on two devices ──────────────────────────────────── */

export const RENT = {
  rule: "rent",
  at: noon(7, 1),
  amount: 2200000,
  // the kind of name crypto.randomUUID() gives
  random: ["7b1e09c4-52d8-4f6a-9c3e-d10f8a6b2e75", "e42a6f18-0c9b-47d3-8a51-3f7c95be0d64"],
};

/* ── two months of days ─────────────────────────────────────────────────── */

export const NOW = new Date(2026, 6, 23, 20).getTime();

// thousands of rupiah a day, from 20 May to 23 July
const DAYS = [
  62, 45, 180, 240, 95, 310, 58, 72, 40, 130, 265, 150, 2200, 85, 48, 66, 120, 285, 170, 54, 38, 92,
  61, 145, 330, 110, 47, 73, 55, 88, 160, 220, 190, 64, 42, 78, 420, 115, 250, 135, 57, 49, 2200, 70,
  96, 175, 90, 44, 68, 36, 81, 125, 210, 105, 52, 39, 65, 74, 140, 195, 88, 46, 59, 43, 77,
];

export const SPENDING: Expense[] = DAYS.map((thousands, i) => ({
  amount: thousands * 1000,
  occurredAt: noon(5, 20 + i),
}));
