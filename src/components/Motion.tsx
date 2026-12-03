"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { prefersReducedMotion, READY, scroller } from "@/lib/scroll";

// Smooth scrolling, section links, and letting headline lines rise once they're seen.
export default function Motion() {
  useEffect(() => {
    const lenis = prefersReducedMotion() ? null : new Lenis({ autoRaf: true, lerp: 0.085 });
    scroller.current = lenis;

    // Links within the page glide there, and take the keyboard along
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest<HTMLAnchorElement>("a[href*='#']");
      if (!link || link.pathname !== location.pathname || link.host !== location.host) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      e.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, "", link.hash);
      if (lenis) lenis.scrollTo(target, { duration: 1.5, easing: (t) => 1 - Math.pow(1 - t, 4) });
      else target.scrollIntoView();
      target.focus({ preventScroll: true });
    };
    document.addEventListener("click", onClick);

    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.in = "";
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    const begin = () => {
      lenis?.start();
      document.querySelectorAll("main .rise, main .wipe").forEach((line) => seen.observe(line));
    };
    if (document.documentElement.classList.contains("loading")) {
      lenis?.stop();
      window.addEventListener(READY, begin, { once: true });
    } else begin();

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(READY, begin);
      seen.disconnect();
      lenis?.destroy();
      scroller.current = null;
    };
  }, []);

  return null;
}
