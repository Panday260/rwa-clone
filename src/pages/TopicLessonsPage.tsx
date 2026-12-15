import React, { useEffect, useState } from "react";
import {  useParams, useNavigate  } from "react-router-dom";

interface LessonItem {
  id: string;
  title?: string;
  name?: string;
  hasVideo?: boolean;
  pdfCount?: number;
  thumbnailUrl?: string;
  addedAt?: string;
  duration?: string;
}

export default function TopicLessonsPage() {
  const params = useParams();
  const navigate = useNavigate();
  const courseId = String(params.courseId || "");
  const subjectId = String(params.subjectId || "");
  const topicId = String(params.topicId || "");

  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId || !subjectId || !topicId) return;
    let cancelled = false;

    (async () => {
      try {
        setLoading(true);
        setError("");
        const ep = `/api/v1/digital-courses/paid-courses/${courseId}/subjects/${subjectId}/chapters/${topicId}/lessons?limit=50`;
        const res = await fetch(
          `/api/proxy?endpoint=${encodeURIComponent(ep)}&paginate=all`
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (cancelled) return;
        const items = Array.isArray(data?.items) ? data.items : [];
        setLessons(items.filter(Boolean));
      } catch {
        if (!cancelled) setError("Unable to load lectures for this topic.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId, subjectId, topicId]);

  const handleAccess = async (lesson: LessonItem, mode: "video" | "pdf") => {
    setOpeningId(lesson.id);
    try {
      const ep = `/api/v1/digital-courses/paid-courses/lessons/${lesson.id}/access`;
      const res = await fetch(`/api/proxy?endpoint=${encodeURIComponent(ep)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          if (confirm("Login required or paid access needed. Go to Login page?")) {
            navigate("/login");
          }
          return;
        }
        alert(data?.error || "Unable to access this lecture.");
        return;
      }

      const title = encodeURIComponent(data?.title || lesson.title || "Lecture");

      if (mode === "pdf") {
        const pdfs = Array.isArray(data?.pdfs) ? data.pdfs : [];
        const firstPdf = pdfs[0]?.url || pdfs[0]?.fileUrl || pdfs[0];
        if (!firstPdf) {
          alert("No PDF attached to this lecture.");
          return;
        }
        navigate(`/pdf?url=${encodeURIComponent(firstPdf)}&title=${title}`);
        return;
      }

      const videoUrl = data?.video?.url || data?.playbackUrl || data?.url;
      const youtubeId = data?.video?.youtubeId || data?.youtubeId;

      if (youtubeId) {
        navigate(`/player?youtubeId=${encodeURIComponent(youtubeId)}&title=${title}`);
      } else if (videoUrl) {
        navigate(`/player?url=${encodeURIComponent(videoUrl)}&title=${title}`);
      } else {
        alert("No video stream found for this lecture.");
      }
    } catch {
      alert("Network error while opening lecture.");
    } finally {
      setOpeningId(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#020202] text-white">
      <header className="sticky top-0 z-50 bg-[#050505]/85 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center justify-between p-4 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
            >
              <i className="fas fa-arrow-left" />
            </button>
            <div>
              <h1 className="text-xl font-black leading-none tracking-tight uppercase">
                LECTURES
              </h1>
              <p className="text-[10px] font-bold text-indigo-400 tracking-[0.2em] mt-1 uppercase">
                {lessons.length > 0
                  ? `${lessons.length} Lectures Available`
                  : "Spidy Universe"}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full p-4 md:p-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[40vh]">
            <div className="w-12 h-12 rounded-full border-t-2 border-indigo-500 animate-spin" />
            <p className="text-xs text-gray-400 uppercase tracking-widest mt-4 font-bold">
              Loading Lectures...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-400 text-sm">{error}</div>
        ) : lessons.length === 0 ? (
          <div className="text-center py-20 text-gray-400 text-sm">
            No lectures found in this chapter.
          </div>
        ) : (
          <div className="space-y-3">
            {lessons.map((lesson, idx) => (
              <div
                key={lesson.id || idx}
                className="bg-[#111] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-indigo-500/40 transition-all"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-16 h-11 rounded-xl bg-black border border-white/10 overflow-hidden shrink-0 flex items-center justify-center">
                    {lesson.thumbnailUrl ? (
                      <img
                        src={lesson.thumbnailUrl}
                        alt={lesson.title || "Lesson"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <i className="fas fa-play-circle text-indigo-400 text-lg" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm font-bold text-white line-clamp-2">
                      {lesson.title || lesson.name || `Lecture ${idx + 1}`}
                    </h2>
                    <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-400">
                      {lesson.hasVideo !== false && (
                        <span className="text-indigo-400 font-semibold">
                          <i className="fas fa-video mr-1" /> Video
                        </span>
                      )}
                      {(lesson.pdfCount ?? 0) > 0 && (
                        <span className="text-emerald-400 font-semibold">
                          <i className="fas fa-file-pdf mr-1" /> {lesson.pdfCount} PDF
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {lesson.hasVideo !== false && (
                    <button
                      type="button"
                      disabled={openingId === lesson.id}
                      onClick={() => handleAccess(lesson, "video")}
                      className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 transition-all disabled:opacity-50"
                    >
                      <i
                        className={`fas ${
                          openingId === lesson.id ? "fa-spinner fa-spin" : "fa-play"
                        }`}
                      />
                      <span>Watch</span>
                    </button>
                  )}
                  {(lesson.pdfCount ?? 0) > 0 && (
                    <button
                      type="button"
                      disabled={openingId === lesson.id}
                      onClick={() => handleAccess(lesson, "pdf")}
                      className="px-3.5 py-2 rounded-xl bg-emerald-600/20 border border-emerald-500/40 hover:bg-emerald-600/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <i className="fas fa-file-pdf" />
                      <span>PDF</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
