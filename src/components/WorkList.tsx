"use client";

import Image from "next/image";
import { useId } from "react";
import type { Project } from "@/content/portfolio";
import { useOneOpen } from "@/lib/useOneOpen";
import CaseStudy from "./CaseStudy";

// Large titles on alternate sides of the centre line, each with its picture waiting on
// the other side. Pointing at a row opens the picture outwards from the line; choosing
// it keeps the picture and opens the case study underneath.
export default function WorkList({ projects }: { projects: Project[] }) {
  const [open, toggle] = useOneOpen();
  const id = useId();

  return (
    <div className="billing dim">
      {projects.map((p, i) => {
        const isOpen = open === p.slug;
        return (
          <article key={p.slug} className="dims">
            <h3>
              <button
                type="button"
                className="title-row lit"
                data-side={i % 2 ? "left" : "right"}
                data-open={isOpen || undefined}
                aria-expanded={isOpen}
                aria-controls={`${id}-${p.slug}`}
                onClick={(e) => toggle(p.slug, e.currentTarget)}
              >
                <span className="title-text">
                  <span className="title-name rise">
                    <span>{p.title}</span>
                  </span>
                  <span className="title-blurb">{p.blurb}</span>
                  <span className="title-more">
                    <span className="underdraw">{isOpen ? "Close" : "Case study"}</span>
                  </span>
                </span>
                <span className="title-media wipe">
                  <Image
                    src={p.image}
                    alt=""
                    fill
                    loading="eager"
                    sizes="(min-width: 56rem) 34vw, 92vw"
                  />
                </span>
              </button>
            </h3>
            <div
              id={`${id}-${p.slug}`}
              className="fold"
              data-open={isOpen || undefined}
              inert={!isOpen}
            >
              <div>
                <CaseStudy
                  study={p.study}
                  facts={[
                    { label: "Year", value: p.year },
                    { label: "Stack", value: p.stack.join(", ") },
                  ]}
                />
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
