import type { Message } from "../types";
import SourcesPanel from "./SourcesPanel";

/** Render [1] [2] citation markers as superscript reference numbers. */
function renderWithCitations(text: string) {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, i) => {
    const match = part.match(/^\[(\d+)\]$/);
    return match ? (
      <sup key={i} className="cite">
        <a href={`#source-${match[1]}`} aria-label={`Source ${match[1]}`}>
          {match[1]}
        </a>
      </sup>
    ) : (
      <span key={i}>{part}</span>
    );
  });
}

/**
 * One exchange, set like a document: the question as a heading,
 * the answer as plain text underneath. No chat bubbles.
 */
export default function ChatMessage({ message }: { message: Message }) {
  if (message.role === "user") {
    return (
      <div className="exchange">
        <h2 className="question serif">{message.text}</h2>
      </div>
    );
  }
  return (
    <div className="exchange">
      <div className="answer serif">{renderWithCitations(message.text)}</div>
      {message.note && <p className="answer-note">{message.note}</p>}
      {message.sources && <SourcesPanel sources={message.sources} />}
    </div>
  );
}
