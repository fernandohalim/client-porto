import type { CSSProperties } from "react";

// A paragraph whose words come up to full ink one after another as it's scrolled to.
export default function Statement({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <p style={{ "--count": words.length } as CSSProperties}>
      {words.map((word, i) => (
        <span key={i}>
          <span className="word" style={{ "--i": i } as CSSProperties}>
            {word}
          </span>{" "}
        </span>
      ))}
    </p>
  );
}
