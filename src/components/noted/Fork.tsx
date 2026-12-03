"use client";

import { type CSSProperties, useState } from "react";
import { NOTED } from "@/content/noted";
import Line from "../Line";
import { diff3Merge } from "./core/merge";

const words = NOTED.hard;
const PLAIN = "- ship it";
const WITH = `${PLAIN}\n- ${words.line}`;

type Path = { name: string; d: string; at: [number, number] };
type Note = { at: [number, number]; end: boolean };
type Shape = { box: [number, number]; tall: boolean; paths: Path[]; written: Note; deleted: Note };

// the third copy, the laptop, the phone, and what they come to
const WIDE: Shape = {
  box: [1400, 470],
  tall: false,
  written: { at: [453, 118], end: true },
  deleted: { at: [453, 368], end: true },
  paths: [
    { name: words.before, d: "M0 235H385", at: [40, 235] },
    { name: words.laptop, d: "M385 235C465 235 455 90 545 90H840C930 90 920 235 1000 235", at: [692, 90] },
    { name: words.phone, d: "M385 235C465 235 455 380 545 380H840C930 380 920 235 1000 235", at: [692, 380] },
    { name: words.now, d: "M1000 235H1400", at: [1040, 235] },
  ],
};

const TALL: Shape = {
  box: [375, 360],
  tall: true,
  written: { at: [92, 108], end: true },
  deleted: { at: [283, 108], end: false },
  paths: [
    { name: words.before, d: "M187 0V78", at: [205, 26] },
    { name: words.laptop, d: "M187 78C187 124 20 104 20 154V204C20 254 187 234 187 280", at: [38, 176] },
    { name: words.phone, d: "M187 78C187 124 355 104 355 154V204C355 254 187 234 187 280", at: [337, 176] },
    { name: words.now, d: "M187 280V360", at: [205, 318] },
  ],
};

// the part of each path that the line is on
const reach = (was: boolean, stays: boolean): [number, number][] => [
  [0, was ? 1 : 0],
  [was ? 0 : 0.2, 1],
  [0, was ? 0.2 : 0],
  [0, stays ? 1 : 0],
];

function Drawing({ shape, was, stays }: { shape: Shape; was: boolean; stays: boolean }) {
  const { box, tall, paths, written, deleted } = shape;
  const on = reach(was, stays);
  return (
    <svg viewBox={`0 0 ${box.join(" ")}`} className={tall ? "noted-fork-tall" : "noted-fork-wide"} aria-hidden>
      {paths.map((p) => (
        <path key={p.name} className="noted-thin" d={p.d} />
      ))}
      {paths.map((p, i) => (
        <path
          key={p.name}
          className="noted-thick"
          d={p.d}
          pathLength={1}
          data-off={on[i][1] === on[i][0] || undefined}
          style={{ "--from": on[i][0], "--long": on[i][1] - on[i][0], "--n": i } as CSSProperties}
        />
      ))}
      {[
        { ...written, on: !was, says: words.written },
        { ...deleted, on: was, says: words.deleted },
      ].map((c) => (
        <text
          key={c.says}
          className="serif noted-fork-change"
          data-on={c.on || undefined}
          x={c.at[0]}
          y={c.at[1]}
          textAnchor={c.end ? "end" : "start"}
        >
          {c.says}
        </text>
      ))}
      {paths.map((p, i) => {
        const has = [was, true, false, stays][i];
        const [x, y] = p.at;
        const end = tall && i === 2;
        const middle = !tall && (i === 1 || i === 2);
        return (
          <text key={p.name} x={x} y={tall ? y : y - 24} textAnchor={end ? "end" : middle ? "middle" : "start"}>
            <tspan className="noted-fork-name">{p.name}</tspan>
            <tspan className="noted-fork-line" data-none={!has || undefined} x={x} dy={tall ? 20 : 72}>
              {has ? words.line : words.nothing}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
}

// One line that is on the laptop and not on the phone, followed from the copy before. Where
// the line exists the track is thick. What is left at the end is noted.'s own answer.
export default function Fork() {
  const [was, setWas] = useState(true);
  const stays = diff3Merge(was ? WITH : PLAIN, WITH, PLAIN).merged === WITH;

  return (
    <div className="noted-fork">
      <div className="pair choices">
        <p className="serif">{words.ask}</p>
        <ul>
          {words.was.map((name, i) => (
            <li key={name}>
              <button type="button" aria-pressed={was === !i} onClick={() => setWas(!i)}>
                <Line>{name}</Line>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <Drawing shape={WIDE} was={was} stays={stays} />
      <Drawing shape={TALL} was={was} stays={stays} />
      <p className="noted-answer" aria-live="polite">
        {words.answers[stays ? 1 : 0]}
      </p>
    </div>
  );
}
