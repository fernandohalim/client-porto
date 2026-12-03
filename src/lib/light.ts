import { getImageProps } from "next/image";

// The one warm light of the site, red through to pale yellow: behind the loading
// curtain, and inside the headlines.
export const LIGHT = lightFrom("/abstract/xp-overo.jpg");

/** The same light in nest's green, for its case study. */
export const NEST_LIGHT = lightFrom("/work/nest/glow.jpg");

/** And in the violet of lūme's crescent, up to its lilac. */
export const LUME_LIGHT = lightFrom("/work/lume/glow.jpg");

/** And in Tempo's clay. */
export const TEMPO_LIGHT = lightFrom("/work/tempo/glow.jpg");

/** And in Piggy Wallet’s indigo, with a coin in the corner. */
export const PIGGY_LIGHT = lightFrom("/work/piggy-wallet/glow.jpg");

/** And in noted.’s orange, from ember to peach. */
export const NOTED_LIGHT = lightFrom("/work/noted/glow.jpg");

function lightFrom(src: string) {
  return getImageProps({ src, alt: "", width: 1200, height: 450 }).props.src;
}
