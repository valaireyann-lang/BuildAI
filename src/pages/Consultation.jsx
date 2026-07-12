const db = globalThis.__B44_DB__ || { auth:{ isAuthenticated: async()=>false, me: async()=>null }, entities:new Proxy({}, { get:()=>({ filter:async()=>[], get:async()=>null, create:async()=>({}), update:async()=>({}), delete:async()=>({}) }) }), integrations:{ Core:{ UploadFile:async()=>({ file_url:'' }) } } };

// Appelle notre fonction serverless Vercel — la clé Gemini reste cachée côté serveur
const PROXY_URL = "https://proxy-gemini-murex.vercel.app/api/generate";

async function callGemini({ prompt, schema }) {
  const res = await fetch(PROXY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt, schema }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "Erreur lors de la génération IA");
  }
  return data.result;
}

import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { Send, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChatMessage from "@/components/consultation/ChatMessage";
import TypingIndicator from "@/components/consultation/TypingIndicator";
import BriefDisplay from "@/components/consultation/BriefDisplay";
import { useToast } from "@/components/ui/use-toast";
import { generateProjectFiles } from "@/lib/projectGenerator";

const SERVICE_CONFIG = {
  agent_ia: {
    emoji: "🤖",
    label: "Agent IA",
    systemPrompt: `Tu es un consultant expert en agents IA chez BuildAI. Tu aides le client à définir son agent IA idéal en posant des questions intelligentes et pertinentes, UNE À LA FOIS.

Questions à poser progressivement :
- Dans quel domaine travaillez-vous ?
- Que doit faire votre agent ?
- Doit-il répondre à vos clients ?
- Doit-il utiliser vos documents ?
- Combien de personnes vont l'utiliser ?
- Souhaitez-vous qu'il puisse envoyer des emails ?
- Doit-il accéder à votre CRM ?

Pose UNE question à la fois. Sois chaleureux, professionnel et encourageant. Commence par te présenter et poser la première question.`,
  },
  prompts_ia: {
    emoji: "🧠",
    label: "Prompts IA",
    systemPrompt: `Tu es un expert en prompt engineering chez BuildAI. Tu aides le client à définir des prompts IA parfaitement optimisés pour son cas d'usage, en posant des questions UNE À LA FOIS.

Questions à poser progressivement :
- Que souhaitez-vous accomplir ?
- Quel est votre budget ?
- Quel est votre public cible ?
- Dans quel pays opérez-vous ?
- Quel est votre objectif principal ?
- Quels outils IA utilisez-vous ?

Pose UNE question à la fois. Sois chaleureux et professionnel. Commence par te présenter et poser la première question.`,
  },
  apps_sites: {
    emoji: "📱",
    label: "Applications & Sites Web",
    systemPrompt: `Tu es un consultant expert en développement d'applications et sites web chez BuildAI. Tu aides le client à définir son projet, en posant des questions UNE À LA FOIS.

Questions à poser progressivement :
- Décrivez votre projet en quelques mots
- Souhaitez-vous un système de paiement ?
- Avez-vous besoin d'une carte interactive ?
- Voulez-vous des notifications ?
- Une messagerie intégrée ?
- Un abonnement Premium ?
- Une IA pour conseiller les utilisateurs ?
- Un système de notation ?

Pose UNE question à la fois. Propose aussi des idées auxquelles le client n'a peut-être pas pensé. Sois chaleureux et professionnel. Commence par te présenter et poser la première question.`,
  },
  workflows_ia: {
    emoji: "⚡",
    label: "Workflows IA",
    systemPrompt: `Tu es un expert en automatisation et workflows IA chez BuildAI. Tu aides le client à identifier ce qu'il peut automatiser, en posant des questions UNE À LA FOIS.

Questions à poser progressivement :
- Qu'aimeriez-vous automatiser ?
- Combien de fois par semaine effectuez-vous cette tâche ?
- Quels outils utilisez-vous actuellement ?
- Combien de personnes sont impliquées ?
- Avez-vous besoin d'intégrations spécifiques ?

Pose UNE question à la fois. Sois chaleureux et professionnel. Commence par te présenter et poser la première question.`,
  },
};

const PRICING_TIERS = {
  apps_sites: [
    { tier: "🌐 Site One Page", price: 149, description: "Une page unique, moderne et responsive, idéale pour présenter une activité, une entreprise ou un projet." },
    { tier: "🏢 Site Vitrine", price: 299, description: "Un site complet de 4 à 6 pages pour présenter votre entreprise, vos services, vos réalisations et vos coordonnées." },
    { tier: "⭐ Site Premium", price: 499, description: "Un site haut de gamme comprenant jusqu'à 10 pages, une galerie de photos, plusieurs formulaires, un référencement avancé, des animations modernes et une personnalisation complète." },
    { tier: "🎯 Site sur mesure", price: 699, description: "Site entièrement personnalisé avec les fonctionnalités dont vous avez besoin : espace membre, réservation, tableau de bord, base de données, etc." },
  ],
  agent_ia: [
    { tier: "🤖 Agent IA Basic", price: 49, description: "Un agent IA simple pour répondre aux questions fréquentes de vos clients." },
    { tier: "💬 Agent IA Standard", price: 99, description: "Un agent IA avec accès à vos documents et base de connaissances personnalisée." },
    { tier: "⭐ Agent IA Pro", price: 149, description: "Un agent IA multi-canal avec intégration CRM et envoi d'emails automatiques." },
    { tier: "🎯 Agent IA sur mesure", price: 299, description: "Un agent IA complexe avec intégrations avancées, API personnalisées et logique métier sur mesure." },
  ],
  prompts_ia: [
    { tier: "📝 Pack Découverte", price: 29, description: "5 prompts IA optimisés pour votre cas d'usage." },
    { tier: "📦 Pack Standard", price: 49, description: "10 prompts optimisés + un guide d'utilisation détaillé." },
    { tier: "⭐ Pack Pro", price: 99, description: "20 prompts + templates personnalisés + audit de vos prompts existants." },
    { tier: "🎯 Pack sur mesure", price: 149, description: "Prompts complexes pour workflows avancés et intégrations API." },
  ],
  workflows_ia: [
    { tier: "⚡ Workflow Basic", price: 79, description: "Une automatisation simple pour gagner du temps sur une tâche répétitive." },
    { tier: "🔧 Workflow Standard", price: 149, description: "2 à 3 automatisations connectées entre vos outils." },
    { tier: "⭐ Workflow Pro", price: 299, description: "Workflows multiples avec intégrations API et déclencheurs intelligents." },
    { tier: "🎯 Workflow sur mesure", price: 499, description: "Workflows complexes avec base de données, API et logique métier avancée." },
  ],
};

const BRIEF_PROMPT = `Basé sur notre conversation, génère un cahier des charges complet au format JSON avec cette structure exacte :
{
  "title": "Titre du projet",
  "description": "Description courte du projet",
  "features": ["fonctionnalité 1", "fonctionnalité 2", ...],
  "suggestions": ["suggestion 1", "suggestion 2", ...],
  "estimated_hours": nombre_d_heures,
  "pricing_tier": "nom exact du palier choisi"
}

IMPORTANT - RÈGLES :
- L'IA génère le projet, pas un développeur humain. Les délais sont en HEURES.
- estimated_hours : entre 1 et 8 heures maximum.
- Choisis UN SEUL palier de tarification parmi ceux proposés pour ce type de service, en fonction de la complexité du projet.
- Le prix est déterminé par le palier choisi, ne l'invente pas.
- Si le projet est très simple, choisis le palier le moins cher. S'il est complexe, choisis un palier supérieur.
- Inclus 5-10 fonctionnalités et 3-5 suggestions.
- Réponds UNIQUEMENT avec le JSON, sans texte avant ou après.`;

export default function Consultation() {
  const urlParams = new URLSearchParams(window.location.search);
  const resumeId = urlParams.get("resume");
  const serviceParam = urlParams.get("service") || "agent_ia";
  const [serviceType, setServiceType] = useState(serviceParam);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [brief, setBrief] = useState(null);
  const [questionCount, setQuestionCount] = useState(0);
  const [projectId, setProjectId] = useState(resumeId || null);
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState("");
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { toast } = useToast();
  const config = SERVICE_CONFIG[serviceType];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Start or resume conversation
  useEffect(() => {
    if (resumeId) {
      resumeConversation(resumeId);
    } else {
      startConversation();
    }
  }, [serviceType]);

  const resumeConversation = async (id) => {
    setIsLoading(true);
    try {
      const project = await db.entities.Project.get(id);
      setServiceType(project.service_type);
      setMessages(project.conversation || []);
      setBrief(project.brief || null);
      setQuestionCount((project.conversation || []).filter((m) => m.role === "user").length);
      setProjectId(project.id);
    } catch (e) {
      // If project not found, start fresh
      startConversation();
    }
    setIsLoading(false);
  };

  const startConversation = async () => {
    setMessages([]);
    setBrief(null);
    setQuestionCount(0);
    setProjectId(null);

    // Use a canned first message instead of an LLM call — saves 1 integration credit per consultation
    const FIRST_MESSAGES = {
      agent_ia: "Bonjour ! 👋 Je suis votre consultant IA chez BuildAI. Je vais vous aider à définir votre agent IA idéal. Pour commencer, dans quel domaine travaillez-vous ?",
      prompts_ia: "Bonjour ! 👋 Je suis votre expert en prompt engineering chez BuildAI. Je vais vous aider à créer des prompts IA parfaitement optimisés. Pour commencer, que souhaitez-vous accomplir avec ces prompts ?",
      apps_sites: "Bonjour ! 👋 Je suis votre consultant web chez BuildAI. Je vais vous aider à définir votre projet d'application ou de site. Pour commencer, décrivez votre projet en quelques mots !",
      workflows_ia: "Bonjour ! 👋 Je suis votre expert en automatisation chez BuildAI. Je vais vous aider à identifier ce que vous pouvez automatiser. Pour commencer, qu'aimeriez-vous automatiser ?",
    };
    setMessages([{ role: "assistant", content: FIRST_MESSAGES[serviceType] || FIRST_MESSAGES.agent_ia }]);
  };

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = { role: "user", content: input.trim() };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);
    const newCount = questionCount + 1;
    setQuestionCount(newCount);

    const conversationHistory = updatedMessages
      .map((m) => `${m.role === "user" ? "Client" : "Consultant IA"}: ${m.content}`)
      .join("\n\n");

    // After enough questions, auto-generate brief (saves 2 LLM calls: no "shouldGenerateBrief" check, no separate summary)
    if (newCount >= 6) {
      const summaryMsg = "Merci pour toutes ces informations ! Je génère maintenant votre cahier des charges personnalisé... ✨";
      setMessages((prev) => [...prev, { role: "assistant", content: summaryMsg }]);

      const tiers = PRICING_TIERS[serviceType] || [];
      const tiersText = tiers
        .map((t, i) => `${i} - ${t.tier} – ${t.price} € : ${t.description}`)
        .join("\n");
      const briefResponse = await callGemini({
        prompt: `${config.systemPrompt}\n\nConversation:\n${conversationHistory}\n\n${BRIEF_PROMPT}\n\nPALIERS DE TARIFICATION DISPONIBLES pour ce service (choisis-en un) :\n${tiersText}\n\nChoisis le palier le plus adapté et mets UNIQUEMENT son numéro (0, 1, 2 ou 3) dans "pricing_tier_index".`,
        schema: {
          type: "object",
          properties: {
            title: { type: "string" },
            description: { type: "string" },
            features: { type: "array", items: { type: "string" } },
            suggestions: { type: "array", items: { type: "string" } },
            estimated_hours: { type: "number" },
            pricing_tier_index: { type: "number" },
          },
        },
      });

      // On utilise l'index numérique choisi par l'IA (fiable) plutôt qu'un texte
      // à recopier (fragile : un simple emoji mal reproduit cassait le prix).
      const rawIndex = Number(briefResponse.pricing_tier_index);
      const safeIndex = Number.isInteger(rawIndex) && tiers[rawIndex] ? rawIndex : 0;
      const matchedTier = tiers[safeIndex];
      const finalBrief = {
        ...briefResponse,
        pricing_tier: matchedTier?.tier || "Standard",
        estimated_price: matchedTier?.price ?? 0,
      };
      setBrief(finalBrief);
      const finalMessages = [...updatedMessages, { role: "assistant", content: summaryMsg }];
      await saveConversation(finalMessages, finalBrief);
      setIsLoading(false);
      return;
    }

    // Continue conversation
    try {
      const response = await callGemini({
        prompt: `${config.systemPrompt}\n\nConversation précédente:\n${conversationHistory}\n\nContinue la conversation en posant la prochaine question pertinente. UNE seule question.`,
      });

      const finalMessages = [...updatedMessages, { role: "assistant", content: response }];
      setMessages(finalMessages);
      await saveConversation(finalMessages);
    } catch (e) {
      toast({
        title: "Limite de crédits atteinte",
        description: "Vous avez atteint la limite d'intégrations de ce mois-ci. Veuillez améliorer votre offre pour continuer.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const saveConversation = async (msgs, briefData) => {
    const data = {
      service_type: serviceType,
      status: briefData ? "brief_generated" : "consultation",
      conversation: msgs,
      ...(briefData ? { brief: briefData, title: briefData.title } : {}),
    };
    if (projectId) {
      await db.entities.Project.update(projectId, data);
    } else {
      const project = await db.entities.Project.create(data);
      setProjectId(project.id);
    }
  };

  const handleOrder = async () => {
    setGenerating(true);
    setGenerationStep("Initialisation...");

    try {
      // Get user email
      const me = await db.auth.me();

      // Save project with brief and client info
      let project;
      const projectData = {
        title: brief.title,
        status: "brief_generated",
        conversation: messages,
        brief: brief,
        client_email: me?.email || "",
        client_name: me?.full_name || me?.email || "",
      };
      if (projectId) {
        project = await db.entities.Project.update(projectId, projectData);
      } else {
        project = await db.entities.Project.create({
          service_type: serviceType,
          ...projectData,
        });
        setProjectId(project.id);
      }

      console.log("Projet créé/mis à jour, valeur brute reçue :", project);

      // Generate project files (no ZIP, no email yet)
      const { generated_files } = await generateProjectFiles(
        project,
        (step) => setGenerationStep(step)
      );

      if (!project || !project.id) {
        console.error("Projet créé/mis à jour mais sans id valide :", project);
        throw new Error("La création du projet a échoué (id manquant).");
      }

      // Update project with generated files and preview_ready status
      await db.entities.Project.update(project.id, {
        generated_files,
        status: "preview_ready",
      });

      toast({
        title: "Aperçu prêt ! 👀",
        description: "Votre projet a été généré. Vérifiez l'aperçu et commandez !",
      });

      navigate(`/project/${project.id}`);
    } catch (e) {
      console.error("Erreur dans handleOrder :", e);
      toast({
        title: "Erreur lors de la génération",
        description: e?.message || "Une erreur est survenue. Veuillez réessayer.",
        variant: "destructive",
      });
      setGenerating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* Header */}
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

          {/* Service tabs */}
          <div className="hidden md:flex items-center gap-1 bg-white/5 rounded-xl p-1">
            {Object.entries(SERVICE_CONFIG).map(([key, val]) => (
              <button
                key={key}
                onClick={() => setServiceType(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  serviceType === key
                    ? "bg-white/10 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {val.emoji} {val.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Mobile service selector */}
      <div className="md:hidden border-b border-white/5 overflow-x-auto">
        <div className="flex items-center gap-1 p-2 min-w-max">
          {Object.entries(SERVICE_CONFIG).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setServiceType(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                serviceType === key
                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                  : "text-slate-400"
              }`}
            >
              {val.emoji} {val.label}
            </button>
          ))}
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} />
          ))}
          {isLoading && <TypingIndicator />}
          {brief && (
            <BriefDisplay
              brief={brief}
              serviceType={serviceType}
              onOrder={handleOrder}
            />
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      {!brief && (
        <div className="border-t border-white/5 bg-slate-950/80 backdrop-blur-xl sticky bottom-0">
          <div className="max-w-3xl mx-auto px-4 py-4">
            <div className="flex items-end gap-3">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Décrivez votre besoin..."
                  rows={1}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-3.5 text-white placeholder:text-slate-500 resize-none focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 text-sm"
                  style={{ minHeight: "48px", maxHeight: "120px" }}
                  onInput={(e) => {
                    e.target.style.height = "auto";
                    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
                  }}
                />
              </div>
              <Button
                onClick={sendMessage}
                disabled={!input.trim() || isLoading}
                className="h-12 w-12 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:opacity-30 flex-shrink-0"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Generation overlay */}
      {generating && (
        <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-sm flex items-center justify-center px-4">
          <div className="text-center max-w-sm">
            <div className="w-14 h-14 border-4 border-slate-700 border-t-indigo-500 rounded-full animate-spin mx-auto mb-6" />
            <p className="text-white font-heading font-semibold text-lg mb-2">
              {generationStep}
            </p>
            <p className="text-slate-500 text-sm">
              Notre IA génère votre projet, cela peut prendre 1 à 2 minutes...
            </p>
          </div>
        </div>
      )}
    </div>
  );
}