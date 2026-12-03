// ─────────────────────────────────────────────────────────────────────────────
// The lūme case study (app/work/lume): its words, and the five songs its player holds.
// The songs, the bands, the words and the covers are all made up.
// ─────────────────────────────────────────────────────────────────────────────

export const LUME = {
  title: "lūme",
  credit: "Spotify miniplayer",
  description:
    "How I designed and built lūme, a desktop miniplayer for Spotify that takes its light from the album cover.",
  releases: "https://github.com/fernandohalim/lume-app/releases",
  source: "https://github.com/fernandohalim/lume-app",

  lede:
    "lūme is a small window that stays on top of your screen and controls Spotify. The album cover is its light: the player glows in the colour of whatever is playing.",
  body:
    "It doesn't play any music itself. The Spotify app does that, minimised and out of the way, and lūme tells it what to do. I built it because Spotify's own miniplayer looks dated to me.",

  facts: [
    { label: "Started", value: "June 2026" },
    { label: "Now at", value: "Version 1.0" },
  ],

  room: {
    heading: "Try it",
    body:
      "This is lūme's real interface, running in the page. Spotify is the part that's pretend: five songs I made up, and no sound. Change the song and watch the room.",
  },

  colour: {
    heading: "Where the light comes from",
    body:
      "Each cover is shrunk to 64 pixels across. Greys, near-blacks and near-whites are thrown out. Every pixel left votes for its hue, and vivid ones count for more. The winning colour is then brightened or calmed until it glows on dark glass.",
    hint: "Choose a cover.",
    own: "Your own picture",
    ownNote: "Your picture stays in your browser.",
    none: "No colour at all in this one, so lūme falls back to lilac.",
  },

  hard: {
    heading: "The hard part",
    title: "Spotify only has a next button",
    body: [
      "In lūme you can tap any song in the queue and it plays. Spotify gives apps no command for that. An app can read the queue, add to the end of it, and press next. It can also play a song directly, but that replaces everything that was lined up.",
      "So lūme presses next for you. The fourth song is four presses, with 160 milliseconds between them, because Spotify can miss commands that arrive too quickly. The rest of the queue stays as it was.",
      "That meant the player flashed up every song it passed. Now it shows the one you chose straight away and ignores what Spotify reports until that song arrives. If it hasn't come after five seconds, lūme stops waiting and shows whatever is really playing.",
    ],
    table: {
      left: "Spotify plays",
      right: "lūme shows",
      caption: "The same jump from both sides: tapping the fourth song in the queue.",
    },
  },

  time: {
    heading: "Keeping time",
    body:
      "Spotify doesn't tell lūme when something changes, so lūme has to keep asking. In between, the progress bar and the lyrics run on lūme's own clock, and each answer corrects it.",
    asks: [
      { label: "While a song plays, it asks", value: "every second" },
      { label: "While it's paused", value: "every 4 seconds" },
      { label: "Just after a click", value: "every 0.3 seconds" },
    ],
  },

  halves: {
    heading: "Two halves",
    body:
      "lūme is a Tauri app: a small program in Rust with a web page for a face. Anything secret stays on the Rust side. The page gets a name, a song and a colour, and never sees the key to your account.",
    sides: [
      {
        name: "Rust",
        does: [
          "Signs in to Spotify",
          "Locks the key in the system keychain",
          "Sends every command",
          "Reads the cover's colour",
          "Finds the lyrics, on LRCLIB",
        ],
      },
      {
        name: "Svelte",
        does: [
          "Draws the player",
          "Runs the clock",
          "Follows the lyrics",
          "Shrinks to a pill in the corner",
          "Holds no secrets",
        ],
      },
    ],
  },

  before: {
    heading: "If you want to run it",
    items: [
      {
        label: "You need Spotify Premium",
        body: "Spotify only lets apps control playback for paying accounts. Its desktop app has to be open too.",
      },
      {
        label: "Bring your own key",
        body: "Spotify limits a hobby app like this to five people. So everyone registers their own with Spotify, which is free, and pastes its ID into a small text file next to lūme.",
      },
      {
        label: "Expect a warning",
        body: "There are builds for Windows and for Macs with Apple silicon. I haven't paid to have them signed, so both systems will ask if you're sure the first time.",
      },
    ],
  },

  made: [
    { job: "Interface", with: "Svelte" },
    { job: "Desktop app", with: "Tauri, Rust" },
    { job: "Music", with: "Spotify Web API" },
    { job: "Lyrics", with: "LRCLIB" },
  ],

  end: ["Leave the", "light on."],
};

