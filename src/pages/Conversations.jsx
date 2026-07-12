const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Sparkles, ArrowLeft, MessageSquare, Plus, Euro } from "lucide-react";
import { motion } from "framer-motion";

const SERVICE_EMOJI = {
  agent_ia: "🤖",
  prompts_ia: "🧠",
  apps_sites: "📱",
  workflows_ia: "⚡",
};

const SERVICE_LABEL = {
  agent_ia: "Agent IA",
  prompts_ia: "Prompts IA",
  apps_sites: "Applications & Sites",
  workflows_ia: "Workflows IA",
};

const STATUS_LABEL = {
  consultation: "En cours",
  brief_generated: "Brief généré",
  preview_ready: "Aperçu prêt",
  completed: "Terminé",
};

export default function Conversations() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const list = await db.entities.Project.list("-updated_date", 100);
        setProjects(list);
      } catch (e) {
        // ignore
      }
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-heading font-semibold">BuildAI</span>
            </div>
          </div>
          <Link
            to="/consultation"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium transition-colors"
          >
            <Plus className="w-4 h-4" />
            Nouvelle consultation
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-white mb-2">
            Mes conversations
          </h1>
          <p className="text-slate-400">
            Reprenez n'importe quelle consultation là où vous l'avez laissée.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 border border-white/10 mb-6">
              <MessageSquare className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-white font-heading font-semibold text-lg mb-2">
              Aucune conversation pour le moment
            </h3>
            <p className="text-slate-400 mb-8">
              Décrivez votre projet et laissez l'IA vous guider.
            </p>
            <Link
              to="/consultation"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-600 hover:to-violet-600 text-white font-medium transition-all"
            >
              <span>🚀</span>
              Commencer une consultation
            </Link>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  to={`/consultation?resume=${p.id}`}
                  className="block p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all hover:scale-[1.01]"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl flex-shrink-0">
                      {SERVICE_EMOJI[p.service_type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold truncate">
                          {p.brief?.title || p.title || "Consultation sans titre"}
                        </h3>
                      </div>
                      <p className="text-slate-400 text-sm">
                        {SERVICE_LABEL[p.service_type]}
                        {p.brief?.estimated_price && (
                          <span className="ml-2">· {p.brief.estimated_price.toLocaleString("fr-FR")} €</span>
                        )}
                        <span className="ml-2">· {new Date(p.updated_date).toLocaleDateString("fr-FR")}</span>
                      </p>
                    </div>
                    <div className="flex-shrink-0 text-right">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300">
                        {STATUS_LABEL[p.status] || p.status}
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}