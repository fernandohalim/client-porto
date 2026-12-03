import type { CSSProperties } from "react";
import { ABOUT, ABOUT_STATS } from "@/content/portfolio";
import Line from "./Line";

const words = ABOUT.lede.split(" ");

// The statement and everything under it share one left edge, the centre line. Its words
// come up to full ink as they're scrolled to.
export default function About() {
  return (
    <section id="about" tabIndex={-1} className="section">
      <div className="pair stacks statement">
        <h2 className="serif">About</h2>
        <p style={{ "--count": words.length } as CSSProperties}>
          {words.map((word, i) => (
            <span key={i}>
              <span className="word" style={{ "--i": i } as CSSProperties}>
                {word}
              </span>{" "}
            </span>
          ))}
        </p>
      </div>
      <div className="pair about-more">
        <span />
        <p className="about-body">{ABOUT.body}</p>
      </div>
      <dl className="figures dim">
        {ABOUT_STATS.map((s) => (
          <div key={s.label} className="pair dims lit">
            <dt className="serif">
              {/* the link covers the whole row */}
              <a href={s.href} className="covers">
                <Line>{s.label}</Line>
              </a>
            </dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
