import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import Image from "next/image";
import CaseCard from "@/components/CaseCard";
import CaseEnd from "@/components/CaseEnd";
import CaseMade from "@/components/CaseMade";
import CaseOpening from "@/components/CaseOpening";
import Fork from "@/components/noted/Fork";
import Marks from "@/components/noted/Marks";
import Merge from "@/components/noted/Merge";
import { NOTED } from "@/content/noted";
import { PERSON } from "@/content/portfolio";
import { NOTED_LIGHT } from "@/lib/light";
import "./noted.css";

// the letters noted. itself is set in
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });

const title = `${NOTED.title} | ${PERSON.name}`;

export const metadata: Metadata = {
  title,
  description: NOTED.description,
  openGraph: {
    type: "article",
    url: "/work/noted",
    title,
    description: NOTED.description,
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: NOTED.description,
    images: ["/opengraph-image.png"],
  },
};

export default function NotedStudy() {
  return (
    <main id="main" tabIndex={-1} className={`case noted ${mono.variable}`}>
      <CaseCard title={NOTED.title} credit={NOTED.credit} light={NOTED_LIGHT} />
      <CaseOpening
        lede={NOTED.lede}
        body={NOTED.body}
        links={[
          { name: "Open noted.", href: NOTED.live },
          { name: "Read the code", href: NOTED.source },
        ]}
        facts={NOTED.facts}
      />

      <section className="noted-afternoon">
        <div className="pair stacks">
          <h2 className="serif section-title">{NOTED.merge.heading}</h2>
          <p className="section-intro">{NOTED.merge.body}</p>
        </div>
        <Merge />
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{NOTED.hard.heading}</h2>
          <div>
            <h3 className="case-claim">{NOTED.hard.title}</h3>
            <p className="about-body">{NOTED.hard.body}</p>
          </div>
        </div>
        <Fork />
      </section>

      <section className="noted-asks">
        <h2>{NOTED.ask.heading}</h2>
        <p>{NOTED.ask.body}</p>
        <picture>
          <source media="(max-width: 55.99rem)" srcSet="/work/noted/merge-tall.webp" width={1074} height={1692} />
          <Image
            src="/work/noted/merge-wide.webp"
            alt={NOTED.ask.alt}
            width={2296}
            height={844}
            sizes="(min-width: 80rem) 76rem, 94vw"
          />
        </picture>
      </section>

      <section className="section noted-back">
        <h2 className="serif">{NOTED.back.heading}</h2>
        <ul>
          {NOTED.back.changes.map((c) => (
            <li key={c.out}>
              <p>
                <del>{c.out}</del> <span>{c.why}</span>
              </p>
              <p>
                <ins>{c.in}</ins>
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="noted-marks">
        <div>
          <h2 className="serif">{NOTED.editor.heading}</h2>
          <p>{NOTED.editor.body}</p>
        </div>
        <Marks />
      </section>

      <CaseMade items={NOTED.made} />

      <CaseEnd
        lines={NOTED.end}
        light={NOTED_LIGHT}
        label="noted. itself"
        links={[
          { name: "Open the app", href: NOTED.live },
          { name: "Code", href: NOTED.source },
        ]}
      />
    </main>
  );
}
