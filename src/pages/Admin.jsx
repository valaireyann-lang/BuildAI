const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

import { Sparkles, ArrowLeft, Mail, Phone, Euro, Clock, Users, Package, Download } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const ADMIN_EMAILS = ["valaire.yann@gmail.com", "csala4226@gmail.com"];

const SERVICE_EMOJI = {
  agent_ia: "🤖",
  prompts_ia: "🧠",
  apps_sites: "📱",
  workflows_ia: "⚡",
};

const STATUS_LABEL = {
  consultation: "En consultation",
  brief_generated: "Brief généré",
  preview_ready: "Aperçu prêt",
  completed: "Terminé",
};

const STATUS_COLORS = {
  consultation: "bg-yellow-500/20 text-yellow-300",
  brief_generated: "bg-indigo-500/20 text-indigo-300",
  preview_ready: "bg-cyan-500/20 text-cyan-300",
  completed: "bg-emerald-500/20 text-emerald-300",
};

export default function Admin() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const check = async () => {
      try {
        const me = await db.auth.me();
        setUser(me);
      } catch (e) {
        // not logged in
      }
      setAuthChecked(true);
    };
    check();
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!user) return;
      try {
        const list = await db.entities.Project.list("-updated_date", 200);
        setProjects(list);
      } catch (e) {
        // ignore
      }
      setLoading(false);
    };
    load();
  }, [user]);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  const isAdmin = user && ADMIN_EMAILS.includes(user.email?.toLowerCase());

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 mb-6">
            <Mail className="w-8 h-8 text-red-400" />
          </div>
          <h1 className="text-2xl font-heading font-bold text-white mb-3">Accès refusé</h1>
          <p className="text-slate-400 mb-8 max-w-sm">
            Cette page est réservée aux administrateurs de BuildAI.
          </p>
          <Link to="/">
            <Button className="bg-indigo-500 hover:bg-indigo-600 text-white">
              Retour à l'accueil
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const totalRevenue = projects
    .filter((p) => p.status === "preview_ready" || p.status === "completed")
    .reduce((sum, p) => sum + (p.brief?.estimated_price || 0), 0);

  const orderedCount = projects.filter((p) => p.status === "preview_ready" || p.status === "completed").length;

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-heading font-semibold">BuildAI Admin</span>
            </div>
          </div>
          <span className="text-xs text-slate-500">{user?.email}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-12">
        <h1 className="text-2xl md:text-3xl font-heading font-bold text-white mb-2">
          Tableau de bord
        </h1>
        <p className="text-slate-400 mb-8">Vue d'ensemble de tous les projets clients</p>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Package className="w-5 h-5 text-indigo-400" />
              <span className="text-slate-400 text-sm">Total projets</span>
            </div>
            <p className="text-3xl font-bold text-white">{projects.length}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-2">
              <Users className="w-5 h-5 text-violet-400" />
              <span className="text-slate-400 text-sm">Commandés</span>
            </div>
            <p className="text-3xl font-bold text-white">{orderedCount}</p>
          </div>
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 col-span-2 md:col-span-1">
            <div className="flex items-center gap-3 mb-2">
              <Euro className="w-5 h-5 text-emerald-400" />
              <span className="text-slate-400 text-sm">Revenu potentiel</span>
            </div>
            <p className="text-3xl font-bold text-white">{totalRevenue.toLocaleString("fr-FR")} €</p>
          </div>
        </div>

        {/* Projects list */}
        <h2 className="text-lg font-heading font-semibold text-white mb-4">Tous les projets</h2>
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin" />
          </div>
        ) : projects.length === 0 ? (
          <p className="text-slate-400 text-center py-20">Aucun projet pour le moment.</p>
        ) : (
          <div className="space-y-3">
            {projects.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
              >
                <div
                  onClick={() => navigate(`/project/${p.id}`)}
                  className="block p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-2xl flex-shrink-0">{SERVICE_EMOJI[p.service_type]}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold truncate mb-1">
                        {p.brief?.title || p.title || "Sans titre"}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                        {p.client_email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-3 h-3" /> {p.client_email}
                          </span>
                        )}
                        <span>· {new Date(p.updated_date).toLocaleDateString("fr-FR")}</span>
                        {p.brief?.estimated_price != null && (
                          <span className="flex items-center gap-1">
                            · <Euro className="w-3 h-3" /> {p.brief.estimated_price.toLocaleString("fr-FR")} €
                            {p.brief?.pricing_tier ? ` (${p.brief.pricing_tier})` : ""}
                          </span>
                        )}
                        {p.delivery_file_url && (
                          <a
                            href={p.delivery_file_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300"
                            onClick={(e) => e.stopPropagation()}
                          >
                            · <Download className="w-3 h-3" /> ZIP
                          </a>
                        )}
                      </div>
                    </div>
                    <span className={`flex-shrink-0 inline-block px-2.5 py-1 rounded-full text-xs font-medium ${STATUS_COLORS[p.status] || ""}`}>
                      {STATUS_LABEL[p.status] || p.status}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}