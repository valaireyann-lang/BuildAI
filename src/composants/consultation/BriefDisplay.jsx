import React from "react";
import { motion } from "framer-motion";
import { Check, Lightbulb, Clock, Euro, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function BriefDisplay({ brief, serviceType, onOrder }) {
  const serviceLabels = {
    agent_ia: "Agent IA",
    prompts_ia: "Pack Prompts IA",
    apps_sites: "Application / Site Web",
    workflows_ia: "Workflow IA",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="bg-white/5 border border-white/10 rounded-3xl p-8 space-y-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <Rocket className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-white font-heading font-bold text-lg">
              {brief.title || serviceLabels[serviceType]}
            </h3>
            <p className="text-slate-400 text-sm">Cahier des charges généré par l'IA</p>
          </div>
        </div>

        {brief.description && (
          <p className="text-slate-300 text-sm leading-relaxed border-l-2 border-indigo-500/50 pl-4">
            {brief.description}
          </p>
        )}

        {brief.features?.length > 0 && (
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Fonctionnalités incluses</h4>
            <div className="space-y-2">
              {brief.features.map((f, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3"
                >
                  <div className="mt-0.5 w-5 h-5 rounded-md bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3 h-3 text-emerald-400" />
                  </div>
                  <span className="text-slate-300 text-sm">{f}</span>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {brief.suggestions?.length > 0 && (
          <div>
            <h4 className="text-white font-semibold text-sm mb-3 flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              Suggestions supplémentaires
            </h4>
            <div className="space-y-2">
              {brief.suggestions.map((s, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="mt-0.5 w-5 h-5 rounded-md bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                    <Lightbulb className="w-3 h-3 text-amber-400" />
                  </div>
                  <span className="text-slate-400 text-sm">{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-white/5">
          {brief.pricing_tier && (
            <div className="flex items-center gap-2">
              <span className="inline-block px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 text-sm font-medium">
                {brief.pricing_tier}
              </span>
            </div>
          )}
          {brief.estimated_hours && (
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span className="text-slate-400 text-sm">
                ~{brief.estimated_hours}h de traitement IA
              </span>
            </div>
          )}
          {brief.estimated_price != null && (
            <div className="flex items-center gap-2 ml-auto">
              <Euro className="w-4 h-4 text-emerald-400" />
              <span className="text-white font-bold text-lg">
                {brief.estimated_price.toLocaleString("fr-FR")} €
              </span>
            </div>
          )}
        </div>
      </div>

      <Button
        onClick={onOrder}
        className="w-full py-6 bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white rounded-2xl text-base font-semibold shadow-lg shadow-indigo-500/25"
      >
        🚀 Générer mon projet
      </Button>
    </motion.div>
  );
}