import React, { Suspense } from "react";
import {  useNavigate, useSearchParams  } from "react-router-dom";

function PdfInner() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const rawUrl = params.get("url") || "";
  const title = params.get("title") || "PDF Notes";

  const streamUrl = rawUrl ? `/api/stream?url=${encodeURIComponent(rawUrl)}` : "";

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col">
      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-10 h-10 shrink-0 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
            >
              <i className="fas fa-arrow-left" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm font-black truncate">{title}</h1>
              <p className="text-[10px] font-bold text-emerald-400 tracking-[0.2em] uppercase">
                PDF Viewer
              </p>
            </div>
          </div>

          {streamUrl && (
            <a
              to={streamUrl}
              download
              target="_blank"
              rel="noreferrer"
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
            >
              <i className="fas fa-download" />
              <span>Download</span>
            </a>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {streamUrl ? (
          <iframe
            src={streamUrl}
            title={title}
            className="w-full flex-1 min-h-[80vh] border-0 bg-white"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
            No PDF URL provided.
          </div>
        )}
      </main>
    </div>
  );
}

export default function PdfPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#020202] flex items-center justify-center text-gray-400 text-sm">
          Loading PDF...
        </div>
      }
    >
      <PdfInner />
    </Suspense>
  );
}
