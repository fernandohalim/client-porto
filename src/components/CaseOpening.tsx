import Line from "./Line";
import Statement from "./Statement";

export type CaseLink = { name: string; href: string };

export const outside = { target: "_blank", rel: "noopener noreferrer" };

// What a project does, where to find it, and how far along it is.
export default function CaseOpening({
  lede,
  body,
  links,
  facts,
}: {
  lede: string;
  body: string;
  links: CaseLink[];
  facts: { label: string; value: string }[];
}) {
  return (
    <section className="section case-opening">
      <div className="pair stacks statement">
        <h2 className="serif">What it does</h2>
        <Statement text={lede} />
      </div>
      <div className="pair about-more">
        <span />
        <div>
          <p className="about-body">{body}</p>
          <p className="case-links">
            {links.map((l) => (
              <a key={l.name} href={l.href} {...outside} className="drawn">
                <Line>{l.name}</Line>
              </a>
            ))}
          </p>
        </div>
      </div>
      <dl className="figures dim">
        {facts.map((f) => (
          <div key={f.label} className="pair dims lit">
            <dt className="serif">{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
