"use client";

import { useEffect, useRef, useState } from "react";
import { NOTED } from "@/content/noted";
import Line from "../Line";

type Tool = (typeof NOTED.editor.tools)[number]["name"];
type Editor = { run: (tool: Tool) => void; reset: () => void; destroy: () => void };

const words = NOTED.editor;
// noted.'s own editor files, bundled with CodeMirror
const EDITOR = "/work/noted/editor.js";

// shown until the editor is there, and instead of it without scripts
const still = words.text
  .split(/(\*\*.+?\*\*|\*.+?\*|`.+?`)/)
  .map((part, i) =>
    part.startsWith("**") ? (
      <b key={i}>{part.slice(2, -2)}</b>
    ) : part.startsWith("*") ? (
      <i key={i}>{part.slice(1, -1)}</i>
    ) : part.startsWith("`") ? (
      <code key={i}>{part.slice(1, -1)}</code>
    ) : (
      part
    ),
  );

// One line of markdown as large as it fits, in noted.'s real editor. It is fetched when the
// page gets near it.
export default function Marks() {
  const box = useRef<HTMLDivElement>(null);
  const editor = useRef<Editor | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const parent = box.current;
    if (!parent) return;
    let live = true;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { mount } = await import(/* turbopackIgnore: true */ /* webpackIgnore: true */ EDITOR);
          if (!live) return;
          editor.current = mount(parent, words.text, words.label);
          setReady(true);
        } catch {
          // the still text stays
        }
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(parent);
    return () => {
      live = false;
      near.disconnect();
      editor.current?.destroy();
      editor.current = null;
    };
  }, []);

  return (
    <>
      <div ref={box} className="noted-line">
        {!ready && <p>{still}</p>}
      </div>
      <p className="noted-tools choices" inert={!ready}>
        {words.tools.map((t) => (
          <button
            key={t.name}
            type="button"
            // the selection stays where it is
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => editor.current?.run(t.name)}
          >
            <Line>{t.label}</Line>
          </button>
        ))}
        <button type="button" onClick={() => editor.current?.reset()}>
          <Line>{words.reset}</Line>
        </button>
      </p>
    </>
  );
}
