import { useState } from "react";

export default function Composer({
  loading,
  onAsk,
}: {
  loading: boolean;
  onAsk: (q: string) => void;
}) {
  const [input, setInput] = useState("");
  return (
    <form
      className="composer"
      onSubmit={(e) => {
        e.preventDefault();
        onAsk(input);
        setInput("");
      }}
    >
      <input
        placeholder="Ask a question about your documents…"
        value={input}
        onChange={(e) => setInput(e.target.value)}
      />
      <button className="primary" disabled={loading || !input.trim()}>
        Ask
      </button>
    </form>
  );
}
