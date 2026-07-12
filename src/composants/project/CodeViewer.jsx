import React, { useState } from "react";
import { FileCode2 } from "lucide-react";

function getLanguage(filename) {
  if (filename.endsWith(".js")) return "javascript";
  if (filename.endsWith(".json")) return "json";
  if (filename.endsWith(".md")) return "markdown";
  if (filename.endsWith(".html")) return "html";
  if (filename.endsWith(".css")) return "css";
  if (filename.endsWith(".txt")) return "text";
  return "text";
}

export default function CodeViewer({ files }) {
  const [activeFile, setActiveFile] = useState(0);

  if (!files || files.length === 0) return null;

  const file = files[activeFile];
  const lang = getLanguage(file.filename);

  return (
    <div className="rounded-2xl overflow-hidden border border-white/10 bg-slate-900">
      {/* File tabs */}
      <div className="flex items-center gap-1 px-3 py-2 bg-slate-800/80 border-b border-white/10 overflow-x-auto">
        {files.map((f, i) => (
          <button
            key={i}
            onClick={() => setActiveFile(i)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
              i === activeFile
                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <FileCode2 className="w-3 h-3" />
            {f.filename}
          </button>
        ))}
      </div>

      {/* Code content */}
      <div className="p-4 overflow-x-auto max-h-[500px] overflow-y-auto">
        <pre className="text-sm text-slate-300 font-mono leading-relaxed whitespace-pre-wrap break-words">
          <code>{file.content}</code>
        </pre>
      </div>
    </div>
  );
}