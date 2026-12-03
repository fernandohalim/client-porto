import type { CSSProperties } from "react";
import { HERO, PERSON } from "@/content/portfolio";
import Headline from "./Headline";

export default function Hero() {
  return (
    <section id="hero" tabIndex={-1} className="card">
      {/* "end to end." is held together by no-break spaces, so this makes three lines */}
      <Headline
        as="h1"
        className="hero-title"
        lines={HERO.headline.split(" ")}
      />
      <div className="pair card-credit">
        <p className="rise" style={{ "--n": 3 } as CSSProperties}>
          <span className="serif">{PERSON.role}</span>
        </p>
        <p className="rise" style={{ "--n": 4 } as CSSProperties}>
          <span>{PERSON.name}</span>
        </p>
      </div>
    </section>
  );
}
