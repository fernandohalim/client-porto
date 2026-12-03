import type { Metadata } from "next";
import Image from "next/image";
import CaseCard from "@/components/CaseCard";
import CaseEnd from "@/components/CaseEnd";
import CaseMade from "@/components/CaseMade";
import CaseOpening from "@/components/CaseOpening";
import Beads from "@/components/piggy/Beads";
import Coins from "@/components/piggy/Coins";
import Rents from "@/components/piggy/Rents";
import Tunnel from "@/components/piggy/Tunnel";
import { PIGGY } from "@/content/piggy";
import { PERSON } from "@/content/portfolio";
import { PIGGY_LIGHT } from "@/lib/light";
import "./piggy-wallet.css";

const title = `${PIGGY.title} | ${PERSON.name}`;

export const metadata: Metadata = {
  title,
  description: PIGGY.description,
  openGraph: {
    type: "article",
    url: "/work/piggy-wallet",
    title,
    description: PIGGY.description,
    images: ["/opengraph-image.png"],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: PIGGY.description,
    images: ["/opengraph-image.png"],
  },
};

export default function PiggyStudy() {
  return (
    <main id="main" tabIndex={-1} className="case piggy">
      <CaseCard title={PIGGY.title} credit={PIGGY.credit} light={PIGGY_LIGHT} />
      <CaseOpening
        lede={PIGGY.lede}
        body={PIGGY.body}
        links={[
          { name: "Open Piggy Wallet", href: PIGGY.live },
          { name: "Read the code", href: PIGGY.source },
        ]}
        facts={PIGGY.facts}
      />

      <section className="piggy-lunch">
        <div className="pair stacks">
          <h2 className="serif section-title">{PIGGY.coins.heading}</h2>
          <p className="section-intro">{PIGGY.coins.body}</p>
        </div>
        <Coins />
      </section>

      <section className="section piggy-offline">
        <h2 className="piggy-heading">{PIGGY.tunnel.heading}</h2>
        <p>{PIGGY.tunnel.body}</p>
        <Tunnel />
      </section>

      <section className="piggy-keypad" aria-labelledby="piggy-keypad">
        <div>
          <Image
            src={PIGGY.keypad.src}
            alt={PIGGY.keypad.alt}
            width={1170}
            height={1650}
            sizes="(min-width: 56rem) 36vw, 90vw"
          />
        </div>
        <div>
          <h2 id="piggy-keypad">
            <span className="piggy-zeros">{PIGGY.keypad.key}</span>{" "}
            <span className="serif">{PIGGY.keypad.heading}</span>
          </h2>
          <p>{PIGGY.keypad.body}</p>
        </div>
      </section>

      <section className="section">
        <div className="pair stacks">
          <h2 className="serif section-title">{PIGGY.hard.heading}</h2>
          <div>
            <h3 className="case-claim">{PIGGY.hard.title}</h3>
            <p className="about-body">{PIGGY.hard.body}</p>
          </div>
        </div>
        <Rents />
        <div className="pair about-more">
          <span />
          <p className="about-body">{PIGGY.hard.after}</p>
        </div>
      </section>

      <section className="piggy-days-band">
        <div className="piggy-band-top">
          <h2 className="piggy-heading">{PIGGY.same.heading}</h2>
          <p>{PIGGY.same.body}</p>
        </div>
        <Beads />
        <p className="piggy-band-note">{PIGGY.same.note}</p>
      </section>

      <CaseMade items={PIGGY.made} />

      <CaseEnd
        lines={PIGGY.end}
        light={PIGGY_LIGHT}
        label="Piggy itself"
        links={[
          { name: "Open the app", href: PIGGY.live },
          { name: "Code", href: PIGGY.source },
          { name: "Changelog", href: PIGGY.changelog },
        ]}
      />
    </main>
  );
}
