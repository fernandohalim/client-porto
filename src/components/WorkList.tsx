"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId } from "react";
import type { Project } from "@/content/portfolio";
import { openCase } from "@/lib/turn";
import { useOneOpen } from "@/lib/useOneOpen";
import CaseStudy from "./CaseStudy";

// Large titles on alternate sides of the centre line, each with its picture waiting on
// the other side. Pointing at a row opens the picture outwards from the line; choosing
// it goes to the project's own page, or keeps the picture and opens the case study
// underneath.
export default function WorkList({ projects }: { projects: Project[] }) {
  const [open, toggle] = useOneOpen();
  const id = useId();
  const router = useRouter();

  return (
    <div className="billing dim">
      {projects.map((p, i) => {
        const isOpen = open === p.slug;
        const side = i % 2 ? "left" : "right";
        const row = (
          <>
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
          </>
        );
        return (
          <article key={p.slug} className="dims">
            <h3>
              {p.page ? (
                <Link
                  href={p.page}
                  className="title-row lit"
                  data-side={side}
                  onClick={(e) => openCase(e, p.page!, router)}
                >
                  {row}
                </Link>
              ) : (
                <button
                  type="button"
                  className="title-row lit"
                  data-side={side}
                  data-open={isOpen || undefined}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-${p.slug}`}
                  onClick={(e) => toggle(p.slug, e.currentTarget)}
                >
                  {row}
                </button>
              )}
            </h3>
            {!p.page && p.study && (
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
            )}
          </article>
        );
      })}
    </div>
  );
}
