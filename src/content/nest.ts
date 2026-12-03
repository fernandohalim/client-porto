// ─────────────────────────────────────────────────────────────────────────────
// The nest. case study (app/work/nest): its words, and the made-up weekend that every
// number on the page comes from. The screenshots in /public/work/nest show the real app
// with this same trip in it, so change them together.
// ─────────────────────────────────────────────────────────────────────────────

export const NEST = {
  title: "nest.",
  credit: "Expense splitter",
  description:
    "How I designed and built nest, an expense splitter that reads receipts and settles a group's debts in a few transfers.",
  live: "https://nest-splitbill-app.vercel.app",
  source: "https://github.com/fernandohalim/nest-app",
  changelog: "https://nest-splitbill-app.vercel.app/changelog",

  lede:
    "Nest splits the bill after a trip or a dinner. Photograph the receipt, tap who had what, and it works out who pays who, in as few transfers as it can.",
  body:
    "There's usually one friend who pays for everything, keeps the receipts and does the sums afterwards. I built it for that person. Everyone else just opens a link: no account, nothing to install.",

  facts: [
    { label: "Started", value: "March 2026" },
    { label: "Now at", value: "Version 3.5" },
  ],

  table: {
    heading: "Who had what",
    body: "Dinner on the second night. Pick a person, then tap the dishes they ate. This is nest’s own arithmetic: shared dishes are split, and tax follows what you ordered, so a salad never pays for somebody else’s fish.",
    hint: "Adds up to",
    reset: "Start again",
  },

  settle: {
    heading: "Who pays who",
    body: "Six bills in one weekend leave five friends with nineteen payments to make. Nest works out where everyone ends up, then lets the biggest debt pay the biggest credit until nobody owes anything.",
    note: "It isn’t always the fewest possible. Finding that for certain gets slow as a group grows, and I’d rather have an answer that is instant and easy to follow.",
    views: ["bill by bill", "with nest"],
  },

  app: {
    heading: "The same weekend in the app",
    items: [
      {
        title: "Photograph it",
        body: "Gemini reads the receipt. Nest checks every line before it trusts it.",
        src: "/work/nest/scan.webp",
        alt: "The expense form filled in from a scanned receipt: the restaurant's name, a total of Rp496,650, the date and a category marked as auto-detected.",
      },
      {
        title: "Share it out",
        body: "A bill can’t be saved while a dish belongs to nobody.",
        src: "/work/nest/assign.webp",
        alt: "Dishes from the receipt, each with the five members' names beneath it and the people who shared it picked out in black.",
      },
      {
        title: "Settle up",
        body: "Four transfers, with the nineteen behind them one tap away.",
        src: "/work/nest/settle.webp",
        alt: "Who pays who: four transfers after simplifying, down from 19. Sari pays Dinda Rp560,613, and three smaller ones follow.",
      },
      {
        title: "Mark it paid",
        body: "Nest remembers what was sent, not just that something was.",
        src: "/work/nest/paid.webp",
        alt: "The same list after a payment: Rp560,613 paid back, Rp373,983 to go, and Sari owing only Rp12,000 for a bill added since.",
      },
    ],
  },

  hard: {
    heading: "The hard part",
    title: "Paid should stay paid",
    body: "Paying someone back used to be a tick on the bill. Then the bill would change, and the tick still said settled about a number that no longer existed. Version 3.5 keeps the payment itself, so whatever happens next corrects itself.",
    moments: ["After the trip", "Sari pays", "Then, parking"],
    before: "A tick on the bill",
    after: "The payment itself",
  },

  float: {
    heading: "A sum that comes out wrong",
    sum: [33.1, 33.2, 33.7],
    body: "Three friends put in 33.10, 33.20 and 33.70 for a bill of 100. This is what JavaScript makes of it. Nest used to refuse that bill, because it wasn’t exactly 100. Now it compares amounts to the smallest coin a currency has.",
  },

  run: {
    heading: "If you want it",
    body: [
      "It’s free and runs in the browser. You can add it to your home screen like any other app, and all of the code is on GitHub.",
    ],
  },

  made: [
    { job: "Interface", with: "Next.js, React" },
    { job: "Styling", with: "Tailwind" },
    { job: "State", with: "Zustand" },
    { job: "Data", with: "Supabase" },
    { job: "Reading receipts", with: "Gemini" },
  ],

  end: ["For your", "next trip."],
};

/* ── the weekend ────────────────────────────────────────────────────────── */

