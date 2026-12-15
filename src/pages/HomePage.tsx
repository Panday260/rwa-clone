import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {  useNavigate  } from "react-router-dom";
import Sidebar from "@/components/Sidebar";
import { Batch, CATEGORIES, classifyBatch } from "@/lib/categories";

export default function HomePage() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [user, setUser] = useState<{ name?: string; phone?: string; mobile?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [refreshMsg, setRefreshMsg] = useState<{ text: string; reauthRequired?: boolean } | null>(null);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("spidy_favorites") || "[]");
      if (Array.isArray(saved)) setFavorites(saved.map(String));
    } catch {}
  }, []);

  const fetchBatches = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
      setRefreshMsg(null);
    } else {
      setLoading(true);
      setError("");
    }
    try {
      const res = await fetch(
        forceRefresh ? "/api/batches?refresh=1" : "/api/batches",
        forceRefresh ? { cache: "no-store" } : undefined
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error || `Unable to refresh batches (HTTP ${res.status}).`;
        if (forceRefresh) {
          setRefreshMsg({ text: msg, reauthRequired: data?.reauthRequired });
        } else {
          setError(msg);
        }
        return;
      }
      const list = Array.isArray(data?.batches) ? data.batches : [];
      setBatches(list);
      setRefreshMsg(null);
    } catch {
      if (forceRefresh) {
        setRefreshMsg({ text: "Unable to reach RWA server for refresh. Please try again." });
      } else {
        setError("Unable to load batches right now. Please retry.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches(false);
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.user || data.name || data.phone || data.mobile) {
          setUser(data.user || data);
        }
        if (Array.isArray(data.enrolledCourses)) {
          setEnrolledIds(
            data.enrolledCourses
              .map((c: Batch) => String(c?.id || c?.batch_id || ""))
              .filter(Boolean)
          );
        }
      })
      .catch(() => {});
  }, [fetchBatches]);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem("spidy_favorites", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleSwitchAccount = async () => {
    try {
      await fetch("/api/auth/switch", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "RWABatchPortal",
        },
      });
    } catch {}
    navigate("/login?switched=1");
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Requested-With": "RWABatchPortal",
        },
      });
    } catch {}
    setUser(null);
    setEnrolledIds([]);
  };

  const filteredBatches = useMemo(() => {
    const q = search.toLowerCase().trim();
    return batches.filter((b) => {
      const id = String(b.id || b.batch_id || "");
      const name = (b.course_name || b.batch_name || "").toLowerCase();
      const summary = (b.summary || "").toLowerCase();
      const matchesQuery = !q || name.includes(q) || summary.includes(q) || id.includes(q);
      if (!matchesQuery) return false;

      if (selectedCategory === "all") return true;
      if (selectedCategory === "enrolled") {
        return Boolean(b.isEnrolled || enrolledIds.includes(id));
      }
      if (selectedCategory === "free") {
        return Boolean(b.isFree || b.access === "free" || String(b.price) === "0");
      }
      return classifyBatch(b) === selectedCategory;
    });
  }, [batches, search, selectedCategory, enrolledIds]);

  return (
    <div className="min-h-screen bg-[#020202] text-white flex flex-col">
      {showSplash && (
        <div className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center animate-fade-out-fast pointer-events-none">
          <div className="relative z-10 text-center flex flex-col items-center">
            <div className="w-24 h-24 mb-6 bg-[#111] border border-[#222] rounded-2xl p-1 animate-fade-in-up">
              <div className="w-full h-full bg-black rounded-xl overflow-hidden relative flex items-center justify-center">
                <img src="/Lalit.jpg" alt="Spidy Universe Logo" className="w-full h-full object-cover" />
              </div>
            </div>
            <h1 className="text-3xl font-black text-white tracking-tighter mb-1 animate-fade-in-up">
              ROZGAR WITH ANKIT
            </h1>
            <p className="text-xs text-indigo-400 font-bold tracking-[0.3em] uppercase animate-fade-in-up">
              POWERED BY SPIDY UNIVERSE
            </p>
            <div className="mt-8 w-32 h-1 bg-[#222] rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500 animate-[widthGrow_0.7s_ease-in-out_forwards] w-0" />
            </div>
          </div>
          <div className="absolute bottom-8 text-[10px] text-gray-600 font-bold">
            POWERED BY LALIT DEV
          </div>
        </div>
      )}

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        user={user}
        onSwitchAccount={handleSwitchAccount}
        onLogout={handleLogout}
      />

      <header className="sticky top-0 z-40 bg-[#050505]/90 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open menu"
              onClick={() => setSidebarOpen(true)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            >
              <i className="fas fa-bars" />
            </button>
            <div className="flex items-center gap-2.5">
              <img src="/Lalit.jpg" alt="Logo" className="w-8 h-8 rounded-lg object-cover border border-white/10" />
              <div>
                <h1 className="text-sm sm:text-base font-black tracking-tight leading-none">
                  ROZGAR WITH ANKIT
                </h1>
                <p className="text-[9px] font-bold text-indigo-400 tracking-[0.25em] uppercase mt-0.5">
                  Spidy Universe
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchBatches(true)}
              disabled={refreshing}
              title="Refresh Batches"
              className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white hover:bg-white/10 transition-all disabled:opacity-50"
            >
              <i className={`fas fa-sync-alt text-xs ${refreshing ? "animate-spin text-indigo-400" : ""}`} />
            </button>
            <Link
              to={user ? "/me" : "/login"}
              className="px-3 py-2 rounded-xl bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 text-xs font-bold flex items-center gap-1.5 transition-all"
            >
              <i className={`fas ${user ? "fa-user-check" : "fa-sign-in-alt"}`} />
              <span className="hidden sm:inline">{user ? user.name || "Profile" : "Login"}</span>
            </Link>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pb-3 space-y-3">
          <div className="relative">
            <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-xs" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search batches, exams, subjects..."
              className="w-full bg-[#111] border border-white/10 rounded-xl pl-9 pr-9 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/60"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
              >
                <i className="fas fa-times text-xs" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-0.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all border ${
                    active
                      ? "bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20"
                      : "bg-[#111] text-gray-400 border-white/10 hover:text-white hover:border-white/20"
                  }`}
                >
                  <span>{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6">
        {refreshMsg && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between gap-2">
            <span>{refreshMsg.text}</span>
            {refreshMsg.reauthRequired && (
              <Link to="/login" className="underline font-bold">
                Login
              </Link>
            )}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-[#111] rounded-2xl overflow-hidden border border-white/5 animate-pulse">
                <div className="aspect-video bg-[#1a1a1a]" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-[#1a1a1a] rounded w-3/4" />
                  <div className="h-3 bg-[#1a1a1a] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-3">
            <i className="fas fa-exclamation-triangle text-3xl text-red-400" />
            <p className="text-sm text-gray-300">{error}</p>
            <button
              type="button"
              onClick={() => fetchBatches(false)}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-xs font-bold"
            >
              Retry
            </button>
          </div>
        ) : filteredBatches.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-2">
            <i className="fas fa-box-open text-3xl text-gray-600" />
            <p className="text-sm text-gray-400">No batches found matching your filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredBatches.map((batch) => {
              const id = String(batch.id || batch.batch_id || "");
              const title = batch.course_name || batch.batch_name || "RWA Batch";
              const thumb = batch.course_thumbnail || batch.thumbnail || "/Lalit.jpg";
              const isFree = Boolean(batch.isFree || batch.access === "free" || String(batch.price) === "0");
              const isFav = favorites.includes(id);

              return (
                <Link
                  key={id}
                  to={`/course/${id}`}
                  className="group block bg-[#111] rounded-2xl overflow-hidden border border-white/10 hover:border-indigo-500/50 transition-all active:scale-[0.98]"
                >
                  <div className="aspect-video relative bg-black overflow-hidden">
                    <img
                      src={thumb}
                      alt={title}
                      loading="lazy"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/Lalit.jpg";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${
                          isFree
                            ? "bg-emerald-500 text-black"
                            : "bg-indigo-600/90 text-white"
                        }`}
                      >
                        {isFree ? "FREE" : batch.priceLabel || "BATCH"}
                      </span>
                      {(batch.isEnrolled || enrolledIds.includes(id)) && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-amber-400 text-black">
                          ENROLLED
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Toggle favorite"
                      onClick={(e) => toggleFavorite(id, e)}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
                        isFav
                          ? "bg-rose-500/90 border-rose-400 text-white"
                          : "bg-black/60 border-white/15 text-gray-300 hover:text-rose-400"
                      }`}
                    >
                      <i className={`${isFav ? "fas" : "far"} fa-heart text-xs`} />
                    </button>
                  </div>
                  <div className="p-4 flex flex-col gap-2">
                    <h2 className="text-sm font-bold text-white line-clamp-2 group-hover:text-indigo-300 transition-colors">
                      {title}
                    </h2>
                    <div className="flex items-center justify-between text-[11px] text-gray-400 pt-1 border-t border-white/5">
                      <span>{batch.validityLabel || "Full Batch Access"}</span>
                      <span className="text-indigo-400 font-bold flex items-center gap-1">
                        Explore <i className="fas fa-arrow-right text-[10px]" />
                      </span>
                    </div>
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
