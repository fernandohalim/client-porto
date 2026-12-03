import { getImageProps } from "next/image";

// The one warm light of the site, red through to pale yellow: behind the loading
// curtain, and inside the headlines.
export const LIGHT = getImageProps({
  src: "/abstract/xp-overo.jpg",
  alt: "",
  width: 1200,
  height: 450,
}).props.src;
