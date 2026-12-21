import type { Message } from "../types";

export default function DebugPanel({ message }: { message?: Message }) {
  if (!message?.debug) return null;
  const d = message.debug;
  return (
    <section className="debug">
      <h3>🔍 Retrieval debug</h3>
      <p>
        {d.documents} docs · {d.total_chunks} chunks ({d.chunk_size_chars} chars,{" "}
        {d.chunk_overlap_chars} overlap) · {d.retrieved} retrieved · {d.retriever}
      </p>
      <ul>
        {message.sources?.map((s) => (
          <li key={s.chunk_id}>
            <code>{s.chunk_id}</code>
            <span className="bar">
              <span style={{ width: `${Math.min(100, s.score * 160)}%` }} />
            </span>
            {s.score.toFixed(3)}
          </li>
        ))}
      </ul>
    </section>
  );
}
