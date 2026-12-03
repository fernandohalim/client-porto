"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { LUME, SONGS } from "@/content/lume";
import Line from "../Line";
import { HUES, type Reading, readCover } from "./accent";

const OWN = "own";
const percent = (x: number) => `${Math.round(x * 100)}%`;

// One cover, the votes its pixels cast for each hue, and the colour that came out. Runs the
// same steps on any picture given to it.
export default function Cover() {
  const [chosen, setChosen] = useState("tea");
  const [own, setOwn] = useState<string | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);

  const song = SONGS.find((s) => s.slug === chosen);
  const src = song?.cover ?? own ?? SONGS[0].cover;

  useEffect(() => {
    let current = true;
    readCover(src).then(
      (r) => current && setReading(r),
      () => current && setChosen("tea"), // not a picture the browser can open
    );
    return () => {
      current = false;
    };
  }, [src]);

  // only the last picture given is kept
  useEffect(() => () => void (own && URL.revokeObjectURL(own)), [own]);

  const choose = (file: File | undefined) => {
    if (!file) return;
    setOwn(URL.createObjectURL(file));
    setChosen(OWN);
  };

  return (
    <div className="cover">
      <div className="pair stacks choices">
        <p className="serif">{LUME.colour.hint}</p>
        <ul>
          {SONGS.map((s) => (
            <li key={s.slug}>
              <button
                type="button"
                aria-pressed={chosen === s.slug}
                onClick={() => setChosen(s.slug)}
              >
                <Line>{s.thing}</Line>
              </button>
            </li>
          ))}
          <li>
            <label data-on={chosen === OWN || undefined}>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  choose(e.target.files?.[0]);
                  e.target.value = ""; // so the same picture can be chosen twice
                }}
              />
              <Line>{LUME.colour.own}</Line>
            </label>
          </li>
        </ul>
      </div>

      <div className="pair stacks cover-work">
        <div className="cover-art">
          {SONGS.map((s) => (
            <Image
              key={s.slug}
              src={s.cover}
              alt={chosen === s.slug ? `The cover of ${s.title}` : ""}
              fill
              sizes="(min-width: 56rem) 26rem, 92vw"
              data-on={chosen === s.slug || undefined}
            />
          ))}
          {chosen === OWN && own && (
            // eslint-disable-next-line @next/next/no-img-element -- it only exists in this browser
            <img src={own} alt="The picture you chose" data-on />
          )}
        </div>

        <div className="cover-result">
          <div className="votes" aria-hidden>
            {Array.from({ length: HUES }, (_, i) => (
              <span
                key={i}
                data-won={reading?.winner === i || undefined}
                style={{
                  height: percent(reading?.votes[i] ?? 0),
                  backgroundColor: `hsl(${i * 10 + 5} 85% 58%)`,
                }}
              />
            ))}
          </div>
          <dl aria-live="polite">
            <div>
              <dt className="serif">Thrown out</dt>
              <dd>{reading ? percent(reading.ignored) : "–"}</dd>
            </div>
            <div>
              <dt className="serif">In the cover</dt>
              <dd>
                {reading?.found ? <Swatch hex={reading.found} /> : reading ? "No colour" : "–"}
              </dd>
            </div>
            <div>
              <dt className="serif">In the player</dt>
              <dd>{reading ? <Swatch hex={reading.used} /> : "–"}</dd>
            </div>
          </dl>
          <p className="soft cover-note">
            {reading && !reading.found
              ? LUME.colour.none
              : chosen === OWN
                ? LUME.colour.ownNote
                : null}
          </p>
        </div>
      </div>
    </div>
  );
}

function Swatch({ hex }: { hex: string }) {
  return (
    <>
      <span className="swatch" style={{ backgroundColor: hex }} />
      {hex}
    </>
  );
}
