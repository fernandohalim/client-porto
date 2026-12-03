import { PERSON, WORK } from "@/content/portfolio";
import Line from "./Line";
import WorkList from "./WorkList";

export default function Work() {
  return (
    <section id="work" tabIndex={-1} className="section">
      <div className="pair stacks">
        <h2 className="serif section-title">Selected work</h2>
        <p className="section-intro">{WORK.intro}</p>
      </div>
      <WorkList projects={WORK.projects} />
      <div className="pair stacks more">
        <h3 className="serif section-title">{WORK.openSource.title}</h3>
        <div>
          <p className="section-intro">{WORK.openSource.blurb}</p>
          <p className="section-intro mt-4">
            <a href={PERSON.github} target="_blank" rel="noopener noreferrer" className="drawn">
              <Line>{WORK.openSource.cta}</Line>
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
