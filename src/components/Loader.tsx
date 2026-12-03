"use client";

import { type CSSProperties, useEffect, useState } from "react";
import { PERSON } from "@/content/portfolio";
import { LIGHT } from "@/lib/light";
import { prefersReducedMotion, READY } from "@/lib/scroll";

// long enough for the count to be read, and no longer than this whatever the network does
const SHORTEST = 1500;
const LONGEST = 9000;

// once the count is full: a short pause, then the line and the words leave
const PAUSE = 180;
const LEAVE = 560;

// The first credit of the page, on its centre line. The line itself is the progress: it
// grows until the fonts and every picture are in, then draws away and the headline rises.
export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<"counting" | "leaving" | "gone">("counting");

  useEffect(() => {
    let frame = 0;
    let loaded = 0;
    const timers: number[] = [];
    const after = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));

    const light = new Image();
    light.src = LIGHT;
    const waits: Promise<unknown>[] = [
      document.fonts.ready,
      light.decode().catch(() => {}),
      ...[...document.querySelectorAll<HTMLImageElement>("main img")].map((img) => {
        // lazy ones would otherwise wait to be scrolled to
        img.loading = "eager";
        return img.decode().catch(() => {});
      }),
    ];
    waits.forEach((w) => w.then(() => loaded++));

    const ready = () => {
      setStage("gone");
      document.documentElement.classList.remove("loading");
      window.dispatchEvent(new Event(READY));
    };
    const finish = () => {
      setProgress(1);
      if (prefersReducedMotion()) return ready();
      after(PAUSE, () => setStage("leaving"));
      after(PAUSE + LEAVE, ready);
    };

    const start = performance.now();
    let shown = 0;
    const tick = () => {
      const spent = performance.now() - start;
      const real = spent > LONGEST ? 1 : loaded / waits.length;
      const target = Math.min(real, spent / SHORTEST);
      // eases towards the truth rather than jumping with each file
      shown += (target - shown) * 0.14;
      if (target >= 1 && shown > 0.992) return finish();
      setProgress(shown);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  if (stage === "gone") return null;

  return (
    <div
      className="loader"
      data-leaving={stage === "leaving" || undefined}
      style={{ "--p": progress.toFixed(4) } as CSSProperties}
    >
      <p className="sr-only" role="status">
        Loading {PERSON.name}&rsquo;s portfolio
      </p>
      <div aria-hidden className="pair">
        <p className="rise" data-in="">
          <span className="serif">Loading</span>
        </p>
        <p className="rise" data-in="">
          <span>{Math.floor(progress * 100)}</span>
        </p>
      </div>
      <div aria-hidden className="loader-line" />
    </div>
  );
}
