import React, { useState, useRef, useEffect } from "react";
import { Send } from "lucide-react";

const PROXY_URL = "https://proxy-gemini-murex.vercel.app/api/generate";

/**
 * Permet au client de "discuter" avec l'agent IA généré, pour tester
 * son comportement, sans jamais montrer le code source de l'agent.
 */
export default function AgentChatPreview({ files, brief }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  // Récupère la personnalité/config de l'agent depuis config.json si possible,
  // sinon on retombe sur le cahier des charges (brief).
  const agentContext = (() => {
    const configFile = files?.find((f) => f.filename === "config.json");
    if (configFile) {
      try {
        const parsed = JSON.parse(configFile.content);
        return JSON.stringify(parsed, null, 2);
      } catch {
        // ignore, fallback ci-dessous
      }
    }
    return JSON.stringify(
      { nom: brief?.title, description: brief?.description, fonctionnalités: brief?.features },
      null,
      2
    );
  })();

  const systemPrompt = `Tu incarnes l'agent IA suivant, décrit par sa configuration ci-dessous. Réponds TOUJOURS dans le personnage de cet agent, de façon naturelle et cohérente avec sa mission.\n\nConfiguration de l'agent :\n${agentContext}`;

  useEffect(() => {
    setMessages([
      {
        role: "assistant",
        content: "Bonjour ! 👋 Je suis votre futur agent IA. Posez-moi une question pour voir comment je réponds !",
      },
    ]);
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = { role: "user", content: input.trim() };
    const updated = [...messages, userMsg];
    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const history = updated.map((m) => `${m.role === "user" ? "Client" : "Agent"}: ${m.content}`).join("\n");
      const res = await fetch(PROXY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `${systemPrompt}\n\nConversation jusqu'ici :\n${history}\n\nRéponds au dernier message du client, dans le personnage de l'agent, en une réponse concise.`,
        }),
      });
      const data = await res.json();
      const reply = res.ok ? data.result : "Désolé, une erreur est survenue. Réessayez.";
      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Désolé, une erreur est survenue. Réessayez." }]);
    }
    setLoading(false);
  };

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border-b border-white/10">
        <div className="flex gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-400/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
          <div className="w-3 h-3 rounded-full bg-green-400/80" />
        </div>
        <span className="text-xs text-slate-400 ml-2">Discutez avec votre agent IA</span>
      </div>

      <div ref={scrollRef} className="h-80 overflow-y-auto p-4 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-xl px-4 py-2 text-sm ${
                m.role === "user" ? "bg-indigo-500 text-white" : "bg-white/10 text-slate-200"
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/10 rounded-xl px-4 py-2 text-sm text-slate-400">L'agent réfléchit...</div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 p-3 border-t border-white/10">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && send()}
          placeholder="Écrivez un message à l'agent..."
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/50"
        />
        <button
          onClick={send}
          disabled={loading}
          className="p-2 rounded-lg bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 transition-colors"
        >
          <Send className="w-4 h-4 text-white" />
        </button>
      </div>
    </div>
  );
}
