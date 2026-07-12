import React from "react";
import { motion } from "framer-motion";
import { Check, Star, Gift, TrendingDown } from "lucide-react";

const TIERS = [
  {
    icon: "🌐",
    title: "Sites & Applications",
    items: [
      { name: "Site One Page", price: 149 },
      { name: "Site Vitrine", price: 299 },
      { name: "Site Premium", price: 499 },
      { name: "Site sur mesure", price: 699 },
    ],
    offer: "Premier site : -20%",
    accent: "indigo",
  },
  {
    icon: "🤖",
    title: "Agents IA",
    items: [
      { name: "Agent IA Basic", price: 49 },
      { name: "Agent IA Standard", price: 99 },
      { name: "Agent IA Pro", price: 149 },
      { name: "Agent IA sur mesure", price: 299 },
    ],
    offer: "Premier agent : -20%",
    accent: "violet",
  },
  {
    icon: "⚡",
    title: "Workflows IA",
    items: [
      { name: "Workflow Basic", price: 79 },
      { name: "Workflow Standard", price: 149 },
      { name: "Workflow Pro", price: 299 },
      { name: "Workflow sur mesure", price: 499 },
    ],
    offer: "Premier workflow : -20%",
    accent: "cyan",
  },
  {
    icon: "🧠",
    title: "Prompts IA",
    items: [
      { name: "Pack Découverte", price: 29 },
      { name: "Pack Standard", price: 49 },
      { name: "Pack Pro", price: 99 },
      { name: "Pack sur mesure", price: 149 },
    ],
    offer: "1er gratuit · 2e-5e à moitié prix",
    accent: "amber",
  },
];

const ACCENTS = {
  indigo: "border-indigo-500/30 bg-indigo-500/5 text-indigo-300",
  violet: "border-violet-500/30 bg-violet-500/5 text-violet-300",
  cyan: "border-cyan-500/30 bg-cyan-500/5 text-cyan-300",
  amber: "border-amber-500/30 bg-amber-500/5 text-amber-300",
};

export default function PricingSection() {
  return (
    <section className="py-24 bg-slate-900/50">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <h2 className="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
            Tarifs
          </h2>
          <p className="text-slate-400 text-lg">
            Des prix transparents, adaptés à votre projet.
          </p>
          <p className="text-slate-500 text-sm mt-2">
            Prix indicatifs (environ) · les formules « sur mesure » indiquent un prix minimum
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TIERS.map((cat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="rounded-2xl border border-white/10 bg-white/5 p-6 flex flex-col"
            >
              <div className="text-3xl mb-3">{cat.icon}</div>
              <h3 className="text-white font-heading font-semibold mb-5">{cat.title}</h3>
              <div className="space-y-3 flex-1">
                {cat.items.map((item, j) => (
                  <div key={j} className="flex items-center justify-between">
                    <span className="text-slate-300 text-sm flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                      {item.name}
                    </span>
                    <span className="text-white font-medium text-sm">
                      {item.name.includes("sur mesure") ? "dès " : ""}
                      {item.price.toLocaleString("fr-FR")} €
                    </span>
                  </div>
                ))}
              </div>
              <div className={`mt-5 rounded-xl border px-3 py-2.5 text-center ${ACCENTS[cat.accent]}`}>
                <p className="text-xs font-medium flex items-center justify-center gap-1.5">
                  <Gift className="w-3.5 h-3.5" />
                  {cat.offer}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-col md:flex-row items-center justify-center gap-4 text-center"
        >
          <div className="flex items-center gap-2 text-slate-300 text-sm">
            <Star className="w-4 h-4 text-amber-400" />
            <span>Offres de bienvenue valables pour tout nouveau client</span>
          </div>
          <div className="hidden md:block w-px h-4 bg-white/10" />
          <div className="flex items-center gap-2 text-slate-300 text-sm">
            <TrendingDown className="w-4 h-4 text-emerald-400" />
            <span>Remises appliquées automatiquement lors de la commande</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}