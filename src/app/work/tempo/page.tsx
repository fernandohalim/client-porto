import type { Metadata } from "next";
import { Nunito } from "next/font/google";
import Image from "next/image";
import CaseCard from "@/components/CaseCard";
import CaseEnd from "@/components/CaseEnd";
import CaseMade from "@/components/CaseMade";
import CaseOpening from "@/components/CaseOpening";
import Capsule from "@/components/tempo/Capsule";
import Nap from "@/components/tempo/Nap";
import { PERSON } from "@/content/portfolio";
import { QUESTIONS, TEMPO } from "@/content/tempo";
import { TEMPO_LIGHT } from "@/lib/light";

// the typeface inside the app, for its capsule
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito" });

const title = `${TEMPO.title} | ${PERSON.name}`;

export const metadata: Metadata = {
  title,
  description: TEMPO.description,
  openGraph: {
    type: "article",
    url: "/work/tempo",
    title,
    description: TEMPO.description,
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: TEMPO.description,
    images: ["/opengraph-image.png"],
  },
};

export default function TempoStudy() {
  return (
    <main id="main" tabIndex={-1} className={`case tempo ${nunito.variable}`}>
      <CaseCard title={TEMPO.title} credit={TEMPO.credit} light={TEMPO_LIGHT} />
      <CaseOpening
        lede={TEMPO.lede}
        body={TEMPO.body}
        links={[
          { name: "Download Tempo", href: TEMPO.releases },
          { name: "Read the code", href: TEMPO.source },
        ]}
        facts={TEMPO.facts}
      />

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{TEMPO.modes.heading}</h2>
          <p className="section-intro">{TEMPO.modes.body}</p>
        </div>
        <ul className="modes">
          {TEMPO.modes.items.map((m) => (
            <li key={m.name}>
              <Image
                src={m.src}
                alt={m.alt}
                width={1188}
                height={1548}
                sizes="(min-width: 56rem) 30vw, 80vw"
              />
              <h3 className="serif">{m.name}</h3>
              <p className="soft">{m.note}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{TEMPO.capsule.heading}</h2>
          <p className="section-intro">{TEMPO.capsule.body}</p>
        </div>
        <Capsule />
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{TEMPO.hard.heading}</h2>
          <div>
            <h3 className="case-claim">{TEMPO.hard.title}</h3>
            <div className="about-body case-prose">
              {TEMPO.hard.body.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>
        <Nap />
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{TEMPO.tests.heading}</h2>
          <p className="section-intro">{TEMPO.tests.body}</p>
        </div>
        <dl className="case-rows questions dim">
          {QUESTIONS.map((q) => (
            <div key={q.ask} className="pair dims lit">
              <dt className="serif">{q.ask}</dt>
              <dd>{q.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section">
        <div className="pair stacks wont">
          <h2 className="serif">{TEMPO.wont.heading}</h2>
          <ul>
            {TEMPO.wont.items.map((w) => (
              <li key={w.title}>
                <h3>{w.title}</h3>
                <p className="about-body">{w.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{TEMPO.run.heading}</h2>
          <div className="about-body case-prose">
            {TEMPO.run.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <CaseMade items={TEMPO.made} />

      <CaseEnd
        lines={TEMPO.end}
        light={TEMPO_LIGHT}
        label="Tempo itself"
        links={[
          { name: "Download", href: TEMPO.releases },
          { name: "Code", href: TEMPO.source },
        ]}
      />
    </main>
  );
}
