"use client";

import { useState } from "react";
import { NEST, PEOPLE, type Person, rupiah, SEPARATE, SIMPLIFIED, type Transfer } from "@/content/nest";

type Point = [number, number];
type Shape = { box: Point; r: number; at: Record<Person, Point> };

// Placed so that the four payments that are left never cross
const WIDE: Shape = {
  box: [1200, 560],
  r: 54,
  at: {
    Sari: [110, 400],
    Dinda: [350, 100],
    Raka: [600, 440],
    Bimo: [850, 100],
    Fernando: [1090, 400],
  },
};
const TALL: Shape = {
  box: [360, 560],
  r: 33,
  at: {
    Sari: [48, 60],
    Dinda: [302, 120],
    Raka: [60, 270],
    Bimo: [302, 390],
    Fernando: [70, 500],
  },
};

// an arc from the edge of one face to the edge of another, bent so that the way there and
// the way back lie apart
function arc(a: Point, b: Point, r: number, bend: number, short = 12) {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const far = Math.hypot(dx, dy);
  const mid: Point = [(a[0] + b[0]) / 2 - dy * bend, (a[1] + b[1]) / 2 + dx * bend];
  const edge = (p: Point, gap: number): Point => {
    const [x, y] = [mid[0] - p[0], mid[1] - p[1]];
    const d = Math.hypot(x, y) || far;
    return [p[0] + (x / d) * (r + gap), p[1] + (y / d) * (r + gap)];
  };
  const fix = (p: Point) => p.map((n) => n.toFixed(1)).join(" ");
  return {
    d: `M${fix(edge(a, 4))}Q${fix(mid)} ${fix(edge(b, short))}`,
    label: [(a[0] + b[0]) / 4 + mid[0] / 2, (a[1] + b[1]) / 4 + mid[1] / 2] as Point,
  };
}

const touches = (t: Transfer, p: Person | null) => !p || t.from === p || t.to === p;

// Everyone who owes anyone, as lines between five faces; and the same weekend after nest.
export default function Web() {
  const [few, setFew] = useState(false);
  const [person, setPerson] = useState<Person | null>(null);
  const shown = few ? SIMPLIFIED : SEPARATE;

  return (
    <div className="nest-web" data-few={few || undefined}>
      <div className="pair nest-counts" role="group" aria-label="Show the payments">
        {[SEPARATE, SIMPLIFIED].map((list, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={few === !!i}
            onClick={() => setFew(!!i)}
          >
            <span className="nest-count">{list.length}</span>
            <span className="nest-count-of">
              <span className="underdraw">{NEST.settle.views[i]}</span>
            </span>
          </button>
        ))}
      </div>

      {[WIDE, TALL].map((shape) => (
        <svg
          key={shape.box[0]}
          viewBox={`0 0 ${shape.box.join(" ")}`}
          className={shape === WIDE ? "nest-map-wide" : "nest-map-tall"}
          aria-hidden
          onPointerLeave={() => setPerson(null)}
        >
          <defs>
            <marker
              id={`tip-${shape.box[0]}`}
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="9"
              markerHeight="9"
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M1 1L8 5L1 9" />
            </marker>
            <marker
              id={`head-${shape.box[0]}`}
              viewBox="0 0 10 10"
              refX="3"
              refY="5"
              markerWidth="3.1"
              markerHeight="3.1"
              orient="auto"
            >
              <path d="M0 0L10 5L0 10Z" className="nest-head" />
            </marker>
          </defs>
          <g className="nest-many">
            {SEPARATE.map((t, i) => (
              <path
                key={t.from + t.to}
                pathLength={1}
                d={arc(shape.at[t.from], shape.at[t.to], shape.r, 0.14).d}
                markerEnd={`url(#tip-${shape.box[0]})`}
                data-off={!touches(t, person) || undefined}
                style={{ transitionDelay: `${i * 14}ms` }}
              />
            ))}
          </g>
          <g className="nest-few">
            {SIMPLIFIED.map((t) => {
              const { d, label } = arc(shape.at[t.from], shape.at[t.to], shape.r, 0, shape === WIDE ? 24 : 16);
              return (
                <g key={t.from + t.to} data-off={!touches(t, person) || undefined}>
                  <path d={d} pathLength={1} markerEnd={`url(#head-${shape.box[0]})`} />
                  <text x={label[0]} y={label[1]} dy="0.35em">
                    {rupiah(t.amount)}
                  </text>
                </g>
              );
            })}
          </g>
          {PEOPLE.map((p) => (
            <g
              key={p}
              className="nest-node"
              data-who={p}
              transform={`translate(${shape.at[p].join(" ")})`}
              onPointerEnter={() => setPerson(p)}
            >
              <circle r={shape.r} />
              <text dy="0.33em">{p}</text>
            </g>
          ))}
        </svg>
      ))}

      <ul className="sr-only">
        {shown.map((t) => (
          <li key={t.from + t.to}>
            {t.from} pays {t.to} {rupiah(t.amount)}
          </li>
        ))}
      </ul>
    </div>
  );
}
