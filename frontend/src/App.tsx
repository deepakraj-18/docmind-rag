import { useEffect, useRef, useState } from "react";
import ChatMessage from "./components/ChatMessage";
import Composer from "./components/Composer";
import DebugPanel from "./components/DebugPanel";
import Sidebar from "./components/Sidebar";
import { useChat } from "./hooks/useChat";
import { fetchHealth, fetchSamples } from "./lib/api";
import type { Doc } from "./types";

export default function App() {
  const [docs, setDocs] = useState<Doc[]>([]);
  const [suggested, setSuggested] = useState<string[]>([]);
  const [backendMode, setBackendMode] = useState("Checking the backend…");
  const [showDebug, setShowDebug] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("light");
  const { messages, loading, error, setError, ask } = useChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    fetchSamples()
      .then((d) => {
        setDocs(d.documents ?? []);
        setSuggested(d.suggested_questions ?? []);
      })
      .catch(() =>
        setError(
          "The backend isn't answering. Start it from the backend folder with: uvicorn app.main:app --reload"
        )
      );
    fetchHealth()
      .then((d) =>
        setBackendMode(
          d.mode === "llm"
            ? `Answers written by ${d.model}, using only the passages retrieved below.`
            : "Demo mode: no API key is set, so answers are quoted word for word from the documents."
        )
      )
      .catch(() => setBackendMode("The backend is offline."));
  }, [setError]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const lastAssistant = [...messages].reverse().find((m) => m.role === "assistant");

  return (
    <div className="layout">
      <Sidebar
        docs={docs}
        backendMode={backendMode}
        theme={theme}
        showDebug={showDebug}
        onToggleTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
        onToggleDebug={setShowDebug}
        onAdd={(title, text) => {
          if (!text.trim()) return;
          setDocs((d) => [
            ...d,
            { id: `doc-${Date.now()}`, title: title.trim() || "Untitled document", text },
          ]);
        }}
        onRemove={(id) => setDocs(docs.filter((x) => x.id !== id))}
      />

      <main className="chat">
        <div className="messages">
          <div className="column">
            {messages.length === 0 && (
              <div className="empty">
                <h2 className="serif">Ask a question about these documents.</h2>
                <p>
                  Two sample documents are loaded on the left. Add your own if
                  you like, then ask below — every answer shows the passages
                  it came from.
                </p>
                {suggested.length > 0 && (
                  <div className="suggested">
                    <h3>Try one of these</h3>
                    <ul>
                      {suggested.map((q) => (
                        <li key={q}>
                          <button onClick={() => ask(q, docs)}>{q}</button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {messages.map((m, i) => (
              <ChatMessage key={i} message={m} />
            ))}

            {loading && <p className="looking serif">Looking through the documents…</p>}
            {error && <p className="error">{error}</p>}
            <div ref={bottomRef} />
          </div>
        </div>

        {showDebug && <DebugPanel message={lastAssistant} />}
        <Composer loading={loading} onAsk={(q) => ask(q, docs)} />
      </main>
    </div>
  );
}
