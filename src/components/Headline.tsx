"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import { LIGHT } from "@/lib/light";
import { prefersReducedMotion, READY } from "@/lib/scroll";
import { titleAtRest } from "@/lib/turn";

// the light covers this much of its remaining way to the cursor in a 60th of a second
const FOLLOW = 0.075;
const SWEEP = 2600;

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

// A headline set line by line, the last line in the serif (a single line stays plain). Behind the letters lies a
// picture, and a soft light lets it through: once, sweeping across when the headline
// first arrives, and then wherever the cursor goes. The letters themselves never move.
export default function Headline({
  lines,
  as: Tag,
  className,
  light: picture = LIGHT,
}: {
  lines: string[];
  as: "h1" | "h2";
  className: string;
  /** the picture behind the letters */
  light?: string;
}) {
  const root = useRef<HTMLHeadingElement>(null);
  const light = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const title = root.current;
    const glow = light.current;
    const area = title?.parentElement;
    if (!title || !glow || !area || prefersReducedMotion()) return;

    const at = { x: 0, y: 0 };
    const goal = { x: 0, y: 0 };
    let frame = 0;
    let before = 0;
    let sweepFrom = 0;
    let live = true;

    const place = () => {
      glow.style.setProperty("--x", `${at.x.toFixed(1)}px`);
      glow.style.setProperty("--y", `${at.y.toFixed(1)}px`);
    };
    const lit = (on: boolean) => {
      glow.style.opacity = on ? "1" : "0";
    };

    const tick = () => {
      const now = performance.now();
      if (sweepFrom) {
        const t = Math.min((now - sweepFrom) / SWEEP, 1);
        const w = glow.offsetWidth;
        const h = glow.offsetHeight;
        at.x = (-0.15 + ease(t) * 1.3) * w;
        at.y = (0.2 + ease(t) * 0.6) * h;
        place();
        if (t > 0.72) lit(false);
        if (t === 1) sweepFrom = 0;
        frame = t === 1 ? 0 : requestAnimationFrame(tick);
        return;
      }
      const k = 1 - Math.pow(1 - FOLLOW, Math.min(now - before, 64) / 16.7);
      before = now;
      at.x += (goal.x - at.x) * k;
      at.y += (goal.y - at.y) * k;
      place();
      const there = Math.abs(goal.x - at.x) + Math.abs(goal.y - at.y) < 0.4;
      frame = there ? 0 : requestAnimationFrame(tick);
    };
    const run = () => {
      if (frame) return;
      before = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = glow.getBoundingClientRect();
      goal.x = e.clientX - box.left;
      goal.y = e.clientY - box.top;
      sweepFrom = 0; // the cursor takes over from the sweep wherever it had got to
      if (glow.style.opacity !== "1" && Number(getComputedStyle(glow).opacity) < 0.05)
        Object.assign(at, goal);
      lit(true);
      run();
    };
    const onLeave = () => lit(false);
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);

    const seen = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        const image = new Image();
        image.src = picture;
        await Promise.all([
          image.decode().catch(() => {}),
          new Promise((r) => setTimeout(r, 900)), // once the lines have risen
          titleAtRest(),
        ]);
        if (!live || glow.style.opacity === "1") return;
        sweepFrom = performance.now();
        lit(true);
        run();
      },
      { threshold: 0.6 },
    );
    const begin = () => seen.observe(title);
    if (document.documentElement.classList.contains("loading"))
      window.addEventListener(READY, begin, { once: true });
    else begin();

    return () => {
      live = false;
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener(READY, begin);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, [picture]);

  const face = (i: number) => (i > 0 && i === lines.length - 1 ? "serif" : undefined);

  return (
    <Tag ref={root} className={`huge ${className}`}>
      {lines.map((line, i) => (
        <span key={line} className="line rise" style={{ "--n": i } as CSSProperties}>
          <span className={face(i)}>{line} </span>
        </span>
      ))}
      <span
        ref={light}
        aria-hidden
        className="light"
        style={{ backgroundImage: `url("${picture}")` }}
      >
        {lines.map((line, i) => (
          <span key={line} className="line">
            <span className={face(i)}>{line}</span>
          </span>
        ))}
      </span>
    </Tag>
  );
}
