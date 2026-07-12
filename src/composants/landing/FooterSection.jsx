import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, Phone, Mail, MessageSquare } from "lucide-react";

export default function FooterSection() {
  return (
    <footer className="py-16 bg-slate-950 border-t border-white/5">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid md:grid-cols-2 gap-8 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-white font-heading font-bold text-lg">BuildAI</span>
            </div>
            <p className="text-slate-500 text-sm max-w-xs">
              Transformez une idée en entreprise grâce à l'IA.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Contact</h4>
            <div className="space-y-3">
              <a href="tel:0749947445" className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors text-sm">
                <Phone className="w-4 h-4 text-indigo-400" />
                07 49 94 74 45
              </a>
              <a href="mailto:valaire.yann@gmail.com" className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors text-sm">
                <Mail className="w-4 h-4 text-indigo-400" />
                valaire.yann@gmail.com
              </a>
              <a href="mailto:csala4226@gmail.com" className="flex items-center gap-3 text-slate-400 hover:text-white transition-colors text-sm">
                <Mail className="w-4 h-4 text-indigo-400" />
                csala4226@gmail.com
              </a>
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-8 border-t border-white/5">
          <p className="text-slate-500 text-sm">
            © 2026 BuildAI. Tous droits réservés.
          </p>
          <div className="flex items-center gap-6">
            <Link
              to="/conversations"
              className="inline-flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              Mes conversations
            </Link>
            <Link
              to="/admin"
              className="text-slate-600 hover:text-slate-400 text-xs transition-colors"
            >
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}