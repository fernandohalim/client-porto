import Image from "next/image";
import type { CaseStudy as Study } from "@/content/cases";
import Line from "./Line";

// What opens under a project: the facts end at the centre line, and what there is to
// read starts from it. Pictures without a file yet are left out.
export default function CaseStudy({
  study,
  image,
  facts,
  href,
}: {
  study: Study;
  /** only where the row above doesn't already show it */
  image?: string;
  /** from the project itself: stack, year, status */
  facts: { label: string; value: string }[];
  href?: string;
}) {
  return (
    <div className="pair stacks study">
      <div className="study-side">
        {image && (
          <div className="study-cover">
            <Image src={image} alt="" fill sizes="25rem" />
          </div>
        )}
        <dl className="facts">
          {[...facts, ...study.facts].map((f) => (
            <div key={f.label}>
              <dt className="serif">{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="study-text">
        {study.lede && <p className="study-lede">{study.lede}</p>}
        {study.sections.map((s) => (
          <section key={s.heading}>
            <h4 className="serif">{s.heading}</h4>
            {s.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </section>
        ))}
        {study.images.map(
          (shot, i) =>
            shot.src && (
              <figure key={i}>
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  width={1200}
                  height={i === 0 ? 750 : 900}
                  sizes="35rem"
                />
                {shot.caption && <figcaption className="soft small">{shot.caption}</figcaption>}
              </figure>
            ),
        )}
        {href && (
          <p className="study-lede">
            <a href={href} target="_blank" rel="noopener noreferrer" className="drawn">
              <Line>Visit site</Line>
            </a>
          </p>
        )}
      </div>
    </div>
  );
}
