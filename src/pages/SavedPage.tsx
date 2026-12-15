import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {  useNavigate  } from "react-router-dom";
import { Batch } from "@/lib/categories";

export default function SavedPage() {
  const navigate = useNavigate();
  const [batches, setBatches] = useState<Batch[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("spidy_favorites") || "[]");
      if (Array.isArray(saved)) setFavorites(saved.map(String));
    } catch {}

    fetch("/api/batches")
      .then((r) => (r.ok ? r.json() : { batches: [] }))
      .then((d) => setBatches(Array.isArray(d?.batches) ? d.batches : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const savedBatches = batches.filter((b) =>
    favorites.includes(String(b.id || b.batch_id || ""))
  );

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col">
      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
          >
            <i className="fas fa-arrow-left" />
          </button>
          <div>
            <h1 className="text-base font-black uppercase">Saved Batches</h1>
            <p className="text-[10px] font-bold text-rose-400 tracking-[0.2em] uppercase">
              {savedBatches.length} Favorites
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
        {loading ? (
          <div className="text-center py-20 text-gray-400 text-sm">Loading saved batches...</div>
        ) : savedBatches.length === 0 ? (
          <div className="text-center py-20 space-y-3">
            <i className="far fa-heart text-4xl text-gray-600" />
            <p className="text-sm text-gray-400">No saved batches yet. Tap the heart icon on any batch to save it.</p>
            <Link
              to="/"
              className="inline-block px-4 py-2 rounded-xl bg-indigo-600 text-xs font-bold"
            >
              Browse Batches
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedBatches.map((b) => {
              const id = String(b.id || b.batch_id || "");
              const title = b.course_name || b.batch_name || "RWA Batch";
              const thumb = b.course_thumbnail || b.thumbnail || "/Lalit.jpg";
              return (
                <Link
                  key={id}
                  to={`/course/${id}`}
                  className="bg-[#111] border border-white/10 hover:border-indigo-500/50 rounded-2xl overflow-hidden block"
                >
                  <div className="aspect-video bg-black">
                    <img src={thumb} alt={title} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <h2 className="text-sm font-bold text-white line-clamp-2">{title}</h2>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