/* ── the songs ──────────────────────────────────────────────────────────── */

export type Song = {
  slug: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  /** what the cover shows, for choosing it by name */
  thing: string;
  seconds: number;
  /** timed lyrics; none for an instrumental */
  lrc?: string;
};

export const SONGS: Song[] = [
  {
    slug: "tangerine",
    title: "Midnight Tangerine",
    artist: "The Fruit Stall",
    album: "Night Market",
    cover: "/work/lume/covers/tangerine.webp",
    thing: "Tangerines",
    seconds: 187,
    lrc: `
      [00:03.00]Quarter to twelve and the fruit stall is open
      [00:08.20]One yellow bulb on a wire
      [00:12.60]You bought a bag and you gave me the good one
      [00:17.80]Held it up small like a fire
      [00:22.40]
      [00:25.00]Midnight tangerine
      [00:28.60]Brightest thing I've seen
      [00:32.20]Peel it slow, the street can wait
      [00:36.80]Everyone we know is late
      [00:41.50]
      [00:44.00]Somebody's radio two floors above us
      [00:49.10]Playing a song with no end
      [00:53.40]We split it in ten and we counted it over
      [00:58.60]Five for me, five for a friend
      [01:03.20]
      [01:06.00][02:08.00]Midnight tangerine
      [01:09.60][02:11.60]Brightest thing I've seen
      [01:13.20][02:15.20]Peel it slow, the street can wait
      [01:17.80][02:19.80]Everyone we know is late
      [01:22.50][02:24.50]`,
  },
  {
    slug: "boat",
    title: "Small Boat, Long Sunday",
    artist: "Little Waves",
    album: "Harbour Songs",
    cover: "/work/lume/covers/boat.webp",
    thing: "A boat",
    seconds: 214,
    lrc: `
      [00:02.50]Nothing to do and the whole bay to do it in
      [00:08.00]Nothing to say, so we sailed
      [00:12.50]You had the map and I had the sandwiches
      [00:17.60]Both of them blew off the rail
      [00:22.00]
      [00:24.50]Small boat, long Sunday
      [00:28.40]Home by the first light of Monday
      [00:33.00]Small boat, no hurry
      [00:37.00]The water can do all the worry
      [00:42.00]
      [00:46.00]Shoes in the bow and the sun on the varnish
      [00:51.00]One yellow sail and one white
      [00:55.40]We asked a gull for the way to the harbour
      [01:00.20]He said go left, and was right
      [01:05.00]`,
  },
  {
    slug: "cloud",
    title: "Pink Weather",
    artist: "Paper Umbrella",
    album: "Forecast",
    cover: "/work/lume/covers/cloud.webp",
    thing: "A cloud",
    seconds: 168,
    lrc: `
      [00:02.00]The forecast said sunny
      [00:05.20]The forecast was wrong
      [00:08.40]It rained on my laundry
      [00:11.60]It rained on this song
      [00:15.50]
      [00:17.50]But the sky went pink
      [00:20.70]And the road went pink
      [00:23.90]And I stood there longer than you'd think
      [00:29.00]
      [00:32.00]Pink weather, pink weather
      [00:36.00]I left my umbrella on purpose
      [00:40.40]Pink weather, pink weather
      [00:44.40]The puddles are all on the surface
      [00:49.00]`,
  },
  {
    slug: "tea",
    title: "Tea, No Sugar",
    artist: "The Four O’Clocks",
    album: "Quiet Hours",
    cover: "/work/lume/covers/tea.webp",
    thing: "A cup of tea",
    seconds: 201,
    lrc: `
      [00:04.00]Four in the afternoon
      [00:08.00]The kettle knows the tune
      [00:12.50]Sit down, there's no news
      [00:17.00]Only which biscuit to choose
      [00:22.00]
      [00:25.00]Tea, no sugar
      [00:29.00]It's sweet enough in here
      [00:34.00]Tea, no sugar
      [00:38.00]And the rain coming near
      [00:43.00]`,
  },
  {
    slug: "stones",
    title: "Four Stones",
    artist: "Grey Pebble",
    album: "Still",
    cover: "/work/lume/covers/stones.webp",
    thing: "Stones",
    seconds: 243,
  },
];
