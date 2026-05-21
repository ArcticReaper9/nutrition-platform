"use client";

import { useState } from "react";
import { useLayoutStore } from "@/store/layout";
import { AI_TOOLS } from "@/lib/ai";

export default function AssistantPage() {
  const [message, setMessage] = useState("");
  const [reply, setReply] = useState("");
  const [toolsUsed, setToolsUsed] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const { compareIds } = useLayoutStore();

  async function send() {
    if (!message.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, compareIds }),
      });
      const data = await res.json();
      setReply(data.reply ?? "No response");
      setToolsUsed(data.toolsUsed ?? []);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">AI Nutrition Assistant</h1>
      <p className="text-sm text-gray-400">
        Grounded in USDA FDC and FooDB. Not medical advice. Set OPENAI_API_KEY for
        full responses.
      </p>
      <div className="rounded-lg border border-surface-border bg-surface-elevated p-3">
        <p className="text-xs font-medium text-gray-500">Available tools</p>
        <ul className="mt-2 space-y-1 text-xs text-gray-400">
          {AI_TOOLS.map((t) => (
            <li key={t.name}>
              <span className="text-accent">{t.name}</span> — {t.description}
            </li>
          ))}
        </ul>
      </div>
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder="Ask about nutrients, compare foods, or search for spinach..."
        rows={4}
        className="w-full rounded-lg border border-surface-border bg-surface px-3 py-2"
      />
      <button
        type="button"
        onClick={send}
        disabled={loading}
        className="rounded-lg bg-accent px-4 py-2 font-medium text-black disabled:opacity-50"
      >
        {loading ? "Thinking..." : "Ask"}
      </button>
      {reply && (
        <div className="rounded-lg border border-surface-border bg-surface-elevated p-4">
          <p className="whitespace-pre-wrap text-sm">{reply}</p>
          {toolsUsed.length > 0 && (
            <p className="mt-3 text-xs text-gray-500">
              Tools: {toolsUsed.join(", ")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
