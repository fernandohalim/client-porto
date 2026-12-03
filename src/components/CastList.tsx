"use client";

import Image from "next/image";
import { type PointerEvent, useId, useState } from "react";
import { CLIENT_STATUS, FREELANCE } from "@/content/portfolio";
import { useOneOpen } from "@/lib/useOneOpen";
import CaseStudy from "./CaseStudy";

// Clients as a cast list: what was made ends at the centre line, who it was for starts
// from it. The picture of the row being pointed at shows in one fixed place at the
// right, so the eye can stay on the list.
export default function CastList() {
  const clients = FREELANCE.clients;
  const [open, toggle] = useOneOpen();
  const [pointed, setPointed] = useState<number | null>(null);
  // the last one stays while the frame closes
  const [last, setLast] = useState(0);
  const id = useId();

  const onPointerOver = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const row = (e.target as Element).closest<HTMLElement>("[data-row]");
    const i = row ? Number(row.dataset.row) : null;
    setPointed(i);
    if (i !== null) setLast(i);
  };

  return (
    <div
      className="cast dim"
      onPointerOver={onPointerOver}
      onPointerLeave={() => setPointed(null)}
    >
      {clients.map((c, i) => {
        const isOpen = open === c.title;
        return (
          <article key={c.title} className="dims">
            <h3>
              <button
                type="button"
                className="pair cast-row lit"
                data-row={isOpen ? undefined : i}
                aria-expanded={isOpen}
                aria-controls={`${id}-${i}`}
                onClick={(e) => {
                  setPointed(null);
                  toggle(c.title, e.currentTarget);
                }}
              >
                <span className="serif cast-blurb">{c.blurb}</span>
                <span className="cast-name">
                  <span className="underdraw">{c.title}</span>
                </span>
              </button>
            </h3>
            <div id={`${id}-${i}`} className="fold" data-open={isOpen || undefined} inert={!isOpen}>
              <div>
                <CaseStudy
                  study={c.study}
                  image={c.image}
                  href={c.href}
                  facts={[
                    { label: "Status", value: CLIENT_STATUS[c.kind] },
                    { label: "Year", value: c.year },
                    { label: "Stack", value: c.stack.join(", ") },
                  ]}
                />
              </div>
            </div>
          </article>
        );
      })}

      <div aria-hidden className="cast-side">
        <div className="cast-frame" data-on={pointed !== null || undefined}>
          <div className="cast-shots">
            {clients.map((c, i) => (
              <div key={c.title} className="cast-shot" data-on={last === i || undefined}>
                <Image src={c.image} alt="" fill sizes="16rem" />
              </div>
            ))}
          </div>
          <p>
            <span>{CLIENT_STATUS[clients[last].kind]}</span>
            <span>{clients[last].year}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
