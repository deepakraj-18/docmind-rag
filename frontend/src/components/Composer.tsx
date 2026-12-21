import { useRef, useState } from "react";

export default function Composer({
  loading,
  onAsk,
}: {
  loading: boolean;
  onAsk: (q: string) => void;
}) {
  const [input, setInput] = useState("");
  const boxRef = useRef<HTMLTextAreaElement>(null);

  function submit() {
    if (!input.trim() || loading) return;
    onAsk(input);
    setInput("");
    if (boxRef.current) boxRef.current.style.height = "auto";
  }

  return (
    <div className="composer-wrap">
      <form
        className="composer"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <div className="composer-box">
          <textarea
            ref={boxRef}
            rows={1}
            placeholder="Ask about these documents"
            aria-label="Ask a question about your documents"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              e.target.style.height = "auto";
              e.target.style.height = `${e.target.scrollHeight}px`;
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
          />
          <button type="submit" className="primary" disabled={loading || !input.trim()}>
            Ask
          </button>
        </div>
        <p className="composer-hint">Enter to ask, Shift+Enter for a new line.</p>
      </form>
    </div>
  );
}
