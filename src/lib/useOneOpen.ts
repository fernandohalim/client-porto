import { useEffect, useRef, useState } from "react";
import { scroller } from "./scroll";

// a little longer than the .fold transition in globals.css
const FOLDING = 850;

/**
 * A list where one item is open at a time. Opening one closes the last, and if that was
 * further up, the page would slide under the cursor as it folds, so the row that was
 * chosen is held where it is until the folding is done.
 */
export function useOneOpen() {
  const [open, setOpen] = useState<string | null>(null);
  const release = useRef(() => {});

  useEffect(() => () => release.current(), []);

  const hold = (row: HTMLElement) => {
    release.current();
    const top = row.getBoundingClientRect().top;
    const until = performance.now() + FOLDING;
    let frame = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stop);
    };
    const tick = () => {
      const off = row.getBoundingClientRect().top - top;
      if (Math.abs(off) > 0.25) {
        const y = window.scrollY + off;
        if (scroller.current) scroller.current.scrollTo(y, { immediate: true, force: true });
        else window.scrollTo(0, y);
      }
      if (performance.now() < until) frame = requestAnimationFrame(tick);
      else stop();
    };
    // scrolling by hand always wins
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", stop);
    release.current = stop;
    frame = requestAnimationFrame(tick);
  };

  const toggle = (key: string, row: HTMLElement) => {
    if (open !== null && open !== key) hold(row);
    setOpen(open === key ? null : key);
  };

  return [open, toggle] as const;
}
