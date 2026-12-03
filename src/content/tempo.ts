// ─────────────────────────────────────────────────────────────────────────────
// The Tempo case study (app/work/tempo): its words, and the made-up afternoon its nap
// runs on. Times and answers come from Tempo's own files in components/tempo/core.
// ─────────────────────────────────────────────────────────────────────────────

import { nextOccurrence, sweepAlarms } from "@/components/tempo/core/alarm";
import { formatCountdown, formatWallTime, MINUTE_MS } from "@/components/tempo/core/time";
import { durationFromInput } from "@/components/tempo/core/timer";

export const TEMPO = {
  title: "Tempo",
  credit: "Desktop clock",
  description:
    "How I designed and built Tempo, a small desktop clock whose timers stay right even when the laptop falls asleep.",
  releases: "https://github.com/fernandohalim/tempo-app/releases",
  source: "https://github.com/fernandohalim/tempo-app",

  lede:
    "Tempo is a small clock that floats on your Windows desktop: a timer, an alarm and a stopwatch in one card. Start a timer and it shrinks into the corner until time is up.",
  body:
    "I wanted it to be calm, so its colours are clay, cream and sage, and nothing in it moves in a hurry. There's no account and it never goes online. Your alarms stay in a file on your own computer.",

  facts: [
    { label: "Started", value: "August 2026" },
    { label: "Now at", value: "Version 1.1" },
  ],

  modes: {
    heading: "One card, three jobs",
    body: "Each one keeps going while you look at another.",
    items: [
      {
        name: "Timer",
        note: "The ring is the time you have left.",
        src: "/work/tempo/timer.webp",
        alt: "Tempo's timer: 17:25 remaining inside a clay ring that is about two thirds full, with a pause button under it.",
      },
      {
        name: "Alarm",
        note: "The next one is always at the top.",
        src: "/work/tempo/alarm.webp",
        alt: "Tempo's alarms: Bread out of the oven at 16:20 comes next, in 2 hours, above a list of four alarms with a switch each.",
      },
      {
        name: "Stopwatch",
        note: "The ring goes round once a minute.",
        src: "/work/tempo/stopwatch.webp",
        alt: "Tempo's stopwatch: two and a half minutes elapsed inside a sage green ring, and two laps listed under it.",
      },
    ],
  },

  capsule: {
    heading: "Then it gets out of the way",
    body:
      "When a timer starts, the card becomes a capsule in the corner of your screen. The colour is the time you have left, so you can tell how it's going without reading the number.",
    note: "It's much smaller in real life. This one started when you got here.",
    start: "Start another.",
    end: "Choose how it ends.",
    sounds:
      "The four sounds aren't recordings. I wrote a script that adds up sine waves until they ring like a chime, a bell, a glass or a block of wood. The app's icon is drawn by a script too.",
  },

  hard: {
    heading: "The hard part",
    title: "A laptop that falls asleep",
    body: [
      "The simple way to build a timer is to take one off every second. But a sleeping laptop doesn't count. Close the lid for an hour and the timer is an hour behind.",
      "So Tempo doesn't count either. When you press start, it writes down the moment the timer will end. Everything on the screen is worked out from that moment and the time right now. When the laptop wakes up, there's nothing to catch up on.",
      "Alarms work the same way, with one more rule. Up to five minutes late, they still ring. After that Tempo lets them go, because nobody needs the 07:00 alarm at lunch.",
    ],
  },

  nap: {
    hint: "Try it",
    story:
      "At 14:00 you start a timer for 25 minutes. There's also an alarm at 14:20. At 14:05 you close the lid.",
    open: "You open it at",
    counted: "A timer that counts",
    tempo: "Tempo's timer",
    alarm: "The 14:20 alarm",
  },

  tests: {
    heading: "Asking it hard questions",
    body:
      "The part of Tempo that works out the time is a few plain functions. You tell them what time it is, and they answer. So I could test a laptop that slept for four days without waiting four days. There are 91 tests. Here are five of the questions, answered by the same code.",
  },

  wont: {
    heading: "Tempo won't",
    items: [
      {
        title: "slow down when it's hidden",
        body: "Tempo is a web page inside a window, and browsers slow down windows nobody can see to about one tick a minute. I turned that off, so a timer still ends on time while Tempo is in the tray.",
      },
      {
        title: "get lost",
        body: "Unplug the screen it was on, and it moves to one you can see.",
      },
      {
        title: "talk over itself",
        body: "If two alarms are set for the same minute, they wait in line. Each one has to be answered.",
      },
      {
        title: "depend on the sound",
        body: "When time is up, the capsule turns solid clay and keeps pulsing until you click it.",
      },
      {
        title: "hurry a timer",
        body: "You can set Tempo's clock ahead of the real one. Alarms follow it. Timers don't, because ten minutes is still ten minutes.",
      },
    ],
  },

  run: {
    heading: "If you want it",
    body: [
      "It's free, for Windows 10 and 11. I haven't had it signed, so Windows will warn you the first time. Choose More info, then Run anyway.",
      "All of the code is on GitHub.",
    ],
  },

  made: [
    { job: "Interface", with: "React" },
    { job: "Styling", with: "Tailwind" },
    { job: "State", with: "Zustand" },
    { job: "Desktop app", with: "Electron" },
    { job: "Tests", with: "Vitest" },
  ],

  end: ["Time,", "quietly kept."],
};

/* ── the afternoon ──────────────────────────────────────────────────────── */

const at = (day: number, hours: number, minutes = 0) =>
  new Date(2026, 0, day, hours, minutes).getTime(); // 5 January 2026 is a Monday

export const NAP = {
  start: at(5, 14),
  closed: at(5, 14, 5),
  latest: at(5, 15),
  alarm: "14:20",
  minutes: 25,
};

/* ── five of the tests, asked again ─────────────────────────────────────── */

const weekday = (time: number | null) =>
  time === null ? "Never" : new Date(time).toLocaleDateString("en-GB", { weekday: "long" });

function afterFourDaysAsleep() {
  const { fired, alarms } = sweepAlarms(
    [{ id: "up", time: "07:30", repeat: "daily", enabled: true, nextFireAt: at(5, 7, 30) }],
    at(9, 9),
  );
  return fired.length ? "It rings" : `Silence until ${weekday(alarms[0].nextFireAt)}`;
}

export const QUESTIONS = [
  {
    ask: "Half a second into 25:00",
    answer: formatCountdown(25 * MINUTE_MS - 500),
  },
  {
    ask: "Someone types 99:99:99",
    answer: formatCountdown(durationFromInput("99", "99", "99") * 1000),
  },
  {
    ask: "A Monday and Thursday alarm, late on Monday",
    answer: weekday(nextOccurrence({ time: "07:30", repeat: [1, 4] }, at(5, 22))),
  },
  {
    ask: "A daily alarm, laptop shut Monday to Friday",
    answer: afterFourDaysAsleep(),
  },
  {
    ask: "Midnight on a 12-hour clock",
    answer: formatWallTime(0, 0, "12h"),
  },
];
