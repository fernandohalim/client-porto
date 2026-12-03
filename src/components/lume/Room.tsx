"use client";

import { useEffect, useRef, useState } from "react";
import Line from "../Line";
import { LILAC } from "./accent";
import { madeUpSpotify } from "./spotify";

const PILL = 216; // the window is only ever this narrow as a pill
const VIEWS: Record<number, string> = { 132: "player", 420: "lyrics", 232: "settings" };

type Desk = { invoke: (name: string, args: Record<string, unknown>) => Promise<unknown> };

declare global {
  interface Window {
    /** what lūme's frame (public/work/lume/app) talks to instead of Tauri */
    lumeDesk?: Desk;
  }
}

// A dark room for lūme's real interface, which runs in a frame. The frame changes size when
// the app asks its window to, always around the middle, and the light behind it is the
// colour the app has picked from the cover.
export default function Room() {
  const room = useRef<HTMLDivElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [view, setView] = useState("player");
  const [away, setAway] = useState(false);

  useEffect(() => {
    const desktop = screen.current!;
    const app = frame.current!;
    const glow = light.current!;

    const win = { w: 380, h: 132 };
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = desktop;
      const scale = Math.min(1.7, (w - 24) / 380, (h - 16) / 440);
      app.style.width = `${win.w}px`;
      app.style.height = `${win.h}px`;
      app.style.transform = `translate(-50%, -50%) scale(${scale})`;
    };

    const spotify = madeUpSpotify((hex) => {
      glow.style.backgroundColor = hex;
    });
    const tauri: Record<string, (value: Record<string, Record<string, number>>) => unknown> = {
      scale_factor: () => 1,
      inner_size: () => ({ width: win.w, height: win.h }),
      outer_position: () => ({ x: 0, y: 0 }),
      set_size: ({ Logical: { width, height } }) => {
        win.w = width;
        win.h = height;
        setView(width === PILL ? "pill" : (VIEWS[height] ?? "queue"));
        draw();
      },
      minimize: () => setAway(true),
      hide: () => setAway(true),
    };

    window.lumeDesk = {
      invoke: async (name, args) => {
        // an answer from Tauri never comes within the same task, and the app relies on that
        await new Promise((r) => setTimeout(r));
        const [, wanted] = name.split("plugin:window|");
        if (!wanted) return spotify(name, args);
        return tauri[wanted]?.(args.value as Record<string, Record<string, number>>);
      },
    };

    const sizes = new ResizeObserver(draw);
    sizes.observe(desktop);
    // the app starts up shortly before anyone can see it
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        app.src = "/work/lume/app/index.html";
      },
      { rootMargin: "60% 0px" },
    );
    near.observe(desktop);
    const onLoad = () => {
      if (app.getAttribute("src")) room.current?.setAttribute("data-lit", "");
    };
    app.addEventListener("load", onLoad);

    return () => {
      sizes.disconnect();
      near.disconnect();
      app.removeEventListener("load", onLoad);
      delete window.lumeDesk;
    };
  }, []);

  const find = (selector: string) =>
    frame.current?.contentDocument?.querySelector<HTMLElement>(selector);
  const press = (selector: string) => find(selector)?.click();
  // the pill opens when it's pressed and let go
  const openPill = () => {
    for (const type of ["pointerdown", "pointerup"])
      find(".pill")?.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1 }));
  };

  return (
    <div ref={room} className="room" data-away={away || undefined}>
      <div ref={screen} className="room-screen">
        <div ref={light} className="room-light" style={{ backgroundColor: LILAC }} />
        <iframe
          ref={frame}
          title="lūme, playing made-up songs"
          className="room-window"
          inert={away}
        />
      </div>
      <div className="room-controls">
        {away ? (
          <button type="button" onClick={() => setAway(false)}>
            <Line>Bring it back from the tray</Line>
          </button>
        ) : view === "pill" ? (
          <button type="button" onClick={openPill}>
            <Line>Open it up again</Line>
          </button>
        ) : (
          <>
            <button type="button" onClick={() => press('[aria-label="Next"]')}>
              <Line>Next song</Line>
            </button>
            <button
              type="button"
              aria-pressed={view === "lyrics"}
              onClick={() => press(".lyr-toggle")}
            >
              <Line>Lyrics</Line>
            </button>
            <button
              type="button"
              aria-pressed={view === "queue"}
              onClick={() => press('[aria-label^="Queue"]')}
            >
              <Line>Queue</Line>
            </button>
            <button type="button" onClick={() => press('[aria-label="Minify to pill"]')}>
              <Line>Pill</Line>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
