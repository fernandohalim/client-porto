// lūme's colour picker (src-tauri/src/color.rs), carried over from Rust step by step:
// the cover is shrunk to 64 pixels, greys and extremes are dropped, the rest vote by hue,
// and the winner is moved into a range that glows on dark glass. The Rust version returns
// only the final colour; this one also keeps the votes, so the page can show them.

export const LILAC = "#c8b6ff";
export const HUES = 36;

export type Reading = {
  /** the colour the player uses */
  used: string;
  /** the winning hue as it really is in the cover; none when there was no colour to find */
  found: string | null;
  /** each hue's share of the strongest one, from 0 to 1 */
  votes: number[];
  winner: number;
  /** how much of the cover had no say, from 0 to 1 */
  ignored: number;
};

const SIDE = 64;
const clamp = (x: number, lo: number, hi: number) => Math.min(Math.max(x, lo), hi);

export async function readCover(src: string): Promise<Reading> {
  const image = new Image();
  image.src = src;
  await image.decode();
  // a photograph straight from a camera needn't be read at full size
  const fit = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight));
  const w = Math.max(1, Math.round(image.naturalWidth * fit));
  const h = Math.max(1, Math.round(image.naturalHeight * fit));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  const ratio = Math.min(SIDE / w, SIDE / h);
  const sw = Math.max(1, Math.round(w * ratio));
  const sh = Math.max(1, Math.round(h * ratio));
  return count(shrink(shrink(data, w, h, sh), sh, w, sw), sw * sh);
}

// One direction of a triangle-filter resize, as the Rust image crate does it. It also turns
// the picture on its side, so that calling it twice does both directions.
function shrink(from: ArrayLike<number>, w: number, h: number, out: number) {
  const to = new Float32Array(w * out * 4);
  const ratio = h / out;
  const reach = Math.max(ratio, 1);
  for (let y = 0; y < out; y++) {
    const middle = (y + 0.5) * ratio;
    const first = clamp(Math.floor(middle - reach), 0, h - 1);
    const last = clamp(Math.ceil(middle + reach), first + 1, h);
    const weights: number[] = [];
    for (let i = first; i < last; i++)
      weights.push(Math.max(0, 1 - Math.abs((i - middle + 0.5) / reach)));
    const sum = weights.reduce((a, b) => a + b, 0);
    for (let x = 0; x < w; x++)
      for (let c = 0; c < 4; c++) {
        let total = 0;
        for (let i = first; i < last; i++)
          total += (from[(i * w + x) * 4 + c] * weights[i - first]) / sum;
        to[(x * out + y) * 4 + c] = total;
      }
  }
  return to;
}

function count(pixels: Float32Array, size: number): Reading {
  const weight = new Array<number>(HUES).fill(0);
  const sat = new Array<number>(HUES).fill(0);
  const lum = new Array<number>(HUES).fill(0);
  const n = new Array<number>(HUES).fill(0);
  let counted = 0;

  for (let i = 0; i < size; i++) {
    const [r, g, b, a] = [0, 1, 2, 3].map((c) => Math.round(pixels[i * 4 + c]));
    if (a < 128) continue;
    const [h, s, l] = toHsl(r, g, b);
    // greys, near-blacks and near-whites aren't "the light"
    if (s < 0.18 || l < 0.12 || l > 0.92) continue;
    counted++;
    const bin = Math.min(Math.floor(h / 10), HUES - 1);
    weight[bin] += s * (1 - Math.abs(l - 0.5));
    sat[bin] += s;
    lum[bin] += l;
    n[bin]++;
  }

  const ignored = 1 - counted / size;
  if (!counted) return { used: LILAC, found: null, votes: weight, winner: -1, ignored };

  const most = Math.max(...weight);
  const winner = weight.lastIndexOf(most);
  const hue = winner * 10 + 5;
  const s = sat[winner] / n[winner];
  const l = lum[winner] / n[winner];
  return {
    used: toHex(hue, clamp(s, 0.55, 0.95), clamp(l, 0.52, 0.68)),
    found: toHex(hue, s, l),
    votes: weight.map((x) => x / most),
    winner,
    ignored,
  };
}

function toHsl(red: number, green: number, blue: number): [number, number, number] {
  const [r, g, b] = [red / 255, green / 255, blue / 255];
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  const l = max - d / 2;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}

function toHex(h: number, s: number, l: number) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  const rgb = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60)];
  return `#${rgb.map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("")}`;
}
