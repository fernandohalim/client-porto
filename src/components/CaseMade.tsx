export type Made = { job: string; with: string }[];

// What a project is built with, as its last credits: the job, then what does it. Every
// project's page has this one list, in this one place, just before the end card.
export default function CaseMade({ items }: { items: Made }) {
  return (
    <section className="section">
      <h2 className="serif section-title case-heading">Made with</h2>
      <dl className="case-rows case-made dim">
        {items.map((m) => (
          <div key={m.job} className="pair dims lit">
            <dt className="serif">{m.job}</dt>
            <dd>{m.with}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
