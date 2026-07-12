import React, { useMemo } from "react";
import CodeViewer from "./CodeViewer";
import AgentChatPreview from "./AgentChatPreview";
import PromptViewer from "./PromptViewer";

/**
 * Affiche un aperçu du projet généré, SANS jamais montrer le code source
 * pour les sites/apps et les agents IA (protection de la propriété
 * intellectuelle avant achat) :
 * - apps_sites : aperçu interactif du site (iframe navigable)
 * - agent_ia   : chat interactif avec l'agent généré
 * - prompts_ia : lecture du prompt, copie désactivée
 * - autres     : visionneuse de code classique (fallback)
 */
export default function ProjectPreview({ files, serviceType, brief }) {
  const blobUrl = useMemo(() => {
    if (serviceType !== "apps_sites" || !files || files.length === 0) return null;

    const html = files.find((f) => f.filename.endsWith(".html"));
    if (!html) return null;

    let combined = html.content;

    for (const f of files) {
      if (f.filename.endsWith(".css")) {
        combined = combined.replace(
          new RegExp(`<link[^>]*href=["']${f.filename}["'][^>]*>`, "gi"),
          `<style>\n${f.content}\n</style>`
        );
        combined = combined.replace(
          new RegExp(`<link[^>]*href=["']\\.?/?style\\.css["'][^>]*>`, "gi"),
          `<style>\n${f.content}\n</style>`
        );
      }
    }

    for (const f of files) {
      if (f.filename.endsWith(".js")) {
        combined = combined.replace(
          new RegExp(`<script[^>]*src=["']${f.filename}["'][^>]*></script>`, "gi"),
          `<script>\n${f.content}\n</script>`
        );
        combined = combined.replace(
          new RegExp(`<script[^>]*src=["']\\.?/?script\\.js["'][^>]*></script>`, "gi"),
          `<script>\n${f.content}\n</script>`
        );
      }
    }

    const blob = new Blob([combined], { type: "text/html" });
    return URL.createObjectURL(blob);
  }, [files, serviceType]);

  // Site web / application : aperçu interactif navigable, jamais le code
  if (serviceType === "apps_sites") {
    if (!blobUrl) {
      return (
        <div className="rounded-2xl border border-white/10 bg-slate-900 p-6 text-center text-slate-400 text-sm">
          Aperçu indisponible pour ce projet.
        </div>
      );
    }
    return (
      <div className="rounded-2xl overflow-hidden border border-white/10 bg-white">
        <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 border-b border-white/10">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
            <div className="w-3 h-3 rounded-full bg-green-400/80" />
          </div>
          <span className="text-xs text-slate-400 ml-2">Aperçu de votre site — navigation activée</span>
        </div>
        <iframe
          src={blobUrl}
          title="Aperçu du projet"
          className="w-full"
          style={{ height: "500px", border: "none" }}
        />
      </div>
    );
  }

  // Agent IA : discussion interactive avec l'agent, jamais le code
  if (serviceType === "agent_ia") {
    return <AgentChatPreview files={files} brief={brief} />;
  }

  // Prompts IA : lecture protégée, copie désactivée
  if (serviceType === "prompts_ia") {
    return <PromptViewer files={files} />;
  }

  // Autres types (ex. workflows IA) : visionneuse de code classique
  return <CodeViewer files={files} />;
}
