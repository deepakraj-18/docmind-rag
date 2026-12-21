import type { Message } from "../types";

/** Retrieval debug as a plain table with thin score bars. */
export default function DebugPanel({ message }: { message?: Message }) {
  if (!message?.debug) return null;
  const d = message.debug;
  return (
    <div className="debug-wrap">
      <section className="debug" aria-label="Retrieval debug">
        <h3>Retrieval</h3>
        <p className="debug-summary">
          {d.documents} documents, split into {d.total_chunks} chunks of{" "}
          {d.chunk_size_chars} characters ({d.chunk_overlap_chars} overlap).{" "}
          {d.retrieved} passages retrieved with {d.retriever}.
        </p>
        <table>
          <tbody>
            {message.sources?.map((s) => (
              <tr key={s.chunk_id}>
                <td className="chunk">{s.chunk_id}</td>
                <td>
                  <div className="bar" aria-hidden="true">
                    <span style={{ width: `${Math.min(100, s.score * 160)}%` }} />
                  </div>
                </td>
                <td className="score">{s.score.toFixed(3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
