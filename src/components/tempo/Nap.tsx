"use client";

import { type CSSProperties, useState } from "react";
import { NAP, TEMPO } from "@/content/tempo";
import { nextOccurrence, sweepAlarms } from "./core/alarm";
import { formatCountdown, formatInstant, formatRelative, MINUTE_MS } from "./core/time";
import { createTimer, startTimer, tickTimer, timerRemainingMs } from "./core/timer";

const TIMER = startTimer(createTimer(NAP.minutes * 60), NAP.start);
const ALARM = { id: "nap", time: NAP.alarm, repeat: "none" as const, enabled: true };
const SET = { ...ALARM, nextFireAt: nextOccurrence(ALARM, NAP.start) };

// what a timer that takes one off every second still has, having missed the whole nap
const COUNTED = NAP.minutes * MINUTE_MS - (NAP.closed - NAP.start);
// the clock's digits keep their places while it's dragged, and the colon its own width
const steady = (time: string) =>
  time.split(":").flatMap((part, i) => (i ? [<i key={i}>:</i>, part] : [part]));

const LONGEST = (NAP.latest - NAP.closed) / MINUTE_MS;

function alarmAt(now: number) {
  const { fired, missed } = sweepAlarms([SET], now);
  const late = Math.round((now - SET.nextFireAt!) / MINUTE_MS);
  if (missed.length) return { says: "Let go", late: `${late} min late` };
  if (fired.length) return { says: "Rings", late: late ? `${late} min late` : "on time" };
  return { says: "Waiting", late: formatRelative(-late * MINUTE_MS) };
}

// An afternoon nap for a laptop: the same timer kept two ways, and one alarm, at whatever
// moment the lid is opened again. The answers are Tempo's own.
export default function Nap() {
  const [asleep, setAsleep] = useState(18);
  const now = NAP.closed + asleep * MINUTE_MS;
  const timer = tickTimer(TIMER, now);
  const alarm = alarmAt(now);

  return (
    <div className="nap">
      <div className="pair stacks">
        <p className="serif nap-hint">{TEMPO.nap.hint}</p>
        <p className="about-body">{TEMPO.nap.story}</p>
      </div>

      <label className="nap-open">
        <span className="pair">
          <span className="serif">{TEMPO.nap.open}</span>
          <span className="steady">{steady(formatInstant(now))}</span>
        </span>
        <input
          type="range"
          min={0}
          max={LONGEST}
          value={asleep}
          aria-valuetext={formatInstant(now)}
          onChange={(e) => setAsleep(Number(e.target.value))}
          style={{ "--at": asleep / LONGEST } as CSSProperties}
        />
      </label>

      <dl className="case-rows nap-rows" aria-live="polite">
        <div className="pair">
          <dt className="serif">{TEMPO.nap.counted}</dt>
          <dd className={asleep ? "steady nap-wrong" : "steady"}>{steady(formatCountdown(COUNTED))}</dd>
        </div>
        <div className="pair">
          <dt className="serif">{TEMPO.nap.tempo}</dt>
          <dd className="steady">
            {timer.status === "completed"
              ? "Time's up"
              : steady(formatCountdown(timerRemainingMs(timer, now)))}
          </dd>
        </div>
        <div className="pair">
          <dt className="serif">{TEMPO.nap.alarm}</dt>
          <dd>
            {alarm.says} <span className="soft nap-late">{alarm.late}</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
