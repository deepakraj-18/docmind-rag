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
      <div className="brand">
        <h1>🧠 DocMind</h1>
        <button className="ghost" onClick={p.onToggleTheme} aria-label="Toggle theme">
          {p.theme === "dark" ? "☀️ Light" : "🌙 Dark"}
        </button>
      </div>
      <p className="tagline">
        RAG document chat — answers grounded in your documents, with citations.
      </p>
      <span className="badge">{p.backendMode}</span>

      <h2>Documents ({p.docs.length})</h2>
      {p.docs.length === 0 && (
        <p className="muted">No documents yet. Upload or paste one below.</p>
      )}
      <ul className="doclist">
        {p.docs.map((d) => (
          <li key={d.id}>
            <span title={d.title}>{d.title}</span>
            <small>{d.text.length.toLocaleString()} chars</small>
            <button aria-label={`Remove ${d.title}`} onClick={() => p.onRemove(d.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>

      <label className="upload">
        Upload .txt / .md
        <input type="file" accept=".txt,.md" multiple hidden onChange={(e) => onFiles(e.target.files)} />
      </label>

      <details>
        <summary>Paste text instead</summary>
        <input placeholder="Document title" value={pasteTitle} onChange={(e) => setPasteTitle(e.target.value)} />
        <textarea placeholder="Paste document text…" rows={6} value={pasteText} onChange={(e) => setPasteText(e.target.value)} />
        <button
          className="primary"
          onClick={() => {
            p.onAdd(pasteTitle, pasteText);
            setPasteTitle("");
            setPasteText("");
          }}
        >
          Add document
        </button>
      </details>

      <label className="toggle">
        <input type="checkbox" checked={p.showDebug} onChange={(e) => p.onToggleDebug(e.target.checked)} />
        Retrieval debug panel
      </label>
      <p className="muted small">
        React + TypeScript · FastAPI · LangGraph · LangChain splitters · TF-IDF retrieval · optional OpenAI.
      </p>
    </aside>
  );
}
