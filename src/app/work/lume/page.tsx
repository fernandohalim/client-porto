import type { Metadata } from "next";
import CaseCard from "@/components/CaseCard";
import CaseEnd from "@/components/CaseEnd";
import CaseMade from "@/components/CaseMade";
import CaseOpening from "@/components/CaseOpening";
import Cover from "@/components/lume/Cover";
import Room from "@/components/lume/Room";
import { LUME, SONGS } from "@/content/lume";
import { PERSON } from "@/content/portfolio";
import { LUME_LIGHT } from "@/lib/light";

const title = `${LUME.title} | ${PERSON.name}`;

export const metadata: Metadata = {
  title,
  description: LUME.description,
  openGraph: {
    type: "article",
    url: "/work/lume",
    title,
    description: LUME.description,
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: LUME.description,
    images: ["/opengraph-image.png"],
  },
};

export default function LumeStudy() {
  // the jump the hard part is about: from the first song to the last in the queue
  const target = SONGS[SONGS.length - 1];

  return (
    <main id="main" tabIndex={-1} className="case lume">
      <CaseCard title={LUME.title} credit={LUME.credit} light={LUME_LIGHT} />
      <CaseOpening
        lede={LUME.lede}
        body={LUME.body}
        links={[
          { name: "Download lūme", href: LUME.releases },
          { name: "Read the code", href: LUME.source },
        ]}
        facts={LUME.facts}
      />

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{LUME.room.heading}</h2>
          <p className="section-intro">{LUME.room.body}</p>
        </div>
      </section>
      <Room />

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{LUME.colour.heading}</h2>
          <p className="section-intro">{LUME.colour.body}</p>
        </div>
        <Cover />
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{LUME.hard.heading}</h2>
          <div>
            <h3 className="case-claim">{LUME.hard.title}</h3>
            <div className="about-body case-prose">
              {LUME.hard.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
        <table className="jump">
          <caption className="soft">{LUME.hard.table.caption}</caption>
          <thead>
            <tr className="pair">
              <th className="serif">{LUME.hard.table.left}</th>
              <th className="serif">{LUME.hard.table.right}</th>
            </tr>
          </thead>
          <tbody>
            {SONGS.slice(1).map((song) => (
              <tr key={song.slug} className="pair" data-passing={song !== target || undefined}>
                <td>{song.title}</td>
                <td>{target.title}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{LUME.time.heading}</h2>
          <p className="section-intro">{LUME.time.body}</p>
        </div>
        <dl className="case-rows dim">
          {LUME.time.asks.map((a) => (
            <div key={a.label} className="pair dims lit">
              <dt className="serif">{a.label}</dt>
              <dd>{a.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{LUME.halves.heading}</h2>
          <p className="section-intro">{LUME.halves.body}</p>
        </div>
        <div className="pair halves">
          {LUME.halves.sides.map((side) => (
            <div key={side.name}>
              <h3 className="halves-name">{side.name}</h3>
              <ul>
                {side.does.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2 className="serif section-title case-heading">{LUME.before.heading}</h2>
        <dl className="fixes">
          {LUME.before.items.map((b) => (
            <div key={b.label} className="pair stacks">
              <dt>{b.label}</dt>
              <dd className="about-body">{b.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      <CaseMade items={LUME.made} />

      <CaseEnd
        lines={LUME.end}
        light={LUME_LIGHT}
        label="lūme itself"
        links={[
          { name: "Download", href: LUME.releases },
          { name: "Code", href: LUME.source },
        ]}
      />
    </main>
  );
}
