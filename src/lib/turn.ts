import type { MouseEvent } from "react";
import { prefersReducedMotion, scroller } from "./scroll";

// Going from a project's row to its page and back: the title itself travels between the
// two, and everything else fades around it. Browsers without view transitions, and people
// who prefer reduced motion, get an ordinary page change.

type Router = { push: (href: string, options?: { scroll?: boolean }) => void; back: () => void };

// never hold the old page for longer than this while the new one is fetched
const PATIENCE = 2500;

let arrive: ((path: string) => void) | null = null;
let turning = false;
let travel: Promise<unknown> = Promise.resolve();
// the row the open case study was reached from, and how far down the window it stood
let from: { path: string; top: number } | null = null;

/** Motion calls this whenever another page has been put in place. */
export function arrived(path: string) {
  arrive?.(path);
  if (from && path !== from.path) from = null;
}

/** resolves once no title is on its way between two pages */
export const titleAtRest = () => travel;

const plain = (e: MouseEvent) =>
  !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !e.defaultPrevented;

const canTurn = () => "startViewTransition" in document && !prefersReducedMotion();

const inView = (el: Element) => {
  const box = el.getBoundingClientRect();
  return box.bottom > 0 && box.top < window.innerHeight;
};

// shows a line or picture as if it had risen long ago
const settle = (el: HTMLElement, undo: (() => void)[]) => {
  el.dataset.in = "";
  for (const part of [el, el.firstElementChild as HTMLElement | null]) {
    if (!part) continue;
    part.style.transition = "none";
    undo.push(() => part.style.removeProperty("transition"));
  }
};

const name = (el: HTMLElement | null | undefined, as: string, undo: (() => void)[]) => {
  if (!el) return;
  el.style.setProperty("view-transition-name", as);
  undo.push(() => el.style.removeProperty("view-transition-name"));
};

function turn(
  way: "open" | "close",
  to: string,
  undo: (() => void)[],
  navigate: () => void,
  dress: () => void,
) {
  const html = document.documentElement;
  turning = true;
  html.dataset.turn = way;
  const change = document.startViewTransition(async () => {
    const there = new Promise<boolean>((resolve) => {
      const timer = setTimeout(() => resolve(false), PATIENCE);
      arrive = (path) => {
        if (path !== to) return;
        clearTimeout(timer);
        resolve(true);
      };
    });
    navigate();
    const made = await there;
    arrive = null;
    if (made) dress();
  });
  change.ready.catch(() => {});
  travel = change.finished.catch(() => {}).then(() => {
    undo.forEach((f) => f());
    delete html.dataset.turn;
    turning = false;
  });
}

export function openCase(e: MouseEvent<HTMLAnchorElement>, path: string, router: Router) {
  if (!plain(e)) return;
  const row = e.currentTarget;
  if (turning) return e.preventDefault();
  from = { path, top: row.getBoundingClientRect().top };
  if (!canTurn()) return;
  e.preventDefault();

  const undo: (() => void)[] = [];
  const word = row.querySelector<HTMLElement>(".title-name > span");
  name(word, "case-title", undo);
  name(row.querySelector<HTMLElement>(".title-media"), "case-cover", undo);
  // the picture closes into the centre line it opened from
  document.documentElement.style.setProperty(
    "--cover-shut",
    row.dataset.side === "left" ? "inset(0 100% 0 0)" : "inset(0 0 0 100%)",
  );

  turn("open", path, undo, () => router.push(path), () => {
    const line = document.querySelector<HTMLElement>("main h1 .rise");
    if (!line) return;
    settle(line, undo);
    name(line.firstElementChild as HTMLElement, "case-title", undo);
  });
}

export function closeCase(e: MouseEvent<HTMLAnchorElement>, router: Router) {
  if (!plain(e)) return;
  if (turning) return e.preventDefault();
  if (!canTurn()) return;
  e.preventDefault();

  const path = location.pathname;
  const came = from?.path === path ? from : null;
  const undo: (() => void)[] = [];
  const word = document.querySelector<HTMLElement>("main h1 .rise > span");
  const travels = !!word && inView(word);
  if (travels) name(word, "case-title", undo);

  turn(
    "close",
    "/",
    undo,
    () => (came ? router.back() : router.push("/", { scroll: false })),
    () => {
      const row = document.querySelector<HTMLElement>(`a.title-row[href="${path}"]`);
      if (!row) return;
      // the row goes back to where it was left, or to the middle of the window
      const box = row.getBoundingClientRect();
      const top = came?.top ?? (window.innerHeight - box.height) / 2;
      const y = window.scrollY + box.top - top;
      window.scrollTo({ top: y, behavior: "instant" });
      scroller.current?.resize();
      scroller.current?.scrollTo(y, { immediate: true, force: true });
      row.focus({ preventScroll: true });

      const title = row.querySelector<HTMLElement>(".title-name");
      document.querySelectorAll<HTMLElement>("main .rise, main .wipe").forEach((el) => {
        // a title with nowhere to travel from rises into its place instead
        if (inView(el) && (travels || el !== title)) settle(el, undo);
      });
      if (travels) name(title?.firstElementChild as HTMLElement, "case-title", undo);
    },
  );
}
