import { STACK } from "@/content/portfolio";
import StackRoll from "./StackRoll";

export default function Stack() {
  return (
    <section id="stack" tabIndex={-1} className="section">
      <div className="pair stacks">
        <h2 className="serif section-title">Stack</h2>
        <p className="section-intro">{STACK.intro}</p>
      </div>
      <StackRoll />
    </section>
  );
}
