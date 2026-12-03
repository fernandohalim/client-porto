"use client";

import { useState } from "react";
import { PIGGY, RENT } from "@/content/piggy";
import Line from "../Line";
import { formatIDR } from "./core/format";
import { recurringOccurrenceId } from "./core/recurring";

// The same rent, added by two devices that haven't heard from each other. With names made
// at random both stay; with the name made from the rent, one covers the other.
export default function Rents() {
  const [named, setNamed] = useState(false);
  // each device works it out alone, with Piggy's own function
  const ids = named
    ? PIGGY.hard.devices.map(() => recurringOccurrenceId(RENT.rule, RENT.at))
    : RENT.random;
  const kept = new Set(ids).size;

  return (
    <div className="piggy-rents" data-named={named || undefined}>
      <ul className="piggy-ways">
        {PIGGY.hard.ways.map((way, i) => (
          <li key={way}>
            <button type="button" aria-pressed={named === !!i} onClick={() => setNamed(!!i)}>
              <Line>{way}</Line>
            </button>
          </li>
        ))}
      </ul>
      <div className="piggy-ids">
        {ids.map((id, i) => (
          <p key={i}>
            <span className="serif">{PIGGY.hard.devices[i]}</span>
            {/* a new element each time, so the name that comes in isn't the old one changing */}
            <span key={id} className="piggy-id">
              {id}
            </span>
          </p>
        ))}
      </div>
      <p className="pair piggy-paid" aria-live="polite">
        <span className="serif">{PIGGY.hard.result}</span>
        <span>{formatIDR(RENT.amount * kept)}</span>
      </p>
    </div>
  );
}
