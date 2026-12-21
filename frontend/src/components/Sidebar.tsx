import { useState } from "react";
import type { Doc } from "../types";

interface Props {
  docs: Doc[];
  backendMode: string;
  theme: "dark" | "light";
  showDebug: boolean;
  onToggleTheme: () => void;
  onToggleDebug: (v: boolean) => void;
  onAdd: (title: string, text: string) => void;
  onRemove: (id: string) => void;
}

function sizeLabel(chars: number): string {
  if (chars < 1000) return `${chars} characters`;
  return `${(chars / 1000).toFixed(1)}k characters`;
}

export default function Sidebar(p: Props) {
  const [pasteTitle, setPasteTitle] = useState("");
  const [pasteText, setPasteText] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (!/\.(txt|md)$/i.test(file.name)) continue;
      p.onAdd(file.name, await file.text());
    }
  }

  return (
    <aside className="sidebar">
      <div>
        <div className="brand-row">
          <h1 className="brand serif">DocMind</h1>
          <button className="theme-toggle" onClick={p.onToggleTheme}>
            {p.theme === "light" ? "Dark" : "Light"}
          </button>
        </div>
        <p className="tagline" style={{ marginTop: 8 }}>
          Ask questions about a set of documents. Answers quote the passages
          they came from, so you can check them.
        </p>
      </div>

      <p className="mode-note">{p.backendMode}</p>

      <section className="side-section">
        <h2>
          Documents <span className="count">({p.docs.length})</span>
        </h2>
        {p.docs.length === 0 ? (
          <p className="no-docs">
            Nothing here yet. Add a file or paste some text below.
          </p>
        ) : (
          <ul className="doclist">
            {p.docs.map((d) => (
              <li key={d.id}>
                <span className="doc-meta">
                  <span className="doc-title" title={d.title}>
                    {d.title}
                  </span>
                  <span className="doc-size">{sizeLabel(d.text.length)}</span>
                </span>
                <button
                  className="doc-remove"
                  aria-label={`Remove ${d.title}`}
                  title={`Remove ${d.title}`}
                  onClick={() => p.onRemove(d.id)}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <label className="add-file">
        Add a .txt or .md file
        <input
          type="file"
          accept=".txt,.md"
          multiple
          hidden
          onChange={(e) => onFiles(e.target.files)}
        />
      </label>

      <details className="paste">
        <summary>Or paste text</summary>
        <div className="paste-fields">
          <input
            type="text"
            placeholder="Title"
            value={pasteTitle}
            onChange={(e) => setPasteTitle(e.target.value)}
          />
          <textarea
            placeholder="Paste the document text here"
            rows={6}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <button
            className="primary small"
            disabled={!pasteText.trim()}
            onClick={() => {
              p.onAdd(pasteTitle, pasteText);
              setPasteTitle("");
              setPasteText("");
            }}
          >
            Add document
          </button>
        </div>
      </details>

      <div className="side-footer">
        <label className="toggle">
          <input
            type="checkbox"
            checked={p.showDebug}
            onChange={(e) => p.onToggleDebug(e.target.checked)}
          />
          Show retrieval details
        </label>
        <p className="stack-note">
          React and TypeScript, FastAPI, LangGraph, LangChain text splitters,
          TF-IDF retrieval. Set an OpenAI key on the backend for written
          answers instead of quoted ones.
        </p>
      </div>
    </aside>
  );
}
