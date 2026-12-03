// Tempo's four sounds, from the same numbers its own script uses (scripts/gen-sounds.mjs):
// a few sine waves that fade at different speeds, which is how a struck thing rings.

type Partial = [ratio: number, amp: number, decay: number];
type Voice = { freq: number; partials: Partial[]; decay: number; gain?: number; start?: number };

const CHIME: Partial[] = [
  [1, 1, 1],
  [2, 0.42, 0.68],
  [2.99, 0.24, 0.48],
  [4.01, 0.13, 0.34],
  [5.42, 0.07, 0.24],
  [6.79, 0.04, 0.17],
];
const BELL: Partial[] = [
  [0.5, 0.55, 1.25],
  [1, 1, 1],
  [1.19, 0.32, 0.85],
  [1.56, 0.22, 0.7],
  [2, 0.36, 0.6],
  [2.66, 0.16, 0.42],
  [3.01, 0.11, 0.34],
  [4.09, 0.06, 0.22],
];
const GLASS: Partial[] = [
  [1, 1, 1],
  [2.76, 0.3, 0.6],
  [5.4, 0.14, 0.36],
  [8.93, 0.06, 0.2],
];
const WOOD: Partial[] = [
  [1, 1, 1],
  [3.94, 0.28, 0.42],
  [10.4, 0.09, 0.16],
];

export type Chime = { name: string; duration: number; voices: Voice[] };

export const CHIMES: Chime[] = [
  {
    name: "Soft chime",
    duration: 2.9,
    voices: [
      { freq: 880, partials: CHIME, decay: 1.5 },
      { freq: 1174.7, partials: CHIME, decay: 1.5, start: 0.26, gain: 0.85 },
    ],
  },
  { name: "Low bell", duration: 4.2, voices: [{ freq: 392, partials: BELL, decay: 2.6 }] },
  {
    name: "Glass",
    duration: 2,
    voices: [
      { freq: 1568, partials: GLASS, decay: 0.75 },
      { freq: 2093, partials: GLASS, decay: 0.6, start: 0.11, gain: 0.6 },
    ],
  },
  { name: "Wood", duration: 1.1, voices: [{ freq: 523.25, partials: WOOD, decay: 0.26 }] },
];

const PEAK = 0.82;
const ATTACK = 0.006;
const FADE = 0.06;
const VOLUME = 0.5;

let audio: AudioContext | null = null;
let playing: AudioBufferSourceNode | null = null;
const made = new Map<string, AudioBuffer>();

function make(chime: Chime, context: AudioContext) {
  const rate = context.sampleRate;
  const buffer = context.createBuffer(1, Math.floor(rate * chime.duration), rate);
  const out = buffer.getChannelData(0);
  for (const { freq, partials, decay, gain = 1, start = 0 } of chime.voices) {
    const from = Math.floor(start * rate);
    for (let i = from; i < out.length; i++) {
      const t = (i - from) / rate;
      let sum = 0;
      for (const [ratio, amp, fade] of partials)
        sum += amp * Math.exp(-t / (decay * fade)) * Math.sin(2 * Math.PI * freq * ratio * t);
      out[i] += gain * Math.min(1, t / ATTACK) * sum;
    }
  }
  let peak = 0;
  for (const value of out) peak = Math.max(peak, Math.abs(value));
  const tail = rate * FADE;
  for (let i = 0; i < out.length; i++)
    out[i] *= (PEAK / peak) * Math.min(1, (out.length - 1 - i) / tail);
  return buffer;
}

export function ring(chime: Chime) {
  audio ??= new AudioContext();
  void audio.resume();
  const buffer = made.get(chime.name) ?? make(chime, audio);
  made.set(chime.name, buffer);
  hush();
  playing = audio.createBufferSource();
  playing.buffer = buffer;
  const volume = audio.createGain();
  volume.gain.value = VOLUME;
  playing.connect(volume).connect(audio.destination);
  playing.start();
}

export function hush() {
  playing?.stop();
  playing = null;
}
