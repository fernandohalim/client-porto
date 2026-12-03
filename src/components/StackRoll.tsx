"use client";

import { useEffect, useRef } from "react";
import { STACK_GROUPS } from "@/content/portfolio";

// The credits proper. The names pass a label that waits in the middle of the screen,
// and the one level with it is in full ink. Pointing at a name lights that one instead,
// and the label glides over to stand beside it, so the two read as one credit.
export default function StackRoll() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const area = root.current;
    if (!area) return;
    const names = [...area.querySelectorAll<HTMLElement>("li")];
    let lit: HTMLElement | null = null;
    let pointed = false;
    let moved: HTMLElement | null = null;
    let frame = 0;

    const light = (name: HTMLElement | null) => {
      if (name === lit) return;
      if (lit) delete lit.dataset.lit;
      if (name) name.dataset.lit = "";
      lit = name;
    };
    const labelOf = (name: HTMLElement) =>
      name.closest(".credit-group")?.querySelector<HTMLElement>("h3 span") ?? null;
    const release = () => {
      if (moved) moved.style.transform = "";
      moved = null;
      pointed = false;
    };

    const middle = () => {
      frame = 0;
      const line = window.innerHeight / 2;
      let best: HTMLElement | null = null;
      let near = Infinity;
      for (const name of names) {
        const box = name.getBoundingClientRect();
        const off = Math.abs(box.top + box.height / 2 - line);
        if (off < near) [near, best] = [off, name];
      }
      light(best);
    };
    const onScroll = () => {
      const box = area.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      // the page moving takes over from the cursor, until that moves again
      if (pointed) release();
      if (!frame) frame = requestAnimationFrame(middle);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const name = (e.target as Element).closest("li");
      if (!name || (pointed && name === lit)) return;
      const label = labelOf(name);
      if (!label) return;
      if (moved && moved !== label) moved.style.transform = "";
      // measured from the heading, which stays where it is while its text glides
      const rest = (label.parentElement as HTMLElement).getBoundingClientRect();
      const row = name.getBoundingClientRect();
      label.style.transform = `translateY(${row.top - rest.top}px)`;
      moved = label;
      pointed = true;
      light(name);
    };
    const onLeave = () => {
      if (!pointed) return;
      release();
      middle();
    };

    middle();
    window.addEventListener("scroll", onScroll, { passive: true });
    area.addEventListener("pointermove", onMove);
    area.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      area.removeEventListener("pointermove", onMove);
      area.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={root} className="credits">
      {STACK_GROUPS.map((g) => (
        <div key={g.name} className="pair credit-group">
          <h3 className="serif">
            <span>{g.name}</span>
          </h3>
          <ul>
            {g.items.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
