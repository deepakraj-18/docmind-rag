import type { Source } from "../types";

export default function SourcesPanel({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <div className="sources">
      <h3>Sources</h3>
      {sources.map((s) => (
        <article key={s.chunk_id} id={`source-${s.citation}`}>
          <header>
            <strong>
              <span className="cite-chip">[{s.citation}]</span> {s.doc_title}
            </strong>
            <span>score {s.score.toFixed(3)}</span>
          </header>
          <p>{s.text}</p>
        </article>
      ))}
    </div>
  );
}
