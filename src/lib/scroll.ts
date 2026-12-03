import type Lenis from "lenis";

// The one smooth scroller, started in Motion.tsx. It stays null for people who prefer
// reduced motion, and everything falls back to the browser's own scrolling.
export const scroller: { current: Lenis | null } = { current: null };

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** sent on window once the loading page has gone */
export const READY = "site-ready";

// slow enough to read along with
export const CREDITS_PX_PER_SECOND = 95;

/** Runs the page by itself, like the end of a film, until any input stops it. */
export function rollCredits(onEnd: () => void) {
  const lenis = scroller.current;
  if (!lenis) return onEnd();
  const inputs = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
  let over = false;

  const finish = () => {
    if (over) return;
    over = true;
    inputs.forEach((name) => window.removeEventListener(name, stop));
    onEnd();
  };
  const stop = () => {
    if (over) return;
    finish();
    lenis.scrollTo(lenis.actualScroll, { immediate: true, force: true });
  };
  const run = () => {
    if (over) return;
    lenis.scrollTo(lenis.limit, {
      duration: Math.max(1, (lenis.limit - lenis.scroll) / CREDITS_PX_PER_SECOND),
      easing: (t) => t,
      onComplete: finish,
    });
  };

  // at the end already: back to the title card first
  if (lenis.limit - lenis.scroll < 80) lenis.scrollTo(0, { duration: 1.6, onComplete: run });
  else run();

  inputs.forEach((name) => window.addEventListener(name, stop, { passive: true }));
}
