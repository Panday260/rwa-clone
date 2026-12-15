import React from "react";
import {  useNavigate  } from "react-router-dom";

export default function DeveloperPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col">
      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300"
          >
            <i className="fas fa-arrow-left" />
          </button>
          <h1 className="text-base font-black uppercase">Developer</h1>
        </div>
      </header>
      <main className="flex-1 max-w-4xl mx-auto w-full p-6 flex flex-col items-center justify-center text-center space-y-4">
        <img
          src="/Lalit.jpg"
          alt="Spidy Universe"
          className="w-24 h-24 rounded-2xl object-cover border border-indigo-500/40 shadow-xl"
        />
        <h2 className="text-2xl font-black tracking-tight">SPIDY UNIVERSE</h2>
        <p className="text-xs font-bold text-indigo-400 tracking-[0.25em] uppercase">
          Powered by Lalit Dev
        </p>
        <p className="text-sm text-gray-400 max-w-md">
          Rozgar With Ankit Pro Learning Platform clone with full live batches,
          subjects, chapters, lectures, HLS video player, PDF viewer, test series,
          and quizzes.
        </p>
      </main>
    </div>
  );
}
