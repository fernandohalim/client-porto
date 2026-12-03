import { SONGS, type Song } from "@/content/lume";
import { readCover } from "./accent";

// A made-up Spotify for lūme's interface to talk to. It answers the same commands the Rust
// side does, in the same shapes, with a little of the same delay. No sound, no network.

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
// a command takes about this long to reach Spotify and come back
const TRIP = 140;
// lūme's own pause between two skips (skip_forward in spotify.rs)
const GAP = 160;

const uri = (song: Song) => `made-up:${song.slug}`;
const lite = (song: Song) => ({
  title: song.title,
  artist: song.artist,
  art: song.cover,
  uri: uri(song),
  durationMs: song.seconds * 1000,
});

type Args = Record<string, unknown>;

export function madeUpSpotify(onAccent: (hex: string) => void) {
  let at = 0;
  let song = SONGS[0];
  let queued: Song[] = [];
  let playing = true;
  let heard = 12_000; // how far into the song, when last changed
  let since = performance.now();
  let volume = 64;
  let shuffle = false;
  let repeat = "off";
  let signedIn = true;

  const following = () => SONGS.map((_, i) => SONGS[(at + 1 + i) % SONGS.length]).slice(0, -1);
  const progress = () => heard + (playing ? performance.now() - since : 0);
  const jump = (ms: number) => {
    heard = ms;
    since = performance.now();
  };
  const start = (next: Song) => {
    song = next;
    jump(0);
  };
  const skip = () => {
    const asked = queued.shift();
    if (!asked) at = (at + 1) % SONGS.length;
    start(asked ?? SONGS[at]);
  };
  // songs go on ending while nobody is asking
  const catchUp = () => {
    const over = progress() - song.seconds * 1000;
    if (over < 0) return;
    if (repeat === "track") jump(0);
    else skip();
  };

  const commands: Record<string, (args: Args) => unknown> = {
    is_configured: () => true,
    is_authenticated: () => signedIn,
    whoami: () => "Guest listener",
    login: async () => {
      await wait(900);
      signedIn = true;
    },
    logout: () => {
      signedIn = false;
    },

    get_playback_state: async () => {
      await wait(TRIP / 2);
      catchUp();
      return {
        ...lite(song),
        trackUri: uri(song),
        album: song.album,
        isActive: true,
        isPlaying: playing,
        progressMs: Math.round(progress()),
        deviceName: "Made-up Spotify",
        volumePercent: volume,
        shuffle,
        repeat,
      };
    },
    play: () => {
      if (!playing) since = performance.now();
      playing = true;
    },
    pause: () => {
      heard = progress();
      playing = false;
    },
    next: skip,
    previous: () => {
      at = (at + SONGS.length - 1) % SONGS.length;
      start(SONGS[at]);
    },
    seek: ({ positionMs }) => jump(positionMs as number),
    set_volume: ({ percent }) => {
      volume = percent as number;
    },
    set_shuffle: ({ state }) => {
      shuffle = state as boolean;
    },
    set_repeat: ({ state }) => {
      repeat = state as string;
    },

    get_queue: () => ({ now: lite(song), upNext: [...queued, ...following()].map(lite) }),
    search: async ({ query }) => {
      await wait(TRIP);
      const q = (query as string).trim().toLowerCase();
      return SONGS.filter((s) => `${s.title} ${s.artist}`.toLowerCase().includes(q)).map(lite);
    },
    add_to_queue: ({ uri: wanted }) => {
      queued = [...queued, ...SONGS.filter((s) => uri(s) === wanted)];
    },
    skip_forward: async ({ steps }) => {
      for (let i = 0; i < (steps as number); i++) {
        await wait(TRIP + (i ? GAP : 0));
        skip();
      }
    },

    get_lyrics: async ({ title }) => {
      await wait(350);
      const found = SONGS.find((s) => s.title === title);
      const lines = found?.lrc ? parseLrc(found.lrc) : [];
      return { synced: !!lines.length, instrumental: !lines.length, lines };
    },
    get_accent: async ({ artUrl }) => {
      const { used } = await readCover(artUrl as string);
      onAccent(used);
      return used;
    },
  };

  const sent = new Set(["play", "pause", "next", "previous", "seek"]);
  return async (name: string, args: Args) => {
    if (sent.has(name)) await wait(TRIP);
    return commands[name]?.(args);
  };
}

// The timed lyrics format, read as lyrics.rs reads it: any number of [mm:ss.xx] stamps and
// then the words. Lines without a stamp are tags or noise.
function parseLrc(body: string) {
  return body
    .split("\n")
    .flatMap((raw) => {
      const line = raw.trim();
      const stamps = line.match(/^(?:\[\d+:\d+(?:\.\d+)?\])+/)?.[0] ?? "";
      const text = line.slice(stamps.length).trim();
      return [...stamps.matchAll(/(\d+):(\d+(?:\.\d+)?)/g)].map(([, m, s]) => ({
        timeMs: Math.round((Number(m) * 60 + Number(s)) * 1000),
        text,
      }));
    })
    .sort((a, b) => a.timeMs - b.timeMs);
}
