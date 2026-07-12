import React from "react";
import { MessageCircle, FileText, Eye, Edit3, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
  {
    icon: MessageCircle,
    number: "01",
    title: "Décrivez votre idée",
    description: "Parlez à notre IA comme à un consultant. Elle pose les bonnes questions et comprend votre besoin en profondeur.",
  },
  {
    icon: FileText,
    number: "02",
    title: "Recevez votre brief",
    description: "L'IA génère un cahier des charges complet avec fonctionnalités, estimations et recommandations personnalisées.",
  },
  {
    icon: Eye,
    number: "03",
    title: "Visualisez l'aperçu",
    description: "L'IA génère votre site, agent, workflow ou prompts. Vous voyez le résultat directement dans BuildAI avant de commander.",
  },
  {
    icon: Edit3,
    number: "04",
    title: "Demandez des modifications",
    description: "Pas parfait ? Décrivez ce que vous voulez changer. L'IA applique vos retours et met à jour l'aperçu jusqu'à votre satisfaction.",
  },
  {
    icon: ShoppingBag,
    number: "05",
    title: "Commandez et recevez",
    description: "Satisfait ? Cliquez sur « Commander ». Vous recevez votre projet en fichier ZIP par email, prêt à l'emploi.",
  },
];

export default function HowItWorksSection() {
  return (
    <section className="py-24 bg-slate-900/50">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
            Comment ça marche
          </h2>
          <p className="text-slate-400 text-lg">
            Cinq étapes. Zéro complexité.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-5 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <div className="relative inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-white/5 border border-white/10 mb-4">
                <step.icon className="w-6 h-6 text-indigo-400" />
                <span className="absolute -top-2 -right-2 text-xs font-mono font-bold text-indigo-400 bg-slate-900 px-2 py-0.5 rounded-full border border-indigo-500/30">
                  {step.number}
                </span>
              </div>
              <h3 className="text-sm font-heading font-semibold text-white mb-2">
                {step.title}
              </h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}