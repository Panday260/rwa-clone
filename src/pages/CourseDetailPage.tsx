import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {  useParams, useNavigate  } from "react-router-dom";

interface Subject {
  id: string;
  title: string;
  lessonCount?: number;
}

interface Lesson {
  id: string;
  title: string;
  hasVideo?: boolean;
  pdfCount?: number;
  thumbnailUrl?: string;
  addedAt?: string;
}

interface LiveClass {
  id?: string;
  title?: string;
  subjectName?: string;
  teacherName?: string;
  startsAt?: string;
  playbackUrl?: string;
  youtubeId?: string;
}

export default function CourseDetailPage() {
  const params = useParams();
  const navigate = useNavigate();
  const courseId = String(params.courseId || "");

  const [course, setCourse] = useState<Record<string, any> | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [demos, setDemos] = useState<Lesson[]>([]);
  const [liveClasses, setLiveClasses] = useState<LiveClass[]>([]);
  const [loading, setLoading] = useState(true);
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [tab, setTab] = useState<"subjects" | "demos" | "live">("subjects");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!courseId) return;
    let cancelled = false;

    const proxy = async (ep: string) => {
      const res = await fetch(`/api/proxy?endpoint=${encodeURIComponent(ep)}`);
      if (!res.ok) return null;
      return res.json().catch(() => null);
    };

    (async () => {
      setLoading(true);
      setError("");
      try {
        const [courseData, subjData, demoData, liveData] = await Promise.all([
          proxy(`/api/v1/digital-courses/paid-courses/${courseId}`),
          proxy(`/api/v1/digital-courses/paid-courses/${courseId}/subjects?limit=50`),
          proxy(`/api/v1/digital-courses/paid-courses/${courseId}/demo-lessons`),
          proxy(`/api/v1/web/live-classes?scope=all&courseId=${courseId}&status=current&limit=20`),
        ]);
        if (cancelled) return;
        if (!courseData && !subjData) {
          setError("Unable to load course details.");
        }
        setCourse(courseData);
        setSubjects(Array.isArray(subjData?.items) ? subjData.items : []);
        setDemos(Array.isArray(demoData?.items) ? demoData.items : []);
        setLiveClasses(Array.isArray(liveData?.items) ? liveData.items : []);
      } catch {
        if (!cancelled) setError("Failed to fetch course information.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [courseId]);

  const openLesson = async (lesson: Lesson) => {
    setOpeningId(lesson.id);
    try {
      const ep = `/api/v1/digital-courses/paid-courses/lessons/${lesson.id}/access`;
      const res = await fetch(`/api/proxy?endpoint=${encodeURIComponent(ep)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data?.error || "Access denied or login required for this lecture.");
        return;
      }
      const videoUrl = data?.video?.url || data?.playbackUrl || data?.url;
      const youtubeId = data?.video?.youtubeId || data?.youtubeId;
      const title = encodeURIComponent(data?.title || lesson.title || "Lecture");

      if (youtubeId) {
        navigate(`/player?youtubeId=${encodeURIComponent(youtubeId)}&title=${title}`);
      } else if (videoUrl) {
        navigate(`/player?url=${encodeURIComponent(videoUrl)}&title=${title}`);
      } else if (Array.isArray(data?.pdfs) && data.pdfs.length > 0) {
        const pdfUrl = data.pdfs[0]?.url || data.pdfs[0];
        navigate(`/pdf?url=${encodeURIComponent(pdfUrl)}&title=${title}`);
      } else {
        alert("No playable video or PDF found for this lesson.");
      }
    } catch {
      alert("Unable to open lesson right now.");
    } finally {
      setOpeningId(null);
    }
  };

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
              <h1 className="text-sm sm:text-base font-black truncate">
                {course?.title || course?.course_name || `Batch #${courseId}`}
              </h1>
              <p className="text-[10px] font-bold text-indigo-400 tracking-[0.2em] uppercase">
                {course?.validityLabel || "Spidy Universe"}
              </p>
            </div>
          </div>
          <Link
            to="/"
            className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-300 hover:text-white"
          >
            <i className="fas fa-home text-xs" />
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-6 space-y-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-[45vh]">
            <div className="w-12 h-12 rounded-full border-t-2 border-indigo-500 animate-spin" />
            <p className="text-xs text-gray-400 uppercase tracking-widest mt-4 font-bold">
              Loading Batch...
            </p>
          </div>
        ) : error && !course && subjects.length === 0 ? (
          <div className="text-center py-20 text-gray-400">{error}</div>
        ) : (
          <>
            {course && (
              <div className="bg-[#111] border border-white/10 rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-3">
                <div className="aspect-video md:aspect-auto bg-black">
                  <img
                    src={course.thumbnailUrl || course.course_thumbnail || "/Lalit.jpg"}
                    alt={course.title || "Course"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="md:col-span-2 p-5 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded-md bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 text-[10px] font-black uppercase">
                        {course.access === "free" ? "FREE" : "BATCH"}
                      </span>
                      {course.validityLabel && (
                        <span className="px-2.5 py-0.5 rounded-md bg-white/5 border border-white/10 text-gray-300 text-[10px] font-bold">
                          {course.validityLabel}
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-black text-white">
                      {course.title || course.course_name}
                    </h2>
                    {course.description && (
                      <p className="text-xs text-gray-400 mt-2 line-clamp-3">
                        {course.description}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setTab("subjects")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        tab === "subjects"
                          ? "bg-indigo-600 text-white"
                          : "bg-white/5 text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      Subjects ({subjects.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("demos")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        tab === "demos"
                          ? "bg-indigo-600 text-white"
                          : "bg-white/5 text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      Demo Classes ({demos.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab("live")}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                        tab === "live"
                          ? "bg-rose-600 text-white"
                          : "bg-white/5 text-gray-300 hover:bg-white/10"
                      }`}
                    >
                      Live ({liveClasses.length})
                    </button>
                  </div>
                </div>
              </div>
            )}

            {tab === "subjects" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {subjects.length === 0 ? (
                  <p className="text-sm text-gray-400 col-span-full text-center py-10">
                    No subjects found in this batch.
                  </p>
                ) : (
                  subjects.map((sub) => (
                    <Link
                      key={sub.id}
                      to={`/course/${courseId}/subject/${sub.id}`}
                      className="bg-[#111] border border-white/10 hover:border-indigo-500/50 rounded-2xl p-4 flex items-center justify-between gap-3 transition-all group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0">
                          <i className="fas fa-book-open" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-white truncate group-hover:text-indigo-300">
                            {sub.title}
                          </h3>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {sub.lessonCount ?? 0} Topics / Lectures
                          </p>
                        </div>
                      </div>
                      <i className="fas fa-chevron-right text-gray-500 group-hover:text-indigo-400 text-xs" />
                    </Link>
                  ))
                )}
              </div>
            )}

            {tab === "demos" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {demos.length === 0 ? (
                  <p className="text-sm text-gray-400 col-span-full text-center py-10">
                    No demo lessons available.
                  </p>
                ) : (
                  demos.map((demo) => (
                    <button
                      key={demo.id}
                      type="button"
                      onClick={() => openLesson(demo)}
                      disabled={openingId === demo.id}
                      className="text-left bg-[#111] border border-white/10 hover:border-indigo-500/50 rounded-2xl overflow-hidden transition-all group"
                    >
                      <div className="aspect-video bg-black relative">
                        <img
                          src={demo.thumbnailUrl || "/Lalit.jpg"}
                          alt={demo.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                          <div className="w-12 h-12 rounded-full bg-indigo-600/90 flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform">
                            <i
                              className={`fas ${
                                openingId === demo.id ? "fa-spinner fa-spin" : "fa-play"
                              } text-sm`}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="p-3.5">
                        <h3 className="text-xs font-bold text-white line-clamp-2">
                          {demo.title}
                        </h3>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}

            {tab === "live" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {liveClasses.length === 0 ? (
                  <p className="text-sm text-gray-400 col-span-full text-center py-10">
                    No live classes right now.
                  </p>
                ) : (
                  liveClasses.map((lc, idx) => (
                    <div
                      key={lc.id || idx}
                      className="bg-[#111] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3"
                    >
                      <div>
                        <span className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-black uppercase">
                          LIVE
                        </span>
                        <h3 className="text-sm font-bold text-white mt-2">
                          {lc.title || "Live Class"}
                        </h3>
                        <p className="text-xs text-gray-400 mt-1">
                          {lc.teacherName || lc.subjectName || ""}
                        </p>
                      </div>
                      {(lc.playbackUrl || lc.youtubeId) && (
                        <Link
                          to={
                            lc.youtubeId
                              ? `/player?youtubeId=${encodeURIComponent(lc.youtubeId)}&title=${encodeURIComponent(lc.title || "Live")}`
                              : `/player?url=${encodeURIComponent(lc.playbackUrl || "")}&title=${encodeURIComponent(lc.title || "Live")}`
                          }
                          className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold shrink-0"
                        >
                          Watch
                        </Link>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
