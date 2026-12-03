"use client";

import { useState } from "react";
import {
  DINNER,
  DINNER_ORDERED,
  dinnerFor,
  type Dish,
  NEST,
  PEOPLE,
  type Person,
  rupiah,
} from "@/content/nest";
import Line from "../Line";

// whole rupiah that still add up to the whole: the ones left over by rounding down go to
// whoever lost most by it
function whole(parts: number[]) {
  const down = parts.map(Math.floor);
  const left = Math.round(parts.reduce((a, b) => a + b, 0)) - down.reduce((a, b) => a + b, 0);
  const order = parts.map((_, i) => i).sort((a, b) => parts[b] - down[b] - (parts[a] - down[a]));
  order.slice(0, left).forEach((i) => down[i]++);
  return down;
}

// The dinner's receipt, and the five people who ate. Whoever is chosen holds the highlighter:
// tapping a dish marks it as theirs or takes the mark away, and everyone's part follows.
export default function Receipt() {
  const [dishes, setDishes] = useState<Dish[]>(DINNER.items);
  const [person, setPerson] = useState<Person>("Sari");

  const mark = (name: string) =>
    setDishes((all) =>
      all.map((d) =>
        d.name !== name
          ? d
          : {
              ...d,
              by: d.by.includes(person) ? d.by.filter((p) => p !== person) : [...d.by, person],
            },
      ),
    );

  const parts = PEOPLE.map((p) => dinnerFor(p, dishes));
  const totals = whole(parts.map((part) => part.total));
  const orphan = dishes.find((d) => !d.by.length);

  return (
    <div className="nest-table">
      <div className="pair nest-table-top">
        <div className="nest-paper" data-who={person}>
          <p className="nest-paper-name">{DINNER.place}</p>
          <p className="nest-paper-small">Table for five, Saturday 7:40 pm</p>
          <ul>
            {dishes.map((d) => (
              <li key={d.name}>
                <button
                  type="button"
                  aria-pressed={d.by.includes(person)}
                  aria-label={`${d.name}, ${rupiah(d.price)}, ${d.by.length ? `shared by ${d.by.join(" and ")}` : "nobody’s yet"}`}
                  onClick={() => mark(d.name)}
                >
                  <span className="nest-dish">{d.name}</span>
                  <span>{d.price.toLocaleString("en-US")}</span>
                  <span className="nest-eaters">
                    {d.by.length ? (
                      PEOPLE.filter((p) => d.by.includes(p)).map((p) => <i key={p} data-who={p} />)
                    ) : (
                      <em>nobody’s yet</em>
                    )}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <dl>
            <div>
              <dt>Tax and service</dt>
              <dd>{(DINNER.total - DINNER_ORDERED).toLocaleString("en-US")}</dd>
            </div>
            <div className="nest-paper-total">
              <dt>Total</dt>
              <dd>{DINNER.total.toLocaleString("en-US")}</dd>
            </div>
          </dl>
        </div>

        <div className="nest-eating">
          <ul>
            {PEOPLE.map((p, i) => (
              <li key={p}>
                <button
                  type="button"
                  data-who={p}
                  aria-pressed={person === p}
                  onClick={() => setPerson(p)}
                >
                  <span className="nest-face" aria-hidden>
                    {p.slice(0, 2).toLowerCase()}
                  </span>
                  <span className="nest-eater">{p}</span>
                  <span className="nest-part">{rupiah(totals[i])}</span>
                  <span className="nest-tax">{rupiah(parts[i].extra)} of it tax and service</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="nest-sum" aria-live="polite">
            {orphan ? (
              <>{orphan.name} belongs to nobody, so nest won’t save this yet.</>
            ) : (
              <>
                {NEST.table.hint} {rupiah(DINNER.total)}, every time.
              </>
            )}{" "}
            {dishes !== DINNER.items && (
              <button type="button" className="drawn" onClick={() => setDishes(DINNER.items)}>
                <Line>{NEST.table.reset}</Line>
              </button>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