export const PEOPLE = ["Fernando", "Raka", "Dinda", "Bimo", "Sari"] as const;
export type Person = (typeof PEOPLE)[number];
type Amounts = Partial<Record<Person, number>>;

export const DINNER = {
  place: "Saung Kebun",
  payer: "Fernando" as Person,
  total: 496650,
  items: [
    { name: "Nasi timbel komplit", price: 68000, by: ["Raka"] },
    { name: "Ayam bakar madu", price: 72000, by: ["Dinda"] },
    { name: "Gurame asam manis", price: 145000, by: ["Fernando", "Sari"] },
    { name: "Karedok", price: 38000, by: ["Bimo"] },
    { name: "Tahu gejrot", price: 32000, by: ["Raka", "Bimo"] },
    { name: "Es cendol, three", price: 75000, by: ["Fernando", "Dinda", "Sari"] },
  ] as { name: string; price: number; by: Person[] }[],
};

export type Dish = (typeof DINNER.items)[number];

export const DINNER_ORDERED = DINNER.items.reduce((sum, item) => sum + item.price, 0);

/** what one person ordered, and the tax and service that go with it */
export function dinnerFor(person: Person, dishes: Dish[] = DINNER.items) {
  const ordered = dishes
    .filter((dish) => dish.by.includes(person))
    .reduce((sum, dish) => sum + dish.price / dish.by.length, 0);
  const extra = (ordered / DINNER_ORDERED) * (DINNER.total - DINNER_ORDERED);
  return { ordered, extra, total: ordered + extra };
}

const evenly = (total: number, among: readonly Person[] = PEOPLE): Amounts =>
  Object.fromEntries(among.map((p) => [p, total / among.length]));

const BILLS: { payer: Person; owed: Amounts }[] = [
  { payer: "Raka", owed: evenly(450000) }, // petrol and tolls
  { payer: "Dinda", owed: evenly(1500000) }, // the villa
  { payer: "Bimo", owed: evenly(900000) }, // a jeep to the crater
  { payer: "Sari", owed: evenly(212000, ["Fernando", "Raka", "Dinda", "Sari"]) }, // coffee
  {
    payer: DINNER.payer,
    owed: Object.fromEntries(PEOPLE.map((p) => [p, dinnerFor(p).total])),
  },
  { payer: "Fernando", owed: evenly(185000) }, // bakso on the way home
];

export type Transfer = { from: Person; to: Person; amount: number };

/** everyone pays each person back for what that person paid */
function separateDebts(): Transfer[] {
  return PEOPLE.flatMap((from) =>
    PEOPLE.filter((to) => to !== from).map((to) => ({
      from,
      to,
      amount: BILLS.filter((b) => b.payer === to).reduce((sum, b) => sum + (b.owed[from] ?? 0), 0),
    })),
  )
    .filter((t) => t.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

/** nest's own method: the largest debt goes to the largest credit until none are left */
function simplified(debts: Transfer[]): Transfer[] {
  const balance = new Map<Person, number>(PEOPLE.map((p) => [p, 0]));
  for (const { from, to, amount } of debts) {
    balance.set(from, balance.get(from)! - amount);
    balance.set(to, balance.get(to)! + amount);
  }
  // less than a rupiah is only rounding
  const dust = 0.5;
  const owing = [...balance].filter(([, b]) => b < -dust).sort((a, b) => a[1] - b[1]);
  const owed = [...balance].filter(([, b]) => b > dust).sort((a, b) => b[1] - a[1]);
  const transfers: Transfer[] = [];
  for (let d = 0, c = 0; d < owing.length && c < owed.length; ) {
    const amount = Math.min(-owing[d][1], owed[c][1]);
    transfers.push({ from: owing[d][0], to: owed[c][0], amount });
    owing[d][1] += amount;
    owed[c][1] -= amount;
    if (-owing[d][1] < dust) d++;
    if (owed[c][1] < dust) c++;
  }
  return transfers;
}

export const SEPARATE = separateDebts();
export const SIMPLIFIED = simplified(SEPARATE);

/** what Sari sends Dinda, and her part of a parking ticket Dinda paid for afterwards */
export const SENT = SIMPLIFIED.find((t) => t.from === "Sari" && t.to === "Dinda")!.amount;
export const PARKING = 60000 / PEOPLE.length;

export const rupiah = (amount: number) => `Rp${Math.round(amount).toLocaleString("en-US")}`;
