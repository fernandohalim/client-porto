import Headline from "@/components/Headline";
import Line from "@/components/Line";

const LINKS = [
  { name: "Back home", href: "/" },
  { name: "Selected work", href: "/#work" },
];

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1}>
      <div className="card last-card" style={{ marginTop: 0 }}>
        <Headline
          as="h1"
          className="end-title"
          lines={["This page isn’t", "in the index."]}
        />
        <div className="end-credits">
          <div className="pair stacks">
            <p className="serif">Error 404</p>
            <p className="note">
              It may have moved, been renamed, or never existed at all. The work, the stack
              and the way to reach me are all still where you left them.
            </p>
          </div>
          <div className="pair stacks">
            <p className="serif">Go to</p>
            <ul>
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>
                    <Line>{l.name}</Line>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
