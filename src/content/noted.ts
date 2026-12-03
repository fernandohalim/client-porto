// ─────────────────────────────────────────────────────────────────────────────
// The noted. case study (app/work/noted): its words, and the made-up note its merges run
// on. The merging is noted.'s own file in components/noted/core.
// ─────────────────────────────────────────────────────────────────────────────

export const NOTED = {
  title: "noted.",
  credit: "Markdown notes",
  description:
    "How I designed and built noted., a place for markdown notes that can put back together a note you changed on two devices.",
  live: "https://noted-dev-app.vercel.app",
  source: "https://github.com/fernandohalim/noted",

  lede:
    "noted. is a place to write things down in markdown. Your notes are kept on the device in front of you, so they open right away, and they follow you to your other ones.",
  body:
    "I made it for programmers, so it has folders, shortcuts, and code that’s coloured like code. It’s free and runs in the browser. You sign in with Google, GitHub or an email address.",

  facts: [
    { label: "Started", value: "May 2026" },
    { label: "Now at", value: "Version 2.0" },
  ],

  merge: {
    heading: "One note, two devices",
    body: "Both of them were offline, and you changed the note on each. Type in either one. The note below is what noted. makes of them when they’re back.",
    laptop: "Your laptop",
    phone: "Your phone",
    both: "Back online",
    asks: "You changed both. Which one stays?",
    take: { laptop: "The laptop’s", phone: "The phone’s" },
    tries: "Try changing",
  },

  hard: {
    heading: "The hard part",
    title: "Two copies can’t tell you who changed",
    body: "Your laptop has a line that your phone doesn’t. Did you write it on the laptop, or delete it on the phone? From the two copies alone, nobody can know. So noted. keeps a third one on each device: the note as it was before the two drifted apart.",
    ask: "In the third copy, the line",
    was: ["was there", "wasn’t there"],
    line: "no deploys on friday",
    nothing: "nothing",
    before: "Third copy",
    laptop: "Your laptop",
    phone: "Your phone",
    now: "Both",
    deleted: "deleted",
    written: "written",
    answers: ["So you deleted it. It goes.", "So you wrote it. It stays."],
  },

  ask: {
    heading: "When it can’t know, it asks",
    body: "Two different times for the same release is not something an app should decide. You see both, and take one or write another. Before version 1.3, you had to pick one whole note and lose the other.",
    alt: "noted.’s merge window. Your version says ship at 10:00, the other one says ship on Monday, and an arrow between them brings the other line over. Under them are buttons to use their version, use my version, or save merged.",
  },

  editor: {
    heading: "The marks step aside",
    body: "Markdown is full of little signs. noted. hides them until your cursor is there. Click a word that stands out, or write your own.",
    label: "A line of markdown to edit",
    text: "Some words are **bold**, some are *leaning*, and some are `code`.",
    tools: [
      { name: "bold", label: "Bold" },
      { name: "italic", label: "Italic" },
      { name: "code", label: "Code" },
    ] as const,
    reset: "Start again",
  },

  back: {
    heading: "Things I took back",
    changes: [
      {
        out: "A toolbar that floats over your selection",
        why: "Phones already put their own menu there",
        in: "One that stays at the bottom",
      },
      {
        out: "Code blocks that fold up when you leave",
        why: "They opened and shut as the cursor moved",
        in: "Code blocks that stay open",
      },
      {
        out: "Asking the server for every note",
        why: "The note was already on your device",
        in: "Just opening it",
      },
    ],
  },

  made: [
    { job: "Interface", with: "Next.js, React" },
    { job: "Styling", with: "Tailwind" },
    { job: "Editor", with: "CodeMirror" },
    { job: "Data", with: "IndexedDB, Supabase" },
  ],

  end: ["Duly", "noted."],
};

/* ── a note, and two afternoons with it ─────────────────────────────────── */

const note = (...lines: string[]) => ["# release day", ...lines].join("\n");

export const NOTE = note("1. freeze the branch", "2. run the tests", "3. ship at 16:00", "4. tell the team");

export const AFTERNOONS = [
  {
    name: "different lines",
    laptop: NOTE.replace("the tests", "the tests twice"),
    phone: NOTE.replace("the team", "the team, bring cake"),
  },
  {
    name: "the same line",
    laptop: NOTE.replace("at 16:00", "at 10:00"),
    phone: NOTE.replace("at 16:00", "on Monday"),
  },
  { name: "nothing yet", laptop: NOTE, phone: NOTE },
];
