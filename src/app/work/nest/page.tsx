import type { Metadata } from "next";
import Image from "next/image";
import CaseCard from "@/components/CaseCard";
import CaseEnd from "@/components/CaseEnd";
import CaseMade from "@/components/CaseMade";
import CaseOpening from "@/components/CaseOpening";
import Paid from "@/components/nest/Paid";
import Receipt from "@/components/nest/Receipt";
import Web from "@/components/nest/Web";
import { NEST } from "@/content/nest";
import { PERSON } from "@/content/portfolio";
import { NEST_LIGHT } from "@/lib/light";
import "./nest.css";

const title = `${NEST.title} | ${PERSON.name}`;

export const metadata: Metadata = {
  title,
  description: NEST.description,
  openGraph: {
    type: "article",
    url: "/work/nest",
    title,
    description: NEST.description,
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: NEST.description,
    images: ["/opengraph-image.png"],
  },
};

export default function NestStudy() {
  return (
    <main id="main" tabIndex={-1} className="case nest">
      <CaseCard title={NEST.title} credit={NEST.credit} light={NEST_LIGHT} />
      <CaseOpening
        lede={NEST.lede}
        body={NEST.body}
        links={[
          { name: "Open nest", href: NEST.live },
          { name: "Read the code", href: NEST.source },
        ]}
        facts={NEST.facts}
      />

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{NEST.table.heading}</h2>
          <p className="section-intro">{NEST.table.body}</p>
        </div>
      </section>
      <Receipt />

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{NEST.settle.heading}</h2>
          <p className="section-intro">{NEST.settle.body}</p>
        </div>
        <Web />
        <p className="nest-note soft">{NEST.settle.note}</p>
      </section>

      <section className="nest-app" aria-labelledby="nest-app">
        <h2 id="nest-app" className="serif">
          {NEST.app.heading}
        </h2>
        <ol>
          {NEST.app.items.map((item) => (
            <li key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <Image
                src={item.src}
                alt={item.alt}
                width={1170}
                height={2532}
                sizes="(min-width: 56rem) 21vw, 70vw"
              />
            </li>
          ))}
        </ol>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{NEST.hard.heading}</h2>
          <div>
            <h3 className="case-claim">{NEST.hard.title}</h3>
            <p className="about-body">{NEST.hard.body}</p>
          </div>
        </div>
      </section>
      <Paid />

      <section className="nest-float">
        <div className="pair stacks">
          <h2 className="serif section-title">{NEST.float.heading}</h2>
          <p className="section-intro">{NEST.float.body}</p>
        </div>
        <p className="nest-wrong">{NEST.float.sum.reduce((a, b) => a + b)}</p>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{NEST.run.heading}</h2>
          <div className="about-body case-prose">
            {NEST.run.body.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </section>

      <CaseMade items={NEST.made} />

      <CaseEnd
        lines={NEST.end}
        light={NEST_LIGHT}
        label="Nest itself"
        links={[
          { name: "Open the app", href: NEST.live },
          { name: "Code", href: NEST.source },
          { name: "Changelog", href: NEST.changelog },
        ]}
      />
    </main>
  );
}
