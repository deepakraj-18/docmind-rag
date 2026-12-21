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
  const [backendMode, setBackendMode] = useState("…");
  const [showDebug, setShowDebug] = useState(true);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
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
        setError("Backend not reachable. Start it with: uvicorn app.main:app --reload (in backend/)")
      );
    fetchHealth()
      .then((d) => setBackendMode(d.mode === "llm" ? `LLM · ${d.model}` : "Demo mode (no API key)"))
      .catch(() => setBackendMode("offline"));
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
          {messages.length === 0 && (
            <div className="empty">
              <h2>Ask your documents anything</h2>
              <p>
                Two sample documents are preloaded. Every answer cites the exact
                passages it came from.
              </p>
              <div className="chips">
                {suggested.map((q) => (
                  <button key={q} onClick={() => ask(q, docs)}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <ChatMessage key={i} message={m} />
          ))}

          {loading && (
            <div className="msg assistant">
              <div className="bubble typing">Retrieving passages…</div>
            </div>
          )}
          {error && <p className="error">{error}</p>}
          <div ref={bottomRef} />
        </div>

        {showDebug && <DebugPanel message={lastAssistant} />}
        <Composer loading={loading} onAsk={(q) => ask(q, docs)} />
      </main>
    </div>
  );
}
