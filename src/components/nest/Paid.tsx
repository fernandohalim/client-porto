"use client";

import { useState } from "react";
import { NEST, PARKING, rupiah, SENT } from "@/content/nest";
import Line from "../Line";

const owes = (amount: number) => ({ big: rupiah(amount), small: "Sari owes Dinda" });

// what each way of keeping track says at the three moments
const MOMENTS = [
  { before: owes(SENT), after: owes(SENT) },
  {
    before: { big: "Settled", small: "Ticked off" },
    after: { big: "Settled", small: `Sari sent ${rupiah(SENT)}` },
  },
  {
    before: { big: "Settled", small: "Still ticked, and Dinda is short" },
    after: { big: rupiah(PARKING), small: "Sari owes Dinda the rest" },
  },
];

// The same three moments, kept the old way on the left and the new way on the right.
export default function Paid() {
  const [at, setAt] = useState(2);

  return (
    <div className="nest-paid">
      <ol className="nest-moments">
        {NEST.hard.moments.map((m, i) => (
          <li key={m}>
            <button type="button" aria-pressed={at === i} onClick={() => setAt(i)}>
              <Line>{m}</Line>
            </button>
          </li>
        ))}
      </ol>
      <div className="nest-sides" aria-live="polite">
        {(["before", "after"] as const).map((side) => (
          <div key={side} data-side={side} data-wrong={(side === "before" && at === 2) || undefined}>
            <h4 className="serif">{NEST.hard[side]}</h4>
            <p className="nest-state">{MOMENTS[at][side].big}</p>
            <p>{MOMENTS[at][side].small}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
