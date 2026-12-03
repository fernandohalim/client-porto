import { PERSON } from "@/content/portfolio";
import BackLink from "./BackLink";
import { type CaseLink, outside } from "./CaseOpening";
import Headline from "./Headline";
import Line from "./Line";

// The black card a project's page closes on.
export default function CaseEnd({
  lines,
  light,
  label,
  links,
}: {
  lines: string[];
  light: string;
  label: string;
  links: CaseLink[];
}) {
  return (
    <section className="card last-card">
      <Headline as="h2" className="end-title" lines={lines} light={light} />
      <div className="end-credits">
        <div className="pair stacks">
          <p className="serif">{label}</p>
          <ul className="dim">
            {links.map((l) => (
              <li key={l.name} className="dims lit">
                <a href={l.href} {...outside}>
                  <Line>{l.name}</Line>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="pair stacks">
          <p className="serif">Back to</p>
          <p>
            <BackLink>
              <Line>Selected work</Line>
            </BackLink>
          </p>
        </div>
        <div className="pair stacks">
          <p className="serif">Write to</p>
          <p>
            <a href={`mailto:${PERSON.email}`} className="drawn">
              <Line>{PERSON.email}</Line>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
