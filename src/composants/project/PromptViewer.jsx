import React, { useState } from "react";
import { Lock } from "lucide-react";

/**
 * Affiche le contenu des prompts générés SANS permettre de le copier
 * (sélection désactivée, copier/couper bloqués, clic droit désactivé).
 * Le client peut lire pour évaluer la qualité, mais doit payer pour
 * recevoir le fichier réel.
 */
export default function PromptViewer({ files }) {
  const promptFiles = (files || []).filter((f) => f.filename.endsWith(".txt"));
  const [activeIndex, setActiveIndex] = useState(0);
  const active = promptFiles[activeIndex];

  const blockEvent = (e) => e.preventDefault();

  if (promptFiles.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 text-center text-slate-400 text-sm">
        Aucun prompt généré pour l'instant.
      </div>
    );
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border-b border-white/10 justify-between">
        <div className="flex items-center gap-2 overflow-x-auto">
          {promptFiles.map((f, i) => (
            <button
              key={f.filename}
              onClick={() => setActiveIndex(i)}
              className={`px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                i === activeIndex ? "bg-white/10 text-white" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {f.filename}
            </button>
          ))}
        </div>
        <span className="flex items-center gap-1 text-xs text-amber-400/80 flex-shrink-0 ml-2">
          <Lock className="w-3 h-3" /> Aperçu protégé
        </span>
      </div>

      <div
        className="p-5 max-h-96 overflow-y-auto select-none"
        style={{ WebkitUserSelect: "none", userSelect: "none" }}
        onCopy={blockEvent}
        onCut={blockEvent}
        onContextMenu={blockEvent}
        onDragStart={blockEvent}
      >
        <pre className="text-slate-300 text-sm whitespace-pre-wrap font-sans leading-relaxed">
          {active?.content}
        </pre>
      </div>

      <div className="px-4 py-2.5 bg-slate-800/50 border-t border-white/10 text-xs text-slate-500 text-center">
        🔒 La copie est désactivée sur cet aperçu. Le fichier complet vous sera envoyé par email après commande.
      </div>
    </div>
  );
}
