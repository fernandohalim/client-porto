import { CONTACT, PERSON } from "@/content/portfolio";
import Headline from "./Headline";
import Line from "./Line";

// "Have something" / "in mind?"
const words = CONTACT.heading.split(" ");
const heading = [words.slice(0, 2).join(" "), words.slice(2).join(" ")];

// Films end by fading to black, and so does this.
export default function Contact() {
  return (
    <section id="contact" tabIndex={-1} className="card last-card">
      <Headline as="h2" className="end-title" lines={heading} />
      <div className="end-credits">
        <div className="pair stacks">
          <p className="serif">Write to</p>
          <div>
            <p>
              <a href={`mailto:${PERSON.email}`} className="drawn">
                <Line>{PERSON.email}</Line>
              </a>
            </p>
            <p className="note soft">{CONTACT.body}</p>
          </div>
        </div>
        <div className="pair stacks">
          <p className="serif">Also on</p>
          <ul className="dim">
            {CONTACT.links.map((l) => (
              <li key={l.name} className="dims lit">
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  <Line>{l.name}</Line>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="pair stacks">
          <p className="serif">Designed and built by</p>
          <p>
            {PERSON.name}, {new Date().getFullYear()}
          </p>
        </div>
      </div>
    </section>
  );
}
