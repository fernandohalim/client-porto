import type { CSSProperties } from "react";
import { PERSON } from "@/content/portfolio";
import Headline from "./Headline";

// The first screen of a project's page: its name, and who made what.
export default function CaseCard({
  title,
  credit,
  light,
}: {
  title: string;
  credit: string;
  light: string;
}) {
  return (
    <section className="card">
      <Headline as="h1" className="case-name" lines={[title]} light={light} />
      <div className="pair card-credit">
        <p className="rise" style={{ "--n": 1 } as CSSProperties}>
          <span className="serif">{credit}</span>
        </p>
        <p className="rise" style={{ "--n": 2 } as CSSProperties}>
          <span>{PERSON.name}</span>
        </p>
      </div>
    </section>
  );
}
