const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";

import { ArrowLeft, Sparkles, Check, Lightbulb, Clock, Euro, Package, Phone, Mail, Download, Eye, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import ProjectPreview from "@/components/project/ProjectPreview";
import ModificationForm from "@/components/project/ModificationForm";
import { modifyProjectFiles, deliverProject } from "@/lib/projectGenerator";
import { useToast } from "@/components/ui/use-toast";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";

// Client ID PayPal — public, sans risque à exposer côté navigateur
const PAYPAL_CLIENT_ID = "AfV0pDFf8y_SzAoa004q4d97J3OJnoe_IE6ZtDvIcA_Q-itzy0hXrsMTB_kp2UIDkfx-Bdljvlt09R-O";
const PAYPAL_API_BASE = "https://proxy-gemini-murex.vercel.app/api";

const SERVICE_EMOJI = {
  agent_ia: "🤖",
  prompts_ia: "🧠",
  apps_sites: "📱",
  workflows_ia: "⚡",
};

const STEPS = [
  { key: "brief_generated", label: "Brief généré", icon: Check },
  { key: "preview_ready", label: "Aperçu prêt", icon: Eye },
  { key: "completed", label: "Livré", icon: Check },
];

const STEP_ORDER = ["brief_generated", "preview_ready", "completed"];

export default function ProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modifying, setModifying] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const [orderStep, setOrderStep] = useState("");
  const { toast } = useToast();

  const reload = async () => {
    const p = await db.entities.Project.get(id);
    setProject(p);
    setLoading(false);
  };

  useEffect(() => {
    reload();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
        Projet introuvable.
      </div>
    );
  }

  const brief = project.brief;
  const currentStepIndex = STEP_ORDER.indexOf(project.status);
  const hasPreview = project.generated_files && project.generated_files.length > 0;

  const handleModification = async (request) => {
    setModifying(true);
    try {
      const { generated_files } = await modifyProjectFiles(project, request, (step) => setOrderStep(step));
      const updatedRequests = [...(project.modification_requests || []), request];
      await db.entities.Project.update(project.id, {
        generated_files,
        modification_requests: updatedRequests,
      });
      await reload();
      toast({
        title: "Modification appliquée ✅",
        description: "Votre aperçu a été mis à jour.",
      });
    } catch (e) {
      toast({
        title: "Erreur",
        description: "La modification n'a pas pu être appliquée.",
        variant: "destructive",
      });
    }
    setModifying(false);
  };

  const handleOrder = async () => {
    setOrdering(true);
    setOrderStep("Préparation de la livraison...");
    try {
      const { delivery_file_url } = await deliverProject(project, (step) => setOrderStep(step));
      await db.entities.Project.update(project.id, {
        status: "completed",
        delivery_file_url,
        ordered_date: new Date().toISOString(),
      });
      await reload();
      toast({
        title: "Projet livré ! 🎉",
        description: `Le fichier ZIP a été envoyé à ${project.client_email || "votre email"}.`,
      });
    } catch (e) {
      toast({
        title: "Erreur de livraison",
        description: "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
    }
    setOrdering(false);
  };

  const handlePaymentError = () => {
    toast({
      title: "Paiement non abouti",
      description: "Le paiement n'a pas pu être validé. Aucune somme n'a été débitée.",
      variant: "destructive",
    });
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <header className="border-b border-white/5 bg-slate-950/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/conversations" className="text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-heading font-semibold">BuildAI</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-12">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Header */}
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">{SERVICE_EMOJI[project.service_type]}</span>
              <h1 className="text-2xl md:text-3xl font-heading font-bold text-white">
                {brief?.title || project.title || "Mon projet"}
              </h1>
            </div>
          </div>

          {/* Progress tracker */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-6">Suivi du projet</h3>
            <div className="space-y-1">
              {STEPS.map((step, i) => {
                const isDone = i < currentStepIndex;
                const isCurrent = i === currentStepIndex;
                const isPending = i > currentStepIndex;
                return (
                  <div key={step.key} className="flex items-center gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
                          isDone
                            ? "bg-emerald-500/20 border border-emerald-500/30"
                            : isCurrent
                            ? "bg-indigo-500/20 border border-indigo-500/40 animate-pulse"
                            : "bg-white/5 border border-white/10"
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <step.icon className={`w-5 h-5 ${isCurrent ? "text-indigo-400" : "text-slate-600"}`} />
                        )}
                      </div>
                      {i < STEPS.length - 1 && (
                        <div className={`w-0.5 h-8 ${isDone ? "bg-emerald-500/30" : "bg-white/5"}`} />
                      )}
                    </div>
                    <div className="pb-8">
                      <p className={`font-medium text-sm ${isPending ? "text-slate-500" : "text-white"}`}>
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="text-indigo-400 text-xs mt-0.5">
                          {project.status === "preview_ready"
                            ? "Votre aperçu est prêt. Vérifiez et commandez !"
                            : project.status === "completed"
                            ? "Votre projet a été livré."
                            : "En cours"}
                        </p>
                      )}
                      {isDone && (
                        <p className="text-emerald-400/70 text-xs mt-0.5">Terminé</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Pricing tier */}
          {brief?.pricing_tier && (
            <div className="bg-gradient-to-r from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 rounded-2xl p-6">
              <p className="text-slate-400 text-sm mb-1">Formule choisie</p>
              <p className="text-white font-heading font-bold text-xl">{brief.pricing_tier}</p>
            </div>
          )}

          {/* PREVIEW SECTION */}
          {hasPreview && project.status !== "completed" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-heading font-bold text-lg flex items-center gap-2">
                  <Eye className="w-5 h-5 text-indigo-400" />
                  Aperçu de votre projet
                </h3>
              </div>

              {modifying && (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-500/20 mb-3">
                    <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  </div>
                  <h4 className="text-white font-semibold text-sm mb-1">{orderStep}</h4>
                  <p className="text-slate-500 text-xs">L'IA applique votre modification...</p>
                </div>
              )}

              {!modifying && (
                <ProjectPreview files={project.generated_files} serviceType={project.service_type} brief={brief} />
              )}

              {/* Modification form */}
              {!modifying && (
                <ModificationForm onSubmit={handleModification} loading={modifying} />
              )}

              {/* Order button — payé via PayPal avant livraison */}
              {!modifying && !ordering && (
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center">
                  <h3 className="text-white font-heading font-bold text-lg mb-1">
                    Satisfait de votre aperçu ?
                  </h3>
                  <p className="text-slate-400 text-sm mb-4">
                    Payez {(brief?.estimated_price || 0).toLocaleString("fr-FR")} € pour recevoir
                    votre projet en fichier ZIP par email.
                  </p>
                  <PayPalScriptProvider
                    options={{ clientId: PAYPAL_CLIENT_ID, currency: "EUR" }}
                  >
                    <PayPalButtons
                      style={{ layout: "vertical", color: "gold", shape: "rect" }}
                      createOrder={async () => {
                        const res = await fetch(`${PAYPAL_API_BASE}/paypal-create-order`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            amount: brief?.estimated_price || 0,
                            projectId: project.id,
                          }),
                        });
                        const data = await res.json();
                        if (!res.ok || !data.id) throw new Error("Création de la commande échouée");
                        return data.id;
                      }}
                      onApprove={async (data) => {
                        const res = await fetch(`${PAYPAL_API_BASE}/paypal-capture-order`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ orderId: data.orderID }),
                        });
                        const result = await res.json();
                        if (result.paid) {
                          await handleOrder();
                        } else {
                          handlePaymentError();
                        }
                      }}
                      onError={handlePaymentError}
                      onCancel={() => {}}
                    />
                  </PayPalScriptProvider>
                </div>
              )}

              {ordering && (
                <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center">
                  <div className="w-8 h-8 mx-auto border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mb-3" />
                  <p className="text-white font-semibold text-sm">{orderStep}</p>
                </div>
              )}
            </div>
          )}

          {/* Loading state while generating */}
          {project.status === "in_progress" && !hasPreview && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-500/20 mb-3">
                <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
              </div>
              <h3 className="text-white font-heading font-bold text-lg mb-1">Génération en cours...</h3>
              <p className="text-slate-400 text-sm">
                Notre IA génère votre projet. Revenez dans quelques minutes.
              </p>
            </div>
          )}

          {/* Download delivery (completed) */}
          {project.delivery_file_url && project.status === "completed" && (
            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/10 border border-emerald-500/20 rounded-2xl p-6 text-center">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-emerald-500/20 mb-3">
                <Download className="w-6 h-6 text-emerald-400" />
              </div>
              <h3 className="text-white font-heading font-bold text-lg mb-1">Votre projet est prêt !</h3>
              <p className="text-slate-400 text-sm mb-4">
                Le fichier ZIP a également été envoyé à {project.client_email || "votre email"}.
              </p>
              <a
                href={project.delivery_file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-medium transition-colors"
              >
                <Download className="w-4 h-4" />
                Télécharger le projet (ZIP)
              </a>
            </div>
          )}

          {/* Estimations */}
          <div className="grid grid-cols-2 gap-4">
            {brief?.estimated_hours != null && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                <Clock className="w-6 h-6 text-indigo-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{brief.estimated_hours}h</p>
                <p className="text-slate-500 text-sm">Traitement IA</p>
              </div>
            )}
            {brief?.estimated_price != null && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                <Euro className="w-6 h-6 text-emerald-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-white">{brief.estimated_price.toLocaleString("fr-FR")} €</p>
                <p className="text-slate-500 text-sm">Prix</p>
              </div>
            )}
          </div>

          {/* Description */}
          {brief?.description && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <p className="text-slate-300 leading-relaxed text-sm">{brief.description}</p>
            </div>
          )}

          {/* Features */}
          {brief?.features?.length > 0 && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Package className="w-4 h-4 text-indigo-400" />
                Fonctionnalités
              </h3>
              <div className="grid gap-3">
                {brief.features.map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="mt-0.5 w-5 h-5 rounded-md bg-emerald-500/20 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-400" />
                    </div>
                    <span className="text-slate-300 text-sm">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {brief?.suggestions?.length > 0 && (
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                Suggestions
              </h3>
              <div className="grid gap-3">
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

          {/* Contact */}
          <div className="bg-gradient-to-br from-indigo-500/10 to-violet-500/10 border border-indigo-500/20 rounded-2xl p-6">
            <h3 className="text-white font-semibold mb-4">Une question sur votre projet ?</h3>
            <p className="text-slate-400 text-sm mb-4">Contactez l'équipe BuildAI directement :</p>
            <div className="space-y-3">
              <a href="tel:0749947445" className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors text-sm">
                <Phone className="w-4 h-4 text-indigo-400" />
                07 49 94 74 45
              </a>
              <a href="mailto:valaire.yann@gmail.com" className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors text-sm">
                <Mail className="w-4 h-4 text-indigo-400" />
                valaire.yann@gmail.com
              </a>
              <a href="mailto:csala4226@gmail.com" className="flex items-center gap-3 text-slate-300 hover:text-white transition-colors text-sm">
                <Mail className="w-4 h-4 text-indigo-400" />
                csala4226@gmail.com
              </a>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}