import { useCallback, useRef, useState } from "react";
import { postChat } from "../lib/api";
import type { Doc, Message } from "../types";

/** Chat state + ask() with a typing-effect reveal of the answer. */
export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const ask = useCallback(
    async (question: string, documents: Doc[]) => {
      const q = question.trim();
      if (!q || loading) return;
      setError("");
      setMessages((m) => [...m, { role: "user", text: q }]);
      setLoading(true);
      try {
        const data = await postChat(q, documents);
        setMessages((m) => [
          ...m,
          {
            role: "assistant",
            text: "",
            mode: data.mode,
            note: data.note,
            sources: data.sources,
            debug: data.debug,
          },
        ]);
        const full = data.answer;
        const step = Math.max(2, Math.floor(full.length / 60));
        let i = 0;
        if (timer.current) clearInterval(timer.current);
        timer.current = setInterval(() => {
          i = Math.min(full.length, i + step);
          const partial = full.slice(0, i);
          setMessages((m) => {
            const copy = [...m];
            copy[copy.length - 1] = { ...copy[copy.length - 1], text: partial };
            return copy;
          });
          if (i >= full.length && timer.current) clearInterval(timer.current);
        }, 16);
      } catch {
        setError("Could not reach the backend. Is uvicorn running on port 8000?");
      } finally {
        setLoading(false);
      }
    },
    [loading]
  );

  return { messages, loading, error, setError, ask };
}
