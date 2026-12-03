"use client";

import { type CSSProperties, useState } from "react";
import { COIN, FOOD, PAYDAY, PIGGY, WEEK } from "@/content/piggy";
import Line from "../Line";
import { computeFoodMeter } from "./core/food";
import { formatIDR } from "./core/format";
import type { FoodReset } from "./core/types";

// nobody here eats more than this in a day
const MOST = 12;
// coins drawn under the line before only the number says how bad it is
const DEEPEST = 7;

const inCoins = (amount: number) => Math.round(amount / COIN);

// A week of food money as stacks of coins, from payday to today. The sums are Piggy's own:
// each day brings its coins, and what isn't eaten is passed on for as long as was chosen.
export default function Coins() {
  const [spent, setSpent] = useState(() => WEEK.map((d) => d.spent));
  const [reset, setReset] = useState<FoodReset>("cycle");

  const eaten = WEEK.map((d, i) => ({ amount: spent[i] * COIN, occurredAt: d.at }));
  // what Piggy would have said at noon on each of the days
  const days = WEEK.map((d) => computeFoodMeter(FOOD, PAYDAY, eaten, d.at, reset));
  const today = days[days.length - 1];

  const eat = (day: number, by: number) =>
    setSpent((all) => all.map((n, i) => (i === day ? Math.min(MOST, Math.max(0, n + by)) : n)));

  return (
    <div className="piggy-week">
      <div className="piggy-left" aria-live="polite">
        <p className="piggy-sum">{formatIDR(Math.abs(today.remainingToday))}</p>
        <p className="serif">{today.remainingToday < 0 ? PIGGY.coins.over : PIGGY.coins.left}</p>
      </div>

      <ol className="piggy-days">
        {WEEK.map((d, i) => {
          const base = inCoins(days[i].todayBase);
          const had = Math.max(base, inCoins(days[i].todayAvailable));
          const left = inCoins(days[i].remainingToday);
          return (
            <li key={d.name} data-today={i === WEEK.length - 1 || undefined}>
              <div className="piggy-stack" aria-hidden>
                {Array.from({ length: had }, (_, n) => (
                  <i
                    key={n}
                    data-coin={n >= left ? "eaten" : n < base ? "new" : "kept"}
                    style={{ "--up": n } as CSSProperties}
                  />
                ))}
                {Array.from({ length: Math.min(DEEPEST, Math.max(0, -left)) }, (_, n) => (
                  <i key={-n - 1} data-coin="owed" style={{ "--up": -n - 1 } as CSSProperties} />
                ))}
              </div>
              <p className="piggy-day">
                {d.name.slice(0, 3)}
                <span className="serif">
                  {i === 0 ? PIGGY.coins.payday : i === WEEK.length - 1 ? PIGGY.coins.today : " "}
                </span>
              </p>
              <div className="piggy-eat" role="group" aria-label={`Food on ${d.name}`}>
                <button
                  type="button"
                  aria-label={`Eat one coin less on ${d.name}`}
                  aria-disabled={spent[i] === 0}
                  onClick={() => eat(i, -1)}
                >
                  −
                </button>
                <span>
                  <span className="sr-only">
                    Ate {formatIDR(spent[i] * COIN)}, {formatIDR(days[i].remainingToday)} left
                  </span>
                  <span aria-hidden>{spent[i]}</span>
                </span>
                <button
                  type="button"
                  aria-label={`Eat one coin more on ${d.name}`}
                  aria-disabled={spent[i] === MOST}
                  onClick={() => eat(i, 1)}
                >
                  +
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="pair stacks choices piggy-rest">
        <p className="serif">{PIGGY.coins.rest}</p>
        <ul>
          {PIGGY.coins.resets.map((r) => (
            <li key={r.mode}>
              <button type="button" aria-pressed={reset === r.mode} onClick={() => setReset(r.mode)}>
                <Line>{r.name}</Line>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
