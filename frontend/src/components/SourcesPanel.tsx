import type { Source } from "../types";

/** Sources as a reference list — ruled rows, not cards. */
export default function SourcesPanel({ sources }: { sources: Source[] }) {
  if (sources.length === 0) return null;
  return (
    <section className="sources" aria-label="Sources">
      <h3>Sources</h3>
      <ol>
        {sources.map((s) => (
          <li key={s.chunk_id} id={`source-${s.citation}`}>
            <span className="source-num">{s.citation}.</span>
            <div>
              <div className="source-head">
                <span className="source-title">{s.doc_title}</span>
                <span className="source-score">match {s.score.toFixed(3)}</span>
              </div>
              <p className="source-text">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
