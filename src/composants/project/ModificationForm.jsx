import React, { useState } from "react";
import { Edit3, Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ModificationForm({ onSubmit, loading }) {
  const [input, setInput] = useState("");

  const handleSubmit = () => {
    if (!input.trim() || loading) return;
    onSubmit(input.trim());
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
      <div className="flex items-center gap-2">
        <Edit3 className="w-4 h-4 text-indigo-400" />
        <h3 className="text-white font-semibold text-sm">Demander une modification</h3>
      </div>
      <p className="text-slate-400 text-sm">
        Décrivez ce que vous souhaitez changer. L'IA appliquera votre demande et mettra à jour l'aperçu.
      </p>
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ex: Change la couleur principale en bleu, ajoute un formulaire de contact..."
            rows={2}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-sm"
            style={{ minHeight: "48px", maxHeight: "120px" }}
            onInput={(e) => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
        </div>
        <Button
          onClick={handleSubmit}
          disabled={!input.trim() || loading}
          className="h-12 w-12 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-30 flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}