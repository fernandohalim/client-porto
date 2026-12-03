"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";
import Lenis from "lenis";
import { prefersReducedMotion, READY, scroller } from "@/lib/scroll";
import { arrived } from "@/lib/turn";

// Smooth scrolling, section links, and letting headline lines rise once they're seen.
export default function Motion() {
  const pathname = usePathname();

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
    // before React, so a next/link to this page doesn't also jump there
    document.addEventListener("click", onClick, true);

    const begin = () => lenis?.start();
    if (document.documentElement.classList.contains("loading")) {
      lenis?.stop();
      window.addEventListener(READY, begin, { once: true });
    }

    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener(READY, begin);
      lenis?.destroy();
      scroller.current = null;
    };
  }, []);

  useLayoutEffect(() => arrived(pathname), [pathname]);

  // each page has its own lines and pictures to wait for
  useEffect(() => {
    const loading = document.documentElement.classList.contains("loading");
    // a glide still under way would carry on down the new page
    if (!loading) {
      scroller.current?.stop();
      scroller.current?.start();
    }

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
    const begin = () =>
      document.querySelectorAll("main .rise, main .wipe").forEach((line) => seen.observe(line));
    if (loading) window.addEventListener(READY, begin, { once: true });
    else begin();

    return () => {
      window.removeEventListener(READY, begin);
      seen.disconnect();
    };
  }, [pathname]);

  return null;
}
