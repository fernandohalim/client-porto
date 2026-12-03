"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { CONTACT, HERO, PERSON } from "@/content/portfolio";
import { CREDITS_PX_PER_SECOND, rollCredits } from "@/lib/scroll";
import Line from "./Line";

const SECTIONS = [
  { name: "About", id: "about" },
  { name: "Work", id: "work" },
  { name: "Stack", id: "stack" },
  { name: "Experience", id: "experience" },
  { name: "Freelance", id: "freelance" },
  { name: "Contact", id: "contact" },
];

const HOME = "/#hero";

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;

// how long the page has to rest before the bars come back by themselves
const REST = 900;

// The app bar and footer that frame the page. They step out of the way while it moves
// down, and return when it moves up, comes to rest, or reaches either end.
export default function Bars({ children }: { children: ReactNode }) {
  const [current, setCurrent] = useState<string | null>(null);
  const [rolling, setRolling] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLElement>(null);
  const bottom = useRef<HTMLElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const stoppedAt = useRef(0);

  useEffect(() => {
    const html = document.documentElement;
    let last = window.scrollY;
    let timer = 0;
    const away = (is: boolean) => html.classList.toggle("bars-away", is);

    const onScroll = () => {
      const y = window.scrollY;
      const end = html.scrollHeight - window.innerHeight;
      const by = y - last;
      last = y;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => away(false), REST);

      const line = window.innerHeight * 0.45;
      let now: string | null = null;
      for (const { id } of SECTIONS) {
        const box = document.getElementById(id)?.getBoundingClientRect();
        if (box && box.top <= line) now = id;
      }
      setCurrent(now);

      // the page's running time, at the speed the credits roll
      if (time.current)
        time.current.textContent = `${clock(y / CREDITS_PX_PER_SECOND)} / ${clock(Math.max(end, 0) / CREDITS_PX_PER_SECOND)}`;

      // nothing to roll on a page that fits its window
      document.documentElement.classList.toggle("no-roll", end < 100);

      // each bar turns dark when the closing card is behind it
      const card = document.querySelector(".last-card")?.getBoundingClientRect().top ?? Infinity;
      top.current?.toggleAttribute("data-dark", card < 34);
      bottom.current?.toggleAttribute("data-dark", card < window.innerHeight - 34);

      if (y < 60 || end - y < 60) away(false);
      else if (by > 0) away(true);
      else if (by < -3) away(false);
    };
    const onFocus = (e: FocusEvent) => {
      if ((e.target as Element).closest(".bar")) away(false);
    };

    const frame = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("focusin", onFocus);
      away(false);
    };
  }, []);

  const roll = () => {
    // the press that stopped the credits also lands here as a click
    if (performance.now() - stoppedAt.current < 500) return;
    setRolling(true);
    document.documentElement.classList.add("rolling");
    rollCredits(() => {
      stoppedAt.current = performance.now();
      setRolling(false);
      document.documentElement.classList.remove("rolling");
    });
  };

  const links = (inMenu: boolean) =>
    SECTIONS.map((s) => (
      <li key={s.id}>
        <a
          href={`/#${s.id}`}
          aria-current={current === s.id ? "location" : undefined}
          onClick={() => menu.current?.close()}
        >
          {inMenu ? s.name : <Line>{s.name}</Line>}
        </a>
      </li>
    ));

  return (
    <>
      <header ref={top} className="bar bar-top">
        <a href={HOME}>
          <Line>{PERSON.name}</Line>
        </a>
        <nav aria-label="Sections">
          <ul>{links(false)}</ul>
        </nav>
        <button
          type="button"
          className="menu-button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
        >
          Menu
        </button>
      </header>

      <dialog ref={menu} className="menu" aria-label="Menu" data-lenis-prevent>
        <div className="menu-head">
          <p>{PERSON.name}</p>
          <button type="button" onClick={() => menu.current?.close()}>
            Close
          </button>
        </div>
        <ul className="menu-list">{links(true)}</ul>
        <p className="soft small">{PERSON.location}</p>
      </dialog>

      {children}

      <footer ref={bottom} className="bar bar-bottom">
        <p>{HERO.availability}</p>
        <button type="button" className="roll-credits" onClick={roll}>
          <Line>{rolling ? "Stop" : "Roll credits"}</Line>
          <span ref={time} aria-hidden className="runtime" />
        </button>
        <ul className="wide">
          <li>
            <a href={`mailto:${PERSON.email}`}>
              <Line>Email</Line>
            </a>
          </li>
          {CONTACT.links
            .filter((l) => l.name !== "WhatsApp")
            .map((l) => (
              <li key={l.name}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  <Line>{l.name}</Line>
                </a>
              </li>
            ))}
        </ul>
      </footer>
    </>
  );
}
