import { FREELANCE } from "@/content/portfolio";
import CastList from "./CastList";

export default function Freelance() {
  const clients = FREELANCE.clients;
  return (
    <section id="freelance" tabIndex={-1} className="section">
      <div className="pair stacks">
        <h2 className="serif section-title">Freelance</h2>
        <div>
          <p className="section-intro">{FREELANCE.intro}</p>
          <p className="body-text">
            {clients.length} projects, {clients.filter((c) => c.href).length} live now
          </p>
        </div>
      </div>
      <CastList />
    </section>
  );
}
