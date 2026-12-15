import React, { useEffect, useState } from "react";
import {  useNavigate  } from "react-router-dom";

interface TestSeriesItem {
  id: string;
  title?: string;
  name?: string;
  thumbnailUrl?: string;
  totalTests?: number;
  priceLabel?: string;
}

export default function TestSeriesPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<TestSeriesItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const ep = "/api/v1/storefront/test-series?kind=test_series&limit=50";
    fetch(`/api/proxy?endpoint=${encodeURIComponent(ep)}`)
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setItems(Array.isArray(d?.items) ? d.items : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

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
            <h1 className="text-base font-black uppercase">Test Series</h1>
            <p className="text-[10px] font-bold text-indigo-400 tracking-[0.2em] uppercase">
              Spidy Universe
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
        {loading ? (
          <div className="text-center py-20 text-gray-400 text-sm">Loading test series...</div>
        ) : items.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">No test series found.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-video bg-black">
                  <img
                    src={item.thumbnailUrl || "/Lalit.jpg"}
                    alt={item.title || "Test Series"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                  <h2 className="text-sm font-bold text-white line-clamp-2">
                    {item.title || item.name}
                  </h2>
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span>{item.totalTests ? `${item.totalTests} Tests` : "Mock Tests"}</span>
                    <span className="text-indigo-400 font-bold">{item.priceLabel || "RWA"}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
