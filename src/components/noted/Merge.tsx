"use client";

import { useState } from "react";
import { AFTERNOONS, NOTE, NOTED } from "@/content/noted";
import Line from "../Line";
import { diff3Merge } from "./core/merge";

type Device = "laptop" | "phone";
const DEVICES: Device[] = ["laptop", "phone"];

const words = NOTED.merge;
const inNote = NOTE.split("\n");

// where two versions of a note stop agreeing, and where they agree again
function apart(a: string[], b: string[]) {
  let from = 0;
  while (from < a.length && from < b.length && a[from] === b[from]) from++;
  let after = 0;
  while (after < Math.min(a.length, b.length) - from && a.at(-1 - after) === b.at(-1 - after)) after++;
  return { from, after };
}

// The same note on two devices, both to be written in, and what noted.'s own merge makes of
// them. Each line keeps the colour of the device it came from.
export default function Merge() {
  const [notes, setNotes] = useState<Record<Device, string>>(AFTERNOONS[0]);
  const result = diff3Merge(NOTE, notes.laptop, notes.phone);
  const ours = result.oursResolved.split("\n");
  const theirs = result.theirsResolved.split("\n");
  const { from, after } = apart(ours, theirs);

  const origin = (line: string) =>
    inNote.includes(line)
      ? undefined
      : DEVICES.filter((d) => notes[d].split("\n").includes(line)).join(" ");
  const show = (lines: string[], key: string) =>
    lines.map((line, i) => (
      <p key={key + i} data-from={origin(line) || undefined}>
        <span>{line || "\u00a0"}</span>
      </p>
    ));

  return (
    <div className="noted-merge">
      <div className="noted-devices">
        {DEVICES.map((d) => (
          <label key={d} data-device={d}>
            <span className="serif">{words[d]}</span>
            <textarea
              rows={6}
              value={notes[d]}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              onChange={(e) => setNotes({ ...notes, [d]: e.target.value })}
            />
          </label>
        ))}
      </div>

      <svg className="noted-join" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden>
        <path data-device="laptop" d="M250 0C250 70 497 30 497 100" />
        <path data-device="phone" d="M750 0C750 70 503 30 503 100" />
      </svg>

      <div className="noted-both" aria-live="polite">
        <h3 className="serif">{result.clean ? words.both : words.asks}</h3>
        <div className="noted-result">
          {result.clean ? (
            show(result.merged.split("\n"), "m")
          ) : (
            <>
              {show(ours.slice(0, from), "a")}
              <div className="noted-clash">
                {DEVICES.map((d) => {
                  const side = d === "laptop" ? ours : theirs;
                  const part = side.slice(from, side.length - after);
                  return (
                    <button
                      key={d}
                      type="button"
                      data-from={d}
                      aria-label={`${words.take[d]}: ${part.join(", ") || "nothing"}`}
                      onClick={() => {
                        const whole = side.join("\n");
                        setNotes({ laptop: whole, phone: whole });
                      }}
                    >
                      <span>{part.join("\n").trim() ? part.join("\n") : "(nothing)"}</span>
                    </button>
                  );
                })}
              </div>
              {show(ours.slice(ours.length - after), "b")}
            </>
          )}
        </div>
      </div>

      <div className="noted-tries choices">
        <p className="serif">{words.tries}</p>
        <ul>
          {AFTERNOONS.map((a) => (
            <li key={a.name}>
              <button
                type="button"
                aria-pressed={notes.laptop === a.laptop && notes.phone === a.phone}
                onClick={() => setNotes({ laptop: a.laptop, phone: a.phone })}
              >
                <Line>{a.name}</Line>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
