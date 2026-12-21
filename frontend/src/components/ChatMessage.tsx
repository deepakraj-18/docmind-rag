import type { Message } from "../types";
import SourcesPanel from "./SourcesPanel";

/** Render [1] [2] citation markers as chips. */
function renderWithCitations(text: string) {
  const parts = text.split(/(\[\d+\])/g);
  return parts.map((part, i) =>
    /^\[\d+\]$/.test(part) ? (
      <span key={i} className="cite-chip">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

export default function ChatMessage({ message }: { message: Message }) {
  return (
    <div className={`msg ${message.role}`}>
      <div className="bubble">
        <p>{renderWithCitations(message.text)}</p>
        {message.role === "assistant" && message.note && <p className="note">{message.note}</p>}
      </div>
      {message.role === "assistant" && message.sources && (
        <SourcesPanel sources={message.sources} />
      )}
    </div>
  );
}
