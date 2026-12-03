import { EXPERIENCE } from "@/content/portfolio";
import Line from "./Line";

// The job stays beside its description for as long as that takes to scroll past.
export default function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="section">
      <div className="pair stacks">
        <h2 className="serif section-title">Experience</h2>
        <p className="section-intro">{EXPERIENCE.intro}</p>
      </div>
      <div className="roles">
        {EXPERIENCE.roles.map((r) => (
          <article key={r.company} className="pair stacks role">
            <div className="role-side">
              <p className="serif role-name">{r.role}</p>
              <p className="soft">{r.date}</p>
              <p className="soft">{r.type}</p>
            </div>
            <div>
              <h3 className="role-name">
                <a href={r.linkedin} target="_blank" rel="noopener noreferrer">
                  <Line>{r.company}</Line>
                </a>
              </h3>
              <div className="role-detail">
                <p className="study-lede">{r.summary}</p>
                <ul className="role-points">
                  {r.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                  {r.projects && <li>Projects from here: {r.projects.join(", ")}.</li>}
                </ul>
                <p>
                  <span className="serif">With </span>
                  {r.stack.join(", ")}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
