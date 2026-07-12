import React from "react";
import { Link } from "react-router-dom";
import { Bot, Brain, Smartphone, Zap, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

const services = [
  {
    icon: Bot,
    emoji: "🤖",
    title: "Agents IA",
    description: "Créez un assistant intelligent qui répond à vos clients, rédige des devis et gère votre CRM automatiquement.",
    color: "from-indigo-500/20 to-indigo-600/5",
    borderColor: "border-indigo-500/20",
    iconColor: "text-indigo-400",
    type: "agent_ia",
  },
  {
    icon: Brain,
    emoji: "🧠",
    title: "Prompts IA",
    description: "Obtenez des prompts experts, optimisés pour votre cas d'usage, avec des variantes et des conseils personnalisés.",
    color: "from-violet-500/20 to-violet-600/5",
    borderColor: "border-violet-500/20",
    iconColor: "text-violet-400",
    type: "prompts_ia",
  },
  {
    icon: Smartphone,
    emoji: "📱",
    title: "Applications & Sites Web",
    description: "Décrivez votre application ou site web. L'IA conçoit l'architecture, les fonctionnalités et lance le développement.",
    color: "from-cyan-500/20 to-cyan-600/5",
    borderColor: "border-cyan-500/20",
    iconColor: "text-cyan-400",
    type: "apps_sites",
  },
  {
    icon: Zap,
    emoji: "⚡",
    title: "Workflows IA",
    description: "Automatisez vos processus métier. L'IA analyse votre besoin et crée des workflows sur mesure.",
    color: "from-amber-500/20 to-amber-600/5",
    borderColor: "border-amber-500/20",
    iconColor: "text-amber-400",
    type: "workflows_ia",
  },
];

export default function ServicesSection() {
  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
            Nos services
          </h2>
          <p className="text-slate-400 text-lg max-w-xl mx-auto">
            Choisissez un service ou laissez l'IA identifier ce dont vous avez besoin.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-6">
          {services.map((service, i) => (
            <motion.div
              key={service.type}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Link
                to={`/consultation?service=${service.type}`}
                className={`group block p-8 rounded-3xl bg-gradient-to-br ${service.color} border ${service.borderColor} hover:border-white/20 transition-all duration-300 hover:scale-[1.02]`}
              >
                <div className="flex items-start justify-between mb-6">
                  <div className="text-4xl">{service.emoji}</div>
                  <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="text-xl font-heading font-semibold text-white mb-3">
                  {service.title}
                </h3>
                <p className="text-slate-400 leading-relaxed">
                  {service.description}
                </p>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}