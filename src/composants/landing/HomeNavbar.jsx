import React from "react";
import { Link } from "react-router-dom";
import { Sparkles, MessageSquare } from "lucide-react";

export default function HomeNavbar() {
  return (
    <header className="absolute top-0 left-0 right-0 z-50">
      <div className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-heading font-bold text-lg">BuildAI</span>
        </Link>
        <Link
          to="/conversations"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10 hover:text-white text-sm font-medium transition-all backdrop-blur-sm"
        >
          <MessageSquare className="w-4 h-4" />
          Mes conversations
        </Link>
      </div>
    </header>
  );
}