"use client";

import { useEffect, useRef, useState } from "react";
import { TEMPO } from "@/content/tempo";
import Line from "../Line";
import { type Chime, CHIMES, hush, ring } from "./chimes";
import { formatCountdown, formatInstant } from "./core/time";
import {
  createTimer,
  pauseTimer,
  resumeTimer,
  startTimer,
  tickTimer,
  timerProgress,
} from "./core/timer";

const LENGTHS = [
  { name: "10 seconds", seconds: 10 },
  { name: "1 minute", seconds: 60 },
  { name: "5 minutes", seconds: 5 * 60 },
];
const FIRST = LENGTHS[1].seconds;

const begin = (seconds: number) => startTimer(createTimer(seconds), Date.now());

// Tempo's capsule across the whole page, running on Tempo's own timer. The first one starts
// when it's scrolled to, and is right again whenever the reader comes back to it.
export default function Capsule() {
  const capsule = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const [timer, setTimer] = useState(() => createTimer(FIRST));
  const [clock, setClock] = useState("");
  const [chime, setChime] = useState<Chime | null>(null);

  const { status } = timer;
  const done = status === "completed";
  const counting = status === "running" || status === "paused";

  useEffect(() => {
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        setTimer((t) => (t.status === "idle" ? begin(FIRST) : t));
      },
      { threshold: 0.6 },
    );
    seen.observe(capsule.current!);
    return () => {
      seen.disconnect();
      hush();
    };
  }, []);

  useEffect(() => {
    let frame = 0;
    const tick = () => {
      const now = Date.now();
      fill.current!.style.transform = `scaleX(${1 - timerProgress(timer, now)})`;
      setTimer((t) => tickTimer(t, now));
      setClock(formatInstant(now));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [timer]);

  useEffect(() => {
    if (done && chime) ring(chime);
    // only when it ends, not when another sound is chosen afterwards
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  const choose = (next: Chime | null) => {
    setChime(next);
    if (next) ring(next);
    else hush();
  };
  const dismiss = () => {
    hush();
    setTimer(createTimer(FIRST));
  };

  return (
    <div className="capsule-demo">
      <div ref={capsule} className="capsule-size">
        <div className="capsule" data-status={status}>
          <span ref={fill} className="capsule-fill" hidden={!counting} />
          <span className="capsule-dot" />
          {done ? (
            <button type="button" className="capsule-done" onClick={dismiss}>
              Time&rsquo;s up
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M5 12.5l4.5 4.5L19 7.5" />
              </svg>
            </button>
          ) : (
            <>
              <span className="capsule-time" role="timer" aria-live="off">
                {counting ? formatCountdown(timer.remainingSeconds * 1000) : clock}
              </span>
              {counting && (
                <button
                  type="button"
                  className="capsule-button"
                  aria-label={status === "running" ? "Pause" : "Resume"}
                  onClick={() =>
                    setTimer((t) =>
                      t.status === "running" ? pauseTimer(t, Date.now()) : resumeTimer(t, Date.now()),
                    )
                  }
                >
                  <svg viewBox="0 0 24 24" aria-hidden>
                    {status === "running" ? (
                      <>
                        <rect x="6.5" y="4.5" width="4" height="15" rx="1.6" />
                        <rect x="13.5" y="4.5" width="4" height="15" rx="1.6" />
                      </>
                    ) : (
                      <path d="M8 7L16.8 12L8 17Z" strokeWidth="2.6" />
                    )}
                  </svg>
                </button>
              )}
            </>
          )}
        </div>
      </div>
      <p className="capsule-note soft">{TEMPO.capsule.note}</p>

      <div className="pair stacks choices">
        <p className="serif">{TEMPO.capsule.start}</p>
        <ul>
          {LENGTHS.map((l) => (
            <li key={l.name}>
              <button
                type="button"
                aria-pressed={counting && timer.durationSeconds === l.seconds}
                onClick={() => {
                  hush();
                  setTimer(begin(l.seconds));
                }}
              >
                <Line>{l.name}</Line>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="pair stacks choices">
        <p className="serif">{TEMPO.capsule.end}</p>
        <ul>
          {[null, ...CHIMES].map((c) => (
            <li key={c?.name ?? "none"}>
              <button type="button" aria-pressed={chime === c} onClick={() => choose(c)}>
                <Line>{c?.name ?? "No sound"}</Line>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="pair stacks capsule-sounds">
        <span />
        <p className="about-body">{TEMPO.capsule.sounds}</p>
      </div>
    </div>
  );
}
