import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {  useParams, useNavigate  } from "react-router-dom";

interface Chapter {
  id: string;
  title?: string;
  name?: string;
  lessonCount?: number;
}

export default function SubjectChaptersPage() {
  const params = useParams();
  const navigate = useNavigate();
  const courseId = String(params.courseId || "");
  const subjectId = String(params.subjectId || "");

  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId || !subjectId) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const ep = `/api/v1/digital-courses/paid-courses/${courseId}/subjects/${subjectId}/chapters?limit=50`;
        const res = await fetch(
          `/api/proxy?endpoint=${encodeURIComponent(ep)}&paginate=all`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        const items = Array.isArray(data?.items) ? data.items : [];
        setChapters(items.filter(Boolean));
      } catch {
        if (!cancelled) setError("Unable to fetch chapters for this subject.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId, subjectId]);

  return (
    <div className="flex flex-col min-h-screen bg-[#020202] text-white">
      <header className="sticky top-0 z-50 bg-[#050505]/85 backdrop-blur-xl border-b border-white/5 shadow-2xl">
        <div className="flex items-center justify-between p-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <button
              type="button"
              aria-label="Go back"
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 active:scale-95 transition-all hover:bg-white/10 hover:text-white"
            >
              <i className="fas fa-arrow-left" />
            </button>
            <div className="flex flex-col">
              <h1 className="text-xl font-black leading-none tracking-tight uppercase">
                CHAPTERS
              </h1>
              <p className="text-[10px] font-bold text-[#D4AF37] tracking-[0.2em] mt-1 uppercase">
                {chapters.length > 0
                  ? `${chapters.length} Topics Available`
                  : "Spidy Universe"}
              </p>
            </div>
          </div>
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 to-[#D4AF37] flex items-center justify-center shadow-lg">
            <i className="fas fa-gem text-xs text-black" />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 lg:p-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[40vh]">
            <div className="relative w-14 h-14">
              <div className="absolute inset-0 rounded-full border-t-2 border-[#D4AF37] animate-spin" />
              <div className="absolute inset-2 rounded-full border-r-2 border-indigo-500 animate-spin" />
            </div>
            <p className="text-gray-400 text-xs tracking-[0.25em] uppercase mt-6 font-bold animate-pulse">
              Loading Chapters...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-400 text-sm">{error}</div>
        ) : chapters.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">
            No chapters available in this subject.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {chapters.map((ch, idx) => (
              <Link
                key={ch.id || idx}
                to={`/course/${courseId}/subject/${subjectId}/topic/${ch.id}`}
                className="bg-[#111] border border-white/10 hover:border-[#D4AF37]/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition-all group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37] font-black text-xs shrink-0">
                    {idx + 1}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white truncate group-hover:text-[#D4AF37]">
                      {ch.title || ch.name || `Chapter ${idx + 1}`}
                    </h2>
                    {typeof ch.lessonCount === "number" && (
                      <p className="text-[11px] text-gray-400 mt-0.5">
                        {ch.lessonCount} Lectures
                      </p>
                    )}
                  </div>
                </div>
                <i className="fas fa-chevron-right text-gray-500 group-hover:text-[#D4AF37] text-xs" />
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
